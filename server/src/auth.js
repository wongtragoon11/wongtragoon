'use strict';
// ตรวจบัตรผ่านของผู้เล่น (ID token ของระบบบัญชี Firebase ที่เกมใช้อยู่แล้ว) ด้วยกุญแจสาธารณะของ Google
// เซิร์ฟเวอร์ไทยไม่เก็บรหัสผ่านของใคร และไม่มีความลับใดอยู่ในเครื่อง: ผู้เล่นเข้าสู่ระบบกับ Firebase ตามเดิม แล้วส่งบัตรผ่านมาให้ตรวจ
const crypto = require('crypto');

class AuthError extends Error { constructor(m) { super(m); this.code = 'auth_invalid'; } }
// ตรวจบัตรไม่ได้ตอนนี้ ไม่ใช่บัตรผิด (รอบ 360 B360-01) ต้องไม่ตอบว่าบัตรใช้ไม่ได้ เกมได้คำตอบนั้นแล้วหยุดส่งเซฟมาที่นี่ห้านาที
class AuthWait extends Error { constructor(m) { super(m); this.code = 'auth_unavailable'; } }
const b64u = s => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

class TokenVerifier {
  // o: { projectId, keys?: {kid: pem} (กุญแจคงที่ ใช้กับการทดสอบ), testMode?: รับบัตรทดสอบรูป t.<uid> (ห้ามใช้บนเครื่องจริง), fetch?, now?, certUrl? }
  constructor(o) {
    this.projectId = o.projectId; this.now = o.now || Date.now; this.fetch = o.fetch || globalThis.fetch; this.certUrl = o.certUrl || CERT_URL;
    this.testMode = !!o.testMode; this.keys = new Map(); this.keysExp = 0; this.lastFetch = 0; this.loading = null; this.cache = new Map(); this.fixed = false;
    if (o.keys) { for (const k of Object.keys(o.keys)) this.keys.set(k, TokenVerifier.toKey(o.keys[k])); this.fixed = true; }
  }
  static toKey(pem) { pem = String(pem); return /BEGIN CERTIFICATE/.test(pem) ? new crypto.X509Certificate(pem).publicKey : crypto.createPublicKey(pem); }
  async loadKeys() {
    if (this.fixed) return;
    if (this.loading) return this.loading;
    this.loading = (async () => {
      this.lastFetch = this.now();
      const r = await this.fetch(this.certUrl, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('โหลดกุญแจไม่ได้ ' + r.status);
      const j = await r.json(), m = new Map();
      for (const k of Object.keys(j)) m.set(k, TokenVerifier.toKey(j[k]));
      if (!m.size) throw new Error('ไม่มีกุญแจ');
      const cc = /max-age=(\d+)/.exec((r.headers && r.headers.get && r.headers.get('cache-control')) || '');
      this.keys = m; this.keysExp = this.now() + Math.min(Math.max(cc ? +cc[1] : 3600, 300), 86400) * 1000;
    })().finally(() => { this.loading = null; });
    return this.loading;
  }
  async keyFor(kid) {
    if (!this.fixed && (this.now() > this.keysExp || (!this.keys.has(kid) && this.now() - this.lastFetch > 60000))) { try { await this.loadKeys(); } catch (e) { if (!this.keys.size) throw new AuthWait('ตรวจบัตรผ่านไม่ได้ชั่วคราว'); } }
    const k = this.keys.get(kid); if (!k) throw new AuthError('ไม่รู้จักกุญแจของบัตรผ่าน'); return k;
  }
  // คืน { uid, exp (มิลลิวินาที), token (ข้อมูลในบัตร) } หรือโยน AuthError
  async verify(tok) {
    if (typeof tok !== 'string' || tok.length < 3 || tok.length > 8192) throw new AuthError('บัตรผ่านผิดรูป');
    const now = this.now();
    if (this.testMode && /^t\.[A-Za-z0-9_-]{1,128}$/.test(tok)) return { uid: tok.slice(2), exp: now + 3600000, token: { sub: tok.slice(2) } };
    const hit = this.cache.get(tok); if (hit) { if (hit.exp > now) return hit; this.cache.delete(tok); throw new AuthError('บัตรผ่านหมดอายุ'); }
    const ps = tok.split('.'); if (ps.length !== 3) throw new AuthError('บัตรผ่านผิดรูป');
    let h, c; try { h = JSON.parse(b64u(ps[0]).toString('utf8')); c = JSON.parse(b64u(ps[1]).toString('utf8')); } catch (e) { throw new AuthError('บัตรผ่านผิดรูป'); }
    if (!h || h.alg !== 'RS256' || typeof h.kid !== 'string') throw new AuthError('บัตรผ่านใช้วิธีลงชื่อที่ไม่รองรับ');
    const key = await this.keyFor(h.kid);
    let ok = false; try { ok = crypto.verify('RSA-SHA256', Buffer.from(ps[0] + '.' + ps[1]), key, b64u(ps[2])); } catch (e) { ok = false; }
    if (!ok) throw new AuthError('ลายเซ็นของบัตรผ่านไม่ถูกต้อง');
    if (!c || c.aud !== this.projectId || c.iss !== 'https://securetoken.google.com/' + this.projectId) throw new AuthError('บัตรผ่านไม่ใช่ของเกมนี้');
    if (typeof c.sub !== 'string' || !c.sub || c.sub.length > 128) throw new AuthError('บัตรผ่านไม่มีผู้ถือ');
    if (typeof c.exp !== 'number' || c.exp * 1000 <= now) throw new AuthError('บัตรผ่านหมดอายุ');
    if (typeof c.iat !== 'number' || c.iat * 1000 > now + 300000) throw new AuthError('เวลาออกบัตรผ่านไม่ถูกต้อง');
    const out = { uid: c.sub, exp: c.exp * 1000, token: c };
    if (this.cache.size > 5000) { let n = 0; for (const k of this.cache.keys()) { this.cache.delete(k); if (++n >= 1000) break; } }
    this.cache.set(tok, out);
    return out;
  }
}

module.exports = { TokenVerifier, AuthError, AuthWait, b64u };
