#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 10 (12 ธ.ค. 2569 ผู้บงการแจ้ง 20:24 ถึง 20:26):
#  1) ผู้เล่นยืนเฉยๆ นอกสงครามสำนัก คนรอบตัวยังได้ยินเสียงดังตึ้มๆ และปึ๊บๆ จากตัวเขา เพราะศิษย์และสัตว์อสูรของเขาไปสู้ที่อื่น
#     แก้ที่ต้นฉบับ: วิชาศิษย์ตอนสู้ผู้เล่น (foPv) และศิษย์ตาย (__FOLHIT) ไม่ส่งรหัส / สัตว์อสูรตี บาดเจ็บ ตาย (pfx) ไม่ส่งรหัส
#     อสูรที่ศิษย์ ผู้อาวุโส สัตว์อสูร และสัตว์อสูรเดินเล่นในโลกใบเล็กฆ่า ฆ่าผ่าน ukill (HOOK.uq: ไม่ส่งรหัสใดเลย รวมรหัสที่หน่วงตามมา genAct และข้อความหน่วงของ sayCue)
#  2) เสียงเข้าเขตสำนัก หุบเขาโอสถ อาราม (รหัส sect) กลับมาได้ยินคนเดียวเหมือนเดิม (ACT_PRIV และรายการของบล็อกส่วนที่ 9)
#  3) ประกาศจากผู้พัฒนาและผู้ดูแลเกม ใช้ newmotd (หน้าฟังเลือกชุดที่ 10 ตัวเลือก 7) / กิจกรรมเติมหยกเซียนเปิด ใช้ notify7 (ชุดที่ 9 ตัวเลือก 22)
# ใช้: python3 -I build222k.py index.html-รอบ222ส่วนที่9 ไฟล์ออก เลขรุ่น newmotd.mp3(คัดทุกไบต์จากหน้าชุดที่ 10 ตัวเลือก 7) notify7.mp3(aud9/dv_22.mp3) หน้าชุดที่10.html
import sys, os, re, json, base64, subprocess, hashlib
BASE, OUTF, BNO, F_AN, F_EV, B10 = sys.argv[1:7]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
# ไฟล์ที่ผู้บงการเลือก ต้องตรงกับหน้าฟังทุกไบต์
b10 = open(B10, encoding='utf8').read()
m7 = re.findall(r'<input type="radio" name="an" value="7" data-f="newmotd" data-a="data:audio/mpeg;base64,([^"]+)"', b10)
if len(m7) != 1 or base64.b64decode(m7[0]) != open(F_AN, 'rb').read(): raise SystemExit('หยุด: newmotd ไม่ตรงกับหน้าฟังเลือกชุดที่ 10 ตัวเลือก 7')
if hashlib.md5(open(F_EV, 'rb').read()).hexdigest() != '52b7e01ed1f5c8b90e792467e6f6bd96': raise SystemExit('หยุด: notify7 ไม่ใช่ไฟล์ของหน้าฟังเลือกชุดที่ 9 ตัวเลือก 22')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or not int(BNO) > int(m[0]): raise SystemExit('หยุด: เลขรุ่น')
if m[0] != '1797076335203': raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 9')
one('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % BNO)
# ---------- 1) เสียงของศิษย์ ผู้อาวุโส สัตว์อสูร ไม่ส่งเป็นการกระทำของเจ้าของ ----------
one("if(window.__ACTPRIV&&window.__ACTPRIV(code))return;if((HOOK.lq|0)>0&&",
    "if(window.__ACTPRIV&&window.__ACTPRIV(code))return;if((HOOK.uq|0)>0)return;/* รอบ 222 ส่วนที่ 10: ระหว่างศิษย์ ผู้อาวุโส หรือสัตว์อสูรของเจ้าฆ่าอสูร (ukill) ไม่ส่งรหัสใดเลย ไม่ใช่การกระทำของเจ้า */if((HOOK.lq|0)>0&&")
one("const genAct=c=>{try{if((HOOK.lq|0)>0)return;", "const genAct=c=>{try{if((HOOK.lq|0)>0||(HOOK.uq|0)>0)return;")
one("const go=()=>{try{if(!(SEQ[r]&&seqPlay(r,.9)))play(r,.9);if(SAYM[r])mpAct(SAYM[r])}catch(e){}};",
    "const uq9=(HOOK.uq|0)>0,go=()=>{try{if(!(SEQ[r]&&seqPlay(r,.9)))play(r,.9);if(SAYM[r]&&!uq9)mpAct(SAYM[r])}catch(e){}};/* รอบ 222 ส่วนที่ 10: ข้อความที่เกิดตอนศิษย์หรือสัตว์อสูรฆ่าอสูร (เช่น ปราบบอส หน่วง 1.3 วินาที) ไม่ส่งรหัสตามมาทีหลัง */")
one("KILLH.forEach(h=>{try{h(m)}catch(e){bugLog('สังหาร',e.message)}})}/* อสูรตาย: ร้องตายแล้วร่างล้ม ตามด้วยเสียงเก็บของ ไม่ดังทับกัน */",
    "KILLH.forEach(h=>{try{h(m)}catch(e){bugLog('สังหาร',e.message)}})}/* อสูรตาย: ร้องตายแล้วร่างล้ม ตามด้วยเสียงเก็บของ ไม่ดังทับกัน */\n"
    "function uqRun(f){HOOK.uq=(HOOK.uq|0)+1;try{return f()}finally{HOOK.uq=Math.max(0,(HOOK.uq|0)-1)}}function ukill(m){return uqRun(()=>kill(m))}/* รอบ 222 ส่วนที่ 10 (ผู้บงการแจ้ง 12 ธ.ค. 2569 20:24 ถึง 20:26): อสูรที่ศิษย์ ผู้อาวุโส หรือสัตว์อสูรฆ่า ของและแต้มเข้ากระเป๋าเหมือนเดิม แต่ไม่ส่งเสียงใดเป็นการกระทำของเจ้า (เดิมคนรอบตัวได้ยินเสียงร่างอสูรล้มดังปึ๊บๆ จากตัวเจ้าที่ยืนเฉยๆ) */")
one("if(tg.hp<=0)kill(tg);dead.forEach(q=>kill(q));", "if(tg.hp<=0)ukill(tg);dead.forEach(q=>ukill(q));")
one("if(tg.hp<=0){const mn0=MD[tg.k].n;kill(tg);o.ht=null;", "if(tg.hp<=0){const mn0=MD[tg.k].n;ukill(tg);o.ht=null;")
one("if(tg.hp<=0){PT.n.kill++;kill(tg);o.ft=null}", "if(tg.hp<=0){PT.n.kill++;ukill(tg);o.ft=null}")
one("dead.forEach(m=>{try{kill(m)}catch(e){RM9.err++}})", "dead.forEach(m=>{try{ukill(m)}catch(e){RM9.err++}})")
one("const el=foEl(pick,k);fAct(o,el);try{HOOK.mpAct&&HOOK.mpAct(el)}catch(e){}",
    "const el=foEl(pick,k);fAct(o,el);/* รอบ 222 ส่วนที่ 10: เสียงวิชาของศิษย์และผู้อาวุโสเล่นที่ตัวเขาในเครื่องเจ้าเท่านั้น ไม่ส่งเป็นการกระทำของเจ้า (เดิมวิชาหมัดเข้าช่องเสียงดังไกล คนรอบตัวได้ยินดังตึ้มๆ จากตัวเจ้าทั้งที่ยืนอยู่นอกสงครามสำนัก) */")
one("fAct(o,'die');try{HOOK.mpAct&&HOOK.mpAct('die')}catch(e){}", "fAct(o,'die');/* รอบ 222 ส่วนที่ 10: ศิษย์ตายไม่ส่งเสียงตายของเจ้าให้คนรอบตัว */")
one("try{sfx('die')}catch(e){}say(roleT(n)+' '+o.fn+' ของเจ้าตายแล้ว '", "try{uqRun(()=>sfx('die'))}catch(e){}/* รอบ 222 ส่วนที่ 10: เสียงเตือนศิษย์ตายได้ยินคนเดียว (sfx die เดิมส่งรหัสตายของเจ้า) */say(roleT(n)+' '+o.fn+' ของเจ้าตายแล้ว '")
one("if(!q)act({atk:'pa',hurt:'ph',die:'pd',call:'pc',br:'pb'}[t]+p.k)};/* รอบ 222 ส่วนที่ 9: q = ไม่ส่งให้คนรอบตัว */",
    "if(!q&&t!=='atk'&&t!=='hurt'&&t!=='die')act({atk:'pa',hurt:'ph',die:'pd',call:'pc',br:'pb'}[t]+p.k)};/* รอบ 222 ส่วนที่ 9: q = ไม่ส่งให้คนรอบตัว รอบ 222 ส่วนที่ 10: สัตว์อสูรตี บาดเจ็บ และตาย ไม่ส่งเป็นการกระทำของเจ้า (เจ้ายังได้ยินที่ตัวมันเหมือนเดิม) */")
# ---------- 2) เข้าเขตสำนักได้ยินคนเดียวเหมือนเดิม ----------
one("const ACT_PRIV=['rare'];window.__ACTPRIV=c=>typeof c==='string'&&(ACT_PRIV.indexOf(c)>=0||/^pb/.test(c));",
    "const ACT_PRIV=['rare','sect','swpt'];window.__ACTPRIV=c=>typeof c==='string'&&(ACT_PRIV.indexOf(c)>=0||/^pb/.test(c));/* รอบ 222 ส่วนที่ 10 (ผู้บงการสั่ง 12 ธ.ค. 2569 20:24): เสียงเข้าเขตสำนัก หุบเขาโอสถ และอาราม (รหัส sect) กลับมาได้ยินคนเดียวเหมือนเดิม และแต้มสงครามสำนักที่เข้ากระเป๋าเองตอนเจ้า ศิษย์ หรือสัตว์อสูรฆ่าอสูร (รหัส swpt เสียงเหรียญลงถุง) ได้ยินคนเดียว ตามคำสั่ง 18:27 */")
one("'door','doorc','tp','tpo','tpin','sect','join',", "'door','doorc','tp','tpo','tpin','join',")
one("PRIV=['rare','pbwolf'];", "PRIV=['rare','pbwolf','sect','swpt'];/* รอบ 222 ส่วนที่ 10: เข้าเขตสำนัก และแต้มสงครามสำนักเข้ากระเป๋า ได้ยินคนเดียว */")
one("const APF=c=>typeof c==='string'&&(c==='rare'||/^pb/.test(c));", "const APF=c=>typeof c==='string'&&(c==='rare'||c==='sect'||c==='swpt'||/^pb/.test(c));")
one("'เปิดและปิดประตู ประตูประจำสถานที่ ประตูสำนัก แดนลับ ประตูมิติ เคลื่อนย้าย เข้าเขตสำนัก เข้าสังกัด และกิจกรรมในเมืองหลวง คนรอบตัวได้ยิน',",
    "'เปิดและปิดประตู ประตูประจำสถานที่ ประตูสำนัก แดนลับ ประตูมิติ เคลื่อนย้าย เข้าสังกัด และกิจกรรมในเมืองหลวง คนรอบตัวได้ยิน ส่วนเสียงเข้าเขตสำนัก หุบเขาโอสถ และอาราม ได้ยินคนเดียว',")
# ---------- 3) เสียงประกาศ ----------
one("function snd18(k,g,at){try{if(HOOK.snd18)return HOOK.snd18(k,g,at)}catch(e){}return false}",
    "function snd18(k,g,at){try{if(HOOK.snd18)return HOOK.snd18(k,g,at)}catch(e){}return false}\n"
    "function annSnd(k,g,n){try{const E=HOOK.eng2;if(E&&E.c()&&!E.buf(k)){E.want(k);if((n|0)<5)setTimeout(()=>{try{annSnd(k,g,(n|0)+1)}catch(e){}},400);return true}return snd18(k,g)}catch(e){return false}}/* รอบ 222 ส่วนที่ 10: เสียงประกาศที่นานๆ ครั้งจะใช้ รอถอดรหัสไฟล์ได้นานถึง 2 วินาที (snd18 รอครั้งเดียว 0.45 วินาที) */")
one("if(v.adm===1){if(age<600000){try{snd18('gong',.7)}catch(e){}say(by9+': '+m,1);return}",
    "if(v.adm===1){if(age<600000){try{annSnd('r_lnnm_1',.7)}catch(e){}say(by9+': '+m,1);return}")
one("if(age<600000){try{snd18('gong',.7)}catch(e){}say('ประกาศจากผู้พัฒนา: '+m,1);return}",
    "if(age<600000){try{annSnd('r_lnnm_1',.7)}catch(e){}say('ประกาศจากผู้พัฒนา: '+m,1);return}/* รอบ 222 ส่วนที่ 10: ประกาศจากผู้พัฒนาและผู้ดูแลเกมใช้เสียงที่ผู้บงการเลือก (หน้าฟังเลือกชุดที่ 10 ตัวเลือก 7 เดิมเสียงฆ้อง ไฟล์ฆ้องยังอยู่ในคลัง) */")
one("const evAnn=t=>{EVN.ann++;EVN.lastA=Date.now();try{snd18('gong',.7)}catch(e){}say(t,1)};",
    "const evAnn=(t,op)=>{EVN.ann++;EVN.lastA=Date.now();try{if(op)annSnd('r_lnev_1',.7);else snd18('gong',.7)}catch(e){}say(t,1)};/* รอบ 222 ส่วนที่ 10: กิจกรรมเปิด (เริ่ม หรือเข้าเกมมาระหว่างกิจกรรม) ใช้เสียงเปิดกิจกรรมที่ผู้บงการเลือก ประกาศอื่นของกิจกรรมยังเป็นฆ้อง */")
one("if(sl!==EVN.slot){EVN.slot=sl;EVN.on=1;", "if(sl!==EVN.slot){const op=!EVN.on;EVN.slot=sl;EVN.on=1;")
one("' กด F7 ร้านหยกเซียน')}return}", "' กด F7 ร้านหยกเซียน',op)}return}")
# ฝังไฟล์เสียงในชุดเสียงหลัก
tag = '<script type="application/json" id="sfxpack">'
i = s.index(tag) + len(tag); j = s.index('</script>', i); body = s[i:j]; P0 = json.loads(body)
def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return round(float(r.stdout.strip()), 3)
ALL = {'r_lnnm_1': (F_AN, 'newmotd', 'ประกาศจากผู้พัฒนาและประกาศจากผู้ดูแลเกม (หน้าฟังเลือกชุดที่ 10 ตัวเลือก 7)'),
       'r_lnev_1': (F_EV, 'notify7', 'เปิดกิจกรรม (หน้าฟังเลือกชุดที่ 9 ตัวเลือก 22 ผู้บงการบอกว่าเหมาะกับการเปิดกิจกรรม)')}
ADD = {}
for n, (p, src, d) in ALL.items():
    if n in P0 or ('"%s"' % n) in s or ("'%s'" % n) in s.replace("annSnd('%s'" % n, ''): raise SystemExit('หยุด: ชื่อซ้ำ ' + n)
    b = open(p, 'rb').read()
    if b[:3] != b'ID3': raise SystemExit('หยุด: ไม่ใช่ MP3 ' + p)
    ADD[n] = {'b': base64.b64encode(b).decode(), 'd': dur(p)}
if any(v['b'] == P0[x].get('b') for v in ADD.values() for x in P0 if isinstance(P0[x], dict)): raise SystemExit('หยุด: ไฟล์ที่เลือกซ้ำกับเสียงที่ฝังอยู่แล้ว')
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ADD[x]) for x in ADD) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(ADD) or any(P1[x] != P0[x] for x in P0) or any(P1[x] != ADD[x] for x in ADD): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
s = s[:i] + body + s[j:]
CR = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ผู้บงการฟังแล้วเลือกเองเป็นเสียง%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(n, ensure_ascii=False) + ':' + json.dumps(CR % (v[1], v[2]), ensure_ascii=False) + ',' for n, v in ALL.items()))
one('const KN_TOTAL=1295,', 'const KN_TOTAL=1297,/* รอบ 222 ส่วนที่ 10: เสียงประกาศจากผู้พัฒนาและผู้ดูแลเกม และเสียงเปิดกิจกรรม 2 ไฟล์ที่ผู้บงการเลือกเอง */')
# ต่อบล็อกส่วนที่ 10 ท้ายตัวเกม
B1 = "})()}catch(e){console.error('R222J',e);try{bugLog('รอบ 222','เสียงการกระทำที่คนรอบตัวได้ยินไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 9')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 9 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222k.js'), encoding='utf8').read() + s[k:]
# ตรวจหลังแก้: ไม่เหลือจุดส่งเสียงของศิษย์และสัตว์อสูรเป็นการกระทำของเจ้าของ
g = s[s.index('<script type="text/plain" id="game">'):]; g = g[:g.index('</script>')]
if 'HOOK.mpAct(el)' in g or "fAct(o,'die');try{HOOK.mpAct" in g: raise SystemExit('หยุด: ยังมีจุดส่งเสียงศิษย์')
if g.count('ukill(') != 6 or g.count('uqRun(') != 3 or g.count("annSnd('r_lnnm_1'") != 2 or g.count("annSnd('r_lnev_1'") != 1: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ครบ')
open(OUTF, 'w', encoding='utf8').write(s)
print('ok r222k', BNO, {n: ADD[n]['d'] for n in ADD})
