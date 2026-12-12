#!/bin/sh
# สร้างไฟล์เกมรอบ 223: sh build223/make.sh ไฟล์รอบ222 ไฟล์ออก โฟลเดอร์เสียงรอบ223 [เลขรุ่น]
# โฟลเดอร์เสียงสร้างด้วย build_audio223.py (ชุดเสียง Life In Nature และไฟล์ Freesound 369057 369060)
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${4:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 -I "$D/bundle223.py" "$D/../../../src/modern" /tmp/bundle223.js
python3 -I "$D/build223.py" "$1" "$2" "$B" /tmp/bundle223.js "$3"
node "$D/../chk.js" "$2" 2>&1 | tail -2
