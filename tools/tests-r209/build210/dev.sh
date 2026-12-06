#!/bin/bash
# รอบ 210: สร้างไฟล์เกมสำหรับทดสอบจากโฟลเดอร์งานของฝ่าย (ไม่ใช่ไฟล์ที่ลงเว็บ)
# ใช้: bash dev.sh <โฟลเดอร์งานของฝ่าย> <ชื่อฝ่าย>     เช่น  bash dev.sh /home/claude/wt/traffic traffic
# ผล: /home/claude/dist/<ชื่อฝ่าย>/index.html (สร้างจากไฟล์รอบ 209 ที่ /home/claude/base209/index.html กับ src/modern ของโฟลเดอร์งานนั้น)
# แล้วรันชุดทดสอบด้วย: /home/claude/company/bin/t <ใบงาน> node <ชุด.js> /home/claude/dist/<ชื่อฝ่าย>/index.html
set -e
W="$1"; D="$2"
[ -d "$W/src/modern" ] && [ -n "$D" ] || { echo "ใช้: dev.sh <โฟลเดอร์งานของฝ่าย> <ชื่อฝ่าย>"; exit 2; }
OUT=/home/claude/dist/$D; mkdir -p "$OUT"
B=$(date +%s%3N)
T="$W/tools/tests-r209"
python3 "$T/build210/bundle210.py" "$W/src/modern" "$OUT/bundle210.js"
python3 "$T/build210/build210.py" /home/claude/base209/index.html "$OUT/index.html" "$B" "$OUT/bundle210.js"
node "$T/chk.js" "$OUT/index.html" | tail -2
echo "สร้างแล้ว $OUT/index.html เลขรุ่น $B"
