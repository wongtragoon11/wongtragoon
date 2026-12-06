#!/usr/bin/env python3
# ไฟล์ฟังตัวอย่างรอบ 210 ส่วนที่ 1 สำหรับผู้บงการ (ใช้: nice -n 10 python3 -I audition210.py โฟลเดอร์ out ไฟล์ออก.mp3)
# ต่อไฟล์เสียงใหม่ทุกไฟล์ของ build_audio210.py ตามลำดับ เว้นเงียบ 1 วินาทีระหว่างไฟล์ ไม่แต่งเสียง ไม่ดัดความเร็ว ไม่มีเสียงพูด
# ไฟล์ลูป: เล่นช่วงลูปหนึ่งรอบแล้วต่อด้วยต้นลูปอีก 4 วินาที เพื่อให้ได้ยินรอยต่อ (สารบัญบอกเวลาของรอยต่อ)
import sys, os, json, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build207'))
from au import SR, dec
import numpy as np
Dd, OUTF = sys.argv[1], sys.argv[2]
use = json.load(open(os.path.join(Dd, 'use210.json'), encoding='utf8'))
ent = json.load(open(os.path.join(Dd, 'entries210.json'), encoding='utf8'))
ORDER = ['mwtidle', 'mwthorn', 'mwtbrk', 'mwtgo', 'mwtmid', 'mwtmop']
names = []
for g in ORDER:
    names += sorted(n for n in use if n.startswith('r_' + g + '_'))
assert sorted(names) == sorted(use), 'มีไฟล์ที่ไม่อยู่ในลำดับ'
out = []; t = 0.0; idx = []
for n in names:
    y = dec(os.path.join(Dd, n + '.mp3')); seam = None
    if 'l' in ent[n]:
        a, b = ent[n]['l']; L = y[int(round(a * SR)):int(round(b * SR))]
        y = np.concatenate([L, L[:4 * SR]]); seam = t + len(L) / SR
    idx.append((t, n, use[n], len(y) / SR, seam)); out += [y, np.zeros(SR, dtype=np.float32)]; t += len(y) / SR + 1.0
y = np.concatenate(out); pk = float(np.abs(y).max()); assert pk < 0.99, pk
raw = OUTF + '.f32'; y.astype(np.float32).tofile(raw)
subprocess.run(['nice', '-n', '10', 'ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw,
                '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', OUTF], check=True)
os.remove(raw)
print('ยาว %.1f วินาที ยอดสูงสุด %.3f ไฟล์ %d' % (t, pk, len(names)))
for t0, n, u, d, s in idx:
    print('%d:%04.1f %s %s (%.1f วินาที)%s' % (int(t0 // 60), t0 % 60, n, u, d, '' if s is None else ' รอยต่อลูปที่ %d:%04.1f' % (int(s // 60), s % 60)))
