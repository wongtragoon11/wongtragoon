#!/usr/bin/env python3
# รอบ 221 (ผู้บงการสั่ง 12 ธ.ค. 2569 09:36 ร้านกาแฟแบบเกม CafeTycoon ในโลกปัจจุบัน เสียงของประเทศไทยก่อน ไม่มีให้ใช้ของต่างประเทศเสริม): สร้างไฟล์เสียงร้านกาแฟ 14 ไฟล์ 12 ชุด จากคลิป Freesound ใบอนุญาต CC0 และ CC BY 3.0 (หาเสียงร้านกาแฟที่บันทึกในไทยแล้วไม่พบ จึงใช้ที่บันทึกต่างประเทศ)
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
 '209580': ('Zott820', 'Entrance Bell', 'CC0', 'FW'), '539313': ('RobinMetzler', 'Grinder Short.wav', 'CC0', 'FW'), '539320': ('RobinMetzler', 'Grinding Coffee.wav', 'CC0', 'FW'),
 '785884': ('bruno.auzet', 'expresso coffee machine', 'CC0', 'FW'), '539317': ('RobinMetzler', 'Steaming Milk_short.wav', 'CC0', 'FW'), '410748': ('simo170075', 'MILK FROTHING.wav', 'CC0', 'FW'),
 '158737': ('jackofall29', 'blender ice crush.wav', 'CC0', 'FS'), '181716': ('keweldog', 'stirring coffee.wav', 'CC0', 'FS'), '151735': ('Eakoontz', 'Hand Sanitizer Dispenser', 'CC0', 'FW'),
 '757199': ('HenKonen', 'Drink Pouring', 'CC0', 'FW'), '657668': ('remisshka', 'hot_water_pouring_paper_cup_1.wav', 'CC0', 'FW'), '657670': ('remisshka', 'Paper_Cup_Closing_with_hot_water.wav', 'CC0', 'FW'),
 '403065': ('AwenAudio', 'MS STEREO Coffee Shop, 6 People, low chatter, refrigerator, barista movement 1.WAV', 'CC0', 'FW'), '172753': ('coldwellw', 'Pouring_drain_1.wav', 'CC BY 3.0', 'FS'),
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
    cr = ('Freesound เลขเสียง ' + fid + ' ชื่อ ' + m[1] + ' ผู้บันทึก ' + m[0] + ' ใบอนุญาต ' + ('CC0 สาธารณสมบัติ' if m[2] == 'CC0' else 'CC BY 3.0 ให้เครดิตผู้บันทึก ' + m[0]) + ' เสียงบันทึกจริง ' + via + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 221')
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
def loop(name, fid, a, L_lo, L_hi, cf, note, sparse=False, maxd=11.0):
    # sparse = เสียงบรรยากาศที่ดังเป็นช่วงๆ ตามธรรมชาติ (นกร้อง) ความดังรอบรอยต่อต่างจากค่ากลางได้ ตรวจเฉพาะการกระโดดของคลื่นที่รอยต่อ (กันเสียงคลิก)
    x = load(fid); y, n, rho = loop_xf(x, a, L_lo, L_hi, cf)
    put(name, fade(padded(y), 3, 20), fid, note + ' ช่วงวินาที %.2f ถึง %.2f ทำลูป %.3f วินาที (เฟดไขว้ %.1f วินาทีภายในไฟล์เดียวกัน)' % (a, a + (n + int(cf * SR)) / SR, n / SR, cf), n, maxd)
    I = INFO[name]; I['rho'] = round(rho, 3)
    if (not sparse and I['rms50_dev_at_seam_db'] > 2.5) or I['seam_step'] > max(0.02, 3 * I['step_p99_9']): raise SystemExit('หยุด: รอยต่อลูปสะดุด ' + name + ' ' + json.dumps(I))
# ---------- รอบ 221 ร้านกาแฟรื่นรมย์ (ทุกไฟล์เป็นเสียงบันทึกจริงของสิ่งนั้น ตัดช่วงจากซองความดังที่วัดทุก 0.25 วินาที) ----------
cut('r_mwcfbell_1', '209580', 0.00, 3.30, 3, 600, 'กระดิ่งโลหะใบเล็กแขวนที่ประตูร้านดังหนึ่งครั้ง (ครั้งแรกของไฟล์)')
cut('r_mwgrind_1', '539313', 1.60, 5.00, 8, 250, 'เครื่องบดเมล็ดกาแฟของร้านบดสองช่วง (บันทึกที่เครื่องชงกาแฟ La Marzocco ของร้าน)')
cut('r_mwgrind_2', '539320', 14.00, 19.00, 8, 400, 'เครื่องบดเมล็ดกาแฟของร้านบดต่อเนื่อง')
cut('r_mwshot_1', '785884', 0.20, 6.20, 10, 500, 'เครื่องชงเอสเปรสโซกำลังสกัดกาแฟ เสียงปั๊มของเครื่อง')
cut('r_mwsteam_1', '539317', 2.60, 6.20, 10, 300, 'ก้านสตีมของเครื่องชงกาแฟ La Marzocco สตีมนมในเหยือก')
cut('r_mwsteam_2', '410748', 0.25, 5.25, 10, 400, 'ตีฟองนมด้วยก้านสตีมสำหรับคาปูชิโน')
cut('r_mwblend_1', '158737', 0.50, 5.50, 10, 500, 'เครื่องปั่นปั่นน้ำแข็ง')
cut('r_mwstir_1', '181716', 0.40, 4.40, 5, 300, 'ช้อนคนเครื่องดื่มในแก้ว')
cut('r_mwpump_1', '151735', 0.15, 1.40, 3, 150, 'กดหัวปั๊มขวดหนึ่งครั้ง (ต้นฉบับเป็นขวดเจลล้างมือแบบหัวปั๊ม กลไกเดียวกับขวดน้ำเชื่อมหัวปั๊มของร้านกาแฟ ใช้แทนเพราะหาเสียงปั๊มน้ำเชื่อมจริงไม่พบ)')
cut('r_mwmilk_1', '757199', 0.20, 3.70, 5, 300, 'รินเครื่องดื่มที่ไม่อัดลมลงแก้ว (ใช้เป็นการเทนมสดลงแก้ว)')
cut('r_mwhotw_1', '657668', 3.90, 8.40, 10, 300, 'รินน้ำร้อนลงแก้วกระดาษ')
cut('r_mwlid_1', '657670', 18.30, 19.45, 5, 150, 'กดฝาลงบนแก้วกระดาษที่ใส่น้ำร้อนจนล็อก (กดหนึ่งครั้งแล้วฝาดีดล็อก)')
cut('r_mwsink_1', '172753', 0.60, 6.20, 10, 300, 'เทของเหลวทิ้งลงท่อระบายน้ำ (ใช้เป็นการเทเครื่องดื่มที่ทำเสียทิ้งลงซิงก์)')
loop('r_mwcfamb_1', '403065', 66.0, 14.0, 15.5, 1.2, 'บรรยากาศในร้านกาแฟ ลูกค้า 6 คนคุยกันเบาๆ ตู้แช่ และบาริสต้าทำงาน', maxd=16.5)
for nm, o in (('entries221.json', E), ('credit221.json', CRED), ('src221.json', SRC), ('info221.json', INFO)):
    json.dump(o, open(os.path.join(OUT, nm), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if nm != 'entries221.json' else None)
print('รวม', len(E), 'ไฟล์', round(sum(len(base64.b64decode(E[k]['b'])) for k in E) / 1024), 'กิโลไบต์ ยาวรวม', round(sum(float(E[k]['d']) for k in E), 1), 'วินาที')
