// รอบ 371: วางของแก้เมืองชุดที่ 1 เป็นฉบับร่างแบบที่ผู้ช่วยส่งจริง (near) เผยแพร่ในเกมทดสอบ แล้วให้ขั้นอื่นเดินตรวจต่อ
module.exports = async X => {
  const { A, K, sleep, until } = X, L = require('../rimbueng-fix1.js').list(), G = 'window.__MK350', R = K.help(L); let bad = 0;
  R.forEach((r, i) => { if (r.w) { bad++; console.log('ไม่รับ', L[i].n, r.w) } else { const q = K.on({ id: r.id, on: 1 }); if (q.w) { bad++; console.log('เผยแพร่ไม่ได้', L[i].n, q.w) } } });
  await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(`${G}.D.size===${K.D.size}`), 60000); await sleep(3000);
  console.log(bad ? 'ไม่ผ่าน ' + bad + ' ชิ้น' : 'รับและเผยแพร่ครบ ' + L.length + ' ชิ้น', '| ตัวตรวจของเครื่องมือสร้าง:', JSON.stringify(await A.ev(G + '.bad()')));
};
