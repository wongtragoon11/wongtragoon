#!/usr/bin/env python3
# รอบ 407: เสียงของตลาดประมูล 4 ไฟล์ (ผู้บงการสั่ง 2 ม.ค. 2570 21:18 มีเสียงตอนลงของ คนนำเสนอ ประมูลได้ และไม่มีใครประมูล)
# ใช้: python3 -I build_audio407.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับชุดเสียงหลัก) และ snd/meta.json
# ต้นทาง: ชุดข้อมูล FSD50K ทุกไฟล์ บัญชี tools/soundlib/catalog_fsd50k.csv ดึงด้วย tools/soundlib/r247/fetch.py (คัดลอกจาก build399)
# ฟังก์ชันคัดลอกจาก build334/build_audio334.py เพิ่มอย่างเดียวคือช่อง eq (ตัวกรองของ ffmpeg ก่อนตัด)
import sys, os, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True); PAD = .1
HITDB = -15.0
LIC = {'CC0': 'CC0 สาธารณสมบัติ', 'BY3': 'CC BY 3.0'}
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง (https://freesound.org/s/%s/) ใช้เป็น%s ตัดวินาทีที่ %.2f ถึง %.2f%s ปรับความดัง %+.1f dB รอบ 407'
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
 ('r_aucgv_1', '187705', 'Gavel - 3 Strikes with room reverb', 'odditonic', 'BY3', 'ค้อนประมูลเคาะหนึ่งครั้ง', 1.245, 1.3, 90, 0.003, 0.35, '', -15, None),
 ('r_aucgv_2', '187705', 'Gavel - 3 Strikes with room reverb', 'odditonic', 'BY3', 'ค้อนประมูลเคาะสามครั้ง', 0.095, 2.45, 90, 0.003, 0.35, '', -15, None),
 ('r_aucclp_1', '99634', 'small crowd cheering and clapping.wav', 'Tomlija', 'BY3', 'คนในงานปรบมือและโห่ร้องให้ผู้ชนะ', 0.0, 3.5, 90, 0.05, 1.1, '', -17, None),
 ('r_auccr_1', '140222', 'sh_Antique_Cash_Register_Sale_Ringup.wav', 'shall555', 'BY3', 'เครื่องเก็บเงินรุ่นเก่า ผู้ขายได้เงิน', 1.66, 1.75, 90, 0.004, 0.25, '', -17, None),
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
