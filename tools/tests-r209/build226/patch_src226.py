#!/usr/bin/env python3
# รอบ 226: แก้โค้ดต้นฉบับของโลกปัจจุบัน (src/modern) ให้เสียงเดินแยก 30 พื้นที่ และเสียงชนแยก 44 สิ่ง ตามที่ผู้บงการเลือก (หน้าเลือกเสียงชุดที่ 11 และ 12)
# แก้ที่ฟังก์ชันต้นฉบับโดยตรง ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ใดเลย (ใช้ซ้ำบนรุ่นใหม่ของอีกงานได้ ถ้าจุดยึดเปลี่ยนจะหยุดบอก)
# ใช้: python3 -I patch_src226.py โฟลเดอร์src/modern data226.json
import sys, os, re, json
SRC, DATA = sys.argv[1:3]; D = json.load(open(DATA, encoding='utf8'))
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
F = {k: os.path.join(SRC, 'systems', k + 'System.js') for k in ('world', 'audio', 'home', 'cafe', 'life')}; F['engine'] = os.path.join(SRC, 'core', 'engine.js')
T = {k: open(p, encoding='utf8').read() for k, p in F.items()}
def rep(f, o, n, cnt=1):
    c = T[f].count(o)
    if c != cnt: raise SystemExit('หยุด: %s พบ %d ที่ (ต้อง %d): %r' % (f, c, cnt, o[:100]))
    T[f] = T[f].replace(o, n)
def seg(f, a, b, n):
    s = T[f]
    if s.count(a) != 1: raise SystemExit('หยุด: %s จุดเริ่มพบ %d ที่: %r' % (f, s.count(a), a[:80]))
    i = s.index(a); j = s.index(b, i)
    T[f] = s[:i] + n + s[j:]
WT, BT, SN, G26, FS, BK = D['WT'], D['BT'], D['SN'], D['G26'], D['FS'], D['BK']
# ================= worldSystem.js =================
rep('world', "const SF=['','mwr','mws','mwx','mwg','mwv','mwp','mwq'];SF[T.FLOOR]='mwf';SF[T.SDOOR]='mwf';SF[T.CTILE]='mwc';SF[T.CWOOD]='mww';",
    "const SF=[];SF[T.ROAD]='m5road_vil';SF[T.SIDE]='m5side_vil';SF[T.CROSS]='m5cross';SF[T.GRASS]='m5grass';SF[T.GRAVEL]='m5gravel';SF[T.PATH]='m5path';SF[T.PLAZA]='m5plaza_park';SF[T.FLOOR]='m5floor_store';SF[T.SDOOR]='m5door_shop';SF[T.CTILE]='m5hall';SF[T.CWOOD]='m5room_wood';"
    "/* รอบ 226: SF = พื้นตั้งต้นของชนิดช่อง ใช้เฉพาะตอนตารางพื้นตามพื้นที่ (WTI) ยังไม่พร้อม พื้นจริงแยก 30 พื้นที่ตามเสียงเดินที่ผู้บงการเลือก (หน้าเลือกเสียงชุดที่ 11) */")
FXT = {'เคาน์เตอร์นิติบุคคล': 'desk_condo', 'ตู้จดหมาย': 'mailbox', 'ประตูลิฟต์': 'lift_door', 'แผงปุ่มลิฟต์': 'cab_wall', 'ประตูห้องพัก': 'room_door', 'ประตูห้อง': 'room_door',
       'เตียง': 'bed', 'โซฟา': 'sofa', 'เคาน์เตอร์ครัว': 'kitchen', 'อ่างล้างหน้าและชักโครก': 'sink', 'ราวระเบียง': 'balcony_rail', 'ฝักบัวข้างสระ': 'shower', 'เครื่องออกกำลังกาย': 'gym'}
WNEW = (
 " /* ---------- รอบ 226 (ผู้บงการเลือก 13 ธ.ค. 2569 หน้าเลือกเสียงชุดที่ 11 และ 12): พื้นแยก 30 พื้นที่ และสิ่งที่ชน 44 แบบ ----------\n"
 "    WTOP = พื้นที่ (ลำดับเดียวกับหน้าเลือกเสียงชุดที่ 11) ชื่อพื้นในเกม = 'm5' + พื้นที่ ระบบเสียง (audioSystem.js FS) ชี้แต่ละพื้นไปชุดเสียงเท้าที่ผู้บงการเลือก\n"
 "    WTI = พื้นที่ของทุกช่อง (ลำดับ + 1) คิดครั้งเดียวตอนตั้งระบบ พร้อมนับทุกคู่ (ช่องเดินได้, สิ่งกีดขวางรอบตัว 8 ทิศ) ว่ารู้สิ่งที่ชนครบ ตัวตรวจ w_wtop w_btop ดูผลนับ\n"
 "    BTOP = สิ่งที่ชน (ลำดับเดียวกับหน้าเลือกเสียงชุดที่ 12) blk จำสิ่งที่ชนครั้งล่าสุด bumpK ให้รหัสเสียงชน 'mw1_' + สิ่งที่ชน แก่ wbHit ของเกม (ข้อมูล wb192.p ในชุดเสียง)\n"
 "    กรอบพื้นที่ใช้ค่าคงที่ชุดเดียวกับตอนสร้างกริด ผลตรงกับตัวพิสูจน์ความครบใน tools/tests-r209/build226/cand/topics_cover.py ทุกช่อง (ทดสอบ r226/t_snd226.js) */\n"
 " const WTOP=" + J(WT) + ";\n"
 " const WIX={};WTOP.forEach((a,i)=>{WIX[a]=i});const WTS=WTOP.map(a=>'m5'+a);\n"
 " const BTOP=" + J(BT) + ";\n"
 " const FITR=[165,470,175,480];/* ลานออกกำลังกายในสวน มุมตะวันออกเฉียงใต้ของลานกลางสวน รอบจุดเครื่องออกกำลังกาย */\n"
 " const arOf=(z,l,t)=>{for(const a of z.ar||[])if(l>=a[1]&&l<=a[3]&&t>=a[2]&&t<=a[4])return a[0];return ''};\n"
 " const fxOf=(z,l,t)=>{for(const a of z.fx||[])if(inR(l,t,a))return a[4];return ''};\n"
 " const FXT=" + J(FXT) + ";/* ของตั้งในคอนโด -> สิ่งที่ชน */\n"
 " const wTop=(l,t,k)=>{\n"
 "  if(k===T.ROAD)return t>=RD.w0&&t<=RD.e1?'road_main':'road_vil';if(k===T.CROSS)return 'cross';\n"
 "  if(k===T.SIDE)return (t>=RD.sn0&&t<=RD.sn1)||(t>=RD.ss0&&t<=RD.ss1)?'side_main':'side_vil';\n"
 "  if(k===T.GRASS)return 'grass';if(k===T.PATH)return 'path';if(k===T.GRAVEL)return 'gravel';if(k===T.SDOOR)return 'door_shop';\n"
 "  if(k===T.PLAZA){if(inR(l,t,PZ))return 'plaza_portal';if(inR(l,t,PARK.pl))return inR(l,t,FITR)?'fit':'plaza_park';if(inR(l,t,STO.fc))return 'plaza_store';if(inR(l,t,CAF.fc))return 'plaza_cafe';if(inR(l,t,RC.plot))return 'yard_rental';if(inR(l,t,CONDO.p))return 'plaza_condo';return ''}\n"
 "  if(k===T.FLOOR){if(inR(l,t,STO.in))return inR(l,t,STO.staff)?'staff_store':'floor_store';if(inR(l,t,CAF.in))return inR(l,t,CAF.staff)?'staff_cafe':'floor_cafe';return ''}\n"
 "  if(k===T.CTILE||k===T.CWOOD){const z=czAt(l,t);if(!z)return '';if(z.id==='lobby'||z.id==='cab'||z.id==='hall')return z.id;\n"
 "   if(z.id==='r1'||z.id==='r2'){if(k===T.CWOOD)return 'room_wood';const a=arOf(z,l,t);return a==='bath'?'room_bath':a==='balc'?'room_balc':'room_tile'}\n"
 "   if(z.id==='fac'){const a=arOf(z,l,t);return a==='land'?'fac_land':a==='gym'?'fac_gym':a==='deck'?'fac_deck':''}}\n"
 "  return ''};\n"
 " const bTop=(l,t,fl,ft)=>{if(l<0||t<0||l>=N||t>=N)return '';const k=G[t*N+l];\n"
 "  if(k===T.BARR)return 'barrier';if(k===T.WALL)return l<=1||l>=N-2||t<=1||t>=N-2?'wall_edge':'wall_vil';if(k===T.MEDIAN)return 'median';\n"
 "  if(k===T.HEDGE)return 'hedge';if(k===T.TREE)return 'tree';if(k===T.GATE)return 'gate_house';if(k===T.SHELF)return 'shelf';if(k===T.COOLER)return 'cooler';\n"
 "  if(k===T.DOOR)return 'door_condo';if(k===T.POOLW)return 'pool';\n"
 "  if(k===T.FENCE){if(inR(l,t,CAF.plot)||inR(l,t,RC.plot)||inR(l,t,STO.plot))return 'fence_shop';if(plotAt(l,t))return 'fence_house';if(t>=310&&l<=287)return 'fence_park';if(t>=310&&l>=312)return 'fence_lot';return ''}\n"
 "  if(k===T.COUNTER){if(inR(l,t,CAF.plot))return 'counter_cafe';if(inR(l,t,RC.plot))return 'counter_rental';if(inR(l,t,STO.hot))return 'counter_hot';return 'counter_store'}\n"
 "  if(k===T.FIXT){if(inR(l,t,CAF.plot))return 'cafe_table';if(inR(l,t,RC.plot))return 'fuel_island';const z=czAt(l,t);return z?FXT[fxOf(z,l,t)]||'':''}\n"
 "  if(k===T.BLDG){if(inR(l,t,STO.b))return t===STO.b[1]?'store_glass':'store_wall';if(inR(l,t,CAF.b))return t===CAF.b[1]?'cafe_glass':'cafe_wall';if(inR(l,t,RC.off))return 'rental_office';if(inR(l,t,GUARD))return 'guard';\n"
 "   if(inR(l,t,CONDO.b)){const fz=czAt(fl,ft);if(!fz)return 'condo_glass';if(fz.id==='cab')return 'cab_wall';if((fz.id==='r1'||fz.id==='r2')&&arOf(fz,fl,ft)==='bath')return 'bath_wall';return 'condo_wall'}}\n"
 "  return ''};/* บ้านและที่ดินในรั้วบ้าน (LOT) เดินไปไม่ถึง ไม่มีสิ่งที่ชน ถ้าวันหนึ่งเดินถึงได้ ตัวตรวจ w_btop ฟ้อง */\n"
 " const N8=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];\n"
 " const W26={n:0,miss:0,top:[],bn:0,bmiss:0,bc:{},bmissL:0,ms:0};let WTI=null;\n"
 " const wtBuild=()=>{const t0=Date.now(),A=new Uint8Array(N*N),cnt=WTOP.map(()=>0),bc={};let miss=0,bn=0,bmiss=0;\n"
 "  for(let t=0;t<N;t++)for(let l=0;l<N;l++){const i=t*N+l,k=G[i];if(!WK[k])continue;const j=WIX[wTop(l,t,k)];if(j===undefined){miss++;continue}A[i]=j+1;cnt[j]++;\n"
 "   for(const d of N8){const x=l+d[0],y=t+d[1];if(x<0||y<0||x>=N||y>=N||WK[G[y*N+x]])continue;const b=bTop(x,y,l,t);bn++;if(b)bc[b]=(bc[b]|0)+1;else bmiss++}}\n"
 "  WTI=A;Object.assign(W26,{n:cnt.reduce((a,b)=>a+b,0),miss,top:cnt,bn,bmiss,bc,ms:Date.now()-t0});return miss+bmiss};\n"
 " try{wtBuild()}catch(e){MW.er('world','ตารางพื้นตามพื้นที่',e)}\n"
 " const BK={t:'',x:-1,y:-1,at:0};\n"
 " const bk=(t,x,y,s)=>{if(s){BK.t=t||'';BK.x=x;BK.y=y;BK.at=Date.now();if(!t)W26.bmissL++}return s};/* จำสิ่งที่ชน (ข้อความชนส่งต่อตามเดิม) */\n"
 " const bumpK=(x,y)=>BK.t&&BK.x===x&&BK.y===y&&Date.now()-BK.at<2000?ZID+'_'+BK.t:'';/* รหัสเสียงชนของช่องที่เพิ่งชน ไม่รู้ = '' (wbHit ใช้เสียงชนของเขต) */\n"
 " const walkK=(x,y)=>{try{const p=loc(x,y);if(!p||!WTI)return '';const j=WTI[p[1]*N+p[0]];return j?WTOP[j-1]:''}catch(e){return ''}};\n")
rep('world', "const surf=(x,y)=>{try{const p=loc(x,y);if(!p)return '';const k=G[p[1]*N+p[0]];return WK[k]?SF[k]:'mws'}catch(e){return ''}};",
    WNEW + " const surf=(x,y)=>{try{const p=loc(x,y);if(!p)return '';const i=p[1]*N+p[0],k=G[i];if(!WK[k])return 'm5side_vil';const j=WTI?WTI[i]:0;return j?WTS[j-1]:SF[k]}catch(e){return ''}};/* รอบ 226: พื้นตามพื้นที่ */")
rep('world', "if(!WK[k])return bumpTxt(l,t,k,f?f[0]:NaN,f?f[1]:NaN);",
    "if(!WK[k])return bk(bTop(l,t,f?f[0]:l,f?f[1]:t),nx,ny,bumpTxt(l,t,k,f?f[0]:NaN,f?f[1]:NaN));/* รอบ 226: จำสิ่งที่ชน เสียงชนตามสิ่งที่ชน */")
rep('world', "if(!WK[a]||!WK[b])return 'ทางแคบ เดินเฉียงผ่านมุม'+TN[!WK[a]?a:b]+'ไม่ได้ เดินตรงก่อน'}",
    "if(!WK[a]||!WK[b])return bk(!WK[a]?bTop(l,f[1],f[0],f[1]):bTop(f[0],t,f[0],f[1]),nx,ny,'ทางแคบ เดินเฉียงผ่านมุม'+TN[!WK[a]?a:b]+'ไม่ได้ เดินตรงก่อน')}")
rep('world', "const b=CR9.blkAt(nx,ny,fx,fy);if(b)return b}}", "const b=CR9.blkAt(nx,ny,fx,fy);if(b)return bk('car_parked',nx,ny,b)}}")
rep('world', "return TF9.bumpTxt(u)}}", "return bk(u.v>=.3?'car_moving':'car_parked',nx,ny,TF9.bumpTxt(u))}}/* รอบ 226: รถวิ่งผ่าน (เร็ว 0.3 ขึ้นไป) กับรถจอด มีเสียงของตัวเอง */")
rep('world', "if(F[ZID]!=='mws'){F[ZID]='mws';return 1}", "if(F[ZID]!=='m5side_vil'){F[ZID]='m5side_vil';return 1}/* รอบ 226 */")
rep('world', "()=>!!window.__FZ77&&window.__FZ77[ZID]==='mws'", "()=>!!window.__FZ77&&window.__FZ77[ZID]==='m5side_vil'")
rep('world', "X0,Y0,N,ZID,ZN,T,G,WK,SF,TN,RD,", "X0,Y0,N,ZID,ZN,T,G,WK,SF,TN,WTOP,WTS,BTOP,FITR,wTop,bTop,wtBuild,wti:()=>WTI,bumpK,walkK,BK,W26,RD,")
rep('world', "init:()=>{zPut();ptPut();fzPut();MW.blk=blk;", "init:()=>{zPut();ptPut();fzPut();MW.blk=blk;MW.bumpK=bumpK;MW.walkK=walkK;")
rep('world', " MW.rule('w_grid',",
    " MW.rule('w_wtop','รอบ 226: ทุกช่องที่เดินได้ในย่านรื่นรมย์มีพื้นตามพื้นที่ 30 แบบ (เสียงเดินที่ผู้บงการเลือก หน้าเลือกเสียงชุดที่ 11) และทุกพื้นที่มีช่องจริง',()=>!!WTI&&W26.miss===0&&W26.n===WALKN&&W26.top.length===WTOP.length&&W26.top.every(c=>c>0),()=>{wtBuild()},{sys:'world'});\n"
    " MW.rule('w_btop','รอบ 226: ทุกจุดที่เดินชนได้ในย่านรื่นรมย์รู้ว่าชนอะไร (44 แบบ หน้าเลือกเสียงชุดที่ 12) ไม่มีจุดชนที่ไม่มีเสียงของตัวเอง',()=>W26.bn>0&&W26.bmiss===0&&W26.bmissL===0&&BTOP.every(t=>t==='car_parked'||t==='car_moving'||W26.bc[t]>0)&&(!BK.t||BTOP.includes(BK.t)),()=>{wtBuild();W26.bmissL=0},{sys:'world'});\n"
    " MW.rule('w_bk','รอบ 226: ตัวบอกสิ่งที่ชนและพื้นตามพื้นที่ (MW.bumpK MW.walkK) ชี้มาที่ระบบแผนที่',()=>MW.bumpK===bumpK&&MW.walkK===walkK,()=>{MW.bumpK=bumpK;MW.walkK=walkK},{sys:'world'});\n"
    " MW.rule('w_grid',")
# ================= audioSystem.js =================
seg('audio', "const GRP={mwconc:[8,", "\n  mwgate:[2,", "const GRP={/* รอบ 226: เสียงเท้า 5 ชุดเดิม (คอนกรีต หญ้า กรวด แผ่นหิน กระเบื้อง) และเสียงชน 2 ไฟล์เดิม (ชั้นทึบ ชั้นรั้วเหล็ก) ออกจากเกม ผู้บงการเลือกเสียงใหม่ให้ทุกพื้นที่และทุกสิ่งที่ชน (ตาราง G26) ไฟล์เดิมไม่มีที่ใช้ */")
FOOTN = sum(G26[k][0] for k in D['FSETS'])
ANEW = (
 " /* ===== รอบ 226 (ผู้บงการเลือก 13 ธ.ค. 2569 หน้าเลือกเสียงชุดที่ 11 และ 12): เสียงเท้า %d ชุด %d ไฟล์ และเสียงชน %d ไฟล์ จากชุดเสียงที่ผู้บงการส่งมา\n"
 "    ทุกพื้นที่ (30) และทุกสิ่งที่ชน (44) ได้เสียงที่ผู้บงการเลือก ชุดเดียวกันใช้ได้หลายพื้นที่ที่เป็นวัสดุเดียวกัน ความดังของพื้น FSG เท่ากันทุกพื้น (เท่ากับตอนผู้บงการฟังเลือก)\n"
 "    ไฟล์เสียงเท้า: ก้าวละไฟล์ ความดัง -22.5 dB (ค่า RMS 50 มิลลิวินาทีที่ดังที่สุด) / ไฟล์เสียงชน: ยอด 0.85 ถึง 0.90 / ข้อมูลเสียงชน wb192.p['mw1_'+สิ่งที่ชน] = [[ไฟล์, 0.8, 0]] ===== */\n"
 % (len(D['FSETS']), FOOTN, len(BK and set(BK.values()))) +
 " const G26=" + J(G26) + ";\n"
 " const FILES26=[];Object.keys(G26).forEach(k=>{for(let i=1;i<=G26[k][0];i++)FILES26.push('r_'+k+'_'+i)});\n"
 " FILES26.forEach(n=>{const k=/^r_(.+)_\\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+G26[k][1]});\n"
 " const FSETS=" + J(D['FSETS']) + ";/* ชุดเสียงเท้าของโลกปัจจุบัน (รอบ 226) */\n"
 " const FOOT=FILES26.filter(n=>FSETS.includes(/^r_(.+)_\\d+$/.exec(n)[1]));\n"
 " const FS=" + J({'m5' + t: FS[t] for t in WT}) + ";/* พื้น -> ชุดเสียงเท้า (ตรงกับ FSURF ในต้นฉบับ) */\n"
 " const FSG=.58;/* ความดังของทุกพื้น (เท่าพื้นของโลกปัจจุบันเดิม และเท่าตอนผู้บงการฟังเลือก) */\n"
 " const SURFT=" + J({'m5' + t: SN[t] for t in WT}) + ";/* ตรงกับ SURFN ในต้นฉบับ ชื่อตรงกับวัสดุของเสียงเท้าที่เล่นจริง */\n"
 " const BKF=" + J(BK) + ";/* สิ่งที่ชน -> กลุ่มไฟล์เสียงชน */\n"
 " const fsFix=()=>{let f=0;try{const U=AU();if(U&&U.FSURF)Object.keys(FS).forEach(k=>{const P=U.FSURF[k];if(!P||P.set!==FS[k]||P.r!==1||P.g!==FSG){U.FSURF[k]={set:FS[k],r:1,g:FSG};f++}});const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(SURFT).forEach(k=>{if(N[k]!==SURFT[k]){N[k]=SURFT[k];f++}})}catch(e){}return f};/* ตัวซ่อม: ตารางพื้นและชื่อพื้นของต้นฉบับกลับมาตรงกับตารางนี้ */\n")
seg('audio', " const FSETS=['mwconc','mwgrass','mwgravel','mwstone','mwtile'];", " const SCX=", ANEW)
rep('audio', "const FORD=['mwtile','mwstone','mwconc','mwgrass','mwgravel'];", "const FORD=FSETS.slice();/* รอบ 226 */")
rep('audio', "const setOf=n=>{const m=/^r_(mw[a-z]+)_/.exec(n);return m?m[1]:''};", "const setOf=n=>{const m=/^r_(m5[a-z0-9]+)_\\d+$/.exec(n);return m&&FSETS.includes(m[1])?m[1]:''};")
rep('audio', "P1.push('r_mwwall_1','r_mwfence_1');", "")
rep('audio', "  return [P1,['r_mwamb_1','r_mwroad_1','r_mwmoto_1'].concat(FILES.filter(n=>/^r_mwcar_/.test(n)),FILES10.filter(fileOk))]};",
    "  return [P1,['r_mwamb_1','r_mwroad_1','r_mwmoto_1'].concat(FILES.filter(n=>/^r_mwcar_/.test(n)),FILES10.filter(fileOk),FILES26.filter(n=>!setOf(n)))]};/* รอบ 226: เสียงชน 31 ไฟล์ต่อท้ายคิวไม่ด่วน (เสียงเท้าทุกชุดอยู่คิวด่วน เสียงรถและบรรยากาศได้ก่อนเหมือนเดิม เสียงชนที่ยังไม่พร้อมตัวเล่นเสียงชนขอถอดเองตอนชน) */")
rep('audio', "const ftWant=k=>{const n=GRP[k][0],L=[];", "const ftWant=k=>{const n=(G26[k]||[0])[0],L=[];")
rep('audio', "mine=new Set(FILES.concat([BEDN],FILES9,FILES10,FILES20));", "mine=new Set(FILES.concat([BEDN],FILES9,FILES10,FILES20,FILES26));")
rep('audio', "Object.keys(U.FT||{}).forEach(k=>{if(/^mw/.test(k))return;", "Object.keys(U.FT||{}).forEach(k=>{if(/^m(w|5)/.test(k))return;")
rep('audio', "const fsurfOk=()=>{const U=AU();return !!U&&!!U.FSURF&&!!AS.fsg&&Object.keys(FS).every(k=>{const P=U.FSURF[k],q=AS.fsg[k];return !!P&&!!q&&P.set===FS[k]&&P.set===q.set&&P.r===q.r&&P.g===q.g&&P.r===1&&P.g>0&&P.g<=1})};",
    "const fsurfOk=()=>{const U=AU();return !!U&&!!U.FSURF&&!!U.FT&&Object.keys(FS).every(k=>{const P=U.FSURF[k];return !!P&&P.set===FS[k]&&P.r===1&&P.g===FSG&&Array.isArray(U.FT[P.set])&&U.FT[P.set].length===G26[P.set][0]})};/* รอบ 226 */\n"
    " const used26=()=>{const U=AU(),M=man(),u=new Set();try{Object.keys(FS).forEach(q=>{const P=U.FSURF[q];if(P&&P.set===FS[q])(U.FT[P.set]||[]).forEach(x=>u.add(x))});const P=M&&M.wb192&&M.wb192.p;if(P)Object.keys(P).forEach(id=>{if(id===ZID||id.indexOf(ZID+'_')===0)(P[id]||[]).forEach(e=>u.add(e[0]))})}catch(e){}return FILES26.filter(n=>!u.has(n))};\n"
    " const bumpOk=()=>{try{const U=AU(),M=man(),P=M&&M.wb192&&M.wb192.p,W0=MW.sys.world;if(!U||!P||!W0||!Array.isArray(W0.BTOP)||!Array.isArray(P[ZID])||!P[ZID].length)return false;\n"
    "   return W0.BTOP.length===Object.keys(BKF).length&&W0.BTOP.every(t=>{const L=P[ZID+'_'+t];return Array.isArray(L)&&L.length===1&&L[0][0]==='r_'+BKF[t]+'_1'&&!!U.KN.url[L[0][0]]&&L[0][1]>0&&L[0][1]<=1})&&P[ZID].every(e=>FILES26.includes(e[0])&&!!U.KN.url[e[0]])}catch(e){return false}};")
rep('audio', "FILES,LAB,FOOT,FSETS,GRP,FS,SURFT,", "FILES,LAB,FOOT,FSETS,GRP,FS,SURFT,G26,FILES26,BKF,FSG,fsFix,used26,bumpOk,")
na = T['audio'].count('fsNew')
T['audio'] = T['audio'].replace('fsNew', 'fsFix'); T['home'] = T['home'].replace('AUS().fsNew()', 'AUS().fsFix()')
if na != 4: raise SystemExit('หยุด: fsNew ใน audioSystem.js เหลือ %d ที่ (ต้อง 4 หลังลบนิยาม)' % na)
rep('audio', 'used9,fsFix,FSNEW,CTX9', 'used9,CTX9')  # ตารางพื้นที่เพิ่มตอนตั้งระบบ (FSNEW) เลิกใช้ ทุกพื้นอยู่ในตารางพื้นของต้นฉบับ
rep('audio', "R('au_files','ไฟล์เสียงของโลกปัจจุบันทุกไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 206 หรือรอบ 207 ครบ (เสียงเท้าคอนกรีต 8 ไฟล์แทนเป็นเสียงบันทึกจริงในรอบ 220 ใบอนุญาต CC0)',()=>{const U=AU();return !!U&&FILES.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&(/^r_mwconc_/.test(n)?/ใบอนุญาต CC0 .* รอบ 220$/:/รอบ 20[67]$/).test(String(U.KNBY[n]||'')))},null,{s:1});",
    "R('au_files','ไฟล์เสียงของโลกปัจจุบันชุดรอบ 206 และ 207 ทุกไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 206 หรือรอบ 207 ครบ (รอบ 226: เสียงเท้าและเสียงชนชุดเดิมออกจากเกม ตรวจใน au_files26)',()=>{const U=AU();return !!U&&FILES.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 20[67]$/.test(String(U.KNBY[n]||'')))},null,{s:1});")
rep('audio', "R('au_ft','ชุดเสียงเท้าของโลกปัจจุบันครบ 5 ชุด จำนวนไฟล์ตามที่ประกาศ',()=>{const U=AU();return !!U&&!!U.FT&&FSETS.every(k=>same(U.FT[k],AS.ft&&AS.ft[k])&&U.FT[k].length===GRP[k][0])},",
    "R('au_ft','ชุดเสียงเท้าของโลกปัจจุบันครบ %d ชุด (รอบ 226) จำนวนไฟล์ตามที่ประกาศ',()=>{const U=AU();return !!U&&!!U.FT&&FSETS.every(k=>same(U.FT[k],AS.ft&&AS.ft[k])&&U.FT[k].length===G26[k][0])}," % len(D['FSETS']))
i = T['audio'].index("R('au_fdif',"); j = T['audio'].index('\n', i)
if T['audio'].count("R('au_fdif',") != 1: raise SystemExit('หยุด: au_fdif')
T['audio'] = T['audio'][:i] + ("R('au_fs26','รอบ 226: พื้น 30 พื้นที่ของย่านรื่นรมย์ (ระบบแผนที่) มีชุดเสียงเท้าและชื่อพื้นตามที่ผู้บงการเลือกครบทุกพื้นที่ และชุดเสียงเท้าทุกชุดมีพื้นที่ใช้',()=>{const W0=MW.sys.world;return !!W0&&Array.isArray(W0.WTS)&&W0.WTS.length===Object.keys(FS).length&&W0.WTS.every(k=>FSETS.includes(FS[k])&&!!SURFT[k])&&FSETS.every(s=>Object.keys(FS).some(k=>FS[k]===s))},null,{s:1});") + T['audio'][j:]
rep('audio', "R('au_fsurf','พื้น 8 แบบของโลกปัจจุบันชี้ไปชุดเสียงเท้าที่ถูกต้อง ความดังตามที่ประกาศ',fsurfOk,()=>{const U=AU();fsFix();snap();Object.keys(FS).forEach(k=>{const q=AS.fsg&&AS.fsg[k];if(q)U.FSURF[k]={set:q.set,r:q.r,g:q.g}})});",
    "R('au_fsurf','พื้น 30 พื้นที่ของโลกปัจจุบันชี้ไปชุดเสียงเท้าที่ผู้บงการเลือก ความดังตามที่ประกาศ (รอบ 226)',fsurfOk,()=>{fsFix();snap()});")
rep('audio', " R('au_scnx',",
    " R('au_files26','รอบ 226: เสียงเท้า %d ชุด (%d ไฟล์) และเสียงชน %d ไฟล์ของย่านรื่นรมย์ ฝังในชุดเสียงหลัก มีที่มา (ชุดเสียงที่ผู้บงการส่งมา) และป้ายรอบ 226 ครบ',()=>{const U=AU();return !!U&&FILES26.length===%d&&FOOT.length===%d&&FILES26.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/^ชุดเสียงที่ผู้บงการส่งมา ไฟล์ .* รอบ 226$/.test(String(U.KNBY[n]||'')))},null,{s:1});\n"
    % (len(D['FSETS']), FOOTN, len(set(BK.values())), sum(v[0] for v in G26.values()), FOOTN) +
    " R('au_used26','รอบ 226: ไฟล์เสียงเท้าและเสียงชนของรอบ 226 ทุกไฟล์มีที่ใช้ในเกม',()=>used26().length===0,null,{s:1});\n"
    " R('au_bump26','รอบ 226: สิ่งที่ชนได้ทั้ง 44 แบบในย่านรื่นรมย์มีเสียงชนของตัวเองตามที่ผู้บงการเลือก (ข้อมูล wb192 ในชุดเสียง ไฟล์ฝังครบ)',bumpOk,null,{s:1});\n"
    " R('au_scnx',")
# ================= homeSystem.js =================
rep('home', "const surfOk=()=>{try{const U=AU();return !!U&&!!U.FSURF&&!!U.FSURF.mwc&&U.FSURF.mwc.set==='mwtile'&&!!U.FSURF.mww&&U.FSURF.mww.set==='wood'&&!!U.FT&&Array.isArray(U.FT.wood)&&U.FT.wood.length>0}catch(e){return false}};",
    "const surfOk=()=>{try{const A=AUS();return !!A&&typeof A.fsurfOk==='function'&&A.fsurfOk()&&['m5lobby','m5cab','m5hall','m5room_wood','m5room_tile','m5room_bath','m5room_balc','m5fac_land','m5fac_deck','m5fac_gym'].every(k=>!!A.FS[k])}catch(e){return false}};/* รอบ 226: พื้นในคอนโดแยก 10 พื้นที่ ชุดเสียงเท้าตามที่ผู้บงการเลือก ตรวจผ่านระบบเสียง */")
rep('home', "R('hm_surf','พื้นกระเบื้องและพื้นไม้ในคอนโดมีชุดเสียงเท้า',", "R('hm_surf','พื้นทุกพื้นที่ในคอนโดมีชุดเสียงเท้าตามที่ผู้บงการเลือก (รอบ 226)',")
if 'AUS().fsFix()' not in T['home']: raise SystemExit('หยุด: ตัวซ่อม hm_surf')
# ================= ก้าวในฉากที่เล่นเอง (คอนโด ชีวิตประจำวัน) ใช้ชุดเสียงเท้าของพื้นที่ยืนอยู่ =================
i = T['audio'].find("const play=(n,o,tr)=>{try{const r=HOOK.envK(n,o);")
if i < 0 or T['audio'].count("const play=(n,o,tr)=>{try{const r=HOOK.envK(n,o);") != 1: raise SystemExit('หยุด: ไม่พบตัวเล่นเสียง play')
j = T['audio'].index('\n', i) + 1
T['audio'] = T['audio'][:j] + (" const stepNow=g=>{try{const U=AU(),st=FS[MW.surf(S.x,S.y)]||FS.m5side_vil,L=(U&&U.FT&&U.FT[st])||[];if(!L.length)return false;return play(L[Math.floor(Math.random()*L.length)],{g:+g>0?+g:.55,bus:'sfx',att:.004,rel:.05})}catch(e){MW.er('audio','เสียงก้าวในฉาก',e);return false}};"
  "/* รอบ 226: เสียงก้าวในฉากที่เล่นเอง (เข้าออกคอนโด ลิฟต์ ห้องพัก ชีวิตประจำวัน) ใช้ชุดเสียงเท้าของพื้นที่ที่ยืนอยู่ตามที่ผู้บงการเลือก เดิมใช้กระเบื้องชุดเดิมทุกที่ */\n") + T['audio'][j:]
rep('audio', "G26,FILES26,BKF,FSG,fsFix,used26,bumpOk,", "G26,FILES26,BKF,FSG,fsFix,used26,bumpOk,stepNow,")
rep('home', "const foot=f=>{try{const U=AU(),A9=AUS();if(!A9)return;let n='r_mwtile_'+(1+Math.floor(Math.random()*8));if(f==='wood'&&U&&U.FT&&Array.isArray(U.FT.wood)&&U.FT.wood.length)n=U.FT.wood[Math.floor(Math.random()*U.FT.wood.length)];A9.play(n,{g:.55,bus:'sfx',att:.004,rel:.05})}catch(e){}};",
    "const foot=f=>{try{const A9=AUS();if(A9&&A9.stepNow)A9.stepNow(.55)}catch(e){}};/* รอบ 226: ก้าวในฉากคอนโด (เข้าออกล็อบบี้ ลิฟต์ ห้องพัก) ใช้ชุดเสียงเท้าของพื้นที่ยืนอยู่ตามที่ผู้บงการเลือก */")
rep('home', "for(let i=1;i<=8;i++)L.push('r_mwtile_'+i);if(U.FT&&Array.isArray(U.FT.wood))U.FT.wood.forEach(n=>L.push(n));",
    "try{const A9=AUS();if(A9&&A9.FS&&U.FT)['m5plaza_condo','m5lobby','m5cab','m5hall','m5room_wood','m5room_tile','m5room_bath','m5room_balc','m5fac_land','m5fac_deck','m5fac_gym'].forEach(k=>(U.FT[A9.FS[k]]||[]).forEach(n=>{if(!L.includes(n))L.push(n)}))}catch(x){}/* รอบ 226: ชุดเสียงเท้าของทุกพื้นที่ในคอนโด */")
rep('life', "A9.play('r_mwtile_'+(1+Math.floor(Math.random()*8)),{g:.6,bus:'sfx',att:.004,rel:.05})", "A9.stepNow(.6)/* รอบ 226: ก้าวตามพื้นที่ยืนอยู่ */")
# ================= ข่าว F5 และคู่มือของรอบ 226 (ข่าวอยู่บนสุดเหนือข่าวรอบก่อน บทเรียน B205-03) =================
NB = ['เสียงเดินในย่านรื่นรมย์ กรุงเทพมหานคร แยกตามพื้นที่ 30 แบบ ทุกพื้นที่มีเสียงของวัสดุจริง เช่น ถนนเลียบเมือง ถนนในหมู่บ้าน ทางม้าลาย ทางเท้า สนามหญ้า ลานกรวด ร้านสะดวกซื้อ ร้านกาแฟ ร้านเช่ารถ และคอนโดทุกชั้น',
      'เดินเข้าพื้นที่ใหม่ เกมบอกชื่อพื้นตามวัสดุที่ได้ยิน เช่น เหยียบพรมทางเดินชั้นห้องพัก เหยียบพื้นโลหะในลิฟต์ เหยียบพื้นไม้ระเบียงห้องพัก',
      'เสียงเดินชนแยกตามสิ่งที่ชน 44 แบบ เช่น กำแพง รั้ว ประตูรั้ว พุ่มไม้ ต้นไม้ เกาะกลางถนน กระจกหน้าร้าน ชั้นวางสินค้า ตู้แช่ เคาน์เตอร์ โต๊ะ เตียง โซฟา ประตูลิฟต์ และขอบสระว่ายน้ำ',
      'เดินชนรถที่จอดอยู่ได้ยินเสียงชนตัวรถ ก้าวลงไปหน้ารถที่กำลังวิ่งผ่านได้ยินเสียงแตรเตือน',
      'เสียงก้าวตอนเข้าออกคอนโด ขึ้นลงลิฟต์ และเข้าออกห้องพัก ใช้เสียงของพื้นที่ที่ยืนอยู่',
      'ทุกเสียงเป็นเสียงบันทึกจริง ไม่มีปุ่มใหม่ ปุ่มทุกปุ่มใช้ได้เหมือนเดิม']
NEWS226 = (
 " /* ---------- รอบ 226: ข่าว F5 และคู่มือ (ข่าวอยู่บนสุดเหนือข่าวรอบก่อนเสมอ ตัวตรวจ au_news226 au_guide226 ซ่อมได้) ---------- */\n"
 " const H226='รอบ 226: เสียงเดินแยกทุกพื้นที่ และเสียงชนแยกทุกสิ่งในย่านรื่นรมย์ กรุงเทพมหานคร',TT226='เสียงเดินทุกพื้นที่และเสียงชนทุกสิ่ง รอบ 226',NB226=" + J(NB) + ";\n"
 " const old226=n=>{const m=/^r(\\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<226};\n"
 " const nPut226=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;/* เว้นเลข 100: ข่าวรอบ 222 ถึง 224 ที่ระบบอื่นลงทีหลังในลูปแรก (วัดได้สูงขึ้นรวม 47) ได้เลขต่ำกว่าเสมอ (เลขของเขาคิดจากข่าวที่เก่ากว่าเขา ไม่นับข่าวนี้) */\n"
 "   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r226'&&Number.isFinite(n.id)&&(old226(n)||!/^r2\\d\\d/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r226');let f=0;\n"
 "   if(o){if(o.id<=mx){o.id=mx+100;f=1}}else{NEWS.push({id:mx+100,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r226',h:H226,b:NB226.slice()});f=1}return f}catch(e){MW.er('audio','ข่าวรอบ 226',e)}return 0};\n"
 " const newsOk226=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r226');return !!n&&!NEWS.some(x=>x&&x!==n&&(old226(x)||!/^r2\\d\\d/.test(String(x.gd||'')))&&x.id>=n.id)};\n"
 " const gOpen226=()=>{try{menu('คู่มือ '+TT226,NB226.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'auguide226',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){MW.er('audio','คู่มือรอบ 226',e)}};\n"
 " const gPut226=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r226!==gOpen226){G0.r226=gOpen226;f++}}catch(e){}\n"
 "  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT226);if(!e){G.push([TT226,NB226.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==NB226.length||e[1].some((t,i)=>t!==NB226[i])){e[1]=NB226.slice();f++}}}catch(e){}return f};\n")
i = T['audio'].find(" const used26=()=>")
if i < 0: raise SystemExit('หยุด: ไม่พบ used26')
T['audio'] = T['audio'][:i] + NEWS226 + T['audio'][i:]
rep('audio', "G26,FILES26,BKF,FSG,fsFix,used26,bumpOk,stepNow,", "G26,FILES26,BKF,FSG,fsFix,used26,bumpOk,stepNow,H226,TT226,NB226,nPut226,newsOk226,gOpen226,gPut226,")
rep('audio', "start:()=>{fsFix();snap();reg();labels();setTimeout(()=>{reg();labels()},3000)},", "start:()=>{fsFix();snap();reg();labels();gPut226();nPut226();setTimeout(()=>{reg();labels();gPut226();nPut226()},3000)},")
rep('audio', "if(now-(AS.wT||0)>2000){AS.wT=now;", "if(now-(AS.wT||0)>2000){AS.wT=now;gPut226();if(MW.started&&!newsOk226())nPut226();/* รอบ 226: ข่าวและคู่มือ ตรวจทุก 2 วินาที */")
rep('audio', " R('au_scnx',",
    " R('au_news226','รอบ 226: ข่าว F5 ของรอบ 226 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||newsOk226(),()=>{nPut226()},{g:3000});\n"
    " R('au_guide226','รอบ 226: คู่มือละเอียดของรอบ 226 อยู่ในคู่มือเกม',()=>!!window.__GOPEN&&window.__GOPEN.r226===gOpen226&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT226&&Array.isArray(x[1])&&x[1].length===NB226.length),()=>{gPut226()},{g:3000});\n"
    " R('au_scnx',")
# ================= ชื่อเกมอื่นในคำอธิบาย (ผู้บงการสั่ง 13 ธ.ค. 2569 ห้ามเอ่ยถึงเกมอื่นในเกมและหน้าเว็บ) =================
for k in T:
    T[k] = re.sub(r'เกม(ร้านกาแฟ)?\s*CafeTycoon', lambda m: 'เกม' + (m.group(1) or '') + 'ต้นแบบ', T[k]); T[k] = T[k].replace('CafeTycoon', 'เกมต้นแบบ')
# ================= ตรวจผล =================
OLD = re.compile(r"['\"]mw(conc|stone|tile|grass|gravel|wall|fence)['\"]|r_mw(conc|stone|tile|grass|gravel|wall|fence)_|'mw[rsxpqgvfcw]'|\bmw[rsxpqgvfcw]:|\bfsNew\b|\bFSNEW\b|CafeTycoon")
for k, s in T.items():
    for m in OLD.finditer(s):
        line = s[s.rfind('\n', 0, m.start()) + 1: s.find('\n', m.start())]
        if '/*' in line[:line.find(m.group(0))] and '*/' not in line[line.rfind('/*', 0, line.find(m.group(0))):line.find(m.group(0))]: continue  # อยู่ในคำอธิบาย
        raise SystemExit('หยุด: %s ยังอ้างของเดิม %r ที่ %r' % (k, m.group(0), line[:160]))
for k, p in F.items(): open(p, 'w', encoding='utf8').write(T[k])
print('แก้โค้ดต้นฉบับครบ: worldSystem audioSystem homeSystem และล้างชื่อเกมอื่น')
