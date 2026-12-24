#!/usr/bin/env python3
# รอบ 290: ฝังเสียงเทศกาล 19 ไฟล์ (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio290.py) ลงในชุดเสียงหลัก sfxpack ของ index.html
# และเพิ่มที่มาของเสียง (KNBY) กับจำนวนเสียง (KN_TOTAL) ในไฟล์ย่อย src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด (คัดลอกจาก build266/inject266.py)
# ใช้: python3 -I tools/tests-r209/build290/inject290.py โฟลเดอร์คลัง   แล้วรัน node build.js
# และใส่คำอธิบายเว็บกับบรรทัดบอกเทศกาลบนหน้าเข้าสู่ระบบ (ส่วนของ index.html ที่ไม่ใช่โค้ดเกม)
# รันซ้ำได้: ชื่อที่ฝังแล้วและไฟล์ตรงกันจะตรวจอย่างเดียว ชื่อใหม่ถูกเพิ่ม ชื่อเดิมที่ไฟล์เปลี่ยนถูกแทน
import sys, os, re, json, base64
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(D, 'snd', 'meta.json'), encoding='utf8')); META = J['meta']; CRED = J['cred']; NAMES = sorted(META)
if not NAMES or set(NAMES) != set(CRED): raise SystemExit('หยุด: รายการเสียงกับที่มาไม่ตรงกัน')
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon|sur', r'vive\s*the\s*wi', 'ld']), re.I)
for k in NAMES:
    if NX.search(CRED[k]) or not re.fullmatch(r'r_fs(box|gld|opn|gft|sle|ho|thr|hit|roc|big|crk|chr)_[1-3]', k) or not CRED[k].startswith('Freesound เลขเสียง ') or not re.search(r' ใบอนุญาต (CC0 สาธารณสมบัติ|CC BY 3\.0) ', CRED[k]) or not CRED[k].endswith('รอบ 290'): raise SystemExit('หยุด: ชื่อหรือที่มาผิดรูป ' + k)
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
    a = a.replace('const KN_TOTAL=%d,' % tot, 'const KN_TOTAL=%d,/* รอบ 290: เสียงเทศกาล (เพิ่ม %d) */' % (tot + len(new), len(new))); tot += len(new)
if new or chg: open(pa, 'w', encoding='utf8').write(a)
print('audio-engine.js: เพิ่มที่มา', len(new), 'แก้ที่มา', len(chg), 'KN_TOTAL', tot)
pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read(); tag = '<script type="application/json" id="sfxpack">'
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
# หน้าเว็บส่วนที่ไม่ใช่โค้ดเกม: คำอธิบายเว็บสำหรับลิงก์ที่ส่งต่อกัน และบรรทัดบอกเทศกาลบนหน้าเข้าสู่ระบบ (มีแล้วไม่ใส่ซ้ำ)
DESC = 'เกมออนไลน์โลกเซียนที่เล่นได้ด้วยเสียงทั้งเกม ออกแบบให้ผู้เล่นตาบอดเล่นได้ครบกับ TalkBack และ NVDA เล่นบนหน้าเว็บได้ทันทีทั้งโทรศัพท์และคอมพิวเตอร์'
HEAD = ('<title>มรรคาเซียนออนไลน์</title>\n', '<meta name="description" content="' + DESC + '">\n<meta property="og:type" content="website"><meta property="og:locale" content="th_TH"><meta property="og:site_name" content="มรรคาเซียนออนไลน์"><meta property="og:title" content="มรรคาเซียนออนไลน์ เกมออนไลน์ที่เล่นได้ด้วยเสียง"><meta property="og:description" content="' + DESC + '">\n')
LOG = ('<p id="lmsg" role="alert"></p>\n<label for="l_name">ชื่อตัวละคร</label><input id="l_name" autocomplete="nickname" maxlength="20">', '<p id="lmsg" role="alert"></p>\n<p id="l_fest" hidden data-cal="12-24,12-27,คริสต์มาส;12-28,01-03,ปีใหม่"></p>\n<script>/* รอบ 290: หน้าแรกบอกว่ากำลังมีเทศกาลอะไร วันอยู่ใน data-cal ต้องตรงกับ FCAL ใน festival-system.js (ตัวตรวจตอนเริ่มเกมเทียบให้) ไม่มีเทศกาลไม่แสดงอะไร */try{(()=>{const e=document.getElementById(\'l_fest\'),d=new Date(Date.now()+25200000).toISOString().slice(5,10),c=e.dataset.cal.split(\';\').map(x=>x.split(\',\')).find(x=>x[0]<=x[1]?d>=x[0]&&d<=x[1]:d>=x[0]||d<=x[1]);if(c){e.textContent=\'ตอนนี้ในเกมมีเทศกาล\'+c[2]+\' เข้าเกมรับของขวัญได้ทุกวัน เก็บกล่องของขวัญ ปาหิมะ และจุดพลุกับเพื่อน\';e.hidden=false}})()}catch(e){}</script>\n<label for="l_name">ชื่อตัวละคร</label><input id="l_name" autocomplete="nickname" maxlength="20" aria-describedby="l_fest">')
s = open(pi, encoding='utf8').read(); web = 0
if '<meta name="description"' not in s:
    if s.count(HEAD[0]) != 1: raise SystemExit('หยุด: ไม่พบหัวเว็บหนึ่งที่')
    s = s.replace(HEAD[0], HEAD[0] + HEAD[1]); web += 1
if 'id="l_fest"' not in s:
    if s.count(LOG[0]) != 1: raise SystemExit('หยุด: ไม่พบช่องชื่อบนหน้าเข้าสู่ระบบหนึ่งที่')
    s = s.replace(LOG[0], LOG[1]); web += 1
if s.count(HEAD[1]) != 1 or s.count(LOG[1]) != 1: raise SystemExit('หยุด: ส่วนหน้าเว็บของรอบ 290 ไม่ตรงกับต้นฉบับ')
if web: open(pi, 'w', encoding='utf8').write(s)
print('index.html: ส่วนหน้าเว็บ ใส่เพิ่ม', web)
print('index.html: ฝังเพิ่ม', add, 'แทน', rep, 'ชุดเสียงหลัก', len(P))
if len(P) != tot: raise SystemExit('หยุด: จำนวนเสียงในชุดเสียงหลัก %d ไม่ตรง KN_TOTAL %d' % (len(P), tot))
print('ตรวจผ่าน')
