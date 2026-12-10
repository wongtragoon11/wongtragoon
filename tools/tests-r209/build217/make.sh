#!/bin/sh
# สร้างไฟล์เกมรอบ 217: sh build217/make.sh ไฟล์รอบ216 ไฟล์ออก [เลขรุ่น]
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 "$D/bundle217.py" "$D/../../../src/modern" /tmp/bundle217.js
python3 "$D/build217.py" "$1" "$2" "$B" /tmp/bundle217.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
