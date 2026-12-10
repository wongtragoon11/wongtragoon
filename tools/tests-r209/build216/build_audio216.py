#!/usr/bin/env python3
# รอบ 216 (ผู้บงการสั่ง 11 ธ.ค. 2569 ความหิวเหลือศูนย์แล้วล้มหมดสติ): เสียงร่างล้มลงพื้น 1 ไฟล์ r_mwfall_1
# ต้นฉบับ: FilmCow Royalty Free SFX ชุด Recorded ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds ไฟล์ B/body fall 10.wav (ยังไม่เคยใช้ในเกม เกมใช้ body fall 3 5 6 8 แล้ว)
# ตัดเงียบหัวท้าย ปรับความดังตัวคูณเดียว ไม่ดัดเสียง   ใช้: python3 -I build_audio216.py ไฟล์.wav คอมมิตคลัง โฟลเดอร์ออก
import sys, os, re, json, base64, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec
import numpy as np
WAV, COMMIT, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
exec(src210[src210.index('def enc('):src210.index('E = {}; CRED')])
x = dec(WAV).astype(np.float64)
w = int(0.01 * SR); m = len(x) // w; r = 20 * np.log10(np.sqrt(np.mean(x[:m * w].reshape(m, w) ** 2, axis=1)) + 1e-9)
on = np.where(r > r.max() - 40)[0]; a = max(0.0, on[0] * 0.01 - 0.02); b = min(len(x) / SR, on[-1] * 0.01 + 0.12)
y = fade(seg(x, a, b), 3, 60); name = 'r_mwfall_1'; out = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, out, tgt=0.88)
z = dec(out); d = round(len(z) / SR, 3)
if d < 0.3 or d > 4: raise SystemExit('หยุด: ความยาวผิด %r' % d)
cr = ('FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds '
      'คอมมิต %s ไฟล์ B/%s เสียงร่างคนล้มลงพื้น ตัดช่วงวินาที %.2f ถึง %.2f ปรับระดับ %+.1f dB รอบ 216') % (COMMIT[:12], os.path.basename(WAV), a, b, 20 * np.log10(g))
if re.search(r'undefined|NaN|null|"|บัตร', cr): raise SystemExit('หยุด: ข้อความต้องห้าม')
json.dump({name: {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}}, open(os.path.join(OUT, 'entries216.json'), 'w', encoding='utf8'))
json.dump({name: cr}, open(os.path.join(OUT, 'credit216.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(name, d, round(a, 2), round(b, 2))
