# รอบ 222 หน้าฟังเลือกชุดที่ 10: เสียงประกาศจากผู้พัฒนาและทีมงาน จากตัวเลือกของหน้าฟังเลือกชุดที่ 1 ถึง 7 (12 ธ.ค. 2569 20:10 ผู้บงการบอกว่าเสียงที่ต้องการอยู่ในเสียงที่เคยให้เลือก)
# ใช้: python3 -I audition222m.py โฟลเดอร์หน้าชุดที่1ถึง7(b1.html ถึง b7.html) map.jsonของชุดที่9 หน้าฟังเลือกชุดที่6.html(หัวหน้าและสคริปต์) ไฟล์ออก
#  เสียงทุกตัวคัดจากหน้าเดิมทุกไบต์ (ผู้บงการได้ยินเสียงเดียวกับที่เคยฟัง) ตัวเลือก 0 คือเสียงฆ้องที่ใช้อยู่ (จากหน้าชุดที่ 3)
#  ไม่ใส่: ไฟล์ที่เกมใช้อยู่ 22 ตัวของชุดที่ 9 ที่ผู้บงการฟังแล้วว่าไม่ใช่ ดนตรีของเกมอื่น ของยุคใหม่ และเสียงที่ไม่ใช่ประกาศ (พิมพ์ กดปุ่ม เปิดปิดคอมพิวเตอร์ ซ่อม สแกน ค้อน ประมูล เมนู เปิดหีบ)
import sys, os, re, json, html
D, MAP9, B6, OUTF = sys.argv[1:5]
game = open('/home/claude/wongtragoon/index.html', encoding='utf8').read()
USED = set(re.findall(r'Life In Nature ที่ผู้บงการส่งมา ไฟล์ ([A-Za-z0-9_\-]+) ', game))
if len(USED) < 50: raise SystemExit('หยุด: อ่านรายชื่อไฟล์ที่เกมใช้อยู่ไม่ได้')
REJ = set(x[1] for x in json.load(open(MAP9, encoding='utf8'))['dv'][1:])
if len(REJ) != 22: raise SystemExit('หยุด: ตัวเลือกชุดที่ 9')
NOT = set('keyreturn write1 write2 write3 write4 write5 signreturn select confirmation notify_swoosh notify_voicecommand signbeep itemdisappear pcliga pcdesliga desliga onafk offafk bonefix gunfix1 healthscancomplete shelterfix hammerhit1 small_hammerhit1 hammerimpact auction bid menuenter menuenter2 lockpicksuccess whistle teamask arena_join chestopen'.split())
BAN = re.compile(r'music|elevator|startrek|packman|robot|vending|police|siren|radio')
# ลำดับ: หัวข้อประกาศอัปเดตเกม ทีมงาน ข้อความประจำวันและต้อนรับ ระฆังและเสียงพบของ ข้อความเข้า สำเร็จ เข้าออกเกม
ORDER = [(3, 'up60'), (1, 'st'), (4, 'li'), (2, 'li'), (3, 'rg'), (6, 'rr'), (6, 'se'), (1, 'rw'), (1, 'rm'), (1, 'rp'), (2, 'nt'), (6, 'ln'), (3, 'pu'), (1, 'on'), (1, 'off'), (2, 'lo'), (5, 'gv'), (1, 'sw'), (1, 'sm'), (1, 'sp')]
pages = {b: open(os.path.join(D, 'b%d.html' % b), encoding='utf8').read() for b in range(1, 8)}
def sec(b, k):
    s = pages[b]; m = re.search(r'<section><h2>([^<]*) <span class="st" data-k="%s"' % k, s)
    if not m: raise SystemExit('หยุด: ไม่พบหัวข้อ %s ของชุดที่ %d' % (k, b))
    return html.unescape(m.group(1)).split(' (')[0], re.findall(r'<input type="radio" name="%s" value="(\d+)" data-f="([^"]*)" data-a="(data:audio/mpeg;base64,[^"]+)"' % k, s)
items = []; seen = {}
t0, L0 = sec(3, 'up60'); g = [x for x in L0 if x[0] == '0' and x[1] == 'r_gong_1']
if len(g) != 1: raise SystemExit('หยุด: ไม่พบเสียงฆ้องเดิม')
items.append((0, 'r_gong_1', g[0][2], 'เสียงเดิม เสียงฆ้องที่ใช้อยู่'))
for b, k in ORDER:
    t, L = sec(b, k)
    for v, f, a in L:
        f = html.unescape(f)
        if v == '0' or f in USED or f in REJ or f in NOT or BAN.search(f): continue
        if f in seen:
            if seen[f][3] != a: raise SystemExit('หยุด: %s เสียงไม่ตรงกันระหว่างหน้า' % f)
            continue
        seen[f] = (b, t, v, a); items.append((len(items), f, a, 'เคยอยู่ในชุดที่ %d หัวข้อ%s ตัวเลือก %s' % (b, t, v)))
b6 = open(B6, encoding='utf8').read()
hd = b6[:b6.index('<body>')]
hd = re.sub(r'<title>[^<]*</title>', '<title>เลือกเสียงชุดที่ 10 เสียงประกาศจากผู้พัฒนาและทีมงาน จากเสียงที่เคยให้เลือก</title>', hd)
hd = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="หน้าฟังและเลือกเสียงของเกม ชุดที่ 10 เสียงประกาศจากผู้พัฒนาและทีมงาน รวมจากตัวเลือกของหน้าชุดที่ 1 ถึง 7">', hd)
if hd.count('<title>เลือกเสียงชุดที่ 10') != 1: raise SystemExit('หยุด: หัวหน้า')
n = len(items) - 1
T = 'เสียงประกาศจากผู้พัฒนาและทีมงาน (ตัวเลือก 0 คือเสียงฆ้องที่ใช้อยู่ ตัวเลือก 1 ถึง %d คัดจากหน้าชุดที่ 1 ถึง 7 ทุกตัวบอกไว้ว่าเคยอยู่ในชุดไหน หัวข้อไหน ตัวเลือกที่เท่าไร)' % n
H = [hd, '<body><h1>เลือกเสียงชุดที่ 10 เสียงประกาศจากผู้พัฒนาและทีมงาน</h1>',
 '<p>มี 1 หัวข้อ ตัวเลือก %d ตัว เป็นเสียงจากหน้าฟังเลือกชุดที่ 1 ถึง 7 เสียงเดียวกับที่เคยฟังทุกไบต์ ชื่อตัวเลือกบอกว่าเคยอยู่ในชุดไหน หัวข้อไหน ตัวเลือกที่เท่าไร เรียงจากหัวข้อประกาศอัปเดตเกมก่อน ตามด้วยทีมงาน ข้อความประจำวันและต้อนรับ ระฆัง ข้อความเข้า และอื่นๆ ไม่ใส่ไฟล์ที่เกมใช้อยู่แล้ว และ 22 ตัวของชุดที่ 9 ที่ผู้บงการฟังแล้วว่าไม่ใช่ ใช้เสียงเดียวกันทั้งประกาศจากผู้พัฒนาและประกาศจากทีมงาน ถ้าอยากให้ทีมงานใช้เสียงอื่น บอกเลขตัวเลือกที่สองได้เลย กดเลือกตัวไหน เสียงนั้นดังทันที หน้านี้จำไว้ว่าเลือกตัวไหน</p>' % (n + 1),
 '<p>ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกเสร็จแล้วบอกผมว่าเลือกเสร็จแล้ว</p>',
 '<p><button id="stop" type="button">หยุดเสียง</button></p>',
 '<section><h2>%s <span class="st" data-k="an">ยังไม่ได้เลือก</span></h2><fieldset data-k="an" data-t="%s"><legend class="sr">%s</legend>' % (html.escape(T), html.escape(T.split(' (')[0]), html.escape(T))]
for no, f, a, lab in items:
    H.append('<label><input type="radio" name="an" value="%d" data-f="%s" data-a="%s">ตัวเลือก %d %s</label>' % (no, html.escape(f), a, no, html.escape(lab)))
H.append('</fieldset></section>')
tail = b6[b6.index('<section><h2>สรุปที่เลือกไว้</h2>'):]
if tail.count('"ipo_choose_snd_b6"') != 1 or tail.count('"choices/b6"') != 1: raise SystemExit('หยุด: ท้ายหน้า')
H.append(tail.replace('"ipo_choose_snd_b6"', '"ipo_choose_snd_b10"').replace('"choices/b6"', '"choices/b10"'))
open(OUTF, 'w', encoding='utf8').write(''.join(H))
json.dump([[no, f, lab] for no, f, a, lab in items], open(OUTF + '.map.json', 'w', encoding='utf8'), ensure_ascii=False)
print('ok', len(items))
