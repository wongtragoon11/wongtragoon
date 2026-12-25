// รอบ 325: รันชุดทดสอบเดิมด้วยเครื่องยนต์ของ Safari หรือ Firefox แทน Chrome โดยไม่แก้ชุดทดสอบ
// ลงครั้งแรก: node /opt/npm-tools/node_modules/playwright/cli.js install webkit firefox
// ใช้: IPO_ENG=webkit IPO_TH=1 IPO_PRIV=1 node --no-warnings -r ./tools/tests-r209/r325/engine325.js tools/tests-r209/r325/t_slow325.js index.html   (IPO_ENG=firefox ก็ได้)
// ข้อจำกัดที่วัดได้บนหน้าเปล่า 25 ธ.ค. 2569: WebKit บน Linux ถอดรหัสเสียงไม่ได้ทุกชนิด Firefox ถอดได้แต่ไม่มีอุปกรณ์เสียงให้เล่น ข้อที่ฟังเสียงจริงหรือนับเหตุการณ์ที่หาเสียงไม่ได้ (SYN) จึงตกเสมอ เกมรุ่นก่อนแก้ก็ตกเท่ากัน
// ใช้ดูการโหลด การเข้าเกม และตาราง ไม่ใช่ดูเสียง  Firefox บางครั้งหยุดที่ตัวช่วยทดสอบ (Execution context was destroyed) ให้รันใหม่
'use strict';
const M = require('module'), old = M._load, E = process.env.IPO_ENG || 'webkit', P = '/opt/npm-tools/node_modules/playwright';
let told = 0; const en = pw => ({ launch: async () => { const b = await pw[E].launch({ headless: true, firefoxUserPrefs: { 'media.autoplay.default': 0, 'media.autoplay.blocking_policy': 0 } }); if (!told) { told = 1; console.log('วัดได้ เบราว์เซอร์ ' + E + ' ' + b.version()); } return b; } });
M._load = function (r, ...a) { const m = old.call(this, r, ...a); return r === P ? new Proxy(m, { get: (t, k) => k === 'chromium' ? en(t) : t[k] }) : m; };
