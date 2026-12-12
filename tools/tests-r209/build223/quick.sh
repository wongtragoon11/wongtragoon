#!/bin/sh
# ชุดตรวจก่อนลงเว็บแบบเร็ว (รอบ 223): ชุดของรอบ 223 ทุกส่วนของรอบ 222 ร้านกาแฟ เสียง โทรศัพท์ ร้าน โลกปัจจุบัน เซฟข้ามรุ่น ตัวเทียบโลกเดิม และไล่กดปุ่มทุกโลก: sh build223/quick.sh ไฟล์ที่ลงเว็บอยู่ ไฟล์ใหม่ โฟลเดอร์ผล
# รันต่อจากที่ค้างได้ (ชุดที่มีบรรทัดสรุปใน SUM.txt แล้วไม่รันซ้ำ ลบโฟลเดอร์เก็บผลเพื่อเริ่มใหม่)
# สรุปอยู่ที่ โฟลเดอร์เก็บผล/SUM.txt บรรทัดละชุด (ชื่อชุด บรรทัดสรุปของชุด รหัสออก)
OLD=$1; NEW=$2; OUT=${3:-/tmp/run/all}; mkdir -p "$OUT"; touch "$OUT/SUM.txt"; cd "$(dirname "$0")/.."
one() { n=$1; shift; if grep -q "^$n |" "$OUT/SUM.txt"; then return; fi; "$@" > "$OUT/$n.log" 2>&1; rc=$?; echo "$n | $(grep -a '^== \|ผ่าน\|เสีย' "$OUT/$n.log" | grep -av FAIL | tail -1 | cut -c1-150) | rc=$rc" >> "$OUT/SUM.txt"; }
one r223_smoke node r223/smoke223.js "$NEW"
one r223_car node r223/t_car223.js "$NEW"
one r222 node r222/t222.js "$NEW" "$OLD"
one r222c node r222/t222c.js "$NEW" "$OLD"
one r222d node r222/t222d.js "$NEW"
one r222e node r222/t222e.js "$NEW"
one r222f node r222/t222f.js "$NEW"
one r222g node r222/t222g.js "$NEW"
one r222h node r222/t222h.js "$NEW"
one r222i node r222/t222i.js "$NEW"
one r222j node r222/t222j.js "$NEW"
one r222k node r222/t222k.js "$NEW"
one r221_cafe node r221/t_cafe221.js "$NEW"
one r220_sound node r220/t_sound220.js "$NEW"
one r219_phone node r219/t_phone219.js "$NEW"
one r218_shop node r218/t_shop218.js "$NEW"
one r208_xver node r208/t_xver.js "$OLD" "$NEW"
one r206_mw node r206/t_mw.js "$NEW"
one diff node r201/t_diff.js "$OLD" "$NEW"
one sweep_village node t_keysweep.js "$NEW"
one sweep_mw node t_keysweep.js "$NEW" "(DA.t=0,window.__NEWACC=false,1)" "(()=>{walk=false;DA.t=0;tele(12300,40326,'t');return 1})()"
one sweep_city node t_keysweep.js "$NEW" "(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=500,S.step=25,1)" "(()=>{try{if(window.__RJ200.ses())window.__RJ200.T.sesEnd('ทดสอบ')}catch(e){}walk=false;tele(8300,40320,'t');return 1})()"
echo ALLDONE >> "$OUT/SUM.txt"
