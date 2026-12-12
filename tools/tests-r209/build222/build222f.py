#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 5: เสียงอัปเดตเกม คู่มือ และระบบ 10 เสียงที่ผู้บงการฟังแล้วเลือกเอง (12 ธ.ค. 2569 14:51 จากหน้าฟังเลือกชุดที่ 3)
# ใช้: python3 -I build222f.py index.html-รอบ222ส่วนที่4 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟังชุดที่3(aud3)
#  ฝัง 10 เสียงในชุดเสียงหลัก แก้ที่ต้นฉบับ: เสียงนับถอยหลังและเสียงบันทึกและรีเซ็ตของตัวรีเซ็ตอัตโนมัติ (รอบ 45)
#  เอาสร้างบัญชีใหม่ออกจาก KN_LOCAL (เดิมเล่นไฟล์ sounds/sounds/start ก่อน) ผูก 6 หน้าที่ผ่านข้อมูล knb ต่อบล็อก r222f.js หลังบล็อกส่วนที่ 4
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD = sys.argv[1:5]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8'))
PICK = {
 'page': ('r_lnpg_1', 'pg_1', 'virandopapel', 'เปิดคู่มือและบันทึกการอัพเดท'),
 'pageflip': ('r_lnpf_1', 'pf_7', 'writespace', 'เปิดหมวดและรายละเอียดในบันทึกการอัพเดท'),
 'bookclose': ('r_lnbk_1', 'bk_2', 'closewoodbox', 'ปิดคู่มือและบันทึกการอัพเดท'),
 'slotset': ('r_lnss_1', 'ss_4', 'colocandogancho', 'ติดตั้งวิชาลงปุ่มตัวเลข'),
 'purge': ('r_lnpu_1', 'pu_7', 'updated', 'ระบบแก้ไขอัตโนมัติแล้ว'),
 'register': ('r_lnrg_1', 'rg_3', 'welcome1', 'สร้างบัญชีใหม่'),
}
UPS = {
 'u60': ('r_lnu6_1', 'up60_9', 'notify_trumpet', 'ประกาศมีการอัปเดตเกม เกมจะรีเซ็ตในอีก 60 วินาที'),
 'ucd': ('r_lnuc_1', 'upcd_8', 'warn3', 'นับถอยหลังก่อนรีเซ็ต 45 30 20 และ 10 วินาที'),
 'uc5': ('r_lnu5_1', 'upc5_8', 'hospitalbipe', 'นับถอยหลังก่อนรีเซ็ต 5 4 3 2 1 วินาที'),
 'usv': ('r_lnus_1', 'upsv_2', 'record', 'กำลังบันทึกและรีเซ็ตเกม'),
}
ALL = dict(list(PICK.items()) + list(UPS.items()))
for r, (n, f, src, d) in ALL.items():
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
for r, (n, f, src, d) in ALL.items():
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
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(v[0], ensure_ascii=False) + ':' + json.dumps(CR % (v[2], v[3]), ensure_ascii=False) + ',' for v in ALL.values()))
mt = re.findall(r'const KN_TOTAL=(\d+),', s)
if len(mt) != 1: raise SystemExit('หยุด: KN_TOTAL')
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222 ส่วนที่ 5: เสียงอัปเดตเกม คู่มือ และระบบ 10 ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + len(ADD)))
one("try{snd18(n<=5?'tap':'gong',n<=5?.6:.7)}catch(e){}",
    "try{if(n===60&&HOOK.eng2)['r_lnuc_1','r_lnu5_1','r_lnus_1'].forEach(x=>HOOK.eng2.want(x));snd18(n===60?'r_lnu6_1':n<=5?'r_lnu5_1':'r_lnuc_1',n<=5?.6:.7)}catch(e){}/* รอบ 222: เสียงที่ผู้บงการเลือกเอง ประกาศ 60 วินาที นับ 45 ถึง 10 และนับ 5 ถึง 1 (เดิม gong และ tap ยังอยู่ในคลัง) ถอดรหัสเสียงที่จะใช้ต่อไว้ตั้งแต่ประกาศแรก */")
one("(async()=>{try{say('กำลังบันทึกและรีเซ็ตเกม',1);save()}catch(e){}",
    "(async()=>{try{snd18('r_lnus_1',.7)}catch(e){}/* รอบ 222: เสียงกำลังบันทึกและรีเซ็ตที่ผู้บงการเลือก (เดิมไม่มีเสียง) */try{say('กำลังบันทึกและรีเซ็ตเกม',1);save()}catch(e){}")
one("const KN_LOCAL={register:1,bosskill:1,die:1,achv:1,starting:1};",
    "const KN_LOCAL={bosskill:1,die:1,achv:1,starting:1};/* รอบ 222: สร้างบัญชีใหม่ใช้เสียงที่ผู้บงการเลือก (ฝังในไฟล์) แทนไฟล์ sounds/sounds/start ไฟล์นั้นยังอยู่ในโฟลเดอร์ ไม่ได้ลบ */")
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j] or 'e222' not in man or 'f222' in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 4')
if any(not man['knb'].get(r) for r in PICK): raise SystemExit('หยุด: ตาราง knb เดิมไม่ครบ')
old = {r: man['knb'].get(r) for r in PICK}
for r, v in PICK.items(): man['knb'][r] = [v[0]]
man['f222'] = {'roles': {r: v[0] for r, v in PICK.items()}, 'old': old, 'up': {k: v[0] for k, v in UPS.items()}, 'upOld': {'u60': 'gong', 'ucd': 'gong', 'uc5': 'tap', 'usv': ''}, 'local': {'register': 'sounds/sounds/start'}}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
B1 = "})()}catch(e){console.error('R222E',e);try{bugLog('รอบ 222','เสียงเมนูและกระเป๋าชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 4')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 4 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222f.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok sys222', BNO)
