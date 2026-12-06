#!/usr/bin/env python3
# รอบ 209: สร้างไฟล์เสียงใหม่ของชีวิตในเมือง (ร้านสะดวกซื้อ การกินดื่ม งาน การออกกำลังกาย) 40 ไฟล์
# ใช้: python3 build_audio209.py โฟลเดอร์คลังFilmCow โฟลเดอร์ออก ไฟล์used.json
#  คลังเสียง: github.com/mcdoolz/filmcow-recorded-sounds (FilmCow Royalty Free SFX ชุด Recorded ของ Jason Steele ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต)
# กฎเดิมของรอบ 206 ถึง 208: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความเร็วหรือระดับเสียง ตัดช่วงและปรับความดังเท่านั้น
#  ไฟล์ต้นฉบับทุกไฟล์ต้องไม่เคยใช้ในเกมมาก่อน (ตรวจกับ used.json ที่ได้จาก used209.py) ยอดเสียงหลังเข้ารหัสต่ำกว่า 0.95
import sys, os, json, base64, subprocess, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build207'))
from au import SR, dec, loud, env5
import numpy as np
FC, OUT, USEDF = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
CRFC = 'FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า'
USED = set()
for t in json.load(open(USEDF, encoding='utf8'))['text']:
    for m in re.finditer(r'filmcow ([a-z]/[^()]+?\.wav)', t.lower()):
        USED.add(m.group(1).strip())
def enc(y, path, br='56k'):
    raw = np.clip(y, -1, 1).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=raw, check=True)
def norm_to(y, target, br, path):
    g = 10 ** ((target - 20 * np.log10(max(loud(y), 1e-9))) / 20)
    pk = float(np.abs(y).max())
    if pk * g > 0.9: g = 0.9 / pk
    y = y * g
    for _ in range(5):
        enc(y, path, br); z = dec(path); lz = 20 * np.log10(max(loud(z), 1e-9)); pz = float(np.abs(z).max())
        d = target - lz
        if pz >= 0.94:
            y = y * (0.9 / pz); continue
        if abs(d) <= 0.4: break
        g2 = 10 ** (d / 20)
        if pz * g2 > 0.92: g2 = 0.92 / pz
        if abs(20 * np.log10(g2)) < 0.2: break
        y = y * g2
    return y
def fade(y, fi_ms=4, fo_ms=45):
    y = y.copy(); fi = min(len(y) // 2, int(fi_ms * SR / 1000)); fo = min(len(y) // 2, int(fo_ms * SR / 1000))
    if fi > 0: y[:fi] *= np.linspace(0, 1, fi)
    if fo > 0: y[-fo:] *= np.linspace(1, 0, fo)
    return y
def trimq(x, thr=0.03, pre_ms=8, post_ms=70):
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
E = {}; CRED = {}; USE = {}; SRC = {}
def load(src):
    if src.lower() in USED:
        raise SystemExit('หยุด: ไฟล์ต้นฉบับเคยใช้ในเกมแล้ว ' + src)
    x = dec(os.path.join(FC, src))
    if len(x) < SR // 20:
        raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + src)
    return x
def put(name, y, use, src, target, br='56k', loop=None, note=''):
    if name in E: raise SystemExit('หยุด: ชื่อซ้ำ ' + name)
    if src in SRC.values(): raise SystemExit('หยุด: ใช้ไฟล์ต้นฉบับซ้ำในรอบนี้ ' + src)
    p = os.path.join(OUT, name + '.mp3')
    norm_to(y, target, br, p)
    z = dec(p); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if pk >= 0.95: raise SystemExit('หยุด: ยอดเสียงเกิน 0.95 ' + name)
    e = {'b': base64.b64encode(open(p, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
    if loop: e['l'] = loop
    E[name] = e; CRED[name] = CRFC + ' ไฟล์ ' + src + (' ' + note if note else '') + ' รอบ 209'; USE[name] = use; SRC[name] = src
    print('%-14s %5.2fs loud %6.1f dB peak %5.2f  %s' % (name, d, 20 * np.log10(max(loud(z), 1e-9)), pk, src))
def one(name, src, use, target, fo=70, thr=0.03):
    put(name, fade(trimq(load(src), thr), 3, fo), use, src, target)
W = 'โลกปัจจุบัน: '
# ---------- 1) ร้านสะดวกซื้อ ----------
one('r_mwsdoor_1', 'S/sliding door large open 2.wav', W + 'ประตูกระจกอัตโนมัติของร้านสะดวกซื้อเลื่อนเปิด', -21.0, 120)
one('r_mwsdoor_2', 'S/sliding door large open 3.wav', W + 'ประตูกระจกอัตโนมัติของร้านสะดวกซื้อเลื่อนเปิด', -21.0, 120)
one('r_mwchime_1', 'D/ding 3.wav', W + 'กระดิ่งต้อนรับตอนมีคนเดินผ่านประตูร้านสะดวกซื้อ', -22.0, 200, 0.01)
for i, k in enumerate([1, 4, 5]):
    one('r_mwpickp_%d' % (i + 1), 'P/plastic wrapped item lifted off wood %d.wav' % k, W + 'หยิบของห่อพลาสติกจากชั้นวางสินค้า', -24.0)
for i, k in enumerate([1, 3, 5]):
    one('r_mwpickb_%d' % (i + 1), 'G/glass taken off shelf %d.wav' % k, W + 'หยิบขวดเครื่องดื่มจากชั้นในตู้แช่', -23.0)
one('r_mwput_1', 'P/plastic wrapped item set down on wood 2.wav', W + 'วางของบนเคาน์เตอร์คิดเงิน', -23.0)
one('r_mwput_2', 'J/juice bottle set down 1.wav', W + 'วางขวดเครื่องดื่มบนเคาน์เตอร์คิดเงิน', -23.0)
one('r_mwbeep_1', 'B/beep 1.wav', W + 'เครื่องอ่านบาร์โค้ดที่เคาน์เตอร์ร้านสะดวกซื้อ', -23.0, 30, 0.01)
one('r_mwbeep_2', 'B/beep 2.wav', W + 'เครื่องอ่านบาร์โค้ดที่เคาน์เตอร์ร้านสะดวกซื้อ', -23.0, 30, 0.01)
one('r_mwrcpt_1', 'P/paper handled 1.wav', W + 'รับใบเสร็จและธนบัตรที่เคาน์เตอร์ (เสียงกระดาษ)', -23.0)
one('r_mwbag_1', 'P/plastic wrapped item being handled 3.wav', W + 'ถุงพลาสติกใส่ของ (รับของจากพนักงาน รับถุงส่งของ)', -23.5)
one('r_mwbag_2', 'P/plastic wrapped item being handled 5.wav', W + 'ถุงพลาสติกใส่ของ (รับของจากพนักงาน รับถุงส่งของ)', -23.5)
one('r_mwmicro_1', 'O/oven ding 1.wav', W + 'เตาอุ่นอาหารของร้านดังกริ่งเมื่ออุ่นเสร็จ', -22.0, 200, 0.01)
one('r_mwpour_1', 'W/water pouring into glass 3.wav', W + 'เทน้ำร้อนใส่บะหมี่ถ้วยที่มุมน้ำร้อน', -22.5, 150)
ac = load('A/ambience - air conditioner.wav')
PAD = 0.1
def padded(y):
    p = int(PAD * SR); return np.concatenate([y[-p:], y, y[:p]])
put('r_mwac_1', padded(loopify(seg(ac, 20.0, 32.0), 10.0, 1.5)), W + 'ลูปเสียงเครื่องปรับอากาศในร้านสะดวกซื้อ (ได้ยินตอนอยู่ในร้าน)', 'A/ambience - air conditioner.wav', -30.0, '64k', [PAD, PAD + 10.0], 'ช่วง 20 ถึง 32 วินาที ทำลูป 10 วินาที')
# ---------- 2) กินและดื่ม ----------
one('r_mwdrink_1', 'D/drinking and swallowing 2.wav', W + 'ดื่มน้ำหรือเครื่องดื่มจากขวด', -22.5, 90)
one('r_mwdrink_2', 'D/drinking and swallowing 3.wav', W + 'ดื่มน้ำหรือเครื่องดื่มจากขวด', -22.5, 90)
one('r_mwgulp_1', 'G/gulp 1.wav', W + 'กลืนอาหารคำสุดท้าย', -23.0)
one('r_mwsip_1', 'S/sipping 1.wav', W + 'ดูดเครื่องดื่มจากกล่องหรือกระป๋อง', -23.0)
one('r_mwsip_2', 'S/sipping 4.wav', W + 'ดูดเครื่องดื่มจากกล่องหรือกระป๋อง', -23.0)
one('r_mwwrap_1', 'G/granola bar wrapper 1.wav', W + 'แกะห่อขนมปังหรือของกิน', -23.0, 70, 0.02)
one('r_mwwrap_2', 'G/granola bar wrapper 4.wav', W + 'แกะห่อขนมปังหรือของกิน', -23.0, 70, 0.02)
one('r_mwchips_1', 'B/bag of tortilla chips 1.wav', W + 'ล้วงถุงมันฝรั่งทอดกรอบ', -23.0)
one('r_mwchips_2', 'B/bag of tortilla chips 2.wav', W + 'ล้วงถุงมันฝรั่งทอดกรอบ', -23.0)
one('r_mwbox_1', 'P/plastic case opened.wav', W + 'เปิดฝากล่องข้าวหรือถ้วยอาหาร', -23.0)
# ---------- 3) งานส่งของและงานเก็บขยะ ----------
one('r_mwknock_1', 'D/door knock 1.wav', W + 'เคาะประตูรั้วบ้านลูกค้าตอนไปส่งของ', -21.0, 80)
one('r_mwknock_2', 'D/door knock 3.wav', W + 'เคาะประตูรั้วบ้านลูกค้าตอนไปส่งของ', -21.0, 80)
for i, k in enumerate([1, 4, 5]):
    one('r_mwrustle_%d' % (i + 1), 'G/garbage rustle %d.wav' % k, W + 'เก็บขยะใส่ถุงในสวนสาธารณะ', -23.0, 90)
one('r_mwlitter_1', 'P/paper crunchy 1.wav', W + 'ขยะกระดาษและถุงขยับตามลม บอกตำแหน่งขยะที่ต้องเก็บ', -24.0)
one('r_mwlitter_2', 'P/paper crunchy 3.wav', W + 'ขยะกระดาษและถุงขยับตามลม บอกตำแหน่งขยะที่ต้องเก็บ', -24.0)
# ---------- 4) ออกกำลังกาย นั่งพัก ----------
one('r_mwcloth_1', 'C/clothing movement 10.wav', W + 'เสื้อผ้าเสียดสีตอนขยับตัว ออกกำลังกาย หรือนั่งลง', -24.0, 120, 0.06)
one('r_mwcloth_2', 'C/clothes ruffle 1.wav', W + 'เสื้อผ้าเสียดสีตอนขยับตัว ออกกำลังกาย หรือนั่งลง', -24.0, 120, 0.05)
one('r_mwcloth_3', 'C/clothes ruffle 2.wav', W + 'เสื้อผ้าเสียดสีตอนขยับตัว ออกกำลังกาย หรือนั่งลง', -24.0, 120, 0.05)
one('r_mwgetup_1', 'B/body get up 3.wav', W + 'ลุกขึ้นยืนหลังออกกำลังกายหรือนั่งพัก', -24.0, 90)
for n in E:
    if SRC[n].lower() in USED: raise SystemExit('หยุด: ไฟล์เคยใช้ ' + SRC[n])
json.dump(E, open(os.path.join(OUT, 'entries209.json'), 'w'), ensure_ascii=False)
json.dump(CRED, open(os.path.join(OUT, 'credit209.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(USE, open(os.path.join(OUT, 'use209.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(SRC, open(os.path.join(OUT, 'src209.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
tot = sum(len(base64.b64decode(E[n]['b'])) for n in E)
print('ไฟล์ใหม่', len(E), 'ไฟล์ รวม', tot, 'ไบต์')
