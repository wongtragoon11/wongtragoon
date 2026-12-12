# รอบ 222 ส่วนที่ 8: แยกไฟล์เสียงจากหน้าฟังเลือกชุดที่ 6 ที่เผยแพร่แล้ว (ไฟล์ที่ผู้บงการฟังจริงทุกไบต์) เป็นโฟลเดอร์ aud6 (key_เลข.mp3 และ map.json)
# ใช้: python3 -I extract222i.py หน้าฟังเลือกชุดที่6.html โฟลเดอร์ออก
import sys, os, re, json, base64, html
SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
s = open(SRC, encoding='utf8').read(); M = {}
for k, v, f, b in re.findall(r'<input type="radio" name="([a-z0-9]+)" value="(\d+)" data-f="([^"]+)" data-a="data:audio/mpeg;base64,([^"]+)"', s):
    b = base64.b64decode(b)
    if b[:3] != b'ID3' and b[:2] != b'\xff\xfb' and b[:2] != b'\xff\xf3': raise SystemExit('หยุด: ไม่ใช่ MP3 %s_%s' % (k, v))
    open(os.path.join(OUT, '%s_%s.mp3' % (k, v)), 'wb').write(b); M.setdefault(k, []).append([int(v), html.unescape(f)])
json.dump(M, open(os.path.join(OUT, 'map.json'), 'w'), ensure_ascii=False)
print('ok', {k: len(v) for k, v in M.items()})
