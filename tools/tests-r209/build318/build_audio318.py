#!/usr/bin/env python3
# รอบ 318: เสียงของระบบเพื่อนและส่องกล้อง 4 ไฟล์ จากชุดเสียงที่ผู้บงการส่งมา (ผู้บงการสั่ง 25 ธ.ค. 2569 12:13 "ในนั้นก็น่าจะมีเสียงส่องกล้อง เสียงหยุดดูกล้อง")
# ใช้: python3 -I build_audio318.py โฟลเดอร์ไฟล์ต้นทาง(ชื่อ.ogg)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับเสียงอื่นในเกม)
# ฟังก์ชันคัดลอกจาก build302/build_audio302.py ไม่ดัดระดับเสียง ไม่สังเคราะห์ ตัดหัวท้ายและปรับความดังเท่านั้น
import sys, os, json, subprocess, hashlib
import numpy as np
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
CR = 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็น%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่รู้ผู้บันทึกต้นฉบับ (รอบ 318 ตัดช่วงวินาที %.2f ถึง %.2f ปรับความดัง ไม่ดัดระดับเสียง)'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p): return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def r50(x):
    w = int(.05 * SR); k = max(1, len(x) // w)
    if len(x) < w: return np.array([20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)])
    return 20 * np.log10(np.sqrt((x[:k * w].reshape(k, w) ** 2).mean(1)) + 1e-12)
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) // 2)); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def norm_peak(y, path, lo=0.80, hi=0.93, tgt=0.87):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(10):
        enc(y, path); pz = float(np.abs(dec(path)).max())
        if lo <= pz <= hi: return gt
        k = tgt / max(pz, 1e-9); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
META = {}; CRED = {}
def put(name, path, d, lp, cred, info):
    b = open(path, 'rb').read()
    if not 2000 < len(b) < 130000: raise SystemExit('หยุด: ขนาดไฟล์นอกช่วง %s %d' % (name, len(b)))
    META[name] = {'d': round(d, 3), 'l': lp, 'bytes': len(b), 'info': dict(info, md5=hashlib.md5(b).hexdigest())}; CRED[name] = cred
# [ชื่อในเกม, ไฟล์ต้นทาง, หน้าที่]
LIST = [
 ('r_camon_1', 'lookon', 'เสียงเริ่มส่องกล้องดูเพื่อน'),
 ('r_camoff_1', 'lookoff', 'เสียงหยุดส่องกล้อง'),
 ('r_frask_1', 'teamask', 'เสียงมีคนขอเป็นเพื่อน'),
 ('r_fryes_1', 'teamaccept', 'เสียงเป็นเพื่อนกันแล้ว'),
]
for name, src, role in LIST:
    x = dec(os.path.join(SRC, src + '.ogg')); hop = 441; e = np.array([np.sqrt((x[j:j + hop] ** 2).mean()) for j in range(0, len(x) - hop, hop)]); e = 20 * np.log10(e + 1e-9)
    act = np.nonzero(e > e.max() - 46)[0]; s = max(0, act[0] * hop - int(.006 * SR)); t = min(len(x), (act[-1] + 1) * hop + int(.03 * SR)); y = fade(x[s:t], .003, .04)
    if len(y) < int(.21 * SR): y = np.concatenate([y, np.zeros(int(.22 * SR) - len(y))])
    p = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, p); r = r50(dec(p))
    put(name, p, len(y) / SR, None, CR % (src, role, s / SR, t / SR), dict(src=src + '.ogg', gain_db=round(20 * np.log10(g), 1), top50=round(float(r.max()), 1), at=round(float(r.argmax() * .05), 2)))
    print('%-10s %-10s ยาว %5.2f (%.2f-%.2f) ดังสุด %6.1f เพิ่ม %5.1f dB %d ไบต์' % (name, src, len(y) / SR, s / SR, t / SR, r.max(), 20 * np.log10(g), META[name]['bytes']))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์')
