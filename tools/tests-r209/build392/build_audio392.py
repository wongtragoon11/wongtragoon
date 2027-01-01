#!/usr/bin/env python3
# รอบ 392: เสียงของที่นั่งและที่นอนตามผิวจริง 25 ไฟล์ (ผู้บงการสั่ง 2 ม.ค. 2570 02:20 "พื้นเก้าอี้มันก็มีพื้นต่างๆ ... โดนเหยียบเก้าอี้อะไรมันก็มี มีทุกอย่าง")
# ใช้: python3 -I build_audio392.py โฟลเดอร์ไฟล์ต้นทาง  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps) และ snd/meta.json   ฟังก์ชันคัดลอกจาก build389/build_audio389.py
# ต้นทาง: L ชุดเสียงที่ผู้บงการส่งมา (chair = เหยียบเก้าอี้ cloth = เหยียบผ้าหรือที่นอน cadeira_ringindo = เก้าอี้ลั่น)  F FilmCow คอมมิต 0c234faec13f  S ชุดข้อมูล FSD50K (Freesound)
import sys, os, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True); PAD = .1
HITDB = -15.0
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p, a=None, d=None, hp=0, eq=''):
    c = ['ffmpeg', '-v', 'error'] + (['-ss', '%.4f' % a] if a else []) + (['-t', '%.4f' % d] if d else []) + ['-i', p] + (['-af', ','.join((['highpass=f=%d' % hp] if hp else []) + ([eq] if eq else []))] if hp or eq else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(run(c), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) - 1)); y[:na] *= np.sin(np.linspace(0, np.pi / 2, na)) ** 2; y[-nb:] *= np.cos(np.linspace(0, np.pi / 2, nb)) ** 2; return y
# [ชื่อในเกม, แหล่ง, ไฟล์, หน้าที่, เริ่ม, ยาว, ตัดทุ้ม, เฟดหน้า, เฟดหลัง, ความดังของช่วงที่ดังสุด (dB)]
BY = {'146982': ('Chair-Folding_Chair-Metal-Person-Sit-01.wav', 'D W'), '146983': ('Chair-Folding_Chair-Metal-Person-Sit-02.wav', 'D W')}
LIST = [('r_mwqbed_%d' % i, 'L', 'clothstep%d.ogg' % i, 'ก้าวบนที่นอน', 0, .62, 40, .002, .12, -19) for i in range(1, 6)] + [('r_mwqcha_%d' % i, 'L', 'chairstep%d.ogg' % i, 'ก้าวเหยียบเก้าอี้', 0, .45, 50, .002, .1, -19) for i in range(1, 6)] + [
 ('r_mwqbon_1', 'L', 'clothland.ogg', 'ขึ้นไปบนเตียง ที่นอนยุบ', 0, .6, 40, .002, .15, -17),
 ('r_mwqblk_1', 'F', 'S/sheets rustling.wav', 'ดึงผ้าห่มขึ้นห่ม', 20.3, 1.3, 90, .05, .35, -18),
 ('r_mwqblk_2', 'F', 'S/sheets rustling.wav', 'เลิกผ้าห่มออก', 24.4, 1.0, 90, .02, .3, -18),
 ('r_mwqsof_1', 'F', 'S/sitting on couch 2.wav', 'นั่งลงบนโซฟา เบาะยุบ', .15, .85, 60, .01, .2, -16),
 ('r_mwqsof_2', 'F', 'S/sitting on couch 3.wav', 'นั่งลงบนโซฟา เบาะยุบ', .17, .68, 60, .01, .15, -16),
 ('r_mwqsof_3', 'F', 'S/sitting on couch 4.wav', 'นั่งลงบนโซฟา เบาะยุบ', .07, .8, 60, .005, .2, -16),
 ('r_mwqsou_1', 'F', 'S/sit down on squeaky couch 6.wav', 'ลุกจากโซฟา เบาะคืนตัว', .04, .66, 60, .01, .12, -18),
 ('r_mwqsou_2', 'F', 'S/sit down on squeaky couch 3.wav', 'ลุกจากโซฟา เบาะคืนตัว', .02, .42, 60, .005, .1, -18),
 ('r_mwqchl_1', 'L', 'chairland.ogg', 'ทิ้งตัวนั่งลงบนเก้าอี้', 0, .48, 50, .002, .1, -15),
 ('r_mwqchc_1', 'L', 'cadeira_ringindo1.ogg', 'เก้าอี้ลั่นรับน้ำหนัก', .2, .56, 90, .02, .1, -19),
 ('r_mwqchc_2', 'L', 'cadeira_ringindo2.ogg', 'เก้าอี้ลั่นรับน้ำหนัก', 0, .6, 90, .005, .15, -19),
 ('r_mwqchu_1', 'L', 'chairscuff.ogg', 'ลุกจากเก้าอี้ เก้าอี้ครูดพื้น', .2, 1.35, 60, .02, .3, -19),
 ('r_mwqfol_1', 'S', '146982', 'นั่งลงบนเก้าอี้พับได้ของโรงหนัง', .7, .78, 60, .01, .15, -15),
 ('r_mwqfol_2', 'S', '146983', 'นั่งลงบนเก้าอี้พับได้ของโรงหนัง', .27, 1.05, 60, .01, .2, -15),
 ('r_mwqfou_1', 'F', 'S/step stool opened 2.wav', 'ลุกแล้วเบาะเก้าอี้โรงหนังดีดพับขึ้น', .05, .86, 60, .005, .12, -17),
]
def cred(src, fn, use, a, d, note, g):
    z = ' ตัดวินาทีที่ %.2f ถึง %.2f%s ปรับความดัง %+.1f dB รอบ 392' % (a, a + d, note, g)
    if src == 'L': return 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็น%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต%s' % (fn.replace('.ogg', ''), use, z)
    if src == 'F': return 'FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริง ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds คอมมิต 0c234faec13f ไฟล์ %s ใช้เป็น%s%s' % (fn, use, z)
    return 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต CC BY 3.0 เสียงบันทึกจริง (https://freesound.org/s/%s/) ใช้เป็น%s%s' % (fn, BY[fn][0], BY[fn][1], fn, use, z)
db = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-12); PH = butter(4, 300, 'hp', fs=SR, output='sos'); ph = lambda q: db(sosfilt(PH, q))
def loud(x, w=.2):  # ช่วง w วินาทีที่ดังที่สุด (ฝาท้ายหลายแบบดังตอนท้าย ไม่ใช่ตอนต้น)
    n = int(w * SR); h = int(.01 * SR); k = max(range(0, max(1, len(x) - n), h), key=lambda i: float((x[i:i + n] ** 2).sum())); return x[k:k + n]
META = {}; CRED = {}
for name, src, sid, use, a, d, hp, f0, f1, HITDB in LIST:
    p = os.path.join(SRC, sid + '.wav' if src == 'S' else os.path.basename(sid).replace(' ', '_')); x = dec(p, a, d, hp); l9 = None; note = ''; x = fade(x, f0, f1)
    q = loud(x); g = 10 ** ((HITDB - ph(q)) / 20); pk = float(np.abs(x).max()) * g
    out = os.path.join(OUT, name + '.mp3'); n0 = note
    for cap in (.92, .86, .8, .74, .68):  # ยอดแหลมนานๆ ครั้งของกรวด หิน ดิน: กดยอดด้วยเส้นโค้งนุ่ม ไม่ลดทั้งไฟล์ จนไฟล์ที่เข้ารหัสแล้วไม่แตก
        y = x * g; t = cap - .2; o = np.abs(y) > t; note = n0
        if pk > .93: y[o] = np.sign(y[o]) * (t + .2 * np.tanh((np.abs(y[o]) - t) / .2)); note += ' กดยอดแหลมร้อยละ %.2f ของไฟล์' % (100 * o.mean())
        enc(y, out); z = dec(out); b = open(out, 'rb').read(); top = float(np.abs(z).max())
        if top <= .97: break
    if not 2000 < len(b) < 135000 or top > 1.0: raise SystemExit('หยุด: ขนาดหรือยอดนอกช่วง %s %d %.2f' % (name, len(b), top))
    M = META[name] = {'d': round(len(z) / SR, 3), 'l': l9, 'bytes': len(b), 'info': {'src': sid, 'gain_db': round(float(20 * np.log10(g)), 1), 'peak': round(top, 2)}}
    M['info']['phone_db'] = round(float(ph(loud(z))), 1)
    CRED[name] = cred(src, sid, use, a, d, note, 20 * np.log10(g)); print(name, M['d'], len(b), M['info'])
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม %.1f วินาที' % sum(m['d'] for m in META.values()))
