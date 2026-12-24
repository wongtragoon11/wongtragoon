#!/usr/bin/env python3
# รอบ 297: ฝังเสียงการต่อสู้ (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio297.py) ลงในชุดเสียงหลัก sfxpack ของ index.html
# แล้วสั่งให้ชุดเสียงเดิมที่ชื่อเดียวกันใช้ไฟล์ใหม่ (รายการ cur ของ sfx189) ไฟล์เก่าอยู่ในคลังแต่ไม่มีใครเล่น ถอดเสียงประจำอสูรที่ฟังแล้วผิดตัว (รายการ mv) ให้กลับไปใช้ชุดของตระกูล
# และเพิ่มที่มาของเสียง (KNBY) กับจำนวนเสียง (KN_TOTAL) ใน src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด (คัดลอกจาก build290/inject290.py)
# ใช้: python3 -I tools/tests-r209/build297/inject297.py โฟลเดอร์คลัง   แล้วรัน node build.js   รันซ้ำได้
import sys, os, re, json, base64, hashlib
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); R9 = 'รอบ 297'
J = json.load(open(os.path.join(D, 'snd', 'meta.json'), encoding='utf8')); META = J['meta']; CRED = J['cred']; L = json.load(open(os.path.join(D, 'list297.json'), encoding='utf8')); NAMES = [x['n'] for x in L]
if len(set(NAMES)) != len(NAMES) or set(NAMES) != set(CRED) or set(NAMES) != set(META): raise SystemExit('หยุด: รายการเสียงกับที่มาไม่ตรงกัน')
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon|sur', r'vive\s*the\s*wi', 'ld']), re.I)
for x in L:
    k = x['n']
    if NX.search(CRED[k]) or not re.fullmatch(r'r_%s_3\d\d' % re.escape(x['set']), k) or not re.search(r'CC0|CC BY 3\.0|FilmCow Recorded SFX|ไฟล์ที่ผู้บงการวางไว้เอง|เสียงเดิมของเกมไฟล์ r_', CRED[k]) or not CRED[k].endswith(R9): raise SystemExit('หยุด: ชื่อหรือที่มาผิดรูป ' + k)
SETS = {}
for x in L: SETS.setdefault(x['set'], []).append(x['n'])
if any(len(v) > 8 for v in SETS.values()): raise SystemExit('หยุด: ชุดหนึ่งมีได้ไม่เกิน 8 เสียง (กฎหมวด 30)')
# เสียงประจำอสูรที่ฟังแล้วไม่ใช่เสียงของมัน (ไม่ใช่ชุดรอบ 222 ที่ผู้บงการส่งมา): หมูป่าเห่าเป็นหมา สิงโตเป็นเสียงตู้และเสียงลมในท้อง มังกรเป็นคนกระแอม มารเป็นเสียงขูด
OFFV = {'atk': 'boar bsnake lion ndrag nlb02 nlb06 nlb17 nlb23 dsnq sr1cb sr2bb sr2cb'.split(), 'hurt': 'boar bsnake lion nlb02 nlb17 sr4cb sr2am sr2cm'.split()}
# ---------- ที่มาและจำนวนเสียง ----------
pa = os.path.join(ROOT, 'src', 'game', 'audio-engine.js'); a = open(pa, encoding='utf8').read(); mt = re.findall(r'const KN_TOTAL=(\d+),', a)
if len(mt) != 1 or a.count('const KNBY={') != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หรือ KNBY หนึ่งที่')
tot = int(mt[0]); new = []; chg = []; ip = a.index('const KNBY={') + len('const KNBY={'); own = sorted(set(re.findall(r'"(r_[a-z0-9_]+_3\d\d)":"(?:[^"\\]|\\.)*?รอบ 297"', a)) - set(NAMES))
for k in own: a = re.sub(r'"%s":"(?:[^"\\]|\\.)*",?' % k, '', a, count=1); tot -= 1; chg.append(k)
for k in NAMES:
    key = json.dumps(k) + ':'; n = a.count(key)
    if n > 1: raise SystemExit('หยุด: ที่มาเสียงซ้ำ ' + k)
    val = json.dumps(CRED[k], ensure_ascii=False)
    if n == 0: new.append(k); continue
    i = a.index(key) + len(key); m = re.match(r'"(?:[^"\\]|\\.)*"', a[i:])
    if not m: raise SystemExit('หยุด: อ่านที่มาเดิมไม่ได้ ' + k)
    if m.group(0) != val: a = a[:i] + val + a[i + len(m.group(0)):]; chg.append(k)
if new:
    a = a.replace('const KNBY={', 'const KNBY={' + ','.join(json.dumps(k) + ':' + json.dumps(CRED[k], ensure_ascii=False) for k in new) + ',')
a = re.sub(r'const KN_TOTAL=\d+,(/\* รอบ 297:[^*]*\*/)?', lambda m: 'const KN_TOTAL=%d,/* รอบ 297: เสียงการต่อสู้คุณภาพดี ฟังแล้วทุกไฟล์ (เพิ่ม %d) */' % (tot + len(new), len(NAMES)), a, count=1); tot += len(new)
open(pa, 'w', encoding='utf8').write(a); print('audio-engine.js: เพิ่มที่มา', len(new), 'แก้หรือถอด', len(chg), 'KN_TOTAL', tot)
# ---------- ชุดเสียงหลัก ----------
pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read()
def part(i):
    t = '<script type="application/json" id="%s">' % i
    if s.count(t) != 1: raise SystemExit('หยุด: ไม่พบ ' + i)
    p = s.index(t) + len(t); return p, s.index('</script>', p)
i, j = part('sfxpack'); P = json.loads(s[i:j])
if json.dumps(P) != s[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
add = rep = 0; off = [k for k in P if k in own]
for k in off: del P[k]
have = {hashlib.md5(v['b'].encode()).hexdigest(): n for n, v in P.items() if isinstance(v, dict) and n not in META}
for k in NAMES:
    mp3 = open(os.path.join(D, 'snd', k + '.mp3'), 'rb').read(); m = META[k]
    if len(mp3) != m['bytes'] or hashlib.md5(mp3).hexdigest() != m['md5'] or not (1200 < len(mp3) < 130000) or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
    e = {'b': base64.b64encode(mp3).decode('ascii'), 'd': '%.3f' % m['d']}; h = hashlib.md5(e['b'].encode()).hexdigest()
    if h in have: raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับ ' + have[h])
    have[h] = k
    if k not in P: P[k] = e; add += 1
    elif P[k] != e: P[k] = e; rep += 1
s = s[:i] + json.dumps(P) + s[j:]
# ---------- ชุดเดิมชื่อเดียวกันใช้ไฟล์ใหม่ และถอดเสียงประจำที่ผิดตัว ----------
i, j = part('sfx189'); M = json.loads(s[i:j]); W = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
if W(M) != s[i:j]: raise SystemExit('หยุด: รายการ sfx189 เขียนกลับไม่ตรงรูปเดิม')
ch = 0
for t, A in SETS.items():
    if M['cur'].get(t) != A: M['cur'][t] = A; ch += 1
V2 = {(r[0], r[1]) for r in M['v222']['a']}; cut = 0
for t, K in OFFV.items():
    for k in K:
        if (k, t) in V2: raise SystemExit('หยุด: เสียงนี้เป็นชุดที่ผู้บงการส่งมา ห้ามถอด %s %s' % (k, t))
        if t in M['mv'].get(k, {}): del M['mv'][k][t]; cut += 1
# หน้าที่เสียง (knb) ที่ยังชี้ไฟล์เก่าของชุดที่เปลี่ยนแล้ว ให้ใช้ไฟล์ใหม่ของชุดเดียวกัน (B297-12 เดิมเปลี่ยนแต่ชุด หน้าที่เสียงยังเล่นไฟล์เก่าด้วยความดังที่ตั้งไว้สำหรับไฟล์ใหม่)
def OLDF(n):
    m = re.fullmatch(r'r_(.+)_(\d+)', n); return m.group(1) if m and m.group(1) in SETS and int(m.group(2)) < 300 else ''
kb = 0
for r in sorted(M.get('knb', {})):
    T = {OLDF(n) for n in M['knb'][r]}
    if T == {''}: continue
    if '' in T or len(T) != 1: raise SystemExit('หยุด: หน้าที่เสียง %s ปนไฟล์เก่าของชุดที่เปลี่ยนแล้วกับไฟล์อื่น ต้องดูเอง' % r)
    M['knb'][r] = list(SETS[T.pop()]); kb += 1
s = s[:i] + W(M) + s[j:]
if NX.search(s): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์เกม')
open(pi, 'w', encoding='utf8').write(s)
print('index.html: ฝังเพิ่ม', add, 'แทน', rep, 'ถอด', len(off), 'ชุดเสียงหลัก', len(P), '| ชุดที่เปลี่ยนไปใช้ไฟล์ใหม่', ch, 'ถอดเสียงประจำที่ผิดตัว', cut, 'หน้าที่เสียงที่เปลี่ยนไปใช้ไฟล์ใหม่', kb)
if len(P) != tot: raise SystemExit('หยุด: จำนวนเสียงในชุดเสียงหลัก %d ไม่ตรง KN_TOTAL %d' % (len(P), tot))
print('ตรวจผ่าน')
