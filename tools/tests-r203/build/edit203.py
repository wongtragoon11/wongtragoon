#!/usr/bin/env python3
# รอบ 203: สคริปต์แก้ index.html ของรอบ 202 เป็นรอบ 203 (เมนูโทรศัพท์แบบใหม่)
# ใช้: python3 edit203.py ไฟล์รอบ202 ไฟล์ออก เลขรุ่น
# ทุกจุดแทนข้อความที่ต้องพบตามจำนวนที่ระบุพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys
src, dst, build = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf8').read()
n_edit = 0

def rep(old, new, n=1):
    global s, n_edit
    c = s.count(old)
    if c != n:
        raise SystemExit('หยุด: พบ %d ที่ ต้องการ %d ที่: %r' % (c, n, old[:90]))
    s = s.replace(old, new)
    n_edit += 1

def span(a, b, new, incl_b=False):
    """แทนตั้งแต่ a ถึงก่อน b (incl_b = รวม b ด้วย)"""
    global s, n_edit
    if s.count(a) != 1:
        raise SystemExit('หยุด: จุดเริ่มพบ %d ที่: %r' % (s.count(a), a[:90]))
    i = s.index(a)
    j = s.find(b, i)
    if j < 0:
        raise SystemExit('หยุด: ไม่พบจุดจบ: %r' % b[:90])
    if incl_b:
        j += len(b)
    s = s[:i] + new + s[j:]
    n_edit += 1

# ---------- 0) เลขรุ่น ----------
rep('<meta name="ipo-build" content="1796445201610">', '<meta name="ipo-build" content="%s">' % build)

# ---------- 1) ตัวแปรสถานะของเมนูโทรศัพท์ ----------
rep("mobCtxT=0,mobMode='',mobMn=null;",
    "mobCtxT=0,mobMode='',mobMn=null;\n"
    "/* รอบ 203: mobLog = เปิดหน้าข้อความย้อนหลังอยู่ mobKind = ชนิดหน้าจอที่วาดล่าสุด (home grp:หมวด menu menu:sel slot confirm input log) mobLast = ปุ่มล่าสุดที่กดจากหน้าหลักหรือหมวด (ปิดเมนูแล้วจุดอ่านกลับมาที่ปุ่มนี้)\n"
    "   mobAlways = ผู้เล่นเลือกให้กล่องข้อความย้อนหลังอยู่บนหน้าจอตลอดแบบเดิม (เก็บในเครื่อง ไม่อยู่ในเซฟ) MOBH = ตัวจับเวลาของการกดค้างปุ่มเดิน */\n"
    "let mobLog=false,mobKind='',mobLast='',mobAlways=false,mobSelI=-1;const MOBH={t:0,iv:0,n:0,at:0,cap:0};try{mobAlways=localStorage.getItem('ipo_moblog203')==='1'}catch(e){}")

# ---------- 2) คำอธิบายหัวข้อ ----------
span("/* ===== เมนูโทรศัพท์ (#mob) แบ่ง 3 ส่วนให้ปัดหาง่าย =====", "const MOBMOVE=[", r"""/* ===== เมนูโทรศัพท์ (#mob) รอบ 203 จัดใหม่ให้หน้าจอสะอาด (ผู้บงการสั่ง 5 ธ.ค. 2569 "จัดเมนูโทรศัพท์ให้เล่นง่ายๆ ไม่ให้ข้อความต่างๆมันมาขวางการเล่น") =====
   ลองเล่นแบบผู้เล่นตาบอดที่ใช้ TalkBack แล้วพบ: (1) ปัดจากบนสุดต้องผ่านกล่องข้อความเดิม 60 บรรทัด และกล่องบันทึก 600 บรรทัด ก่อนถึงปุ่ม (2) เปิดเมนูแล้วจุดอ่านไม่ย้ายไปที่เมนู ต้องปัดหาใหม่
   (3) ชื่อปุ่มมีชื่อปุ่มคีย์บอร์ดและสัญลักษณ์ลูกศร (4) หมวดอื่นๆ มี 24 ปุ่มปนกัน (5) ปุ่มเดินเล็กและไม่เรียงตามทิศ
   แบบใหม่ (ยึดแบบเกมร้านกาแฟแนวเสียงที่ผู้บงการให้ดู: ข้อความล่าสุดบรรทัดเดียว หัวข้อ รายการของหน้าจอนี้ แล้วปุ่มประจำ ไม่มีกล่องข้อความเก่าบนจอ จุดอ่านไปที่หัวข้อของหน้าจอใหม่เอง):
   0) #moblast ข้อความล่าสุดบรรทัดเดียว แตะเพื่อฟังซ้ำ กล่องข้อความเดิม (#log) ซ่อนจากตัวอ่านหน้าจอ กล่องบันทึก (#logall) ซ่อนไว้ เปิดอ่านจากปุ่ม ข้อความย้อนหลัง
   1) ปุ่มตามสถานการณ์ (#mobctx) ขึ้นเองเฉพาะตอนใช้ได้ หายไปเองเมื่อหมดเหตุการณ์ (หน่วง 2 วินาทีกันปุ่มกระพริบ) ปุ่มเดิมที่ยังใช้ได้ไม่ถูกสร้างใหม่ ปุ่มสำคัญขึ้นใหม่มีเสียงคลิกเบาๆ ห่างกันอย่างน้อย 1.5 วินาที
   2) ปุ่มเดินและหันตัว 6 ปุ่ม (MOBMOVE) เรียงเป็นแผงทิศบนจอ กดค้างเดินต่อเนื่อง 3) ปุ่มด่วน 4 ปุ่ม (MOBQUICK)
   4) หมวดเมนู 8 หมวด (MOBG) ปุ่มเรียงตามลำดับในหมวด ใช้บ่อยอยู่บน มีปุ่ม กลับหน้าหลัก ทั้งต้นและท้ายรายการ กลับแล้วจุดอ่านอยู่ที่หมวดเดิม
   ทุกคำสั่งใน MAIN ยังอยู่ครบในหมวด คำสั่งที่ระบบอื่นเพิ่มเข้า MAIN ภายหลังและไม่ได้จัดหมวด ไปอยู่หมวดกิจกรรมและร้านหยกเอง รหัสหมวด me chat set ยังอยู่ (บล็อกรอบ 16 21 164 193 196 201 เพิ่มปุ่มเข้าหมวดเหล่านี้) */
""")

# ---------- 3) ปุ่มเดิน ปุ่มด่วน หมวด ป้ายปุ่ม ----------
span("const MOBMOVE=[", "return MAIN.filter(m=>!all.includes(m[1]))};", r"""const MOBMOVE=['ArrowUp','KeyQ','KeyE','ArrowDown','ArrowLeft','ArrowRight'];/* ลำดับที่ตัวอ่านหน้าจอปัดเจอ ใช้บ่อยก่อน ตำแหน่งบนจอจัดเป็นแผงทิศด้วย CSS */
const MOBQUICK=['Enter','KeyA','KeyM','KeyI'];
const MOBG=[['sk','ต่อสู้และทักษะ',['Space','S+KeyA','KeyF','Tab','S+Tab','Backquote','KeyH','S+KeyO','S+F3','S+KeyZ']],
 ['me','ตัวละครและกระเป๋า',['KeyI','KeyV','KeyC','KeyL','KeyS','KeyZ','KeyB','KeyG','S+KeyK','S+KeyX','KeyD','S+Backslash','S+KeyR','S+KeyF','Minus']],
 ['map','แผนที่และเดินทาง',['Enter','KeyA','KeyM','S+KeyN','KeyN','KeyR','KeyX','PageUp','PageDown','KeyW','S+KeyS','KeyO','S+KeyM']],
 ['chat','พูดคุยและผู้เล่น',['Backslash','Slash','Semicolon','S+Semicolon','Equal','KeyT','KeyP','S+KeyP','KeyK','S+F1']],
 ['msg','ข้อความและประกาศ',['BracketLeft','BracketRight','Period','Quote','F6','F4','F5','S+F4','S+F2']],
 ['soc','สำนัก สัตว์อสูร และสมาคม',['S+KeyU','S+KeyH','S+KeyB','S+KeyE','S+KeyC','S+KeyI','S+KeyQ','S+KeyW','S+KeyT','S+KeyV','S+F6']],
 ['etc','กิจกรรมและร้านหยก',null],
 ['set','เสียง คู่มือ และบัญชี',['S+PageUp','S+PageDown','S+Home','S+End','F3','F2','S+KeyL','KeyU','F1','S+Minus','F10','F8','S+F8','F9','S+F9']]];
const MOBG0=MOBG.map(g=>[g[0],g[1],g[2]?g[2].slice():null]);/* สำเนาตอนเริ่ม ให้ตัวซ่อมคืนหมวดที่หาย */
/* ป้ายปุ่มบนโทรศัพท์: ป้ายสั้นของปุ่มหน้าหลัก (PHL) ปุ่มอื่นใช้ชื่อเดิมใน MAIN ตัดสัญลักษณ์นำหน้าและชื่อปุ่มคีย์บอร์ดในวงเล็บท้ายออก (ตัวอ่านหน้าจออ่านสัญลักษณ์และ Shift บวก F4 ให้ฟังทุกครั้ง) วงเล็บที่ไม่ใช่ชื่อปุ่มไม่ถูกตัด */
const PHL={ArrowUp:'เดินหน้า',ArrowDown:'ถอยหลัง',ArrowLeft:'ก้าวซ้าย',ArrowRight:'ก้าวขวา',KeyQ:'หันซ้าย',KeyE:'หันขวา',Enter:'โต้ตอบ เก็บของ เข้าประตู คุยกับคน',KeyA:'เช็ครอบตัว',KeyM:'แผนที่และจุดหมาย',KeyI:'กระเป๋า',Quote:'ข้อความย้อนหลัง เปิดอ่านทีละข้อความ',Space:'ใช้ทักษะอัตโนมัติ เปิด/ปิด',Period:'เปลี่ยนหมวดข้อความที่จะอ่าน','S+KeyS':'เปลี่ยนหมวดของ เช็ครอบตัว',F1:'คู่มือปุ่มคีย์บอร์ด'};
const KHT='(?:Shift|Page|Up|Down|Home|End|Enter|Tab|F\\d{1,2}|[A-Z]|;|\\\\|ปุ่มเหนือ|ปุ่มอัญประกาศ|ปุ่มเท่ากับ|ขีดกลาง)',KHINT=new RegExp('\\s*\\('+KHT+'(?:[ +]'+KHT+')*\\)\\s*$');
const mobSym=t=>String(t==null?'':t).replace(/^[✖↩◀▶⬆⬇⬅➡]️?\s*/,'');
const mobLab=(t,c)=>{if(PHL[c])return PHL[c];const a=mobSym(t),b=a.replace(KHINT,'');return b||a};
const mobItems=gid=>{const g=MOBG.find(x=>x[0]===gid);if(!g)return[];
 const sk=gid==='sk'?S.slots.map((id,i)=>id&&SK[id]?['ทักษะ '+((i+1)%10)+': '+SK[id].n+(effRng(SK[id])?' ไกล '+effRng(SK[id])+' ก้าว':''),'Digit'+((i+1)%10)]:null).filter(Boolean):[];
 if(g[2]){const o=[];g[2].forEach(c=>{const m=MAIN.find(q=>q[1]===c);if(m)o.push([mobLab(m[0],c),c])});return sk.concat(o)}
 const all=[].concat(...MOBG.filter(x=>x[2]).map(x=>x[2]),MOBMOVE);return sk.concat(MAIN.filter(m=>!all.includes(m[1])).map(m=>[mobLab(m[0],m[1]),m[1]]))};""", incl_b=True)

# ---------- 4) ปุ่มตามสถานการณ์ไม่ขึ้นตอนเปิดหน้าข้อความย้อนหลัง ----------
rep("if(mode==='play')L=mobCtxList()", "if(mode==='play'&&!mobLog)L=mobCtxList()")

# ---------- 5) mobFoc mobTop mobLogSet mobAlwaysSet กดค้าง และ renderMob ----------
i = s.index("function renderMob(){if(!isMob)return;")
j = s.index("\nif(isMob){$('app').removeAttribute('role');")
fn = s[i:j]

def sub(old, new):
    global fn
    if fn.count(old) != 1:
        raise SystemExit('หยุด: ใน renderMob พบ %d ที่: %r' % (fn.count(old), old[:90]))
    fn = fn.replace(old, new)

sub("function renderMob(){if(!isMob)return;mobMode=mode;mobMn=mn;const m=$('mob');",
    "function renderMob(){if(!isMob)return;const pMn=mobMn;mobMode=mode;mobMn=mn;const m=$('mob');")
sub("let L=[];if(mode!=='menu')mobSel=null;",
    "let L=[],kind=mode;if(mode!=='menu')mobSel=null;if(mode!=='play')mobLog=false;")
sub("m.appendChild(cx);m.appendChild(mm);mobSig='';mobCtxSig='~'}",
    "m.appendChild(cx);m.appendChild(mm);mobSig='';mobCtxSig='~';mobKind=''}\n mobTop();")
sub("L.push([mn.t]);L.push(['✖ ปิดเมนูนี้',()=>{mode='play';say('ปิดเมนู')}]);if(mn.back)L.push([mn.backT||'↩ กลับเข้ากระเป๋า',()=>mn.back()]);",
    "kind=(mn.del||mn.lr)&&mobSel!=null&&mn.items[mobSel]?'menu:sel':'menu';L.push([mn.t,null,'hdr']);L.push(['ปิดเมนูนี้',()=>{mode='play';say('ปิดเมนู')}]);if(mn.back)L.push([mobSym(mn.backT||'กลับเข้ากระเป๋า'),()=>mn.back()]);")
sub("L.push(['เลือก: '+xs.t]);", "L.push(['เลือก: '+xs.t,null,'sel']);")
sub("else mn.items.forEach((x,i)=>L.push([x.t,()=>{mn.i=i;if(mn.del||(typeof mn.lr==='function'&&(!mn.lrOk||mn.lrOk(x))))mobSel=i;else if(mn.ent)H('Enter');else say(x.t)}]))}",
    "else{mn.items.forEach((x,i)=>L.push([x.t,()=>{mn.i=i;if(mn.del||(typeof mn.lr==='function'&&(!mn.lrOk||mn.lrOk(x)))){mobSel=i;mobSelI=i}else if(mn.ent)H('Enter');else say(x.t)}]));if(mn.items.length>8)L.push(['ปิดเมนูนี้',()=>{mode='play';say('ปิดเมนู')}])}}")
sub("L.push(['เลือกปุ่มหมายเลขที่จะติดตั้ง '+SK[mn.pick].n]);", "L.push(['เลือกปุ่มหมายเลขที่จะติดตั้ง '+SK[mn.pick].n,null,'hdr']);")
sub("else if(mode==='confirm'){L.push(['ยืนยัน',()=>H('Enter')]);",
    "else if(mode==='confirm'){L.push([(confT?confT+' ':'')+'เลือก ยืนยัน หรือ ยกเลิก',null,'hdr']);L.push(['ยืนยัน',()=>H('Enter')]);")
k = fn.index(" else{const g=mobGrp?MOBG.find(x=>x[0]===mobGrp):null,its=g?mobItems(g[0]):[];")
fn = fn[:k] + r""" else if(mobLog){kind='log';const LA=$('logall'),n=LA?LA.children.length:0;L.push(['ข้อความย้อนหลัง '+n+' ข้อความ ข้อความใหม่สุดอยู่ก่อนหัวข้อนี้ ปัดย้อนกลับเพื่ออ่านจากใหม่ไปเก่า ปุ่มปิดอยู่ถัดไป',null,'hdr']);L.push(['ปิดข้อความย้อนหลัง กลับไปเล่น',()=>mobLogSet(false),'lgx'])}
 else{const g=mobGrp?MOBG.find(x=>x[0]===mobGrp):null,its=g?mobItems(g[0]):[];
  if(g&&its.length){kind='grp:'+g[0];const back=()=>{mobFocus='g:'+g[0];mobGrp=null};L.push(['หมวด '+g[1]+' '+its.length+' ปุ่ม',null,'hdr']);L.push(['กลับหน้าหลัก',back]);its.forEach(([t,c])=>L.push([t,()=>mobDo(c),'c:'+c]));
   if(g[0]==='msg')L.push([mobAlways?'กล่องข้อความย้อนหลังบนหน้าจอ ตอนนี้แสดงตลอด แตะเพื่อซ่อน':'กล่องข้อความย้อนหลังบนหน้าจอ ตอนนี้ซ่อนอยู่ แตะเพื่อแสดงตลอดแบบเดิม',()=>mobAlwaysSet(!mobAlways),'alw']);
   L.push(['กลับหน้าหลัก',back])}
  else{kind='home';if(g)mobGrp=null;
   MOBMOVE.forEach(c=>{const x=MAIN.find(q=>q[1]===c);if(x)L.push([mobLab(x[0],c),()=>H(c),'mv:'+c,'mv mv'+c])});
   MOBQUICK.forEach(c=>{const x=MAIN.find(q=>q[1]===c);if(x)L.push([mobLab(x[0],c),()=>mobDo(c),'q:'+c,'qk'])});
   MOBG.forEach(x=>{if(mobItems(x[0]).length)L.push(['หมวด '+x[1],()=>{mobGrp=x[0];mobFocus='hdr'},'g:'+x[0],'gp'])});
   L.push(['ข้อความย้อนหลัง',()=>mobLogSet(true),'lg','gp'])}}
 mobCtxUpd();
 mm._L=L;const sig=kind+'|'+mobSel+'|'+mobGrp+'|'+L.map(l=>l[0]).join('|');if(sig===mobSig){mobFoc(mm);return}mobSig=sig;
 const K=mm.children,chg=kind!==mobKind||(mode==='menu'&&mn!==pMn);let same=!chg&&K.length===L.length;
 if(same)for(let i=0;i<L.length;i++){const e=K[i],l=L[i];if((e.tagName==='BUTTON')!==!!l[1]||(e.dataset.f||'')!==(l[2]||'')||e.className!==(l[3]||'')){same=false;break}}
 if(same)L.forEach((l,i)=>{if(K[i].textContent!==l[0])K[i].textContent=l[0]});/* รายการเดิม เปลี่ยนแค่ข้อความ: แก้ทีละปุ่ม จุดที่ตัวอ่านหน้าจอโฟกัสอยู่ไม่หลุด */
 else{const ae=document.activeElement,fi=ae&&mm.contains(ae)?Array.prototype.indexOf.call(K,ae):-1;mobHoldEnd();mm.innerHTML='';
  L.forEach((l,i)=>{const e=document.createElement(l[1]?'button':'div');e.textContent=l[0];if(l[2])e.dataset.f=l[2];if(l[3])e.className=l[3];
   if(l[1]){e.type='button';e.onclick=()=>{if(MOBH.n>0&&Date.now()-MOBH.at<700){MOBH.n=0;return}MOBH.n=0;const q=mm._L[i];if(!q||!q[1])return;if(q[2]&&(mobKind==='home'||mobKind.indexOf('grp:')===0))mobLast=q[2];q[1]();render();renderMob()};if(l[3]&&l[3].indexOf('mv')===0)mobHoldOn(e,i,mm)}
   else{e.style.fontWeight='bold';if(l[2]==='hdr'||l[2]==='sel'){e.tabIndex=-1;e.setAttribute('role','heading');e.setAttribute('aria-level','2')}}
   mm.appendChild(e)});
  /* ย้ายจุดอ่านของตัวอ่านหน้าจอเมื่อหน้าจอเปลี่ยนชนิด: เปิดเมนูหรือหมวด ไปที่หัวข้อ ปิดเมนู กลับไปปุ่มที่กดเปิด รายการเดิมที่จำนวนเปลี่ยน อยู่ลำดับเดิม ช่องพิมพ์ข้อความไม่แย่งโฟกัส ตอนเข้าเกมครั้งแรกไม่ย้าย */
  if(!mobFocus&&kind!=='input'){
   if(chg){if(kind==='home'||kind.indexOf('grp:')===0)mobFocus=mobKind?(mobLast||'hdr'):'';
    else if(kind==='menu:sel')mobFocus='sel';
    else if(kind==='menu'&&mobKind==='menu:sel'&&mn===pMn&&mobSelI>=0)mobFocus='#'+Math.min(L.length-1,2+(mn.back?1:0)+mobSelI);
    else mobFocus='hdr'}
   else if(fi>=0)mobFocus='#'+Math.min(fi,L.length-1)}}
 mobKind=kind;mobFoc(mm)}"""

NEWHEAD = r"""const mobFoc=mm=>{if(!mobFocus)return;const f=mobFocus;mobFocus='';const e=f.charAt(0)==='#'?mm.children[+f.slice(1)]:(mm.querySelector('[data-f="'+f+'"]')||mm.querySelector('[data-f="hdr"]')||mm.querySelector('button'));if(e)setTimeout(()=>{try{if(e.tagName!=='BUTTON'&&!e.hasAttribute('tabindex'))e.tabIndex=-1;e.focus()}catch(x){}},0)};
/* รอบ 203: บรรทัดข้อความล่าสุด (#moblast ปุ่มแรกของเมนูโทรศัพท์ แตะเพื่อฟังซ้ำ) และการซ่อนกล่องข้อความออกจากทางปัดของตัวอ่านหน้าจอ เรียกทุกครั้งที่วาดเมนูและทุก 0.7 วินาที แก้เฉพาะค่าที่ไม่ตรง */
function mobTop(){if(!isMob)return;const m=$('mob');if(!m)return;let t=$('moblast');
 if(!t){t=document.createElement('button');t.id='moblast';t.type='button';t.onclick=()=>{try{const x=String(lastSay||'');if(!x)return say('ยังไม่มีข้อความ',1);if(window.__SR&&typeof window.__SR.again==='function')window.__SR.again(x);else say(x,1)}catch(e){}}}
 if(m.firstChild!==t)m.insertBefore(t,m.firstChild);
 const x=String(lastSay||''),lab='ข้อความล่าสุด: '+(x?(x.length>220?x.slice(0,220)+' (ข้อความยาว แตะเพื่อฟังทั้งหมด)':x):'ยังไม่มี');if(t.textContent!==lab)t.textContent=lab;
 const ht=mode==='input'||mobLog;if(t.hidden!==ht)t.hidden=ht;
 const L0=$('log');if(L0&&L0.getAttribute('aria-hidden')!=='true')L0.setAttribute('aria-hidden','true');
 const LA=$('logall');if(LA){const hide=!(mobLog||mobAlways);if(LA.hidden!==hide)LA.hidden=hide;const h=LA.previousElementSibling;if(h&&h.id!=='log'&&h.getAttribute('aria-hidden')==='true'&&h.hidden!==hide)h.hidden=hide;const hh=mobLog?'60vh':'42vh';if(LA.style.height!==hh)LA.style.height=hh}}
/* เปิดหรือปิดหน้าข้อความย้อนหลัง: เปิดแล้วจุดอ่านอยู่ที่หัวข้อ ซึ่งอยู่ถัดจากข้อความใหม่สุด ปัดย้อนกลับอ่านจากใหม่ไปเก่า ปัดไปข้างหน้าเจอปุ่มปิด */
function mobLogSet(on){if(!isMob)return;on=!!on;
 if(on&&mode!=='play')return say('ปิดเมนูที่เปิดอยู่ก่อน แล้วค่อยเปิดข้อความย้อนหลัง',1);
 const LA=$('logall');if(on&&(!LA||!LA.children.length))return say('ยังไม่มีข้อความย้อนหลัง',1);
 if(on===mobLog)return;mobLog=on;mobSig='';mobFocus=on?'hdr':(mobLast||'lg');renderMob();
 if(on){try{LA.scrollTop=LA.scrollHeight}catch(e){}}else say('ปิดข้อความย้อนหลัง',1)}
function mobAlwaysSet(v){mobAlways=!!v;try{localStorage.setItem('ipo_moblog203',mobAlways?'1':'0')}catch(e){}mobSig='';say(mobAlways?'แสดงกล่องข้อความย้อนหลังบนหน้าจอตลอดเวลาแล้ว แบบเดิม':'ซ่อนกล่องข้อความย้อนหลังแล้ว หน้าจอเหลือแต่ปุ่ม เปิดอ่านได้จากปุ่ม ข้อความย้อนหลัง',1)}
/* กดค้างที่ปุ่มเดิน: ค้างเกิน 0.45 วินาที เดินซ้ำทุก 0.17 วินาทีจนปล่อย หยุดเองเมื่อเปิดเมนู พับหน้าจอ ปุ่มถูกวาดใหม่ หรือครบ 300 ก้าว การแตะครั้งเดียวทำงานเหมือนเดิม */
function mobHoldEnd(){if(MOBH.t){clearTimeout(MOBH.t);MOBH.t=0}if(MOBH.iv){clearInterval(MOBH.iv);MOBH.iv=0}}
function mobHoldOn(e,i,mm){e.addEventListener('pointerdown',ev=>{if(ev&&ev.button>0)return;mobHoldEnd();MOBH.n=0;MOBH.cap=0;MOBH.t=setTimeout(()=>{MOBH.t=0;MOBH.iv=setInterval(()=>{try{if(mode!=='play'||document.hidden||!e.isConnected||MOBH.cap>=300){mobHoldEnd();return}const q=mm._L[i];if(!q||!q[1]){mobHoldEnd();return}MOBH.cap++;MOBH.n++;MOBH.at=Date.now();q[1]();render()}catch(x){mobHoldEnd()}},170)},450)});
 ['pointerup','pointercancel','pointerleave'].forEach(n=>e.addEventListener(n,mobHoldEnd))}
"""
span("const mobFoc=mm=>{", "\nif(isMob){$('app').removeAttribute('role');", NEWHEAD + fn)

# ---------- 6) ตอนเริ่มบนโทรศัพท์: รูปแบบปุ่ม และตัวจับเวลา ----------
span("\nif(isMob){$('app').removeAttribute('role');", "อัปเดตเฉพาะปุ่มตามสถานการณ์ */", r"""
if(isMob){$('app').removeAttribute('role');$('log').style.height='22vh';const st=document.createElement('style');st.textContent='#mobctx,#mobmain{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 100%}#mobctx[hidden],#moblast[hidden],#logall[hidden]{display:none}#mob button{min-height:52px;font-size:16px;line-height:1.35}#mob #moblast{flex:1 1 100%;text-align:left;padding:10px;border-style:dashed}#mobmain .mv{flex:1 1 30%;text-align:center;min-height:64px;font-weight:bold;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#mobmain .mvKeyQ{order:1}#mobmain .mvArrowUp{order:2}#mobmain .mvKeyE{order:3}#mobmain .mvArrowLeft{order:4}#mobmain .mvArrowDown{order:5}#mobmain .mvArrowRight{order:6}#mobmain .qk{order:10;flex:1 1 45%}#mobmain .gp{order:20;flex:1 1 45%}';document.head.appendChild(st);
 ['pointerup','pointercancel','touchend','touchcancel','blur'].forEach(n=>window.addEventListener(n,mobHoldEnd,true));document.addEventListener('visibilitychange',mobHoldEnd);
 setInterval(()=>{try{if(mode!==mobMode||(mode==='menu'&&mn!==mobMn))renderMob();else{mobCtxUpd();mobTop()}}catch(e){}},700)}/* ทุก 0.7 วินาที: เมนูเปิดหรือปิดจากเหตุการณ์ที่ไม่ได้กดจากโทรศัพท์ วาดเมนูใหม่ ถ้าไม่เปลี่ยน อัปเดตเฉพาะปุ่มตามสถานการณ์ และบรรทัดข้อความล่าสุด */""", incl_b=True)

# ---------- 7) คำถามยืนยัน เก็บไว้ให้เมนูโทรศัพท์แสดงเป็นหัวข้อ ----------
rep("\nfunction conf(t,cb){prevMode=mode;mode='confirm';cbk=cb;say(",
    "\nvar confT='';/* รอบ 203: คำถามยืนยันล่าสุด เมนูโทรศัพท์แสดงเป็นหัวข้อเหนือปุ่ม ยืนยัน ยกเลิก */\nfunction conf(t,cb){prevMode=mode;mode='confirm';cbk=cb;confT=String(t==null?'':t);say(")

# ---------- 8) ปุ่มอ่านบันทึกข้อความ บนโทรศัพท์เปิดหน้าข้อความย้อนหลัง ----------
rep("A.logRead=function(){try{",
    "A.logRead=function(){try{if(isMob){mobLogSet(!mobLog);return}/* รอบ 203: บนโทรศัพท์กล่องบันทึกซ่อนอยู่ ปุ่มนี้เปิดหรือปิดหน้าข้อความย้อนหลัง */")

# ---------- 9) ช่องพูด: อ่านข้อความล่าสุดซ้ำโดยไม่ลงบันทึกซ้ำ ----------
rep("window.__SR={RA,RP,flushBg,",
    "window.__SR={again:t=>{t=String(t==null?'':t);if(!t)return;put(RA,t);ttsSay(t,true)},/* รอบ 203: พูดข้อความเดิมซ้ำในช่องอ่านด่วน ไม่ลงบันทึกซ้ำ */RA,RP,flushBg,")

# ---------- 10) บล็อกรอบ 203: ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ข่าว คู่มือ ----------
BLOCK = open(sys.argv[4], encoding='utf8').read()
rep("\n</script>\n<!-- ชุดเสียงจริง 541 เสียง", "\n" + BLOCK.rstrip('\n') + "\n</script>\n<!-- ชุดเสียงจริง 541 เสียง")

open(dst, 'w', encoding='utf8').write(s)
print('แก้ครบ %d จุด เขียน %s ขนาด %d ไบต์' % (n_edit, dst, len(s.encode('utf8'))))
