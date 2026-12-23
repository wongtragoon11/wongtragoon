// รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง: ตัววัดของข้อ ข4 ชุด t_loop270.js (เครื่องมือวัด ไม่อยู่ในด่าน ไม่ถูกโหลดโดยตัวเกม)
// รันข้อ ก ถึง ข ของ t_loop270.js ตัวจริง (อ่านจากไฟล์นั้นโดยตรง ไม่คัดลอกโค้ด) แล้วพิมพ์เวลาที่เครื่องคนเดินเท้าโหลดเพลงจากรถรอบตัวทุกครั้ง
// จำนวนครั้งที่โหลดใน 60 วินาทีก่อนหน้าแต่ละครั้ง ระยะห่างจากเพดานงบ (NLBUD ครั้งต่อนาที) และเวลาที่ตัวนับงบเกินขยับ
// ใช้: node tools/tests-r209/r270/m_loop270.js index.html   (ตั้ง IPO_TH=1 เพื่อรันกับเซิร์ฟเวอร์ไทยของชุดทดสอบ)
// M270_SLOW=มิลลิวินาที ตั้งรอบของตัวจดลำดับเพลงเครื่องผู้โดยสารและคนเดินเท้า (จำลองเครื่องทดสอบงานหนัก) M270_FIX=0 วัดกับชุดทดสอบแบบก่อนแก้ B267-20 (อ่านลำดับทันที ไม่รอตัวจด) M270_TRACE=1 พิมพ์สภาพเครื่องเล่นของคนเดินเท้าทุกครั้งที่เปลี่ยน
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const SRC = path.join(__dirname, 't_loop270.js');
let s = fs.readFileSync(SRC, 'utf8');
const cut = s.indexOf('  // ---------- ค คนขับลงจากรถ');
if (cut < 0) { console.error('m_loop270: หาจุดตัดหลังข้อ ข ไม่เจอ'); process.exit(2) }
const REC = "await C.ev(`(window.M270={L:[],B:[],T:[],k:'',b:0,n:0},setInterval(()=>{try{const N=${RD}.NR,M=window.M270,t=Date.now();if(N.loadN!==M.n){M.n=N.loadN;const i=window.YTSTUB&&window.YTSTUB.info();M.L.push([t,i?i.v:''])}if(N.budN!==M.b){M.b=N.budN;M.B.push(t)}const i=window.YTSTUB&&window.YTSTUB.info(),R9=${RD},X=R9.RX,r=R9.nrec(${J(ua)}),k=[i?i.v+'/'+i.s+'/'+(i.ad||0)+'/'+Math.floor(i.t):'',X.cur?X.cur.k:'',X.endK||'',X.errK||'',N.cur?1:0,N.L.length,r?r.v+'|'+r.pid+'|'+r.t0:'',R9.outOk()?1:0].join(' ');if(k!==M.k){M.k=k;M.T.push([t,k])}}catch(e){}},50),1)`);\n";
const mark = "  // ---------- ข เพลงเดียววนซ้ำ";
if (s.indexOf(mark) < 0) { console.error('m_loop270: หาจุดเริ่มข้อ ข ไม่เจอ'); process.exit(2) }
let head = s.slice(0, cut).replace(mark, REC + mark);
const W8 = "const c8 = await until(C, playingV(P1), 8000);";
if (head.indexOf(W8) < 0) { console.error('m_loop270: หาจุดอ่านลำดับเพลงของข้อ ข4 ไม่เจอ'); process.exit(2) }
head = head.replace(W8, W8 + " const ic8 = await yt(C), q8 = await seqOf(C);");
if (process.env.M270_FIX === '0') head = head.replace(/const r8 = \[[^\n]*\n/, "const r8 = [1, 1, 1];\n");
if (process.env.M270_SLOW) head = head.replace("if(!HOOK.carSong())c.f++}}catch(e){}},100),1)", "if(!HOOK.carSong())c.f++}}catch(e){}}," + (+process.env.M270_SLOW) + "),1)");
const tailCode = `
  console.log('ตัววัด: ตอนอ่านลำดับเพลง เครื่องคนเดินเท้า รอเพลงสุดท้ายได้ใน ' + c8 + ' มิลลิวินาที (0 = ไม่ได้) เครื่องเล่นเล่นเพลง ' + (ic8 && ic8.v) + ' สถานะ ' + (ic8 && ic8.s) + ' ท่อน ' + (ic8 && ic8.t) + ' ตัวจดลำดับจดเพลงสุดท้ายไว้ ' + q8[q8.length - 1] + ' หลังรอตัวจด ' + J(r8) + ' จดไว้ ' + sC[sC.length - 1]);
  const m = await C.ev('window.M270'), bud = await rd(C, '({budN:R.NR.budN,loadN:R.NR.loadN,NL:R.NLBUD||6})'), end = Date.now();
  const L = m.L, t0 = L.length ? L[0][0] : end;
  console.log('ตัววัด: เครื่องคนเดินเท้าโหลดเพลงจากรถรอบตัว ' + L.length + ' ครั้ง ตัวนับงบเกิน ' + bud.budN + ' ครั้ง');
  let minSlack = 1e9;
  L.forEach((x, i) => { const prev = L.slice(0, i).filter(y => x[0] - y[0] < 60000).length, six = i >= 6 ? x[0] - L[i - 6][0] - 60000 : null; if (six !== null && six < minSlack) minSlack = six;
    console.log('  โหลดครั้งที่ ' + (i + 1) + ' ' + x[1] + ' เวลา ' + ((x[0] - t0) / 1000).toFixed(1) + ' วินาที มีโหลดใน 60 วินาทีก่อนหน้า ' + prev + ' ครั้ง' + (six === null ? '' : ' ครั้งที่หกย้อนหลังพ้น 60 วินาทีมาแล้ว ' + (six / 1000).toFixed(1) + ' วินาที')) });
  console.log('ตัววัด: ระยะห่างจากเพดานงบที่น้อยที่สุด ' + (minSlack === 1e9 ? 'ไม่มี' : (minSlack / 1000).toFixed(1) + ' วินาที') + ' งบเกินตอน ' + J(m.B.map(t => +((t - t0) / 1000).toFixed(1))) + ' ลำดับเพลงของคนเดินเท้า ' + J(sC));
  if (process.env.M270_TRACE || !J(sC.slice(-5)).includes(J(want4).slice(1,-1)) || bud.budN) m.T.forEach(x => console.log('  สภาพ ' + ((x[0] - t0) / 1000).toFixed(2) + ' ' + x[1]));
  done('ตัววัดข้อ ข4 รอบ 270'); await H.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1) });
`;
const mod = new Module(SRC, module); mod.filename = SRC; mod.paths = Module._nodeModulePaths(path.dirname(SRC));
mod._compile(head + tailCode, SRC);
