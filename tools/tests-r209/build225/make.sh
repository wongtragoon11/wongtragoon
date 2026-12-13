#!/bin/sh
# สร้างไฟล์เกมรอบ 225: sh build225/make.sh ไฟล์รอบ224 ไฟล์ออก [เลขรุ่น]
# สร้างจากไฟล์รอบ 224 ที่ลงเว็บอยู่เสมอ (คอมมิต e91df95 md5 d9bb0a1741ef1916b8d085aaa8e9e51e) ไม่มีเสียงใหม่ ชุดเสียงหลักและไฟล์ sfx*.bin ไม่เปลี่ยน
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/bundle225.py" "$D/../../../src/modern" /tmp/bundle225.js
python3 -I "$D/build225.py" "$1" "$2" "$B" /tmp/bundle225.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
