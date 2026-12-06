#!/usr/bin/env python3
# รอบ 205: สร้างไฟล์เสียงร้าน (โรงน้ำชา กิจการ และงานในเมือง) จากไฟล์บันทึกจริงที่รู้ที่มา
#  FC = คลัง FilmCow Royalty Free SFX ชุด Recorded (github.com/mcdoolz/filmcow-recorded-sounds)
#  LV = คลัง CC0 (github.com/lavenderdotpet/CC0-Public-Domain-Sounds) ชุดของ rubberduck และ Kenney
# ใช้: python3 build_audio205.py โฟลเดอร์FC โฟลเดอร์LV โฟลเดอร์ออก
# ไม่สังเคราะห์ ไม่ผสมเสียงอื่น ตัดเฉพาะความเงียบหน้าและหาง เสียงยาวต่อเนื่อง (รินน้ำ ขูดไม้ ลากลัง) ตัดเป็นช่วงแล้วหรี่ท้าย ปรับความดังให้เท่ากันในแต่ละชุด
import sys, os, json, base64, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from au import *
FC, LV, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
BASE = {'FC': FC, 'LV': LV}
CRN = {'FC': 'FilmCow Royalty Free SFX ชุด Recorded (Jason Steele)', 'LV': 'คลัง CC0'}
BY = {'30-cc0-sfx-loops': 'rubberduck (opengameart.org) ชุด 30 CC0 SFX Loops ใบอนุญาต CC0', '100-CC0-SFX': 'rubberduck (opengameart.org) ชุด 100 CC0 SFX ใบอนุญาต CC0', '80-CC0-RPG-SFX': 'rubberduck (opengameart.org) ชุด 80 CC0 RPG SFX ใบอนุญาต CC0'}

def enc(y, path, br='56k'):
    raw = (np.clip(y, -1, 1)).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=raw, check=True)

def encnorm(y, path, target, br='56k'):
    """ปรับความดัง (ค่าสูงสุดของช่วง 50 มิลลิวินาที) แล้วเข้ารหัส วัดซ้ำหลังเข้ารหัส ยอดคลื่นไม่เกิน 0.95"""
    g = 10 ** ((target - 20 * np.log10(max(loud(y), 1e-9))) / 20)
    pk = float(np.abs(y).max())
    if pk * g > 0.95: g = 0.95 / pk
    y = y * g; gt = g
    for _ in range(3):
        enc(y, path, br); z = dec(path); lz = 20 * np.log10(max(loud(z), 1e-9)); pz = float(np.abs(z).max())
        d = target - lz
        if abs(d) <= 0.4: break
        g2 = 10 ** (d / 20)
        if pz * g2 > 0.95: g2 = 0.95 / pz
        if abs(20 * np.log10(g2)) < 0.2: break
        y = y * g2; gt *= g2
    return y, gt

def fade(y, fi_ms=4, fo_ms=45):
    y = y.copy(); fi = min(len(y) // 2, int(fi_ms * SR / 1000)); fo = min(len(y) // 2, int(fo_ms * SR / 1000))
    if fi > 0: y[:fi] *= np.linspace(0, 1, fi)
    if fo > 0: y[-fo:] *= np.linspace(1, 0, fo)
    return y

def burst(x, W):
    """หาช่วงยาว W วินาทีที่เริ่มตรงจุดเริ่มของเสียงก้อนที่ดังที่สุด (ใช้กับไฟล์ยาวที่มีหลายจังหวะ)"""
    e = env5(x); w = int(W * 200); n = len(e)
    if n <= w: return 0.0
    c = np.cumsum(np.concatenate([[0], e ** 2])); en = c[w:] - c[:-w]; mx = e.max()
    best, bi = -1, 0
    for i in range(0, n - w):
        quiet = i == 0 or e[max(0, i - 6):i].mean() < mx * 0.12   # ก่อนหน้าต้องเงียบพอ จะได้ไม่ตัดกลางเสียง
        if quiet and e[i:i + 4].max() > mx * 0.15 and en[i] > best: best, bi = en[i], i
    if best < 0: bi = int(np.argmax(en))
    return max(0, bi * 5 - 10) / 1000

# ชื่อชุด: (ฐาน, รูปแบบชื่อไฟล์, เลขไฟล์, ตัวเลือก)  cap = ยาวไม่เกิน (วินาที) fo = หรี่ท้าย (มิลลิวินาที) seg = ตัดช่วงอัตโนมัติยาว W db = ความดังเป้า
SETS = [
 ('kettle', 'LV', '100-CC0-SFX/pot_%02d.ogg', [1, 2], dict(db=-21, th='กาน้ำโลหะวางบนเตาและยกลงจากเตา')),
 ('rinse', 'FC', 'L/liquid pouring %d.wav', [1, 7], dict(db=-23, cap=1.7, fo=200, th='รินน้ำร้อนลวกกาและถ้วย')),
 ('pour', 'FC', None, ['W/water pouring into glass 2.wav', 'L/liquid pouring 6.wav'], dict(db=-23, cap=2.3, fo=220, th='รินน้ำร้อนลงกา และเทน้ำใส่โอ่ง')),
 ('fill', 'FC', 'L/liquid pouring %d.wav', [2, 3], dict(db=-23, cap=2.0, fo=200, th='รินชาใส่ถ้วย')),
 ('lid', 'FC', 'T/teapot handled %d.wav', [7, 8, 11, 32], dict(db=-21, th='ปิดฝากาชาดินเผา')),
 ('pot', 'FC', 'T/teapot on table %d.wav', [11, 12, 14], dict(db=-21, th='วางกาชาที่ชงเสร็จลงบนถาด')),
 ('serve', 'FC', 'T/teapot on table %d.wav', [8, 9, 15, 17], dict(db=-21, cap=0.7, fo=120, th='วางถ้วยชาลงบนโต๊ะลูกค้า')),
 ('tap', 'FC', 'T/teapot on table %d.wav', [3, 6, 7], dict(db=-21, th='ลูกค้าเคาะถ้วยกับโต๊ะเร่ง')),
 ('plate', 'LV', '100-CC0-SFX/dishes_%02d.ogg', [1, 2, 3, 4], dict(db=-22, th='จัดของว่างใส่จานกระเบื้อง')),
 ('drop', 'FC', 'O/object dropped in water %d.wav', [1, 2, 4, 5], dict(db=-21, th='หย่อนของแต่งรสลงในชา')),
 ('bell', 'LV', '100-CC0-SFX/bell_%02d.ogg', [1], dict(db=-20, th='กระดิ่งหน้าร้าน มีลูกค้าเข้ามา')),
 ('sit', 'FC', 'S/sit down on squeaky couch %d.wav', [4, 5, 7, 8], dict(db=-22, th='ลูกค้านั่งลงที่โต๊ะ')),
 ('tip', 'LV', '80-CC0-RPG-SFX/item_coins_%02d.ogg', [2, 3], dict(db=-21, th='ลูกค้าวางเหรียญทิป')),
 ('clap', 'FC', 'W/wood hitting tree %d.wav', [9, 2], dict(db=-19, cap=0.32, fo=90, th='นักเล่านิทานตบไม้ปลุกสติลงบนโต๊ะ')),
 ('wood', 'FC', 'W/wood hitting tree %d.wav', [4, 8, 11], dict(db=-21, cap=0.32, fo=90, th='ท่อนไม้กระทบกัน เติมฟืนและช่างไม้ต่อโต๊ะ')),
 ('dump', 'FC', 'P/pouring water down sink %d.wav', [1, 4], dict(db=-23, cap=2.3, fo=220, th='เทชาที่เสียทิ้ง')),
 ('open', 'FC', 'S/sliding door large open %d.wav', [2, 3], dict(db=-22, th='เลื่อนบานไม้เปิดแผง')),
 ('close', 'FC', 'S/sliding door large close %d.wav', [2, 3], dict(db=-22, th='เลื่อนบานไม้ปิดแผง')),
 ('bath', 'FC', None, ['B/bath getting into.wav'], dict(db=-22, cap=3.0, fo=250, th='ก้าวลงอ่างอาบน้ำสมุนไพร')),
 ('bathw', 'FC', None, ['B/bath sounds.wav'], dict(db=-23, cap=3.0, fo=300, th='น้ำในอ่างอาบน้ำกระเพื่อม')),
 ('crate', 'FC', 'C/crate moved around %d.wav', [3, 1], dict(db=-21, seg=1.4, fo=160, th='ยกและวางลังไม้')),
 ('clay', 'FC', 'S/squishy and wet %d.wav', [1, 2], dict(db=-22, cap=1.6, fo=180, th='ขุดและนวดดินเหนียวเปียก')),
 ('weave', 'FC', 'W/wood scrape %d.wav', [3, 5], dict(db=-22, seg=1.6, fo=180, th='เหลาตอกไผ่สานตะกร้า')),
 ('scrape', 'FC', 'S/scraping across floor %d.wav', [3], dict(db=-23, seg=1.2, fo=160, th='ลูกค้าดันม้านั่งลุกออกไป')),
]
entries = {}; credit = {}; use = {}; rep = []

def put(name, y, srcf, base, o, extra=None):
    p = os.path.join(OUT, name + '.mp3'); y, g = encnorm(y, p, o.get('db', -21)); z = dec(p); b = open(p, 'rb').read()
    ent = {'b': base64.b64encode(b).decode(), 'd': round(len(z) / SR, 3)}
    if extra: ent.update(extra)
    entries[name] = ent
    top = srcf.split('/')[0]
    credit[name] = (CRN['FC'] + ' ' + srcf if base == 'FC' else (BY.get(top, 'คลัง CC0') + ' ' + srcf)) + ' รอบ 205'
    use[name] = o['th']
    m = metrics(trim(z, pre_ms=0, cap=99)); rep.append((name, srcf, round(len(z) / SR, 3), len(b), round(20 * np.log10(g), 1), m))

for key, base, pat, nums, o in SETS:
    for i, n in enumerate(nums):
        srcf = (pat % n) if pat else n
        x = dec(os.path.join(BASE[base], srcf)); assert len(x) > SR * 0.03, srcf
        if o.get('seg'):
            t0 = burst(x, o['seg']); y = x[int(t0 * SR):int((t0 + o['seg']) * SR)]; y = fade(y, 6, o.get('fo', 160))
        else:
            y = trim(x, cap=o.get('cap', 2.6), fo_ms=o.get('fo', 45))
        put('r_s5%s_%d' % (key, i + 1), y, srcf, base, o)

# น้ำเดือด: ลูปไร้รอยต่อ เนื้อเสียง = ท้ายลูป P วินาที + ลูปทั้งรอบ + ต้นลูป P วินาที จุดวนอยู่ข้างใน (ตัวถอดรหัส MP3 เลื่อนเสียงเล็กน้อยก็ยังวนสนิท)
srcf = '30-cc0-sfx-loops/water_boiling.ogg'; x = dec(os.path.join(LV, srcf)); X = int(0.12 * SR); L = len(x)
body = x[:L - X].copy(); r = np.linspace(0, 1, X); body[:X] = x[L - X:L] * (1 - r) + x[:X] * r   # ไขว้ท้ายเข้าหัว 0.12 วินาที
P = int(0.3 * SR); y = np.concatenate([body[-P:], body, body[:P]])
o = dict(db=-24, th='น้ำเดือดในกาบนเตาถ่าน (วนต่อเนื่องจนยกกาลง)')
put('r_s5boil_1', y, srcf, 'LV', o, {'l': [round(P / SR, 4), round((P + len(body)) / SR, 4)]})

json.dump(entries, open(os.path.join(OUT, 'entries.json'), 'w')); json.dump(credit, open(os.path.join(OUT, 'credit.json'), 'w'), ensure_ascii=False); json.dump(use, open(os.path.join(OUT, 'use.json'), 'w'), ensure_ascii=False)
tot = 0
for r in rep:
    tot += r[3]; m = r[5]
    print('%-16s %-44s %.3fs %6dB g%+5.1f | act=%4d tpk=%4d loud=%5.1f pk=%.2f cen=%5d b=%d' % (r[0], r[1][:44], r[2], r[3], r[4], m['L'], m['tpk'], m['loud'], m['pk'], m['cen'], m['b']))
print('files', len(rep), 'bytes', tot, 'base64', sum(len(v['b']) for v in entries.values()), 'seconds', round(sum(v['d'] for v in entries.values()), 1))
