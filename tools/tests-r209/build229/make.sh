#!/bin/sh
# สร้างไฟล์เกมรอบ 229: sh build229/make.sh ไฟล์รอบ227 ไฟล์ออก [เลขรุ่น]
# สร้างจากไฟล์รอบ 227 ที่ลงเว็บอยู่เสมอ (คอมมิต 014c766 รถไม่ติด) ไฟล์เสียงใหม่ r_mwrevb_1.mp3 อยู่ในโฟลเดอร์นี้
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/bundle229.py" "$D/../../../src/modern" /tmp/bundle229.js
python3 -I "$D/build229.py" "$1" "$2" "$B" /tmp/bundle229.js
node "$D/../chk.js" "$2" > /tmp/chk229.txt 2>&1 || { cat /tmp/chk229.txt; echo "หยุด: ไวยากรณ์ของไฟล์เกมผิด"; exit 1; }
grep -v "json ok" /tmp/chk229.txt
