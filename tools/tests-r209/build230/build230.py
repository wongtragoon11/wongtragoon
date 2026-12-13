#!/usr/bin/env python3
# รอบ 230 (13 ธ.ค. 2569): สร้าง index.html จากรุ่นรอบ 229 (คอมมิต 934cfd0) แทนบล็อกโลกปัจจุบัน + แก้ฟังก์ชันต้นฉบับนอกบล็อก 8 จุด + เสียงท่อไอเสียบันทึกจริง 3 ไฟล์
# ผู้บงการสั่ง 15:13 "ปุ่มเรียกรถมาไว้ข้างกาย ไม่ว่าจะอยู่โลกไหน ขับได้หมด" และ "ตอนต่อสู้ เสียงผู้หญิงประเภทผู้หญิงยังเป็นเสียงผู้ชาย"
# 16:07 "เสียงด้านท้าย รถใหญ่เสียงทึ่มๆ เสียงท่อดังๆ" 16:55 "ให้มันวิ่งไม่จำกัดความเร็ว" 16:56 "ลงจากรถแล้วยืนที่ที่รถจอดทับอยู่ กดแล้วมีตัวเลือกให้ต้องกด Enter"
# ใช้: python3 build230.py ไฟล์รอบ229 ไฟล์ออก เลขรุ่น บล็อก.js
import sys, re, os, json, base64
src, dst, build, bundf = sys.argv[1:5]
D = os.path.dirname(os.path.abspath(__file__))
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 229 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 229) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 229')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
def rep(o, n, c=1):
    global out
    k = out.count(o)
    if k != c: raise SystemExit('หยุด: ฟังก์ชันต้นฉบับ พบ %d ที่ (ต้อง %d): %r' % (k, c, o[:80]))
    out = out.replace(o, n)
# ---------- ฟังก์ชันต้นฉบับนอกบล็อก (แก้ที่ต้นฉบับ ไม่ห่อทับ กฎหมวด 6) ----------
# 1 move: นั่งในรถทุกโลก เดินอัตโนมัติไม่ขยับตัวคนออกจากที่นั่ง ระบบรถเปลี่ยนเป็นขับอัตโนมัติเอง (เดิมเฉพาะโลกปัจจุบัน)
rep('c9.on&&walk===true&&z.mw', 'c9.on&&walk===true')
# 2 ถึง 5 เสียงร้องตอนต่อสู้ของผู้อาวุโสและศิษย์ตามเพศของเขา (เดิมใช้เสียงผู้ชายทุกคน และบางที่ใช้เสียงตายของผู้เล่น)
rep("if(n.hp>0){fAct(o,'hurt');", "if(n.hp>0){fAct(o,n.sx==='f'?'fhurt':'hurt');")
rep("fAct(o,'die');/* รอบ 222 ส่วนที่ 10: ศิษย์ตายไม่ส่งเสียงตายของเจ้าให้คนรอบตัว */",
    "fAct(o,n.sx==='f'?'fdie':'die');/* รอบ 222 ส่วนที่ 10: ศิษย์ตายไม่ส่งเสียงตายของเจ้าให้คนรอบตัว รอบ 230: ร้องตามเพศของผู้อาวุโสหรือศิษย์คนนั้น */")
rep("try{uqRun(()=>sfx('die'))}catch(e){}/* รอบ 222 ส่วนที่ 10: เสียงเตือนศิษย์ตายได้ยินคนเดียว (sfx die เดิมส่งรหัสตายของเจ้า) */",
    "/* รอบ 230 (ผู้บงการแจ้ง 15:13 ตอนต่อสู้ ตัวละครหญิงยังเป็นเสียงผู้ชาย): ไม่เล่นเสียงตายของเจ้าตอนศิษย์ตายแล้ว เดิมเป็นเสียงตายตามเพศของเจ้า ศิษย์หญิงจึงได้เสียงผู้ชาย และดังทับเสียงร้องของศิษย์ เหลือเสียงร้องตอนตายที่ตัวศิษย์ตามเพศของเขา */")
rep("o.tf84=day();o.hp=1;sv();try{sfx('die')}catch(e){}",
    "o.tf84=day();o.hp=1;sv();try{if(u.pet)snd('thud_b',.7);else{const AU=window.__AUDIO;if(AU&&AU.seqPlay)uqRun(()=>AU.seqPlay(o.sx==='f'?'fdie':'die',1))}}catch(e){}/* รอบ 230: ผู้อาวุโสหรือศิษย์ล้มเหลวต่อทัณฑ์ ร้องตามเพศของเขา สัตว์อสูรร่างล้ม (เดิมเล่นเสียงตายของเจ้าและส่งรหัสตายของเจ้าให้คนรอบตัว คนรอบตัวนึกว่าเจ้าตาย) */")
# 6 ถึง 8 เลือกเพศของผู้อาวุโสและศิษย์
SX = ("/* รอบ 230 (ผู้บงการแจ้ง 13 ธ.ค. 2569 15:13 ตอนต่อสู้ ตัวละครหญิงยังเป็นเสียงผู้ชาย): ผู้อาวุโสและศิษย์มีเพศ sx (m ชาย f หญิง ไม่มี = ชาย) เลือกต่อจากตั้งชื่อ หรือเปลี่ยนที่เมนูเจ้าสำนัก "
      "เสียงร้องเจ็บและร้องตอนตายตามเพศของเขา ตัวตรวจ CHK ฟ้องค่าผิด normPS ลบค่าผิด */\n"
      "function sxAsk(i,cb){const n=S.ps&&S.ps.npcs[i];if(!n||!n.n){if(cb)cb();return}const role=n.r==='e'?'ผู้อาวุโส':'ศิษย์';"
      "menu('ตั้งชื่อ'+role+'ว่า '+n.n+' แล้ว เลือกเพศของ'+role+'คนนี้ เสียงร้องตอนต่อสู้ตามเพศนี้',[{t:'ชาย',v:'m'},{t:'หญิง',v:'f'}],{ent:x=>{mode='play';mn=null;const q=S.ps&&S.ps.npcs[i];"
      "if(q&&x&&(x.v==='m'||x.v==='f')){q.sx=x.v;try{save()}catch(e){}say(role+' '+q.n+' เป็นเพศ'+(x.v==='f'?'หญิง':'ชาย')+' แล้ว')}if(cb)setTimeout(()=>{try{cb()}catch(e){}},900)}})}\n"
      "function sxList(sel){const p=S.ps;if(!p||!validPS(p))return;normPS(p);const L=p.npcs.map((n,i)=>({n,i})).filter(a=>a.n&&a.n.n);if(!L.length)return say('ยังไม่มี NPC ที่ตั้งชื่อ ไปตั้งชื่อที่กระดานสำนักก่อน');"
      "const it=L.map(a=>({t:(a.n.r==='e'?'ผู้อาวุโส':'ศิษย์')+' '+a.n.n+' เพศ'+(a.n.sx==='f'?'หญิง':a.n.sx==='m'?'ชาย':'ยังไม่ได้เลือก ใช้เสียงผู้ชาย')+' กดเพื่อเปลี่ยน',k:a.i}));it.push({t:'กลับ',back:1});"
      "menu('เพศของผู้อาวุโสและศิษย์ เสียงร้องตอนต่อสู้ตามเพศ',it,{ent:x=>{if(x.back)return masterMenu();const q=S.ps&&S.ps.npcs[x.k];if(!q)return say('ไม่พบ NPC');const at=mn?mn.i:0;"
      "q.sx=q.sx==='f'?'m':'f';try{save()}catch(e){}sfx('toggle');say((q.r==='e'?'ผู้อาวุโส':'ศิษย์')+' '+q.n+' เป็นเพศ'+(q.sx==='f'?'หญิง':'ชาย'));sxList(at)}});if(mn&&sel>0)mn.i=Math.min(sel,it.length-1)}\n"
      "window.__SXL=sxList;window.__SXA=sxAsk;\n"
      "CHK.push(()=>{try{const p=S.ps;if(!p||!Array.isArray(p.npcs))return[];const b=p.npcs.filter(n=>n&&n.sx!==undefined&&n.sx!=='m'&&n.sx!=='f').length;return b?['รอบ 230: เพศของผู้อาวุโสหรือศิษย์ผิด '+b+' คน']:[]}catch(e){return['รอบ 230 ตัวตรวจเพศของ NPC พัง '+e.message]}});\n"
      "function nameNext(){")
rep("function nameNext(){", SX)
rep("say('ตั้งชื่อ'+role+'ว่า '+S.ps.npcs[i].n+' แล้ว');nameNext()", "sxAsk(i,nameNext)")
rep("{t:'ดูข้อมูลผู้อาวุโสและศิษย์ เลือด โจมตี ป้องกัน พลังรวม ทีละคน',a:'finfo'},",
    "{t:'ดูข้อมูลผู้อาวุโสและศิษย์ เลือด โจมตี ป้องกัน พลังรวม ทีละคน',a:'finfo'},{t:'เพศของผู้อาวุโสและศิษย์ เสียงร้องตอนต่อสู้ตามเพศ',a:'fsx'},")
rep("if(x.a==='finfo')return foInfoList();", "if(x.a==='finfo')return foInfoList();if(x.a==='fsx')return window.__SXL?window.__SXL(0):say('ระบบเพศของผู้อาวุโสและศิษย์ยังไม่พร้อม');")
rep("function normPS(p){if(!p||typeof p!=='object'||!Array.isArray(p.npcs))return;",
    "function normPS(p){if(!p||typeof p!=='object'||!Array.isArray(p.npcs))return;p.npcs.forEach(n=>{if(n&&typeof n==='object'&&n.sx!==undefined&&n.sx!=='m'&&n.sx!=='f')delete n.sx});/* รอบ 230 */")
# ---------- เสียงใหม่ 3 ไฟล์: ชุดเสียงหลัก ที่มา จำนวน ----------
META = json.load(open(os.path.join(D, 'snd', 'meta.json')))
FS = 'ดึงจากชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ '
CRED = {
 'r_mwexs_1': 'Freesound เลขเสียง 332387 ชื่อ idle_mitsubishi_lancer_exhaust_rear_side ผู้บันทึก gladkiy ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริงที่ท่อไอเสียท้ายรถเก๋ง ' + FS + 'clips/dev/332387.wav ตัดช่วงวินาที 2.0 ถึง 6.3 ทำลูปต่อเนื่อง (เหลื่อม 0.3 วินาที) ปรับความดัง ใช้เป็นเสียงท่อไอเสียของรถเก๋งเล็ก รถเก๋งกลาง และรถหรู',
 'r_mwexp_1': 'Freesound เลขเสียง 113180 ชื่อ Aston Exhaust 2 ผู้บันทึก victormalloy ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริงที่ท่อไอเสียรถสปอร์ต ' + FS + 'clips/dev/113180.wav ตัดช่วงวินาที 1.0 ถึง 3.6 ทำลูปต่อเนื่อง ปรับความดัง ใช้เป็นเสียงท่อไอเสียของรถสปอร์ต',
 'r_mwexb_1': 'Freesound เลขเสียง 49643 ชื่อ 68 Galaxie tailpipe idle ผู้บันทึก acousticmirror ใบอนุญาต CC BY 3.0 (ให้เครดิตผู้บันทึก acousticmirror) เสียงบันทึกจริงที่ปลายท่อไอเสียของรถเครื่องใหญ่ 8 สูบ ' + FS + 'clips/dev/49643.wav ตัดช่วงวินาที 8.6 ถึง 11.9 ช่วงเสียงทุ้ม ทำลูปต่อเนื่อง ปรับความดัง ใช้เป็นเสียงท่อไอเสียของรถตู้และรถบรรทุก (รถบรรทุกเล่นช้าลงให้ทุ้มลึกกว่า)'}
if out.count('const KNBY={') != 1: raise SystemExit('หยุด: ที่มาเสียงไม่ใช่รุ่นที่คาด')
for k in CRED:
    if ('"%s":' % k) in out: raise SystemExit('หยุด: ชื่อเสียงใหม่ซ้ำ ' + k)
out = out.replace('const KNBY={', 'const KNBY={' + ','.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(CRED[k], ensure_ascii=False) for k in CRED) + ',')
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0]); tot1 = tot0 + len(CRED)
out = out.replace('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 230: เสียงท่อไอเสีย r_mwexs_1 r_mwexp_1 r_mwexb_1 (เพิ่ม 3) */' % tot1)
tag = '<script type="application/json" id="sfxpack">'
if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = out.index(tag) + len(tag); j = out.index('</script>', i); P0 = json.loads(out[i:j])
if json.dumps(P0) != out[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
if len(P0) != tot0: raise SystemExit('หยุด: ชุดเสียงหลักไม่ใช่รุ่นที่คาด %d' % len(P0))
for k in CRED:
    mp3 = open(os.path.join(D, 'snd', k + '.mp3'), 'rb').read()
    if not (8000 < len(mp3) < 60000) or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
    b64 = base64.b64encode(mp3).decode('ascii')
    if any(isinstance(v, dict) and v.get('b') == b64 for v in P0.values()): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว ' + k)
    mm = META[k]; P0[k] = {'b': b64, 'd': mm['d'], 'l': mm['l']}
out = out[:i] + json.dumps(P0) + out[j:]
# ชื่อเกมอื่น: ไม่มีในไฟล์เกม (กฎถาวร rules/standing-orders-r224.md ข้อ 1)
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon']), re.I)
if NX.search(out): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์ %r' % NX.search(out).group(0))
need = [("(รอบ 230) ===== */", 1), ("R('rc_news230'", 1), ("R('rc_guide230'", 1), ("R('rc_call'", 1), ("R('rc_x'", 1), ("R('rc_ow'", 1), ("gd:'r230'", 1), ("gd:'r229'", 1), ("gd:'r228'", 1),
        ("const owRoute=(gx,gy)=>", 1), ("const callSpot=()=>", 1), ("const XF={eco:", 1), ("c9.on&&walk===true&&z.mw", 0), ("c9.on&&walk===true", 1), ("MW.reg('car'", 1),
        ("window.__BAGU={", 1), ("function npcPick(z){", 1), ('"r_mwexs_1": {"b": "', 1), ('"r_mwexp_1": {"b": "', 1), ('"r_mwexb_1": {"b": "', 1), ('"r_mwrevb_1": {"b": "', 1),
        ("function sxAsk(i,cb){", 1), ("window.__SXL=sxList", 1), ("fAct(o,n.sx==='f'?'fhurt':'hurt')", 1), ("fAct(o,n.sx==='f'?'fdie':'die')", 1), ("try{uqRun(()=>sfx('die'))}catch(e){}", 0),
        ("o.hp=1;sv();try{sfx('die')}catch(e){}", 0), ("capNow", 0), ("const occWhy=(x,y)=>", 1), ("rxPos(r||{x,y,T},o)", 1), ("const revBeep=now=>", 1), ("CR9.owKey(a)", 1), ("CR9.owBlk(nx,ny,fx,fy)", 1),
        ("const KN_TOTAL=%d," % tot1, 1), ("kput('ok','carcall ", 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 229)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'ขนาด', len(out.encode('utf8')), 'เสียง', tot0, '->', tot1)
