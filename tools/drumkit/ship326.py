#!/usr/bin/env python3
# รอบ 326: ทำชุดเสียงกลอง sfx326a.bin (กลองชุดสตูดิโอ) sfx326b.bin (ร็อก) sfx326c.bin (แจ๊ส) sfx326d.bin (เก้าอี้ กระเดื่อง เครื่องเคาะเสริม) จาก snd ข้างไฟล์นี้ แล้วใส่รายการลงแท็ก sfx189 ของ index.html
# ชุดพวกนี้มีธง lz = ไม่โหลดตอนเปิดหน้าเว็บ เครื่องผู้เล่นโหลดเมื่อเปิดหน้ากลอง หยิบกลองมาตี หรือมีคนตีกลองอยู่ใกล้ตัวเท่านั้น (ตัวโหลดใน audio-engine.js loader 000030)
# ใช้: python3 -I tools/drumkit/ship326.py   แล้วรัน node build.js   รันซ้ำได้ (หลังรวมสาขาให้รันซ้ำ) จากนั้นจดทะเบียนเสียง python3 -I tools/soundear.py book --round 326 --plan tools/drumkit/plan326.json
import os, json, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); SND = os.path.join(HERE, 'snd'); F = json.load(open(os.path.join(HERE, 'fin.json'), encoding='utf8'))
SRC = {'y': 'Naked Drums โดย Wilkinson Audio ฉบับ SFZ โดย kinwie ใบอนุญาต CC BY 4.0', 'b': 'Big Rusty Drums โดย Karoryfer Samples ใบอนุญาต CC0', 'v': 'Virtuosity Drums โดย Versilian Studios กับ Karoryfer ใบอนุญาต CC0', 'n': 'Unruly Drums โดย Karoryfer ใบอนุญาต CC0', 'p': 'Virtuosity Drums โดย Versilian Studios กับ Karoryfer ใบอนุญาต CC0'}
KIT = {'y': ('a', 'กลองชุดสตูดิโอ'), 'b': ('b', 'กลองชุดร็อก'), 'v': ('c', 'กลองชุดแจ๊ส'), 'n': ('n', 'กลองชุด'), 'p': ('p', 'เครื่องเคาะเสริม')}; PACK = [('sfx326a.bin', 'y'), ('sfx326b.bin', 'b'), ('sfx326c.bin', 'v'), ('sfx326d.bin', 'np')]
MOVE = 'Mechanisms|Sliding door|Drawer open or close|Printer|Mouse|Tick|Whoosh|Rustle|Zipper|Ping|Squeak|Creak|Spray|Snake|Air brake|Hiss|Snort|Clicking'
DRUM = 'Drum|Percussion|Cymbal|Hi-hat|Snare|Bass drum|Tom|Drum kit|Crash|Rimshot|Wood block|Cowbell|Tambourine|Triangle|Chime|Bell|Maraca|Rattle|Tap|Knock'
def name(n): k, c = n.split('_', 1); c, _, v = c.partition('.'); return 'r_dk' + KIT[k][0] + c + '_' + (v or '1')
def fnv(u):
    h = 0x811c9dc5
    for x in u[::7]: h = ((h ^ x) * 16777619) & 0xffffffff
    return '%08x' % h
def dur(p): return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, check=True).stdout), 3)
p = os.path.join(ROOT, 'index.html'); h = open(p, encoding='utf-8').read(); tag = '<script type="application/json" id="sfx189">'
if h.count(tag) != 1: raise SystemExit('หยุด: ไม่พบรายการชุดเสียง sfx189')
i = h.index(tag) + len(tag); j = h.index('</script>', i); M = json.loads(h[i:j]); W = lambda m: json.dumps(m, ensure_ascii=False, separators=(',', ':'))
if W(M) != h[i:j]: raise SystemExit('หยุด: รายการชุดเสียงเขียนกลับไม่ตรงรูปเดิม')
M['e'] = [x for x in M['e'] if not re.match(r'r_dk[abcnp]', x[0])]; M['by'] = {a: b for a, b in M['by'].items() if not re.match(r'r_dk[abcnp]', a)}; PL = {}; tot = 0
for f, ks in PACK:
    L = [n for n in F if n[0] in ks]; buf = bytearray(); E = []
    for n in L:
        q = os.path.join(SND, n + '.mp3'); b = open(q, 'rb').read(); d = dur(q); nm = name(n)
        if not re.fullmatch(r'r_dk[abcnp][a-z0-9]+_[12]', nm) or not (1500 < len(b) < 140000 and .05 < d < 6) or (b[:3] != b'ID3' and b[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงผิดรูป ' + n + ' %d ไบต์ %.2f วินาที' % (len(b), d))
        E.append([nm, len(buf), len(b), d]); buf += b; th = KIT[n[0]][1] + ' ' + F[n]['th']; M['by'][nm] = SRC[n[0]].replace('Virtuosity Drums โดย Versilian Studios กับ Karoryfer', 'เสียงเคาะไม้ เลขเสียง 110549 ผู้บันทึก Noisehag จาก Freesound') + ' เสียงบันทึกจริง ใช้เป็น' + th + ' ผสมหลายไมค์ของการตีครั้งเดียวกัน ปรับให้หนักแน่น รอบ 326' if n == 'p_stk' else SRC[n[0]] + ' เสียงบันทึกจริง ใช้เป็น' + th + ' ผสมหลายไมค์ของการตีครั้งเดียวกัน ปรับให้หนักแน่น รอบ 326'
        PL[nm] = {'kind': 'other', 'as': th, 'want': MOVE} if n[0] == 'n' else {'kind': 'ui', 'as': th, 'want': DRUM + '|Tick'} if n == 'p_stk' else {'kind': 'music', 'as': th, 'want': DRUM}
    row = {'f': f, 'n': len(buf), 'h': fnv(bytes(buf)), 'lz': 1}; k = next((q for q, x in enumerate(M['packs']) if x['f'] == f), -1)
    if k < 0: k = len(M['packs']); M['packs'].append(row)
    else: M['packs'][k] = row
    M['e'] += [[n, k, o, l, d] for n, o, l, d in E]; tot += len(E); q = os.path.join(ROOT, f)
    if not os.path.exists(q) or open(q, 'rb').read() != bytes(buf): open(q, 'wb').write(buf)
    print(f, 'เลขชุด', k, len(E), 'เสียง', len(buf), 'ไบต์', round(sum(x[3] for x in E), 1), 'วินาที')
if len({x[0] for x in M['e']}) != len(M['e']): raise SystemExit('หยุด: ชื่อเสียงซ้ำ')
h2 = h[:i] + W(M) + h[j:]
if h2 != h: open(p, 'w', encoding='utf-8').write(h2)
json.dump(PL, open(os.path.join(HERE, 'plan326.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('รวม', tot, 'เสียง')
