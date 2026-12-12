# รอบ 222 หน้าฟังเลือกชุดที่ 9: เสียงประกาศจากผู้พัฒนา และประกาศจากผู้ดูแลเกมและทีมงาน (12 ธ.ค. 2569 19:50 ผู้บงการสั่งให้เอามาให้เลือก)
# ใช้: python3 -I audition222k.py ไฟล์zipชุดเสียง หน้าฟังเลือกชุดที่6.html(ใช้หัวหน้าและสคริปต์) โฟลเดอร์ไฟล์ต้นฉบับที่แตกออกมา โฟลเดอร์ออก
#  ตอนนี้ทั้งสองอย่างเล่นไฟล์ฆ้อง r_gong_1 (snd18 gong ใน AN.put ของรอบที่ 71 และรอบ 144) ตัวเลือก 0 คือไฟล์นั้นทุกไบต์จากคลังเสียงของตัวเกม
#  ตัวเลือกใหม่ตรวจชื่อไฟล์แล้วว่าเป็นเสียงประกาศ ข้อความ ข้อความจากทีม และแจ้งเตือน ไม่ใช้ไฟล์ที่เกมใช้อยู่ ไม่ใช้ไฟล์ซ้ำทุกไบต์
#  ไม่ใส่: ความสำเร็จ ภารกิจ เลื่อนขั้น ไซเรน รถตำรวจ แตรรถ ตู้ขายของ หุ่นยนต์ เครื่องโหลด เสียงของเกมอื่น (startrek packman) และชื่อกำกวม (bell horn whistle)
#  สองหัวข้อใช้ตัวเลือกชุดเดียวกัน เรียงลำดับเหมือนกัน ฟังหัวข้อแรกแล้วเลือกเลขในหัวข้อที่สองได้เลย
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
TAKEN0 = {'questfinished', 'eat_apple', 'drink2', 'boiling4', 'fishcast', 'fishsplash3', 'turn', 'chime', 'safezoneenter', 'windandbirds', 'drawpaper', 'rocksstep1', 'ledgeland', 'gasp_m', 'gasp_f'}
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
POOL = ['important_notice', 'public_warning', 'teammessage', 'teammessage2', 'messages', 'notify_bell', 'notify_alert', 'notifyalert', 'notify_up', 'notify_beepup', 'autonotify', 'dlgalert1', 'dlgalert2', 'dlgalert3', 'dlgalert4', 'dlgalert5', 'notify', 'notify1', 'notify2', 'notify3', 'notify4', 'notify7']
SEC = [
 ('dv', 'เสียงประกาศจากผู้พัฒนา (ประกาศที่ผู้พัฒนาเขียนถึงผู้เล่นทุกคน ตอนนี้เป็นเสียงฆ้อง ตัวเลือก 0 คือเสียงฆ้องที่ใช้อยู่ ตัวเลือกใหม่ทุกตัวชื่อไฟล์เป็นเสียงประกาศ ข้อความ ข้อความจากทีม และแจ้งเตือน)', 'r_gong_1', POOL),
 ('st', 'เสียงประกาศจากผู้ดูแลเกมและทีมงาน (ตอนนี้ใช้เสียงฆ้องเดียวกับประกาศจากผู้พัฒนา ตัวเลือกชุดเดียวกับหัวข้อแรก เรียงลำดับเหมือนกัน เลือกเลขเดียวกันหรือต่างกันก็ได้)', 'r_gong_1', POOL),
]
Z = zipfile.ZipFile(ZIPF); IDX = {i.filename.split('/')[-1]: i.filename for i in Z.infolist() if not i.is_dir()}
def src(n):
    for ext in ('.ogg', '.wav', '.mp3'):
        if n + ext in IDX:
            p = os.path.join(XD, n + ext)
            if not os.path.exists(p): open(p, 'wb').write(Z.read(IDX[n + ext]))
            return p
    raise SystemExit('หยุด: ไม่พบ ' + n)
seen = {}; out = []; DONE = {}
for key, title, o0, L in SEC:
    items = []
    if o0:
        n0, b0 = opt0(o0); items.append((0, b0, n0))
    i = 1
    for n in L:
        if n in USED: raise SystemExit('หยุด: %s เกมใช้อยู่แล้ว' % n)
        if n in DONE: items.append((i, DONE[n], n)); i += 1; continue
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
        DONE[n] = base64.b64encode(open(fp, 'rb').read()).decode(); items.append((i, DONE[n], n)); i += 1
    out.append((key, title, items))
json.dump({k: [[it[0], it[2]] for it in items] for k, t, items in out}, open(os.path.join(OUT, 'map.json'), 'w'), ensure_ascii=False)
hd = b6[:b6.index('<body>')]
hd = re.sub(r'<title>[^<]*</title>', '<title>เลือกเสียงชุดที่ 9 เสียงประกาศจากผู้พัฒนาและทีมงาน</title>', hd)
hd = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="หน้าฟังและเลือกเสียงของเกม ชุดที่ 9 เสียงประกาศจากผู้พัฒนา และประกาศจากผู้ดูแลเกมและทีมงาน">', hd)
if hd.count('<title>เลือกเสียงชุดที่ 9') != 1: raise SystemExit('หยุด: หัวหน้า')
H = [hd, '<body><h1>เลือกเสียงชุดที่ 9 เสียงประกาศจากผู้พัฒนาและทีมงาน</h1>',
 '<p>มี 2 หัวข้อ คือเสียงตอนมีประกาศจากผู้พัฒนา และเสียงตอนมีประกาศจากผู้ดูแลเกมและทีมงาน ตอนนี้ทั้งสองอย่างเป็นเสียงฆ้องเสียงเดียวกัน ตัวเลือก 0 คือเสียงฆ้องที่ใช้อยู่ ตัวเลือกใหม่ 22 ตัว ผมตรวจชื่อไฟล์ทุกตัวแล้วว่าเป็นเสียงประกาศ ข้อความ ข้อความจากทีม หรือแจ้งเตือน สองหัวข้อมีตัวเลือกชุดเดียวกัน เรียงลำดับเหมือนกัน ฟังในหัวข้อแรกแล้ว ในหัวข้อที่สองเลือกเลขเดียวกันหรือต่างกันก็ได้ แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดเลือกตัวไหน เสียงนั้นดังทันที และหน้านี้จำไว้ว่าหัวข้อนั้นเลือกตัวนั้น ตัวที่เลือกไว้ล่าสุดคือคำตอบของหัวข้อนั้น</p>',
 '<p>ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ทั้งหมด ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกครบแล้วบอกผมว่าเลือกเสร็จแล้ว</p>',
 '<p><button id="stop" type="button">หยุดเสียง</button></p>']
for key, title, items in out:
    H.append('<section><h2>%s <span class="st" data-k="%s">ยังไม่ได้เลือก</span></h2><fieldset data-k="%s" data-t="%s"><legend class="sr">%s</legend>' % (html.escape(title), key, key, html.escape(title.split(' (')[0]), html.escape(title)))
    for no, b64, n in items:
        H.append('<label><input type="radio" name="%s" value="%d" data-f="%s" data-a="%s">%s</label>' % (key, no, html.escape(n), 'data:audio/mpeg;base64,' + b64, 'ตัวเลือก 0 เสียงเดิม' if no == 0 else 'ตัวเลือก ' + str(no)))
    H.append('</fieldset></section>')
tail = b6[b6.index('<section><h2>สรุปที่เลือกไว้</h2>'):]
if tail.count('"ipo_choose_snd_b6"') != 1 or tail.count('"choices/b6"') != 1: raise SystemExit('หยุด: ท้ายหน้า')
H.append(tail.replace('"ipo_choose_snd_b6"', '"ipo_choose_snd_b9"').replace('"choices/b6"', '"choices/b9"'))
open(os.path.join(OUT, 'b9.html'), 'w', encoding='utf8').write(''.join(H))
print('ok', {k: len(it) for k, t, it in out})
