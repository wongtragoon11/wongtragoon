#!/bin/sh
# ชุดตรวจก่อนลงเว็บแบบเร็ว (รอบ 222): ชุดของรอบ 222 ทั้งหมด ตัวเทียบโลกเดิม เดินกดปุ่มทั้งหมู่บ้าน และชุดเสียงล่าสุด ใช้แบบเดียวกับ runall.sh
# รันชุดทดสอบทั้งหมดทีละชุดบนไฟล์เกม (กฎ 36.5 ข้อ 3 ถึง 6): sh build222/runall.sh ไฟล์รุ่นที่ลงเว็บอยู่ ไฟล์ใหม่ โฟลเดอร์เก็บผล
# รันต่อจากที่ค้างได้ (ชุดที่มีบรรทัดสรุปใน SUM.txt แล้วไม่รันซ้ำ ลบโฟลเดอร์เก็บผลเพื่อเริ่มใหม่)
# สรุปอยู่ที่ โฟลเดอร์เก็บผล/SUM.txt บรรทัดละชุด (ชื่อชุด บรรทัดสรุปของชุด รหัสออก)
OLD=$1; NEW=$2; OUT=${3:-/tmp/run/all}; mkdir -p "$OUT"; touch "$OUT/SUM.txt"; cd "$(dirname "$0")/.."
one() { n=$1; shift; if grep -q "^$n |" "$OUT/SUM.txt"; then return; fi; "$@" > "$OUT/$n.log" 2>&1; rc=$?; echo "$n | $(grep -a '^== \|ผ่าน\|เสีย' "$OUT/$n.log" | grep -av FAIL | tail -1 | cut -c1-150) | rc=$rc" >> "$OUT/SUM.txt"; }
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
one r208_xver node r208/t_xver.js "$OLD" "$NEW"
one diff node r201/t_diff.js "$OLD" "$NEW"
one sweep_village node t_keysweep.js "$NEW"
echo ALLDONE >> "$OUT/SUM.txt"
