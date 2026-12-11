#!/usr/bin/env python3
# รอบ 220 (ผู้บงการเปิดสิทธิ์เว็บให้เครื่องที่ทำงานแล้ว 11 ธ.ค. 2569): สร้างไฟล์เสียง 12 ไฟล์ 9 ชุด จากแหล่งที่รอบ 219 เข้าไม่ได้
#  โทรศัพท์สั่น 2 / แบงก์ 2 / รถเมล์ขับผ่าน 2 / รถเมล์จอดเดินเบา 1 / รถบรรทุกขับผ่าน 1 / รถบรรทุกจอดเดินเบา 1 / เบรกลมปล่อยลม 1 / ล้อรถทับแผ่นเหล็กบนถนน (บันทึกในกรุงเทพฯ) 1 / ตุ๊กแกร้อง 1
# ใช้: nice -n 10 python3 -I build_audio220.py โฟลเดอร์ต้นทาง โฟลเดอร์ออก index.html-ของเกมฐาน
#  โฟลเดอร์ต้นทาง: FS/เลขเสียง.wav (ชุดข้อมูล FSD50K บน Hugging Face ไฟล์ clips/dev หรือ clips/eval) FW/เลขเสียง.ogg (ไฟล์ฟังตัวอย่างคุณภาพสูงของ Freesound) วิธีดึงอยู่ใน tools/soundlib/SOURCES.md
# กฎเดียวกับรอบ 209 ถึง 219: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์เอง ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว ทำได้แค่ตัดช่วง เฟด ทำลูปภายในไฟล์เดียวกัน และปรับความดังด้วยตัวคูณเดียวทั้งไฟล์
#  ไฟล์ต้นทางต้องไม่เคยใช้ในเกม ใช้ไฟล์ต้นทางละครั้ง ใบอนุญาตรายไฟล์ต้องเป็น CC0 เท่านั้นในรอบนี้ ฟังก์ชันตัด ทำลูป และปรับยอดใช้ของรอบ 210 ตัวเดียวกัน ไม่เขียนใหม่
import sys, os, re, json, base64, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec, env5, loud, metrics
import numpy as np
SRCD, OUT, BASEF = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
i0 = src210.index('def enc('); i1 = src210.index('E = {}; CRED')
exec(src210[i0:i1])  # enc norm_peak fade seg trim_rng loud_peak_t loop_xf PAD padded loop_check
FSD = 'ชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f'
# เลขเสียงใน Freesound: (ผู้บันทึก, ชื่อไฟล์ต้นฉบับ, ใบอนุญาตรายไฟล์, ที่เก็บ) อ่านจาก metadata ของ FSD50K (dev_clips_info และ eval_clips_info) และจากหน้าเสียงของ Freesound
META = {
 '69585': ('JamesOC', 'CellPhoneVibrate.aif', 'CC0', 'FS'), '369842': ('SpliceSound', 'Cell phone vibrate, in bag backpack.wav', 'CC0', 'FS'),
 '407138': ('contadordehistoriascast', 'Counting Money (Bills).wav', 'CC0', 'FW'), '407137': ('contadordehistoriascast', 'Counting Money faster (bills).wav', 'CC0', 'FW'),
 '264309': ('olliehahn12', 'Bus Passing.aif', 'CC0', 'FS'), '138247': ('Hupguy', 'Bus Passing.wav', 'CC0', 'FS'), '54909': ('qubodup', 'Bus Motor/Engine Sound Loop', 'CC0', 'FS'),
 '134898': ('jberkuta14', 'Truck Driving', 'CC0', 'FS'), '134897': ('jberkuta14', 'Dump Truck', 'CC0', 'FS'), '393663': ('chripei', 'WaHi Airbrakes blast.mp3', 'CC0', 'FS'),
 '183488': ('ecfike', 'Semi Pass.wav', 'CC0', 'FS'), '21187': ('cognito perceptu', 'idling diesel loop.wav', 'CC0', 'FS'), '339682': ('azdipu', '3Wheeler Starts', 'CC0', 'FS'),
 '20012': ('stinkhorn', "HC_Toyota Pickup_Spaced Omni's.wav", 'CC BY 3.0', 'FS'), '325808': ('soundjoao', 'Motor Loop.wav', 'CC0', 'FS'), '157803': ('SoundCollectah', 'motorcycle passing.mp3', 'CC0', 'FS'),
 '120145': ('kaldan', 'hd1200.mp3', 'CC0', 'FS'), '379372': ('13FPanska_Sychra_Petr', 'bus_door_opening.wav', 'CC0', 'FS'), '379373': ('13FPanska_Sychra_Petr', 'bus_door_opening and closing at bus stop .wav', 'CC0', 'FS'),
 '219558': ('qubodup', 'Bus Driving Off.flac', 'CC BY 3.0', 'FS'), '413566': ('p0lter', 'Refrigerator Hum', 'CC0', 'FS'), '182503': ('swiftoid', 'Birds Chirping 01 - Down small park lane', 'CC0', 'FS'),
 '129678': ('FreethinkerAnon', 'crickets', 'CC0', 'FS'),
 '219673': ('harrietniamh', 'Footsteps on Concrete.mp3', 'CC0', 'FS'),
 '321077': ('freesoundjon01', 'Raod Noise Over Steel Plates Bangkok.WAV', 'CC0', 'FS'), '351301': ('mopedmetzger', 'gekko.mp3', 'CC0', 'FS'),
}
BASET = open(BASEF, encoding='utf8').read().lower()
def was_used(fid):
    for k in ('freesound ' + fid, '/sounds/' + fid, '/s/' + fid + '/', 'เลขเสียง ' + fid):
        if k in BASET: return k
    return ''
E = {}; CRED = {}; SRC = {}; INFO = {}
def load(fid):
    m = META[fid]
    if m[2] not in ('CC0', 'CC BY 3.0'): raise SystemExit('หยุด: ใบอนุญาตใช้ไม่ได้ ' + fid)  # ส่วนที่ 3: CC BY 3.0 ใช้ได้ ต้องมีชื่อผู้บันทึกในที่มา
    u = was_used(fid)
    if u: raise SystemExit('หยุด: ไฟล์ต้นทางเคยใช้ในเกมแล้ว (' + u + ') ' + fid)
    x = dec(os.path.join(SRCD, m[3], fid + ('.wav' if m[3] == 'FS' else '.ogg'))).astype(np.float64)
    if len(x) < SR // 25: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + fid)
    return x
def put(name, y, fid, note, loop_n=0, maxd=11.0):
    if not re.fullmatch(r'r_mw[a-z]+_[1-9]', name) or name in E: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    if name.lower() in BASET: raise SystemExit('หยุด: ชื่อไฟล์เสียงนี้มีในเกมแล้ว ' + name)
    if fid in SRC.values(): raise SystemExit('หยุด: ใช้ไฟล์ต้นทางซ้ำในรอบนี้ ' + fid)
    out = os.path.join(OUT, name + '.mp3'); g = None
    for tg in (0.88, 0.87, 0.875, 0.865, 0.885, 0.86):
        try: g = norm_peak(y, out, tgt=tg); break
        except SystemExit: pass
    if g is None: raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + name)
    z = dec(out); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if pk >= 0.95 or not (0.2 <= d <= maxd): raise SystemExit('หยุด: ยอดหรือความยาวผิด ' + name + ' ' + str(d))
    e = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
    if loop_n: e['l'] = [PAD, round(PAD + loop_n / SR, 5)]
    m = META[fid]
    via = ('ดึงจาก' + FSD + ' ไฟล์ clips/' + fid + '.wav') if m[3] == 'FS' else 'ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org'
    cr = ('Freesound เลขเสียง ' + fid + ' ชื่อ ' + m[1] + ' ผู้บันทึก ' + m[0] + ' ใบอนุญาต ' + ('CC0 สาธารณสมบัติ' if m[2] == 'CC0' else 'CC BY 3.0 ให้เครดิตผู้บันทึก ' + m[0]) + ' เสียงบันทึกจริง ' + via + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 220')
    if re.search(r'undefined|NaN|null|"|บัตร', cr): raise SystemExit('หยุด: ข้อความต้องห้าม ' + name)
    E[name] = e; CRED[name] = cr; SRC[name] = fid
    INFO[name] = {'d': d, 'pk': round(pk, 3), 'kb': round(os.path.getsize(out) / 1024, 1), 'gain_db': round(float(20 * np.log10(g)), 1), 't_loud025': loud_peak_t(z), 'src': 'freesound.org/s/' + fid}
    if loop_n: INFO[name]['l'] = e['l']; INFO[name].update(loop_check(out, loop_n))
    print(name, INFO[name])
def cut(name, fid, a, b, fi=5, fo=60, note=''):
    x = load(fid); put(name, fade(seg(x, a, b), fi, fo), fid, (note + ' ' if note else '') + 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a, b))
def passby(name, fid, lo, hi, note):
    # ไฟล์ขับผ่าน: ยอดเสียง (ช่วง 0.25 วินาทีที่ดังที่สุดในช่วง lo ถึง hi) อยู่ที่วินาทีที่ 3.0 พอดี ยาว 6.0 วินาที เท่ากับไฟล์รถยนต์ขับผ่านของรอบ 207 (ตัวเล่นเสียงรถเริ่มไฟล์ให้ยอดตรงจังหวะรถผ่านหน้า)
    x = load(fid); tp = lo + loud_peak_t(seg(x, lo, hi)); a = tp - 3.0; b = tp + 3.0
    if a < 0 or b > len(x) / SR: raise SystemExit('หยุด: ช่วงขับผ่านเกินไฟล์ ' + fid)
    put(name, fade(seg(x, a, b), 350, 700), fid, note + ' ตัดช่วงวินาที %.2f ถึง %.2f ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์' % (a, b))
    t = INFO[name]['t_loud025']
    if abs(t - 3.0) > 0.15: raise SystemExit('หยุด: ยอดเสียงของไฟล์ขับผ่านไม่อยู่ที่วินาทีที่ 3 ' + name + ' ' + str(t))
def passpad(name, fid, lo, hi, note):
    # ไฟล์ขับผ่านที่ยอดเสียงอยู่ก่อนวินาทีที่ 3 ของไฟล์ต้นทาง: ใส่ช่วงเงียบด้านหน้าให้ยอดอยู่ที่วินาทีที่ 3.0 (ไม่แตะเนื้อเสียง) แล้วเฟดเข้าตรงต้นเสียงจริง
    x = load(fid); tp = lo + loud_peak_t(seg(x, lo, hi)); b = tp + 3.0
    if b > len(x) / SR: raise SystemExit('หยุด: ช่วงขับผ่านเกินไฟล์ ' + fid)
    y = fade(seg(x, 0.0, b), 300, 700); pad = 3.0 - tp
    if pad < 0: raise SystemExit('หยุด: ไม่ต้องเติมช่วงเงียบ ใช้ passby ' + fid)
    put(name, np.concatenate([np.zeros(int(round(pad * SR))), y]), fid, note + ' ใช้ช่วงวินาที 0.00 ถึง %.2f เติมช่วงเงียบด้านหน้า %.2f วินาที ยอดเสียงอยู่ที่วินาทีที่ 3.0 ของไฟล์' % (b, pad))
    t = INFO[name]['t_loud025']
    if abs(t - 3.0) > 0.15: raise SystemExit('หยุด: ยอดเสียงของไฟล์ขับผ่านไม่อยู่ที่วินาทีที่ 3 ' + name + ' ' + str(t))
def loop(name, fid, a, L_lo, L_hi, cf, note, sparse=False):
    # sparse = เสียงบรรยากาศที่ดังเป็นช่วงๆ ตามธรรมชาติ (นกร้อง) ความดังรอบรอยต่อต่างจากค่ากลางได้ ตรวจเฉพาะการกระโดดของคลื่นที่รอยต่อ (กันเสียงคลิก)
    x = load(fid); y, n, rho = loop_xf(x, a, L_lo, L_hi, cf)
    put(name, fade(padded(y), 3, 20), fid, note + ' ช่วงวินาที %.2f ถึง %.2f ทำลูป %.3f วินาที (เฟดไขว้ %.1f วินาทีภายในไฟล์เดียวกัน)' % (a, a + (n + int(cf * SR)) / SR, n / SR, cf), n)
    I = INFO[name]; I['rho'] = round(rho, 3)
    if (not sparse and I['rms50_dev_at_seam_db'] > 2.5) or I['seam_step'] > max(0.02, 3 * I['step_p99_9']): raise SystemExit('หยุด: รอยต่อลูปสะดุด ' + name + ' ' + json.dumps(I))
# ---------- โทรศัพท์สั่น (โหมดสั่น แทนเสียงเรียกเข้าและเสียงแจ้งเตือน) ----------
cut('r_mwphvib_1', '69585', 11.52, 13.20, 8, 40, 'โทรศัพท์ Sony Ericsson W300i สั่นตอนถืออยู่ในมือ (ช่วงหลังของไฟล์) สั่น 2 ครั้ง')
cut('r_mwphvib_2', '369842', 0.36, 3.62, 20, 60, 'โทรศัพท์ iPhone 6 สั่นอยู่ในกระเป๋าเป้ สั่น 2 ครั้ง')
# ---------- แบงก์ (จ่ายเงินสดตามจำนวนจริง) ----------
cut('r_mwbill_1', '407138', 0.90, 1.50, 5, 80, 'นับแบงก์ช้า หยิบแบงก์ใบเดียว')
cut('r_mwbill_2', '407137', 1.15, 2.65, 5, 80, 'นับแบงก์เร็ว หลายใบ')
# ---------- รถเมล์และรถบรรทุกของตัวจำลองจราจร ----------
passby('r_mwbus_1', '264309', 5.5, 10.5, 'รถเมล์ขับผ่าน บันทึกที่ซิดนีย์ ด้วยไมค์ Rode NT4 และ Zoom H4n')
passby('r_mwbus_2', '138247', 9.0, 14.0, 'รถเมล์ขับผ่าน')
loop('r_mwbusid_1', '54909', 1.0, 7.5, 9.5, 0.8, 'รถเมล์จอดติดเครื่อง บันทึกด้วย Zoom H2')
passby('r_mwtruck_1', '134898', 4.0, 8.0, 'รถบรรทุกดัมป์ขับผ่าน')
loop('r_mwtruckid_1', '134897', 4.2, 2.6, 3.3, 0.5, 'รถบรรทุกดัมป์จอดเดินเบารอไฟแดง')
cut('r_mwair_1', '393663', 0.30, 1.90, 5, 350, 'เบรกลมของรถบรรทุกคันใหญ่ปล่อยลมหนึ่งครั้ง บันทึกบนถนนในนิวยอร์ก ด้วย Tascam DR-07')
# ---------- เสียงเมืองไทย ----------
cut('r_mwplate_1', '321077', 3.10, 4.10, 8, 120, 'ล้อรถทับแผ่นเหล็กบนถนนในกรุงเทพฯ บันทึกด้วย Zoom H1 (รถคันแรกของไฟล์)')
cut('r_mwtokay_1', '351301', 1.05, 7.60, 10, 200, 'เสียงตุ๊กแกร้อง 3 ครั้ง')
# ---------- รอบ 220 ส่วนที่ 2 (ผู้บงการสั่ง 12 ธ.ค. 2569 00:38 เสียงเดินพื้นคอนกรีตของจริง): แทนชุดเสียงเท้าคอนกรีต r_mwconc_1 ถึง 8 ทั้งชุด ชื่อไฟล์เดิม ----------
#  ต้นทาง Freesound 219673 ผู้บันทึกเดินบนพื้นคอนกรีตเองแล้วบันทึกด้วย Sony D50 ใบอนุญาต CC0 พื้นเสียงของไฟล์ -44.9 dB
#  แยกก้าวด้วยซองความดัง (เกิน 6 เท่าของพื้นเสียง ห่างกันอย่างน้อย 0.3 วินาที) ได้ 13 ก้าว เลือก 8 ก้าวที่ดังที่สุดที่เป็นเสียงกระทบเดียว (ก้าวที่ 1.770 มีเสียงกระทบสองจังหวะ ไม่ใช้) ก้าวเบาต้องขยายมาก หางยาวจะมีเสียงซ่าของพื้นติดมา จึงตัดสั้นและเฟดท้าย 90 มิลลิวินาที
#  ไฟล์ละหนึ่งก้าว (ส้นแล้วปลายเท้า) ยาว 0.24 วินาที เดิมไฟล์ละ 0.12 วินาทีจากเกม C-Dogs ซึ่งตัดหางเสียงของพื้นทิ้ง ไฟล์เดิมเก็บไว้ที่ build220/old_mwconc
REP = {}; REPCR = {}
xs = load('219673')
for i, t in enumerate((0.685, 1.235, 2.915, 3.425, 3.895, 4.395, 4.870, 5.330)):
    nm = 'r_mwconc_%d' % (i + 1); a = t - 0.012; b = a + 0.24
    # ปรับระดับด้วยความดัง (ค่าสูงสุดของ RMS ช่วง 50 มิลลิวินาที) ให้เท่าชุดเดิม -22.5 dB ทุกไฟล์ (ชุดทดสอบเสียงเท้ารอบ 204 และ 206 วัดค่านี้ ไฟล์ในชุดต้องดังใกล้กัน และพื้นทุกแบบดังใกล้ค่ากลาง) ไม่ใช่ปรับที่ยอด
    y = fade(seg(xs, a, b), 2, 90); out = os.path.join(OUT, nm + '.mp3'); g = 10 ** ((-22.5 - 20 * np.log10(loud(y))) / 20)
    for _ in range(4):
        enc(y * g, out); z = dec(out); lz = 20 * np.log10(loud(z))
        if abs(lz + 22.5) <= 0.3: break
        g *= 10 ** ((-22.5 - lz) / 20)
    z = dec(out); dd = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if metrics(z.astype(np.float32))['b'] != 1: raise SystemExit('หยุด: ไฟล์ไม่ใช่ก้าวเดียว ' + nm)  # ตัววัดเดียวกับชุดทดสอบ r207 ข้อ ก10
    if pk >= 0.95 or abs(20 * np.log10(loud(z)) + 22.5) > 0.5 or not (0.2 <= dd <= 0.30): raise SystemExit('หยุด: ยอด ความดัง หรือความยาวผิด ' + nm)
    REP[nm] = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % dd}
    REPCR[nm] = ('Freesound เลขเสียง 219673 ชื่อ Footsteps on Concrete.mp3 ผู้บันทึก harrietniamh ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริงของคนเดินบนพื้นคอนกรีต บันทึกด้วย Sony D50 ดึงจาก' + FSD +
                 ' ไฟล์ clips/219673.wav ก้าวที่ %d ตัดช่วงวินาที %.3f ถึง %.3f ปรับระดับ %+.1f dB แทนเสียงเท้าคอนกรีตชุดเดิม รอบ 220' % (i + 1, a, b, 20 * np.log10(g)))
    INFO[nm] = {'d': dd, 'pk': round(pk, 3), 'kb': round(os.path.getsize(out) / 1024, 1), 'gain_db': round(float(20 * np.log10(g)), 1), 'src': 'freesound.org/s/219673'}
    print(nm, INFO[nm])
json.dump(REP, open(os.path.join(OUT, 'rep220.json'), 'w', encoding='utf8'), ensure_ascii=False)
json.dump(REPCR, open(os.path.join(OUT, 'repcredit220.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
# ---------- รอบ 220 ส่วนที่ 3 (ผู้บงการสั่ง 12 ธ.ค. 2569 02:03): รถชนิดใหม่ ป้ายรถเมล์ ตู้แช่ในร้าน เสียงในสวน ----------
passby('r_mwsemi_1', '183488', 8.5, 12.5, 'รถพ่วง (semi truck) ขับผ่านบนทางหลวง')
loop('r_mwsemiid_1', '21187', 0.05, 0.85, 1.0, 0.1, 'รถบรรทุกโม่ปูนจอดติดเครื่องเดินเบา (รถบรรทุกหนักเครื่องดีเซล ไม่ใช่รถพ่วงคันเดียวกัน)')
loop('r_mwtuk_1', '339682', 18.0, 6.5, 7.5, 0.5, 'สามล้อเครื่อง (auto rickshaw หรือตุ๊กตุ๊ก) ติดเครื่องอยู่ ช่วงหลังสตาร์ทติดแล้ว')
passby('r_mwsong_1', '20012', 2.5, 5.5, 'รถกระบะโตโยต้าขับผ่าน บันทึกด้วยไมค์รอบทิศสองตัววางห่างกัน (ใช้เป็นรถสองแถว ซึ่งดัดแปลงจากรถกระบะ)')
loop('r_mwsongid_1', '325808', 0.05, 1.8, 2.2, 0.2, 'เครื่องดีเซลของรถตู้ บันทึกด้วย Zoom H2 (ใช้เป็นรถสองแถวจอดเดินเบา รถดีเซลขนาดเล็กชั้นเดียวกัน)')
passpad('r_mwloud_1', '157803', 1.0, 4.0, 'มอเตอร์ไซค์เสียงดังมากขับผ่านหน้าต่าง')
passby('r_mwloud_2', '120145', 8.0, 11.5, 'มอเตอร์ไซค์ฮาร์เลย์รุ่นเก่าขับผ่าน บันทึกด้วย Edirol R09')
cut('r_mwbdo_1', '379372', 1.40, 2.00, 5, 120, 'ประตูรถเมล์เปิด')
cut('r_mwbdo_2', '379373', 1.60, 3.20, 5, 150, 'ประตูรถเมล์เปิดตอนจอดที่ป้าย (ช่วงก่อนเสียงเตือนของรถ)')
cut('r_mwbgo_1', '219558', 0.30, 7.30, 10, 600, 'รถเมล์ออกจากสถานีตอนกลางคืน')
loop('r_mwcool_1', '413566', 2.0, 6.0, 7.0, 0.8, 'ตู้เย็นหรือตู้แช่เดินเครื่อง')
loop('r_mwbird_1', '182503', 2.0, 8.0, 9.0, 1.0, 'นกร้องตามทางเดินในสวนเล็กวันแดดออก บันทึก 24 บิต 96 กิโลเฮิรตซ์', sparse=True)
loop('r_mwcrick_1', '129678', 1.0, 6.5, 7.5, 0.6, 'จิ้งหรีดร้อง')
for nm, o in (('entries220.json', E), ('credit220.json', CRED), ('src220.json', SRC), ('info220.json', INFO)):
    json.dump(o, open(os.path.join(OUT, nm), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if nm != 'entries220.json' else None)
sets = {}
for k in E: sets.setdefault(re.sub(r'^r_|_\d$', '', k), []).append(float(E[k]['d']))
json.dump({k: [len(v), round(sum(v), 2)] for k, v in sets.items()}, open(os.path.join(OUT, 'sets220.json'), 'w', encoding='utf8'), ensure_ascii=False)
print('รวม', len(E), 'ไฟล์', len(sets), 'ชุด', round(sum(len(base64.b64decode(E[k]['b'])) for k in E) / 1024), 'กิโลไบต์ ยาวรวม', round(sum(float(E[k]['d']) for k in E), 1), 'วินาที')
