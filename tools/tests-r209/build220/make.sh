#!/bin/sh
# สร้างไฟล์เกมรอบ 220: sh build220/make.sh ไฟล์รอบ219 ไฟล์ออก [เลขรุ่น]
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 "$D/bundle220.py" "$D/../../../src/modern" /tmp/bundle220.js
python3 "$D/build220.py" "$1" "$2" "$B" /tmp/bundle220.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
