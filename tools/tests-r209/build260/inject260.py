#!/usr/bin/env python3
# รอบ 260: ฝังเสียงท่าทางของคนในโลกปัจจุบัน 11 ไฟล์ (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio260.py) ลงในชุดเสียงหลัก sfxpack ของ index.html คัดลอกจาก build241/inject241.py ตัดส่วนที่ 3 (ลูปบรรยากาศประจำเขต) ที่รอบนี้ไม่ใช้
# และเพิ่มที่มาของเสียง (KNBY) กับจำนวนเสียง (KN_TOTAL) ในไฟล์ย่อย src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด (วิธีเดียวกับ build238/inject238.py)
# ใช้: python3 -I tools/tests-r209/build260/inject260.py โฟลเดอร์คลัง   แล้วรัน node build.js
# รันซ้ำได้: ชื่อที่ฝังแล้วและไฟล์ตรงกันจะตรวจอย่างเดียว ชื่อใหม่ถูกเพิ่ม ชื่อเดิมที่ไฟล์เปลี่ยน (ผู้บงการเลือกเสียงใหม่) ถูกแทนพร้อมที่มา
import sys, os, re, json, base64
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(D, 'snd', 'meta.json'), encoding='utf8')); META = J['meta']; CRED = J['cred']
NAMES = sorted(META)
if not NAMES or set(NAMES) != set(CRED): raise SystemExit('หยุด: รายการเสียงกับที่มาไม่ตรงกัน')
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon|sur', r'vive\s*the\s*wi', 'ld']), re.I)  # กฎถาวร 13 ธ.ค. 2569: ไม่มีชื่อเกมอื่นในไฟล์เกม
for k in NAMES:
    if NX.search(CRED[k]) or not re.fullmatch(r'r_mwem[a-z]{2}_1', k) or not CRED[k].startswith('Freesound เลขเสียง ') or 'FSD50K' not in CRED[k] or 'เสียงบันทึกจริง' not in CRED[k] or not CRED[k].endswith(' รอบ 260') or '"' in CRED[k]: raise SystemExit('หยุด: ที่มาของเสียงผิดรูป ' + k)
# 1 ไฟล์ย่อย audio-engine.js
pa = os.path.join(ROOT, 'src', 'game', 'audio-engine.js'); a = open(pa, encoding='utf8').read()
mt = re.findall(r'const KN_TOTAL=(\d+),', a)
if len(mt) != 1 or a.count('const KNBY={') != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หรือ KNBY หนึ่งที่')
tot = int(mt[0]); new = []; chg = []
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
    a = a.replace('const KN_TOTAL=%d,' % tot, 'const KN_TOTAL=%d,/* รอบ 260: เสียงท่าทางของคนในโลกปัจจุบัน หัวเราะ หาว ไอ จาม ถอนหายใจ ปรบมือ (เพิ่ม %d) */' % (tot + len(new), len(new))); tot += len(new)
if new or chg: open(pa, 'w', encoding='utf8').write(a)
print('audio-engine.js: เพิ่มที่มา', len(new), 'แก้ที่มา', len(chg), 'KN_TOTAL', tot)
# 2 ชุดเสียงหลักใน index.html
pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read()
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag); j = s.index('</script>', i); P = json.loads(s[i:j])
if json.dumps(P) != s[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
add = 0; rep = 0
for k in NAMES:
    mp3 = open(os.path.join(D, 'snd', k + '.mp3'), 'rb').read(); m = META[k]
    if len(mp3) != m['bytes'] or not (2000 < len(mp3) < 130000) or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
    b64 = base64.b64encode(mp3).decode('ascii'); e = {'b': b64, 'd': '%.3f' % m['d']}
    if m['l']: e['l'] = m['l']
    if any(isinstance(v, dict) and v.get('b') == b64 for n, v in P.items() if n != k): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว ' + k)
    if k not in P: P[k] = e; add += 1
    elif P[k] != e: P[k] = e; rep += 1
if add or rep:
    s = s[:i] + json.dumps(P) + s[j:]
    if NX.search(s): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์เกม %r' % NX.search(s).group(0))
    open(pi, 'w', encoding='utf8').write(s)
print('index.html: ฝังเพิ่ม', add, 'แทน', rep, 'ชุดเสียงหลัก', len(P))
if len(P) != tot: raise SystemExit('หยุด: จำนวนเสียงในชุดเสียงหลัก %d ไม่ตรง KN_TOTAL %d' % (len(P), tot))
print('ตรวจผ่าน')
