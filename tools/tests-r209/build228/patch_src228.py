#!/usr/bin/env python3
# รอบ 228 (13 ธ.ค. 2569): แก้ต้นฉบับ src/modern ตามคำสั่งผู้บงการ 12:03
#   "ให้มีเสียงไฟถอยถ้ามีเสียงแต่ทั้งสองอย่างนี้" และ "แล้วก็เสียงเบรคทั้ง 3 อย่างนี้ให้คนอื่นได้ยินด้วย"
#   = เสียงเตือนถอยหลัง (ไฟถอยมีเสียง) แตร และเสียงเบรก คนรอบตัวได้ยินทั้ง 3 อย่าง
# พร้อมแก้ลำดับข่าว F5 ตอนเริ่มเกม (กฎ b_news225 ฟ้องชั่วขณะ พบในรอบ 227)
# ใช้: python3 -I patch_src228.py โฟลเดอร์src/modern   ทุกจุดต้องพบหนึ่งที่พอดี ไม่อย่างนั้นหยุด ไม่เขียนไฟล์
import sys, os
ROOT = sys.argv[1]

def ed(rel, pairs):
    p = os.path.join(ROOT, rel); s = open(p, encoding='utf8').read()
    for o, n in pairs:
        c = s.count(o)
        if c != 1: raise SystemExit('หยุด %s: พบ %d ที่: %r' % (rel, c, o[:90]))
        s = s.replace(o, n)
    return p, s

OUT = []
# ---------- carSystem.js ----------
NEWS228 = r""" /* ---------- ข่าว F5 และคู่มือ U ของรอบ 228 (ผู้บงการสั่ง 13 ธ.ค. 2569 12:03 เสียงไฟถอย แตร เสียงเบรก ให้คนอื่นได้ยินด้วย) ---------- */
 const H228='รอบ 228: เสียงเตือนถอยหลัง เสียงเบรก และคนรอบตัวได้ยินแตรกับเสียงรถของเจ้า';
 const NB228=['ใส่เกียร์ถอยหลังตอนเครื่องติด รถมีเสียงเตือนถอยหลังดังติ๊ดทุก 1 วินาที เหมือนไฟถอยที่มีเสียง ดังจนกว่าจะเปลี่ยนเกียร์ ขับอัตโนมัติถอยออกจากรั้วก็มีเสียงนี้',
  'คนรอบตัวได้ยินเสียงเตือนถอยหลังของรถเจ้าในระยะ 40 ก้าว ยิ่งใกล้ยิ่งดัง',
  'เบรกแรงตอนรถวิ่งตั้งแต่ 30 กิโลเมตรต่อชั่วโมง ทั้งเหยียบเบรกเอง เบรกฉุกเฉินอัตโนมัติ และขับอัตโนมัติ มีเสียงยางลาก คนรอบตัวได้ยินในระยะ 90 ก้าว',
  'รถบรรทุกหกล้อหยุดหลังวิ่งตั้งแต่ 10 กิโลเมตรต่อชั่วโมง มีเสียงลมเบรกดังฟู่ คนรอบตัวได้ยินในระยะ 60 ก้าว',
  'แตรรถเก๋ง รถหรู รถสปอร์ต และบิ๊กไบค์ คนรอบตัวได้ยินแล้วในระยะ 120 ก้าว เดิมได้ยินเฉพาะแตรรถตู้กับรถบรรทุก แตรมอเตอร์ไซค์คันเล็กได้ยินในระยะ 80 ก้าว เป็นเสียงแตรของคันนั้นเอง',
  'ประกาศโดย รักษ์ขนม'];
 const TT228='เสียงเตือนถอยหลังและเสียงเบรก รอบ 228',GD228=NB228.slice(0,NB228.length-1).concat(['ปุ่มเดิม: กด 2 ลดเกียร์จนถึงเกียร์ถอยหลัง ลูกศรลงเบรก 4 บีบแตร']);
 const old228=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<228};
 const nPut228=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r227'))return 0;/* วางหลังข่าวรอบ 227 ลงแล้วเท่านั้น ลำดับจึงแน่นอน */const o=NEWS.find(n=>n&&n.gd==='r228'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old228(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r228',h:H228,b:NB228.slice()});return 1}catch(e){bad('ข่าวรอบ 228',e)}return 0};
 const newsOk228=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r228');return !!n&&!NEWS.some(x=>x&&x!==n&&(old228(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen228=()=>{try{menu('คู่มือ '+TT228,GD228.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide228',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 228',e)}};
 const gPut228=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r228!==gOpen228){G0.r228=gOpen228;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT228);if(!e){G.push([TT228,GD228.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD228.length||e[1].some((t,i)=>t!==GD228[i])){e[1]=GD228.slice();f++}}}catch(e){}return f};
"""
FX228 = r"""const fxB=()=>{C.skT=Date.now();C.skN=(C.skN|0)+1;try{const A=AUS();if(A&&A.fx)A.fx('mwtbrk',0,.55)}catch(e){}mp('mwrcbk')};/* รอบ 228: คนรอบตัวได้ยินยางลากด้วย (รหัส mwrcbk ระยะ 90 ก้าว เท่ายางลากของรถในจราจร) */
 /* ---------- รอบ 228 (ผู้บงการสั่ง 13 ธ.ค. 2569 12:03 "ให้มีเสียงไฟถอย" "เสียงเบรคทั้ง 3 อย่างนี้ให้คนอื่นได้ยินด้วย") ---------- */
 /* เสียงเตือนถอยหลัง (ไฟถอยมีเสียง): เครื่องติด นั่งที่คนขับ อยู่เกียร์ถอยหลัง ดังทุก 1 วินาทีตั้งแต่เข้าเกียร์จนออกจากเกียร์ คนรอบตัวได้ยิน (รหัส mwrcrv ระยะ 40 ก้าว) เปิดกระจกได้ยินดังขึ้น */
 const revBeep=now=>{if(!(C.on&&C.g<0)){C.rbT=0;return}if(now-(C.rbT||0)<1000)return;C.rbT=now;C.rbN=(C.rbN|0)+1;pl('r_mwrevb_1',C.win?.5:.35);mp('mwrcrv')};
 /* ลมเบรกรถบรรทุกหกล้อ: รถหยุดหลังวิ่งเร็วสุดตั้งแต่ 10 กิโลเมตรต่อชั่วโมง เครื่องติด ดังฟู่ครั้งเดียว ห่างกันอย่างน้อย 4 วินาที คนรอบตัวได้ยิน (รหัส mwrcab ระยะ 60 ก้าว) v0 ความเร็วก่อนคิดเบรกของจังหวะนี้ */
 const brkAir=(now,v0,T)=>{C.vpk=Math.max(C.vpk||0,v0,C.v);if(!(v0>.05&&C.v<=.05))return;const pk=C.vpk;C.vpk=0;if(T&&T.k==='trk'&&C.on&&C.eng&&pk*KMH>=10&&now-(C.arT||0)>=4000){C.arT=now;C.arN=(C.arN|0)+1;snd('r_mwair_1',.55,60);mp('mwrcab')}};
 /* ลำดับข่าว F5: ระบบรถเลื่อนข่าวรอบ 223 หรือ 224 ขึ้น (ข่าวรอบ 222 ส่วนย่อยที่ลงทีหลังได้เลขชนข่าวรอบ 223) ข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน ด้วยตัวซ่อมของแต่ละรอบเอง (b_news225 au_news226 rc_news227 rc_news228 และรอบต่อไป) ไม่คิดเลขข่าวแทน
    เดิมรอลูปถัดไป ข่าวรอบ 224 ได้เลขเท่าข่าวรอบ 225 ชั่วขณะตอนเริ่มเกม กฎ b_news225 ฟ้องเป็นพักๆ เลขข่าวหลังเลื่อนเท่าเดิม ข่าวที่ผู้เล่นอ่านแล้วไม่กลับมาเป็นข่าวใหม่ */
 const NUP=/_news2(2[5-9]|[3-9]\d)$/;
 const newsUp=()=>{let n=0;for(let k=0;k<4;k++){let f=0;MW.G.forEach(r=>{if(!r||!NUP.test(r.id)||typeof r.fix!=='function')return;let ok=true;try{ok=!!r.ok()}catch(e){ok=true}if(ok)return;try{r.fix();f++;n++}catch(e){bad('ลำดับข่าว '+r.id,e)}});if(!f)break}C.nuN=(C.nuN|0)+n;return n};
 /* ตัวตรวจรอบ 228: เสียงเตือนถอยหลังดังตามจังหวะ และรหัสเสียงที่คนรอบตัวต้องได้ยินลงทะเบียนครบ (แตรทุกคันใช้รหัส hp ของคันนั้น) */
 const SND228=['mwrcrv','mwrcbk','mwrcab','mwthorn','mwbkhn1','mwbkhn2'];
 const snd228=()=>{const o=[];try{const now=Date.now();if(C.on&&C.eng&&C.g<0&&now>=C.stU&&C.rbT>0&&now-(C.T||0)<500&&now-C.rbT>3000&&(typeof document==='undefined'||document.visibilityState!=='hidden'))o.push('เสียงเตือนถอยหลังหยุดดังทั้งที่อยู่เกียร์ถอยหลัง');
   const U=U9();if(U&&U.PLA&&Array.isArray(U.ACTREG))SND228.concat(CT.map(t=>t.hp)).forEach(c=>{const L=U.PLA[c];if(!Array.isArray(L)||!L.length||!U.ACTREG.includes(c))o.push('คนรอบตัวไม่ได้ยินรหัส '+c)});
   if(U&&U.KN&&U.KN.pack&&U.KN.url&&!U.KN.url.r_mwrevb_1&&!(U.KN.bytes&&U.KN.bytes.r_mwrevb_1))o.push('ไม่มีไฟล์เสียงเตือนถอยหลัง')}catch(e){o.push('ตรวจเสียงรอบ 228 ไม่ได้')}return o};"""
p, s = ed('systems/carSystem.js', [
    ("SHARED=['r_lncdo_1','r_lncdc_1','r_lncbl_1','r_lnclf_1','r_lncrf_1','r_lncwd_1','r_lncwu_1'];",
     "SHARED=['r_lncdo_1','r_lncdc_1','r_lncbl_1','r_lnclf_1','r_lncrf_1','r_lncwd_1','r_lncwu_1','r_mwrevb_1','r_mwtbrk_1','r_mwair_1'];/* รอบ 228: เสียงเตือนถอยหลัง ยางลากตอนเบรกแรง ลมเบรกรถบรรทุก (โหลดพร้อมรถ คนรอบตัวได้ยินด้วย) */"),
    ("C.acc=0;let br=0;", "C.acc=0;let br=0;const vB9=C.v;/* รอบ 228: ความเร็วก่อนเบรกของจังหวะนี้ (ลมเบรกรถบรรทุก) */"),
    ("if(br>0)a=-br;\n   C.v=Math.max(0,C.v+a*dt);",
     "if(br>0)a=-br;\n   if(C.on&&br>=4&&C.v*KMH>=30&&now-(C.skT||0)>2500)fxB();/* รอบ 228: เบรกแรงตอนวิ่งตั้งแต่ 30 กิโลเมตรต่อชั่วโมง (เหยียบเบรก เบรกฉุกเฉิน ขับอัตโนมัติ) ยางลาก คนรอบตัวได้ยิน เบรกฉุกเฉินเล่นไปแล้วในจังหวะนี้ไม่ซ้ำ */\n   C.v=Math.max(0,C.v+a*dt);"),
    ("if(n)ptSync()}else C.prog=0;", "if(n)ptSync()}else C.prog=0;    brkAir(now,vB9,T);/* รอบ 228 */"),
    ("mp('crx')}return}", "mp('crx')}C.rbT=0;return}revBeep(now);/* รอบ 228: เสียงเตือนถอยหลัง */"),
    ("const fxB=()=>{try{const A=AUS();if(A&&A.fx)A.fx('mwtbrk',0,.55)}catch(e){}};", FX228),
    (" /* ---------- ให้ระบบอื่นถาม ---------- */", NEWS228 + " /* ---------- ให้ระบบอื่นถาม ---------- */"),
    ("H227,TT227,PK227,PKX]", "H227,TT227,PK227,PKX,H228,TT228]"),
    ("NB227,GD227,AR227,", "NB227,GD227,NB228,GD228,AR227,"),
    ("aBlk,AR227,parkHard,TOWB,", "aBlk,AR227,parkHard,TOWB,H228,NB228,TT228,GD228,nPut228,newsOk228,gOpen228,gPut228,revBeep,brkAir,newsUp,NUP,SND228,snd228,fxB,"),
    ("init:()=>{put();gPut23();gPut224();gPut227();", "init:()=>{put();gPut23();gPut224();gPut227();gPut228();"),
    ("start:()=>{put();gPut23();gPut224();gPut227();setTimeout(()=>{gPut23();gPut224();gPut227()},4000)},",
     "start:()=>{put();gPut23();gPut224();gPut227();gPut228();setTimeout(()=>{gPut23();gPut224();gPut227();gPut228()},4000)},"),
    ("NEWS.some(n=>n&&n.gd==='r226'))nPut227();",
     "NEWS.some(n=>n&&n.gd==='r226'))nPut227();if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r228')&&NEWS.some(n=>n&&n.gd==='r227'))nPut228();/* รอบ 228 */"),
    ("if(MW.started&&!newsOk23()){nPut23()}C.nw=newsOk23()?1:0;/* ตรวจทุก 2 วินาทีตลอด ไม่ล็อกว่าลงแล้ว */gPut224();if(MW.started&&!newsOk224())nPut224();gPut227();if(MW.started&&!newsOk227())nPut227();/* รอบ 227 */",
     "let nb9=0;if(MW.started&&!newsOk23()){nb9|=nPut23()|0}C.nw=newsOk23()?1:0;/* ตรวจทุก 2 วินาทีตลอด ไม่ล็อกว่าลงแล้ว */gPut224();if(MW.started&&!newsOk224())nb9|=nPut224()|0;gPut227();if(MW.started&&!newsOk227())nPut227();/* รอบ 227 */gPut228();if(MW.started&&!newsOk228())nPut228();if(nb9)newsUp();/* รอบ 228: เลื่อนข่าวรอบ 223 224 แล้ว ข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน */"),
    (" R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);",
     " /* รอบ 228 */\n R('rc_news228','ข่าว F5 ของรอบ 228 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r227')||newsOk228(),()=>{nPut228()},{g:2500});\n"
     " R('rc_guide228','คู่มือละเอียดของรอบ 228',()=>!!window.__GOPEN&&window.__GOPEN.r228===gOpen228&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT228&&Array.isArray(x[1])&&x[1].length===GD228.length),()=>{gPut228()},{g:2500});\n"
     " R('rc_snd228','เสียงเตือนถอยหลังดังตามจังหวะ และคนรอบตัวได้ยินแตร ยางลาก ลมเบรก เสียงเตือนถอยหลัง (รอบ 228)',()=>snd228().length===0,()=>{C.rbT=0},{g:3000});\n"
     " R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);"),
])
# selfT: ตัวตรวจตัวเองรอบ 228 ต่อจากบรรทัดของรอบ 227
A227 = "rvTr(1).tr.length===TY().L-TY().fr,'ตัวแก้รอบ 227 (ตามรถคันหน้า รถลาก คู่มือ ถอยเลี้ยว) ผิด');"
if s.count(A227) != 1: raise SystemExit('หยุด: ไม่พบบรรทัดตัวตรวจตัวเองรอบ 227')
s = s.replace(A227, A227 + "\n  T(SHARED.indexOf('r_mwrevb_1')>=0&&SHARED.indexOf('r_mwtbrk_1')>=0&&SHARED.indexOf('r_mwair_1')>=0&&GD228.length===NB228.length&&NUP.test('b_news225')&&NUP.test('au_news226')&&NUP.test('rc_news228')&&!NUP.test('rc_news224')&&!NUP.test('rc_news')&&CT.every(t=>/^(mwthorn|mwrchb)$/.test(t.hp))&&CT.some(t=>t.k==='trk'),'ตัวแก้รอบ 228 (เสียงเตือนถอยหลัง ยางลาก ลมเบรก ลำดับข่าว) ผิด');")
OUT.append((p, s))
# ---------- audioSystem.js ----------
OUT.append(ed('systems/audioSystem.js', [
    ("mwrcp5:[[['r_lnc4p_1'],.6,0]]};",
     "mwrcp5:[[['r_lnc4p_1'],.6,0]],\n  /* รอบ 228 (ผู้บงการสั่ง 13 ธ.ค. 2569 12:03): คนรอบตัวได้ยินเสียงเตือนถอยหลัง ยางลากตอนเบรกแรง ลมเบรกรถบรรทุก แตรรถเก๋ง รถหรู รถสปอร์ต บิ๊กไบค์ (รหัส mwthorn ส่งอยู่ตั้งแต่รอบ 213 แต่ไม่เคยลงทะเบียน คนรอบตัวไม่ได้ยิน) และแตรมอเตอร์ไซค์คันเล็กเป็นเสียงของคันนั้น */\n"
     "  mwrcrv:[[['r_mwrevb_1'],.55,0]],mwrcbk:[[['r_mwtbrk_1'],.65,0]],mwrcab:[[['r_mwair_1'],.6,0]],mwthorn:[[['r_mwthorn_1'],.85,0]],mwbkhn1:[[['r_mwbkhorn_1'],.8,0]],mwbkhn2:[[['r_mwbkhorn_2'],.8,0]]};"),
    ("mwrcp3:50,mwrcp4:40,mwrcp5:50}", "mwrcp3:50,mwrcp4:40,mwrcp5:50,mwrcrv:40,mwrcbk:90,mwrcab:60,mwthorn:120,mwbkhn1:80,mwbkhn2:80}"),
    ("const crF9=x=>{try{const C9=MW.sys.car;return !!C9&&typeof C9.fileList==='function'&&C9.fileList().includes(x)}catch(e){return false}};",
     "const crF9=x=>{try{const C9=MW.sys.car,B9=MW.sys.bike;return (!!C9&&typeof C9.fileList==='function'&&C9.fileList().includes(x))||(!!B9&&Array.isArray(B9.BT)&&B9.BT.some(t=>t&&t.hn===x))}catch(e){return false}};/* รอบ 228: แตรมอเตอร์ไซค์ (ไฟล์ของระบบมอเตอร์ไซค์) ก็นับว่ามีที่ใช้ */"),
]))
# ---------- bikeSystem.js ----------
OUT.append(ed('systems/bikeSystem.js', [
    ("hn:'r_mwbkhorn_1',", "hn:'r_mwbkhorn_1',hp:'mwbkhn1',"),
    ("hn:'r_mwbkhorn_2',", "hn:'r_mwbkhorn_2',hp:'mwbkhn2',"),
    ("hn:'r_mwthorn_1',", "hn:'r_mwthorn_1',hp:'mwthorn',"),
    ("pl(TY().hn,.85);mp('mwthorn');B.horn++", "pl(TY().hn,.85);mp(TY().hp||'mwthorn');B.horn++/* รอบ 228: คนรอบตัวได้ยินแตรของคันนั้น */"),
]))
# ---------- phoneSystem.js ----------
OUT.append(ed('systems/phoneSystem.js', [
    ("if(cheb(RD.gx,RD.gy)<=3)act('mwthorn')", "if(cheb(RD.gx,RD.gy)<=3)act(T.hp||'mwthorn')/* รอบ 228: แตรของรถวินคันนั้น */"),
]))
for p, s in OUT:
    open(p, 'w', encoding='utf8').write(s)
print('แก้ต้นฉบับรอบ 228 ครบ', len(OUT), 'ไฟล์')
