#!/usr/bin/env python3
# รอบ 370: เสียงฝาท้ายและประตูท้ายของรถทุกรุ่นที่ยังไม่มี 13 ไฟล์ (ผู้บงการสั่ง 1 ม.ค. 2570 01:34 เสียงประตูและฝาท้าย)
# ใช้: python3 -I build_audio370.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับชุดเสียงหลัก) และ snd/meta.json
# ต้นทาง: ชุดข้อมูล FSD50K ทุกไฟล์ บัญชี tools/soundlib/catalog_fsd50k.csv ดึงด้วย tools/soundlib/r247/fetch.py (ผู้สมัครเดิมอยู่ใน docs/reports/car-sounds-r247.md)
# ฟังก์ชันคัดลอกจาก build334/build_audio334.py เพิ่มอย่างเดียวคือช่อง eq (ตัวกรองของ ffmpeg ก่อนตัด)
import sys, os, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True); PAD = .1
HITDB = -15.0
LIC = {'CC0': 'CC0 สาธารณสมบัติ', 'BY3': 'CC BY 3.0'}
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง (https://freesound.org/s/%s/) ใช้เป็น%s ตัดวินาทีที่ %.2f ถึง %.2f%s ปรับความดัง %+.1f dB รอบ 370'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p, a=None, d=None, hp=0, eq=''):
    c = ['ffmpeg', '-v', 'error'] + (['-ss', '%.4f' % a] if a else []) + (['-t', '%.4f' % d] if d else []) + ['-i', p] + (['-af', ','.join((['highpass=f=%d' % hp] if hp else []) + ([eq] if eq else []))] if hp or eq else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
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
# [ชื่อในเกม, เลขเสียง, ชื่อเสียง, ผู้บันทึก, ใบอนุญาต, หน้าที่, เริ่ม, ยาว, ตัดทุ้ม, เฟดหน้า, เฟดหลัง, ลูป (เริ่ม จบ เฟดไขว้) หรือ None, ปรับให้ดังเท่ากันตลอด]
LIST = [
 # [ชื่อในเกม, เลขเสียง, ชื่อเสียง, ผู้บันทึก, ใบอนุญาต, หน้าที่, เริ่ม, ยาว, ตัดทุ้ม, เฟดหน้า, เฟดหลัง, ตัวกรองเพิ่ม]
 ('r_mwcreo_1', '174826', 'MITSUBISHI IMIEV electric car HATCHBACK lever int.wav', 'jakobthiesen', 'BY3', 'เปิดฝาท้ายรถเก๋งเล็ก', 6.42, .65, 80, .004, .1, ''),
 ('r_mwcrec_1', '174837', 'MITSUBISHI IMIEV electric car HATCHBACK close.wav', 'jakobthiesen', 'BY3', 'ปิดฝาท้ายรถเก๋งเล็ก', .80, .76, 60, .004, .12, ''),
 ('r_mwcrmo_1', '344602', 'Opening_Car_Trunk.wav', 'vcspran', 'CC0', 'เปิดฝากระโปรงท้ายรถเก๋งขนาดกลาง', .15, .6, 60, .004, .12, ''),
 ('r_mwcrmc_1', '433591', 'Car Trunk', 'jacklmurr27', 'CC0', 'ปิดฝากระโปรงท้ายรถเก๋งขนาดกลาง', 4.29, .6, 60, .004, .15, ''),
 ('r_mwcrlo_1', '158458', 'sfx-door-1.wav', 'davilca', 'BY3', 'เปิดฝาท้ายรถหรู โช้คยกฝาขึ้นช้าๆ', .29, 3.0, 80, .004, .6, ''),
 ('r_mwcrlc_1', '158458', 'sfx-door-1.wav', 'davilca', 'BY3', 'ปิดฝาท้ายรถหรู', 8.54, .85, 60, .004, .2, ''),
 ('r_mwcrso_1', '211915', 'car_trunk_C.mp3', 'Taira Komori', 'BY3', 'ปลดสลักฝาท้ายรถสปอร์ต', .57, .4, 120, .004, .12, ''),
 ('r_mwcrsc_1', '211915', 'car_trunk_C.mp3', 'Taira Komori', 'BY3', 'ปิดฝาท้ายรถสปอร์ต', 1.35, .5, 60, .004, .15, 'highshelf=f=1200:g=10'),
 ('r_mwcruo_1', '174826', 'MITSUBISHI IMIEV electric car HATCHBACK lever int.wav', 'jakobthiesen', 'BY3', 'เปิดประตูท้ายบานยกรถอเนกประสงค์', 2.75, 1.25, 80, .004, .2, ''),
 ('r_mwcruc_1', '322923', 'Shutting car hatchback (2003 Forester)', 'jedspear', 'CC0', 'ปิดประตูท้ายบานยกรถอเนกประสงค์', 1.74, .7, 60, .004, .2, ''),
 ('r_mwcrvc_1', '425847', 'Renault Master F3500 dCi135 Foley Trunk Door Close Mono.wav', 'Soundholder', 'BY3', 'ปิดประตูท้ายรถตู้', 2.04, 1.6, 60, .004, .25, ''),
 ('r_mwcrpo_1', '162725', 'City Droping of Truck Tailgate.wav', 'synthetic-oz', 'BY3', 'ปล่อยฝาท้ายกระบะลง', .62, .95, 250, .1, .4, ''),
 ('r_mwcrpc_1', '379916', 'Open & Close Car Door in Large Shed.wav', 'theneedle.tv', 'CC0', 'ปิดฝาท้ายกระบะ (บันทึกจากประตูรถจริงปิดในโรงรถ ใช้แทนเพราะยังไม่มีไฟล์ฝาท้ายกระบะปิดที่สะอาด)', 3.72, 1.2, 80, .004, .25, ''),
]
db = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-12); PH = butter(4, 300, 'hp', fs=SR, output='sos'); ph = lambda q: db(sosfilt(PH, q))
def loud(x, w=.2):  # ช่วง w วินาทีที่ดังที่สุด (ฝาท้ายหลายแบบดังตอนท้าย ไม่ใช่ตอนต้น)
    n = int(w * SR); h = int(.01 * SR); k = max(range(0, max(1, len(x) - n), h), key=lambda i: float((x[i:i + n] ** 2).sum())); return x[k:k + n]
META = {}; CRED = {}
for name, sid, title, by, lic, use, a, d, hp, f0, f1, eq in LIST:
    p = os.path.join(SRC, sid + '.wav'); x = dec(p, a, d, hp, eq); l9 = None; lp = None; note = ' ยกเสียงแหลมให้ชัด' if eq else ''
    x = fade(x, f0, f1)
    q = loud(x); g = 10 ** ((HITDB - ph(q)) / 20); pk = float(np.abs(x).max()) * g
    out = os.path.join(OUT, name + '.mp3'); n0 = note
    for cap in (.92, .86, .8, .74, .68):  # ยอดแหลมนานๆ ครั้งของกรวด หิน ดิน: กดยอดด้วยเส้นโค้งนุ่ม ไม่ลดทั้งไฟล์ จนไฟล์ที่เข้ารหัสแล้วไม่แตก
        y = x * g; t = cap - .2; o = np.abs(y) > t; note = n0
        if pk > .93: y[o] = np.sign(y[o]) * (t + .2 * np.tanh((np.abs(y[o]) - t) / .2)); note += ' กดยอดแหลมร้อยละ %.2f ของไฟล์' % (100 * o.mean())
        enc(y, out); z = dec(out); b = open(out, 'rb').read(); top = float(np.abs(z).max())
        if top <= .97: break
    if not 2000 < len(b) < 135000 or top > 1.0: raise SystemExit('หยุด: ขนาดหรือยอดนอกช่วง %s %d %.2f' % (name, len(b), top))
    M = META[name] = {'d': round(len(z) / SR, 3), 'l': l9, 'bytes': len(b), 'info': {'src': sid + '.wav', 'gain_db': round(float(20 * np.log10(g)), 1), 'peak': round(top, 2)}}
    M['info']['phone_db'] = round(float(ph(loud(z))), 1)
    CRED[name] = CR % (sid, title, by, LIC[lic], sid, use, a, a + d, note, 20 * np.log10(g)); print(name, M['d'], len(b), M['info'])
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม %.1f วินาที' % sum(m['d'] for m in META.values()))
