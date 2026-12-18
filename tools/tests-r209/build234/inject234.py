#!/usr/bin/env python3
# รอบ 234: ฝังไฟล์เสียงตลาดนัด 12 ไฟล์ (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio234.py) ลงในชุดเสียงหลัก sfxpack ของ index.html
# และเพิ่มที่มาของเสียง (KNBY) กับจำนวนเสียง (KN_TOTAL) ในไฟล์ย่อย src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด
# ใช้: python3 -I tools/tests-r209/build234/inject234.py โฟลเดอร์คลัง   แล้วรัน node build.js   (รันซ้ำได้ ถ้าฝังแล้วจะตรวจอย่างเดียว)
# ส่วนชุดเสียงของ index.html ไม่ใช่ส่วนโค้ด build.js ไม่แตะส่วนนี้ (FILE_MAP.md หัวข้อ 2) จึงต้องฝังด้วยเครื่องมือนี้
import sys, os, re, json, base64
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(D, 'snd', 'meta.json'), encoding='utf8')); META = J['meta']; CRED = J['cred']
NAMES = sorted(META)
if len(NAMES) != 12 or set(NAMES) != set(CRED): raise SystemExit('หยุด: รายการเสียงไม่ครบ 12')
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon|sur', r'vive\s*the\s*wi', 'ld']), re.I)  # กฎถาวร 13 ธ.ค. 2569: ไม่มีชื่อเกมอื่นในไฟล์เกม
for k in NAMES:
    if NX.search(CRED[k]) or not re.fullmatch(r'r_mwmk[a-z]+_[1-9]', k) or not CRED[k].startswith('ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ') or not CRED[k].endswith(' รอบ 234'): raise SystemExit('หยุด: ที่มาเสียงผิดรูป ' + k)
# 1 ไฟล์ย่อย audio-engine.js
pa = os.path.join(ROOT, 'src', 'game', 'audio-engine.js'); a = open(pa, encoding='utf8').read()
have = [k for k in NAMES if ('"%s":' % k) in a]
if have and len(have) != 12: raise SystemExit('หยุด: ที่มาเสียงของรอบ 234 อยู่ไม่ครบ %d' % len(have))
mt = re.findall(r'const KN_TOTAL=(\d+),', a)
if len(mt) != 1 or a.count('const KNBY={') != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หรือ KNBY หนึ่งที่')
tot = int(mt[0])
if not have:
    a = a.replace('const KNBY={', 'const KNBY={' + ','.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(CRED[k], ensure_ascii=False) for k in NAMES) + ',')
    a = a.replace('const KN_TOTAL=%d,' % tot, 'const KN_TOTAL=%d,/* รอบ 234: เสียงตลาดนัดรื่นรมย์ r_mwmkamb_1 r_mwmkfry_1 ถึง 3 r_mwmkboil_1 ถึง 4 r_mwmkcut_1 ถึง 3 r_mwmkpour_1 (เพิ่ม 12) */' % (tot + 12))
    open(pa, 'w', encoding='utf8').write(a); tot += 12; print('audio-engine.js: เพิ่มที่มา 12 เสียง KN_TOTAL', tot - 12, '->', tot)
else: print('audio-engine.js: มีที่มาครบแล้ว KN_TOTAL', tot)
# 2 ชุดเสียงหลักใน index.html
pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read()
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag); j = s.index('</script>', i); P = json.loads(s[i:j])
if json.dumps(P) != s[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
inp = [k for k in NAMES if k in P]
if inp and len(inp) != 12: raise SystemExit('หยุด: เสียงของรอบ 234 ฝังอยู่ไม่ครบ %d' % len(inp))
if not inp:
    if len(P) != tot - 12: raise SystemExit('หยุด: ชุดเสียงหลักไม่ใช่รุ่นที่คาด %d (ควรเป็น %d)' % (len(P), tot - 12))
    old = set(v.get('b') for v in P.values() if isinstance(v, dict))
    for k in NAMES:
        mp3 = open(os.path.join(D, 'snd', k + '.mp3'), 'rb').read(); m = META[k]
        if len(mp3) != m['bytes'] or not (3000 < len(mp3) < 130000) or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
        b64 = base64.b64encode(mp3).decode('ascii')
        if b64 in old: raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว ' + k)
        old.add(b64); e = {'b': b64, 'd': '%.3f' % m['d']}
        if m['l']: e['l'] = m['l']
        P[k] = e
    s = s[:i] + json.dumps(P) + s[j:]
    if NX.search(s): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์เกม %r' % NX.search(s).group(0))
    open(pi, 'w', encoding='utf8').write(s); print('index.html: ฝังเสียง 12 ไฟล์ ชุดเสียงหลัก', len(P) - 12, '->', len(P))
else: print('index.html: ฝังครบแล้ว', len(P))
if len(P) != tot: raise SystemExit('หยุด: จำนวนเสียงในชุดเสียงหลัก %d ไม่ตรง KN_TOTAL %d' % (len(P), tot))
print('ตรวจผ่าน')
