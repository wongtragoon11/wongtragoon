#!/usr/bin/env bash
# ประกาศถึงผู้เล่นทุกคนจากเครื่องเซิร์ฟเวอร์ (รอบ 271) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root ผ่านงาน GitHub "ติดตั้งเซิร์ฟเวอร์ไทย" (.github/workflows/deploy-thai.yml)
# วางไฟล์ inbox/announce.json ให้โปรแกรมเซิร์ฟเวอร์ที่เปิดอยู่ (server/src/inbox.js) แล้วรอผล ไม่เริ่มบริการใหม่ ไม่แตะฐานข้อมูลเอง
# ใช้: MSG_B64=ข้อความเข้ารหัสฐาน64 ID=รหัสไม่ซ้ำ bash announce-live.sh   ทำงานเป็นผู้ใช้ ipo ทั้งหมด ไม่เขียนไฟล์ด้วย root
set -euo pipefail
D="${TH_DATA_DIR:-/var/lib/ipo-thai}/inbox"; NODE="${NODE_BIN:-/opt/node22/bin/node}"; U="${TH_USER:-ipo}"
[ -n "${MSG_B64:-}" ] && [ -n "${ID:-}" ] || { echo "ไม่มีข้อความหรือรหัส"; exit 1; }
[ -d "$D" ] || { echo "เซิร์ฟเวอร์ที่เปิดอยู่ยังไม่มีช่องประกาศ ต้องติดตั้งรุ่นรอบ 271 ขึ้นไปก่อน"; exit 1; }
runuser -u "$U" -- env MSG_B64="$MSG_B64" ID="$ID" D="$D" "$NODE" -e '
const fs=require("fs"),p=require("path"),D=process.env.D,out=p.join(D,"announce.out"),f=p.join(D,"announce.json"),id=process.env.ID;
try{fs.unlinkSync(out)}catch(e){}
fs.writeFileSync(f+".tmp",JSON.stringify({id,at:Date.now(),msg:Buffer.from(process.env.MSG_B64,"base64").toString("utf8")}),{mode:0o600});fs.renameSync(f+".tmp",f);
const t0=Date.now(),iv=setInterval(()=>{let r=null;try{r=JSON.parse(fs.readFileSync(out,"utf8"))}catch(e){}
 if(r&&r.id===id){clearInterval(iv);if(r.ok===1){console.log("ประกาศถึงผู้เล่นแล้ว เครื่องที่ต่ออยู่ตอนนั้น "+r.conns+" เครื่อง");process.exit(0)}console.log("เซิร์ฟเวอร์ไม่รับประกาศ รหัส "+r.err);process.exit(1)}
 if(Date.now()-t0>15000){clearInterval(iv);try{fs.unlinkSync(f)}catch(e){}console.log("เซิร์ฟเวอร์ไม่อ่านไฟล์ประกาศภายใน 15 วินาที เอาไฟล์ออกแล้ว");process.exit(1)}},200);'
