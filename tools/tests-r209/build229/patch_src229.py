#!/usr/bin/env python3
# รอบ 229 (13 ธ.ค. 2569): ผู้บงการสั่ง 15:13 "พอกดหาสถานที่ถ้าข้างหน้ามีกำแพงมันก็ไม่ไปไหนเลย ถอยก็ไม่ได้" และ 15:18 "รถผู้เล่นสามารถทะลุได้ทุกอย่าง ขี่ข้ามแผนที่ก็ได้ ยกเว้นห้อง อาคาร รีบทำเลย"
# รถของผู้เล่นทะลุได้ทุกอย่าง (กำแพง รั้ว ต้นไม้ พุ่มไม้ แผงกั้น รถในจราจร คน สิ่งของ รถคนอื่น) ยกเว้นผนังอาคารและพื้นในอาคารหรือห้อง
# ใช้: python3 -I patch_src229.py โฟลเดอร์src/modern   ทุกจุดต้องพบหนึ่งที่พอดี
import sys, os, re
p = os.path.join(sys.argv[1], 'systems/carSystem.js'); s = open(p, encoding='utf8').read()
def rep(o, n):
    global s
    c = s.count(o)
    if c != 1: raise SystemExit('หยุด: พบ %d ที่: %r' % (c, o[:80]))
    s = s.replace(o, n)
# ตัวตรวจช่อง: เหลือแค่ขอบเขตย่านและอาคาร (เดิมนับขอบทางที่รถวิ่งไม่ได้ รถในจราจร รถคนอื่น คน สิ่งของ ผู้เล่น)
i = s.index("const cellWhy=(x,y,dyn)=>{"); j = s.index("if(n)return 'ผู้เล่นอีกคน';return ''};", i) + len("if(n)return 'ผู้เล่นอีกคน';return ''};")
s = s[:i] + ("/* รอบ 229 (ผู้บงการสั่ง 13 ธ.ค. 2569 15:18 รถทะลุได้ทุกอย่าง ยกเว้นห้องและอาคาร): ช่องที่รถของเจ้าเข้าไม่ได้มีแค่นอกเขตย่าน และผนังอาคาร ประตูร้าน พื้นในอาคารหรือห้อง ของในร้านและในห้อง"
  " ที่เหลือขับทะลุได้หมด (กำแพง รั้ว ประตูรั้ว พุ่มไม้ ต้นไม้ แผงกั้น เกาะกลาง สนาม สระ รถในจราจร รถคนอื่น คน สิ่งของ ผู้เล่น) ทางเท้าและพื้นนอกถนนยังจำกัดความเร็ว */\n"
  " const BLDN=['ผนังอาคาร','ประตูกระจก','พื้นในร้าน','ประตูกระจกอัตโนมัติ','ชั้นวางสินค้า','ตู้แช่','เคาน์เตอร์','พื้นกระเบื้องในคอนโด','พื้นไม้ในห้อง','ของตั้งในคอนโด'];let BLDK=null;\n"
  " const bldK=()=>{if(!BLDK||!BLDK.size){const W0=Wd();BLDK=new Set();if(W0&&Array.isArray(W0.TN))W0.TN.forEach((n,i)=>{if(BLDN.indexOf(n)>=0)BLDK.add(i)})}return BLDK};\n"
  " const gOk=(x,y)=>{const W0=Wd(),p=W0&&W0.loc(x,y);return !!p&&(W0.carL(p[0],p[1])||!bldK().has(W0.tileL(p[0],p[1])))};\n"
  " const cellWhy=(x,y,dyn)=>{LU=null;if(gOk(x,y))return '';const W0=Wd(),p=W0&&W0.loc(x,y);if(!p)return 'สุดเขตย่าน';const k=W0.tileL(p[0],p[1]);return 'ขอบ'+(W0.TN&&W0.TN[k]?W0.TN[k]:'อาคาร')};") + s[j:]
# ตัวหาเส้นทาง: ช่องที่ผ่านได้ตามกฎเดียวกัน ไม่นับคนและสิ่งของ ต้นทุนช่องนอกถนนเดิม (10 ต่อก้าว) ถนนยังถูกกว่า
rep("ptMap().forEach((n,k)=>{const a=k.split(','),p=W0.loc(+a[0],+a[1]);if(p)PB.add(p[1]*N+p[0])});", "")
rep("const PB=new Set();", "const gL=(l,t)=>l>=0&&t>=0&&l<N&&t<N&&(W0.carL(l,t)||!bldK().has(W0.tileL(l,t)));/* รอบ 229: ผ่านได้ทุกช่องยกเว้นอาคารและห้อง */const PB=new Set();")
rep("if(!W0.carL(l+a,t+b)||PB.has((t+b)*N+l+a))", "if(!gL(l+a,t+b)||PB.has((t+b)*N+l+a))")
rep("return !!z&&W0.carL(z[0],z[1])&&!PB.has(z[1]*N+z[0])", "return !!z&&gL(z[0],z[1])&&!PB.has(z[1]*N+z[0])")
rep("if(!W0.carL(a,b)||PB.has(b*N+a))return false", "if(!gL(a,b)||PB.has(b*N+a))return false")
rep("(cell===si&&W0.carL(nx,ny))", "(cell===si&&gL(nx,ny))")
# ข่าว คู่มือ ตัวตรวจ
NEWS = r""" /* ---------- ข่าว F5 และคู่มือ U ของรอบ 229 (ผู้บงการสั่ง 13 ธ.ค. 2569 15:18 รถทะลุได้ทุกอย่าง ยกเว้นห้องและอาคาร) ---------- */
 const H229='รอบ 229: รถของเจ้าขับทะลุได้ทุกอย่าง ยกเว้นอาคารและห้อง';
 const NB229=['รถของเจ้าขับทะลุกำแพง รั้ว ประตูรั้ว แนวพุ่มไม้ ต้นไม้ แผงกั้นถนน และเกาะกลางถนนได้แล้ว ไม่ติดอีก ทางเท้าและพื้นนอกถนนยังจำกัดความเร็วเหมือนเดิม',
  'รถในจราจร คน สิ่งของ และรถของผู้เล่นคนอื่น รถของเจ้าขับทะลุผ่านไปได้ ไม่ต้องรอให้หลบ และไม่เบรกฉุกเฉินเพราะสิ่งเหล่านี้แล้ว',
  'ผนังอาคาร ประตูร้าน และพื้นข้างในอาคารหรือห้อง รถยังเข้าไม่ได้ ขับไปถึงแล้วเบรกฉุกเฉินหยุดให้ก่อนชน',
  'ขับอัตโนมัติด้วยปุ่ม M หาทางเองไปที่หมาย ข้างหน้ามีกำแพงหรือรั้วก็ขับทะลุไปได้เลย ทางยาวพอกันเลือกวิ่งบนถนนก่อน',
  'ประกาศโดย รักษ์ขนม'];
 const TT229='รถขับทะลุได้ทุกอย่าง รอบ 229',GD229=NB229.slice(0,NB229.length-1).concat(['ปุ่มเหมือนเดิม: M เลือกที่หมายแล้วรถขับไปเอง ลูกศรขึ้นเหยียบคันเร่ง ลูกศรลงเบรก']);
 const old229=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<229};
 const nPut229=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r228'))return 0;const o=NEWS.find(n=>n&&n.gd==='r229'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old229(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r229',h:H229,b:NB229.slice()});return 1}catch(e){bad('ข่าวรอบ 229',e)}return 0};
 const newsOk229=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r229');return !!n&&!NEWS.some(x=>x&&x!==n&&(old229(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen229=()=>{try{menu('คู่มือ '+TT229,GD229.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide229',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 229',e)}};
 const gPut229=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r229!==gOpen229){G0.r229=gOpen229;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT229);if(!e){G.push([TT229,GD229.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD229.length||e[1].some((t,i)=>t!==GD229[i])){e[1]=GD229.slice();f++}}}catch(e){}return f};
"""
rep(" /* ---------- ให้ระบบอื่นถาม ---------- */", NEWS + " /* ---------- ให้ระบบอื่นถาม ---------- */")
rep("H227,TT227,PK227,PKX,H228,TT228]", "H227,TT227,PK227,PKX,H228,TT228,H229,TT229]")
rep("NB227,GD227,NB228,GD228,AR227,", "NB227,GD227,NB228,GD228,NB229,GD229,AR227,")
rep("snd228,fxB,", "snd228,fxB,BLDN,bldK,gOk,H229,NB229,TT229,GD229,nPut229,newsOk229,gOpen229,gPut229,")
rep("init:()=>{put();gPut23();gPut224();gPut227();gPut228();", "init:()=>{put();gPut23();gPut224();gPut227();gPut228();gPut229();")
rep("start:()=>{put();gPut23();gPut224();gPut227();gPut228();setTimeout(()=>{gPut23();gPut224();gPut227();gPut228()},4000)},",
    "start:()=>{put();gPut23();gPut224();gPut227();gPut228();gPut229();setTimeout(()=>{gPut23();gPut224();gPut227();gPut228();gPut229()},4000)},")
rep("NEWS.some(n=>n&&n.gd==='r227'))nPut228();/* รอบ 228 */", "NEWS.some(n=>n&&n.gd==='r227'))nPut228();/* รอบ 228 */if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r229')&&NEWS.some(n=>n&&n.gd==='r228'))nPut229();/* รอบ 229 */")
rep("gPut228();if(MW.started&&!newsOk228())nPut228();if(nb9)newsUp();", "gPut228();if(MW.started&&!newsOk228())nPut228();gPut229();if(MW.started&&!newsOk229())nPut229();if(nb9)newsUp();")
rep(" R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);",
    " /* รอบ 229 */\n R('rc_news229','ข่าว F5 ของรอบ 229 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r228')||newsOk229(),()=>{nPut229()},{g:2500});\n"
    " R('rc_guide229','คู่มือละเอียดของรอบ 229',()=>!!window.__GOPEN&&window.__GOPEN.r229===gOpen229&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT229&&Array.isArray(x[1])&&x[1].length===GD229.length),()=>{gPut229()},{g:2500});\n"
    " R('rc_g229','รถของเจ้าทะลุได้ทุกอย่างยกเว้นอาคารและห้อง (ชนิดพื้นอาคารครบ 10 ชนิด)',()=>{const W0=Wd();return !W0||!Array.isArray(W0.TN)||bldK().size===BLDN.length},()=>{BLDK=null},{g:3000});\n"
    " R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);")
A228 = "'ตัวแก้รอบ 228 (เสียงเตือนถอยหลัง ยางลาก ลมเบรก ลำดับข่าว) ผิด');"
rep(A228, A228 + "\n  try{const W0=Wd(),kk=W0.TN.indexOf('กำแพง'),kb=W0.TN.indexOf('ผนังอาคาร');let cw=null,cb=null;for(let t=0;t<W0.N&&!(cw&&cb);t++)for(let l=0;l<W0.N&&!(cw&&cb);l++){const k=W0.tileL(l,t);if(k===kk&&!cw)cw=[W0.X0+l,W0.Y0+t];if(k===kb&&!cb)cb=[W0.X0+l,W0.Y0+t]}T(bldK().size===10&&!!cw&&!!cb&&cellWhy(cw[0],cw[1],1)===''&&/ผนังอาคาร/.test(cellWhy(cb[0],cb[1],1))&&GD229.length===NB229.length,'ตัวแก้รอบ 229 (รถทะลุได้ทุกอย่างยกเว้นอาคาร) ผิด')}catch(e){E.push('ตรวจรอบ 229 ไม่ได้')}")
open(p, 'w', encoding='utf8').write(s); print('แก้ต้นฉบับรอบ 229 ครบ')
