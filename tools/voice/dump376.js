'use strict';
// รอบ 376: เปิดเกมจริงแล้วคัดตารางจริงที่บทพูดต้องอ้างถึง (สินค้าร้านสะดวกซื้อ ของในตลาดนัด เมนูร้านกาแฟ) ลง tools/voice/game376.json
// บทพูดทุกประโยคที่เอ่ยชื่อของ ต้องมาจากไฟล์นี้เท่านั้น ห้ามพิมพ์ชื่อของเอง (กฎเหล็กข้อ 36 ทุกอย่างห้ามมั่ว)   ใช้: node --no-warnings tools/voice/dump376.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..');
const { boot } = require('../tests-r209/r218/lib218'), fs = require('fs'), path = require('path');
(async () => {
  const { X } = await boot(process.argv[2], [['คนคัดสามเจ็ดหก', 'r376d@test.x']]), A = X[0];
  const goods = await A.ev("(()=>{const s=window.__MW.sys.shop,g=window.__MW.sys.goods;return Object.keys(s.PROD).map(k=>[k,s.nm(k),s.PROD[k].p,s.PROD[k].c,g.CAT[k]?g.CAT[k].u||'':'',s.PROD[k].heat?1:0])})()");
  const market = await A.ev("(()=>{const m=window.__MW.sys.market;return {it:m.IT.map(r=>r.slice(0,4)),sl:m.SL.map(s=>({k:s.k,o:s.o,c:s.c,who:s.who,it:s.it}))}})()");
  const cafe = await A.ev("(()=>{const c=window.__MW.sys.cafe;return {mn:c.MN.map(r=>[r[0],c.nm(r[0]),r[1]]),sw:c.SW}})()");
  if (!(goods.length > 100 && market.it.length > 50 && cafe.mn.length === 20)) { console.error('หยุด: ตารางจริงไม่ครบ', goods.length, market.it.length, cafe.mn.length); process.exit(1); }
  fs.writeFileSync(path.join(__dirname, 'game376.json'), JSON.stringify({ goods, market, cafe }));
  console.log('สินค้า', goods.length, 'ของตลาด', market.it.length, 'แผง', market.sl.length, 'เมนู', cafe.mn.length); process.exit(0);
})();
