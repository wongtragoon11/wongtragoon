#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 3: เสียงเปิดและปิดกระเป๋าที่ผู้บงการเลือกเอง (12 ธ.ค. 2569 14:22 เปิดกระเป๋าตัวเลือก 1 = invopen ปิดกระเป๋าตัวเลือก 1 = invclose)
# ใช้: python3 -I build222d.py index.html-รอบ222ส่วนที่2 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟัง(aud)
#  ฝัง 2 เสียงในชุดเสียงหลัก แก้ SEQ.bagopen SEQ.bagclose ที่ต้นฉบับ ผูกหน้าที่สำรองผ่าน knb ต่อบล็อก r222d.js หลังบล็อกส่วนที่ 2
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD = sys.argv[1:5]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8'))
PICK = {'bagopen': ('r_lnbo_1', 'bo_1', 'invopen', 'เปิดกระเป๋า'), 'bagclose': ('r_lnbc_1', 'bc_1', 'invclose', 'ปิดกระเป๋า')}
for r, (n, f, src, d) in PICK.items():
    k, no = f.split('_'); hit = [x for x in MAP[k] if x[0] == int(no)]
    if len(hit) != 1 or hit[0][1] != src: raise SystemExit('หยุด: ไฟล์ฟัง %s ไม่ใช่ %s' % (f, src))
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or not int(BNO) > int(m[0]): raise SystemExit('หยุด: เลขรุ่น')
one('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % BNO)
tag = '<script type="application/json" id="sfxpack">'
i = s.index(tag) + len(tag); j = s.index('</script>', i); body = s[i:j]; P0 = json.loads(body)
def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return round(float(r.stdout.strip()), 3)
ADD = {}
for r, (n, f, src, d) in PICK.items():
    if n in P0: raise SystemExit('หยุด: ชื่อซ้ำ ' + n)
    p = os.path.join(AUD, f + '.mp3'); b = open(p, 'rb').read()
    if b[:3] != b'ID3': raise SystemExit('หยุด: ไม่ใช่ MP3 ' + p)
    ADD[n] = {'b': base64.b64encode(b).decode(), 'd': dur(p)}
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ADD[x]) for x in ADD) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + 2 or any(P1[x] != P0[x] for x in P0) or any(P1[x] != ADD[x] for x in ADD): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
s = s[:i] + body + s[j:]
CR = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ผู้บงการฟังแล้วเลือกเองเป็นเสียง%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(v[0], ensure_ascii=False) + ':' + json.dumps(CR % (v[2], v[3]), ensure_ascii=False) + ',' for v in PICK.values()))
mt = re.findall(r'const KN_TOTAL=(\d+),', s)
if len(mt) != 1: raise SystemExit('หยุด: KN_TOTAL')
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222 ส่วนที่ 3: เสียงเปิดปิดกระเป๋า 2 ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + 2))
one("const SEQ={bagopen:[['r_bagop_2',.85,0]],bagclose:[['r_bagcl_1',.85,0]],", "const SEQ={bagopen:[['r_lnbo_1',.85,0]],bagclose:[['r_lnbc_1',.85,0]],/* รอบ 222: เสียงที่ผู้บงการเลือกเอง (เดิม r_bagop_2 r_bagcl_1 ยังอยู่ในคลัง) */")
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j] or 'v222' not in man or 'd222' in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 2')
old = {r: man['knb'].get(r) for r in PICK}
for r, v in PICK.items(): man['knb'][r] = [v[0]]
man['d222'] = {'roles': {r: v[0] for r, v in PICK.items()}, 'old': old, 'seq': {'bagopen': 'r_bagop_2', 'bagclose': 'r_bagcl_1'}}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
B1 = "})()}catch(e){console.error('R222',e);try{bugLog('รอบ 222','เสียงร้องอสูรชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 2')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 2 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222d.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok bag222', BNO)
