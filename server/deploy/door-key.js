'use strict';
// กุญแจของผู้ดูแลเครื่องเซิร์ฟเวอร์ (รอบ 316 ผู้บงการสั่ง 25 ธ.ค. 2569 11:59) รันในเครื่องของ GitHub เท่านั้น ใช้: node server/deploy/door-key.js ไฟล์ที่จะเขียน
// คิดกุญแจใหม่ทุกครั้งจากความลับสองตัวของคลังที่ผู้บงการใส่ไว้แล้ว (TH_SSH_PASSWORD กับ BACKUP_PASSWORD) ต้องรู้ครบทั้งสองตัวจึงได้กุญแจ ไม่มีกุญแจเก็บไว้ที่ไหน ไม่มีใครเห็น และผู้บงการไม่ต้องกดอะไร
// ห้ามพิมพ์กุญแจ กุญแจสาธารณะ หรือลายนิ้วมือของมันลงบันทึกงาน คลัง หรือรายงาน: ใครได้กุญแจสาธารณะไปจะเดาความลับในเครื่องตัวเองได้ไม่จำกัดครั้ง ตอนนี้ต้องเดากับเครื่องจริงซึ่งกั้นคนต่อถี่ไว้
// เปลี่ยนค่าความลับตัวใดตัวหนึ่งในหน้า GitHub แล้วกุญแจเปลี่ยนทันที เข้าเครื่องไม่ได้ ก่อนเปลี่ยนต้องเปิดรหัสผ่านคืนก่อนด้วย mode=door text=undo แล้วเปลี่ยน แล้วสั่ง text=lock ใหม่ (วิธีอยู่ท้าย server/README.md)
const c = require('crypto'), fs = require('fs'), out = process.argv[2] || '', A = process.env.TH_SSH_PASSWORD || '', B = process.env.BACKUP_PASSWORD || '';
if (!out || !A || !B) { console.error('ยังไม่ได้ใส่ความลับ TH_SSH_PASSWORD หรือ BACKUP_PASSWORD'); process.exit(1); }
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; }, str = x => { const b = Buffer.isBuffer(x) ? x : Buffer.from(x, 'utf8'); return Buffer.concat([u32(b.length), b]); };
// ใส่ความยาวนำหน้าแต่ละตัว ความลับสองคู่ที่ต่อกันแล้วเหมือนกันจึงไม่ได้กุญแจเดียวกัน   ใช้หน่วยความจำ 256 เมกะไบต์ต่อการลองหนึ่งครั้ง เดาทีละมากๆ ไม่ได้
const seed = c.scryptSync(Buffer.concat([str(A), str(B)]), 'ipo-thai door v1', 32, { N: 1 << 18, r: 8, p: 1, maxmem: 600 * 1024 * 1024 });
const pub = c.createPublicKey(c.createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]), format: 'der', type: 'pkcs8' })).export({ format: 'der', type: 'spki' }).subarray(-32);
const T = 'ssh-ed25519', P = Buffer.concat([str(T), str(pub)]), n = c.randomBytes(4); let S = Buffer.concat([n, n, str(T), str(pub), str(Buffer.concat([seed, pub])), str('ipo-door')]); for (let i = 1; S.length % 8; i++) S = Buffer.concat([S, Buffer.from([i])]);
const key = Buffer.concat([Buffer.from('openssh-key-v1\0'), str('none'), str('none'), str(''), u32(1), str(P), str(S)]).toString('base64').match(/.{1,70}/g).join('\n');
fs.writeFileSync(out, '-----BEGIN OPENSSH PRIVATE KEY-----\n' + key + '\n-----END OPENSSH PRIVATE KEY-----\n', { mode: 0o600 }); fs.writeFileSync(out + '.pub', T + ' ' + P.toString('base64') + ' ipo-door\n', { mode: 0o600 });
// กุญแจของไฟล์สำรอง (backup-seal.sh) คิดจากความลับสองตัวเหมือนกันแต่คนละกุญแจกับทางเข้าเครื่อง รู้ตัวหนึ่งหาอีกตัวไม่ได้ ห้ามเปลี่ยนวิธีคิดของทั้งสองกุญแจ: เข้าเครื่องไม่ได้ และไฟล์สำรองที่เก็บไว้เปิดไม่ได้อีก (ค่าทดสอบล็อกไว้ที่ข้อ ก2 ของ t_door316.js)
fs.writeFileSync(out + '.bk', c.scryptSync(Buffer.concat([str(A), str(B)]), 'ipo-thai backup v2', 32, { N: 1 << 18, r: 8, p: 1, maxmem: 600 * 1024 * 1024 }).toString('hex') + '\n', { mode: 0o600 });
// ความแข็งแรงของความลับสองตัว: ความยาว (ไม่เกิน 40) จำนวนชนิดตัวอักษร จำนวนตัวที่ไม่ซ้ำ อยู่ในไฟล์ของงานเท่านั้น ห้ามพิมพ์ลงบันทึกงาน ออกได้ทางเดียวคือรายงานที่เข้ารหัส (mode=report text=door)
const q = x => [Math.min(40, [...x].length), [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(x)).length, new Set(x).size]; fs.writeFileSync(out + '.str', JSON.stringify({ th: q(A), bk: q(B), same: +(A === B) }) + '\n', { mode: 0o600 });
