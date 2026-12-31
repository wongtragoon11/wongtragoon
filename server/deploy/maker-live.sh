#!/usr/bin/env bash
# ส่งฉบับร่างของเครื่องมือสร้างของในเกมให้เซิร์ฟเวอร์ (รอบ 353) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root ผ่านงาน GitHub "ติดตั้งเซิร์ฟเวอร์ไทย" แบบ mode=make
# วางไฟล์ inbox/maker.json ให้โปรแกรมเซิร์ฟเวอร์ที่เปิดอยู่ (server/src/maker.js ฟังก์ชัน mail) แล้วรอผล ไม่เริ่มบริการใหม่ ไม่แตะฐานข้อมูลเอง ได้ฉบับร่างเท่านั้น เจ้าของเผยแพร่เองในเกม
# ใช้: SEND_B64=รายการ JSON เข้ารหัสฐาน64 ID=รหัสไม่ซ้ำ bash maker-live.sh   ผลที่พิมพ์มีแต่ลำดับ ผล และรหัสของชิ้น ไม่มีเนื้อหา  รอบ 371: รายการ see พิมพ์รหัส ชนิด ที่วาง และชื่อ  รายการ move พิมพ์ที่ใหม่
set -euo pipefail
D="${TH_DATA_DIR:-/var/lib/ipo-thai}/inbox"; NODE="${NODE_BIN:-/opt/node22/bin/node}"; U="${TH_USER:-ipo}"
[ -n "${SEND_B64:-}" ] && [ -n "${ID:-}" ] || { echo "ไม่มีรายการหรือรหัส"; exit 1; }
[ -d "$D" ] || { echo "เซิร์ฟเวอร์ที่เปิดอยู่ยังไม่มีช่องรับ"; exit 1; }
runuser -u "$U" -- env SEND_B64="$SEND_B64" ID="$ID" D="$D" "$NODE" -e '
const fs=require("fs"),p=require("path"),D=process.env.D,out=p.join(D,"maker.out"),f=p.join(D,"maker.json"),id=process.env.ID;
let L=null;try{L=JSON.parse(Buffer.from(process.env.SEND_B64,"base64").toString("utf8"))}catch(e){}
if(!Array.isArray(L)){console.log("ไม่ใช่รายการ JSON");process.exit(1)}
try{fs.unlinkSync(out)}catch(e){}
fs.writeFileSync(f+".tmp",JSON.stringify({id,at:Date.now(),L}),{mode:0o600});fs.renameSync(f+".tmp",f);
const t0=Date.now(),iv=setInterval(()=>{let r=null;try{r=JSON.parse(fs.readFileSync(out,"utf8"))}catch(e){}
 if(r&&r.id===id){clearInterval(iv);let bad=0;r.L.forEach((x,i)=>{if(!x.ok)bad++;if(x.ok&&Array.isArray(x.see)){console.log("มี "+x.see.length+" ชิ้น เรียง รหัส ชนิด เผยแพร่ แผนที่ x y ชื่อ");x.see.forEach(d=>console.log("มี "+[d[0],d[1],d[6],d[3],d[4],d[5],String(d[2]).replace(/\s+/g," ")].join(" ")));return}console.log("ชิ้นที่ "+(i+1)+" "+(x.ok?(x.mv?"ย้ายแล้ว รหัส "+x.id+" ไป "+x.mv.join(" "):"เป็นฉบับร่างแล้ว รหัส "+x.id):"ไม่รับ เหตุ "+x.w))});process.exit(bad?1:0)}
 if(Date.now()-t0>15000){clearInterval(iv);try{fs.unlinkSync(f)}catch(e){}console.log("เซิร์ฟเวอร์ไม่อ่านไฟล์ภายใน 15 วินาที เอาไฟล์ออกแล้ว รุ่นที่เปิดอยู่อาจเก่ากว่ารอบ 353");process.exit(1)}},200);'
