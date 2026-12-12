#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 2: เสียงร้องของอสูรจากชุดเสียงที่ผู้บงการส่งมา (ต่อจากส่วนที่ 1 เสียงแชทที่ลงเว็บแล้ว)
# ใช้: python3 -I build222.py index.html-รอบ222ส่วนที่1 โฟลเดอร์ออก เลขรุ่น assign222.json
#  ออก: โฟลเดอร์ออก/index.html และ โฟลเดอร์ออก/sfx222a.bin (= sfx189a.bin ทุกไบต์ ต่อท้ายด้วยเสียงใหม่ ตำแหน่งเสียงเดิมไม่เปลี่ยน)
#  ตามกฎในตัวเกม: เพิ่มเสียงให้ใช้ไฟล์ชื่อใหม่ ห้ามแก้ไฟล์เดิม (sfx189a.bin คงไว้ในที่เก็บโค้ด รุ่นเก่าที่ค้างในเครื่องผู้เล่นยังโหลดได้)
#  ไม่แก้ฟังก์ชันเดิมของเกม: เปลี่ยนแค่ข้อมูลในรายการ sfx189 (packs[0] e al mv vok by v222) เลขรุ่น และต่อบล็อกรอบ 222 ท้ายตัวเกม
import sys, os, json
BASE, OUT, BNO, ASG = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
s = open(BASE, encoding='utf8').read()
BD = os.path.dirname(os.path.abspath(BASE)); AD = os.path.dirname(os.path.abspath(ASG))
def fnv(b):
    h = 0x811c9dc5
    for k in range(0, len(b), 7): h ^= b[k]; h = (h * 16777619) & 0xffffffff
    return '%08x' % h
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
# ---------- เลขรุ่น ----------
import re
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or not (int(BNO) > int(m[0])): raise SystemExit('หยุด: เลขรุ่นต้องมากกว่ารุ่นเดิม ' + str(m))
one('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % BNO)
# ---------- รายการเสียง sfx189 ----------
TAG = '<script type="application/json" id="sfx189">'
if s.count(TAG) != 1: raise SystemExit('หยุด: ไม่พบรายการ sfx189')
i = s.index(TAG) + len(TAG); j = s.index('</script>', i)
man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j]: raise SystemExit('หยุด: รายการ sfx189 เขียนกลับไม่ตรงทุกตัวอักษร')
p0 = man['packs'][0]
if p0['f'] != 'sfx189a.bin' or 'v222' in man or 'c222' not in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 1')
old = open(os.path.join(BD, 'sfx189a.bin'), 'rb').read()
if len(old) != p0['n'] or fnv(old) != p0['h']: raise SystemExit('หยุด: sfx189a.bin ไม่ตรงกับรายการ')
A = json.load(open(ASG, encoding='utf8'))['a']
names = set(e[0] for e in man['e']) | set(man['al'].keys())
buf = bytearray(old); ent = []
for a in A:
    if a['real'] in names or ('r_' + a['code'] + '_1') in names: raise SystemExit('หยุด: ชื่อซ้ำของเดิม ' + a['real'])
    if a['t'] in (man['mv'].get(a['k']) or {}): raise SystemExit('หยุด: หน้าที่นี้มีเสียงประจำอยู่แล้ว ' + a['k'] + '.' + a['t'])
    mp = open(os.path.join(AD, a['real'] + '.mp3'), 'rb').read()
    if mp[:3] != b'ID3' and mp[:2] != b'\xff\xfb': raise SystemExit('หยุด: ไม่ใช่ MP3 ' + a['real'])
    ent.append([a['real'], 0, len(buf), len(mp), a['d']]); buf += mp
reals = [a['real'] for a in A]
if len(set(reals)) != len(reals) or len(set(a['f'] for a in A)) != len(A): raise SystemExit('หยุด: เสียงหนึ่งไฟล์มีเจ้าของมากกว่าหนึ่ง')
SRC = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา 12 ธ.ค. 2569 (ไฟล์ %s.ogg) ผู้บงการแจ้งว่าเจ้าของอนุญาตให้ใช้แล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
for a in A:
    man['al']['r_' + a['code'] + '_1'] = a['real']
    man['mv'].setdefault(a['k'], {})[a['t']] = a['code']
    man['vok'][a['real']] = [a['t'], 'Life In Nature/' + a['f'] + '.ogg']
    man['by'][a['real']] = SRC % a['f']
man['e'].extend(ent)
man['packs'][0] = {'f': 'sfx222a.bin', 'n': len(buf), 'h': fnv(bytes(buf))}
man['v222'] = {'files': len(A), 'kinds': len(set(a['k'] for a in A)), 'from': 'sfx189a.bin', 'n0': len(old), 'a': [[a['k'], a['t'], a['code'], a['real']] for a in A]}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
open(os.path.join(OUT, 'sfx222a.bin'), 'wb').write(bytes(buf))
# ---------- บล็อกรอบ 222 ท้ายตัวเกม ----------
B1 = "})()}catch(e){console.error('R222C',e);try{bugLog('รอบ 222','เสียงแชทชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"  # ท้ายบล็อกรอบ 222 ส่วนที่ 1 (เสียงแชท ลงเว็บแล้ว)
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 1 (ไฟล์ฐานต้องเป็นรุ่นที่มีเสียงแชทรอบ 222)')
blk = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222.js'), encoding='utf8').read()
blk = blk.replace('__N_KIND__', str(man['v222']['kinds'])).replace('__N_FILE__', str(len(A)))
if '__' + 'N_' in blk: raise SystemExit('หยุด: ค่าในบล็อกยังไม่ครบ')
k = s.index(B1) + len(B1)
gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกรอบ 222 ส่วนที่ 1 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + blk + s[k:]
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(s)
print('ok', 'เสียงใหม่', len(A), 'ชนิด', man['v222']['kinds'], 'sfx222a.bin', len(buf), man['packs'][0]['h'])
