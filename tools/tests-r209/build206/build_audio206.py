#!/usr/bin/env python3
# รอบ 206 โลกปัจจุบัน เฟส 1: สร้างไฟล์เสียงใหม่ทั้งหมดของย่านที่อยู่อาศัยหมู่บ้านรื่นรมย์ จากไฟล์บันทึกจริงที่รู้ที่มา (ไม่เคยใช้ในเกมมาก่อน)
# ใช้: python3 build_audio206.py โฟลเดอร์คลังเสียง โฟลเดอร์ออก
#  คลังเสียงต้องมี: filmcow-recorded-sounds (github.com/mcdoolz/filmcow-recorded-sounds)
#                  moodist (github.com/remvze/moodist)
#                  CC0-Public-Domain-Sounds (github.com/lavenderdotpet/CC0-Public-Domain-Sounds)
#                  cdogs (github.com/cxong/cdogs-sdl โฟลเดอร์ sounds/footsteps)
# ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความเร็วหรือระดับเสียง ตัดเฉพาะความเงียบหน้าและหาง ปรับความดัง หรี่ท้าย และทำลูปไร้รอยต่อ (ไขว้ท้ายเข้าหัวในไฟล์เดียวกัน)
import sys, os, json, base64, subprocess, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from au import SR, dec, loud, env5
import numpy as np
LIB, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
FC = os.path.join(LIB, 'filmcow-recorded-sounds')
MD = os.path.join(LIB, 'moodist', 'public', 'sounds')
LV = os.path.join(LIB, 'CC0-Public-Domain-Sounds')
CD = os.path.join(LIB, 'cdogs', 'sounds', 'footsteps')

CR = {
 'FC': 'FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า',
 'MD': 'Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0',
 'KEN': 'Kenney (www.kenney.nl) ชุด Impact Sounds 1.0 ใบอนุญาต CC0',
 'RD': 'rubberduck (opengameart.org) ชุด 50 CC0 Sci-Fi SFX ใบอนุญาต CC0',
 'SWC': 'swuing (freesound.org/people/swuing/sounds/38873 footstep-concrete) ตัดเป็นก้าวโดย congusbongus สำหรับเกม C-Dogs SDL ใบอนุญาต CC-BY 3.0',
 'SWG': 'swuing (freesound.org/people/swuing/sounds/38874 footstep-grass) ตัดเป็นก้าวโดย congusbongus สำหรับเกม C-Dogs SDL ใบอนุญาต CC-BY 3.0',
}

def enc(y, path, br='56k'):
    raw = np.clip(y, -1, 1).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=raw, check=True)

def norm_to(y, target, br='56k', path=None):
    """ปรับความดัง (ค่าสูงสุดของช่วง 50 มิลลิวินาที เดซิเบล) แล้วเข้ารหัส วัดซ้ำหลังเข้ารหัส ยอดคลื่นไม่เกิน 0.95"""
    g = 10 ** ((target - 20 * np.log10(max(loud(y), 1e-9))) / 20)
    pk = float(np.abs(y).max())
    if pk * g > 0.95: g = 0.95 / pk
    y = y * g
    for _ in range(4):
        enc(y, path, br); z = dec(path); lz = 20 * np.log10(max(loud(z), 1e-9)); pz = float(np.abs(z).max())
        d = target - lz
        if abs(d) <= 0.4: break
        g2 = 10 ** (d / 20)
        if pz * g2 > 0.95: g2 = 0.95 / pz
        if abs(20 * np.log10(g2)) < 0.2: break
        y = y * g2
    return y

def fade(y, fi_ms=4, fo_ms=45):
    y = y.copy(); fi = min(len(y) // 2, int(fi_ms * SR / 1000)); fo = min(len(y) // 2, int(fo_ms * SR / 1000))
    if fi > 0: y[:fi] *= np.linspace(0, 1, fi)
    if fo > 0: y[-fo:] *= np.linspace(1, 0, fo)
    return y

def trimq(x, thr=0.03, pre_ms=6, post_ms=60):
    """ตัดความเงียบหน้าและหาง (ใต้ thr ของยอด) เก็บหางเสียงธรรมชาติไว้"""
    e = env5(x); mx = e.max()
    if mx <= 0: return x
    on = int(np.argmax(e > mx * thr)); last = len(e) - 1 - int(np.argmax(e[::-1] > mx * thr))
    a = max(0, on * 5 - pre_ms); b = min(len(x) / SR * 1000, (last + 1) * 5 + post_ms)
    return x[int(a * SR / 1000):int(b * SR / 1000)].copy()

def seg(x, a, b):
    return x[int(a * SR):int(b * SR)].copy()

def loopify(x, L, cf):
    """ทำลูปไร้รอยต่อยาว L วินาทีจากไฟล์เดียว: ไขว้ส่วนเกินท้ายเข้าหัวแบบรักษาพลังงาน"""
    n = int(L * SR); c = int(cf * SR)
    y = x[:n].copy(); t = x[n:n + c]
    w = np.linspace(0, np.pi / 2, c)
    y[:c] = y[:c] * np.sin(w) + t * np.cos(w)
    return y

E = {}      # ชื่อในเกม -> {'b','d', ('l')} ฝังในชุดเสียงหลัก
CRED = {}   # ชื่อในเกม -> ที่มา
USE = {}    # ชื่อในเกม -> หน้าที่
SRC = {}    # ชื่อในเกม -> ไฟล์ต้นฉบับ (ใช้ตรวจว่าไม่เคยใช้ในเกม)

def put(name, y, cred, use, src, target, br='56k', loop=None):
    p = os.path.join(OUT, name + '.mp3')
    y = norm_to(y, target, br, p)
    z = dec(p)
    d = round(len(z) / SR, 3)
    b = open(p, 'rb').read()
    e = {'b': base64.b64encode(b).decode('ascii'), 'd': '%.3f' % d}
    if loop: e['l'] = loop
    E[name] = e; CRED[name] = cred + ' ไฟล์ ' + src + ' รอบ 206'; USE[name] = use; SRC[name] = src
    print('%-14s %5.2fs loud %6.1f dB peak %5.2f  %s' % (name, d, 20 * np.log10(max(loud(z), 1e-9)), float(np.abs(z).max()), src))

# ---------- 1) เสียงเท้าบนพื้นคอนกรีต (ถนนคอนกรีตในหมู่บ้าน ทางเท้า ลานคอนกรีต) 8 ก้าวจากไฟล์บันทึกเดียวกัน ----------
for i in range(1, 9):
    x = dec(os.path.join(CD, 'boots', '%d.ogg' % i))
    put('r_mwconc_%d' % i, fade(trimq(x), 2, 25), CR['SWC'], 'โลกปัจจุบัน: เสียงเท้าบนพื้นคอนกรีต ถนนในหมู่บ้าน ทางเท้า และลาน', 'cdogs-sdl sounds/footsteps/boots/%d.ogg' % i, -22.5)
# ---------- 2) เสียงเท้าบนสนามหญ้า ----------
for i in range(0, 8):
    x = dec(os.path.join(CD, 'grass', '%d.ogg' % i))
    put('r_mwgrass_%d' % (i + 1), fade(trimq(x), 2, 40), CR['SWG'], 'โลกปัจจุบัน: เสียงเท้าบนสนามหญ้าในสวนสาธารณะ', 'cdogs-sdl sounds/footsteps/grass/%d.ogg' % i, -22.5)
# ---------- 3) เสียงเท้าบนกรวด (ที่ดินว่างโรยกรวด) ตัดก้าวเต็มจากไฟล์เดินบนกรวดไฟล์เดียว ----------
g = dec(os.path.join(MD, 'nature', 'walk-on-gravel.mp3'))
for i, t in enumerate([4.72, 5.88, 11.98, 17.74, 21.02, 23.46, 25.36, 27.74]):
    y = seg(g, t - 0.03, t + 0.46)
    put('r_mwgravel_%d' % (i + 1), fade(y, 3, 120), CR['MD'], 'โลกปัจจุบัน: เสียงเท้าบนกรวดในที่ดินว่าง', 'moodist public/sounds/nature/walk-on-gravel.mp3 ช่วง %.2f วินาที' % t, -22.5)
# ---------- 4) ชนกำแพงและรั้วเหล็กในหมู่บ้าน (เสียงชนผนังประจำย่าน สองชั้น) ----------
put('r_mwwall_1', fade(trimq(dec(os.path.join(LV, 'kenney_impactsounds', 'Audio', 'impactWood_heavy_001.ogg'))), 2, 60), CR['KEN'], 'โลกปัจจุบัน: ชนกำแพงในย่านที่อยู่อาศัย (ชั้นแรง)', 'kenney_impactsounds/Audio/impactWood_heavy_001.ogg', -20.0)
put('r_mwfence_1', fade(trimq(dec(os.path.join(LV, 'kenney_impactsounds', 'Audio', 'impactTin_medium_002.ogg'))), 2, 60), CR['KEN'], 'โลกปัจจุบัน: รั้วเหล็กสั่นตอนชน (ชั้นเบา)', 'kenney_impactsounds/Audio/impactTin_medium_002.ogg', -22.0)
# ---------- 5) ประตูมิติ ----------
put('r_mwgate_1', fade(trimq(dec(os.path.join(LV, '50-cc0-sci-fi-sfx', 'teleport_02.ogg'))), 4, 200), CR['RD'], 'ประตูมิติ: ก้าวเข้าประตูมิติ ข้ามไปอีกโลก', '50-cc0-sci-fi-sfx/teleport_02.ogg', -20.0)
put('r_mwgate_2', fade(trimq(dec(os.path.join(LV, '50-cc0-sci-fi-sfx', 'teleport_01.ogg'))), 4, 120), CR['RD'], 'ประตูมิติ: ร่างปรากฏออกจากประตูมิติ', '50-cc0-sci-fi-sfx/teleport_01.ogg', -21.0)
# ---------- 6) เสียงชีวิตในย่าน (เกิดสุ่มรอบตัว ไกลใกล้ ซ้ายขวา) ----------
rd = dec(os.path.join(MD, 'urban', 'road.mp3'))
for i, (a, b) in enumerate([(1.0, 7.0), (10.0, 14.5), (22.5, 28.5)]):
    put('r_mwcar_%d' % (i + 1), fade(seg(rd, a, b), 400, 900), CR['MD'], 'โลกปัจจุบัน: รถยนต์แล่นผ่านบนถนนใหญ่', 'moodist public/sounds/urban/road.mp3 ช่วง %.1f ถึง %.1f วินาที' % (a, b), -22.0)
mo = dec(os.path.join(FC, 'A', 'ambience - motorcycle speeding off.wav'))
put('r_mwmoto_1', fade(seg(mo, 6.5, 18.0), 300, 2500), CR['FC'], 'โลกปัจจุบัน: มอเตอร์ไซค์เร่งเครื่องออกตัว', 'A/ambience - motorcycle speeding off.wav ช่วง 6.5 ถึง 18.0 วินาที', -22.0)
for i, k in enumerate([1, 3, 5]):
    put('r_mwcdoor_%d' % (i + 1), fade(trimq(dec(os.path.join(FC, 'C', 'car sedan door shut %d.wav' % k))), 2, 80), CR['FC'], 'โลกปัจจุบัน: เพื่อนบ้านปิดประตูรถ', 'C/car sedan door shut %d.wav' % k, -22.0)
for i in (1, 2):
    put('r_mwlock_%d' % i, fade(trimq(dec(os.path.join(FC, 'C', 'car mazda locked %d.wav' % i))), 2, 80), CR['FC'], 'โลกปัจจุบัน: เพื่อนบ้านกดล็อกรถ เสียงสัญญาณกันขโมย', 'C/car mazda locked %d.wav' % i, -23.0)
for i in (1, 2):
    put('r_mwscro_%d' % i, fade(trimq(dec(os.path.join(FC, 'S', 'screen door open %d.wav' % i))), 2, 80), CR['FC'], 'โลกปัจจุบัน: เพื่อนบ้านเปิดประตูมุ้งลวด', 'S/screen door open %d.wav' % i, -23.0)
    put('r_mwscrc_%d' % i, fade(trimq(dec(os.path.join(FC, 'S', 'screen door close %d.wav' % i))), 2, 80), CR['FC'], 'โลกปัจจุบัน: เพื่อนบ้านปิดประตูมุ้งลวด', 'S/screen door close %d.wav' % i, -23.0)
# ---------- 7) บรรยากาศชานเมือง: ลูปสำรองฝังในชุดเสียงหลัก (10 วินาที) และลูปประจำเขตในชุด sfx206a.bin (24 วินาที) ไฟล์บันทึกเดียวกันคนละช่วง ----------
wd = dec(os.path.join(FC, 'A', 'ambience - woods near suburbs.wav'))
PAD = 0.1
def padded(y):
    p = int(PAD * SR)
    return np.concatenate([y[-p:], y, y[:p]])
fb = loopify(seg(wd, 50.0, 62.0), 10.0, 1.5)
put('r_mwamb_1', padded(fb), CR['FC'], 'โลกปัจจุบัน: ลูปสำรองบรรยากาศชานเมือง (ใช้เมื่อลูปประจำเขตยังโหลดไม่เสร็จ)', 'A/ambience - woods near suburbs.wav ช่วง 50 ถึง 62 วินาที', -26.0, '64k', [PAD, PAD + 10.0])
bed = loopify(seg(wd, 10.0, 36.0), 24.0, 2.0)
bp = os.path.join(OUT, 'r_q9bmw1_1.mp3')
bz = norm_to(padded(bed), -24.3, '64k', bp)
bdata = open(bp, 'rb').read()
zz = dec(bp)
BED = {'name': 'r_q9bmw1_1', 'loop': 24.0, 'pad': PAD, 'len': len(bdata), 'dur': round(len(zz) / SR, 3), 'cred': CR['FC'] + ' ไฟล์ A/ambience - woods near suburbs.wav ช่วง 10 ถึง 36 วินาที ทำลูป 24 วินาที รอบ 206', 'use': 'โลกปัจจุบัน: บรรยากาศย่านที่อยู่อาศัยหมู่บ้านรื่นรมย์ ชานเมืองยามกลางวัน (ลูปประจำเขต)'}
print('bed', BED['name'], BED['dur'], 's', len(bdata), 'bytes loud', round(20 * np.log10(max(loud(zz), 1e-9)), 1))
open(os.path.join(OUT, 'sfx206a.bin'), 'wb').write(bdata)
def fnv(u8):
    h = 0x811c9dc5
    for i in range(0, len(u8), 7):
        h ^= u8[i]; h = (h * 16777619) & 0xffffffff
    return '%08x' % h
BED['h'] = fnv(bdata); BED['n'] = len(bdata)
json.dump(E, open(os.path.join(OUT, 'entries206.json'), 'w'), ensure_ascii=False)
json.dump(CRED, open(os.path.join(OUT, 'credit206.json'), 'w'), ensure_ascii=False, indent=0)
json.dump(USE, open(os.path.join(OUT, 'use206.json'), 'w'), ensure_ascii=False, indent=0)
json.dump(SRC, open(os.path.join(OUT, 'src206.json'), 'w'), ensure_ascii=False, indent=0)
json.dump(BED, open(os.path.join(OUT, 'bed206.json'), 'w'), ensure_ascii=False, indent=0)
print('ไฟล์ฝังในชุดเสียงหลัก', len(E), 'ไฟล์  sfx206a.bin', len(bdata), 'ไบต์ h', BED['h'])
