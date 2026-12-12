#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 8: เสียง 10 หัวข้อที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 6 (12 ธ.ค. 2569 16:30)
#  เรียนวิชาสำเร็จ กินของ ดื่ม ปรุงโอสถสำเร็จ ทิ้งเบ็ด ใส่ปลาลงตู้ หันซ้ายขวา ได้ของหายาก เข้าเขตสำนัก ปีนถึงยอดเขา
#  และ 4 หัวข้อจากหน้าฟังเลือกชุดที่ 7 (16:49) ที่แยกหัวข้อผิดประเภทของชุดที่ 6 มาให้เลือกใหม่: เรียนรู้วิชาจากคัมภีร์ ปีนขึ้นเขา ปีนลงเขา ฟื้นที่ลานเกิด (ตามเพศตัวละคร) วิชารักษาผู้บงการเลือกเสียงเดิม
#  และแยกเสียงผ่านประตูที่ไม่มีเสียงประจำสถานที่ออกจากเสียงเปิดเมนู (ใช้เสียงเปิดประตูจริง)
#  และหน้าฟังเลือกชุดที่ 8 (17:12) เสียงที่ลงเว็บแล้วแต่ชื่อไฟล์ผิดประเภท 13 หัวข้อ: ถอดอาวุธแยกจากถอดเกราะ สวมเกราะหนัก กินโอสถ ทะลวงล้มเหลว (คืนเสียงเดิม) หน้าหนังสือ ปิดคู่มือ
#   ติดตั้งวิชา (ฝังวิญญาณแยกไปใช้เสียงกลอนโลหะเดิม) เปิดปิดตัวเลือก ทิ้งของ ส่งแชทแผนที่ ส่งข้อความส่วนตัว (คืนเสียงเดิม) นับถอยหลัง 5 ถึง 1
# ใช้: python3 -I build222i.py index.html-รอบ222ส่วนที่7 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟังชุดที่6(aud6 จาก extract222i.py) โฟลเดอร์ไฟล์ฟังชุดที่7(aud7) โฟลเดอร์ไฟล์ฟังชุดที่8(aud8 จาก audition222j.py)
#  ฝัง 10 เสียงในชุดเสียงหลัก แก้ที่ต้นฉบับ: SEQ.eat SEQ.sip SEQ.brew SEQ.rod SEQ.tankput เหลือเสียงที่เลือกเสียงเดียว
#  เอา learn sectenter summit rare ออกจาก INSBIND (เดิมเล่นทำนองเครื่องดนตรีจีน ทำนองยังอยู่ในเมนูดนตรีของผู้พัฒนา)
#  ผูก 10 หน้าที่ผ่านข้อมูล knb ต่อบล็อก r222i.js หลังบล็อกส่วนที่ 7
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD, AUD7, AUD8 = sys.argv[1:7]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8')); MAP7 = json.load(open(os.path.join(AUD7, 'map.json'), encoding='utf8')); MAP8 = json.load(open(os.path.join(AUD8, 'map.json'), encoding='utf8'))
# หน้าที่: (ไฟล์ในเกม, ไฟล์ฟัง, ชื่อไฟล์ต้นฉบับ, ใช้ตอน)
PICK = {
 'learn': ('r_lnle_1', 'ln_2', 'questfinished', 'เรียนวิชาสำเร็จ'),
 'eat': ('r_lnea_1', 'et_1', 'eat_apple', 'กินผลไม้ สมุนไพร และของกิน'),
 'sip': ('r_lndw_1', 'dk_2', 'drink2', 'ดื่มน้ำค้างวิญญาณและเครื่องดื่ม'),
 'brew': ('r_lnbw_1', 'br_4', 'boiling4', 'ปรุงโอสถสำเร็จ'),
 'rod': ('r_lnrc_1', 'rd_1', 'fishcast', 'ทิ้งเบ็ดลงน้ำ'),
 'tankput': ('r_lnft_1', 'tk_5', 'fishsplash3', 'ใส่ปลาลงตู้ปลา'),
 'whoosh': ('r_lntn_1', 'tn_1', 'turn', 'หันซ้ายขวา'),
 'rare': ('r_lnra_1', 'rr_7', 'chime', 'ได้ของหายาก'),
 'sectenter': ('r_lnse_1', 'se_1', 'safezoneenter', 'เข้าเขตสำนัก หุบเขาโอสถ หรืออาราม'),
 'summit': ('r_lnmt_1', 'sm_1', 'windandbirds', 'ปีนถึงยอดเขา'),
 'scroll': ('r_lnsc_1', '7sc_6', 'drawpaper', 'เรียนรู้วิชาจากคัมภีร์และรับส่งภารกิจ'),
 'climbup': ('r_lncu_1', '7cu_3', 'rocksstep1', 'ปีนขึ้นเขา'),
 'climbdn': ('r_lncd_1', '7cd_1', 'ledgeland', 'ปีนลงเขา'),
 'revive': ('r_lnrv_1', '7rv_4', 'gasp_m', 'ฟื้นที่ลานเกิด ตัวละครชาย'),
}
XTRA = {'revivef': ('r_lnrf_1', '7rv_5', 'gasp_f', 'ฟื้นที่ลานเกิด ตัวละครหญิง')}
PICK8 = {
 'unequip': ('r_lngs_1', '8uw_1', 'getsword', 'ถอดอาวุธ เก็บกระบี่'),
 'wearh': ('r_lnvh_1', '8wh_1', 'wearvest', 'สวมเกราะเหล็ก หยก เกล็ด หรือศิลา'),
 'potion': ('r_lnpl_1', '8po_3', 'drawsleeping_pill', 'กินโอสถ'),
 'pageflip': ('r_lnpp_1', '8pf_1', 'getpaper', 'เปิดหมวดและรายละเอียดในบันทึกการอัพเดท'),
 'bookclose': ('r_lnbb_1', '8bk_1', 'getbook', 'ปิดคู่มือและบันทึกการอัพเดท'),
 'slotset': ('r_lnsx_1', '8ss_3', 'invselect', 'ติดตั้งวิชาลงปุ่มตัวเลข'),
 'toggle': ('r_lntt_1', '8tg_3', 'bufferswitch', 'เปิดปิดตัวเลือก และปุ่มตามสถานการณ์'),
 'drop': ('r_lndd_1', '8dp_1', 'delivery_drop', 'ทิ้งของ'),
 'chatm': ('r_lncm_1', '8cm_1', 'gnpub', 'ส่งข้อความแชทแผนที่'),
}
XTRA8 = {'unwear': ('r_lnrj_1', '8ug_1', 'removejacket', 'ถอดเกราะ เสื้อผ้า และเครื่องประดับ'), 'reset5': ('r_lncl_1', '8c5_2', 'clock1', 'นับถอยหลัง 5 ถึง 1 วินาทีก่อนรีเซ็ตเกม')}
REVERT = {'brkfail': 'r_fizzle_1', 'chatp': 'r_chs_p_1'}
NOINS = ['learn', 'sectenter', 'summit', 'rare', 'revive']
SEQN = {'eat': .85, 'sip': .85, 'brew': .8, 'rod': .8, 'tankput': .8}
ALL = dict(list(PICK.items()) + list(XTRA.items()) + list(PICK8.items()) + list(XTRA8.items()))
def fpath(f): return os.path.join({'7': AUD7, '8': AUD8}[f[0]], f[1:] + '.mp3') if f[0] in '78' else os.path.join(AUD, f + '.mp3')
for r, (n, f, src, d) in ALL.items():
    k, no = f.lstrip('78').split('_'); hit = [x for x in {'7': MAP7, '8': MAP8}.get(f[0], MAP)[k] if x[0] == int(no)]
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
    if n in P0 or ('"%s"' % n) in s: raise SystemExit('หยุด: ชื่อซ้ำ ' + n)
    p = fpath(f); b = open(p, 'rb').read()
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
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222 ส่วนที่ 8: เสียงเรียนวิชา กิน ดื่ม ปรุงโอสถ ตกปลา หันตัว ของหายาก เข้าเขตสำนัก ยอดเขา ปีนเขา ฟื้นที่ลานเกิด %d ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + len(ADD), len(ADD)))
# ลำดับเสียง SEQ แก้ที่ต้นฉบับ (เดิมหลายจังหวะ ไฟล์เดิมยังอยู่ในคลัง)
SEQOLD = {'eat': "eat:[['eat',.85,0]],", 'sip': "sip:[['sipw',.85,0],['ahh',.6,1.9]],", 'brew': "brew:[['pourw',.65,0],['MetalPot2',.45,1.6],['potionfx',.55,2.1]],",
 'rod': "rod:[['swish',.6,0],['plop',.55,.5]],", 'tankput': "tankput:[['pour',.55,0],['wade',.45,.7]],"}
SEQTH = {'eat': 'กิน', 'sip': 'ดื่ม (เดิมจิบน้ำแล้วถอนใจ)', 'brew': 'ปรุงโอสถสำเร็จ (เดิมรินน้ำ หม้อกระทบ เสียงโอสถ)', 'rod': 'ทิ้งเบ็ด (เดิมเหวี่ยงสายแล้วตกน้ำ)', 'tankput': 'ใส่ปลาลงตู้ (เดิมรินน้ำแล้วน้ำกระเพื่อม)'}
blk = "potion:[['r_lnpo_1',.85,0]],/* รอบ 222: เสียงกินโอสถที่ผู้บงการเลือกเอง (เดิมสามจังหวะ cork drink recharge ไฟล์ยังอยู่ในคลัง) */" + ''.join(SEQOLD[k] for k in ['eat', 'sip', 'brew', 'rod', 'tankput'])
one(blk, "potion:[['r_lnpl_1',.85,0]],/* รอบ 222: เสียงกินโอสถที่ผู้บงการเลือกเอง ส่วนที่ 8 เปลี่ยนจากเสียงดื่มกระป๋องเป็นเสียงยาเม็ดตามประเภท (เดิมสามจังหวะ cork drink recharge และ r_lnpo_1 ไฟล์ยังอยู่ในคลัง) */"
    + ''.join("%s:[['%s',%s,0]]," % (k, PICK[k][0], ('%g' % SEQN[k]).lstrip('0')) for k in ['eat', 'sip', 'brew', 'rod', 'tankput'])
    + "/* รอบ 222 ส่วนที่ 8: เสียง" + ' '.join(SEQTH[k] for k in ['eat', 'sip', 'brew', 'rod', 'tankput']) + ' ผู้บงการเลือกเองเสียงเดียว ไฟล์เดิมยังอยู่ในคลัง */'
    + "revive:[['r_lnrv_1',.85,0]],revivef:[['r_lnrf_1',.85,0]],/* รอบ 222 ส่วนที่ 8: ฟื้นที่ลานเกิด เสียงหายใจเฮือกตามเพศตัวละครที่ผู้บงการเลือกเอง (เดิมทำนองระฆังกับขลุ่ยเซียว) */"
    + "unwear:[['r_lnrj_1',.85,0]],/* รอบ 222 ส่วนที่ 8: ถอดเกราะ เสื้อผ้า และเครื่องประดับ แยกจากถอดอาวุธ (เดิมใช้เสียงถอดหมวกร่วมกัน) */soulset:[['MetalLatch',.85,0]],/* รอบ 222 ส่วนที่ 8: ฝังวิญญาณแยกจากติดตั้งวิชา ใช้เสียงกลอนโลหะลงช่องที่ออกแบบไว้รอบ 192 */")
# ทำนองเครื่องดนตรีจีนของ 4 เหตุการณ์ เปลี่ยนเป็นเสียงที่ผู้บงการเลือก (แบบเดียวกับเลื่อนขั้นในส่วนที่ 6)
INS0 = "const INSBIND=[['learn','learn'],/* รอบ 222: เลื่อนขั้นเลิกผูกทำนองเครื่องดนตรีจีน ผู้บงการเลือกเสียงบันทึกจริงแทน (ทำนองยังอยู่ในเมนูดนตรีโบราณ และชุดเสียงอื่นที่ใช้ชุด levelup ยังเหมือนเดิม) */['sectenter','sectenter'],['bossSpawn','bossSpawn'],['arena','gong'],['gong','gong'],['horn','gong'],['fly','fly'],['summit','summit'],['medstart','medstart'],['bossnear','bossnear'],['heartbeat','heartbeat'],['revive','revive'],['rare','rare']];"
one(INS0, "const INSBIND=[/* รอบ 222: เลื่อนขั้นเลิกผูกทำนองเครื่องดนตรีจีน ผู้บงการเลือกเสียงบันทึกจริงแทน (ทำนองยังอยู่ในเมนูดนตรีโบราณ และชุดเสียงอื่นที่ใช้ชุด levelup ยังเหมือนเดิม) *//* รอบ 222 ส่วนที่ 8: เรียนวิชาสำเร็จ เข้าเขตสำนัก ปีนถึงยอดเขา ได้ของหายาก เลิกผูกทำนองเช่นกัน ผู้บงการเลือกเสียงบันทึกจริงแทน (ทำนองยังฟังได้ในเมนูดนตรีของผู้พัฒนา) */['bossSpawn','bossSpawn'],['arena','gong'],['gong','gong'],['horn','gong'],['fly','fly'],['medstart','medstart'],['bossnear','bossnear'],['heartbeat','heartbeat']];/* รอบ 222 ส่วนที่ 8: ฟื้นที่ลานเกิดเลิกผูกทำนองด้วย ใช้เสียงหายใจเฮือกตามเพศตัวละคร */")
# ฟื้นที่ลานเกิด: ตัวละครหญิงใช้เสียงผู้หญิง (หน้าฟังชุดที่ 7 บอกผู้บงการไว้แล้ว) รหัสให้คนรอบตัวได้ยินแยกเป็น rsp (ชาย) frsp (หญิง)
#  รหัส rev เดิมยังใช้กับนอนพักตื่นและทารกวิญญาณหนีออกจากร่าง จึงตรึงเสียงที่คนรอบตัวได้ยินของ rev ไว้ที่ไฟล์เดิม r_q9n44x_1 (เหมือนก่อนรอบนี้ทุกอย่าง)
one("let r=x[1]==='login'&&window.__NEWACC?'register':x[1];", "let r=x[1]==='login'&&window.__NEWACC?'register':x[1]==='revive'&&typeof window.__VXF142==='function'&&window.__VXF142()?'revivef':x[1]==='unequip'&&typeof window.__UQW222==='function'&&!window.__UQW222(t)?'unwear':x[1];/* รอบ 222 ส่วนที่ 8: ฟื้นที่ลานเกิด ตัวละครหญิงใช้เสียงผู้หญิง ถอดของที่ไม่ใช่อาวุธใช้เสียงถอดเกราะและเสื้อผ้า */")
one("[/^ถอด/,'unequip']", "[/^ถอด(?!วิญญาณ|รหัส|เสียง)/,'unequip']")
one("try{sfx('slotset')}catch(e){}/* รอบ 192: ฝังวิญญาณ = เสียงกลอนโลหะลงช่อง */", "try{sfx('soulset')}catch(e){}/* รอบ 192: ฝังวิญญาณ = เสียงกลอนโลหะลงช่อง รอบ 222 ส่วนที่ 8: แยกจากเสียงติดตั้งวิชาลงปุ่ม */")
one("['r_lnuc_1','r_lnu5_1','r_lnus_1'].forEach(x=>HOOK.eng2.want(x));snd18(n===60?'r_lnu6_1':n<=5?'r_lnu5_1':'r_lnuc_1',n<=5?.6:.7)}catch(e){}", "['r_lnuc_1','r_lncl_1','r_lnus_1'].forEach(x=>HOOK.eng2.want(x));snd18(n===60?'r_lnu6_1':n<=5?'r_lncl_1':'r_lnuc_1',n<=5?.6:.7)}catch(e){}/* รอบ 222 ส่วนที่ 8: นับ 5 ถึง 1 เปลี่ยนเป็นเสียงนาฬิกาเดินที่ผู้บงการเลือก (r_lnu5_1 ยังอยู่ในคลัง) */")
# ตารางของบล็อกรอบ 222 ส่วนก่อนหน้า ให้ตรงกับเสียงที่ผู้บงการเลือกใหม่ (ไม่อย่างนั้นตัวซ่อมของส่วนก่อนผูกเสียงผิดประเภทคืน)
one('"chatm": "r_lnsm_1"', '"chatm": "r_lncm_1"'); one('"chatp": "r_lnsp_1"', '"chatp": "r_chs_p_1"')
one("const P={button:'r_lnmb_1',open:'r_lnmo_1',close:'r_lnmc_1',toggle:'r_lntg_1',bagmove:'r_lnbm_1',pick:'r_lnpk_1',drop:'r_lndp_1',", "const P={button:'r_lnmb_1',open:'r_lnmo_1',close:'r_lnmc_1',toggle:'r_lntt_1',bagmove:'r_lnbm_1',pick:'r_lnpk_1',drop:'r_lndd_1',")
one("const P={page:'r_lnpg_1',pageflip:'r_lnpf_1',bookclose:'r_lnbk_1',slotset:'r_lnss_1',", "const P={page:'r_lnpg_1',pageflip:'r_lnpp_1',bookclose:'r_lnbb_1',slotset:'r_lnsx_1',")
one("const UF=['r_lnu6_1','r_lnuc_1','r_lnu5_1','r_lnus_1']", "const UF=['r_lnu6_1','r_lnuc_1','r_lncl_1','r_lnus_1']")
one("const P={equip:'r_lneq_1',unequip:'r_lnuq_1',wear:'r_lnwc_1',wearh:'r_lnwh_1',potion:'r_lnpo_1',absorb:'r_lnab_1',levelup:'r_lnlv_1',brkfail:'r_lnbf_1',", "const P={equip:'r_lneq_1',unequip:'r_lngs_1',wear:'r_lnwc_1',wearh:'r_lnvh_1',potion:'r_lnpl_1',absorb:'r_lnab_1',levelup:'r_lnlv_1',brkfail:'r_fizzle_1',")
one("const SAYM={potion:'drink',eat:'drink',sip:'drink',revive:'rev',", "const SAYM={potion:'pill',eat:'eat',sip:'sip',revive:'rsp',revivef:'frsp',unwear:'eq',")
one("craft:'craft',brew:'craft',rod:'fish',fishget:'fish'", "craft:'cft',brew:'brew',rod:'rod',fishget:'fish'")
one("tankput:'fish'", "tankput:'tank'")
# กฎผู้บงการ (17:44 ย้ำ): ผู้เล่นคนอื่นต้องได้ยินการกระทำของคนอื่น เป็นเสียงเดียวกับเจ้าของการกระทำ (กฎรอบ 21) รหัสที่เคยใช้ร่วมกันหลายการกระทำ (drink craft fish climb)
#  ได้เสียงกลางตายตัว ไม่ใช่เสียงที่เจ้าของได้ยิน จึงแยกรหัสของการกระทำที่เปลี่ยนเสียงในส่วนนี้ รหัสเดิมยังใช้กับผู้ส่งอื่นด้วยเสียงเดิมทุกอย่าง
one("climbup:'climb',climbdn:'climb'", "climbup:'climb',climbdn:'climbd'")
one("case'climbdn':mpAct('climb');", "case'climbdn':mpAct('climbd');")
one("'die','rev','climb'", "'die','rev','rsp','frsp','climb','climbd','eat','sip','pill','brew','cft','rod','tank'")
one("if(cd==='tp'||cd==='tpo'||cd==='die'||cd==='fdie'||cd==='rev'||cd==='mwtp')o.jmp=now;", "if(cd==='tp'||cd==='tpo'||cd==='die'||cd==='fdie'||cd==='rev'||cd==='rsp'||cd==='frsp'||cd==='mwtp')o.jmp=now;")
one("if(C.some(c=>c==='die'||c==='fdie'||c==='tp'||c==='tpo'||c==='rev'||c==='mwtp')){jump=true;o.jmp=now}", "if(C.some(c=>c==='die'||c==='fdie'||c==='tp'||c==='tpo'||c==='rev'||c==='rsp'||c==='frsp'||c==='mwtp')){jump=true;o.jmp=now}")
one("die:'ตาย',rev:'ฟื้น',", "die:'ตาย',rev:'ฟื้น',rsp:'ฟื้นที่ลานเกิด',frsp:'ฟื้นที่ลานเกิด',climbd:'ปีนลงเขา',eat:'กินของ',sip:'ดื่ม',pill:'กินโอสถ',brew:'ปรุงโอสถ',cft:'สร้างของ',rod:'ทิ้งเบ็ด',tank:'ใส่ปลาลงตู้',")
one("rev:[['wake',.55,0]],", "rev:[['r_q9n44x_1',.55,0]],rsp:[['wake',.55,0]],frsp:[['wake',.55,0]],climbd:[['st_stone',.55,0]],eat:[['eat',.6,0]],sip:[['sipw',.6,0]],pill:[['cork',.55,0]],brew:[['pourw',.55,0]],cft:[['anvil',.5,0]],rod:[['swish',.45,0]],tank:[['pour',.5,0]],/* รอบ 222 ส่วนที่ 8: rev ตรึงเสียงเดิม รหัสใหม่ได้เสียงจาก SEQ หรือ KNB ของการกระทำนั้นตอนโหลด (คนรอบตัวได้ยินเสียงเดียวกับเจ้าของ) */")
# ผ่านประตูที่ไม่มีเสียงประจำสถานที่: เดิมใช้เสียงเปิดเมนู แยกเป็นเสียงเปิดประตูจริง (หน้าที่ door)
one("else if(!drD(was.id,nz?nz.id:''))sfx('open');", "else if(!drD(was.id,nz?nz.id:''))sfx('door');/* รอบ 222 ส่วนที่ 8: ประตูที่ไม่มีเสียงประจำสถานที่ใช้เสียงเปิดประตูจริง ไม่ใช่เสียงเปิดเมนู */")
one("case'open':return play('open',.9);", "case'open':return play('open',.9);case'door':mpAct('door');return play('door',.85);/* รอบ 222 ส่วนที่ 8: ผ่านประตูที่ไม่มีเสียงประจำสถานที่ */case'soulset':return seqPlay('soulset',.85)||play('slotset',.85);/* รอบ 222 ส่วนที่ 8: ฝังวิญญาณ */")
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j] or 'h222' not in man or 'i222' in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 7')
KR = list(PICK) + list(PICK8) + list(REVERT)
if any(not man['knb'].get(r) for r in KR): raise SystemExit('หยุด: ตาราง knb เดิมไม่ครบ')
HAVE = {e[0] for e in man['e']} | set(P1)
if any(f not in HAVE for f in list(REVERT.values()) + ['MetalLatch']): raise SystemExit('หยุด: ไฟล์เสียงเดิมที่จะคืนไม่อยู่ในคลัง')
old = {r: man['knb'].get(r) for r in KR}
for r, v in list(PICK.items()) + list(PICK8.items()): man['knb'][r] = [v[0]]
for r, f in REVERT.items(): man['knb'][r] = [f]
man['i222'] = {'roles': {r: v[0] for r, v in list(PICK.items()) + list(PICK8.items())}, 'revert': REVERT, 'old': old, 'noins': NOINS, 'xtra': {r: v[0] for r, v in list(XTRA.items()) + list(XTRA8.items())},
 'seq': {k: SEQOLD[k][len(k) + 1:-1] for k in SEQOLD}, 'src': {v[0]: v[2] for v in ALL.values()}, 'door': 'open -> door', 'act': {'revive': 'rsp', 'revivef': 'frsp', 'rev': 'r_q9n44x_1'}}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
B1 = "})()}catch(e){console.error('R222H',e);try{bugLog('รอบ 222','เสียงล้างขยะและตกปลาชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 7')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 7 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222i.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok r222i', BNO)
