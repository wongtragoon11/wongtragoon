#!/usr/bin/env python3
# รอบ 334: เสียงล้อรถบดพื้นแต่ละแบบ 10 ไฟล์ ช่วยงานรอบ 335 (ผู้บงการสั่ง 26 ธ.ค. 2569 04:04)
# ใช้: python3 -I build_audio334.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับชุดหลัก)
# ต้นทาง: ชุดข้อมูล FSD50K บัญชี tools/soundlib/catalog_fsd50k.csv ดึงจาก https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/dev หรือ eval/เลขเสียง.wav
# ยกเว้น 50910 (โช้ค) ไม่มีในชุดข้อมูล ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจากหน้าเสียงของ Freesound (CC0)
# หิมะ: ลองเลข 254508 แล้วได้ยินเป็นยางลากกับเครื่องปั่น ไม่ใช่ล้อบดหิมะ จึงไม่ใส่
# ฟังก์ชันคัดลอกจาก build322/build_audio322.py เพิ่มสองอย่าง: level ปรับเสียงรถที่วิ่งเข้าใกล้แล้วไกลออกให้ดังเท่ากันตลอดลูป และตั้งความดังเฉลี่ยที่ลำโพงโทรศัพท์ (ตัดทุ้ม 300 เฮิรตซ์) ให้ทุกพื้นเท่ากัน
# ตัดทุ้มสูงกว่าปกติในพื้นที่ต้นทางมีเสียงเครื่องยนต์ปน เพราะหนึ่งคันมีเสียงเครื่องเสียงเดียว (B265-01) เสียงเครื่องเป็นของรถในเกม
import sys, os, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True); PAD = .1
LOOPDB = -19.0; HITDB = -15.0
LIC = {'CC0': 'CC0 สาธารณสมบัติ', 'BY3': 'CC BY 3.0'}
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง (https://freesound.org/s/%s/) ใช้เป็น%s ตัดวินาทีที่ %.2f ถึง %.2f%s ปรับความดัง %+.1f dB รอบ 334'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p, a=None, d=None, hp=0):
    c = ['ffmpeg', '-v', 'error'] + (['-ss', '%.4f' % a] if a else []) + (['-t', '%.4f' % d] if d else []) + ['-i', p] + (['-af', 'highpass=f=%d' % hp] if hp else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(run(c), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) - 1)); y[:na] *= np.sin(np.linspace(0, np.pi / 2, na)) ** 2; y[-nb:] *= np.cos(np.linspace(0, np.pi / 2, nb)) ** 2; return y
def norm_peak(y, path, lo=0.80, hi=0.93, tgt=0.88):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for i in range(16):
        enc(y, path); pz = float(np.abs(dec(path)).max())
        if lo <= pz <= hi: return gt
        k = (tgt / max(pz, 1e-9)) ** (.7 if i > 4 else 1); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
# ลูปในไฟล์เดียวกัน: ท้ายช่วงลูปเฟดไขว้เข้ากับเสียงก่อนจุดเริ่มลูป วนแล้วต่อกันสนิท
def loop_in(y, a, b, cf):
    y = y.copy(); ia, ib, n = int(a * SR), int(b * SR), int(cf * SR); t = np.linspace(0, np.pi / 2, n); y[ib - n:ib] = y[ib - n:ib] * np.cos(t) + y[ia - n:ia] * np.sin(t); return y
# [ชื่อในเกม, เลขเสียง, ชื่อเสียง, ผู้บันทึก, ใบอนุญาต, หน้าที่, เริ่ม, ยาว, ตัดทุ้ม, เฟดหน้า, เฟดหลัง, ลูป (เริ่ม จบ เฟดไขว้) หรือ None, ปรับให้ดังเท่ากันตลอด]
LIST = [
 ('r_mwtycon_1', '160684', 'Fast Traffic on the Highway', 'antique98', 'CC0', 'ลูปล้อรถบนถนนคอนกรีตและถนนแห้ง', 1.0, 6.6, 120, .02, .02, (.7, 6.5, .6), 0),
 ('r_mwtywet_1', '396489', 'Cars driving on a wet road (2).MP3', 'macdaddyno1', 'CC0', 'ลูปล้อรถบนถนนเปียก', 2.0, 6.6, 150, .02, .02, (.7, 6.5, .6), 0),
 ('r_mwtygvl_1', '97605', 'gravel drive.wav', 'cognito perceptu', 'CC0', 'ลูปล้อรถบดกรวด', 4.0, 6.6, 150, .02, .02, (.7, 6.5, .6), 0),
 ('r_mwtystn_1', '103326', 'mini truck on cobbled road210810.mp3', 'miastodzwiekow', 'BY3', 'ลูปล้อรถบนพื้นปูหิน', 8.4, 5.6, 150, .02, .02, (.7, 5.5, .6), .2),
 ('r_mwtydrt_1', '218301', 'Bike tire on dirt road.wav', 'SpliceSound', 'CC0', 'ลูปล้อบนทางดิน', 5.0, 6.6, 200, .02, .02, (.7, 6.5, .6), .3),
 # หญ้าใช้วินาทีที่ 3 ถึง 8.6 เท่านั้น ช่วงที่ 16 เรียบกว่าแต่มีเสียงหมาเห่า (ฟังเจอตอนรอบ 334)
 ('r_mwtygra_1', '140776', 'Grass sounds', 'RyanPounders12', 'CC0', 'ลูปหญ้าถูกล้อรถบดและเสียดใต้ท้องรถ', 3.0, 5.6, 250, .02, .02, (.7, 5.5, .6), .15),
 ('r_mwtymud_1', '336847', 'Car_Driveby_Ford Fiesta_Puddles-Mud-Gravel.wav', 'omnisounddesign', 'BY3', 'ลูปล้อรถลุยโคลนและน้ำตื้น', 6.3, 5.4, 280, .02, .02, (.7, 5.3, .6), .3),
 ('r_mwtypud_1', '115364', 'splash.wav', 'tm1000', 'BY3', 'ล้อรถลงแอ่งน้ำ น้ำกระจาย', .13, 1.05, 120, .004, .35, None, 0),
 ('r_mwtypud_2', '336847', 'Car_Driveby_Ford Fiesta_Puddles-Mud-Gravel.wav', 'omnisounddesign', 'BY3', 'ล้อรถลงแอ่งน้ำตื้น', 8.0, 1.0, 280, .03, .4, None, 0),
 ('r_mwtysus_1', '50910', 'In Car Driving.aif', 'RutgerMuller', 'CC0', 'โช้ครถยุบตอนล้อข้ามพื้นต่างระดับ ฟังจากในรถ', 34.8, .55, 70, .01, .3, None, 0),
]
db = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-12); PH = butter(4, 300, 'hp', fs=SR, output='sos'); ph = lambda q: db(sosfilt(PH, q))
def level(x, w):  # ความดังช้าๆ (หน้าต่าง w วินาที) ให้เท่ากัน ไม่แตะจังหวะเสียงสั้นๆ ลูปที่แกว่งมากฟังเป็นรอบซ้ำ (336 วัดพบหญ้าแกว่ง 16 dB)
    n = int(w * SR); p = np.convolve(np.pad(x ** 2, (n, n), 'reflect'), np.hanning(2 * n) / np.hanning(2 * n).sum(), 'same')[n:-n]; e = np.sqrt(p) + 1e-6; return x * np.clip(np.median(e) / e, .35, 2.8)
META = {}; CRED = {}
for name, sid, title, by, lic, use, a, d, hp, f0, f1, lp, lv in LIST:
    p = os.path.join(SRC, sid + '.wav'); x = dec(p, a, d, hp); l9 = None; note = ''
    if lv: x = level(x, lv); note += ' ปรับความดังช้าๆ ให้เท่ากันตลอดช่วง'
    if lp:
        A, B, cf = lp; x = loop_in(x, A, B, cf); x = np.concatenate([x[:int(B * SR)], x[int(A * SR):int((A + PAD) * SR)]]); l9 = [round(A, 5), round(B, 5)]; note += ' ทำลูปเฟดไขว้ในไฟล์เดียวกัน %.1f วินาที' % cf; x[:int(f0 * SR)] *= np.linspace(0, 1, int(f0 * SR))
    else: x = fade(x, f0, f1)
    q = x[int(l9[0] * SR):int(l9[1] * SR)] if l9 else x[:int(.25 * SR)]; g = 10 ** (((LOOPDB if l9 else HITDB) - ph(q)) / 20); pk = float(np.abs(x).max()) * g
    out = os.path.join(OUT, name + '.mp3'); n0 = note
    for cap in (.92, .86, .8, .74, .68):  # ยอดแหลมนานๆ ครั้งของกรวด หิน ดิน: กดยอดด้วยเส้นโค้งนุ่ม ไม่ลดทั้งไฟล์ จนไฟล์ที่เข้ารหัสแล้วไม่แตก
        y = x * g; t = cap - .2; o = np.abs(y) > t; note = n0
        if pk > .93: y[o] = np.sign(y[o]) * (t + .2 * np.tanh((np.abs(y[o]) - t) / .2)); note += ' กดยอดแหลมร้อยละ %.2f ของไฟล์' % (100 * o.mean())
        enc(y, out); z = dec(out); b = open(out, 'rb').read(); top = float(np.abs(z).max())
        if top <= .97: break
    if not 2000 < len(b) < 135000 or top > 1.0: raise SystemExit('หยุด: ขนาดหรือยอดนอกช่วง %s %d %.2f' % (name, len(b), top))
    M = META[name] = {'d': round(len(z) / SR, 3), 'l': l9, 'bytes': len(b), 'info': {'src': sid + '.wav', 'gain_db': round(float(20 * np.log10(g)), 1), 'peak': round(top, 2)}}
    if l9: i, j = int(l9[0] * SR), int(l9[1] * SR); w = int(.05 * SR); M['info']['seam_db'] = round(float(db(z[j - w:j]) - db(z[i:i + w])), 1)
    M['info']['phone_db'] = round(float(ph(z[int(l9[0] * SR):int(l9[1] * SR)] if l9 else z[:int(.25 * SR)])), 1)
    CRED[name] = CR % (sid, title, by, LIC[lic], sid, use, a, a + d, note, 20 * np.log10(g)); print(name, M['d'], len(b), M['info'])
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม %.1f วินาที' % sum(m['d'] for m in META.values()))
