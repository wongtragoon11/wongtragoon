'use strict';
// ตัวช่วยของชุดทดสอบเงินรอบ 278 ของรอบ 284 และขั้นพลังรอบ 286: เปิดสมุดของเกมตัวจริงครบทุกเล่มเหมือนในเกม (src/game/money-ledger.js item-ledger.js realm-ledger.js และ add rem remN ของ item-economy-system.js) ในโปรแกรมทดสอบโดยไม่ต้องเปิดเบราว์เซอร์ ใช้โค้ดของเกมบรรทัดต่อบรรทัด ไม่ใช่ของเลียนแบบ
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, '..', '..', 'src/game', f), 'utf8');
const REG = ['money-ledger.js', 'item-ledger.js', 'realm-ledger.js'].flatMap(f => [...src(f).matchAll(/^\/\/#region \[game (\d{6})\][^\n]*\n([\s\S]*?)\n\/\/#endregion/gm)].map(m => [m[1], m[2]])).sort((a, b) => a[0] - b[0]).map(m => m[1]); // เรียงตามเลขลำดับเหมือนในเกม
const BAG = src('item-economy-system.js').split('\n').filter(l => /^function (add|rem|remN)\(/.test(l)); if (BAG.length !== 3) throw new Error('หา add rem remN ในเกมไม่ครบ');
const SIG = src('security-guard.js').split('\n').filter(l => /^function (sg99|sgSt99)\(/.test(l)).concat(src('game-core.js').split('\n').filter(l => /^const okSave=/.test(l))); if (SIG.length !== 3) throw new Error('หา sg99 sgSt99 okSave ในเกมไม่ครบ'); // ลายเซ็นของเซฟ ใช้กับสำเนาในเครื่อง (รอบ 289)
const CODE = SIG.concat(BAG, REG).join('\n'), RT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rules', 'realm-tables.json'), 'utf8')).N.map(v => [0, 0, 0, v]); // ตารางแต้มต่อขั้นของเกม
// เครื่องเล่นหนึ่งเครื่อง: S = เซฟในหน่วยความจำ  clock = นาฬิกาจำลอง  save() = เซฟแบบเดียวกับเกม คืนก้อนที่ส่งขึ้นเซิร์ฟเวอร์
function device(S, clock, gm, I) {
  const INVL = { on: false, m: {}, dupe: 0 }; I = I || new Proxy({}, { get: (t, k) => ({ n: String(k) }) }); // ไม่ส่งตารางของมา ถือว่ารู้จักทุกชื่อ
  const log = [], win = { __CSYNC: { sv: 0 } }, FD = class extends Date { static now() { return clock.t; } }, doc = { querySelector: () => ({ content: '1798087800372' }) }, CHK = [], iv = [], LS = new Map(), store = { getItem: k => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => { LS.set(k, String(v)); }, removeItem: k => { LS.delete(k); } };
  let saves = 0; const D = { S, win, log, CHK, LS, store, saves: 0 };
  const save = () => { S.sv = (S.sv || 0) + 1; D.X.mnySeal(); D.X.xpgSeal(); saves++; D.saves = saves; D.last = { js: JSON.stringify(S), sv: S.sv, st: S.step }; return D.last; }; D.save = save;
  D.X = new Function('S', 'I', 'INVL', 'window', 'document', 'bugLog', 'isGM', 'CHK', 'save', 'Date', 'setInterval', 'clearInterval', 'setTimeout', 'R', 'localStorage', 'say', CODE + '\nreturn {svFix,svBad,SVX,LCP,ledPick,ledCopy,ledWhy,lcSave,sg99,RL,xpg,xpgSeal,xpgGood,rlBoot,rlSync,ML,mny,mnySeal,mlBoot,mlSync,mlTimer,GDL,gdRun,grd,mnyGood,mlStr,MLCAP,IL,itx,add,rem,remN,ilSync,ilMend,ilMw,ilStr,ilFp,ilBoot,ILCAP}')(S, I, INVL, win, doc, (a, b) => log.push(a + ': ' + b), () => !!gm, CHK, save, FD, f => { iv.push(f); return iv.length; }, i => { if (i > 0) iv[i - 1] = null; }, f => { f(); return 1; }, RT, store, t => log.push(t));
  D.mny = D.X.mny; D.ML = D.X.ML; D.IL = D.X.IL; D.INVL = INVL; D.ack = sv => { win.__CSYNC.sv = Math.max(win.__CSYNC.sv, sv); }; D.second = () => { for (const f of iv.slice()) if (f) f(); }; D.tickF = D.second; D.xpg = D.X.xpg; D.RL = D.X.RL; return D;
}
const fresh = o => Object.assign({ step: 20, coin: 1000, gold: 1000000, sm: 500, sh: 50, sx: 5, sv: 0, inv: [], rj200: { cash: 500 }, mw: { cash: 15000 } }, o || {});
// รายการจริงของเกม 24 แบบ ใช้สูตรเดียวกับที่เกมคิดเอง (คิดที่นี่ซ้ำด้วยเลขจากตารางของเกม ไม่เรียกกติกา) คืนฟังก์ชันที่เปลี่ยนเงินผ่าน mny
function acts(D, T, rnd, day) {
  const S = D.S, m = D.mny, ids = ['pill_hp', 'pill_qi', 'herb_sp', 'talis'].filter(i => T.I[i] && T.I[i].p > 0), it = ids[rnd(ids.length)], q = 1 + rnd(9), sel = Object.keys(T.SELLP), sl = sel[rnd(sel.length)], mk = Object.keys(T.MD).filter(k => T.COIN[k] && (T.MD[k].lo !== undefined || T.MD[k].sh)), k = mk[rnd(mk.length)], c = T.COIN[k], md = T.MD[k], sp = Object.keys(T.MWP), w1 = sp[rnd(sp.length)], w2 = sp[rnd(sp.length)];
  return [
    () => m('shop,' + it + ',' + q, () => { S.gold -= q * T.I[it].p * 100; }), () => m('heal,' + S.step, () => { S.gold -= (5 + 2 * S.step) * 100; }), () => m('smat,' + sl + ',' + q, () => { S.coin += q * T.SELLP[sl]; }),
    () => m('sell,' + it + ',' + q, () => { S.gold += Math.floor(q * T.I[it].p * 50); }), () => m('recy,' + it + ',' + q, () => { S.gold += Math.floor(T.I[it].p * .5) * q * 100; }), () => { if (S.coin >= 200) m('cuse', () => { S.coin -= 200; S.gold += 100; }); },
    () => { const n = 1 + rnd(3); if (S.gold >= 10000 * n) m('ex,2,' + n, () => { S.gold -= 10000 * n; S.sm += n; }); }, () => { if (S.sm >= 1) m('ex,3,1', () => { S.sm -= 1; S.gold += 9500; }); },
    () => m('pkc,' + k, () => { S.coin += c[0] + rnd(c[1] - c[0] + 1); }), () => m('pkc,' + k, () => { S.coin += c[0] + rnd(c[1] - c[0] + 1); }), () => { const a = md.lo !== undefined ? (Array.isArray(md.lo) ? md.lo.map(v => v * 100) : [md.lo * 100, md.lo * 100]) : md.sh; m('pkg,' + k, () => { S.gold += a[0] + rnd(a[1] - a[0] + 1); }); },
    () => m('luck,' + S.step, () => { S.coin += 20 * (1 + S.step); }), () => m('fwhl,2,l', () => { S.gold += Math.round(20000 * .6) * 100; }), () => m('box,1,c', () => { S.coin += Math.round(600 * 1.2); }), () => { if (S.bqN === day + '|14') return; S.bqN = day + '|' + (S.bqN && S.bqN.startsWith(day) ? +S.bqN.split('|')[1] + 1 : 1); m('bnty,1,kill,20,' + day, () => { S.gold += 150000; S.coin += 900; }); },
    () => m('enc,c,' + S.step, () => { S.coin += Math.round((30 + 10 * S.step) * 2); }), () => { if (S.sh >= 1) m('forge,' + it + ',3', () => { S.sh -= 1; S.sm += 97; }); }, () => m('mis,e12.s8', () => { S.gold += 100 * (Math.round(300 * 13 * 1.5) + Math.round(300 * 9)); }),
    () => { S.rj200.cash >= 30 && m('rjbuy,lj', () => { S.rj200.cash -= 30; }); }, () => m('rjsell,leaf-3.fish-2', () => { S.rj200.cash += 24; }), () => { const v = T.MWP[w1] * 2 + T.MWP[w2]; if (w1 !== w2 && S.mw.cash >= v) m('mshop,' + w1 + '-2.' + w2 + '-1', () => { S.mw = Object.assign({}, S.mw, { cash: S.mw.cash - v }); }); },
    () => m('mcsh', () => { S.mw.cash += 10; }), () => m('mfk', () => { S.mw.cash += 15; }), () => { if (S.mw.cash >= 17) m('mtr', () => { S.mw.cash -= 17; }); }];
}
module.exports = { device, fresh, acts, CODE };
