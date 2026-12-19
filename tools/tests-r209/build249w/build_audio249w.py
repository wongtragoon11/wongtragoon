#!/usr/bin/env python3
# รอบ 249 ส่วนที่ 2: เสียงรถยก ประตูโกดังสินค้า และลูปบรรยากาศในโกดัง 6 ไฟล์ โครงเดียวกับ build249/build_audio249.py (ใช้ตัวตัดเสียงของรอบ 241 ทั้งไฟล์)
# ใช้: nice -n 10 python3 -I build_audio249w.py โฟลเดอร์ไฟล์ต้นทาง (เลขเสียง.wav จาก huggingface.co/datasets/Fhrozen/FSD50k) โฟลเดอร์ผลลัพธ์
# ที่มา: ชุดรถยก 340631 340635 340637 340638 บันทึกจากรถยกคันเดียวกัน (mickyman5000 CC0) / 101480 Opening Garage Doors (earthsounds CC BY 3.0) ประตูเลื่อนด้วยกลไก / 241701 Fan_Ventilation_Mono 4 (addiofbaddi CC0 ป้ายของชุดข้อมูล Mechanical_fan)
# คัดออกหลังให้โมเดลฟัง: 340705 รถยกดับเครื่อง (โมเดลได้ยินเป็นดนตรี 0.18 ไม่แน่ใจว่าเป็นเครื่องดับ) / 345966 ประตูบานเลื่อนใหญ่ในโกดัง (โมเดลได้ยินเป็นดนตรีและกลองทิมปานี 0.79) / 279043 ลูประบายอากาศ (ใช้ 241701 ที่ระดับนิ่ง -21 dB ทั้งไฟล์แทน)
# ผลโมเดลฟังของ 241701 คือยานพาหนะ 0.55 (เสียงพัดลมเสียงต่ำมักถูกฟังเป็นเครื่องยนต์) ป้ายที่คนในชุดข้อมูล FSD50K ฟังแล้วจดไว้คือพัดลม จึงใช้ได้
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(D, '..', 'build241', 'build_audio241.py'), encoding='utf8').read()
a = src.index('# เลขเสียงของ Freesound'); b = src.index('def best_window')
NEW = '''import csv
_CAT = {r['เลขเสียง_Freesound']: r for r in csv.DictReader(open(os.path.join(T, '..', 'soundlib', 'catalog_fsd50k.csv'), encoding='utf8'))}
FS = {k: (_CAT[k]['ผู้บันทึก'], re.sub(r'^.*?ชื่อ ', '', _CAT[k]['ใช้ในเกมแล้ว_และหมายเหตุ']), _CAT[k]['ใบอนุญาต'])
      for k in ('340631', '340635', '340637', '340638', '101480', '241701')}
from scipy.signal import butter, sosfilt
_SOS = butter(1, 450, 'low', fs=SR, output='sos')
def _lp(x): return sosfilt(_SOS, x)
LIST = [
 ('r_mwcfks_1', '340631', 'one', 'รถยกในโกดังสินค้าสตาร์ทเครื่อง', 0, None),
 ('r_mwcfkf_1', '340635', 'one', 'รถยกในโกดังสินค้าเร่งเครื่องเดินหน้าเข้าหาพาเลท', 0, None),
 ('r_mwcfkr_1', '340637', 'one', 'รถยกในโกดังสินค้าถอยหลัง มีเสียงเตือนถอยหลัง', 0, (0.0, 6.0)),
 ('r_mwcfkd_1', '340638', 'one', 'รถยกในโกดังสินค้าผ่อนเครื่องลงเป็นเดินเบา', 0, None),
 ('r_mwcwhd_1', '101480', 'one', 'ประตูโกดังสินค้าเลื่อนเปิดด้วยกลไก', 0, (0.0, 4.3)),
 ('r_mwcwha_1', '241701', 'loop', 'ลูปบรรยากาศในโกดังสินค้า เสียงพัดลมระบายอากาศของอาคาร', 10.0, (1.0, 28.0)),
]
'''
src = src[:a] + NEW + src[b:]
XF_BRANCH = """    if kind.endswith('in'): x = _lp(x); kind = kind[:-2]; _inn = ' ผ่านตัวกรองตัดเสียงแหลมแบบห้องโดยสารชั้นเดียว 450 Hz'
    else: _inn = ''
    if kind == 'xf':
        L, cf = LL; y, n, rho = loop_xf(x, 0.0, L - 0.3, L, cf)
        g = norm_peak(padded(y), out); chk = loop_check(out, n)
        if chk['seam_step'] > chk['step_p99_9'] * 1.5 or chk['rms50_dev_at_seam_db'] > max(3.0, chk['rms50_dev_all_db'] + 0.5): raise SystemExit('หยุด: รอยต่อลูปไม่ผ่าน %s %r' % (name, chk))
        z = dec(out); d = round(len(z) / SR, 3); info.update(chk); info['xf'] = round(float(rho), 3)
        META[name] = {'d': d, 'l': [PAD, round(PAD + n / SR, 5)]}
        note = 'ไฟล์ที่ผู้บันทึกทำมาให้เล่นวน ทำลูปเฟดไขว้ภายในไฟล์ %.1f วินาที ลูปยาว %.3f วินาที' % (cf, n / SR) + _inn
    elif kind == 'loop':
"""
for x, y in ((r"r'r_mwl[a-z]+_1'", r"r'r_mwc[a-z]+_1'"), ('if h in SEEN: raise', 'if h in SEEN and SEEN[h] != f: raise'),
             ('(0.3 <= d <= 3.6)', '(0.3 <= d <= 6.0)'), ('รอบ 241', 'รอบ 249'), ('คลื่นเสียง 18 ธ.ค. 2569)', 'คลื่นเสียง 19 ธ.ค. 2569)'),
             ("    if kind == 'loop':\n", XF_BRANCH),
             ("ลูปยาว %.3f วินาที' % (a + off, a + off + n / SR + cf, cf, n / SR)\n", "ลูปยาว %.3f วินาที' % (a + off, a + off + n / SR + cf, cf, n / SR) + _inn\n")):
    if src.count(x) < 1 or (x in ("    if kind == 'loop':\n",) and src.count(x) != 1): raise SystemExit('หยุด: หาข้อความในตัวตัดเสียงรอบ 241 ไม่พบ ' + x)
    src = src.replace(x, y)
sys.argv[0] = os.path.join(D, '..', 'build241', 'build_audio241.py')
exec(compile(src, 'build_audio249', 'exec'))
