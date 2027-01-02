#!/usr/bin/env python3
# รอบ 394: เสียงห้องน้ำและครัว 23 ไฟล์ (ผู้บงการสั่งงาน 44 กลุ่ม 2 เมื่อ 2 ม.ค. 2570 02:20 อาบน้ำ ห้องน้ำ ครัวทำอาหารเอง)
# ใช้: python3 -I build_audio394.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับชุดเสียงหลัก) และ snd/meta.json
# ต้นทาง: ชุดข้อมูล FSD50K ทุกไฟล์ บัญชี tools/soundlib/catalog_fsd50k.csv ดึงด้วย tools/soundlib/r247/fetch.py (ผู้สมัครเดิมอยู่ใน docs/reports/car-sounds-r247.md)
# ฟังก์ชันคัดลอกจาก build334/build_audio334.py เพิ่มอย่างเดียวคือช่อง eq (ตัวกรองของ ffmpeg ก่อนตัด)
import sys, os, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True); PAD = .1
HITDB = -15.0
LIC = {'CC0': 'CC0 สาธารณสมบัติ', 'BY3': 'CC BY 3.0'}
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง (https://freesound.org/s/%s/) ใช้เป็น%s ตัดวินาทีที่ %.2f ถึง %.2f%s ปรับความดัง %+.1f dB รอบ 394'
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
def loop_in(y, a, b, cf):
    y = y.copy(); ia, ib, n = int(a * SR), int(b * SR), int(cf * SR); t = np.linspace(0, np.pi / 2, n); y[ib - n:ib] = y[ib - n:ib] * np.cos(t) + y[ia - n:ia] * np.sin(t); return y
LIST = [
 ('r_mwqsop_1', '178021', 'Soapy Hands', 'LampEight', 'CC0', 'ถูสบู่', 7.25, 0.9, 120, 0.01, 0.15, 'afftdn=nr=12:nf=-50', -19, None),
 ('r_mwqsop_2', '178021', 'Soapy Hands', 'LampEight', 'CC0', 'ถูสบู่', 21.17, 0.85, 120, 0.004, 0.15, 'afftdn=nr=12:nf=-50', -19, None),
 ('r_mwqsop_3', '178021', 'Soapy Hands', 'LampEight', 'CC0', 'ถูสบู่', 18.1, 1.1, 120, 0.01, 0.15, 'afftdn=nr=12:nf=-50', -19, None),
 ('r_mwqbru_1', '56979', 'toothbrush.wav', 'NoiseCollector', 'BY3', 'แปรงฟัน', 0.95, 1.5, 200, 0.02, 0.1, '', -20, None),
 ('r_mwqbru_2', '56979', 'toothbrush.wav', 'NoiseCollector', 'BY3', 'แปรงฟัน', 2.75, 1.5, 200, 0.02, 0.1, '', -20, None),
 ('r_mwqlid_1', '138228', 'toilet paper holder in bathroom stall.MP3', 'chrisbeckstrom', 'CC0', 'ยกหรือปิดฝาชักโครก', 3.44, 0.35, 120, 0.003, 0.08, 'afftdn=nr=14:nf=-42', -16, None),
 ('r_mwqlid_2', '138228', 'toilet paper holder in bathroom stall.MP3', 'chrisbeckstrom', 'CC0', 'ยกหรือปิดฝาชักโครก', 9.68, 0.35, 120, 0.003, 0.08, 'afftdn=nr=14:nf=-42', -16, None),
 ('r_mwqtpr_1', '404497', 'Toilet Paper Ripping - Sound Pack', 'haratman', 'CC0', 'ดึงและฉีกกระดาษชำระ', 2.88, 0.55, 120, 0.004, 0.08, '', -17, None),
 ('r_mwqtpr_2', '404497', 'Toilet Paper Ripping - Sound Pack', 'haratman', 'CC0', 'ดึงและฉีกกระดาษชำระ', 8.43, 0.45, 120, 0.004, 0.08, '', -17, None),
 ('r_mwqgas_1', '24222', 'gas stove 1.wav', 'StarRock', 'BY3', 'ลูปเปลวไฟเตาแก๊ส', 2.6, 6.5, 60, 0.01, 0.05, '', -24, (0.9, 6.2, 0.7)),
 ('r_mwqign_1', '82319', 'gas stove.aif', 'IEDlabs', 'BY3', 'บิดเตาแก๊สจุดไฟติด', 0.05, 1.5, 80, 0.004, 0.3, '', -16, None),
 ('r_mwqfry_1', '169073', 'Wok 3.wav', 'trydcast', 'BY3', 'ลูปผัดในกระทะ น้ำมันเดือดฉ่า', 5.6, 6.2, 120, 0.01, 0.05, '', -21, (0.9, 5.9, 0.7)),
 ('r_mwqdrp_1', '169073', 'Wok 3.wav', 'trydcast', 'BY3', 'ใส่ผักลงกระทะ ฉ่าขึ้นมา', 4.05, 1.4, 120, 0.01, 0.4, '', -15, None),
 ('r_mwqcho_1', '393788', 'Chopping Onion', 'ObieDaz', 'BY3', 'หั่นผักบนเขียง', 0.43, 0.3, 120, 0.003, 0.06, '', -17, None),
 ('r_mwqcho_2', '393788', 'Chopping Onion', 'ObieDaz', 'BY3', 'หั่นผักบนเขียง', 1.49, 0.3, 120, 0.003, 0.06, '', -17, None),
 ('r_mwqcho_3', '393788', 'Chopping Onion', 'ObieDaz', 'BY3', 'หั่นผักบนเขียง', 4.22, 0.28, 120, 0.003, 0.06, '', -17, None),
 ('r_mwqcho_4', '393788', 'Chopping Onion', 'ObieDaz', 'BY3', 'หั่นผักบนเขียง', 4.85, 0.28, 120, 0.003, 0.06, '', -17, None),
 ('r_mwqsti_1', '77923', 'Stir fry 07.wav', 'LG', 'BY3', 'ตะหลิวคนในกระทะ', 0.5, 0.8, 120, 0.01, 0.15, '', -17, None),
 ('r_mwqsti_2', '77923', 'Stir fry 07.wav', 'LG', 'BY3', 'ตะหลิวคนในกระทะ', 1.42, 0.8, 120, 0.01, 0.15, '', -17, None),
 ('r_mwqsti_3', '77923', 'Stir fry 07.wav', 'LG', 'BY3', 'ตะหลิวคนในกระทะ', 6.05, 0.8, 120, 0.01, 0.15, '', -17, None),
 ('r_mwqpan_1', '334517', 'Placing frying pan.wav', 'SRuelas', 'BY3', 'วางกระทะหรือหม้อบนเตา', 0.25, 0.95, 60, 0.004, 0.1, '', -15, None),
 ('r_mwqboi_1', '19841', 'boiling bubbles 1.wav', 'Jace', 'BY3', 'ลูปน้ำเดือด', 2.0, 6.5, 60, 0.01, 0.05, '', -22, (0.9, 6.2, 0.7)),
 ('r_mwqplt_1', '212634', 'putting_plate1.mp3', 'Taira Komori', 'BY3', 'วางจาน', 0, 0.7, 80, 0.003, 0.08, '', -16, None),
]
db = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-12); PH = butter(4, 300, 'hp', fs=SR, output='sos'); ph = lambda q: db(sosfilt(PH, q))
def loud(x, w=.2):  # ช่วง w วินาทีที่ดังที่สุด (ฝาท้ายหลายแบบดังตอนท้าย ไม่ใช่ตอนต้น)
    n = int(w * SR); h = int(.01 * SR); k = max(range(0, max(1, len(x) - n), h), key=lambda i: float((x[i:i + n] ** 2).sum())); return x[k:k + n]
META = {}; CRED = {}
for name, sid, title, by, lic, use, a, d, hp, f0, f1, eq, HITDB, lp in LIST:
    p = os.path.join(SRC, sid + '.wav'); x = dec(p, a, d, hp, eq); l9 = None; note = ' ลดเสียงซ่าพื้นหลัง' if eq else ''
    if lp:
        A, B, cf = lp; x = loop_in(x, A, B, cf); x = np.concatenate([x[:int(B * SR)], x[int(A * SR):int((A + PAD) * SR)]]); l9 = [round(A, 5), round(B, 5)]; note += ' ทำลูปเฟดไขว้ในไฟล์เดียวกัน %.1f วินาที' % cf; x[:int(f0 * SR)] *= np.linspace(0, 1, int(f0 * SR))
    else: x = fade(x, f0, f1)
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
