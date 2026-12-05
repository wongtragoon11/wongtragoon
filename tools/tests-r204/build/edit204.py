#!/usr/bin/env python3
# รอบ 204: สคริปต์แก้ index.html ของรอบ 203 เป็นรอบ 204 (เสียงเท้าก้าวเต็มทั้งก้าว)
# ใช้: python3 edit204.py ไฟล์รอบ203 ไฟล์ออก เลขรุ่น block204.js entries.json credit.json
# ทุกจุดแทนข้อความที่ต้องพบตามจำนวนที่ระบุพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, json, re
src, dst, build, blockf, entf, credf = sys.argv[1:7]
s = open(src, encoding='utf8').read()
ENT = json.load(open(entf, encoding='utf8'))
CRED = json.load(open(credf, encoding='utf8'))
n_edit = 0

def rep(old, new, n=1):
    global s, n_edit
    c = s.count(old)
    if c != n:
        raise SystemExit('หยุด: พบ %d ที่ ต้องการ %d ที่: %r' % (c, n, old[:90]))
    s = s.replace(old, new)
    n_edit += 1

def names(key, n):
    L = ['r_st_%s_%d' % (key, 201 + i) for i in range(n)]
    for x in L:
        if x not in ENT or x not in CRED:
            raise SystemExit('หยุด: ไม่มีไฟล์เสียงหรือที่มาของ ' + x)
    return L

SETS = [('dirt', 8), ('grass', 8), ('leaves', 8), ('dryleaf', 8), ('woods', 8), ('water', 5)]
NEWN = [x for k, n in SETS for x in names(k, n)]
if sorted(NEWN) != sorted(ENT.keys()) or sorted(NEWN) != sorted(CRED.keys()) or len(NEWN) != 45:
    raise SystemExit('หยุด: รายชื่อไฟล์เสียงใหม่ไม่ตรงกับไฟล์ที่สร้าง')
for x in NEWN:
    if ('"%s"' % x) in s:
        raise SystemExit('หยุด: ชื่อ %s มีอยู่แล้วในไฟล์' % x)
    d = ENT[x]['d']
    if not (0.2 <= d <= 0.9):
        raise SystemExit('หยุด: %s ยาว %s วินาที' % (x, d))
js = lambda L: '[' + ','.join("'%s'" % x for x in L) + ']'

# ---------- 0) เลขรุ่น ----------
rep('<meta name="ipo-build" content="1796459392634">', '<meta name="ipo-build" content="%s">' % build)

# ---------- 1) จำนวนเสียงในชุดหลัก ----------
rep("const KN_TOTAL=828,", "const KN_TOTAL=873,/* รอบ 204: เสียงเท้าก้าวเต็ม 45 ไฟล์ */")

# ---------- 2) คำอธิบายของส่วน FOOT ----------
rep("ก้าวใหม่ตัดหางเสียงก้าวเก่า เสียงเท้าจึงไม่ดังทับกัน กดค้าง (เดินเร็ว) เสียงหนักและแรงขึ้น",
    "รอบ 204: ดิน หญ้า ใบไม้แห้ง ใบไม้แห้งกรอบ พื้นป่า และน้ำตื้น ใช้ชุดก้าวเต็มทั้งก้าว FT204 (ไฟล์ต้นฉบับ FilmCow Recorded ทั้งไฟล์ ตัดเฉพาะความเงียบหน้าและหาง ปรับความดังเท่ากันทุกไฟล์ ฝังในชุดเสียงหลักจึงถอดรหัสพร้อมตั้งแต่ก้าวแรก)\n"
    "     เดิมรอบ 188 ถึง 189 ใช้เศษที่ตัดจากไฟล์ยาว เหลือ 0.04 ถึง 0.19 วินาที พื้นป่าเบากว่าพื้นอื่นราว 9 เดซิเบล และเสียงในน้ำตัดจากไฟล์ water rocks ซึ่งไม่ใช่เสียงเท้า ลุยน้ำและก้าวลงน้ำกลับไปใช้เสียงน้ำกระเซ็นเต็มเสียงของ rubberduck\n"
    "    ก้าวใหม่ตัดหางเสียงก้าวเก่า เสียงเท้าจึงไม่ดังทับกัน กดค้าง (เดินเร็ว) เสียงหนักและแรงขึ้น")

# ---------- 3) ชุดก้าวเต็ม FT204 และตัวเลือกชุด ----------
FT204 = ("const FT204={" + ','.join("%s:%s" % (k, js(names(k, n))) for k, n in SETS)
         + ",wade:" + js(['r_wade_%d' % i for i in range(1, 6)])
         + ",splash:" + js(['r_splash_%d' % i for i in range(1, 7)]) + "};")
rep("const rsN=k=>Object.keys(KN.url).filter(n=>n.indexOf('r_'+k+'_')===0&&/_\\d+$/.test(n));",
    "const rsN=k=>Object.keys(KN.url).filter(n=>n.indexOf('r_'+k+'_')===0&&/_\\d+$/.test(n));\n"
    " /* รอบ 204: FT204 = ชุดเสียงเท้าก้าวเต็มของแต่ละพื้น ftN เลือกชุดก้าวเต็มเมื่อไฟล์ของชุดอยู่ครบ ไม่ครบจึงใช้ชุดเดิม (ชุดเดิมยังอยู่ในไฟล์ ไม่ลบ) */\n"
    " " + FT204 + "\n"
    " const ftN=(k,old)=>{const W=FT204[k]||[],L=W.filter(n=>KN.url[n]);return W.length&&L.length===W.length?L:old};")
rep("const FT={grass:rsN('st_grass'),dirt:rsN('st_dirt'),leaves:rsN('st_leaves'),gravel:rsN('st_gravel'),stone:rsN('st_stone'),wood:rsN('st_wood'),mud:rsN('st_mud').concat(rsN('st_wet')),water:rsN('st_water'),sand:rsN('st_sand'),snow:rsN('st_snow'),wade:rsN('wade'),splash:rsN('splash'),tallgrass:rsN('st_tallgrass'),woods:rsN('st_woods').concat(rsN('st_woodsrun')),dryleaf:rsN('st_dryleaf')};",
    "const FT={grass:ftN('grass',rsN('st_grass')),dirt:ftN('dirt',rsN('st_dirt')),leaves:ftN('leaves',rsN('st_leaves')),gravel:rsN('st_gravel'),stone:rsN('st_stone'),wood:rsN('st_wood'),mud:rsN('st_mud').concat(rsN('st_wet')),water:ftN('water',rsN('st_water')),sand:rsN('st_sand'),snow:rsN('st_snow'),wade:ftN('wade',rsN('wade')),splash:ftN('splash',rsN('splash')),tallgrass:rsN('st_tallgrass'),woods:ftN('woods',rsN('st_woods').concat(rsN('st_woodsrun'))),dryleaf:ftN('dryleaf',rsN('st_dryleaf'))};")

# ---------- 4) ตัวเลือกชุดของกฎหมวด 30 (รอบ 189) ไม่ทับชุดก้าวเต็ม ----------
rep("Object.keys(FT).forEach(k=>{const A=FT[k];if(!Array.isArray(A)||!A.length)return;const m=/^r_(.+)_\\d+$/.exec(A[0]);if(!m||!M.cur[m[1]])return;",
    "Object.keys(FT).forEach(k=>{const A=FT[k];if(!Array.isArray(A)||!A.length)return;if(FT204[k]&&A.length===FT204[k].length&&A.every((x,i)=>x===FT204[k][i]))return;/* รอบ 204: ชุดก้าวเต็มอยู่ครบแล้ว ไม่เปลี่ยนเป็นชุดเศษของรอบ 189 */const m=/^r_(.+)_\\d+$/.exec(A[0]);if(!m||!M.cur[m[1]])return;")

# ---------- 5) เส้นแบ่งเดินเร็ว: 0.15 วินาที (เดิม 0.17 ตรงกับจังหวะกดค้างเดินบนโทรศัพท์พอดี ความดังจึงสลับไปมา) ----------
rep("run=FOOT.t>0&&now-FOOT.t<170;", "run=FOOT.t>0&&now-FOOT.t<150;/* รอบ 204: เดิม 170 */")

# ---------- 6) ชุดหลักที่ถอดรหัสล่วงหน้า: ไม่ถอดเสียงเท้าฝังชุดเก่าที่ไม่มีชุดไหนใช้แล้ว (คืนหน่วยความจำให้ชุดก้าวเต็ม) ----------
rep("const L=[...E],st=L.filter(n=>/^r_st_/.test(n));return st.concat(L.filter(n=>!/^r_st_/.test(n)))};",
    "try{const USED=new Set();Object.keys(FT).forEach(k=>(FT[k]||[]).forEach(n=>USED.add(n)));Object.keys(RSL).forEach(k=>{if(/^(st_|wade$|splash$)/.test(k))(RSL[k]||[]).forEach(n=>USED.add(n))});[...E].forEach(n=>{if(/^r_st_(dirt|grass|leaves|dryleaf|woods|woodsrun|water)_\\d+$/.test(n)&&KN.bytes[n]&&!USED.has(n))E.delete(n)})}catch(e){}/* รอบ 204 */\n"
    "  const L=[...E],st=L.filter(n=>/^r_st_/.test(n));return st.concat(L.filter(n=>!/^r_st_/.test(n)))};")

# ---------- 7) ที่มาของไฟล์ใหม่ ----------
rep('const KNBY={"r_fhurt_1":', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN) + '"r_fhurt_1":')

# ---------- 7ข) พื้นในนคร (ตารางรอบ 77): พื้นไม้ 5 แบบใช้ชุดรองเท้าบนพื้นไม้จริง (wood) แทนเสียงเท้า Kenney ที่สั้นและดังเกิน พื้นปูนและพรมลดความดังให้เท่าพื้นอื่น ----------
rep("if(AU.FSURF)Object.assign(AU.FSURF,{'พื้นไม้เรือนแพ':{set:'pier77',r:1.02,g:.58,cr:1},'ถนนหินปูพื้น':{set:'stone',r:1,g:.55,rv:.1},'พื้นไม้โรงเตี๊ยม':{set:'pier77',r:1.02,g:.56,cr:1},'พื้นปูนโรงหลอม':{set:'street77',r:1,g:.55,rv:.12},'พื้นไม้หอโอสถ':{set:'hall77',r:1,g:.5,rv:.1},'พื้นปูนโรงกลั่น':{set:'street77',r:.98,g:.55,rv:.15},'พื้นไม้สำนักยันต์':{set:'pier77',r:1,g:.52,cr:1},'พรมห้องประมูล':{set:'carpet77',r:1,g:.5,rv:.05},'พื้นไม้หอการค้า':{set:'hall77',r:1,g:.5,rv:.1},'หิมะ':{set:'snow',r:1,g:.6}})}",
    "if(AU.FSURF)Object.assign(AU.FSURF,{'พื้นไม้เรือนแพ':{set:'wood',r:1.02,g:.56,cr:1},'ถนนหินปูพื้น':{set:'stone',r:1,g:.55,rv:.1},'พื้นไม้โรงเตี๊ยม':{set:'wood',r:1.02,g:.56,cr:1},'พื้นปูนโรงหลอม':{set:'street77',r:1,g:.36,rv:.12},'พื้นไม้หอโอสถ':{set:'wood',r:1,g:.54,rv:.1},'พื้นปูนโรงกลั่น':{set:'street77',r:.98,g:.36,rv:.15},'พื้นไม้สำนักยันต์':{set:'wood',r:1,g:.54,cr:1},'พรมห้องประมูล':{set:'carpet77',r:1,g:.3,rv:.05},'พื้นไม้หอการค้า':{set:'wood',r:1,g:.54,rv:.1},'หิมะ':{set:'snow',r:1,g:.6}})/* รอบ 204: พื้นไม้ 5 แบบเดิมใช้ pier77 และ hall77 (เสียงเท้า Kenney ยาว 0.07 ถึง 0.2 วินาที ดังกว่าพื้นอื่น 6 ถึง 10 เดซิเบล) พื้นปูนและพรมเดิมดังกว่าพื้นอื่นราว 3 ถึง 4 เดซิเบล ชุด pier77 และ hall77 ยังเก็บไว้ ไม่ลบ */}")

# ---------- 8) ส่งออก FT204 ให้ตัวตรวจ ----------
rep("fxDiag,FT,FSURF,surfAt,", "fxDiag,FT,FT204,FSURF,surfAt,")

# ---------- 9) ไฟล์เสียงใหม่ 45 ไฟล์ ต่อท้ายชุดเสียงหลัก (sfxpack) ----------
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1:
    raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag)
j = s.index('</script>', i)
body = s[i:j]
if not body.rstrip().endswith('}}'):
    raise SystemExit('หยุด: ท้ายชุดเสียงหลักไม่ใช่รูปแบบที่คาด')
k = body.rstrip().rfind('}')
add = ''.join(', ' + json.dumps(x) + ': ' + json.dumps({'b': ENT[x]['b'], 'd': ENT[x]['d']}) for x in NEWN)
body2 = body[:k] + add + body[k:]
P = json.loads(body2)
if len(P) != 873 or any(x not in P for x in NEWN):
    raise SystemExit('หยุด: ชุดเสียงหลักหลังเพิ่มมี %d เสียง ต้องเป็น 873' % len(P))
s = s[:i] + body2 + s[j:]
n_edit += 1

# ---------- 10) บล็อกรอบ 204 (ตัวตรวจ ตัวซ่อม ข่าว คู่มือ) ----------
BLOCK = open(blockf, encoding='utf8').read()
rep("\n</script>\n<!-- ชุดเสียงจริง 541 เสียง", "\n" + BLOCK.rstrip('\n') + "\n</script>\n<!-- ชุดเสียงจริง 541 เสียง")

open(dst, 'w', encoding='utf8').write(s)
print('แก้ %d จุด เขียน %s ขนาด %d ไบต์' % (n_edit, dst, len(s.encode('utf8'))))
