#!/usr/bin/env python3
# รอบ 213 (รถมอเตอร์ไซค์ไรเดอร์ 3 คัน): เครื่องยนต์ 2 จังหวะ บิ๊กไบค์ และแตรเล็ก 7 ไฟล์จากการบันทึกจริงบน Freesound ใบอนุญาต CC0 (ผ่านคลัง GitHub ที่ตัดไว้แล้ว)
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
 'YT': ('github.com/Serious-Sam97/yutopia', 'ee85c274bd018dbc8d14e91a8f58684d86e44dfa', 'คลัง github.com/Serious-Sam97/yutopia (ตัดจากเสียงบันทึกจริงบน Freesound ใบอนุญาต CC0)'),
 'SP': ('github.com/OrehRuoy/StimpadCode', '5527ad31c433f555d0a7b3fd48c1ad5fd641d39d', 'คลัง github.com/OrehRuoy/StimpadCode (เสียงบันทึกจริงบน Freesound ใบอนุญาต CC0)'),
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
    cr = REPO[code][2] + ' คอมมิต ' + REPO[code][1][:12] + ' ไฟล์ ' + p + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 213'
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
Y = 'YT'
# รถสองจังหวะ (แก้ 14:27 ผู้บงการบอกเสียงเหมือนรถวิ่งผ่าน: ชุดเดิมตัดจากสโนว์โมบิลที่วิ่งผ่าน เปลี่ยนเป็นเครื่องที่ติดอยู่กับที่): เดินเบาและวิ่ง Freesound 726286 Skidoo Skandik engine โดย SoundsLikeYukon / รอบสูง 554894 Snomobile Brapp 1 โดย IMikey18 (เร่งอยู่กับที่) / สตาร์ท 560871 Snowmobiles 3.wav โดย craig5595 (สตาร์ทแล้วเครื่องติด)
shot('r_mwtwost_1', Y, 'apps/client/public/sfx/cars/start-two-a1.mp3', maxd=3.6, fo=300)
loop('r_mwtwoid_1', Y, 'apps/client/public/sfx/cars/engines/two-a-off-ex-3.mp3', 0.0, 0.75, 0.95, 0.15)
loop('r_mwtwomv_1', Y, 'apps/client/public/sfx/cars/engines/two-a-on-ex-3.mp3', 0.0, 0.38, 0.48, 0.08)
loop('r_mwtworv_1', Y, 'apps/client/public/sfx/cars/engines/two-c-on-ex-4.mp3', 0.0, 0.38, 0.48, 0.08)
# บิ๊กไบค์: ต้นฉบับ Freesound 166101 Harley idle revs (ฮาร์เลย์เดวิดสันเดินเบาและเร่ง)
loop('r_mwbigid_1', 'SP', 'assets/audio/motorcycle_idle.ogg', 0.3, 6.0, 9.0, 0.6)
# แตรเล็ก: ต้นฉบับ Freesound 94868 small horn.wav โดย tm1000
shot('r_mwbkhorn_1', Y, 'apps/client/public/sfx/cars/horn-small-a1.mp3', maxd=0.8, fo=60)
shot('r_mwbkhorn_2', Y, 'apps/client/public/sfx/cars/horn-small-a2.mp3', maxd=0.8, fo=60)
for nm, o in (('entries213.json', E), ('credit213.json', CRED), ('src213.json', SRC), ('info213.json', INFO)):
    json.dump(o, open(os.path.join(OUT, nm), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if nm != 'entries213.json' else None)
print('รวม', len(E), 'ไฟล์', round(sum(len(base64.b64decode(E[k]['b'])) for k in E) / 1024), 'กิโลไบต์')
