#!/usr/bin/env python3
# รอบ 213 ส่วนที่ 2: แก้ index.html รอบ 213 ที่ขึ้นเว็บแล้ว 3 จุด: เลขรุ่น บล็อกโลกปัจจุบันทั้งก้อน (มีรถมอเตอร์ไซค์ไรเดอร์ วันในเกม) และ move ไม่เล่นเสียงเท้าตอนขี่รถ (window.__MWRIDE)
# ใช้: python3 build213.py ไฟล์ปัจจุบัน ไฟล์ออก เลขรุ่น บล็อก.js
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 213 (5 ถึง 7 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'; B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 213) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 213')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
P0 = "S.x=nx;S.y=ny;posNote();sfx('step');climbNote("; P1 = "S.x=nx;S.y=ny;posNote();if(!(window.__MWRIDE&&window.__MWRIDE()))sfx('step');climbNote("
if out.count(P1) == 0:
    if out.count(P0) != 1: raise SystemExit('หยุด: ไม่พบจุดเสียงเท้าใน move')
    out = out.replace(P0, P1)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ENT = json.load(open(os.path.join(HERE, 'out', 'entries213.json'), encoding='utf8')); CRED = json.load(open(os.path.join(HERE, 'out', 'credit213.json'), encoding='utf8'))
NEWN = sorted(ENT)
if len(NEWN) != 7: raise SystemExit('หยุด: เสียงรถต้องมี 7 ไฟล์')
for x in NEWN:
    if x not in CRED or not re.fullmatch(r'r_mw[a-z]+_[1-9]', x) or not CRED[x].endswith(' รอบ 213') or re.search(r'undefined|NaN|null|บัตร', CRED[x]): raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
PRE = [x for x in NEWN if ('"%s":' % x) in out]
if PRE and len(PRE) != len(NEWN): raise SystemExit('หยุด: เสียงรถมีอยู่แล้วบางไฟล์')
if PRE:  # รอบ 213 ส่วนที่ 5: ไฟล์ชื่อเดิมอยู่ในเกมแล้ว เปลี่ยนเนื้อเสียงและที่มา จำนวนไฟล์เท่าเดิม
    for x in NEWN:
        pat = re.compile(re.escape(json.dumps(x, ensure_ascii=False)) + r':"(?:[^"\\]|\\.)*"')
        if len(pat.findall(out)) != 1: raise SystemExit('หยุด: ที่มาของเสียงเดิมไม่พบหนึ่งที่ ' + x)
        out = pat.sub(lambda m, x=x: json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False), out, count=1)
    tag = '<script type="application/json" id="sfxpack">'
    if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
    i2 = out.index(tag) + len(tag); j2 = out.index('</script>', i2); body = out[i2:j2]; P0 = json.loads(body)
    def ent2(x):
        e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
        if 'l' in ENT[x]: e['l'] = ENT[x]['l']
        return e
    for x in NEWN:
        k = '"%s": {' % x
        if body.count(k) != 1: raise SystemExit('หยุด: ชุดเสียงเดิมไม่พบหนึ่งที่ ' + x)
        a3 = body.index(k) + len(k) - 1; b3 = body.index('}', a3) + 1; body = body[:a3] + json.dumps(ent2(x)) + body[b3:]
    Q1 = json.loads(body)
    if len(Q1) != len(P0) or any(Q1[x]['b'] != ENT[x]['b'] for x in NEWN) or any(Q1[x] != P0[x] for x in P0 if x not in NEWN): raise SystemExit('หยุด: ชุดเสียงหลักหลังเปลี่ยนไม่ตรง')
    out = out[:i2] + body + out[j2:]
if all(('"%s":' % x) not in out for x in NEWN):
    if out.count('const KNBY={') != 1: raise SystemExit('หยุด: ไม่พบ KNBY หนึ่งที่')
    out = out.replace('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN), 1)
    mt = re.findall(r'const KN_TOTAL=(\d+),', out)
    if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
    out = out.replace('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 213: เสียงรถมอเตอร์ไซค์ไรเดอร์ %d ไฟล์ */' % (int(mt[0]) + len(NEWN), len(NEWN)), 1)
    tag = '<script type="application/json" id="sfxpack">'
    if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
    i2 = out.index(tag) + len(tag); j2 = out.index('</script>', i2); body = out[i2:j2]; P0 = json.loads(body)
    if any(x in P0 for x in NEWN): raise SystemExit('หยุด: ชื่อเสียงซ้ำของเดิม')
    def ent(x):
        e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
        if 'l' in ENT[x]: e['l'] = ENT[x]['l']
        return e
    k2 = body.rstrip().rfind('}'); body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
    Q1 = json.loads(body)
    if len(Q1) != len(P0) + len(NEWN) or any(Q1[x]['b'] != ENT[x]['b'] for x in NEWN) or any(Q1[x] != P0[x] for x in P0): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
    out = out[:i2] + body + out[j2:]
# รอบ 213 ส่วนที่ 7 (ผู้บงการสั่ง 14:38): เสียงได้ของ เงิน กระเป๋า ใส่ของ ประตู ประตูมิติ ประตูสำนัก แดนลับ พิธี และเสียงหายใจ เรียก จับ เรียกออกของสัตว์อสูร ได้ยินคนเดียว ไม่ส่งและไม่เล่นเสียงนี้ของคนอื่น
PV = "const ACT_PRIV213=['pick','bag','bagc','coin','rare','eq','scroll','lvl','door','tp','tpo','tpin','sect','join','capdone','capinn','captea','caplib','capshop','cappoi','caparena','capwin','caplose','mwtp','mwtpin','psum','pret'];window.__ACTPRIV=c=>typeof c==='string'&&(ACT_PRIV213.indexOf(c)>=0||/^(dz|pb|pc)/.test(c));/* รอบ 213 (ผู้บงการสั่ง 7 ธ.ค. 2569 14:38): เสียงได้ของ เงิน กระเป๋า ใส่ของ เลื่อนขั้น ประตู ประตูมิติ ประตูสำนัก แดนลับ พิธี และเสียงหายใจ เรียก จับ เรียกออกของสัตว์อสูร (pb pc psum pret) ได้ยินคนเดียว ไม่ส่งให้คนข้างๆ */"
for old_, new_ in [("const ACTRX=['tpin','mwtpin'];", "const ACTRX=['tpin','mwtpin'];" + PV),
                   ("mpAct=code=>{if(typeof code!=='string'||!/^[a-z0-9]{1,10}$/.test(code))return;", "mpAct=code=>{if(typeof code!=='string'||!/^[a-z0-9]{1,10}$/.test(code))return;if(window.__ACTPRIV&&window.__ACTPRIV(code))return;"),
                   ("const plAct=(code,x,y,o,dl,tr)=>{if(HOOK.drRx){", "const plAct=(code,x,y,o,dl,tr)=>{if(window.__ACTPRIV&&window.__ACTPRIV(code))return true;if(HOOK.drRx){")]:
    if out.count(new_) == 1: continue
    if out.count(old_) != 1: raise SystemExit('หยุด: จุดแก้เสียงส่วนตัวไม่พบหนึ่งที่ ' + old_[:50])
    out = out.replace(old_, new_)
if out.count('window.__ACTPRIV') != 5: raise SystemExit('หยุด: ตัวกรองเสียงส่วนตัวไม่ครบ')
if out.count('window.__MW={v:213,') != 1 or out.count('(รอบ 213) ===== */') != 1 or 'CASH0=15000' not in out or "MW.reg('bike'" not in out or out.count(P1) != 1: raise SystemExit('หยุด: บล็อกใหม่ไม่ถูกต้อง')
open(dst, 'w', encoding='utf8').write(out); print('เลขรุ่น', m[0], '->', build, 'ขนาด', len(out.encode('utf8')))
