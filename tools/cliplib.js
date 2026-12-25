#!/usr/bin/env node
/* ตัวทำรายการตั้งต้นของคลังเพลงและคลิปในรถ (รอบ 323) เครื่องมือของแชต ไม่ถูกโหลดโดยตัวเกม
   ดึงจากช่องทางการใน YouTube ด้วยบริการข้อมูลทางการ (ไม่อ่านหน้าเว็บ ไม่ดึงไฟล์เพลง) แล้วเขียน server/rules/clip-seed.tsv
   ใช้: node tools/cliplib.js --plan            ดูว่าจะใช้โควตากี่หน่วย ไม่ถามอะไร
        node tools/cliplib.js --run [โฟลเดอร์]   ดึงจริง เก็บของที่อ่านแล้วไว้ในโฟลเดอร์นั้น (ค่าเริ่มต้น /tmp/cliplib) สั่งซ้ำแล้วทำต่อ ไม่ถามซ้ำ
        node tools/cliplib.js --make [โฟลเดอร์]  สร้างรายการจากของที่อ่านแล้ว ไม่ใช้โควตา
        node tools/cliplib.js --check           ตรวจรายการในคลังว่ารูปถูก กุญแจตรงกับของเกม และอายุไม่เกิน 29 วันก่อนขึ้นเครื่องจริง
   โควตา: ทั้งเกมมีวันละ 10,000 หน่วย รอบแรกใช้ 2,926 หน่วย (25 ธ.ค. 2569) เซิร์ฟเวอร์เติมเพลงใหม่และตรวจซ้ำเองทุกวันอยู่แล้ว (server/src/clips.js) จึงไม่ต้องรันบ่อย
   ช่องและชนิดของช่องอยู่ที่ server/rules/clip-channels.json: k ชนิด (ตาราง KIND ของ clip-rules.js) n จำนวนหน้า หน้าละ 50 คลิป f=1 ทั้งช่อง f=0 เฉพาะที่คนดูมากสุด */
'use strict';
const fs = require('fs'), path = require('path'), R = require('../server/src/clip-rules');
const ROOT = path.join(__dirname, '..'), CF = path.join(ROOT, 'server/rules/clip-channels.json'), SF = path.join(ROOT, 'server/rules/clip-seed.tsv'), A = process.argv.slice(2), DIR = A[1] && !A[1].startsWith('--') ? A[1] : '/tmp/cliplib';
const C = JSON.parse(fs.readFileSync(CF, 'utf8')), rd = f => { try { return JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { return null; } }, wr = (f, j) => fs.writeFileSync(path.join(DIR, f), JSON.stringify(j));
// ยอดดูต่ำสุดของแต่ละหมวด (คลิปใหม่ไม่เกิน 45 วันไม่ดูยอด) ตั้งจากการอ่านรายการจริง 55,150 คลิป
const MINV = { lt: 20000, str: 50000, rock: 50000, tho: 20000, dance: 100000, life: 50000, rap: 100000, inter: 3e6, olds: 2e6, kpop: 3e6, jp: 1e6, cn: 1e6, mix: 20000, sh: 300000, gh: 200000, talk: 80000, fun: 300000 };
const FUN = /ฮาไม่จำกัด|ชิงร้อย|ตลก|ฮา(?!ร)|ขำ|หกฉาก|บริษัทฮา|เท่ง|โหน่ง|หม่ำ/;
let used = 0; async function yt(p, q) { for (let t = 0; t < 4; t++) { let r = null; try { r = await fetch('https://www.googleapis.com/youtube/v3/' + p + '?' + new URLSearchParams(Object.assign({ key: C.key }, q))); } catch (e) { await new Promise(z => setTimeout(z, 900 * (t + 1))); continue; } used++; const j = await r.json().catch(() => null); if (r.ok) return j; if (r.status < 500) { console.log('  ถามไม่ได้', p, r.status, JSON.stringify(j && j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason)); return null; } } return null; }
const pool = async (L, n, f) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < L.length) await f(L[i++]); })); };
async function run() {
  fs.mkdirSync(DIR, { recursive: true }); const P = rd('pl.json') || {}, V = rd('vid.json') || {};
  await pool(C.seed, 8, async c => { for (const [pf, n] of [[c.f ? 'UULF' : 'UULP', c.n || 1], ['UUPS', c.s || 0]]) { const key = pf + c.id.slice(2); if (!n || P[key]) continue; const L = []; let t; for (let a = 0; a < n; a++) { const r = await yt('playlistItems', Object.assign({ part: 'contentDetails', playlistId: key, maxResults: 50, fields: 'nextPageToken,items(contentDetails(videoId))' }, t ? { pageToken: t } : {})); if (!r) break; L.push(...(r.items || []).map(x => x.contentDetails.videoId)); t = r.nextPageToken; if (!t) break; } P[key] = { k: c.k, ch: c.t, L }; } });
  wr('pl.json', P); const ids = [...new Set(Object.values(P).flatMap(p => p.L))].filter(v => !(v in V)), B = []; for (let a = 0; a < ids.length; a += 50) B.push(ids.slice(a, a + 50)); console.log('คลิปที่ต้องอ่าน', ids.length, 'ใช้ไปแล้ว', used, 'หน่วย');
  await pool(B, 8, async L => { const r = await yt('videos', { part: 'snippet,contentDetails,status,statistics', id: L.join(','), fields: 'items(id,snippet(title,channelTitle,categoryId,liveBroadcastContent,publishedAt),contentDetails(duration,regionRestriction,contentRating(ytRating)),status(embeddable,privacyStatus,uploadStatus),statistics(viewCount))' }); if (!r) return; for (const v of L) V[v] = 0; for (const x of r.items || []) V[x.id] = { t: x.snippet.title, c: x.snippet.channelTitle, g: +x.snippet.categoryId, lv: x.snippet.liveBroadcastContent, p: x.snippet.publishedAt.slice(0, 10), d: x.contentDetails.duration, rr: x.contentDetails.regionRestriction, ar: x.contentDetails.contentRating && x.contentDetails.contentRating.ytRating, e: x.status.embeddable, pv: x.status.privacyStatus, up: x.status.uploadStatus, n: +(x.statistics || {}).viewCount || 0 }; });
  wr('vid.json', V); fs.writeFileSync(path.join(DIR, 'at.txt'), String(Date.now())); console.log('อ่านครบ', Object.keys(V).length, 'คลิป ใช้', used, 'หน่วย'); make();
}
function make() {
  const P = rd('pl.json'), V = rd('vid.json'); if (!P || !V) { console.log('ยังไม่ได้ดึง สั่ง --run ก่อน'); process.exit(1); } let at = 0; try { at = +fs.readFileSync(path.join(DIR, 'at.txt'), 'utf8'); } catch (e) { } if (!(at > 0)) at = Math.floor(fs.statSync(path.join(DIR, 'vid.json')).mtimeMs);
  const today = Math.floor(Date.now() / R.DAY), KD = {}, out = new Map(), why = {}, no = w => { why[w] = (why[w] || 0) + 1; }; for (const c of C.seed) KD[c.id.slice(2)] = c;
  for (const key of Object.keys(P)) { const c = KD[key.slice(4)]; if (!c) continue; for (const v of P[key].L) { const x = V[v]; if (!x) { no('ไม่มีแล้ว'); continue; }
    const w = R.unusable({ status: { embeddable: x.e, privacyStatus: x.pv, uploadStatus: x.up }, contentDetails: { contentRating: x.ar ? { ytRating: x.ar } : undefined, regionRestriction: x.rr }, snippet: { liveBroadcastContent: x.lv } }); if (w) { no(w); continue; } if (R.nasty(x.t)) { no('ไม่เหมาะกับเด็ก'); continue; }
    const d = R.sec(x.d); let g = R.cats(c.k, d, x.t, x.g); if (c.k === 'fun' && c.w) g = FUN.test(x.t) ? g : []; if (!g.length) { no('ไม่เข้าหมวด'); continue; } const pd = Math.floor(Date.parse(x.p) / R.DAY); if (x.n < (MINV[g[0]] || 0) && today - pd > 45) { no('ยอดดูน้อย'); continue; }
    const t = R.title(x.t), o = out.get('y' + v); if (!t) continue; if (o) { for (const a of g) if (!o.g.includes(a)) o.g.push(a); continue; } out.set('y' + v, { t, c: R.safe(x.c, 40), d, g: g.slice(), w: x.n, p: pd }); } }
  // เพลงเดียวกันหลายฉบับ (ชื่อและช่องตรงกันหลังตัดป้าย) เก็บฉบับที่คนดูมากสุด
  const D = new Map(); for (const [k, a] of out) { const q = R.bare(a.t) + '|' + a.c + '|' + a.g[0], o = D.get(q); if (!o || a.w > o[1].w) D.set(q, [k, a]); } const L = [...D.values()].sort((a, b) => b[1].w - a[1].w), ch = [], ci = new Map(), N = {};
  const it = L.map(([k, a]) => { if (!ci.has(a.c)) { ci.set(a.c, ch.length); ch.push(a.c); } a.g.forEach(g => { N[g] = (N[g] || 0) + 1; }); return [k, a.t, ci.get(a.c), a.d, a.g.join(','), a.w, a.p]; });
  // TikTok: รหัสที่ถามที่มาแล้วว่ามีจริง (tt.json ในโฟลเดอร์งาน [[รหัส, ชื่อ, ช่อง]]) ไม่มีไฟล์ = ใช้ของเดิมในรายการ
  let tt = rd('tt.json'); if (!tt) try { const o = load(); tt = o.it.filter(r => r[0][0] === 't').map(r => [r[0].slice(1), r[1], o.ch[r[2]]]); } catch (e) { tt = []; } for (const [v, t, c] of tt) { if (!R.ID.t.test(v) || R.nasty(t)) continue; const cc = R.safe(c, 40); if (!ci.has(cc)) { ci.set(cc, ch.length); ch.push(cc); } it.push(['t' + v, R.title(t) || 'คลิปของ ' + cc, ci.get(cc), 0, 'tt', 0, 0]); N.tt = (N.tt || 0) + 1; }
  fs.writeFileSync(SF, JSON.stringify({ at, ch }) + '\n' + it.map(r => r.join('\t')).join('\n') + '\n'); console.log('เขียน', it.length, 'คลิป', fs.statSync(SF).size, 'ไบต์', JSON.stringify(N)); console.log('ไม่เอา', JSON.stringify(why));
}
// บรรทัดแรก {at เวลาที่อ่านจาก YouTube, ch ชื่อช่อง} บรรทัดต่อไป รหัส ชื่อ ช่อง วินาที หมวด ยอดดู วันที่ลง คั่นด้วยแท็บ เรียงยอดดูมากไปน้อย
function load() { const L = fs.readFileSync(SF, 'utf8').split('\n'), H = JSON.parse(L[0]); return { at: H.at, ch: H.ch, it: L.slice(1).filter(Boolean).map(l => { const r = l.split('\t'); return r.length === 7 ? [r[0], r[1], +r[2], +r[3], r[4], +r[5], +r[6]] : r; }) }; }
function check() {
  const B = [], J = load(), G = fs.readFileSync(path.join(ROOT, 'src/game/security-guard.js'), 'utf8'), S = new Set(), age = (Date.now() - J.at) / R.DAY; const bad = m => { if (B.length < 20) B.push(m); };
  if (!G.includes('apiKey:"' + C.key + '"')) bad('กุญแจใน clip-channels.json ไม่ตรงกับกุญแจหน้าเว็บของเกม (src/game/security-guard.js)'); if (J.it.length < 20000) bad('คลิปในรายการตั้งต้นเหลือ ' + J.it.length + ' ต้องไม่น้อยกว่า 20,000');
  for (const r of J.it) { const [k, t, c, d, g] = r; if (!R.KEY.test(k) || S.has(k)) bad('รหัสผิดหรือซ้ำ ' + k); S.add(k); if (typeof t !== 'string' || !t || t.length > 90 || R.safe(t, 90) !== t) bad('ชื่อผิดรูป ' + k + ' ' + t); if (typeof J.ch[c] !== 'string') bad('ช่องไม่มี ' + k); if (!Number.isInteger(d) || d < 0) bad('ความยาวผิด ' + k); if (!g || !g.split(',').every(x => R.CNAME[x] && !R.LIVE.has(x))) bad('หมวดผิด ' + k + ' ' + g); if (R.nasty(t)) bad('ชื่อไม่เหมาะกับเด็ก ' + k + ' ' + t); }
  if (B.length) { console.log('รายการคลังเพลงไม่ผ่าน'); B.forEach(x => console.log('  ' + x)); process.exit(1); } console.log('รายการคลังเพลงผ่าน', J.it.length, 'คลิป', J.ch.length, 'ช่อง อ่านจาก YouTube เมื่อ', age.toFixed(1), 'วันก่อน' + (age > 20 ? ' เก่าเกิน 20 วัน เซิร์ฟเวอร์จะไล่ตรวจใหม่เอง ถ้าจะตั้งเครื่องใหม่ให้ดึงใหม่ก่อน' : ''));
}
if (A[0] === '--run') run(); else if (A[0] === '--make') make(); else if (A[0] === '--check') check(); else { const n = C.seed.reduce((a, c) => a + (c.n || 1) + (c.s || 0), 0); console.log('ช่อง', C.seed.length, 'รายการหน้า', n, 'หน่วย บวกอ่านรายละเอียดอีกไม่เกิน', n, 'หน่วย'); }
