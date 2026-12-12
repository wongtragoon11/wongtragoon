#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 6: เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง เข้าเกม และอินเทอร์เน็ต 13 เสียงที่ผู้บงการฟังแล้วเลือกเอง (12 ธ.ค. 2569 15:02 จากหน้าฟังเลือกชุดที่ 4)
# ใช้: python3 -I build222g.py index.html-รอบ222ส่วนที่5 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟังชุดที่4(aud4)
#  ฝัง 13 เสียงในชุดเสียงหลัก ผูก 13 หน้าที่ผ่านข้อมูล knb แก้ที่ต้นฉบับ: เลื่อนขั้นเลิกผูกทำนองเครื่องดนตรีจีน (INSBIND) ต่อบล็อก r222g.js หลังบล็อกส่วนที่ 5
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD = sys.argv[1:5]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8'))
PICK = {
 'equip': ('r_lneq_1', 'eq_1', 'sworddraw', 'สวมใส่อาวุธ ชักกระบี่'),
 'unequip': ('r_lnuq_1', 'uq_3', 'removehelmet', 'ถอดอาวุธหรือของ'),
 'wear': ('r_lnwc_1', 'wc_9', 'wearwaterproof_vest', 'สวมชุดผ้าหรือชุดหนัง'),
 'wearh': ('r_lnwh_1', 'wh_4', 'wearmedallion', 'สวมเกราะเหล็ก หยก เกล็ด หรือศิลา'),
 'potion': ('r_lnpo_1', 'po_7', 'energydrink', 'กินโอสถ'),
 'absorb': ('r_lnab_1', 'ab_2', 'health_orb_start', 'ดูดซับหินวิญญาณหรือโอสถเพิ่มปราณ'),
 'levelup': ('r_lnlv_1', 'lv_1', 'levelup', 'เลื่อนขั้น'),
 'brkfail': ('r_lnbf_1', 'bf_2', 'wpfail', 'ทะลวงขั้นล้มเหลว'),
 'situp': ('r_lnsu_1', 'su_3', 'stand', 'ลุกจากการนั่งสมาธิ'),
 'shielddown': ('r_lnsd_1', 'sd_1', 'shieldbreak', 'เกราะปราณสลายไป'),
 'login': ('r_lnlg_1', 'li_1', 'welcome2', 'เข้าเกม'),
 'online': ('r_lnio_1', 'on_2', 'notify_pingping', 'อินเทอร์เน็ตของเจ้ากลับมาเชื่อมต่อ'),
 'offline': ('r_lnif_1', 'of_1', 'lostconnection', 'อินเทอร์เน็ตของเจ้าหลุด'),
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
if any(v['b'] == P0[x].get('b') for v in ADD.values() for x in P0 if isinstance(P0[x], dict)): raise SystemExit('หยุด: ไฟล์ที่เลือกซ้ำกับเสียงที่ฝังอยู่แล้ว')
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ADD[x]) for x in ADD) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(ADD) or any(P1[x] != P0[x] for x in P0) or any(P1[x] != ADD[x] for x in ADD): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
s = s[:i] + body + s[j:]
CR = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ผู้บงการฟังแล้วเลือกเองเป็นเสียง%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(v[0], ensure_ascii=False) + ':' + json.dumps(CR % (v[2], v[3]), ensure_ascii=False) + ',' for v in PICK.values()))
mt = re.findall(r'const KN_TOTAL=(\d+),', s)
if len(mt) != 1: raise SystemExit('หยุด: KN_TOTAL')
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222 ส่วนที่ 6: เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง เข้าเกม อินเทอร์เน็ต %d ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + len(ADD), len(ADD)))
one("const INSBIND=[['learn','learn'],['levelup','levelup'],",
    "const INSBIND=[['learn','learn'],/* รอบ 222: เลื่อนขั้นเลิกผูกทำนองเครื่องดนตรีจีน ผู้บงการเลือกเสียงบันทึกจริงแทน (ทำนองยังอยู่ในเมนูดนตรีโบราณ และชุดเสียงอื่นที่ใช้ชุด levelup ยังเหมือนเดิม) */")
one("potion:[['cork',.75,0],['drink',.8,.34],['recharge',.45,1.25]],",
    "potion:[['r_lnpo_1',.85,0]],/* รอบ 222: เสียงกินโอสถที่ผู้บงการเลือกเอง (เดิมสามจังหวะ cork drink recharge ไฟล์ยังอยู่ในคลัง) */")
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j] or 'f222' not in man or 'g222' in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 5')
if any(not man['knb'].get(r) for r in PICK): raise SystemExit('หยุด: ตาราง knb เดิมไม่ครบ')
old = {r: man['knb'].get(r) for r in PICK}
for r, v in PICK.items(): man['knb'][r] = [v[0]]
man['g222'] = {'roles': {r: v[0] for r, v in PICK.items()}, 'old': old, 'ins': {'levelup': 'levelup'}, 'seq': {'potion': [['cork', .75, 0], ['drink', .8, .34], ['recharge', .45, 1.25]]}}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
B1 = "})()}catch(e){console.error('R222F',e);try{bugLog('รอบ 222','เสียงอัปเดตเกมและระบบชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 5')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 5 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222g.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok gear222', BNO)
