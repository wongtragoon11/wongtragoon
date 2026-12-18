#!/usr/bin/env python3
# รอบ 238: ฝังไฟล์เสียงของรถไฟฟ้าสายสีคราม (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio238.py) ลงในชุดเสียงหลัก sfxpack ของ index.html
# และเพิ่มที่มาของเสียง (KNBY) กับจำนวนเสียง (KN_TOTAL) ในไฟล์ย่อย src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด (วิธีเดียวกับ build234/inject234.py)
# ใช้: python3 -I tools/tests-r209/build238/inject238.py โฟลเดอร์คลัง   แล้วรัน node build.js
# รันซ้ำได้: ชื่อที่ฝังแล้วและไฟล์ตรงกันจะตรวจอย่างเดียว ชื่อใหม่ถูกเพิ่ม ชื่อเดิมที่ไฟล์เปลี่ยน (ผู้บงการเลือกเสียงใหม่) ถูกแทนพร้อมที่มา
import sys, os, re, json, base64
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(D, 'snd', 'meta.json'), encoding='utf8')); META = J['meta']; CRED = J['cred']
NAMES = sorted(META)
if not NAMES or set(NAMES) != set(CRED): raise SystemExit('หยุด: รายการเสียงกับที่มาไม่ตรงกัน')
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon|sur', r'vive\s*the\s*wi', 'ld']), re.I)  # กฎถาวร 13 ธ.ค. 2569: ไม่มีชื่อเกมอื่นในไฟล์เกม
for k in NAMES:
    if NX.search(CRED[k]) or not re.fullmatch(r'r_mwr[a-z]+_1', k) or not CRED[k].startswith('ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ') or not CRED[k].endswith(' รอบ 238') or '"' in CRED[k]: raise SystemExit('หยุด: ที่มาเสียงผิดรูป ' + k)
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
    a = a.replace('const KN_TOTAL=%d,' % tot, 'const KN_TOTAL=%d,/* รอบ 238: เสียงรถไฟฟ้าสายสีคราม %s (เพิ่ม %d) */' % (tot + len(new), ' '.join(new), len(new))); tot += len(new)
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
    if len(mp3) != m['bytes'] or not (3000 < len(mp3) < 130000) or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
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
# 3 รายการชุดเสียงประจำ (ก้อน sfx189 ใน index.html): ลูปบรรยากาศประจำเขตและเสียงชนผนังประจำเขตของ mw2 และ mwr1 แทรกข้อความเฉพาะจุด ไม่เขียนก้อนข้อมูลใหม่ทั้งก้อน
#   เหตุผล: ตัวตรวจของเกมบังคับว่าทุกเขตมีลูปบรรยากาศและชุดเสียงชนผนังของตัวเองไม่ซ้ำเขตอื่น และรหัสเสียงชนของคนรอบตัวคิดจากรายการนี้ตอนเกมเริ่ม จึงเติมตอนเล่นไม่ได้
#   เสียงชนผนังประจำเขตใช้ไฟล์ชนกำแพงของย่านรื่นรมย์ที่ผู้บงการเลือกไว้ (รอบ 226): mw2 ใช้ไฟล์ของกำแพงขอบย่าน mwr1 ใช้ไฟล์ของผนังอาคารสำนักงานร้านเช่ารถ (ผนังอาคาร) สองชุดนี้ไม่ซ้ำกับชุดประจำเขตของที่ใดในเกม เสียงชนตามสิ่งที่ชนจริงของแต่ละช่องยังมาจากรหัส mw1_สิ่งที่ชน ตามเดิม
ZB = {'mw2': ('r_mwrsun_1', 0.0327, 'mw1_wall_edge'), 'mwr1': ('r_mwrsta_1', 0.0479, 'mw1_rental_office')}  # รอบ 242 ลดความดังให้เทียบย่านรื่นรมย์ (เดิม 0.3 และ 0.25)
s = open(pi, encoding='utf8').read(); tag9 = '<script type="application/json" id="sfx189">'
if s.count(tag9) != 1: raise SystemExit('หยุด: ไม่พบรายการชุดเสียงประจำ')
i = s.index(tag9) + len(tag9); j = s.index('</script>', i); M = json.loads(s[i:j]); body = s[i:j]
PW = M['wb192']['p']; BD = M['beds']; ins_b = ''; ins_p = ''
num = lambda v: json.dumps(v)
for zid in sorted(ZB):
    f, g, src = ZB[zid]; m = META[f]
    if not m['l']: raise SystemExit('หยุด: ลูปบรรยากาศไม่มีจุดลูป ' + f)
    bed = [f, -1, 0, m['bytes'], round(m['l'][1] - m['l'][0], 3), 0.1, g]
    if src not in PW or not PW[src]: raise SystemExit('หยุด: ไม่พบเสียงชนต้นทาง ' + src)
    if zid in BD:
        if BD[zid] != bed: raise SystemExit('หยุด: ลูปบรรยากาศของ %s ในรายการไม่ตรงกับไฟล์ปัจจุบัน ต้องแก้ด้วยมือ %r' % (zid, BD[zid]))
    else: ins_b += json.dumps(zid) + ':' + json.dumps(bed, separators=(',', ':')) + ','
    if zid in PW:
        if PW[zid] != PW[src]: raise SystemExit('หยุด: เสียงชนผนังของ %s ในรายการไม่ตรง' % zid)
    else: ins_p += json.dumps(zid) + ':' + json.dumps(PW[src], separators=(',', ':')) + ','
if any(b[0] in (ZB[z][0] for z in ZB) and k not in ZB for k, b in BD.items()): raise SystemExit('หยุด: ลูปบรรยากาศซ้ำกับเขตอื่น')
if PW[ZB['mw2'][2]] == PW[ZB['mwr1'][2]]: raise SystemExit('หยุด: เสียงชนผนังของสองเขตซ้ำกัน')
if ins_b or ins_p:
    for key, ins in (('"beds":{', ins_b), ('"wb192":{"p":{', ins_p)):
        if not ins: continue
        if body.count(key) != 1: raise SystemExit('หยุด: หาตำแหน่งแทรกไม่ได้ ' + key)
        body = body.replace(key, key + ins)
    M2 = json.loads(body)
    if set(M2['beds']) - set(BD) - set(ZB) or set(M2['wb192']['p']) - set(PW) - set(ZB) or any(z not in M2['beds'] or z not in M2['wb192']['p'] for z in ZB): raise SystemExit('หยุด: แทรกรายการแล้วผลไม่ตรง')
    bn = [b[0] for b in M2['beds'].values()]
    if len(set(bn)) != len(bn): raise SystemExit('หยุด: ลูปบรรยากาศซ้ำกัน')
    s = s[:i] + body + s[j:]; open(pi, 'w', encoding='utf8').write(s)
print('index.html: รายการชุดเสียงประจำ เพิ่มลูปบรรยากาศ', ins_b.count('":['), 'เขต เพิ่มเสียงชนผนัง', ins_p.count('":[['), 'เขต')
print('ตรวจผ่าน')
