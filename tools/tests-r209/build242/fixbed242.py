#!/usr/bin/env python3
# รอบ 242 (ผู้บงการสั่ง 19 ธ.ค. 2569 02:43 ถึง 02:48 เลือกข้อ ก): ลดความดังของลูปบรรยากาศประจำเขตที่ดังกลบเสียงอื่น ให้เทียบกับย่านรื่นรมย์
# แก้เฉพาะตัวเลขความดัง (ช่องสุดท้าย) ของ beds ในรายการชุดเสียงประจำ (ก้อน sfx189 ใน index.html) แบบแทนข้อความเฉพาะจุด ไฟล์เสียงไม่เปลี่ยน
# ตัวเลขต้องตรงกับลูปประจำเขตใน src/modern/systems/districtSystem.js (ตัวตรวจ manOk ของเกมเทียบกัน) วิธีคิดอยู่ใน docs/rules/modern-world-add-r242.md ข้อ 242.1
# ใช้: python3 -I tools/tests-r209/build242/fixbed242.py โฟลเดอร์คลัง   รันซ้ำได้ (ค่าตรงแล้วไม่แก้)
import sys, os, json
ROOT = sys.argv[1]; pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read()
NEW = {'mw2': 0.0327, 'mw3': 0.0355, 'mwr1': 0.0479, 'mws1': 0.1567}
tag = '<script type="application/json" id="sfx189">'
if s.count(tag) != 1: raise SystemExit('หยุด: ไม่พบรายการชุดเสียงประจำ')
i = s.index(tag) + len(tag); j = s.index('</script>', i); body = s[i:j]; M = json.loads(body); n = 0
for z, g in NEW.items():
    b = M['beds'].get(z)
    if not isinstance(b, list) or len(b) != 7: raise SystemExit('หยุด: ไม่พบลูปประจำเขต ' + z)
    if b[6] == g: continue
    old = json.dumps(z) + ':' + json.dumps(b, separators=(',', ':')); b2 = b[:6] + [g]
    if body.count(old) != 1: raise SystemExit('หยุด: หาข้อความเดิมของ %s ไม่ได้หนึ่งที่' % z)
    body = body.replace(old, json.dumps(z) + ':' + json.dumps(b2, separators=(',', ':'))); n += 1
M2 = json.loads(body)
if any(M2['beds'][z][6] != g for z, g in NEW.items()) or {k: v for k, v in M2['beds'].items() if k not in NEW} != {k: v for k, v in M['beds'].items() if k not in NEW}: raise SystemExit('หยุด: ผลแก้ไม่ตรง')
if n: open(pi, 'w', encoding='utf8').write(s[:i] + body + s[j:])
print('fixbed242: แก้', n, 'เขต', json.dumps({z: M2['beds'][z][6] for z in NEW}))
