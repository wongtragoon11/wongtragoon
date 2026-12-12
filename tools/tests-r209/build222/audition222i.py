# รอบ 222 หน้าฟังเลือกชุดที่ 7: หัวข้อของชุดที่ 6 ที่ตัวเลือกใส่ผิดประเภท (12 ธ.ค. 2569 16:30 ผู้บงการสั่งให้แยกมาให้เลือกใหม่)
# ใช้: python3 -I audition222i.py ไฟล์zipชุดเสียง หน้าฟังเลือกชุดที่6.html โฟลเดอร์ไฟล์ต้นฉบับที่แตกออกมา โฟลเดอร์ออก
#  ตัวเลือก 0 คัดจากหน้าชุดที่ 6 ทุกไบต์ (เสียงเดิมที่ผู้บงการฟังมาแล้ว) ตัวเลือกใหม่ทุกตัวตรวจชื่อไฟล์ต้นฉบับว่าตรงประเภทของเหตุการณ์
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
def opt0(k):
    m = re.search(r'<input type="radio" name="%s" value="0" data-f="([^"]+)" data-a="data:audio/mpeg;base64,([^"]+)"' % k, b6)
    if not m: raise SystemExit('หยุด: ไม่พบตัวเลือก 0 ของ ' + k)
    return m.group(1), m.group(2)
SEC = [
 ('sc', 'เรียนรู้วิชาจากคัมภีร์ (เดิมสุ่ม 8 เสียง ตัวเลือกใหม่เป็นเสียงหนังสือ อ่านบันทึก และกระดาษ)', 1, ['getbook', 'noteread', 'getnote', 'drawnote', 'getpaper', 'drawpaper']),
 ('cu', 'ปีนขึ้นเขา (ปุ่ม Page Up ชุดเสียงไม่มีไฟล์ชื่อปีนเขาเลย ตัวเลือกใหม่เป็นเสียงก้าวขึ้นขอบผา บันไดหิน และก้าวบนหิน)', 1, ['ledgestep1', 'rockystairs', 'rocksstep1', 'rocks2step1', 'rocks3step1', 'stonestep1', 'largerockstep1']),
 ('cd', 'ปีนลงเขา (ปุ่ม Page Down ตัวเลือกใหม่เป็นเสียงเท้าลงแตะขอบผาหรือหิน และเสียงเท้าครูดหินตอนไถลลง)', 1, ['ledgeland', 'rocks1land', 'stoneland', 'largerockland', 'rocksscuff', 'rocks2scuff', 'stonescuff']),
 ('hl', 'ใช้วิชารักษาตัวเอง (เดิมสุ่ม 3 เสียง ตัวเลือกใหม่เป็นเสียงรักษาและเสียงพลังวิชา)', 1, ['extrahealth', 'boneheal_start', 'health_orb_shot', 'health_orb_loop', 'energy_force_spell_loop_01', 'energy_force_spell_loop_02', 'energy_force_spell_loop_03', 'energy_force_spell_loop_04']),
 ('rv', 'ฟื้นที่ลานเกิด (เดิมเป็นทำนองระฆังกับขลุ่ยเซียวเสียงขึ้น ไม่มีตัวเลือก 0 ตัวเลือกใหม่เป็นเสียงลุกขึ้นและเสียงหายใจเฮือก ตัวเลือก 4 เป็นเสียงผู้ชาย ตัวเลือก 5 เป็นเสียงผู้หญิง ถ้าเลือกตัวใดตัวหนึ่งในสองตัวนี้ เกมจะใช้เสียงตามเพศของตัวละคร ถ้าอยากเก็บทำนองไว้ ไม่ต้องเลือกหัวข้อนี้)', 0, ['rise', 'risestart', 'levantar', 'gasp_m', 'gasp_f']),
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
for key, title, has0, L in SEC:
    items = []
    if has0:
        n0, b0 = opt0(key); items.append((0, b0, n0))
    i = 1
    for n in L:
        if n in USED: raise SystemExit('หยุด: %s เกมใช้อยู่แล้ว' % n)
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
hd = re.sub(r'<title>[^<]*</title>', '<title>เลือกเสียงชุดที่ 7 หัวข้อที่แยกมาให้เลือกใหม่: คัมภีร์ ปีนเขา วิชารักษา ฟื้นที่ลานเกิด</title>', hd)
hd = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="หน้าฟังและเลือกเสียงของเกม ชุดที่แยกหัวข้อที่ตัวเลือกเดิมผิดประเภทมาให้เลือกใหม่ เรียนรู้วิชาจากคัมภีร์ ปีนขึ้นเขา ปีนลงเขา ใช้วิชารักษาตัวเอง ฟื้นที่ลานเกิด แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดแล้วได้ยินเสียงและหน้าจำตัวที่เลือกไว้ มีสรุปที่เลือกท้ายหน้า ใช้กับตัวอ่านหน้าจอได้">', hd)
if hd.count('<title>เลือกเสียงชุดที่ 7') != 1: raise SystemExit('หยุด: หัวหน้า')
H = [hd, '<body><h1>เลือกเสียงชุดที่ 7 หัวข้อที่แยกมาให้เลือกใหม่</h1>',
 '<p>มี 5 หัวข้อ เป็นหัวข้อของชุดที่ 6 ที่ตัวเลือกเดิมใส่ผิดประเภท ตัวเลือกในหน้านี้ผมตรวจชื่อไฟล์เสียงทุกตัวแล้วว่าตรงประเภทของเหตุการณ์ แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดเลือกตัวไหน เสียงนั้นดังทันที และหน้านี้จำไว้ว่าหัวข้อนั้นเลือกตัวนั้น ตัวที่เลือกไว้ล่าสุดคือคำตอบของหัวข้อนั้น ตัวเลือก 0 คือเสียงที่เกมใช้อยู่ตอนนี้</p>',
 '<p>ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ทั้งหมด ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกครบแล้วบอกผมว่าเลือกเสร็จแล้ว</p>',
 '<p><button id="stop" type="button">หยุดเสียง</button></p>']
for key, title, items in out:
    H.append('<section><h2>%s <span class="st" data-k="%s">ยังไม่ได้เลือก</span></h2><fieldset data-k="%s" data-t="%s"><legend class="sr">%s</legend>' % (html.escape(title), key, key, html.escape(title.split(' (')[0]), html.escape(title)))
    for no, b64, n in items:
        H.append('<label><input type="radio" name="%s" value="%d" data-f="%s" data-a="%s">%s</label>' % (key, no, html.escape(n), 'data:audio/mpeg;base64,' + b64, 'ตัวเลือก 0 เสียงเดิม' if no == 0 else 'ตัวเลือก ' + str(no)))
    H.append('</fieldset></section>')
tail = b6[b6.index('<section><h2>สรุปที่เลือกไว้</h2>'):]
if tail.count('"ipo_choose_snd_b6"') != 1 or tail.count('"choices/b6"') != 1: raise SystemExit('หยุด: ท้ายหน้า')
H.append(tail.replace('"ipo_choose_snd_b6"', '"ipo_choose_snd_b7"').replace('"choices/b6"', '"choices/b7"'))
open(os.path.join(OUT, 'b7.html'), 'w', encoding='utf8').write(''.join(H))
print('ok', {k: len(it) for k, t, it in out})
