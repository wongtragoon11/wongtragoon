#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 1: เสียงแชทและเสียงผู้เล่นเข้าออกที่ผู้บงการเลือกเองจากหน้าฟังเลือก (12 ธ.ค. 2569 13:52 สั่ง "ลงเว็บอันนี้ก่อนเลย")
# ใช้: python3 -I build222c.py index.html-รอบ221 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟัง(aud)
#  ฝัง 9 เสียงในชุดเสียงหลัก sfxpack แบบรอบ 209 ถึง 221 (ไม่แตะไฟล์ .bin ผู้เล่นไม่ต้องโหลดชุดเสียงใหม่)
#  ผูกหน้าที่เสียงผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเดิมของรอบ 189 อ่านเอง) หน้าที่ใหม่ chatt = ส่งข้อความติดต่อทีมงาน (เดิมใช้ chatp ร่วมกับส่งข้อความส่วนตัว)
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD = sys.argv[1:5]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
# หน้าที่ -> (ชื่อในเกม, ไฟล์ฟังที่ผู้บงการเลือก, ชื่อไฟล์ต้นฉบับ, คำอธิบาย)
PICK = {'plon': ('r_lnon_1', 'on_1', 'online', 'ผู้เล่นคนอื่นเข้าเกม'), 'ploff': ('r_lnoff_1', 'off_1', 'offline', 'ผู้เล่นคนอื่นออกจากเกม'),
 'chat': ('r_lnsw_1', 'sw_2', 'gnsubmitted', 'ส่งข้อความแชทโลก'), 'chatin': ('r_lnrw_1', 'rw_3', 'received', 'ได้รับข้อความแชทโลก'),
 'chatm': ('r_lnsm_1', 'sm_5', 'notify_text4', 'ส่งข้อความแชทแผนที่'), 'chatinm': ('r_lnrm_1', 'rm_5', 'notify6', 'ได้รับข้อความแชทแผนที่'),
 'chatp': ('r_lnsp_1', 'sp_5', 'notify_bigbang', 'ส่งข้อความส่วนตัว'), 'chatinp': ('r_lnrp_1', 'rp_2', 'pm2', 'ได้รับข้อความส่วนตัว'),
 'chatt': ('r_lnst_1', 'st_7', 'attention', 'ส่งข้อความติดต่อทีมงาน')}
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8'))
for r, (n, f, src, d) in PICK.items():
    k, no = f.split('_'); hit = [x for x in MAP[k] if x[0] == int(no)]
    if len(hit) != 1 or hit[0][1] != src: raise SystemExit('หยุด: ไฟล์ฟัง %s ไม่ใช่ %s' % (f, src))
if len(set(v[0] for v in PICK.values())) != 9 or len(set(v[2] for v in PICK.values())) != 9: raise SystemExit('หยุด: เสียงซ้ำกัน')
# เลขรุ่น
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or not int(BNO) > int(m[0]): raise SystemExit('หยุด: เลขรุ่น')
one('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % BNO)
# ชุดเสียงหลัก sfxpack (ต่อท้าย ไม่แตะของเดิม)
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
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
if len(P1) != len(P0) + 9 or any(P1[x] != P0[x] for x in P0) or any(P1[x] != ADD[x] for x in ADD): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
s = s[:i] + body + s[j:]
# ที่มา KNBY (เมนูคลังเสียงผู้พัฒนาเท่านั้น ผู้เล่นไม่เห็น) และจำนวนไฟล์
CR = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ผู้บงการฟังแล้วเลือกเองเป็นเสียง%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(v[0], ensure_ascii=False) + ':' + json.dumps(CR % (v[2], v[3]), ensure_ascii=False) + ',' for v in PICK.values()))
mt = re.findall(r'const KN_TOTAL=(\d+),', s)
if len(mt) != 1: raise SystemExit('หยุด: KN_TOTAL')
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222: เสียงแชทและเสียงผู้เล่นเข้าออก 9 ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + 9))
# ผูกหน้าที่เสียงผ่านข้อมูล knb ของรายการ sfx189
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j]: raise SystemExit('หยุด: sfx189 เขียนกลับไม่ตรง')
OLDK = {r: man['knb'].get(r) for r in PICK}
for r, v in PICK.items():
    if r not in ('chatt', 'plon', 'ploff'): man['knb'][r] = [v[0]]
man['c222'] = {'roles': {r: v[0] for r, v in PICK.items()}, 'old': {r: OLDK[r] for r in PICK if r not in ('chatt', 'plon', 'ploff')}}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
# หน้าที่ใหม่ chatt (แก้ที่ต้นฉบับ ตารางละหนึ่งที่)
one("chatp:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatinm:", "chatp:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatt:{bus:'ui',mode:'short',cap:2.5,vol:1,urls:[]},chatinm:")
one("chatp:['chs_p'],chatin:['chi_w']", "chatp:['chs_p'],chatt:['r_lnst_1'],chatin:['chi_w']")
one("chatp:'nchs',", "chatp:'nchs',chatt:'nchs',")
one("chat(in)?[mp]?)$/.test(r)?1:0", "chat(in)?[mpt]?)$/.test(r)?1:0")
one("'chatp','chatin','chatinm','chatinp','notify','login','register','online'", "'chatp','chatt','chatin','chatinm','chatinp','notify','login','register','online'")
one("chatp:'ส่งข้อความส่วนตัว',", "chatp:'ส่งข้อความส่วนตัว',chatt:'ส่งข้อความติดต่อทีมงาน',")
one("AU.play('chatp',1)}catch(e){}try{histPush('[ถึงทีมงาน] '+m)}", "AU.play('chatt',1)}catch(e){}try{histPush('[ถึงทีมงาน] '+m)}")
# หน้าที่ใหม่ plon ploff = ผู้เล่นคนอื่นเข้าและออกจากเกม (เดิมใช้ online ร่วมกับอินเทอร์เน็ตกลับมา และ logout ร่วมกับออกจากเกม F10 ของเราเอง ตามคำสั่งรอบ 138) online offline logout คงเสียงเดิมทุกอย่าง
one('online:{bus:\'ui\',mode:\'short\',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/alarms/beep_short_double.ogg"]},', 'online:{bus:\'ui\',mode:\'short\',cap:2.5,vol:0.8,urls:["https://actions.google.com/sounds/v1/alarms/beep_short_double.ogg"]},plon:{bus:\'ui\',mode:\'short\',cap:2.5,vol:0.8,urls:[]},ploff:{bus:\'ui\',mode:\'short\',cap:2.5,vol:0.8,urls:[]},')
one("online:['bellnote'],offline:['tp_out'],", "online:['bellnote'],offline:['tp_out'],plon:['r_lnon_1'],ploff:['r_lnoff_1'],")
one("online:'nnet',offline:'nnet',", "online:'nnet',offline:'nnet',plon:'nnet',ploff:'nlog',")
one("'register','online','offline','logout'", "'register','online','offline','logout','plon','ploff'")
one("online:'อินเทอร์เน็ตกลับมา',offline:'อินเทอร์เน็ตหลุด',logout:'ออกจากเกม (F10)',", "online:'อินเทอร์เน็ตกลับมา',offline:'อินเทอร์เน็ตหลุด',logout:'ออกจากเกม (F10)',plon:'ผู้เล่นคนอื่นเข้าเกม',ploff:'ผู้เล่นคนอื่นออกจากเกม',")
one("if(by.on.length)AU.play('online',.5);if(by.off.length){if(by.on.length)setTimeout(()=>{try{AU.play('logout',.6)}catch(e){}},700);else AU.play('logout',.6)}", "if(by.on.length)AU.play('plon',.5);if(by.off.length){if(by.on.length)setTimeout(()=>{try{AU.play('ploff',.6)}catch(e){}},700);else AU.play('ploff',.6)}")
# บล็อกรอบ 222 ส่วนที่ 1 ต่อท้ายตัวเกม
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 221) ===== */\n'
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 221')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกรอบ 221 ไม่ใช่ท้ายตัวเกม')
blk = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222c.js'), encoding='utf8').read()
blk = blk.replace('__ROLES__', json.dumps({r: v[0] for r, v in PICK.items()}))
s = s[:k] + blk + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok chat222', BNO, {r: v[0] for r, v in PICK.items()})
