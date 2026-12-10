#!/usr/bin/env python3
# รอบ 215 (ผู้บงการสั่ง 7 ธ.ค. 2569 16:19 "เสียงเปิด เสียงปิด" ของขวด): เสียงเปิดฝาและปิดฝาขวดพลาสติก 2 ไฟล์
# ต้นฉบับ: คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด BB_Retail Therapy Sample Pack ไฟล์ Plastic Lid 1.wav (ใบอนุญาต CC0 ไฟล์ LICENSE ของคลัง)
# เป็นเสียงบันทึกจริงของฝาพลาสติก (ยังไม่ใช่ฝาเกลียวขวดน้ำแท้ บอกผู้บงการแล้ว) ตัดเสียงกระทบครั้งแรก = เปิด ครั้งสุดท้าย = ปิด ไม่ดัดเสียง
# ใช้: python3 -I build_audio215.py ไฟล์.wav คอมมิตคลัง โฟลเดอร์ออก
import sys, os, re, json, base64, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec
import numpy as np
WAV, COMMIT, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
i0 = src210.index('def enc('); i1 = src210.index('E = {}; CRED')
exec(src210[i0:i1])
x = dec(WAV).astype(np.float64)
w = int(0.01 * SR); m = len(x) // w; r = 20 * np.log10(np.sqrt(np.mean(x[:m * w].reshape(m, w) ** 2, axis=1)) + 1e-9)
on = np.where(np.diff(np.concatenate([[0], (r > r.max() - 12).astype(int)])) == 1)[0]
if len(on) < 4: raise SystemExit('หยุด: หาเสียงกระทบไม่ครบ')
E = {}; C = {}; I = {}
for name, k, lab in (('r_mwcapo_1', 0, 'เสียงกระทบครั้งแรก'), ('r_mwcapc_1', len(on) - 1, 'เสียงกระทบครั้งสุดท้าย')):
    a = max(0.0, on[k] * 0.01 - 0.02); nxt = on[k + 1] * 0.01 - 0.03 if k + 1 < len(on) else len(x) / SR
    b = min(a + 0.45, nxt, len(x) / SR)
    y = fade(seg(x, a, b), 3, 40)
    if len(y) < int(0.24 * SR): y = np.concatenate([y, np.zeros(int(0.24 * SR) - len(y))])
    out = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, out, tgt=0.88)
    z = dec(out); d = round(len(z) / SR, 3)
    cr = 'คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds (ใบอนุญาต CC0) คอมมิต %s ไฟล์ BB_Retail Therapy Sample Pack/Plastic Lid 1.wav เสียงบันทึกจริงของฝาพลาสติก %s ตัดช่วงวินาที %.2f ถึง %.2f ปรับระดับ %+.1f dB รอบ 215' % (COMMIT[:12], lab, a, b, 20 * np.log10(g))
    if re.search(r'undefined|NaN|null|"|บัตร', cr): raise SystemExit('หยุด: ข้อความต้องห้าม')
    E[name] = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}; C[name] = cr; I[name] = {'d': d, 'a': round(a, 2), 'b': round(b, 2)}
    print(name, I[name])
json.dump(E, open(os.path.join(OUT, 'entries215.json'), 'w', encoding='utf8')); json.dump(C, open(os.path.join(OUT, 'credit215.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(I, open(os.path.join(OUT, 'info215.json'), 'w', encoding='utf8'))
