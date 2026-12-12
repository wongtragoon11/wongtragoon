#!/usr/bin/env python3
# รอบ 223: เสียงรถยนต์เช่า 6 คัน จากชุดเสียง Life In Nature ที่ผู้บงการส่งมา (12 ธ.ค. 2569 เจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต) และเสียงกระจกไฟฟ้าจาก Freesound (CC0)
# กฎเดียวกับรอบ 222 (rules/sound-add-r222.md ข้อ 222.2 ข้อ 7): ตัดช่วงเงียบหัวท้าย เฟดสั้น ปรับความดังทั้งไฟล์ด้วยตัวคูณเดียว ยอด 0.85 ถึง 0.90 โมโน MP3 64 กิโลบิต ไม่ดัดระดับเสียงหรือความเร็ว
# ลูปเครื่องยนต์: ใช้ทั้งไฟล์ลูปของเกมต้นฉบับ (ต่อเนื่องอยู่แล้ว) ใส่หางลูปไว้หน้าและหัวลูปไว้หลัง 0.1 วินาทีแบบรอบ 214 ตรวจรอยต่อหลังเข้ารหัส ถ้ารอยต่อไม่ผ่านใช้เฟดไขว้ภายในไฟล์เดียวกัน
# เสียงสตาร์ท: ตัดยาวไม่เกิน 4 วินาที เฟดท้าย 0.35 วินาที (ในเกมลูปเดินเบาเริ่มตอนเสียงสตาร์ทเหลือ 0.35 วินาที)
# ใช้: python3 -I build_audio223.py โฟลเดอร์ชุดเสียง โฟลเดอร์ไฟล์ Freesound โฟลเดอร์ออก
import sys, os, json, base64, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec, env5
import numpy as np
LIN, FSD, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
i0 = src210.index('def enc('); i1 = src210.index('E = {}; CRED')
exec(src210[i0:i1])  # enc norm_peak fade seg trim_rng loud_peak_t loop_xf PAD padded loop_check
def norm_peak(y, path, lo=0.85, hi=0.90, tgt=0.88):
    # แบบเดียวกับรอบ 210 แต่ไฟล์ที่ยอดแกว่งหลังเข้ารหัส ยอมช่วง 0.84 ถึง 0.91 ตามกฎ 222.2 ข้อ 7 และวนได้ 16 ครั้ง
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for i in range(16):
        enc(y, path); z = dec(path); pz = float(np.abs(z).max())
        if lo <= pz <= hi or (i >= 6 and 0.84 <= pz <= 0.91): return gt
        k = (tgt / max(pz, 1e-9)) ** (0.7 if i > 4 else 1); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
# [ชื่อในเกม, ไฟล์ต้นฉบับ, ชนิด (loop start stop one), หน้าที่]
CARS = [('dogan_slx_idle_int', 'dogan_slx_idle_ext', 'dogan_slx_start_int', 'dogan_slx_start_ext', 'dogan_slx_stop_int', 'dogan_slx_stop_ext'),
        ('police_car_super_idle_int', 'police_car_super_idle_ext', 'vehicle_bmv_enginestart', 'vehicle_bmv_enginestart', 'police_car_super_stop_int', 'police_car_super_stop_ext'),
        ('bmv_idle_int', 'bmv_idle_ext', 'bmv_start_int', 'bmv_start_ext', 'bmv_stop_int', 'bmv_stop_ext'),
        ('police_car_idle_int', 'police_car_idle_ext', 'police_car_start_int', 'police_car_start_ext', 'police_car_stop_int', 'police_car_stop_ext'),
        ('ford_engine_int', 'ford_engine_ext', 'ford_start_int', 'ford_start_ext', 'ford_stop_int', 'ford_stop_ext'),
        ('truck_idle_int', 'truck_idle_ext', 'truck_start_int', 'truck_start_ext', 'vehicle_bmv_enginestop', 'vehicle_bmv_enginestop')]
SUF = ['i', 'e', 's', 't', 'o', 'p']; KIND = ['loop', 'loop', 'start', 'start', 'stop', 'stop']
ROLE = ['เสียงเครื่องเดินเบาฟังจากในรถ', 'เสียงเครื่องเดินเบาฟังจากนอกรถ', 'เสียงสตาร์ทเครื่องฟังจากในรถ', 'เสียงสตาร์ทเครื่องฟังจากนอกรถ', 'เสียงดับเครื่องฟังจากในรถ', 'เสียงดับเครื่องฟังจากนอกรถ']
JOBS = []
for c, row in enumerate(CARS):
    for k, f in enumerate(row):
        JOBS.append(('r_lnc%d%s_1' % (c, SUF[k]), f + '.ogg', KIND[k], ROLE[k] + ' ของรถเช่าคันที่ %d' % (c + 1), 'lin'))
JOBS += [('r_lncdo_1', 'vehicle_bmv_dooropen.ogg', 'one', 'เปิดประตูรถ', 'lin'), ('r_lncdc_1', 'vehicle_bmv_doorclose.ogg', 'one', 'ปิดประตูรถ', 'lin'),
         ('r_lnchn_1', 'horn1.ogg', 'one', 'แตรรถตู้และรถบรรทุก', 'lin'), ('r_lncbl_1', 'piscapisca.ogg', 'one', 'ไฟเลี้ยวตอนเลี้ยวรถ', 'lin'),
         ('r_lnclf_1', 'vehicle_lowfuel.ogg', 'one', 'เตือนน้ำมันใกล้หมด', 'lin'), ('r_lncrf_1', 'vehicle_refuel.ogg', 'one', 'เติมน้ำมัน', 'lin'),
         ('r_lncwd_1', 'w369057.mp3', 'one', 'เปิดกระจกรถ (กระจกไฟฟ้าเลื่อนลง ฟังจากในรถ)', 'fs'), ('r_lncwu_1', 'w369060.mp3', 'one', 'ปิดกระจกรถ (กระจกไฟฟ้าเลื่อนขึ้น ฟังจากในรถ)', 'fs')]
FSC = {'w369057.mp3': 'Freesound 369057 car_window_open.wav โดย AndrewAlexander ใบอนุญาต CC0 (คำอธิบายของผู้บันทึก: Honda CRV power window being rolled down from interior)',
       'w369060.mp3': 'Freesound 369060 car_window_close.wav โดย AndrewAlexander ใบอนุญาต CC0 (คำอธิบายของผู้บันทึก: Honda CRV power window being rolled up from interior)'}
E, CR, INFO, SEEN = {}, {}, {}, {}
for name, f, kind, role, where in JOBS:
    p = os.path.join(LIN if where == 'lin' else FSD, f)
    raw = open(p, 'rb').read(); h = hashlib.md5(raw).hexdigest()
    x = dec(p).astype(np.float64)
    if len(x) < int(0.05 * SR): raise SystemExit('หยุด: ไฟล์สั้นหรือถอดไม่ได้ ' + f)
    key = (h, kind)
    if key in SEEN:  # ไฟล์เดียวกันทุกไบต์ (เช่นสตาร์ทในรถกับนอกรถของคันที่ 2) ใช้ชื่อเดียว ไม่ฝังซ้ำ
        INFO[name] = {'same': SEEN[key]}; continue
    SEEN[key] = name
    out = os.path.join(OUT, name + '.mp3'); info = {'src': f, 'md5': h}
    if kind == 'loop':
        n = len(x); y = x
        g = norm_peak(padded(y), out, tgt=0.88); chk = loop_check(out, n)
        if chk['seam_step'] > chk['step_p99_9'] or chk['rms50_dev_at_seam_db'] > max(3.0, chk['rms50_dev_all_db'] + 0.5):  # เสียงเครื่องเต้นเป็นจังหวะ ความดังแกว่งทั้งไฟล์ รอยต่อต้องไม่แกว่งเกินส่วนอื่นของลูป
            cf = min(0.15, n / SR * 0.15); y, n, rho = loop_xf(x, 0.0, n / SR * 0.55, n / SR - cf - 0.01, cf)
            g = norm_peak(padded(y), out, tgt=0.88); chk = loop_check(out, n); info['xf'] = round(float(rho), 3)
            if chk['seam_step'] > chk['step_p99_9'] * 1.5 or chk['rms50_dev_at_seam_db'] > max(3.0, chk['rms50_dev_all_db'] + 0.5): raise SystemExit('หยุด: รอยต่อลูปไม่ผ่าน %s %r' % (f, chk))
        z = dec(out); pp = int(PAD * SR); L = z[pp:pp + n]
        info.update(chk); info['loop'] = round(n / SR, 5); info['rms'] = round(float(20 * np.log10(np.sqrt(np.mean(L ** 2)) + 1e-12)), 1)
        d = round(len(z) / SR, 3); ent = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d, 'l': [PAD, round(PAD + n / SR, 5)]}
        note = 'ลูปทั้งไฟล์ยาว %.3f วินาที' % (n / SR) if 'xf' not in info else 'ลูปเฟดไขว้ภายในไฟล์ยาว %.3f วินาที' % (n / SR)
    else:
        a, b = trim_rng(x, thr=0.02, pre_ms=10, post_ms=120)
        if kind == 'start': b = min(b, a + 4.0)
        y = seg(x, a, b); y = fade(y, 5, 350 if kind == 'start' else 60)
        g = norm_peak(y, out); z = dec(out); d = round(len(z) / SR, 3)
        info['rms'] = round(float(20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-12)), 1); info['cut'] = [round(a, 3), round(b, 3)]
        ent = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
        note = 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a, b)
    pk = float(np.abs(dec(out)).max())
    if not (0.84 <= pk <= 0.91): raise SystemExit('หยุด: ยอดเสียงไม่อยู่ในช่วง %s %.3f' % (f, pk))
    info.update({'d': d, 'pk': round(pk, 3), 'gain_db': round(float(20 * np.log10(g)), 1), 'kb': round(os.path.getsize(out) / 1024, 1)})
    E[name] = ent; INFO[name] = info
    if where == 'lin':
        CR[name] = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็น%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต %s ปรับระดับ %+.1f dB ไม่ดัดระดับเสียง รอบ 223' % (f.replace('.ogg', ''), role, note, 20 * np.log10(g))
    else:
        CR[name] = 'ไฟล์ตัวอย่างคุณภาพสูงของ %s ใช้เป็นเสียง%s %s ปรับระดับ %+.1f dB ไม่ดัดระดับเสียง รอบ 223' % (FSC[f], role, note, 20 * np.log10(g))
for k, v in CR.items():
    if any(w in v for w in ['undefined', 'NaN', '"', 'บัตร']): raise SystemExit('หยุด: ข้อความต้องห้าม ' + k)
json.dump(E, open(os.path.join(OUT, 'entries223.json'), 'w', encoding='utf8'))
json.dump(CR, open(os.path.join(OUT, 'credit223.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(INFO, open(os.path.join(OUT, 'info223.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
tot = sum(os.path.getsize(os.path.join(OUT, n + '.mp3')) for n in E)
print('ไฟล์', len(E), 'ขนาดรวม %.1f KB' % (tot / 1024))
for n in sorted(INFO): print(n, json.dumps(INFO[n], ensure_ascii=False))
