#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 7: เสียงล้างขยะทั้งเซิร์ฟเวอร์ ผู้พัฒนาเรียกตัว เคลื่อนย้าย สร้างของ เก็บเกี่ยว ขายปลา ประมูล ได้ปลา ยันต์ 9 เสียงที่ผู้บงการฟังแล้วเลือกเอง (12 ธ.ค. 2569 15:24 จากหน้าฟังเลือกชุดที่ 5)
# ใช้: python3 -I build222h.py index.html-รอบ222ส่วนที่6 ไฟล์ออก เลขรุ่น โฟลเดอร์ไฟล์ฟังชุดที่5(aud5)
#  ฝัง 9 เสียงในชุดเสียงหลัก แก้ที่ต้นฉบับ: เสียงกวาดพื้นทั้งเซิร์ฟเวอร์ (svSound) เสียงถูกเรียกตัว (svSummon) ลำดับเสียง SEQ.teleport SEQ.craft SEQ.fishget (รอบ 188 เขียนแบบมีเงื่อนไข)
#  ผูก 7 หน้าที่ผ่านข้อมูล knb ต่อบล็อก r222h.js หลังบล็อกส่วนที่ 6
import sys, os, re, json, base64, subprocess
BASE, OUTF, BNO, AUD = sys.argv[1:5]
s = open(BASE, encoding='utf8').read()
def one(o, n):
    global s
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (s.count(o), o[:90]))
    s = s.replace(o, n)
MAP = json.load(open(os.path.join(AUD, 'map.json'), encoding='utf8'))
PICK = {
 'teleport': ('r_lntp_1', 'tp_1', 'teleporter_flying', 'เคลื่อนย้ายด้วยยันต์หรือค่ายกล'),
 'craft': ('r_lncf_1', 'cf_1', 'forge1', 'สร้างของสำเร็จ'),
 'harvest': ('r_lnhv_1', 'hv_10', 'weedfall', 'เก็บเกี่ยวสวนสมุนไพร'),
 'coinpour': ('r_lncp_1', 'cp_1', 'getcoins', 'ขายปลาและรับค่าชมตู้ปลา'),
 'gavel': ('r_lngv_1', 'gv_1', 'auctionwon', 'ประมูลสำเร็จ'),
 'fishget': ('r_lnfg_1', 'fg_1', 'getfish', 'ได้ปลา'),
 'sigh': ('r_lnsg_1', 'sg_1', 'health_orb_stop', 'ยันต์ทำงานหรือรักษาเรียบร้อย'),
}
SVF = {
 'sweep': ('r_lntr_1', 'tr_1', 'garbagecollect', 'ล้างขยะ ผู้พัฒนาเก็บกวาดของตกพื้นทั้งเซิร์ฟเวอร์'),
 'summon': ('r_lngm_1', 'sm_1', 'appear', 'ผู้พัฒนาเรียกตัว'),
}
ALL = dict(list(PICK.items()) + list(SVF.items()))
for r, (n, f, src, d) in ALL.items():
    k, no = f.split('_'); hit = [x for x in MAP[k] if x[0] == int(no)]
    if len(hit) != 1 or hit[0][1] != src: raise SystemExit('หยุด: ไฟล์ฟัง %s ไม่ใช่ %s' % (f, src))
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or not int(BNO) > int(m[0]): raise SystemExit('หยุด: เลขรุ่น')
one('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % BNO)
tag = '<script type="application/json" id="sfxpack">'
i = s.index(tag) + len(tag); j = s.index('</script>', i); body = s[i:j]; P0 = json.loads(body)
def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return round(float(r.stdout.strip()), 3)
ADD = {}
for r, (n, f, src, d) in ALL.items():
    if n in P0: raise SystemExit('หยุด: ชื่อซ้ำ ' + n)
    p = os.path.join(AUD, f + '.mp3'); b = open(p, 'rb').read()
    if b[:3] != b'ID3': raise SystemExit('หยุด: ไม่ใช่ MP3 ' + p)
    ADD[n] = {'b': base64.b64encode(b).decode(), 'd': dur(p)}
if len({v['b'] for v in ADD.values()}) != len(ADD): raise SystemExit('หยุด: ไฟล์ที่เลือกซ้ำกันเอง')
if any(v['b'] == P0[x].get('b') for v in ADD.values() for x in P0 if isinstance(P0[x], dict)): raise SystemExit('หยุด: ไฟล์ที่เลือกซ้ำกับเสียงที่ฝังอยู่แล้ว')
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ADD[x]) for x in ADD) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(ADD) or any(P1[x] != P0[x] for x in P0) or any(P1[x] != ADD[x] for x in ADD): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
s = s[:i] + body + s[j:]
CR = 'ชุดเสียง Life In Nature ที่ผู้บงการส่งมา ไฟล์ %s ผู้บงการฟังแล้วเลือกเองเป็นเสียง%s ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ปรับความดังทั้งไฟล์ ไม่ดัดระดับเสียง รอบ 222'
one('const KNBY={', 'const KNBY={' + ''.join(json.dumps(v[0], ensure_ascii=False) + ':' + json.dumps(CR % (v[2], v[3]), ensure_ascii=False) + ',' for v in ALL.values()))
mt = re.findall(r'const KN_TOTAL=(\d+),', s)
if len(mt) != 1: raise SystemExit('หยุด: KN_TOTAL')
one('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 222 ส่วนที่ 7: เสียงล้างขยะ เรียกตัว เคลื่อนย้าย สร้างของ เก็บเกี่ยว ขายปลา ประมูล ได้ปลา ยันต์ %d ไฟล์ที่ผู้บงการเลือกเอง */' % (int(mt[0]) + len(ADD), len(ADD)))
one("const svSound=()=>{try{const P=window.__AUDIO&&window.__AUDIO.play;if(typeof P!=='function')return;P('whoosh',1);setTimeout(()=>{try{P('whoosh',.9)}catch(e){}},220);setTimeout(()=>{try{P('rare',1)}catch(e){}},560)}catch(e){}};",
    "const svSound=()=>{try{snd18('r_lntr_1',.9)}catch(e){}};/* รอบ 222: เสียงล้างขยะที่ผู้บงการเลือกเอง (เดิมลมวูบสองครั้งตามด้วยทำนองของหายาก) */")
one("try{sfx('tp_in')}catch(e){}\n   alertIn('sv','ผู้พัฒนาเรียกตัวเจ้า",
    "try{snd18('r_lngm_1',.9);mp18('tpin')}catch(e){}/* รอบ 222: เสียงถูกเรียกตัวที่ผู้บงการเลือกเอง คนรอบตัวยังได้ยินเสียงปรากฏตัวเหมือนเดิม */\n   alertIn('sv','ผู้พัฒนาเรียกตัวเจ้า")
one("teleport:[['tp_out',.7,0],['tp_in',.65,.6]],", "teleport:[['r_lntp_1',.8,0]],/* รอบ 222: เสียงเคลื่อนย้ายที่ผู้บงการเลือกเอง (เดิม tp_out แล้ว tp_in ยังอยู่ในคลัง) */")
one("craft:[['anvil',.6,0],['anvil',.5,.42],['anvil',.55,.84]],", "craft:[['r_lncf_1',.8,0]],/* รอบ 222: เสียงสร้างของสำเร็จที่ผู้บงการเลือกเอง (เดิมตีทั่งสามครั้ง ยังอยู่ในคลัง) */")
one("fishget:(EXT188.sets.fishflop>0?[['splash',.6,0],['fishflop',.6,.4],['pickup',.4,1.25]]:[['splash',.6,0],['pickup',.4,.5]])/* รอบ 188 */,",
    "fishget:[['r_lnfg_1',.8,0]]/* รอบ 222: เสียงได้ปลาที่ผู้บงการเลือกเอง (เดิมรอบ 188 น้ำกระเซ็น ปลาดิ้น หยิบเข้ากระเป๋า ไฟล์ยังอยู่ในคลัง) */,")
TAG = '<script type="application/json" id="sfx189">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i); man = json.loads(s[i:j])
if json.dumps(man, ensure_ascii=False, separators=(',', ':')) != s[i:j] or 'g222' not in man or 'h222' in man: raise SystemExit('หยุด: ไฟล์ฐานไม่ใช่รอบ 222 ส่วนที่ 6')
if any(not man['knb'].get(r) for r in PICK): raise SystemExit('หยุด: ตาราง knb เดิมไม่ครบ')
old = {r: man['knb'].get(r) for r in PICK}
for r, v in PICK.items(): man['knb'][r] = [v[0]]
man['h222'] = {'roles': {r: v[0] for r, v in PICK.items()}, 'old': old, 'sv': {k: v[0] for k, v in SVF.items()},
 'seq': {'teleport': [['tp_out', .7, 0], ['tp_in', .65, .6]], 'craft': [['anvil', .6, 0], ['anvil', .5, .42], ['anvil', .55, .84]], 'fishget': 'EXT188.sets.fishflop>0 ? splash fishflop pickup : splash pickup'}, 'svOld': {'sweep': 'whoosh whoosh rare', 'summon': 'SEQ.tpin'}}
s = s[:i] + json.dumps(man, ensure_ascii=False, separators=(',', ':')) + s[j:]
B1 = "})()}catch(e){console.error('R222G',e);try{bugLog('รอบ 222','เสียงอาวุธและโอสถชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}\n"
if s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบท้ายบล็อกรอบ 222 ส่วนที่ 6')
k = s.index(B1) + len(B1); gs = s.index('<script type="text/plain" id="game">'); ge = s.index('</script>', gs)
if not (gs < k <= ge) or s[k:ge].strip(): raise SystemExit('หยุด: ท้ายบล็อกส่วนที่ 6 ไม่ใช่ท้ายตัวเกม')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r222h.js'), encoding='utf8').read() + s[k:]
open(OUTF, 'w', encoding='utf8').write(s)
print('ok srv222', BNO)
