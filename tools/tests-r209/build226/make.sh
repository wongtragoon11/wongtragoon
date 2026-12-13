#!/bin/sh
# สร้างไฟล์เกมรอบ 226: sh build226/make.sh ไฟล์ที่ลงเว็บอยู่ ไฟล์ออก โฟลเดอร์ตัวเลือกเสียง(out/cand จาก cand/build_cand.py) [เลขรุ่น]
# ขั้นตอน: prep226.py (เสียงและตาราง) -> patch_src226.py (แก้ src/modern ครั้งเดียว ถ้าแก้แล้วจะหยุดบอก ข้ามได้) -> bundle226.py -> build226.py -> chk.js
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${4:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/prep226.py" "$3" /tmp/aud226
grep -q "const WTOP=" "$D/../../../src/modern/systems/worldSystem.js" || python3 -I "$D/patch_src226.py" "$D/../../../src/modern" /tmp/aud226/data226.json
python3 -I "$D/bundle226.py" "$D/../../../src/modern" /tmp/bundle226.js
python3 -I "$D/build226.py" "$1" "$2" "$B" /tmp/bundle226.js /tmp/aud226
node "$D/../chk.js" "$2" 2>&1 | tail -2
