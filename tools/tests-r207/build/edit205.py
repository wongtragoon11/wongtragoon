#!/usr/bin/env python3
# รอบ 205: สคริปต์แก้ index.html ของรอบ 204 เป็นรอบ 205 (เสียงร้านชุดเสียงจริง)
# ใช้: python3 edit205.py ไฟล์รอบ204 ไฟล์ออก เลขรุ่น snd205.js chk205.js entries.json credit.json
# ทุกจุดแทนข้อความที่ต้องพบตามจำนวนที่ระบุพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, json
src, dst, build, sndf, chkf, entf, credf = sys.argv[1:8]
s = open(src, encoding='utf8').read()
ENT = json.load(open(entf, encoding='utf8'))
CRED = json.load(open(credf, encoding='utf8'))
SNDB = open(sndf, encoding='utf8').read().rstrip('\n')
CHKB = open(chkf, encoding='utf8').read().rstrip('\n')
n_edit = 0

def rep(old, new, n=1):
    global s, n_edit
    c = s.count(old)
    if c != n:
        raise SystemExit('หยุด: พบ %d ที่ ต้องการ %d ที่: %r' % (c, n, old[:100]))
    s = s.replace(old, new)
    n_edit += 1

S5N = {'kettle': 2, 'rinse': 2, 'pour': 2, 'fill': 2, 'lid': 4, 'pot': 3, 'serve': 4, 'tap': 3, 'plate': 4, 'drop': 4, 'bell': 1, 'sit': 4, 'tip': 2, 'clap': 2, 'wood': 3, 'dump': 2, 'open': 2, 'close': 2, 'bath': 1, 'bathw': 1, 'crate': 2, 'clay': 2, 'weave': 2, 'scrape': 1, 'boil': 1}
NEWN = ['r_s5%s_%d' % (k, i) for k in S5N for i in range(1, S5N[k] + 1)]
if len(NEWN) != 58 or sorted(NEWN) != sorted(ENT.keys()) or sorted(NEWN) != sorted(CRED.keys()):
    raise SystemExit('หยุด: รายชื่อไฟล์เสียงใหม่ไม่ตรงกับไฟล์ที่สร้าง')
for x in NEWN:
    if ('"%s"' % x) in s or ("'%s'" % x) in s:
        raise SystemExit('หยุด: ชื่อ %s มีอยู่แล้วในไฟล์' % x)
    d = ENT[x]['d']
    if not (0.08 <= d <= 5.2):
        raise SystemExit('หยุด: %s ยาว %s วินาที' % (x, d))
if 'l' not in ENT['r_s5boil_1'] or not (0 < ENT['r_s5boil_1']['l'][0] < ENT['r_s5boil_1']['l'][1] <= ENT['r_s5boil_1']['d']):
    raise SystemExit('หยุด: เสียงน้ำเดือดไม่มีจุดวนที่ถูกต้อง')

# ---------- 0) เลขรุ่น ----------
rep('<meta name="ipo-build" content="1796465840169">', '<meta name="ipo-build" content="%s">' % build)

# ---------- 1) จำนวนเสียงในชุดหลัก ----------
rep("const KN_TOTAL=873,/* รอบ 204: เสียงเท้าก้าวเต็ม 45 ไฟล์ */", "const KN_TOTAL=931,/* รอบ 205: เสียงร้าน 58 ไฟล์ *//* รอบ 204: เสียงเท้าก้าวเต็ม 45 ไฟล์ */")

# ---------- 2) ที่มาของไฟล์ใหม่ ----------
rep('const KNBY={"r_st_dirt_201":', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN) + '"r_st_dirt_201":')

# ---------- 3) ดนตรี: ทำนองของโรงน้ำชาและเมืองหลินเจียง (เดิมตกไปใช้ทำนองหมู่บ้าน) ----------
rep("if(/^bd_/.test(id))return 'indoor';", "if(z&&z.rj)return id==='zrj_tea'?'rjtea':'rjcity';/* รอบ 205: ดาวเหรินเจียน โรงน้ำชาและเมืองหลินเจียงมีทำนองของตัวเอง (เดิมเป็นทำนองหมู่บ้าน) */if(/^bd_/.test(id))return 'indoor';")
rep("   cst:{bpm:84,", "   /* รอบ 205: โรงน้ำชาสมาคม (ช้า เบา ไม่กลบเสียงชงชา) และเมืองหลินเจียง (ตลาดริมแม่น้ำ) */\n"
    "   rjtea:{bpm:64,tr:2,ctr:4,arp:'zheng',al:5,ah:11,mel:'xiao',ml:7,mh:12,bass:'zheng',perc:'muyu',pp:[.2,0,0,0,.16,0,0,0],pe:1,bell:0,dens:.34,gl:.15,vol:.7},\n"
    "   rjcity:{bpm:84,tr:0,ctr:3,arp:'yq',al:6,ah:13,mel:'xiao',ml:8,mh:14,bass:'zheng',perc:'muyu',pp:[.32,0,.2,0,.32,0,.2,0],pe:1,bell:0,dens:.6,gl:.12,vol:.9},\n"
    "   cst:{bpm:84,")
rep("cst:'ลานกว้างใต้เมืองหลวง'};", "cst:'ลานกว้างใต้เมืองหลวง',rjtea:'โรงน้ำชาสมาคม ดาวเหรินเจียน',rjcity:'เมืองหลินเจียง ดาวเหรินเจียน'};")
rep("MUS,musDiag,musMenu,", "MUS,MSTY,musDiag,musMenu,")

# ---------- 4) บล็อกดาวเหรินเจียน: หัวคอมเมนต์รอบ 205 ----------
rep('/* ===== รอบ 202 (5 ธ.ค. 2569 ผู้บงการสั่ง "ทำโลกใหม่ต่อ")',
    '/* ===== รอบ 205 (5 ธ.ค. 2569 ผู้บงการสั่ง "เสียงร้านเอาทุกอย่าง" และ "ต้องเสียงจริง เสียงของนั้นๆ") แก้ที่บล็อกดาวเหรินเจียนเดิม ไม่ห่อทับ\n'
    '   เสียงร้านทุกเสียงเป็นเสียงบันทึกจริงของสิ่งนั้นเอง ไฟล์ใหม่ 58 ไฟล์ (ชุด r_s5 ฝังในชุดเสียงหลัก ที่มาอยู่ใน KNBY) ตาราง SND ใหม่ ตัวเล่น fxs ใหม่ (ซ้ายขวาตามที่นั่งของลูกค้า ขั้นชงชาใหม่ตัดหางเสียงขั้นเก่า)\n'
    '   ที่นั่งของลูกค้า (c.seat) เสียงน้ำเดือดวนต่อเนื่อง (BL blSync) ลูกค้าเคาะถ้วยเมื่อรอนาน (c.tap) ลูกค้าเดินออกมีเสียง ทำนองดนตรีของโรงน้ำชาและเมือง (rjtea rjcity ใน MSTY และ musWant)\n'
    '   ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U อยู่ก่อน Q.T ท้ายบล็อก ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีไฟล์ .bin ใหม่ ===== */\n'
    '/* ===== รอบ 202 (5 ธ.ค. 2569 ผู้บงการสั่ง "ทำโลกใหม่ต่อ")')

# ---------- 5) ตารางเสียงและตัวเล่นเสียงของบล็อก (แทนทั้งชุด) ----------
a = s.index(" /* ---------- เสียง: เล่นเองด้วยหมวดเสียงจริง และส่งรหัสให้คนรอบตัว ---------- */")
endmark = "catch(e){er('เสียง',e)}};"
b = s.index(endmark, a) + len(endmark)
old = s[a:b]
if s.count(old) != 1 or not old.rstrip().endswith(endmark) or old.count('const SND=') != 1 or old.count('const fxs=') != 1 or len(old) > 1400:
    raise SystemExit('หยุด: ชุดตารางเสียงเดิมไม่ตรงรูปแบบที่คาด')
s = s[:a] + SNDB + s[b:]
n_edit += 1

# ---------- 6) ขั้นชงชา: ลวกกาใช้เสียงรินน้ำสั้น รินชาใส่ถ้วยใช้เสียงรินใส่ถ้วย (เดิมสามขั้นใช้เสียงรินน้ำเดียวกัน) ----------
rep("2:{n:'ลวกกาและถ้วย',sn:'pour',ok:'ลวกกาและถ้วยด้วยน้ำร้อนแล้ว'}", "2:{n:'ลวกกาและถ้วย',sn:'rinse',ok:'ลวกกาและถ้วยด้วยน้ำร้อนแล้ว'}")
rep("6:{n:'รินชาใส่ถ้วย',sn:'pour',ok:'รินชาใส่ถ้วยแล้ว'}", "6:{n:'รินชาใส่ถ้วย',sn:'fill',ok:'รินชาใส่ถ้วยแล้ว'}")

# ---------- 7) เหตุการณ์นักเล่านิทาน: ตบไม้ลงบนโต๊ะ (เดิมเสียงคนคุย) ----------
rep("end:'นักเล่านิทานเล่าจบแล้ว ทิปกลับเป็นปกติ',dur:90000,sn:'chat'}", "end:'นักเล่านิทานเล่าจบแล้ว ทิปกลับเป็นปกติ',dur:90000,sn:'clap'}")

# ---------- 8) โรงทำของและงานเก็บเกี่ยว: เสียงตรงกับงาน ----------
rep("const MK={grill:{x:'cook',use:{fish:1,wood:1},sn:'fire',st:2},candy:{x:'cook',use:{peach:2,water:1},sn:'boil',st:2},cup:{x:'pot',use:{clay:3,wood:2},sn:'grind',st:3},basket:{x:'weave',use:{wood:4},sn:'leaf',st:2},bouquet:{x:'florist',use:{bloom:4},sn:'leaf',st:2},fbasket:{x:'florist',use:{bloom:5,basket:1},sn:'leaf',st:3},cloth:{x:'tailor',use:{cocoon:5},sn:'leaf',st:3},robe:{x:'tailor',use:{cloth:2,bloom:3},sn:'snip',st:4},balm:{x:'med',use:{herb:3,water:2},sn:'grind',st:2}};",
    "const MK={grill:{x:'cook',use:{fish:1,wood:1},sn:'flame',st:2},candy:{x:'cook',use:{peach:2,water:1},sn:'simmer',st:2},cup:{x:'pot',use:{clay:3,wood:2},sn:'clay',st:3},basket:{x:'weave',use:{wood:4},sn:'weave',st:2},bouquet:{x:'florist',use:{bloom:4},sn:'flower',st:2},fbasket:{x:'florist',use:{bloom:5,basket:1},sn:'flower',st:3},cloth:{x:'tailor',use:{cocoon:5},sn:'cloth',st:3},robe:{x:'tailor',use:{cloth:2,bloom:3},sn:'snip',st:4},balm:{x:'med',use:{herb:3,water:2},sn:'grind',st:2}};/* รอบ 205: เสียงตรงกับงาน (เดิมย่างปลาใช้เสียงต้มน้ำ ปั้นถ้วยใช้เสียงหินบด สาน ทอ จัดดอกไม้ใช้เสียงธงสะบัด) */")
rep("clay:{st:3,cd:1500,sn:'carry',ok:'ขุดดินเหนียวได้'", "clay:{st:3,cd:1500,sn:'clay',ok:'ขุดดินเหนียวได้'")
rep("peach:{st:2,cd:1300,sn:'leaf',ok:'เก็บลูกท้อได้'", "peach:{st:2,cd:1300,sn:'bush',ok:'เก็บลูกท้อได้'")
rep("herb:{st:2,cd:1300,sn:'leaf',ok:'เก็บสมุนไพรสดได้'", "herb:{st:2,cd:1300,sn:'bush',ok:'เก็บสมุนไพรสดได้'")

# ---------- 9) ชงชา ----------
rep("else say('ยกกาลงตอนน้ำเดือดพอดี',1);fxs('lid');c.rem.shift();return brewNext(c)}", "else say('ยกกาลงตอนน้ำเดือดพอดี',1);fxs('lift',null,'brew');c.rem.shift();blSync();return brewNext(c)}")
rep("if(d===1){c.boil={ready:now+rnd(3000,7000),off:0,cueT:0};fxs('fire');", "if(d===1){c.boil={ready:now+rnd(3000,7000),off:0,cueT:0};fxs('fire',null,'brew');")
rep("fxs(STEP[d].sn);c.rem.shift();say(STEP[d].ok,1);brewNext(c)}", "fxs(STEP[d].sn,null,'brew');c.rem.shift();say(STEP[d].ok,1);brewNext(c)}")
rep("c.st='ord';say('พลาดครบสามครั้ง ชากานี้เสีย ต้องเริ่มชงใหม่ด้วยของชุดใหม่',1);return front(1)}", "c.st='ord';fxs('dump',null,'brew');blSync();say('พลาดครบสามครั้ง ชากานี้เสีย ต้องเริ่มชงใหม่ด้วยของชุดใหม่',1);return front(1)}")
rep("if(x.a==='redo'){c.used=0;c.rem=REC[c.rec].s.slice();c.boil=null;c.mist=0;c.st='ord';say('เทชากานี้ทิ้งแล้ว กด 2 เพื่อเริ่มชงใหม่',1);return front(1)}",
    "if(x.a==='redo'){c.used=0;c.rem=REC[c.rec].s.slice();c.boil=null;c.mist=0;c.st='ord';fxs('dump',null,'brew');blSync();say('เทชากานี้ทิ้งแล้ว กด 2 เพื่อเริ่มชงใหม่',1);return front(1)}")
rep("const brewNext=c=>{if(!c.rem.length){c.st='ready';fxs('cup');", "const brewNext=c=>{if(!c.rem.length){c.st='ready';fxs('pot',null,'brew',brewTail(),1);")

# ---------- 10) เสิร์ฟ: วางถ้วยที่โต๊ะลูกค้า เหรียญ เหรียญทิป ลูกค้าจิบชา ดังจากที่นั่งของลูกค้า ----------
rep("o.served=Math.min(1e9,o.served+1);fxs('cup');fxs('coin');", "o.served=Math.min(1e9,o.served+1);{const sp=seatPan(c);fxs('serve',sp,'brew');if(tip>0)fxs(stars===5&&SES.streak>=2?'tip2':'tip',sp);fxs('sip',sp)}")

# ---------- 11) ลูกค้า: เข้าร้าน (ที่นั่ง) เคาะถ้วยเมื่อรอนาน เดินออก ----------
rep("boil:null,reg:rg?1:0};SES.cust.push(c);fxs('bell');", "boil:null,reg:rg?1:0,seat:seatFree(),tap:0};SES.cust.push(c);fxs('enter',seatPan(c));")
rep("if(c.st==='brew'&&c.boil&&!c.boil.off&&now>=c.boil.ready&&now-c.boil.cueT>2600){c.boil.cueT=now;fxs('boil')}",
    "if(!c.tap&&c.w>c.pat*.6&&now-tapT>1500){c.tap=1;tapT=now;fxs('tap',seatPan(c))}/* รอบ 205: เสียงน้ำเดือดย้ายไปเป็นเสียงวนต่อเนื่อง (blSync) ลูกค้าที่รอเกิน 6 ใน 10 ของความอดทน (เสิร์ฟหลังจากนี้เสียดาวหนึ่งดวง) เคาะถ้วยกับโต๊ะหนึ่งครั้ง */")
rep("SES.walk++;SES.streak=0;o.rep=Math.max(0,o.rep-1);say(PER[c.per]+'รอนานเกินไป เดินออกจากแผง ชื่อเสียงลด');",
    "SES.walk++;SES.streak=0;o.rep=Math.max(0,o.rep-1);fxs('leave',seatPan(c));say(PER[c.per]+'รอนานเกินไป เดินออกจากแผง ชื่อเสียงลด');")
rep("SES.cust.splice(SES.cust.indexOf(c),1);SES.walk++;SES.streak=0;const o=D();o.rep=Math.max(0,o.rep-1);say('จดผิด '",
    "SES.cust.splice(SES.cust.indexOf(c),1);SES.walk++;SES.streak=0;const o=D();o.rep=Math.max(0,o.rep-1);fxs('leave',seatPan(c));say('จดผิด '")
rep("if(k===c.rec){c.st='ord';fxs('paper');", "if(k===c.rec){c.st='ord';fxs('write');")

# ---------- 12) แผง: เปิด ขยาย สั่งของมาส่ง ประดับดอกไม้ เติมฟืน ----------
rep("if(p.deco>0)p.deco--;fxs('coin');try{save()}catch(e){}say('เปิดแผงแล้ว", "if(p.deco>0)p.deco--;fxs('open');try{save()}catch(e){}say('เปิดแผงแล้ว")
rep("p.cash-=UPG[u2][0];p.up=u2+1;fxs('carry');fxs('coin');", "p.cash-=UPG[u2][0];p.up=u2+1;fxs('build');")
rep("if(SES)SES.extra+=n2.cost;fxs('coin');say('ของมาส่งครบแล้ว", "if(SES)SES.extra+=n2.cost;fxs('deliver');say('ของมาส่งครบแล้ว")
rep("p.g.bouquet--;p.deco+=3;fxs('leaf');", "p.g.bouquet--;p.deco+=3;fxs('flower');")
rep("p.g.wood-=a;p.stock.coal+=a;fxs('carry');", "p.g.wood-=a;p.stock.coal+=a;fxs('timber');")

# ---------- 13) กิจการและงานในเมือง ----------
rep("if(L.k==='bath'){fxs('splash');fxs('pour')}", "if(L.k==='bath')fxs('bath')", 2)
rep("p.job={k:'port',pay:24};fxs('carry');", "p.job={k:'port',pay:24};fxs('crate');")
rep("if(x.a==='drop'){p.job=null;fxs('carry');shut();return say('วางลังคืนแล้ว", "if(x.a==='drop'){p.job=null;fxs('crate');shut();return say('วางลังคืนแล้ว")
rep("o.job=null;earn(o,pay);fxs('carry');fxs('coin');", "o.job=null;earn(o,pay);fxs('crate');fxs('coin');")
rep("try{save()}catch(e){}fxs('carry');", "try{save()}catch(e){}fxs('crate');")
if s.count("fxs('carry')") != 0 or s.count("fxs('cup')") != 0:
    raise SystemExit('หยุด: ยังมีจุดที่เรียกเสียงชุดเก่า carry หรือ cup')

# ---------- 14) ปิดแผง: หยุดเสียงน้ำเดือด และเสียงเลื่อนบานไม้ปิดแผงเมื่อเจ้ายังอยู่ในโรงน้ำชา ----------
rep("const sesEnd=why=>{try{if(!SES)return;const s=SES;SES=null;", "const sesEnd=why=>{try{if(!SES)return;const s=SES;SES=null;blStop();{const z=zNow();if(z&&z.id===ZT)fxs('close')}")

# ---------- 15) ตัวเดินเวลาทุกครึ่งวินาที: เตรียมเสียงล่วงหน้า เสียงน้ำเดือด ----------
rep("setInterval(()=>{try{const now=Date.now();\n   if(S.fl&&at()){", "setInterval(()=>{try{const now=Date.now();preTick(now);\n   if(S.fl&&at()){")
rep("if(!SES)return;const dt=Math.max(0,Math.min(1500,now-SES.last));", "if(!SES){if(BL)blStop();return}const dt=Math.max(0,Math.min(1500,now-SES.last));")
rep("if(!(mine('th')||mine('yn'))){SES.away+=dt;", "if(!(mine('th')||mine('yn'))){blSync();SES.away+=dt;")
rep("frontSync()}catch(e){er('ตัวเดินเวลา',e)}},500);", "blSync();frontSync()}catch(e){er('ตัวเดินเวลา',e)}},500);")

# ---------- 16) ตัวตรวจตอนเริ่มเดิม: เสียงในตารางอาจเป็นชื่อไฟล์หรือรายชื่อไฟล์แล้ว (เดิมตรวจเฉพาะชื่อชุด) ----------
rep("Object.keys(SND).forEach(k=>SND[k].forEach(e=>{if(!AU.rs(e[0]).length)is.push('ดาวเหรินเจียน: หมวดเสียง '+e[0]+' ไม่มีไฟล์')}))",
    "Object.keys(SND).forEach(k=>SND[k].forEach(e=>{if(!sFiles(e[0]).length)is.push('ดาวเหรินเจียน: หมวดเสียง '+e[0]+' ไม่มีไฟล์')}))")

# ---------- 17) วิธีเล่นแผงชา: เสียงที่ควรฟัง ----------
rep("'ต้มน้ำต้องฟังเสียง กด 1 ตั้งกาบนเตา พอได้ยินเสียงน้ำเดือดกด 1 อีกครั้งเพื่อยกลง เร็วไปชาจืด ช้าไปชาฝาด'",
    "'ต้มน้ำต้องฟังเสียง กด 1 ตั้งกาบนเตา พอได้ยินเสียงน้ำเดือดกด 1 อีกครั้งเพื่อยกลง เร็วไปชาจืด ช้าไปชาฝาด เสียงน้ำเดือดดังขึ้นแปลว่าเดือดมานานแล้ว ให้รีบยกลง',"
    "'ฟังเสียงลูกค้า ประตูอยู่ทางซ้าย กระดิ่งแล้วเสียงเท้าเดินเข้ามาคือลูกค้าใหม่ นั่งโต๊ะซ้ายสุดที่ว่าง เสียงเคาะถ้วยคือลูกค้าที่นั่งตรงนั้นเริ่มรอนาน เสิร์ฟหลังจากนี้เสียดาวหนึ่งดวง เสียงดันม้านั่งแล้วเดินไปทางซ้ายคือลูกค้าเดินออก'")

# ---------- 18) ตัวตรวจ ตัวซ่อม ข่าว คู่มือ ของรอบ 205 (ก่อน Q.T ท้ายบล็อก ทุกฟังก์ชันของบล็อกประกาศแล้ว) ----------
rep(" Q.T={D,audit,REC,STEP,rank,work,fish,counter,front,frontDo,brewDo,sesEnd,SND,CODE,", CHKB + "\n Q.T={D,audit,REC,STEP,rank,work,fish,counter,front,frontDo,brewDo,sesEnd,SND,CODE,")

# ---------- 20) ข้อความประจำวัน F4 (ผู้บงการสั่งตอนลงเว็บ "อัพเดทใน F4 ด้วยว่าทำอะไรไปบ้าง") ----------
# แทนข่าวเก่าในประกาศ (ชุดแก้บั๊กรอบ 199 สี่เรื่อง ยังอยู่ใน F5 ครบ) ด้วยสรุปงานรอบ 200 ถึง 205 คำทักทาย จดหมาย และคำบอกให้กดเอฟห้าคงเดิม
# DAILY_REQ (ข้อความที่ประกาศต้องมี) แก้พร้อมกันที่นี่ ตัวตรวจของชุดแก้รอบ 199 อ่านจากตัวแปรนี้
OLDN0 = 'ข่าวล่าสุด รอบนี้แก้บั๊กสี่เรื่อง'
OLDN1 = 'ทุกคนมีเวลาเก็บแต้มเท่ากัน '
if s.count(OLDN0) != 1 or s.count(OLDN1) != 1:
    raise SystemExit('หยุด: ไม่พบข่าวเดิมในข้อความประจำวัน')
i0 = s.index(OLDN0); i1 = s.index(OLDN1, i0) + len(OLDN1)
if s.index(OLDN1, i0) - i0 != 961:
    raise SystemExit('หยุด: ข่าวเดิมในข้อความประจำวันยาวไม่ตรงที่คาด')
NEWN0 = ('ข่าวล่าสุด ดาวเหรินเจียน โลกของคนธรรมดา เปิดให้ทุกคนแล้ว เดินไปที่แท่นค่ายกลข้ามโลกโบราณในหมู่บ้านลำธารใส กดเอ็ม เลือกแท่นค่ายกล เดินไปแล้วกดเอนเทอร์ '
         'บนดาวนั้นไม่มีการต่อสู้ หากินด้วยอาชีพ 19 อย่าง เช่น ชงชาขายในโรงน้ำชา เก็บใบชา ตกปลา ปั้นถ้วยชา ทอผ้า และปรุงยา '
         'เปิดกิจการของตัวเองได้ ผู้เล่นคนอื่นมาซื้อของได้แม้ท่านไม่อยู่ในเกม ชาวเมืองมีเงิน มีงาน คบหาเป็นมิตรได้ และแวะซื้อของที่กิจการของท่านระหว่างที่ท่านอยู่ในเกม '
         'มีสำนักจัดหางานให้ฝากตัวทำงานช่วงที่ไม่อยู่ในเกม กดขีดกลางเปิดสมุดอาชีพ '
         'เรื่องเสียง เสียงเดินทุกพื้นเป็นเสียงก้าวเต็มทั้งก้าว ดังเท่ากันทุกพื้น และวันนี้เสียงในโรงน้ำชาและร้านค้าเปลี่ยนเป็นเสียงจริงของสิ่งนั้นทุกขั้น '
         'น้ำเดือดดังต่อเนื่องจนยกกาลง ลูกค้าเดินเข้ามานั่ง เคาะถ้วยเมื่อรอนาน และจิบชาเมื่อได้ชา เสียงของลูกค้าแต่ละคนดังจากโต๊ะที่เขานั่ง ประตูอยู่ทางซ้าย ใส่หูฟังจะได้ยินชัด '
         'โรงน้ำชาและเมืองหลินเจียงมีทำนองดนตรีของตัวเองแล้ว '
         'แก้บั๊ก เดิมผู้เล่นที่ยืนอยู่ใกล้กันบนดาวเหรินเจียนไม่ได้ยินเสียงร้านและเสียงงานของกันเลย ตอนนี้ได้ยินแล้ว '
         'บนโทรศัพท์ เมนูจัดใหม่ ข้อความไม่ขวางปุ่ม ปัดเจอปุ่มเดินและปุ่มด่วนได้เร็วขึ้น ')
s = s[:i0] + NEWN0 + s[i1:]
n_edit += 1
rep("const DAILY_REQ=['สงครามสำนักกลับเป็นแบบเดิมแล้ว','ข้อความเปลี่ยนเป็น สังหาร','ข้าพเจ้ายังเป็นมือใหม่'];",
    "const DAILY_REQ=['ดาวเหรินเจียน โลกของคนธรรมดา เปิดให้ทุกคนแล้ว','เสียงในโรงน้ำชาและร้านค้าเปลี่ยนเป็นเสียงจริง','ข้าพเจ้ายังเป็นมือใหม่'];")
for w in ['นิยาย', 'ผู้ดูแลเกม', 'undefined', 'NaN']:
    if w in NEWN0:
        raise SystemExit('หยุด: ข้อความประจำวันมีคำต้องห้าม ' + w)
import re as _re
if _re.search('ผู้พัฒนา(ได้|เสก|มีสิทธิ|สั่ง|แจก)', NEWN0):
    raise SystemExit('หยุด: ข้อความประจำวันพูดถึงสิทธิ์ของผู้พัฒนา')

# ---------- 19) ไฟล์เสียงใหม่ 58 ไฟล์ ต่อท้ายชุดเสียงหลัก (sfxpack) เสียงน้ำเดือดมีจุดวน (l) ----------
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1:
    raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag)
j = s.index('</script>', i)
body = s[i:j]
if not body.rstrip().endswith('}}'):
    raise SystemExit('หยุด: ท้ายชุดเสียงหลักไม่ใช่รูปแบบที่คาด')
k = body.rstrip().rfind('}')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': ENT[x]['d']}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
add = ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN)
body2 = body[:k] + add + body[k:]
P = json.loads(body2)
if len(P) != 931 or any(x not in P for x in NEWN) or P['r_s5boil_1'].get('l') != ENT['r_s5boil_1']['l']:
    raise SystemExit('หยุด: ชุดเสียงหลักหลังเพิ่มมี %d เสียง ต้องเป็น 931' % len(P))
s = s[:i] + body2 + s[j:]
n_edit += 1

open(dst, 'w', encoding='utf8').write(s)
print('แก้ %d จุด เขียน %s ขนาด %d ไบต์' % (n_edit, dst, len(s.encode('utf8'))))
