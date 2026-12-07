#!/usr/bin/env python3
# รอบ 211 (คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่า): สร้างไฟล์เสียงชุดคอนโด 38 ไฟล์จากการบันทึกจริง
# ใช้: nice -n 10 python3 -I build_audio211.py โฟลเดอร์ต้นทาง โฟลเดอร์ออก index.html-ของเกมฐาน
#  โฟลเดอร์ต้นทาง: FC = github.com/mcdoolz/filmcow-recorded-sounds  CC = github.com/lavenderdotpet/CC0-Public-Domain-Sounds (ดึงด้วย git ที่คอมมิตที่จดไว้)
# กฎเดียวกับรอบ 209 และ 210: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว
#  ทำได้แค่ ตัดช่วง เฟด เฟดไขว้ภายในไฟล์เดียวกันเพื่อทำลูป และปรับความดังด้วยตัวคูณเดียวทั้งไฟล์
#  ไฟล์ต้นทางต้องไม่เคยใช้ในเกม (ตรวจกับ used209.json src209.json src210.json และข้อความทั้งหมดใน index.html ของเกมฐาน) ใช้ไฟล์ต้นทางละครั้ง
#  ฟังก์ชันตัด ปรับยอด และทำลูป ใช้ของรอบ 210 (build210/build_audio210.py) ตัวเดียวกัน ไม่เขียนใหม่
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
        'คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ใบอนุญาต CC0 สาธารณสมบัติ'),
}
USEDT = [t.lower() for t in json.load(open(os.path.join(T, 'build209', 'out', 'used209.json'), encoding='utf8'))['text']]
SRCV = [str(v).lower() for f in ('build209/out/src209.json', 'build210/out/src210.json') for v in json.load(open(os.path.join(T, f), encoding='utf8')).values()]
BASET = open(BASEF, encoding='utf8').read().lower()
def was_used(code, p):
    pl = p.lower(); b = os.path.basename(pl)
    key = (code == 'FC') and b or pl  # ชื่อไฟล์ของ FilmCow ไม่ซ้ำกันทั้งคลัง / คลัง CC0 ตรวจทั้งที่อยู่ (ชื่อ door_open ซ้ำกับคลังอื่นได้)
    if any(key in t for t in USEDT): return 'used209.json'
    if any(key in v for v in SRCV): return 'src209/210'
    if key in BASET: return 'index.html ของเกมฐาน'
    return ''
E = {}; CRED = {}; SRC = {}; INFO = {}
def load(code, p):
    u = was_used(code, p)
    if u: raise SystemExit('หยุด: ไฟล์ต้นทางเคยใช้ในเกมแล้ว (' + u + ') ' + p)
    x = dec(os.path.join(SRCD, code, p)).astype(np.float64)
    if len(x) < SR // 20: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + p)
    return x
def put(name, y, code, p, note, loop_n=0):
    if not re.fullmatch(r'r_mw[a-z]+_[1-9]', name) or name in E: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    key = REPO[code][0] + ':' + p
    if key in SRC.values(): raise SystemExit('หยุด: ใช้ไฟล์ต้นทางซ้ำในรอบนี้ ' + key)
    out = os.path.join(OUT, name + '.mp3'); g = None
    for tg in (0.88, 0.87, 0.875, 0.865, 0.885, 0.86):
        try: g = norm_peak(y, out, tgt=tg); break
        except SystemExit: pass
    if g is None: raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + name)
    z = dec(out); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if pk >= 0.95 or not (0.2 <= d <= 20.0): raise SystemExit('หยุด: ยอดหรือความยาวผิด ' + name)
    e = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
    if loop_n: e['l'] = [PAD, round(PAD + loop_n / SR, 5)]
    cr = REPO[code][2] + ' คอมมิต ' + REPO[code][1][:12] + ' ไฟล์ ' + p + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 211'
    if re.search(r'undefined|NaN|null|"|บัตร', cr): raise SystemExit('หยุด: ข้อความต้องห้าม ' + name)
    E[name] = e; CRED[name] = cr; SRC[name] = key
    INFO[name] = {'d': d, 'pk': round(pk, 3), 'kb': round(os.path.getsize(out) / 1024, 1), 'gain_db': round(float(20 * np.log10(g)), 1)}
    if loop_n: INFO[name]['l'] = e['l']; INFO[name].update(loop_check(out, loop_n))
    print(name, INFO[name])
def shot(name, code, p, a0=0.0, b0=None, thr=0.03, fo=40, post=70, maxd=None):
    x = load(code, p); b0 = b0 if b0 is not None else len(x) / SR; x = seg(x, a0, b0)
    a, b = trim_rng(x, thr=thr, post_ms=post)
    if maxd and b - a > maxd: b = a + maxd
    y = fade(seg(x, a, b), 3, fo)
    if len(y) < int(0.24 * SR): y = np.concatenate([y, np.zeros(int(0.24 * SR) - len(y))])  # เติมความเงียบท้ายไฟล์ให้ยาวถึงเกณฑ์ 0.2 วินาที
    put(name, y, code, p, 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a0 + a, a0 + b))
def win(name, code, p, w=2.5):
    # ช่วงยาว w วินาทีรอบจุดที่ดังที่สุดของไฟล์ (เสียงน้ำตอนว่ายแต่ละจังหวะ)
    x = load(code, p); c = loud_peak_t(x, 0.5); a = max(0.0, c - w * 0.4); b = min(len(x) / SR, a + w)
    put(name, fade(seg(x, a, b), 30, 250), code, p, 'ตัดช่วงวินาที %.2f ถึง %.2f รอบจุดที่ดังที่สุด' % (a, b))
def loop(name, code, p, a, lo, hi, cf=0.6):
    x = load(code, p); y, n, rho = loop_xf(x, a, lo, hi, cf)
    put(name, padded(y), code, p, 'ลูปจากวินาที %.2f ยาว %.3f วินาที เฟดไขว้ %.2f วินาทีภายในไฟล์เดียวกัน' % (a, n / SR, cf), loop_n=n)
F = 'FC'; C = 'CC'; BB = 'bb - Fans and Drones (Jul 2021)/'
shot('r_mwfscan_1', F, 'B/beep 3.wav', post=220)
shot('r_mwlatch_1', F, 'S/security system latch 1.wav')
shot('r_mwlatch_2', F, 'S/security system latch 2.wav')
shot('r_mwkey_1', F, 'B/button pressed 1.wav', post=220)
shot('r_mwkey_2', F, 'B/button pressed 10.wav', post=220)
shot('r_mwkey_3', F, 'B/button pressed 11.wav', post=220)
shot('r_mwdopn_1', C, '100-CC0-SFX/door_open.ogg')
shot('r_mwdcls_1', C, '100-CC0-SFX/door_close_01.ogg')
shot('r_mwdcls_2', C, '100-CC0-SFX/door_close_02.ogg')
shot('r_mwlfto_1', F, 'E/elevator door open 1.wav')
shot('r_mwlftc_1', F, 'E/elevator door close 1.wav')
shot('r_mwding_1', F, 'O/oven ding 2.wav', fo=120, post=400)
loop('r_mwvent_1', F, 'V/ventilation hum.wav', 0.5, 6.0, 9.0)
shot('r_mwmbox_1', F, 'M/metal latch 1.wav')
loop('r_mwshwr_1', F, 'S/shower.wav', 2.0, 7.0, 10.0)
shot('r_mwtap_1', F, 'S/sink faucet running 1.wav', maxd=6.5, fo=600)
shot('r_mwflush_1', F, 'T/toilet flushing lid up 1.wav', 0.0, 13.0, fo=500)
shot('r_mwfill_1', F, 'F/filling up a cup at the sink 1.wav', fo=200)
shot('r_mwclick_1', F, 'C/clicky button 1.wav', post=220)
shot('r_mwlton_1', F, 'L/light switch on.wav', post=220)
shot('r_mwltof_1', F, 'L/light switch off.wav', post=220)
shot('r_mwbed_1', F, 'S/sit down on squeaky couch 1.wav')
shot('r_mwbed_2', F, 'F/foam friction 1.wav')
shot('r_mwrise_1', F, 'B/body get up 1.wav')
shot('r_mwsofa_1', F, 'S/sitting on couch 1.wav')
shot('r_mwtvon_1', F, 'T/tube tv turn on 1.wav')
shot('r_mwtvof_1', F, 'T/tube tv turn off 1.wav')
shot('r_mwbalo_1', F, 'S/sliding door large open 1.wav')
shot('r_mwbalc_1', F, 'S/sliding door large close 1.wav')
loop('r_mwpool_1', F, 'A/ambience - pool and pump.wav', 0.5, 6.0, 8.5)
for i, n in enumerate((2, 5, 6, 8)): win('r_mwswim_%d' % (i + 1), F, 'W/water sounds %d.wav' % n)
loop('r_mwfrdg_1', C, BB + 'Refridgerator.wav', 5.0, 6.0, 9.0)
shot('r_mwmwo_1', C, '100-CC0-SFX/microwave_door_open.ogg')
shot('r_mwmwc_1', C, '100-CC0-SFX/microwave_door_close.ogg')
loop('r_mwmwh_1', C, BB + 'Microwave.wav', 5.0, 6.0, 9.0)
for nm, o in (('entries211.json', E), ('credit211.json', CRED), ('src211.json', SRC), ('info211.json', INFO)):
    json.dump(o, open(os.path.join(OUT, nm), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if nm != 'entries211.json' else None)
print('รวม', len(E), 'ไฟล์', round(sum(len(base64.b64decode(E[k]['b'])) for k in E) / 1024), 'กิโลไบต์')
