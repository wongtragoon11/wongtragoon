#!/bin/sh
# สร้างไฟล์เกมรอบ 218: sh build218/make.sh ไฟล์รอบ217 ไฟล์ออก [เลขรุ่น]
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 "$D/bundle218.py" "$D/../../../src/modern" /tmp/bundle218.js
python3 "$D/build218.py" "$1" "$2" "$B" /tmp/bundle218.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
