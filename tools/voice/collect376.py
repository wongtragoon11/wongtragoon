# รอบ 376: รวมชุดเสียงพูดของแต่ละคนจากโรงงานเสียง (farm376.py) เข้าโฟลเดอร์ voice/ ของคลัง ซึ่งเกมทยอยโหลดทีละประโยค
#   python tools/voice/collect376.py โฟลเดอร์ผล [โฟลเดอร์ผล ...]      แต่ละโฟลเดอร์มี รหัสคน.bin รหัสคน.json รหัสคน.rows.jsonl
# เขียน voice/รหัสคน.ลายนิ้วมือ.bin กับ .json (ชื่อเปลี่ยนเมื่อเนื้อเปลี่ยน เบราว์เซอร์จึงเก็บไว้ได้ตลอด) voice/index.json (สารบัญที่เกมถามซ้ำเป็นระยะ คำใหม่จึงมาถึงผู้เล่นโดยไม่ต้องอัปเดตเกม)
# และทะเบียนการฟัง tools/voice/reg376.tsv (ทุกประโยคที่เข้าเกมต้องมีแถวผลฟังของเครื่อง กฎเหล็กข้อ 35) กับรายการประโยคที่ยังไม่ผ่าน tools/voice/lost376.tsv   รันซ้ำได้ คนที่ไม่เปลี่ยนได้ไฟล์เดิม
import os, sys, json, hashlib, glob, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); V = os.path.join(ROOT, 'voice'); os.makedirs(V, exist_ok=True)
C = json.load(open(os.path.join(HERE, 'lines376.json'), encoding='utf-8')); ADD = '--add' in sys.argv; SRC = [a for a in sys.argv[1:] if a != '--add']  # รอบ 399: --add เพิ่มหรือแทนเฉพาะคนที่มีในโฟลเดอร์ผล คนอื่นคงเดิมทุกไบต์
def norm(s): return re.sub(r'\s+', '', s)
people = {}; reg = []; lost = []; tot = 0; sec = 0; texts = set(); nbytes = 0
for p in C['people']:
    pid = p['id']; d = next((x for x in SRC if os.path.exists(os.path.join(x, pid + '.json')) and os.path.exists(os.path.join(x, pid + '.bin'))), None)
    if not d: continue
    m = json.load(open(os.path.join(d, pid + '.json'), encoding='utf-8')); b = open(os.path.join(d, pid + '.bin'), 'rb').read(); want = {l[0]: l for l in p['lines']}; rows = {}
    rf = os.path.join(d, pid + '.rows.jsonl')
    if os.path.exists(rf):
        for l in open(rf, encoding='utf-8'):
            r = json.loads(l); rows[r['id']] = r
    L = []
    for l in m['lines']:
        w = want.get(l[0]); r = rows.get(l[0])
        if not w or w[1] != l[1] or w[2] != l[2]: raise SystemExit('หยุด: ประโยค %s ของ %s ไม่ตรงกับบทปัจจุบัน สร้างเสียงของคนนี้ใหม่' % (l[0], pid))
        if not r or r.get('lost'): raise SystemExit('หยุด: ประโยค %s ไม่มีผลฟังของเครื่อง' % l[0])
        if not (l[3] >= 0 and l[4] > 300 and l[3] + l[4] <= len(b) and .25 < l[5] < 12): raise SystemExit('หยุด: ตำแหน่งเสียงผิด %s' % l[0])
        L.append(l); texts.add(norm(l[2])); reg.append([l[0], pid, l[1], r['take'], r['sec'], r['f0'], r['ed'][0], r['ed'][1], r['n'], r.get('sim'), r.get('osim'), r.get('okey')])
    for r in rows.values():
        if r.get('lost'): lost.append([r['id'], pid, r['tag'], r['text'], ' / '.join(r.get('tries', []))])
    h = hashlib.sha1(b).hexdigest()[:8]; f = pid + '.' + h
    for o in glob.glob(os.path.join(V, pid + '.*')):
        if not os.path.basename(o).startswith(f + '.'): os.remove(o)
    open(os.path.join(V, f + '.bin'), 'wb').write(b)
    json.dump(dict(v=1, id=pid, k=p['kind'], g=p['g'], name=p['name'], b=len(b), L=L), open(os.path.join(V, f + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    people[pid] = dict(f=f, n=len(L), b=len(b), k=p['kind'], g=p['g']); tot += len(L); sec += sum(x[5] for x in L); nbytes += len(b)
old = json.load(open(os.path.join(V, 'index.json'), encoding='utf-8')) if os.path.exists(os.path.join(V, 'index.json')) else {}
if ADD:
    for q, x in old.get('people', {}).items():
        if q not in people: people[q] = x; tot += x['n']; nbytes += x['b']
    people = {p['id']: people[p['id']] for p in C['people'] if p['id'] in people}; new = {r[1] for r in reg}
    keep = lambda f: [l.split('\t') for l in open(os.path.join(HERE, f), encoding='utf-8').read().split('\n')[1:] if l and l.split('\t')[1] not in new] if os.path.exists(os.path.join(HERE, f)) else []
    reg = keep('reg376.tsv') + reg; lost = keep('lost376.tsv') + lost
idx = dict(v=1, n=tot, people=people)
if old.get('people') != people or old.get('n') != tot:
    idx['t'] = int(__import__('time').time()); json.dump(idx, open(os.path.join(V, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
open(os.path.join(HERE, 'reg376.tsv'), 'w', encoding='utf-8').write('รหัสประโยค\tคน\tป้าย\tรอบที่ผ่าน\tวินาที\tความสูงเสียง\tหูหนึ่งผิดกี่ตัว\tหูสองผิดกี่ตัว\tตัวอักษร\tเหมือนเสียงประจำตัว\tเหมือนคนอื่นสุด\tคนอื่นคนนั้น\n' + ''.join('\t'.join('' if x is None else str(x) for x in r) + '\n' for r in reg))
open(os.path.join(HERE, 'lost376.tsv'), 'w', encoding='utf-8').write('รหัสประโยค\tคน\tป้าย\tบท\tเหตุที่ไม่ผ่านแต่ละรอบ\n' + ''.join('\t'.join(r) + '\n' for r in lost))
print('คนที่มีชุดเสียง', len(people), 'จาก', len(C['people']), 'ประโยค', tot, 'ข้อความไม่ซ้ำ', len(texts), 'ยาวรวม', round(sec), 'วินาที', round(nbytes / 1e6, 1), 'เมกะไบต์', 'ยังไม่ผ่าน', len(lost))
