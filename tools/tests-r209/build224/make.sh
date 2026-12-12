#!/bin/sh
# สร้างไฟล์เกมรอบ 224: sh build224/make.sh ไฟล์รอบ223 ไฟล์ออก [เลขรุ่น]
# สร้างจากไฟล์รอบ 223 ที่ลงเว็บอยู่เสมอ (คอมมิต 5d369e2) ไม่มีเสียงใหม่ ชุดเสียงหลักและไฟล์ sfx*.bin ไม่เปลี่ยน
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/bundle224.py" "$D/../../../src/modern" /tmp/bundle224.js
python3 -I "$D/build224.py" "$1" "$2" "$B" /tmp/bundle224.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
