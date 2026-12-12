#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 9: คนรอบตัวได้ยินการกระทำทุกอย่าง (ผู้บงการสั่ง 12 ธ.ค. 2569 18:27 แทนรายการได้ยินคนเดียวของรอบ 213)
#  ยกเว้นสิ่งที่ไม่ใช่การกระทำ: ของ เงิน แต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ ผู้อาวุโสตีอสูร เสียงแจ้งของหายาก เสียงหายใจและเสียงร้องเล่นของสัตว์อสูร
#  เสียงเปิดปิดกระเป๋าคนรอบตัวได้ยิน / เสียงมีข้อความแชทโลกเข้า (ตอนคนอื่นพิมพ์) เบาลงนิดหนึ่ง (ความดัง 1 เป็น 0.7)
# ใช้: python3 -I build222j.py index.html-รอบ222ส่วนที่8 ไฟล์ออก เลขรุ่น
#  แก้ที่ต้นฉบับทั้งหมด (ไม่ห่อทับ) แล้วต่อบล็อก r222j.js (ข่าว คู่มือ ตัวตรวจ ตัวซ่อม) หลังบล็อกส่วนที่ 8
import sys, os, re
BASE, OUTF, BNO = sys.argv[1:4]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
if 'window.__R222I=' not in s or 'R222J' in s: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 8')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or not int(BNO) > int(m[0]): raise SystemExit('หยุด: เลขรุ่น')
one('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % BNO)

# 1) รายการได้ยินคนเดียว เหลือ rare (เสียงแจ้งของหายากที่ได้จากการตีอสูร) และ pb (เสียงหายใจของสัตว์อสูร)
one("const ACT_PRIV213=['pick','bag','bagc','coin','rare','eq','scroll','lvl','door','tp','tpo','tpin','sect','join','capdone','capinn','captea','caplib','capshop','cappoi','caparena','capwin','caplose','mwtp','mwtpin','psum','pret'];window.__ACTPRIV=c=>typeof c==='string'&&(ACT_PRIV213.indexOf(c)>=0||/^(dz|pb|pc)/.test(c));/* รอบ 213 (ผู้บงการสั่ง 7 ธ.ค. 2569 14:38): เสียงได้ของ เงิน กระเป๋า ใส่ของ เลื่อนขั้น ประตู ประตูมิติ ประตูสำนัก แดนลับ พิธี และเสียงหายใจ เรียก จับ เรียกออกของสัตว์อสูร (pb pc psum pret) ได้ยินคนเดียว ไม่ส่งให้คนข้างๆ */",
    "const ACT_PRIV=['rare'];window.__ACTPRIV=c=>typeof c==='string'&&(ACT_PRIV.indexOf(c)>=0||/^pb/.test(c));/* รอบ 222 ส่วนที่ 9 (ผู้บงการสั่ง 12 ธ.ค. 2569 18:27 แทนรายการได้ยินคนเดียวของรอบ 213): การกระทำทุกอย่างคนรอบตัวได้ยิน ได้ของ เงิน กระเป๋า สวมถอด ตำรา ทะลวงขั้น ประตู ประตูมิติ ประตูสำนัก แดนลับ พิธี เรียกออก เก็บ จับสัตว์อสูร"
    " ได้ยินคนเดียวเฉพาะสิ่งที่ไม่ใช่การกระทำ: เสียงแจ้งได้ของหายาก (rare ได้จากการตีอสูร) เสียงหายใจของสัตว์อสูร (pb) เสียงร้องเล่นของสัตว์อสูร (ฝั่งสัตว์อสูรไม่ส่ง) และของ เงิน แต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ ผู้อาวุโสตีอสูร (HOOK.lq และ sfx ชื่อ pickq buyq cpourq) */")
# 2) ตัวส่ง: ระหว่างเก็บของเข้ากระเป๋าเองหลังตีอสูร ไม่ส่งเสียงเก็บของ เงิน หยิบอาวุธ
one("HOOK.mpAct=code=>{if(typeof code!=='string'||!/^[a-z0-9]{1,10}$/.test(code))return;if(window.__ACTPRIV&&window.__ACTPRIV(code))return;",
    "HOOK.mpAct=code=>{if(typeof code!=='string'||!/^[a-z0-9]{1,10}$/.test(code))return;if(window.__ACTPRIV&&window.__ACTPRIV(code))return;if((HOOK.lq|0)>0&&/^(pick|buy|cpour|wk[a-z]{2}p)$/.test(code))return;/* รอบ 222 ส่วนที่ 9: ระหว่างเก็บของเข้ากระเป๋าเองหลังตีอสูร (autoLoot) และเก็บของตกค้างในโลกใบเล็ก ไม่ส่งเสียงเก็บของ เงิน และหยิบอาวุธให้คนรอบตัว */")
# 3) รหัสเก็บของและซื้อรอ 0.12 วินาที ข้อความเหตุการณ์ที่มีเสียงของตัวเองตามมา (ขาย เก็บเกี่ยว ได้ปลา สร้างของ) ส่งรหัสของเหตุการณ์นั้นแทน
one("let LVQ=0,LVB=0;",
    "let LVQ=0,LVB=0;const GENQ={},GENB={},GENR={pick:'pick',buy:'buy'};const genAct=c=>{try{if((HOOK.lq|0)>0)return;if(Date.now()-(GENB[c]||0)<400)return;clearTimeout(GENQ[c]);GENQ[c]=setTimeout(()=>{GENQ[c]=0;mpAct(c)},120)}catch(e){}};/* รอบ 222 ส่วนที่ 9: GENQ = รหัสเก็บของหรือซื้อที่รอส่ง GENB = เวลาที่มีเหตุการณ์ใช้รหัสของตัวเองแทน (คนรอบตัวได้ยินเสียงเดียวกับเจ้า ไม่ซ้อนสองเสียง) */")
one("if(x[2]&&x[2].includes('levelup')){LVB=n;if(LVQ){clearTimeout(LVQ);LVQ=0}}",
    "if(x[2]&&x[2].includes('levelup')){LVB=n;if(LVQ){clearTimeout(LVQ);LVQ=0}}if(x[2])x[2].forEach(g=>{const c=GENR[g];if(c){GENB[c]=n;if(GENQ[c]){clearTimeout(GENQ[c]);GENQ[c]=0}}});/* รอบ 222 ส่วนที่ 9: ไม่ส่งรหัสเก็บของหรือซื้อซ้อนกับรหัสของเหตุการณ์นี้ */")
# 4) ตัวจ่ายเสียง
one("case'doorclose':return play('doorclose',.85);", "case'doorclose':mpAct('doorc');return play('doorclose',.85);")
one("case'coinpour':mpAct('coin');return play('coinpour',.9);",
    "case'coinpour':mpAct('cpour');return play('coinpour',.9);case'cpourq':return play('coinpour',.9);/* รอบ 222 ส่วนที่ 9: ชื่อลงท้าย q = เงินหรือของที่เข้ากระเป๋าเอง (ศิษย์กลับจากงาน) ได้ยินคนเดียว */")
one("case'soulset':return seqPlay('soulset',.85)||play('slotset',.85);", "case'soulset':mpAct('soulset');return seqPlay('soulset',.85)||play('slotset',.85);")
one("case'pick':mpAct('pick');return play('pick',1);", "case'pick':genAct('pick');return play('pick',1);case'pickq':return play('pick',1);")
one("case'buy':mpAct('coin');return play('buy',1);", "case'buy':genAct('buy');return play('buy',1);case'buyq':return play('buy',1);")
one("LVQ=setTimeout(()=>{LVQ=0;try{mpAct('lvl');play('levelup',1)}catch(e){}},70);return;",
    "LVQ=setTimeout(()=>{LVQ=0;try{play('levelup',1)}catch(e){}},70);return;/* รอบ 222 ส่วนที่ 9: เสียงสำเร็จทั่วไปได้ยินคนเดียว รหัส lvl ส่งตอนทะลวงขั้นสำเร็จเท่านั้น (A.brk และทัณฑ์สายฟ้า) */")
one("case'bagmove':return play('bagmove',.55);", "case'bagmove':return play('bagmove',.55);case'stow':mpAct('stow');return play('bagmove',.55);/* รอบ 222 ส่วนที่ 9: ฝากเบิกของในคลังและถอดวิญญาณเข้ากระเป๋า คนรอบตัวได้ยิน (เลื่อนดูของในกระเป๋ายังได้ยินคนเดียว) */")
# 5) รหัสของแต่ละเหตุการณ์ (เดิมใช้ร่วมกัน คนรอบตัวได้ยินเสียงกลาง)
one("const SAYM={potion:'pill',eat:'eat',sip:'sip',revive:'rsp',revivef:'frsp',unwear:'eq',situp:'up',door:'door',doorclose:'door',teleport:'tp',craft:'cft',brew:'brew',rod:'rod',fishget:'fish',equip:'eq',wear:'eq',wearh:'eq',unequip:'eq',scroll:'scroll',learn:'scroll',sell:'coin',coinpour:'coin',gavel:'coin',harvest:'pick',drop:'pick',absorb:'lvl',tankput:'tank',",
    "const SAYM={potion:'pill',eat:'eat',sip:'sip',revive:'rsp',revivef:'frsp',unwear:'unwear',situp:'up',door:'door',doorclose:'doorc',teleport:'tp',craft:'cft',brew:'brew',rod:'rod',fishget:'fish',equip:'equip',wear:'wear',wearh:'wearh',unequip:'uneq',scroll:'scroll',learn:'learn',sell:'sell',coinpour:'cpour',gavel:'gavel',harvest:'harv',drop:'drop',absorb:'absorb',tankput:'tank',")
one("const ACTMAP=Object.assign({},SAYM,{pick:'pick',buy:'coin',levelup:'lvl',",
    "const ACTMAP=Object.assign({},SAYM,{soulset:'soulset',bagmove:'stow',whoosh:'turn',/* รอบ 222 ส่วนที่ 9: ฝังวิญญาณ ฝากเบิกของ หันตัว */pick:'pick',buy:'buy',levelup:'lvl',")
one("'capwin','caplose','bump','summit','brkfail','shdown','join','heal','rare','bosskill','mkill','sect','bagc'];",
    "'capwin','caplose','bump','summit','brkfail','shdown','join','heal','rare','bosskill','mkill','sect','bagc',\n  'buy','sell','cpour','gavel','learn','absorb','equip','wear','wearh','uneq','unwear','harv','drop','doorc','soulset','stow','turn'];/* รอบ 222 ส่วนที่ 9: รหัสแยก (coin eq scroll pick lvl door เดิมยังรับได้) */")
one("sect:[['gate',.5,0]],bagc:[['packclose',.55,0]],tpo:[['tp_out',.6,0]],tpin:[['tp_in',.6,0]]};",
    "sect:[['gate',.5,0]],bagc:[['packclose',.55,0]],tpo:[['tp_out',.6,0]],tpin:[['tp_in',.6,0]],\n  /* รอบ 222 ส่วนที่ 9: ค่าตั้งต้นของรหัสแยก ตอนโหลดถูกแทนด้วย SEQ หรือ KNB ของการกระทำนั้น (คนรอบตัวได้ยินไฟล์เดียวกับเจ้าของ) */\n  buy:[['coins',.5,0]],sell:[['coins',.5,0]],cpour:[['coins',.5,0]],gavel:[['coins',.5,0]],learn:[['scroll',.45,0]],absorb:[['levelup',.5,0]],equip:[['unsheathe',.5,0]],wear:[['unsheathe',.5,0]],wearh:[['unsheathe',.5,0]],uneq:[['sheathe',.5,0]],unwear:[['rustle',.5,0]],\n  harv:[['pickup',.6,0]],drop:[['pickup',.6,0]],doorc:[['door',.6,0]],soulset:[['MetalLatch',.6,0]],stow:[['rustle',.45,0]],turn:[['rustle',.25,0]]};")
# 6) ทะลวงขั้นสำเร็จ (กด B และผ่านทัณฑ์สายฟ้า) คนรอบตัวได้ยินเสียงเลื่อนขั้น
LV = "try{HOOK.mpAct&&HOOK.mpAct('lvl')}catch(e){}"
one("S.step++;S.hp=mhp();S.qi=mqi();return say('ทะลวงสำเร็จ '+realmName(S.step));}", "S.step++;S.hp=mhp();S.qi=mqi();" + LV + "return say('ทะลวงสำเร็จ '+realmName(S.step));}")
one("rem('pill_f');S.exp-=r[3];S.step++;say('ใช้โอสถสร้างรากฐาน ทะลวงสำเร็จ '", "rem('pill_f');S.exp-=r[3];S.step++;" + LV + "say('ใช้โอสถสร้างรากฐาน ทะลวงสำเร็จ '")
one("else if(Math.random()<.3){S.exp-=r[3];S.step++;say('โชคดี ทะลวงสำเร็จโดยไม่ใช้โอสถ '", "else if(Math.random()<.3){S.exp-=r[3];S.step++;" + LV + "say('โชคดี ทะลวงสำเร็จโดยไม่ใช้โอสถ '")
one("S.step=from+1;S.tribPend=0;S.hp=mhp();S.qi=mqi();", "S.step=from+1;S.tribPend=0;S.hp=mhp();S.qi=mqi();" + LV)
# 7) หันซ้ายขวา (Q E) คนรอบตัวได้ยินเสียงหันตัว (ขับเรือ Q E ใช้หันเรือ ไม่ผ่านตรงนี้)
TN = "try{HOOK.mpAct&&HOOK.mpAct('turn')}catch(e){}"
one("tl(){S.f=(S.f+7)%8;lastTurn=-1;say(DN[S.f]);beep(250,.03)},tr(){S.f=(S.f+1)%8;lastTurn=1;say(DN[S.f]);beep(350,.03)}",
    "tl(){S.f=(S.f+7)%8;lastTurn=-1;say(DN[S.f]);beep(250,.03);" + TN + "},tr(){S.f=(S.f+1)%8;lastTurn=1;say(DN[S.f]);beep(350,.03);" + TN + "}")
# 8) ของ เงิน แต้มที่เข้ากระเป๋าเอง และเสียงยืนยันการตั้งค่า ได้ยินคนเดียว
one("autoLoot(m);if(nr124)setTimeout(()=>{try{sfx('pick')}catch(e){}},700);", "autoLoot(m);if(nr124)setTimeout(()=>{try{sfx('pickq')}catch(e){}},700);")
one("S.ground.filter(a=>a&&a.x===S.x&&a.y===S.y&&!a.mine).forEach(a=>takeGround(a,o));",
    "HOOK.lq=(HOOK.lq|0)+1;try{S.ground.filter(a=>a&&a.x===S.x&&a.y===S.y&&!a.mine).forEach(a=>takeGround(a,o))}finally{HOOK.lq=Math.max(0,(HOOK.lq|0)-1)}/* รอบ 222 ส่วนที่ 9: ของตกเข้ากระเป๋าเอง เสียงหยิบอาวุธได้ยินคนเดียว */")
one("L.forEach(a=>{const isIt=a.coin==null&&a.gold==null;if(takeGround(a,o)){n++;if(isIt)it++}});",
    "HOOK.lq=(HOOK.lq|0)+1;try{L.forEach(a=>{const isIt=a.coin==null&&a.gold==null;if(takeGround(a,o)){n++;if(isIt)it++}})}finally{HOOK.lq=Math.max(0,(HOOK.lq|0)-1)}")
one("say('ข่าวลือ '+r.n+' สำเร็จ ได้เหรียญทอง '+r.c+' แต้มฝึกฝน '+r.x);sfx('buy')}", "say('ข่าวลือ '+r.n+' สำเร็จ ได้เหรียญทอง '+r.c+' แต้มฝึกฝน '+r.x);sfx('buyq')}")
one("sfx('buy');say('เช็กอินวันที่ '", "sfx('buyq');say('เช็กอินวันที่ '")
one("sfx('buy');say('[ผู้พัฒนา] ส่งของขวัญให้'", "sfx('buyq');say('[ผู้พัฒนา] ส่งของขวัญให้'")
one("sfx('coinpour');say(msg.join(' ')+(stones?' ได้หินต่ำ '", "sfx('cpourq');say(msg.join(' ')+(stones?' ได้หินต่ำ '")
one("try{if(v>0)sfx('pick')}catch(e){}};", "try{if(v>0)sfx('pickq')}catch(e){}};")
one("try{sfx('pick')}catch(e){}say('ตั้งบัฟเฟอร์เสียง '", "try{sfx('pickq')}catch(e){}say('ตั้งบัฟเฟอร์เสียง '")
# 9) ฝากเบิกของในคลังสำนัก และถอดวิญญาณเข้ากระเป๋า คนรอบตัวได้ยิน
one("if(s0)s0.q+=r;else c.sto.push({id,q:r});sfx('bagmove');", "if(s0)s0.q+=r;else c.sto.push({id,q:r});sfx('stow');")
one("c.sto.splice(c.sto.indexOf(s0),1);sfx('bagmove');", "c.sto.splice(c.sto.indexOf(s0),1);sfx('stow');")
one("delete K[k];slBag().push(o);try{sfx('bagmove')}catch(e){}", "delete K[k];slBag().push(o);try{sfx('stow')}catch(e){}")
# 10) สัตว์อสูร: เสียงร้องเล่นระหว่างอยู่ข้างกาย ไม่ใช่การกระทำ ได้ยินคนเดียว (เรียกออก ขึ้นขี่ จับไม่สำเร็จ คนรอบตัวได้ยิน)
one("const pfx=(p,t,x,y,g)=>{const key=vx(p.k,t);psnd(key,x,y,(g==null?.7:g)*(LOUD[BASE[p.k]]||1.4));act({atk:'pa',hurt:'ph',die:'pd',call:'pc',br:'pb'}[t]+p.k)};",
    "const pfx=(p,t,x,y,g,q)=>{const key=vx(p.k,t);psnd(key,x,y,(g==null?.7:g)*(LOUD[BASE[p.k]]||1.4));if(!q)act({atk:'pa',hurt:'ph',die:'pd',call:'pc',br:'pb'}[t]+p.k)};/* รอบ 222 ส่วนที่ 9: q = ไม่ส่งให้คนรอบตัว */")
one("PT.n.voc=(PT.n.voc|0)+1;pfx(p,'call',x,y,rd?.5:.6)}", "PT.n.voc=(PT.n.voc|0)+1;pfx(p,'call',x,y,rd?.5:.6,1)}")
# 11) เสียงมีข้อความแชทโลกเข้า (ตอนคนอื่นพิมพ์) เบาลงนิดหนึ่ง
one("chatin:{bus:'ui',mode:'short',cap:2.4,vol:1,duck:1,urls:[]}", "chatin:{bus:'ui',mode:'short',cap:2.5,vol:0.7,duck:1,urls:[]}")
one("if(RO.chatin){RO.chatin.vol=1;RO.chatin.cap=2.5}", "if(RO.chatin)RO.chatin.cap=2.5;/* รอบ 222 ส่วนที่ 9: ความดังแชทโลกเข้าอยู่ในตาราง ROLE (0.7 ผู้บงการสั่งให้เบาลงนิดหนึ่ง) */")
# 12) บล็อกข่าว คู่มือ ตัวตรวจ ตัวซ่อม ต่อท้ายบล็อกส่วนที่ 8
B1 = "})()}catch(e){console.error('R222I',e);try{bugLog('รอบ 222','เสียงวิชา ของกิน และตกปลาชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 8')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 8 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222j.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok r222j', BNO)
