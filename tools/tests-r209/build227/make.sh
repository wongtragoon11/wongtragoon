#!/bin/sh
# สร้างไฟล์เกมรอบ 227: sh build227/make.sh ไฟล์รอบ226 ไฟล์ออก [เลขรุ่น]
# สร้างจากไฟล์รอบ 226 ที่ลงเว็บอยู่เสมอ (คอมมิต 6660fc0 เสียงเดินและเสียงชน ของแชทอื่น) ไม่มีเสียงใหม่ ชุดเสียงหลักและไฟล์ sfx*.bin ไม่เปลี่ยน
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/bundle227.py" "$D/../../../src/modern" /tmp/bundle227.js
python3 -I "$D/build227.py" "$1" "$2" "$B" /tmp/bundle227.js
node "$D/../chk.js" "$2" > /tmp/chk227.txt 2>&1 || { cat /tmp/chk227.txt; echo "หยุด: ไวยากรณ์ของไฟล์เกมผิด"; exit 1; }
grep -v "json ok" /tmp/chk227.txt
# รอบ 227: ไม่ตัดผลตรวจไวยากรณ์ด้วย tail (เดิมซ่อนบรรทัด GAME PARSE ERR) ผิดแล้วหยุด
