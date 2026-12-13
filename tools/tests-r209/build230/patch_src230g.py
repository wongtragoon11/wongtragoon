#!/usr/bin/env python3
# รอบ 230 ส่วนที่ 7 (ชุดทดสอบ r223b ซ3 จับได้): ช่องประตูของรถคนอื่นเลือกแบบเดิม (ช่องแรกที่ยืนได้) เลือกช่องที่ไม่มีจุดอื่นเฉพาะรถของเจ้า และนับจุดของรถคันอื่นด้วย
# (เดิมรอบ 230 ใช้กับรถทุกคันและไม่นับจุดของรถ ประตูรถคนอื่นย้ายไปทับจุดรถของเจ้า ตัวตรวจเบื้องหลังฟ้องผู้คนซ้อนกัน) ใช้หลัง patch_src230f.py
import sys, os
p = os.path.join(sys.argv[1], 'systems/carSystem.js'); s = open(p, encoding='utf8').read()
R = [("const ptAt=(x,y)=>{try{return Array.isArray(W)&&W.some(o=>o&&!o.crv&&!o.fo&&(o.npc||o.go)&&o.x===x&&o.y===y)}catch(e){return false}};",
      "const ptAt=(x,y)=>{try{return Array.isArray(W)&&W.some(o=>o&&o!==C.ptw&&!o.fo&&(o.npc||o.go)&&o.x===x&&o.y===y)}catch(e){return false}};"),
     ("  for(const c of L)if(ok(c)&&!ptAt(c[0],c[1]))return c;for(const c of L)if(ok(c))return c;return null};",
      "  if(C.has&&X===C.x&&Y===C.y&&h===C.h)for(const c of L)if(ok(c)&&!ptAt(c[0],c[1]))return c;for(const c of L)if(ok(c))return c;return null};")]
for o, n in R:
    if s.count(o) != 1: raise SystemExit('หยุด: พบ %d ที่: %r' % (s.count(o), o[:70]))
    s = s.replace(o, n)
open(p, 'w', encoding='utf8').write(s); print('carSystem.js ช่องประตู: เลือกช่องว่างเฉพาะรถของเจ้า')
