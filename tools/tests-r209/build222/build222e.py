#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 4: เสียงเมนู กระเป๋า เงิน แจ้งเตือน และออกจากเกม 11 เสียงที่ผู้บงการฟังแล้วเลือกเอง (12 ธ.ค. 2569 14:36 จากหน้าฟังเลือกชุดที่ 2)
# เสียงเข้าเกม (welcome ตัวเลือก 3 ของชุดที่ 2) ผู้บงการเลือกใหม่ในชุดที่ 4 (15:02) จึงย้ายไปส่วนที่ 6 ไม่ฝังไฟล์ที่ไม่ได้ใช้
# ใช้: python3 -I build222e.py index.html-รอบ222ส่วนที่3 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟังชุดที่2(aud2)
#  ฝัง 12 เสียงในชุดเสียงหลัก ผูกหน้าที่ที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 ต่อบล็อก r222e.js หลังบล็อกส่วนที่ 3
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD = sys.argv[1:5]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8'))
PICK = {
 'button': ('r_lnmb_1', 'mb_1', 'menumove', 'เลื่อนในเมนูและกดเลือก'),
 'open': ('r_lnmo_1', 'mo_3', 'menuopen3', 'เปิดเมนูและหน้าต่าง'),
 'close': ('r_lnmc_1', 'mc_1', 'menuvolta2', 'ปิดเมนู'),
 'toggle': ('r_lntg_1', 'tg_5', 'equipec', 'เปิดปิดตัวเลือก และปุ่มตามสถานการณ์'),
 'bagmove': ('r_lnbm_1', 'bm_5', 'invmover1', 'เลื่อนดูของในกระเป๋า'),
 'pick': ('r_lnpk_1', 'pk_6', 'invput', 'เก็บของเข้ากระเป๋า'),
 'drop': ('r_lndp_1', 'dp_2', 'dragstop', 'ทิ้งของ'),
 'buy': ('r_lnby_1', 'by_5', 'cash_register', 'จ่ายเงินซื้อของและแลกเงิน'),
 'sell': ('r_lnsl_1', 'sl_2', 'coin2', 'ขายของได้เงิน'),
 'notify': ('r_lnnt_1', 'nt_2', 'notify_dingding', 'แจ้งเตือนทั่วไป'),
 'logout': ('r_lnlo_1', 'lo_2', 'gamestop', 'ออกจากเกมด้วย F10'),
}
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
if len({v['b'] for v in ADD.values()}) != len(ADD): raise SystemExit('หยุด: ไฟล์ที่เลือกซ้ำกันเอง')
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ADD[x]) for x in ADD) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(ADD) or any(P1[x] != P0[x] for x in P0) or any(P1[x] != ADD[x] for x in ADD): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
s = s[:i] + body + s[j:]
CR = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ผู้บงการฟังแล้วเลือกเองเป็นเสียง%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(v[0], ensure_ascii=False) + ':' + json.dumps(CR % (v[2], v[3]), ensure_ascii=False) + ',' for v in PICK.values()))
mt = re.findall(r'const KN_TOTAL=(\d+),', s)
if len(mt) != 1: raise SystemExit('หยุด: KN_TOTAL')
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222 ส่วนที่ 4: เสียงเมนู กระเป๋า เงิน แจ้งเตือน ออกจากเกม %d ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + len(ADD), len(ADD)))
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j] or 'd222' not in man or 'e222' in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 3')
if not isinstance(man.get('cur'), dict) or any(not man['knb'].get(r) for r in PICK): raise SystemExit('หยุด: ตาราง knb เดิมไม่ครบ')
old = {r: man['knb'].get(r) for r in PICK}
for r, v in PICK.items(): man['knb'][r] = [v[0]]
man['e222'] = {'roles': {r: v[0] for r, v in PICK.items()}, 'old': old}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
B1 = "})()}catch(e){console.error('R222D',e);try{bugLog('รอบ 222','เสียงกระเป๋าชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 3')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 3 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222e.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok ui222', BNO)
