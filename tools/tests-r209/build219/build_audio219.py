#!/usr/bin/env python3
# รอบ 219 (โทรศัพท์มือถือ เรียกวินมอเตอร์ไซค์ แอปไรเดอร์): สร้างไฟล์เสียง 14 ไฟล์ 8 ชุด
#  เสียงของโทรศัพท์ (ปลดล็อก ล็อก แตะแป้น แจ้งเตือน เสียงเรียกเข้า) เป็นไฟล์เสียงระบบของโทรศัพท์แอนดรอยด์จริง (เสียงที่เครื่องจริงเล่น) จากโครงการ Android Open Source Project ใบอนุญาต Apache 2.0
#  เสียงสายรัดคางหมวกกันน็อก (สายผ้า) กระเป๋าสตางค์หนัง และเหรียญ เป็นเสียงบันทึกจริงของ Kenney RPG Audio ใบอนุญาต CC0
# ใช้: nice -n 10 python3 -I build_audio219.py โฟลเดอร์ต้นทาง โฟลเดอร์ออก index.html-ของเกมฐาน
#  โฟลเดอร์ต้นทาง: FC CC AO (ดึงด้วย git ที่คอมมิตที่จดไว้ใน REPO รายละเอียดใน tools/soundlib/SOURCES.md)
# กฎเดียวกับรอบ 209 ถึง 218: ไม่สังเคราะห์เอง ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว ทำได้แค่ตัดช่วง เฟด และปรับความดังด้วยตัวคูณเดียวทั้งไฟล์
#  ไฟล์ต้นทางต้องไม่เคยใช้ในเกม ใช้ไฟล์ต้นทางละครั้ง ฟังก์ชันตัดและปรับยอดใช้ของรอบ 210 ตัวเดียวกัน ไม่เขียนใหม่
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
        'คลัง github.com/lavenderdotpet/CC0-Public-Domain-Sounds ชุด Kenney RPG Audio (kenney.nl) เสียงบันทึกจริง ใบอนุญาต CC0 สาธารณสมบัติ'),
 'AO': ('github.com/aosp-mirror/platform_frameworks_base', '1cdfff555f4a21f71ccc978290e2e212e2f8b168',
        'เสียงระบบของโทรศัพท์แอนดรอยด์จริง จากโครงการ Android Open Source Project (Copyright The Android Open Source Project) ใบอนุญาต Apache License 2.0 ผ่านคลัง github.com/aosp-mirror/platform_frameworks_base'),
}
BASET = open(BASEF, encoding='utf8').read().lower()
def was_used(code, p):
    pl = p.lower(); b = os.path.basename(pl)
    key = (code == 'FC') and b or pl  # ชื่อไฟล์ของ FilmCow ไม่ซ้ำกันทั้งคลัง / คลังอื่นตรวจทั้งที่อยู่
    return 'index.html ของเกมฐาน' if key in BASET else ''
E = {}; CRED = {}; SRC = {}; INFO = {}
def load(code, p):
    u = was_used(code, p)
    if u: raise SystemExit('หยุด: ไฟล์ต้นทางเคยใช้ในเกมแล้ว (' + u + ') ' + p)
    x = dec(os.path.join(SRCD, code, p)).astype(np.float64)
    if len(x) < SR // 25: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + p)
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
    cr = REPO[code][2] + ' คอมมิต ' + REPO[code][1][:12] + ' ไฟล์ ' + p + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 219'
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
F = 'FC'; C = 'CC'; A = 'AO'; EF = 'data/sounds/effects/ogg/'; NT = 'data/sounds/notifications/ogg/'; RG = 'data/sounds/ringtones/ogg/'; KR = 'kenney_rpgaudio/Audio/'
# ---------- โทรศัพท์ (เสียงระบบของเครื่องจริง) ----------
shot('r_mwphun_1', A, EF + 'Unlock.ogg', fo=20)
shot('r_mwphlk_1', A, EF + 'Lock.ogg', fo=20)
shot('r_mwphtap_1', A, EF + 'KeypressStandard.ogg', fo=10)
shot('r_mwphtap_2', A, EF + 'KeypressReturn.ogg', fo=10)
shot('r_mwphnote_1', A, NT + 'Adara.ogg', fo=60, post=150)
shot('r_mwphnote_2', A, NT + 'Tethys.ogg', fo=60, post=150)
shot('r_mwphring_1', A, RG + 'Andromeda.ogg', thr=0.01, fo=120, post=200)
shot('r_mwphring_2', A, RG + 'Rigel.ogg', thr=0.01, fo=120, post=200)
shot('r_mwphring_3', A, RG + 'Centaurus.ogg', thr=0.01, fo=120, post=200)
# ---------- นั่งวินมอเตอร์ไซค์ ----------
shot('r_mwstrap_1', C, KR + 'clothBelt.ogg', fo=60)
shot('r_mwstrap_2', C, KR + 'clothBelt2.ogg', fo=60)
shot('r_mwwallet_1', C, KR + 'handleSmallLeather.ogg', fo=40)
shot('r_mwwallet_2', C, KR + 'handleSmallLeather2.ogg', fo=40)
shot('r_mwcoin_1', C, KR + 'handleCoins2.ogg', fo=40)
for nm, o in (('entries219.json', E), ('credit219.json', CRED), ('src219.json', SRC), ('info219.json', INFO)):
    json.dump(o, open(os.path.join(OUT, nm), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if nm != 'entries219.json' else None)
sets = {}
for k in E: sets.setdefault(re.sub(r'^r_|_\d$', '', k), []).append(float(E[k]['d']))
json.dump({k: [len(v), round(sum(v), 2)] for k, v in sets.items()}, open(os.path.join(OUT, 'sets219.json'), 'w', encoding='utf8'), ensure_ascii=False)
print('รวม', len(E), 'ไฟล์', len(sets), 'ชุด', round(sum(len(base64.b64decode(E[k]['b'])) for k in E) / 1024), 'กิโลไบต์ ยาวรวม', round(sum(float(E[k]['d']) for k in E), 1), 'วินาที')
