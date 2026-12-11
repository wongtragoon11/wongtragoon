#!/bin/sh
# สร้างไฟล์เกมรอบ 219: sh build219/make.sh ไฟล์รอบ218 ไฟล์ออก [เลขรุ่น]
set -e
D=$(cd "$(dirname "$0")" && pwd); B=${3:-$(python3 -c "import time;print(int(time.time()*1000))")}
python3 "$D/bundle219.py" "$D/../../../src/modern" /tmp/bundle219.js
python3 "$D/build219.py" "$1" "$2" "$B" /tmp/bundle219.js
node "$D/../chk.js" "$2" 2>&1 | tail -2
