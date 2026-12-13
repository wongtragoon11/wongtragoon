#!/bin/sh
# สร้างไฟล์เกมรอบ 230: sh build230/make.sh ไฟล์รอบ229 ไฟล์ออก [เลขรุ่น]
# ฐานคือไฟล์รอบ 229 ที่ลงเว็บอยู่ (คอมมิต 934cfd0) แก้ไฟล์ต้นฉบับใน src/modern ด้วย patch_src230.py ไปแล้ว (คอมมิตพร้อมรอบนี้ ห้ามรันซ้ำ)
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/bundle230.py" "$D/../../../src/modern" /tmp/bundle230.js
python3 -I "$D/build230.py" "$1" "$2" "$B" /tmp/bundle230.js
node "$D/../chk.js" "$2" > /tmp/chk230.txt 2>&1 || { cat /tmp/chk230.txt; echo "หยุด: ไวยากรณ์ของไฟล์เกมผิด"; exit 1; }
grep -v "json ok" /tmp/chk230.txt
