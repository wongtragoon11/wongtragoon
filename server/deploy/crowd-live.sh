#!/usr/bin/env bash
# เปิดหรือปิดทางเข้าของบอททดสอบภาระบนเครื่องเซิร์ฟเวอร์ (รอบ 276) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root ผ่านงาน GitHub "บอททดสอบภาระ" (.github/workflows/crowd.yml)
# วางไฟล์คำสั่งให้โปรแกรมเซิร์ฟเวอร์ที่เปิดอยู่ (server/src/crowd.js) แล้วรอผล ไม่เริ่มบริการใหม่ ไม่แตะฐานข้อมูลเอง
# ใช้: OP=open|close|info CID=รหัสรอบ RID=รหัสคำสั่งไม่ซ้ำ ARG_B64=ค่าของคำสั่งเป็น JSON เข้ารหัสฐาน64 bash crowd-live.sh
# open พิมพ์บรรทัดเดียว: กุญแจ เวลาเริ่ม เวลาจบ จำนวน   ผู้เรียกต้องเก็บใส่ตัวแปรและปิดบังก่อน ห้ามพิมพ์ลงบันทึกงาน (คลังเป็นสาธารณะ)
set -euo pipefail
D="${TH_DATA_DIR:-/var/lib/ipo-thai}/inbox"; NODE="${NODE_BIN:-/opt/node22/bin/node}"; U="${TH_USER:-ipo}"
[ -n "${OP:-}" ] && [ -n "${CID:-}" ] && [ -n "${RID:-}" ] || { echo "คำสั่งไม่ครบ" >&2; exit 1; }
[ -d "$D" ] || { echo "เซิร์ฟเวอร์ที่เปิดอยู่ยังไม่มีทางเข้าของบอท" >&2; exit 1; }
runuser -u "$U" -- env OP="$OP" CID="$CID" RID="$RID" ARG_B64="${ARG_B64:-}" D="$D" "$NODE" -e '
const fs=require("fs"),p=require("path"),E=process.env,f=p.join(E.D,"crowd-"+E.RID+".json"),o=p.join(E.D,"crowd-"+E.RID+".out");
if(!/^[a-z0-9-]{4,40}$/.test(E.RID)){console.error("รหัสคำสั่งใช้ไม่ได้");process.exit(1)}
let a={};if(E.ARG_B64)a=JSON.parse(Buffer.from(E.ARG_B64,"base64").toString("utf8"));
fs.writeFileSync(f+".tmp",JSON.stringify(Object.assign({},a,{id:E.CID,at:Date.now(),op:E.OP})),{mode:0o600});fs.renameSync(f+".tmp",f);
const t0=Date.now(),iv=setInterval(()=>{let r=null;try{r=JSON.parse(fs.readFileSync(o,"utf8"))}catch(e){}
 if(r){clearInterval(iv);try{fs.unlinkSync(o)}catch(e){}if(r.ok!==1){console.error("เซิร์ฟเวอร์ไม่รับคำสั่ง รหัส "+r.err);process.exit(1)}
  if(E.OP==="open")console.log([r.key,r.t0,r.exp,r.total].join(" "));else{delete r.key;console.log(JSON.stringify(r))}process.exit(0)}
 if(Date.now()-t0>20000){clearInterval(iv);try{fs.unlinkSync(f)}catch(e){}console.error("เซิร์ฟเวอร์ไม่อ่านไฟล์คำสั่งภายใน 20 วินาที เอาไฟล์ออกแล้ว");process.exit(1)}},200);'
