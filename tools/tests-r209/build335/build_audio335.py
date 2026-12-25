#!/usr/bin/env python3
# รอบ 335: เสียงล้อรถตามพื้นจริง ในรถและนอกรถ โช้ค แผ่นเหล็ก ฝาท่อ แอ่งน้ำ และยางลาก (ผู้บงการสั่ง 26 ธ.ค. 2569 04:03)
# แหล่ง: ชุดข้อมูล FSD50K (CC0 หรือ CC BY 3.0) ดึงทีละไฟล์ด้วย tools/soundlib/r247/fetch.py จาก huggingface.co/datasets/Fhrozen/FSD50k
# ใช้: python3 -I build_audio335.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับเสียงอื่นในเกม)
# กฎเดิม: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำ ทำได้เฉพาะตัดช่วง เฟด ทำลูปเฟดไขว้ในไฟล์เดียวกัน ปรับความดังให้นิ่ง (level) และตัดเสียงครางต่ำ (hp) ให้ลำโพงโทรศัพท์ได้ยิน
import sys, os, re, json, csv, subprocess, hashlib
import numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; PAD = .1; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
CAT = {r['เลขเสียง_Freesound']: r for r in csv.DictReader(open(os.path.join(D, '..', '..', 'soundlib', 'catalog_fsd50k.csv'), encoding='utf8'))}
# [ชื่อในเกม, เลขเสียง, ชนิด, ช่วงวินาที, ตัดเสียงต่ำกว่า (เฮิรตซ์ 0 = ไม่ตัด), หน้าที่]  ลูป: เฟดไขว้ .35 วินาทีในไฟล์เดียวกัน / hit wet: เริ่มตัดก่อนยอดเสียงกระแทก 20 หรือ 60 มิลลิวินาที ล้อหน้ากับล้อหลังจึงดังตรงจังหวะที่ล้อถึงจริง
LIST = [
 ('r_tyrd_1', '170421', 'loop', (5.6, 8.5), 90, 'ล้อรถบดถนนแห้ง ฟังจากนอกรถ จากรถไฟฟ้าวิ่งผ่านซึ่งไม่มีเสียงเครื่อง ได้ยินแต่ยาง'),
 ('r_tywt_1', '425505', 'loop', (6.7, 9.3), 90, 'ล้อรถบดถนนเปียก ฟังจากนอกรถ'),
 ('r_tygv_1', '97605', 'loop', (17.2, 21.4), 70, 'ล้อรถบดลานกรวด'),
 ('r_tydt_1', '218301', 'loop', (8.6, 13.0), 120, 'ล้อบดทางดิน ใช้กับดิน หญ้า และทราย'),
 ('r_tycb_1', '245282', 'loop', (11.4, 13.7), 70, 'ล้อรถบดพื้นหินปูและทางเท้า'),
 ('r_tymd_1', '336847', 'loop', (8.0, 10.9), 90, 'ล้อรถลุยแอ่งน้ำและโคลน'),
 ('r_tygb_1', '253286', 'loop', (11.15, 13.3), 90, 'ล้อล็อกไถลบนกรวดและดินตอนเบรกแรง'),
 ('r_tysq_1', '71736', 'loop', (2.0, 5.9), 150, 'ยางลากบนถนนแห้งตอนเบรกแรง'),
 ('r_tyin_1', '362938', 'loop', (9.5, 16.5), 135, 'เสียงล้อบดถนนที่ได้ยินในห้องโดยสารรถเล็ก บันทึกในรถ Chevrolet Lacetti'),
 ('r_tyin_2', '404975', 'loop', (9.0, 16.0), 110, 'เสียงล้อบดถนนที่ได้ยินในห้องโดยสารรถใหญ่ บันทึกในรถตู้'),
 ('r_tybp_1', '176641', 'hit', (10.33, 10.95), 60, 'โช้ครถรับแรงกระแทก ฟังในรถ บันทึกในรถ Peugeot 206'),
 ('r_tybp_2', '176641', 'hit', (14.12, 14.85), 60, 'โช้ครถรับแรงกระแทก ฟังในรถ บันทึกในรถ Peugeot 206'),
 ('r_tybp_3', '176641', 'hit', (11.86, 12.75), 100, 'โช้ครถโยกหลังตกหลุม ฟังในรถ บันทึกในรถ Peugeot 206'),
 ('r_tybx_1', '267921', 'one', (2.0, 2.6), 60, 'ล้อรถกระแทกหลุม ฟังจากนอกรถ'),
 ('r_tybx_2', '267921', 'one', (4.25, 4.85), 60, 'ล้อรถกระแทกหลุม ฟังจากนอกรถ'),
 ('r_tyhv_1', '406883', 'hit', (3.08, 3.6), 60, 'รถใหญ่ตกหลุม โครงรถกระแทก'),
 ('r_tyhv_2', '406883', 'hit', (5.85, 6.85), 60, 'รถใหญ่ตกหลุม กระบะและโครงเหล็กสั่น'),
 ('r_tysk_1', '344603', 'one', (0.57, 1.09), 0, 'แหนบและลูกยางช่วงล่างร้องเอี๊ยดตอนรถโยก'),
 ('r_tysk_2', '344603', 'one', (2.98, 3.74), 0, 'แหนบและลูกยางช่วงล่างร้องเอี๊ยดตอนรถโยก'),
 ('r_typl_1', '321077', 'one', (3.38, 3.68), 0, 'ล้อหน้าทับแผ่นเหล็กบนถนนกรุงเทพฯ หนึ่งครั้ง'),
 ('r_typl_2', '321077', 'one', (3.68, 4.05), 0, 'ล้อหลังทับแผ่นเหล็กบนถนนกรุงเทพฯ หนึ่งครั้ง'),
 ('r_tymh_1', '360843', 'one', (16.98, 17.25), 90, 'ล้อหน้าทับฝาท่อเหล็กหนึ่งครั้ง'),
 ('r_tymh_2', '360843', 'one', (17.25, 17.58), 90, 'ล้อหลังทับฝาท่อเหล็กหนึ่งครั้ง'),
 ('r_tysp_1', '336847', 'wet', (8.62, 9.4), 90, 'ล้อรถเหยียบแอ่งน้ำตื้น น้ำกระเด็น'),
 ('r_tysp_2', '336847', 'wet', (9.83, 10.75), 90, 'ล้อรถเหยียบแอ่งน้ำลึก น้ำกระเด็น'),
 ('r_tysp_3', '115364', 'one', (0.12, 0.95), 0, 'ล้อรถเหยียบแอ่งน้ำใหญ่ น้ำแตกกระจาย'),
]
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p): return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) // 2)); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def norm_peak(y, path, lo=.80, hi=.93, tgt=.87):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(12):
        enc(y, path); pz = float(np.abs(dec(path)).max())
        if lo <= pz <= hi: return gt
        k = tgt / max(pz, 1e-9); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
def level(x, w=.18):  # ทำความดังให้นิ่งตลอดช่วง (รถวิ่งผ่านไมค์ดังแล้วเบา ลูปต้องดังเท่ากันทั้งวง)
    n = int(w * SR) | 1; k = np.hanning(n); k /= k.sum(); e = np.sqrt(np.convolve(np.pad(x ** 2, n // 2, 'reflect'), k, 'valid')[:len(x)]); return x * (np.median(e) / np.maximum(e, np.median(e) * .12))
def soft(x, pk=4.2):  # กดยอดแหลมที่สูงเกิน pk เท่าของค่าเฉลี่ย ให้ลูปดังพอโดยไม่แตก
    r = np.sqrt((x ** 2).mean()) * pk; return np.where(np.abs(x) > r * .7, np.sign(x) * (r * .7 + r * .3 * np.tanh((np.abs(x) - r * .7) / (r * .3))), x)
db = lambda v: float(20 * np.log10(max(float(v), 1e-9))); rms = lambda x: db(np.sqrt((x ** 2).mean()))
META = {}; CRED = {}
for name, f, kind, (a, b), hp, use in LIST:
    if not re.fullmatch(r'r_ty[a-z]{2}_[1-3]', name) or name in META: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    X = dec(os.path.join(SRC, f + '.wav')); full = len(X) / SR; out = os.path.join(OUT, name + '.mp3')
    if hp: X = sosfiltfilt(butter(2, hp, 'high', fs=SR, output='sos'), X)
    x = X[int(a * SR):int(b * SR)].copy()
    if kind == 'loop':
        x = soft(level(x)); cf = int(.35 * SR); n = len(x) - cf; t = np.linspace(0, np.pi / 2, cf); y = x[:n].copy(); y[:cf] = y[:cf] * np.sin(t) + x[n:] * np.cos(t)
        p = int(PAD * SR); g = norm_peak(np.concatenate([y[-p:], y, y[:p]]), out); z = dec(out); L = [PAD, round(PAD + n / SR, 5)]; i0, i1 = int(L[0] * SR), int(L[1] * SR); st = abs(z[i1 - 1] - z[i0]); q = np.quantile(np.abs(np.diff(z)), .999)
        w = int(.05 * SR); s = [rms(z[i:i + w]) for i in range(i0, i1 - w, w)]; dv = max(s) - min(s)
        if st > q * 1.6 or dv > 9: raise SystemExit('หยุด: ลูปไม่เรียบ %s รอยต่อ %.3f ปกติ %.3f แกว่ง %.1f' % (name, st, q, dv))
        note = 'ตัดช่วงวินาที %.2f ถึง %.2f ปรับความดังให้นิ่ง ทำลูปเฟดไขว้ในไฟล์ 0.35 วินาที ลูปยาว %.3f วินาที' % (a, b, n / SR); info = {'dev': round(float(dv), 1), 'seam': round(float(st / q), 2)}
    else:
        e = np.abs(x); th = e.max() * .12; i = max(0, int(np.argmax(e > th)) - int(.006 * SR)) if kind == 'one' else max(0, int(np.argmax(e)) - int((.02 if kind == 'hit' else .06) * SR)); y = fade(x[i:], .003 if kind != 'wet' else .03, min(.16, .45 * (len(x) - i) / SR)); g = norm_peak(y, out); z = dec(out); L = None; note = 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a + i / SR, b); info = {'pk_ms': round(float(np.argmax(np.abs(z))) / SR * 1000)}
    d = round(len(z) / SR, 3); by = open(out, 'rb').read(); info.update(rms=round(rms(z), 1), gain=round(db(g), 1), src=round(full, 2)); r = CAT[f]; nm = re.sub(r'^.*?ชื่อ ', '', r['ใช้ในเกมแล้ว_และหมายเหตุ']).replace('"', ''); lic = r['ใบอนุญาต']
    META[name] = {'d': d, 'l': L, 'bytes': len(by), 'info': info}
    CRED[name] = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง จากชุดข้อมูล FSD50K ใช้เป็น%s %s%s ปรับระดับ %+.1f dB ไม่ดัดระดับเสียง รอบ 335' % (f, nm, r['ผู้บันทึก'], 'CC0 สาธารณสมบัติ' if lic == 'CC0' else lic + ' ให้เครดิตผู้บันทึก ' + r['ผู้บันทึก'], use, note, ' ตัดเสียงต่ำกว่า %d เฮิรตซ์' % hp if hp else '', db(g))
    if lic not in ('CC0', 'CC BY 3.0', 'CC BY 4.0') or re.search(r'undefined|NaN|null|"|บัตร|นิยาย', CRED[name]): raise SystemExit('หยุด: ใบอนุญาตหรือข้อความผิด ' + name + ' ' + CRED[name])
    print(name, f, lic, d, L, info, len(by))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ครบ', len(META), 'ไฟล์ รวม', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม', round(sum(m['d'] for m in META.values()), 1), 'วินาที')
