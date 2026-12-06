#!/usr/bin/env python3
# รอบ 207: สร้างไฟล์เสียงใหม่และไฟล์ที่ตัดใหม่ของโลกปัจจุบัน
# ใช้: python3 build_audio207.py โฟลเดอร์คลังเสียง โฟลเดอร์ออก
#  คลังเสียงต้องมี: moodist (github.com/remvze/moodist โฟลเดอร์ public/sounds)
#                  cdogs (github.com/cxong/cdogs-sdl โฟลเดอร์ sounds/footsteps)
#                  CC0-Public-Domain-Sounds (github.com/lavenderdotpet/CC0-Public-Domain-Sounds)
#                  minetest_hard (github.com/luanti-org/minetest_game ไฟล์ mods/default/sounds/default_hard_footstep.1 ถึง 3 .ogg)
# กฎเดิมของรอบ 206: ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความเร็วหรือระดับเสียง ตัดช่วงและปรับความดังเท่านั้น
# ผู้บงการสั่ง 6 ธ.ค. 2569: เสียงกรวดมีเสียงตุ้มท้าย ให้เหลือก้าวเดียว / เสียงเท้าแต่ละพื้นต้องต่างกัน / เสียงรถต้องวิ่งบนถนน / บรรยากาศดังขึ้นมาก
import sys, os, json, base64, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from au import SR, dec, loud, env5
import numpy as np
LIB, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
MD = os.path.join(LIB, 'moodist', 'public', 'sounds')
CD = os.path.join(LIB, 'cdogs', 'sounds', 'footsteps')
LV = os.path.join(LIB, 'CC0-Public-Domain-Sounds')
MT = os.path.join(LIB, 'minetest_hard')
CR = {
 'MD': 'Moodist (github.com/remvze/moodist) ใบอนุญาต Pixabay Content License หรือ CC0',
 'TILE': 'swuing (freesound.org/people/swuing/sounds/38873 footstep-concrete) กับ ceberation (freesound.org/people/ceberation/sounds/235524 Squeaky footstep) รวมและตัดเป็นก้าวโดย congusbongus สำหรับเกม C-Dogs SDL ใบอนุญาต CC-BY 3.0',
 'ERD': 'Erdie (freesound.org/people/Erdie/sounds/41579 steps-on-stone01 เสียงเดินบนพื้นหิน) ตัดเป็นก้าวสำหรับเกม Minetest Game ใบอนุญาต CC-BY 3.0',
 'ALI': 'Ali_6868 (freesound.org/people/Ali_6868 ชุด Gravel Footsteps หมายเลข 21608) ตัดเป็นก้าวเดี่ยวโดย congusbongus สำหรับเกม C-Dogs SDL ใบอนุญาต CC0',
}
def enc(y, path, br='56k'):
    raw = np.clip(y, -1, 1).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=raw, check=True)
def norm_to(y, target, br='56k', path=None):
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
    e = env5(x); mx = e.max()
    if mx <= 0: return x
    on = int(np.argmax(e > mx * thr)); last = len(e) - 1 - int(np.argmax(e[::-1] > mx * thr))
    a = max(0, on * 5 - pre_ms); b = min(len(x) / SR * 1000, (last + 1) * 5 + post_ms)
    return x[int(a * SR / 1000):int(b * SR / 1000)].copy()
def seg(x, a, b):
    return x[int(a * SR):int(b * SR)].copy()
def loopify(x, L, cf):
    n = int(L * SR); c = int(cf * SR)
    y = x[:n].copy(); t = x[n:n + c]
    w = np.linspace(0, np.pi / 2, c)
    y[:c] = y[:c] * np.sin(w) + t * np.cos(w)
    return y
E, CRED, USE, SRC = {}, {}, {}, {}
def put(name, y, cred, use, src, target, br='56k', loop=None):
    p = os.path.join(OUT, name + '.mp3')
    y = norm_to(y, target, br, p)
    z = dec(p); d = round(len(z) / SR, 3)
    e = {'b': base64.b64encode(open(p, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
    if loop: e['l'] = loop
    E[name] = e; CRED[name] = cred + ' ไฟล์ ' + src + ' รอบ 207'; USE[name] = use; SRC[name] = src
    print('%-14s %5.2fs loud %6.1f dB peak %5.2f  %s' % (name, d, 20 * np.log10(max(loud(z), 1e-9)), float(np.abs(z).max()), src))

# ---------- 1) เสียงเท้าบนกรวด: ก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์ (แทนไฟล์รอบ 206 ที่ตัดจากการเดินต่อเนื่อง มีเสียงตุ้มของก้าวถัดไปติดท้าย) ----------
for i, k in enumerate([0, 2, 3, 4, 5, 6, 7, 8]):
    x = dec(os.path.join(CD, 'gravel', '%d.ogg' % k))
    put('r_mwgravel_%d' % (i + 1), fade(trimq(x), 2, 30), CR['ALI'], 'โลกปัจจุบัน: เสียงเท้าบนกรวดในที่ดินว่าง ก้าวเดี่ยว', 'cdogs-sdl sounds/footsteps/gravel/%d.ogg' % k, -22.5)
# ---------- 1.1) เสียงเท้าบนลานปูกระเบื้อง (รองเท้าบนกระเบื้อง มีเสียงพื้นรองเท้าเอี๊ยด) 8 ก้าว ----------
for i in range(0, 8):
    x = dec(os.path.join(CD, 'tile', '%d.ogg' % i))
    put('r_mwtile_%d' % (i + 1), fade(trimq(x), 2, 25), CR['TILE'], 'โลกปัจจุบัน: เสียงเท้าบนลานปูกระเบื้อง', 'cdogs-sdl sounds/footsteps/tile/%d.ogg' % i, -22.5)
# ---------- 1.2) เสียงเท้าบนทางเท้าปูแผ่นหิน (เสียงเดินบนพื้นหินจริง) 3 ก้าว ----------
for i in (1, 2, 3):
    x = dec(os.path.join(MT, 'default_hard_footstep.%d.ogg' % i))
    put('r_mwstone_%d' % i, fade(trimq(x), 2, 40), CR['ERD'], 'โลกปัจจุบัน: เสียงเท้าบนทางเท้าปูแผ่นหิน', 'minetest_game mods/default/sounds/default_hard_footstep.%d.ogg' % i, -22.5)
# ---------- 2) รถยนต์แล่นผ่าน 7 คัน ตัดใหม่ให้ยอดเสียงของรถคันนั้นอยู่ที่วินาทีที่ 3 พอดี (ตัวจัดตารางรถให้จุดที่ใกล้ผู้ฟังที่สุดตรงวินาทีนี้) ----------
rd = dec(os.path.join(MD, 'urban', 'road.mp3'))
for i, pk in enumerate([3.88, 11.88, 25.62, 32.62, 44.38, 52.12, 82.38]):
    a, b = pk - 3.0, pk + 3.0
    put('r_mwcar_%d' % (i + 1), fade(seg(rd, a, b), 500, 900), CR['MD'], 'โลกปัจจุบัน: รถยนต์แล่นผ่านบนช่องจราจร', 'moodist public/sounds/urban/road.mp3 ช่วง %.2f ถึง %.2f วินาที' % (a, b), -22.0)
# ---------- 3) ลูปเสียงจราจรต่อเนื่องจากถนนเลียบเมือง 16 วินาที (ช่วงที่เสียงสม่ำเสมอที่สุดของไฟล์) ----------
hw = dec(os.path.join(MD, 'urban', 'highway.mp3'))
PAD = 0.1
def padded(y):
    p = int(PAD * SR)
    return np.concatenate([y[-p:], y, y[:p]])
lp = loopify(seg(hw, 69.0, 86.0), 16.0, 1.0)
put('r_mwroad_1', padded(lp), CR['MD'], 'โลกปัจจุบัน: เสียงจราจรต่อเนื่องจากถนนเลียบเมือง ดังตามระยะห่างจากถนน', 'moodist public/sounds/urban/highway.mp3 ช่วง 69 ถึง 86 วินาที ทำลูป 16 วินาที', -24.0, loop=[0.1, 16.1])
json.dump(E, open(os.path.join(OUT, 'entries207.json'), 'w'), ensure_ascii=False)
json.dump(CRED, open(os.path.join(OUT, 'credit207.json'), 'w'), ensure_ascii=False, indent=0)
json.dump(USE, open(os.path.join(OUT, 'use207.json'), 'w'), ensure_ascii=False, indent=0)
json.dump(SRC, open(os.path.join(OUT, 'src207.json'), 'w'), ensure_ascii=False, indent=0)
print('ไฟล์', len(E))
