# รอบ 222 หน้าฟังเลือกชุดที่ 8: เสียงที่ลงเว็บไปแล้วในส่วนที่ 1 ถึง 7 แต่ชื่อไฟล์ต้นฉบับผิดประเภท (12 ธ.ค. 2569 16:49 ผู้บงการสั่งให้ตรวจและแยกมา)
# ใช้: python3 -I audition222j.py ไฟล์zipชุดเสียง หน้าฟังเลือกชุดที่6.html(ใช้หัวหน้าและสคริปต์) โฟลเดอร์ไฟล์ต้นฉบับที่แตกออกมา โฟลเดอร์ออก
#  ตัวเลือก 0 คือเสียงก่อนรอบ 222 ที่ตรงประเภท ดึงจากคลังเสียงของตัวเกมทุกไบต์ (ถอดเกราะใช้เสียงถอดหมวกที่ใช้อยู่ ซึ่งตรงประเภทของเกราะ) ตัวเลือกใหม่ตรวจชื่อไฟล์แล้วว่าตรงประเภท
#  ไม่ใช้ไฟล์ที่เกมใช้อยู่แล้ว (ชื่อในข้อมูลที่มา KNBY ของตัวเกม) และไม่ใช้ไฟล์ซ้ำกันทุกไบต์
import sys, os, re, json, base64, hashlib, html, zipfile, subprocess
sys.path.insert(0, '/home/claude/wongtragoon/tools/tests-r209/build207')
from au import SR, dec, env5
import numpy as np
T = '/home/claude/wongtragoon/tools/tests-r209'
src210 = open(T + '/build210/build_audio210.py', encoding='utf8').read()
exec(src210[src210.index('def enc('):src210.index('E = {}; CRED')])
ZIPF, B6, XD, OUT = sys.argv[1:5]
os.makedirs(XD, exist_ok=True); os.makedirs(OUT, exist_ok=True)
b6 = open(B6, encoding='utf8').read()
game = open('/home/claude/wongtragoon/index.html', encoding='utf8').read()
USED = set(re.findall(r'Life In Nature ที่ผู้บงการส่งมา ไฟล์ ([A-Za-z0-9_\-]+) ', game))
if len(USED) < 50: raise SystemExit('หยุด: อ่านรายชื่อไฟล์ที่เกมใช้อยู่ไม่ได้ (%d)' % len(USED))
# ไฟล์ที่ผู้บงการเลือกในชุดที่ 6 และ 7 (ส่วนที่ 8 ยังไม่ลงเว็บตอนทำหน้านี้)
TAKEN = {'questfinished', 'eat_apple', 'drink2', 'boiling4', 'fishcast', 'fishsplash3', 'turn', 'chime', 'safezoneenter', 'windandbirds', 'drawpaper', 'rocksstep1', 'ledgeland', 'gasp_m', 'gasp_f'}
def jtag(t):
    i = game.find('<script type="application/json" id="%s">' % t); j = game.find('</script>', i)
    return json.loads(game[i + len('<script type="application/json" id="%s">' % t):j])
M189 = jtag('sfx189'); EXT = jtag('sfxext'); PK = jtag('sfxpack'); BD = '/home/claude/wongtragoon'
def bytes_of(n):
    if n in PK: return base64.b64decode(PK[n]['b'])
    for man in (M189, EXT):
        for e in man['e']:
            if e[0] == n:
                with open(os.path.join(BD, man['packs'][e[1]]['f']), 'rb') as fh: fh.seek(e[2]); return fh.read(e[3])
    a = M189['al'].get(n); return bytes_of(a) if a else None
def opt0(n):
    b = bytes_of(n)
    if not b or b[:3] != b'ID3' and b[:2] not in (b'\xff\xfb', b'\xff\xf3', b'\xff\xfa'): raise SystemExit('หยุด: ไม่พบเสียงเดิม ' + n)
    return n, base64.b64encode(b).decode()
SEC0 = [
 ('sc', 'เรียนรู้วิชาจากคัมภีร์ (เดิมสุ่ม 8 เสียง ตัวเลือกใหม่เป็นเสียงหนังสือ อ่านบันทึก และกระดาษ)', 1, ['getbook', 'noteread', 'getnote', 'drawnote', 'getpaper', 'drawpaper']),
 ('cu', 'ปีนขึ้นเขา (ปุ่ม Page Up ชุดเสียงไม่มีไฟล์ชื่อปีนเขาเลย ตัวเลือกใหม่เป็นเสียงก้าวขึ้นขอบผา บันไดหิน และก้าวบนหิน)', 1, ['ledgestep1', 'rockystairs', 'rocksstep1', 'rocks2step1', 'rocks3step1', 'stonestep1', 'largerockstep1']),
 ('cd', 'ปีนลงเขา (ปุ่ม Page Down ตัวเลือกใหม่เป็นเสียงเท้าลงแตะขอบผาหรือหิน และเสียงเท้าครูดหินตอนไถลลง)', 1, ['ledgeland', 'rocks1land', 'stoneland', 'largerockland', 'rocksscuff', 'rocks2scuff', 'stonescuff']),
 ('hl', 'ใช้วิชารักษาตัวเอง (เดิมสุ่ม 3 เสียง ตัวเลือกใหม่เป็นเสียงรักษาและเสียงพลังวิชา)', 1, ['extrahealth', 'boneheal_start', 'health_orb_shot', 'health_orb_loop', 'energy_force_spell_loop_01', 'energy_force_spell_loop_02', 'energy_force_spell_loop_03', 'energy_force_spell_loop_04']),
 ('rv', '', 0, []),
]
SEC = [
 ('uw', 'ถอดอาวุธ เก็บกระบี่ (แยกออกจากถอดเกราะและเสื้อผ้า เดิมสองอย่างใช้เสียงถอดหมวกร่วมกัน ตัวเลือก 0 คือเสียงเก็บกระบี่เข้าฝักก่อนรอบนี้ ตัวเลือก 1 เป็นเสียงหยิบกระบี่)', 'r_sheathe_10', ['getsword']),
 ('ug', 'ถอดเกราะ เสื้อผ้า และเครื่องประดับ (ตัวเลือก 0 คือเสียงถอดหมวกที่ใช้อยู่ตอนนี้ ตัวเลือกใหม่เป็นเสียงถอดเสื้อ เสื้อกั๊ก ถุงมือ เข็มขัด รองเท้า และหมวกผ้า)', 'r_lnuq_1', ['removejacket', 'removeshirt', 'removevest', 'removegloves', 'removebelt', 'removeboots', 'removehat']),
 ('wh', 'สวมเกราะเหล็ก หยก เกล็ด หรือศิลา (ตอนนี้เป็นเสียงสวมสร้อยเหรียญ ผิดประเภท ตัวเลือก 0 คือเสียงสวมเกราะโซ่ก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงสวมเสื้อเกราะและสวมหมวกเกราะ)', 'r_eq_mail_10', ['wearvest', 'wearhelmet']),
 ('po', 'กินโอสถ (ตอนนี้เป็นเสียงดื่มเครื่องดื่มกระป๋อง ผิดประเภท เสียงก่อนรอบนี้เป็นเปิดจุกขวดแล้วดื่ม ผิดประเภทเหมือนกันจึงไม่มีตัวเลือก 0 ตัวเลือกใหม่เป็นเสียงยาเม็ด)', None, ['sleeping_pill', 'getsleeping_pill', 'drawsleeping_pill']),
 ('bf', 'ทะลวงขั้นล้มเหลว (ตอนนี้เป็นเสียงจุดนำทางล้มเหลว ผิดประเภท ชุดเสียงนี้ไม่มีเสียงที่ตรงประเภท ตัวเลือก 0 คือเสียงปราณแตกซ่านก่อนรอบนี้)', 'r_fizzle_1', []),
 ('pf', 'เปิดหมวดและรายละเอียดในบันทึกการอัพเดท (ตอนนี้เป็นเสียงกดแป้นพิมพ์ ผิดประเภท ตัวเลือก 0 คือเสียงพลิกหน้าหนังสือก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงกระดาษและบันทึก)', 'r_pageturn_14', ['getpaper', 'getnote', 'drawnote', 'noteread']),
 ('bk', 'ปิดคู่มือและบันทึกการอัพเดท (ตอนนี้เป็นเสียงปิดกล่องไม้ ผิดประเภท ตัวเลือก 0 คือเสียงปิดหนังสือก่อนรอบนี้ ตัวเลือก 1 เป็นเสียงหยิบหนังสือ)', 'BookClose', ['getbook']),
 ('ss', 'ติดตั้งวิชาลงปุ่มตัวเลข (ตอนนี้เป็นเสียงแขวนตะขอ ผิดประเภท ตัวเลือก 0 คือเสียงสลักโลหะก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงเลือกและยืนยัน)', 'MetalLatch', ['select', 'menuselect', 'invselect', 'confirmation']),
 ('tg', 'เปิดปิดตัวเลือก และปุ่มตามสถานการณ์ (ตอนนี้เป็นเสียงอุปกรณ์ ผิดประเภท ตัวเลือก 0 คือเสียงคลิกก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงสวิตช์เปิดปิด)', 'MetalClick', ['toggleon', 'toggleoff', 'bufferswitch']),
 ('dp', 'ทิ้งของ (ตอนนี้เป็นเสียงลากของ ผิดประเภท ตัวเลือก 0 คือเสียงของตกพื้นก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงวางห่อของลง)', 'r_drop_11', ['delivery_drop', 'delivery_drop_int']),
 ('cm', 'ส่งข้อความแชทแผนที่ (ตอนนี้เป็นเสียงแจ้งเตือนข้อความเข้า ผิดประเภทเพราะเราเป็นคนส่ง ตัวเลือก 0 คือเสียงส่งก่อนรอบนี้ ตัวเลือก 1 เป็นเสียงประกาศข้อความ)', 'r_chs_m_1', ['gnpub']),
 ('cp', 'ส่งข้อความส่วนตัว (ตอนนี้เป็นเสียงแจ้งเตือน ผิดประเภทเพราะเราเป็นคนส่ง ตัวเลือก 0 คือเสียงส่งก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงส่งวิทยุและกดปุ่มส่ง)', 'r_chs_p_1', ['radiosend', 'keyreturn']),
 ('c5', 'นับถอยหลัง 5 ถึง 1 วินาทีก่อนรีเซ็ตเกม (ตอนนี้เป็นเสียงเครื่องในโรงพยาบาล ผิดประเภท ตัวเลือก 0 คือเสียงเคาะก่อนรอบนี้ ตัวเลือกใหม่เป็นเสียงนาฬิกาเดิน)', 'r_tap_1', ['clock', 'clock1', 'clock2', 'clock3', 'clock4']),
]
Z = zipfile.ZipFile(ZIPF); IDX = {i.filename.split('/')[-1]: i.filename for i in Z.infolist() if not i.is_dir()}
def src(n):
    for ext in ('.ogg', '.wav', '.mp3'):
        if n + ext in IDX:
            p = os.path.join(XD, n + ext)
            if not os.path.exists(p): open(p, 'wb').write(Z.read(IDX[n + ext]))
            return p
    raise SystemExit('หยุด: ไม่พบ ' + n)
seen = {}; out = []
for key, title, o0, L in SEC:
    items = []
    if o0:
        n0, b0 = opt0(o0); items.append((0, b0, n0))
    i = 1
    for n in L:
        if n in USED or n in TAKEN: raise SystemExit('หยุด: %s เกมใช้อยู่แล้ว' % n)
        p = src(n); h = hashlib.md5(open(p, 'rb').read()).hexdigest()
        if h in seen: raise SystemExit('หยุด: %s ซ้ำทุกไบต์กับ %s' % (n, seen[h]))
        seen[h] = n
        x = dec(p).astype(np.float64)
        a, b = trim_rng(x, thr=0.02, pre_ms=4, post_ms=120)
        y = fade(seg(x, a, b), 2, 40)
        if len(y) > SR * 4.5: y = fade(y[:int(SR * 4.5)], 0, 400)
        fp = os.path.join(OUT, key + '_' + str(i) + '.mp3')
        try: norm_peak(y, fp)
        except SystemExit:
            try: norm_peak(y, fp, 0.84, 0.91, 0.875)
            except SystemExit: enc(y * (0.88 / max(float(np.abs(y).max()), 1e-9)), fp)
        items.append((i, base64.b64encode(open(fp, 'rb').read()).decode(), n)); i += 1
    out.append((key, title, items))
json.dump({k: [[it[0], it[2]] for it in items] for k, t, items in out}, open(os.path.join(OUT, 'map.json'), 'w'), ensure_ascii=False)
hd = b6[:b6.index('<body>')]
hd = re.sub(r'<title>[^<]*</title>', '<title>เลือกเสียงชุดที่ 8 เสียงที่ลงเว็บแล้วแต่ผิดประเภท</title>', hd)
hd = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="หน้าฟังและเลือกเสียงของเกม ชุดที่แยกเสียงที่ลงเว็บไปแล้วแต่ผิดประเภทมาให้เลือกใหม่ เช่น ถอดอาวุธ ถอดเกราะ สวมเกราะ กินโอสถ ทะลวงล้มเหลว หน้าหนังสือ ติดตั้งวิชา ทิ้งของ ส่งข้อความ นับถอยหลัง แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดแล้วได้ยินเสียงและหน้าจำตัวที่เลือกไว้ มีสรุปที่เลือกท้ายหน้า ใช้กับตัวอ่านหน้าจอได้">', hd)
if hd.count('<title>เลือกเสียงชุดที่ 8') != 1: raise SystemExit('หยุด: หัวหน้า')
H = [hd, '<body><h1>เลือกเสียงชุดที่ 8 เสียงที่ลงเว็บแล้วแต่ผิดประเภท</h1>',
 '<p>มี 13 หัวข้อ เป็นเสียงที่ลงเว็บไปแล้วในรอบนี้ แต่ชื่อไฟล์เสียงไม่ตรงกับเหตุการณ์ ตัวเลือกในหน้านี้ผมตรวจชื่อไฟล์ทุกตัวแล้วว่าตรงประเภท ตัวเลือก 0 ของหัวข้อส่วนใหญ่คือเสียงก่อนรอบนี้ที่ตรงประเภท ชื่อหัวข้อบอกไว้ทุกหัวข้อ แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดเลือกตัวไหน เสียงนั้นดังทันที และหน้านี้จำไว้ว่าหัวข้อนั้นเลือกตัวนั้น ตัวที่เลือกไว้ล่าสุดคือคำตอบของหัวข้อนั้น</p>',
 '<p>ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ทั้งหมด ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกครบแล้วบอกผมว่าเลือกเสร็จแล้ว</p>',
 '<p><button id="stop" type="button">หยุดเสียง</button></p>']
for key, title, items in out:
    H.append('<section><h2>%s <span class="st" data-k="%s">ยังไม่ได้เลือก</span></h2><fieldset data-k="%s" data-t="%s"><legend class="sr">%s</legend>' % (html.escape(title), key, key, html.escape(title.split(' (')[0]), html.escape(title)))
    for no, b64, n in items:
        H.append('<label><input type="radio" name="%s" value="%d" data-f="%s" data-a="%s">%s</label>' % (key, no, html.escape(n), 'data:audio/mpeg;base64,' + b64, 'ตัวเลือก 0 เสียงเดิม' if no == 0 else 'ตัวเลือก ' + str(no)))
    H.append('</fieldset></section>')
tail = b6[b6.index('<section><h2>สรุปที่เลือกไว้</h2>'):]
if tail.count('"ipo_choose_snd_b6"') != 1 or tail.count('"choices/b6"') != 1: raise SystemExit('หยุด: ท้ายหน้า')
H.append(tail.replace('"ipo_choose_snd_b6"', '"ipo_choose_snd_b8"').replace('"choices/b6"', '"choices/b8"'))
open(os.path.join(OUT, 'b8.html'), 'w', encoding='utf8').write(''.join(H))
print('ok', {k: len(it) for k, t, it in out})
