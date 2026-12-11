#!/usr/bin/env python3
# รอบ 218 (สินค้าและอาชีพชุดใหญ่): สร้างไฟล์เสียงบันทึกจริง 72 ไฟล์ 37 ชุด ของสินค้าใหม่ (น้ำแข็งในแก้ว หลอด ไอศกรีมแท่ง ซองขนม เขย่าขวด ซอส ถาดตู้อาหารร้อน ที่คีบ เครื่องปิ้ง สเปรย์ พลิกหน้ากระดาษ แมว)
#  และของอาชีพใหม่ (จดหมาย กล่องพัสดุ ปากกา ไฟฉาย ฝากล่องมิเตอร์ คันไม้กั้น ใบไม้ กระสอบ ก๊อกน้ำ รดน้ำ ฝาถัง ล้อถัง ถุงขยะ ลังสินค้า วางของบนชั้น เช็ดกระจก ถังน้ำ ขวดพลาสติก กระป๋อง กาแฟ)
# ใช้: nice -n 10 python3 -I build_audio218.py โฟลเดอร์ต้นทาง โฟลเดอร์ออก index.html-ของเกมฐาน
#  โฟลเดอร์ต้นทาง: FC = github.com/mcdoolz/filmcow-recorded-sounds  CC = github.com/lavenderdotpet/CC0-Public-Domain-Sounds (ดึงด้วย git ที่คอมมิตที่จดไว้ใน REPO)
# กฎเดียวกับรอบ 209 ถึง 216: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว ทำได้แค่ตัดช่วง เฟด และปรับความดังด้วยตัวคูณเดียวทั้งไฟล์
#  ไฟล์ต้นทางต้องไม่เคยใช้ในเกม (ตรวจกับข้อความทั้งหมดใน index.html ของเกมฐาน ซึ่งมีที่มาของทุกไฟล์เสียงในเกม) ใช้ไฟล์ต้นทางละครั้ง
#  ฟังก์ชันตัดและปรับยอดใช้ของรอบ 210 (build210/build_audio210.py) ตัวเดียวกัน ไม่เขียนใหม่
import sys, os, re, json, base64, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec, env5
import numpy as np
SRCD, OUT, BASEF = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
i0 = src210.index('def enc('); i1 = src210.index('E = {}; CRED')
exec(src210[i0:i1])  # enc norm_peak fade seg trim_rng loud_peak_t loop_xf PAD padded loop_check
REPO = {
 'FC': ('github.com/mcdoolz/filmcow-recorded-sounds', '0c234faec13f4b021224c840eac38906421bbf02',
        'FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) เสียงบันทึกจริงทั้งชุด ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds'),
 'CC': ('github.com/lavenderdotpet/CC0-Public-Domain-Sounds', 'f2b6264f9ab89fabc266914c3654685d68c5a39b',
        'คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds เสียงบันทึกจริงของ Ben Burnes ใบอนุญาต CC0 สาธารณสมบัติ'),
}
BASET = open(BASEF, encoding='utf8').read().lower()
def was_used(code, p):
    pl = p.lower(); b = os.path.basename(pl)
    key = (code == 'FC') and b or pl  # ชื่อไฟล์ของ FilmCow ไม่ซ้ำกันทั้งคลัง / คลัง CC0 ตรวจทั้งที่อยู่
    return 'index.html ของเกมฐาน' if key in BASET else ''
E = {}; CRED = {}; SRC = {}; INFO = {}
def load(code, p):
    u = was_used(code, p)
    if u: raise SystemExit('หยุด: ไฟล์ต้นทางเคยใช้ในเกมแล้ว (' + u + ') ' + p)
    x = dec(os.path.join(SRCD, code, p)).astype(np.float64)
    if len(x) < SR // 20: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + p)
    return x
def put(name, y, code, p, note):
    if not re.fullmatch(r'r_mw[a-z]+_[1-9]', name) or name in E: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    if name.lower() in BASET: raise SystemExit('หยุด: ชื่อไฟล์เสียงนี้มีในเกมแล้ว ' + name)
    key = REPO[code][0] + ':' + p
    if key in SRC.values(): raise SystemExit('หยุด: ใช้ไฟล์ต้นทางซ้ำในรอบนี้ ' + key)
    out = os.path.join(OUT, name + '.mp3'); g = None
    for tg in (0.88, 0.87, 0.875, 0.865, 0.885, 0.86):
        try: g = norm_peak(y, out, tgt=tg); break
        except SystemExit: pass
    if g is None: raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + name)
    z = dec(out); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if pk >= 0.95 or not (0.2 <= d <= 11.0): raise SystemExit('หยุด: ยอดหรือความยาวผิด ' + name)
    e = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
    cr = REPO[code][2] + ' คอมมิต ' + REPO[code][1][:12] + ' ไฟล์ ' + p + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 218'
    if re.search(r'undefined|NaN|null|"|บัตร', cr): raise SystemExit('หยุด: ข้อความต้องห้าม ' + name)
    E[name] = e; CRED[name] = cr; SRC[name] = key
    INFO[name] = {'d': d, 'pk': round(pk, 3), 'kb': round(os.path.getsize(out) / 1024, 1), 'gain_db': round(float(20 * np.log10(g)), 1)}
def shot(name, code, p, a0=0.0, b0=None, thr=0.03, fo=40, post=70, maxd=None):
    x = load(code, p); b0 = b0 if b0 is not None else len(x) / SR; x = seg(x, a0, b0)
    a, b = trim_rng(x, thr=thr, post_ms=post)
    if maxd and b - a > maxd: b = a + maxd
    y = fade(seg(x, a, b), 3, fo)
    if len(y) < int(0.24 * SR): y = np.concatenate([y, np.zeros(int(0.24 * SR) - len(y))])
    put(name, y, code, p, 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a0 + a, a0 + b))
def win(name, code, p, w=2.5):
    x = load(code, p); c = loud_peak_t(x, 0.5); a = max(0.0, c - w * 0.4); b = min(len(x) / SR, a + w)
    put(name, fade(seg(x, a, b), 30, 250), code, p, 'ตัดช่วงวินาที %.2f ถึง %.2f รอบจุดที่ดังที่สุด' % (a, b))
F = 'FC'; C = 'CC'; RT = 'BB_Retail Therapy Sample Pack/'; SC = 'Micro Pack - Small Can/'; BK = 'bb - Books, Paper, Writing (Jan 2021)/'; TB = 'bb - Toolbox Rummaging (Sept 2021)/'
# ---------- สินค้า ----------
shot('r_mwice_1', F, 'I/iced beverage in plastic cup 1.wav', fo=80)
shot('r_mwice_2', F, 'I/iced beverage in plastic cup 2.wav', fo=80)
shot('r_mwstraw_1', F, 'P/plastic straw 1.wav', fo=60)
shot('r_mwslurp_1', F, 'S/sipping through empty straw 3.wav', fo=100)
shot('r_mwpop_1', F, 'F/fudge pop 1.wav', maxd=1.3, fo=100)
shot('r_mwpop_2', F, 'F/fudge pop 5.wav', maxd=0.9, fo=100)
shot('r_mwpop_3', F, 'F/fudge pop 2.wav', maxd=0.8, fo=100)
shot('r_mwbar_1', F, 'G/granola bar wrapper 2.wav', fo=80)
shot('r_mwbar_2', F, 'G/granola bar wrapper 5.wav', fo=80)
shot('r_mwshake_1', F, 'B/bottle with liquid shaken 2.wav', maxd=1.5, fo=120)
shot('r_mwshake_2', F, 'B/bottle with liquid shaken 3.wav', maxd=1.6, fo=120)
shot('r_mwsauce_1', F, 'R/ranch dressing 1.wav', maxd=1.7, fo=120)
shot('r_mwsauce_2', F, 'R/ranch dressing 2.wav', maxd=1.6, fo=120)
shot('r_mwtray_1', F, 'T/tray open 1.wav', fo=60)
shot('r_mwtray_2', F, 'T/tray close 1.wav', fo=60)
shot('r_mwtong_1', F, 'S/spatulas hitting eachother 4.wav', maxd=1.2, fo=150)
shot('r_mwtong_2', F, 'S/spatulas hitting eachother 1.wav', maxd=1.2, fo=150)
shot('r_mwtoast_1', C, RT + 'Toaster 1.wav', maxd=0.9, fo=100)
shot('r_mwtoast_2', C, RT + 'Toaster 2.wav', maxd=1.0, fo=100)
shot('r_mwspray_1', F, 'S/spray bottle 1.wav', fo=60)
shot('r_mwspray_2', F, 'S/spray bottle 2.wav', fo=60)
shot('r_mwpage_1', C, BK + 'Page Turn 1.wav', maxd=2.0, fo=200)
shot('r_mwpage_2', C, BK + 'Page Turn 3.wav', maxd=2.0, fo=200)
shot('r_mwpage_3', C, BK + 'Page Turn 2.wav', maxd=2.0, fo=200)
shot('r_mwmeow_1', F, 'M/meow 2.wav', fo=40)
shot('r_mwmeow_2', F, 'M/meow 3.wav', fo=40)
shot('r_mwmeow_3', F, 'M/meow 1.wav', fo=40)
win('r_mwcate_1', F, 'C/cat eating.wav', w=3.0)
win('r_mwpurr_1', F, 'C/cat purring.wav', w=3.0)
# ---------- อาชีพ ----------
shot('r_mwpaper_1', C, RT + 'Shoofing Papers 1.wav', fo=100)
shot('r_mwpaper_2', C, RT + 'Flipping Pages 3.wav', maxd=1.4, fo=150)
shot('r_mwparcel_1', F, 'C/cardboard box handled 1.wav', maxd=1.5, fo=120)
shot('r_mwparcel_2', F, 'C/cardboard box handled 2.wav', maxd=0.9, fo=120)
shot('r_mwpen_1', C, BK + 'Pen Writing 3.wav', a0=0.19, maxd=2.0, fo=200)
shot('r_mwpen_2', C, BK + 'Pen Writing 2.wav', maxd=2.0, fo=200)
shot('r_mwflash_1', C, TB + 'Flashlight Clicky 1.wav', maxd=1.2, fo=80)
shot('r_mwflash_2', C, TB + 'Flashlight Clicky 2.wav', maxd=1.2, fo=80)
shot('r_mwmeter_1', F, 'P/plastic panel open 1.wav', fo=60)
shot('r_mwmeter_2', F, 'P/plastic panel close 1.wav', fo=60)
shot('r_mwlever_1', F, 'L/lever big 1.wav', fo=60)
shot('r_mwlever_2', F, 'L/lever big 2.wav', fo=60)
shot('r_mwleaf_1', F, 'L/land in leaves 1.wav', fo=80)
shot('r_mwleaf_2', F, 'L/land in leaves 2.wav', fo=80)
shot('r_mwsack_1', F, 'G/garbage rustle 3.wav', maxd=1.6, fo=150)
shot('r_mwsack_2', F, 'G/garbage pile hit 1.wav', maxd=0.9, fo=120)
shot('r_mwtapf_1', F, 'S/sink faucet running 2.wav', a0=1.0, b0=4.0, thr=0.0, fo=300)
shot('r_mwwater_1', F, 'L/liquid hit ground 1.wav', maxd=1.7, fo=150)
shot('r_mwwater_2', F, 'L/liquid hit ground 2.wav', maxd=2.4, fo=150)
shot('r_mwbinl_1', F, 'T/toilet lid closed 1.wav', fo=60)
shot('r_mwbinl_2', F, 'T/toilet lid closed 2.wav', fo=60)
shot('r_mwbinr_1', C, RT + 'Rolling Bin of Plastic 1.wav', maxd=2.0, fo=200)
shot('r_mwbinr_2', C, RT + 'Rolling Bin of Plastic 2.wav', maxd=2.0, fo=200)
shot('r_mwgarb_1', F, 'G/garbage pile hit 2.wav', maxd=0.9, fo=120)
shot('r_mwgarb_2', F, 'G/garbage pile hit 4.wav', maxd=1.5, fo=120)
shot('r_mwcrate_1', F, 'C/crate moved around 4.wav', maxd=2.0, fo=200)
shot('r_mwcrate_2', F, 'C/crate moved around 5.wav', maxd=2.0, fo=200)
shot('r_mwstock_1', F, 'P/plastic wrapped item set down on wood 1.wav', fo=60)
shot('r_mwstock_2', F, 'P/plastic wrapped item set down on wood 3.wav', fo=60)
shot('r_mwstock_3', F, 'P/plastic wrapped item set down on wood 5.wav', fo=60)
shot('r_mwwipe_1', F, 'F/foam friction 2.wav', fo=100)
shot('r_mwwipe_2', F, 'F/foam friction 3.wav', fo=100)
shot('r_mwjug_1', F, 'W/water cooler pick up 1.wav', maxd=1.4, fo=120)
shot('r_mwjug_2', F, 'W/water cooler slam 2.wav', maxd=1.6, fo=150)
shot('r_mwplast_1', F, 'P/plastic cascade 1.wav', fo=100)
shot('r_mwplast_2', F, 'P/plastic cascade 3.wav', fo=100)
shot('r_mwbotl_1', F, 'B/bottles dropped 1.wav', maxd=1.7, fo=150)
shot('r_mwbotl_2', F, 'B/bottles dropped 2.wav', maxd=2.0, fo=150)
shot('r_mwcans_1', C, SC + 'Small Crushed Can - Clatter 2.wav', maxd=1.35, fo=120)
shot('r_mwcans_2', C, SC + 'Small Can - Crush 1.wav', maxd=1.4, fo=120)
shot('r_mwpot_1', F, 'C/coffee pot mishandled 1.wav', maxd=1.1, fo=100)
shot('r_mwpot_2', F, 'C/coffee pot mishandled 3.wav', maxd=0.7, fo=100)
shot('r_mwcupf_1', F, 'F/filling up a cup at the sink 2.wav', maxd=2.0, fo=250)
for nm, o in (('entries218.json', E), ('credit218.json', CRED), ('src218.json', SRC), ('info218.json', INFO)):
    json.dump(o, open(os.path.join(OUT, nm), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if nm != 'entries218.json' else None)
sets = {}
for k in E: sets.setdefault(re.sub(r'^r_|_\d$', '', k), []).append(float(E[k]['d']))
json.dump({k: [len(v), round(sum(v), 2)] for k, v in sets.items()}, open(os.path.join(OUT, 'sets218.json'), 'w', encoding='utf8'), ensure_ascii=False)
print('รวม', len(E), 'ไฟล์', len(sets), 'ชุด', round(sum(len(base64.b64decode(E[k]['b'])) for k in E) / 1024), 'กิโลไบต์ ยาวรวม', round(sum(float(E[k]['d']) for k in E), 1), 'วินาที')
