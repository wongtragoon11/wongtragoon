#!/bin/sh
# สร้างไฟล์เกมรอบ 221: sh build221/make.sh ไฟล์รอบ220 ไฟล์ออก [เลขรุ่น]
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 "$D/bundle221.py" "$D/../../../src/modern" /tmp/bundle221.js
python3 "$D/build221.py" "$1" "$2" "$B" /tmp/bundle221.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
