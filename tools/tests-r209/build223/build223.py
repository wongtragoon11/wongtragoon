#!/usr/bin/env python3
# รอบ 223: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 222 ส่วนที่ 7 คอมมิต 4500f4a) แทนบล็อกโลกปัจจุบันทั้งก้อน (เพิ่ม systems/carSystem.js ร้านเช่ารถและรถยนต์)
# ฝังเสียงรถชุดใหม่ (build_audio223.py) ในชุดเสียงหลัก ใส่ที่มาใน KNBY และแก้ฟังก์ชันต้นฉบับนอกบล็อก 2 จุด (แก้ที่ต้นฉบับ ไม่ห่อทับ)
#  1 ตัวผสมเสียง mixInit: ช่องเสียงของโลกข้างนอก (amb pl world foot mon) ผ่านตัวกรองห้องโดยสาร (ตัดเสียงแหลมและความดัง) ค่าเริ่มต้นผ่านตรงทุกความถี่
#    HOOK.cabin(เปิด ความถี่ตัด ความดัง เวลา) ให้ระบบรถเรียกตอนนั่งในรถ HOOK.cabinState() ให้ตัวตรวจอ่าน
#  2 ตัวเล่นเสียงการกระทำของผู้เล่นอื่น plHear: รหัส cr (เสียงเครื่องรถยนต์เช่าของเขา) ส่งให้ระบบรถเล่น แบบเดียวกับรหัส bk ของรถมอเตอร์ไซค์
# ใช้: python3 build223.py ไฟล์รอบ222 ไฟล์ออก เลขรุ่น บล็อก.js โฟลเดอร์เสียงรอบ223
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, re, json, os
src, dst, build, bundf, AUD = sys.argv[1:6]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 221 (5 ถึง 12 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 221) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 221')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:90]))
    out = out.replace(o, n); n_edit += 1
# ---------- 1 เสียงรถชุดใหม่ ----------
ENT = json.load(open(os.path.join(AUD, 'entries223.json'), encoding='utf8'))
CRED = json.load(open(os.path.join(AUD, 'credit223.json'), encoding='utf8'))
NEWN = sorted(ENT)
if len(NEWN) != 41 or set(NEWN) != set(CRED): raise SystemExit('หยุด: ไฟล์เสียงรอบ 223 ต้องมี 41 ไฟล์ พร้อมที่มาครบ พบ %d' % len(NEWN))
for x in NEWN:
    if not re.fullmatch(r'r_lnc[0-9a-z]{2}_1', x) or not CRED[x].endswith(' รอบ 223') or re.search(r'undefined|NaN|null|บัตร|"', CRED[x]): raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
rep('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 223: เสียงรถยนต์เช่า 6 คัน เครื่องในรถและนอกรถ สตาร์ท ดับเครื่อง ประตู แตรรถใหญ่ ไฟเลี้ยว เตือนน้ำมัน เติมน้ำมัน กระจกไฟฟ้า %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
tag = '<script type="application/json" id="sfxpack">'
if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = out.index(tag) + len(tag); j = out.index('</script>', i)
body = out[i:j]; P0 = json.loads(body)
if any(x in P0 for x in NEWN): raise SystemExit('หยุด: ชื่อไฟล์เสียงใหม่ซ้ำกับของเดิม')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
if len({ENT[x]['b'] for x in NEWN}) != len(NEWN): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกันเอง')
if any(ENT[x]['b'] == P0[y].get('b') for x in NEWN for y in P0 if isinstance(P0[y], dict)): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว')
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(NEWN) or any(P1[x]['b'] != ENT[x]['b'] for x in NEWN) or any(P1[x] != P0[x] for x in P0): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
out = out[:i] + body + out[j:]; n_edit += 1
# ---------- 2 ตัวกรองห้องโดยสารในตัวผสมเสียง (แก้ mixInit ต้นฉบับ) ----------
rep("const mixInit=c=>{if(MIX.c===c&&MIX.master)return MIX;try{",
    "/* รอบ 223 (ผู้บงการสั่ง 12 ธ.ค. 2569 เข้าไปในรถแล้วเงียบ): ช่องเสียงของโลกข้างนอกผ่านตัวกรองห้องโดยสาร ตัดเสียงแหลมด้วยตัวกรองผ่านต่ำแบบไม่มียอด และลดความดัง\n"
    "     ไม่ได้นั่งในรถ = ความถี่ตัดเท่าครึ่งหนึ่งของอัตราสุ่ม (ตัวกรองผ่านตรงทุกความถี่ตามมาตรฐาน Web Audio) ความดัง 1 เท่าเสียงเดิมทุกอย่าง เสียงของรถตัวเอง (ช่อง skill) และเสียงพูดไม่ผ่านตัวกรอง */\n"
    " const CABK={amb:1,pl:1,world:1,foot:1,mon:1},CAB={on:0,lp:0,g:1,n:0,err:0};\n"
    " const mixInit=c=>{if(MIX.c===c&&MIX.master)return MIX;try{")
rep("if(k==='mon'){const hp=c.createBiquadFilter(),lp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=300;hp.Q.value=-3.0103;lp.type='lowpass';lp.frequency.value=3000;lp.Q.value=-3.0103;g.connect(hp);hp.connect(lp);o=lp;bus[k]={g,hp,lp}}else bus[k]={g};\n     o.connect(master);",
    "if(k==='mon'){const hp=c.createBiquadFilter(),lp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=300;hp.Q.value=-3.0103;lp.type='lowpass';lp.frequency.value=3000;lp.Q.value=-3.0103;g.connect(hp);hp.connect(lp);o=lp;bus[k]={g,hp,lp}}else bus[k]={g};\n"
    "     if(CABK[k]){const cf=c.createBiquadFilter(),cg=c.createGain();cf.type='lowpass';cf.Q.value=-3.0103;cf.frequency.value=CAB.on&&CAB.lp>0?CAB.lp:c.sampleRate/2;cg.gain.value=CAB.on?CAB.g:1;o.connect(cf);cf.connect(cg);o=cg;bus[k].cf=cf;bus[k].cg=cg}/* รอบ 223: ตัวกรองห้องโดยสาร */\n"
    "     o.connect(master);")
rep("  const busIn=(c,name)=>{const M=mixInit(c);const b=M.bus[name]||M.bus.skill;return b?b.g:c.destination};",
    "  const busIn=(c,name)=>{const M=mixInit(c);const b=M.bus[name]||M.bus.skill;return b?b.g:c.destination};\n"
    "  /* รอบ 223: ระบบรถเรียกตอนขึ้นลงรถและเปิดปิดกระจก on = นั่งในรถ lp = ความถี่ตัด (0 = ไม่ตัด) g = ความดังของเสียงข้างนอก tc = เวลาเปลี่ยน (วินาที) */\n"
    "  HOOK.cabin=(on,lp,g,tc)=>{try{CAB.on=on?1:0;CAB.lp=on&&lp>0?Math.max(200,Math.min(20000,+lp||20000)):0;CAB.g=on?Math.max(0,Math.min(1,Number.isFinite(+g)?+g:1)):1;CAB.n++;const c=MIX.c;if(!c||!MIX.bus)return true;const t=c.currentTime,k2=Math.max(.02,+tc||.25);\n"
    "    Object.keys(CABK).forEach(k=>{const b=MIX.bus[k];if(!b||!b.cf)return;const f=CAB.lp>0?CAB.lp:c.sampleRate/2;try{b.cf.frequency.cancelScheduledValues(t);b.cg.gain.cancelScheduledValues(t)}catch(e){}if(CAB.lp>0)b.cf.frequency.setTargetAtTime(f,t,k2);else b.cf.frequency.setValueAtTime(f,t+k2*3);b.cg.gain.setTargetAtTime(CAB.g,t,k2)});return true}catch(e){CAB.err++;return false}};\n"
    "  HOOK.cabinState=()=>({on:CAB.on,lp:CAB.lp,g:CAB.g,n:CAB.n,err:CAB.err});")
# ---------- 3 เสียงเครื่องรถยนต์เช่าของผู้เล่นอื่น (แก้ plHear ต้นฉบับ) ----------
rep("const plHear=(o,cd,x,y,dl,now)=>{if(cd&&window.__MWBKRX&&/^bk([0-9][0-9]|x)$/.test(cd)){try{return !!window.__MWBKRX(o,cd,x,y)}catch(e){return false}}",
    "const plHear=(o,cd,x,y,dl,now)=>{if(cd&&window.__MWBKRX&&/^bk([0-9][0-9]|x)$/.test(cd)){try{return !!window.__MWBKRX(o,cd,x,y)}catch(e){return false}}if(cd&&window.__MWCRRX&&/^cr([0-9][0-9]|x)$/.test(cd)){try{return !!window.__MWCRRX(o,cd,x,y)}catch(e){return false}}/* รอบ 223: เสียงเครื่องรถยนต์เช่าของผู้เล่นอื่น */")
# ---------- 3.1 เมนู M มีหมวดรถยนต์ในย่าน (รอบ 223 ส่วนที่ 2 แก้ A.map ต้นฉบับ ไม่ห่อทับ) ----------
MAP_O = ("const L=mapPlaces(z);if(!L.length)return say('เขต '+z.n+' ไม่มีสถานที่ให้ล็อกเป้า');\n"
 " menu('แผนที่และจุดเชื่อมโยง '+((z.mw&&window.__MW&&window.__MW.mapName&&window.__MW.mapName())||z.n),L.map(w=>({t:(w.z===z.id?'':znm(w.z)+' : ')+w.n,w})),{ent:x=>{goal=x.w;mode='play';say('ล็อกเป้าหมาย '+x.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด');walk=true}})},")
MAP_N = ("let CA=[];try{const f=z.mw&&window.__MW&&window.__MW.mapCats;if(typeof f==='function'){const r=f();if(Array.isArray(r))CA=r.filter(c=>c&&typeof c.t==='string'&&typeof c.open==='function').slice(0,4)}}catch(e){CA=[]}/* รอบ 223 ส่วนที่ 2: โลกปัจจุบันมีหมวดรถยนต์ในย่านอยู่บนสุด รถทุกคัน (crv) อยู่ในหมวด ไม่ปนกับสถานที่ */\n"
 " const L=mapPlaces(z).filter(w=>!(z.mw&&w.crv));if(!L.length&&!CA.length)return say('เขต '+z.n+' ไม่มีสถานที่ให้ล็อกเป้า');\n"
 " menu('แผนที่และจุดเชื่อมโยง '+((z.mw&&window.__MW&&window.__MW.mapName&&window.__MW.mapName())||z.n),CA.map(c=>({t:c.t,cat:c})).concat(L.map(w=>({t:(w.z===z.id?'':znm(w.z)+' : ')+w.n,w}))),{ent:x=>{if(x&&x.cat){try{x.cat.open()}catch(e){say('เปิดหมวดไม่สำเร็จ ลองกด M ใหม่')}return}goal=x.w;mode='play';say('ล็อกเป้าหมาย '+x.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด');walk=true}})},")
rep(MAP_O, MAP_N)
# ---------- 4 ข่าวทุกส่วนของรอบ 222 ยอมให้ข่าวรอบที่ใหม่กว่า (r223 ขึ้นไป) อยู่เหนือ (แก้ NEWER ต้นฉบับ 7 ส่วน ไม่อย่างนั้นข่าวรอบ 222 กับ 223 แย่งกันขึ้นบนสุดไม่จบ บทเรียน 222.6) ----------
NW_RE = re.compile(r"const NEWER=g=>/\^r222\[([a-z])-z\]\$/\.test\(String\(g\|\|''\)\);")
cs = NW_RE.findall(out)  # ทุกส่วนของรอบ 222 ที่มีในไฟล์ (ส่วนที่ 1 ถึง 10 ตอนรอบ 223 สร้างบนส่วนที่ 10) ไม่ล็อกจำนวนไว้ เพราะส่วนใหม่ของรอบ 222 อาจลงเว็บก่อน
if len(cs) < 7 or len(set(cs)) != len(cs): raise SystemExit('หยุด: ฟังก์ชัน NEWER ของรอบ 222 ผิดรูป %r' % cs)
for c in cs:
    o = "const NEWER=g=>/^r222[%s-z]$/.test(String(g||''));" % c
    rep(o, "const NEWER=g=>/^r222[%s-z]$/.test(String(g||''))||/^r2(2[3-9]|[3-9]\\d)/.test(String(g||''));/* รอบ 223: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */" % c)
left = re.findall(r"const NEWER=g=>[^;]*;", out)
bad = [x for x in left if '2[3-9]' not in x]
if bad: raise SystemExit('หยุด: ยังมีข่าวส่วนที่ไม่ยอมให้รอบ 223 อยู่เหนือ %r' % bad[:3])
if n_edit != 8 + len(cs): raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
print('แก้ NEWER %d ส่วน: %s' % (len(cs), ''.join(cs)))
need = [("MW.reg('car'", 1), ("window.__MW.mapCats;if(typeof f==='function')", 1), ("MW.reg('cafe'", 1), ("(รอบ 223) ===== */", 1), ('HOOK.cabin=(on,lp,g,tc)', 1), ('window.__MWCRRX&&/^cr', 1), ("R('rc_self'", 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 221)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก เสียงใหม่', len(NEWN), 'ไฟล์ จำนวนไฟล์เสียง', tot0, '->', tot0 + len(NEWN), 'ขนาด', len(out.encode('utf8')))
