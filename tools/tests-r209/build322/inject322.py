#!/usr/bin/env python3
# รอบ 322: ฝังเสียงรถไฟฟ้า ประตูร้านสะดวกซื้อ และไฟเลี้ยวที่ผู้บงการเลือก (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio322.py) ลงในชุดเสียงหลัก sfxpack
# และเพิ่มหรือเปลี่ยนที่มาของเสียง (KNBY) กับจำนวนเสียง (KN_TOTAL) ในไฟล์ย่อย src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด (คัดลอกจาก build318/inject318.py)
# เสียงใหม่ 4 ไฟล์ (r_mwrarr_1 r_mwrlvo_1 r_mwrlvi_1 r_mwrin_1) เปลี่ยนไส้ไฟล์ชื่อเดิม 4 ไฟล์ (r_mwrdcl_1 r_mwchime_1 r_mwsdoor_1 r_lncbl_1)
# ใช้: python3 -I tools/tests-r209/build322/inject322.py โฟลเดอร์คลัง   แล้วรัน node build.js   รันซ้ำได้ (หลังรวมสาขาให้รันซ้ำทุกครั้ง)
import sys, os, re, json, base64
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(D, 'snd', 'meta.json'), encoding='utf8')); META = J['meta']; CRED = J['cred']; NAMES = sorted(META)
if len(NAMES) != 8 or set(NAMES) != set(CRED): raise SystemExit('หยุด: รายการเสียงกับที่มาไม่ตรงกัน')
for k in NAMES:
    if not re.fullmatch(r'r_(mwrarr|mwrlvo|mwrlvi|mwrin|mwrdcl|mwchime|mwsdoor|lncbl)_1', k) or not re.fullmatch(r'Freesound เลขเสียง \d+ ชื่อ .+ ผู้บันทึก .+ ใบอนุญาต (CC0|CC BY 4\.0) .* รอบ 322', CRED[k]): raise SystemExit('หยุด: ชื่อหรือที่มาผิดรูป ' + k)
pa = os.path.join(ROOT, 'src', 'game', 'audio-engine.js'); a = open(pa, encoding='utf8').read(); mt = re.findall(r'const KN_TOTAL=(\d+),', a)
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
    a = a.replace('const KN_TOTAL=%d,' % tot, 'const KN_TOTAL=%d,/* รอบ 322: เสียงรถไฟฟ้าที่ผู้บงการเลือก (เพิ่ม %d) */' % (tot + len(new), len(new))); tot += len(new)
if new or chg: open(pa, 'w', encoding='utf8').write(a)
print('audio-engine.js: เพิ่มที่มา', len(new), 'แก้ที่มา', len(chg), 'KN_TOTAL', tot)
pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read(); tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag); j = s.index('</script>', i); P = json.loads(s[i:j])
if json.dumps(P) != s[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
add = 0; rep = 0
for k in NAMES:
    mp3 = open(os.path.join(D, 'snd', k + '.mp3'), 'rb').read(); m = META[k]
    if len(mp3) != m['bytes'] or not (2000 < len(mp3) < 135000) or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
    b64 = base64.b64encode(mp3).decode('ascii'); e = {'b': b64, 'd': '%.3f' % m['d']}
    if m['l']: e['l'] = m['l']
    if any(isinstance(v, dict) and v.get('b') == b64 for n, v in P.items() if n != k): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว ' + k)
    if k not in P: P[k] = e; add += 1
    elif P[k] != e: P[k] = e; rep += 1
if add or rep:
    s = s[:i] + json.dumps(P) + s[j:]

    open(pi, 'w', encoding='utf8').write(s)
print('sfxpack: เพิ่ม', add, 'เปลี่ยน', rep, 'รวม', len(P))
