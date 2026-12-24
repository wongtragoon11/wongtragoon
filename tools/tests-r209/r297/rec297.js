// ตัวฟังเสียงจากลำโพงของเกมจริง (รอบ 297 กฎเหล็กข้อ 35 ฟังเสียงก่อนใส่ แล้วฟังซ้ำในเกมจริง) ใช้กับชุดทดสอบของทุกแชตได้
// INIT ใส่ก่อนเปิดหน้าเกม (ctx.addInitScript): จดชื่อไฟล์เสียงทุกครั้งที่เกมสั่งเล่น และเก็บคลื่นที่ออกลำโพงจริง (หลังตัวกรองและตัวคุมเสียงทั้งหมด)
// names(C, t) ชื่อเสียงที่เริ่มเล่นตั้งแต่เวลา t ของ AudioContext / now(C) เวลาตอนนี้ / start(C) take(C, ไฟล์) เริ่มและหยุดอัด / level(คลื่น, อัตรา) ความดังสุด 50 มิลลิวินาที [ทุกย่าน, ลำโพงโทรศัพท์ เกิน 300 เฮิรตซ์]
const fs = require('fs');
const INIT = `(()=>{const oc=AudioNode.prototype.connect,RC=window.__REC297={on:false,L:[],R:[],log:[],sr:0};
AudioNode.prototype.connect=function(d,...a){const r=oc.call(this,d,...a);try{const c=this.context;if(d===c.destination&&!c.__rec297){c.__rec297=1;const sp=c.createScriptProcessor(16384,2,2);RC.sr=c.sampleRate;sp.onaudioprocess=e=>{if(!RC.on)return;RC.L.push(e.inputBuffer.getChannelData(0).slice());RC.R.push(e.inputBuffer.getChannelData(1).slice())};oc.call(this,sp);const g=c.createGain();g.gain.value=0;oc.call(sp,g);oc.call(g,c.destination);RC.keep=sp}}catch(x){RC.err=String(x)}return r};
const os=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(w){try{RC.log.push([Math.max(+w||0,this.context.currentTime),this.buffer,this.context.currentTime,RC.res?RC.res(this.buffer):'']);if(RC.log.length>6000)RC.log.splice(0,3000)}catch(x){}return os.apply(this,arguments)}})()`;
// หาชื่อเสียงตั้งแต่ตอนเริ่มเล่น เกมคืนหน่วยความจำของเสียงที่ไม่ใช้แล้วได้ทุกเมื่อ หาทีหลังจึงไม่รู้ชื่อ
const now = C => C.ev("(()=>{const R=globalThis['__REC'+'297'];if(!R.res)R.res=b=>{const K=window.__AUDIO.KN.buf;for(const n in K)if(K[n]===b)return n;return ''};return HOOK.eng2.c()?HOOK.eng2.c().currentTime:0})()");
const names = (C, t, t2) => C.ev(`(()=>{const K=window.__AUDIO.KN.buf,M=new Map();Object.keys(K).forEach(n=>{if(!M.has(K[n]))M.set(K[n],n)});return globalThis['__REC'+'297'].log.filter(a=>a[2]>=${t}&&a[2]<${t2 || 1e9}).map(a=>a[3]||M.get(a[1])||'?')})()`);
const start = C => C.page.evaluate(() => { const R = window.__REC297; R.L = []; R.R = []; R.on = true });
async function take(C, file) {
  const r = await C.page.evaluate(() => { const R = window.__REC297; R.on = false; const j = A => { const o = new Float32Array(A.length * 16384); A.forEach((x, i) => o.set(x, i * 16384)); const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s) }; const o = { l: j(R.L), r: j(R.R), sr: R.sr, err: R.err || '' }; R.L = []; R.R = []; return o });
  const f = s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.length >> 2) }, L = f(r.l), Q = f(r.r); if (file) wav(file, L, Q, r.sr); return { L, R: Q, sr: r.sr, err: r.err };
}
function wav(file, L, R, sr) { const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); const q = v => Math.max(-32768, Math.min(32767, Math.round(v * 32767))); for (let i = 0; i < n; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4) } fs.writeFileSync(file, b) }
// กรองต่ำกว่า 300 เฮิรตซ์ทิ้ง (สองชั้น) แล้วหาช่วง 50 มิลลิวินาทีที่ดังที่สุด หน่วยเดซิเบลเทียบเต็มสเกล
function level(w) {
  const n = w.L.length, x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = (w.L[i] + w.R[i]) / 2;
  const hp = a => { const k = Math.tan(Math.PI * 300 / w.sr), d = 1 + Math.SQRT2 * k + k * k, b0 = 1 / d, b1 = -2 / d, a1 = 2 * (k * k - 1) / d, a2 = (1 - Math.SQRT2 * k + k * k) / d, y = new Float64Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const v = b0 * a[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = a[i]; y2 = y1; y1 = v; y[i] = v } return y };
  const pk = a => { const W = Math.round(.05 * w.sr); let s = 0, m = 0; for (let i = 0; i < n; i++) { s += a[i] * a[i]; if (i >= W) s -= a[i - W] * a[i - W]; if (s > m) m = s } return Math.round(100 * Math.log10(m / W + 1e-12)) / 10 };
  return [pk(x), pk(hp(hp(x)))];
}
module.exports = { INIT, now, names, start, take, wav, level };
