#!/usr/bin/env bash
# ตัวตรวจไฟล์ฐานข้อมูลที่ส่งขึ้นเครื่องเซิร์ฟเวอร์ไทย (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ก) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root ผ่าน ssh ... bash -s (สั่งจาก ship-rehearsal.sh)
# ทำงานในโฟลเดอร์พักเท่านั้น (STAGE_DIR ต้องลงท้ายด้วย -stage) ห้ามแตะ LIVE_DIR (/var/lib/ipo-thai) และบริการ ipo-thai ที่ผู้เล่นใช้อยู่
# ห้ามหยุดโปรแกรมด้วยชื่อ (pkill killall) เพราะบริการจริงใช้คำสั่งชื่อเดียวกัน หยุดได้เฉพาะกลุ่มกระบวนการที่ไฟล์นี้เริ่มเอง
# ACT=pre   ตรวจที่ว่างบนดิสก์ ล้างโฟลเดอร์พักที่ค้างจากรอบก่อน แล้วสร้างใหม่
# ACT=check ตรวจไฟล์ที่ส่งมา: sha256 ต้องตรง WANT_SHA เปิดด้วย Node ของเครื่อง ตรวจความสมบูรณ์ นับแถวต้องเท่า WANT_ROWS แล้วเปิดโปรแกรมเซิร์ฟเวอร์ตัวจริงบนพอร์ตพัก (รับเฉพาะในเครื่อง) ดูว่าหน้าสถานะตอบ แล้วปิด
# ACT=clean ลบโฟลเดอร์พักทิ้งทั้งหมด
# พิมพ์แต่ตัวเลขกับคำว่าผ่านหรือไม่ผ่าน ไม่พิมพ์ข้อมูลในไฟล์
set -euo pipefail
ACT="${ACT:-}"; STAGE_DIR="${STAGE_DIR:-/var/lib/ipo-thai-stage}"; LIVE_DIR="${LIVE_DIR:-/var/lib/ipo-thai}"
NODE_BIN="${NODE_BIN:-/opt/node22/bin/node}"; REPO_DIR="${REPO_DIR:-/opt/ipo-thai/repo}"; RUN_USER="${RUN_USER-ipo}"; STAGE_PORT="${STAGE_PORT:-8797}"; NEED_MB="${NEED_MB:-3000}"
WANT_SHA="${WANT_SHA:-}"; WANT_ROWS="${WANT_ROWS:-}"
no() { echo "ไม่ผ่าน: $1"; exit 1; }
case "$STAGE_DIR" in /*-stage) ;; *) no "โฟลเดอร์พักต้องเป็นทางเต็มและลงท้ายด้วย -stage";; esac
[ "${STAGE_DIR%/}" != "${LIVE_DIR%/}" ] || no "โฟลเดอร์พักซ้ำกับโฟลเดอร์ของบริการจริง"
case "${STAGE_DIR%/}/" in "${LIVE_DIR%/}/"*) no "โฟลเดอร์พักอยู่ในโฟลเดอร์ของบริการจริง";; esac
case "$STAGE_PORT" in ''|*[!0-9]*) no "พอร์ตพักผิดรูป";; esac
[ "$STAGE_PORT" != "8787" ] || no "พอร์ตพักซ้ำกับพอร์ตของบริการจริง"
SW=0; if [ -n "$RUN_USER" ] && [ "$(id -u)" = "0" ]; then SW=1; fi
as_user() { if [ "$SW" = "1" ]; then runuser -u "$RUN_USER" -- "$@"; else "$@"; fi; }
F="$STAGE_DIR/game.db"

if [ "$ACT" = "pre" ]; then
  free_mb="$(df -Pm "$(dirname "$STAGE_DIR")" | awk 'NR==2{print $4}')"
  echo "ที่ว่างบนดิสก์ ${free_mb} เมกะไบต์ (ต้องมีอย่างน้อย ${NEED_MB})"
  [ "$free_mb" -ge "$NEED_MB" ] || no "ที่ว่างบนดิสก์ไม่พอ"
  if command -v free >/dev/null 2>&1; then free -m | awk '/^Mem:/{print "หน่วยความจำทั้งหมด "$2" เมกะไบต์ ใช้ได้ "$7" เมกะไบต์"}'; fi
  if command -v systemctl >/dev/null 2>&1; then echo "บริการจริง ipo-thai: $(systemctl is-active ipo-thai 2>/dev/null || true)"; fi
  rm -rf "$STAGE_DIR"; mkdir -p "$STAGE_DIR"; chmod 700 "$STAGE_DIR"
  if [ "$SW" = "1" ]; then chown "$RUN_USER": "$STAGE_DIR"; fi
  echo "ผ่าน: โฟลเดอร์พักพร้อม"
elif [ "$ACT" = "check" ]; then
  [ -f "$F" ] || no "ไม่พบไฟล์ที่ส่งมา"
  [ -n "$WANT_SHA" ] && [ -n "$WANT_ROWS" ] || no "ไม่ได้บอกลายนิ้วมือหรือจำนวนแถวที่ต้องได้"
  if [ "$SW" = "1" ]; then chown "$RUN_USER": "$F"; fi
  echo "ขนาดไฟล์ที่ได้รับ $(du -m "$F" | cut -f1) เมกะไบต์"
  sha="$(nice -n 19 sha256sum "$F" | cut -d' ' -f1)"
  [ "$sha" = "$WANT_SHA" ] || no "ลายนิ้วมือไฟล์ไม่ตรงกับต้นทาง"
  echo "ผ่าน: ลายนิ้วมือไฟล์ตรงกับต้นทาง"
  out="$(as_user nice -n 19 "$NODE_BIN" --no-warnings -e '
const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1]);
const ic = d.prepare("PRAGMA integrity_check").get(), n = d.prepare("SELECT count(*) AS n FROM kv").get().n;
d.exec("PRAGMA wal_checkpoint(TRUNCATE)"); d.close(); console.log(String(ic && Object.values(ic)[0]) + " " + n);' "$F" 2>/dev/null)" || no "Node ของเครื่องนี้เปิดไฟล์ไม่ได้"
  [ "${out%% *}" = "ok" ] || no "ไฟล์ฐานข้อมูลไม่สมบูรณ์"
  [ "${out##* }" = "$WANT_ROWS" ] || no "จำนวนแถวไม่ตรงกับต้นทาง (ได้ ${out##* } ต้องได้ $WANT_ROWS)"
  echo "ผ่าน: ไฟล์สมบูรณ์ จำนวนแถว ${out##* } ตรงกับต้นทาง"
  if curl -fsS --max-time 2 "http://127.0.0.1:$STAGE_PORT/status" >/dev/null 2>&1; then no "พอร์ตพักถูกใช้อยู่ ไม่เริ่มเซิร์ฟเวอร์พัก"; fi
  SP=""
  # หยุดเฉพาะกลุ่มกระบวนการที่เริ่มเองข้างล่าง ถ้ายังมีตัวที่ฟังพอร์ตพักเหลืออยู่ (พอร์ตนี้ตรวจแล้วว่าว่างก่อนเริ่ม จึงเป็นของเราแน่) หยุดตัวนั้นด้วยเลขกระบวนการ
  port_pid() { if command -v ss >/dev/null 2>&1; then ss -H -ltnp "sport = :$STAGE_PORT" 2>/dev/null | grep -o "pid=[0-9]*" | head -n 1 | cut -d= -f2; fi; }
  stop_stage() { if [ -n "$SP" ]; then kill -TERM -- "-$SP" 2>/dev/null || true; for _ in 1 2 3 4 5 6 7 8 9 10 11 12; do kill -0 -- "-$SP" 2>/dev/null || break; sleep 0.5; done; kill -KILL -- "-$SP" 2>/dev/null || true
    pp="$(port_pid || true)"; if [ -n "$pp" ]; then kill -TERM "$pp" 2>/dev/null || true; sleep 2; kill -KILL "$pp" 2>/dev/null || true; fi; SP=""; fi; }
  trap stop_stage EXIT
  T0="$(date +%s)"
  if [ "$SW" = "1" ]; then ( cd "$REPO_DIR" && exec setsid runuser -u "$RUN_USER" -- env TH_HOST=127.0.0.1 TH_PORT="$STAGE_PORT" TH_DATA_DIR="$STAGE_DIR" NODE_ENV=production "$NODE_BIN" --no-warnings server/src/server.js ) >/dev/null 2>&1 &
  else ( cd "$REPO_DIR" && exec setsid env TH_HOST=127.0.0.1 TH_PORT="$STAGE_PORT" TH_DATA_DIR="$STAGE_DIR" NODE_ENV=production "$NODE_BIN" --no-warnings server/src/server.js ) >/dev/null 2>&1 & fi
  SP=$!; st=""
  for _ in $(seq 1 40); do st="$(curl -fsS --max-time 2 "http://127.0.0.1:$STAGE_PORT/status" 2>/dev/null || true)"; case "$st" in *'"ok":true'*) break;; esac; st=""; kill -0 "$SP" 2>/dev/null || break; sleep 1; done
  case "$st" in *'"ok":true'*'"disk":true'*) ;; *) no "โปรแกรมเซิร์ฟเวอร์เปิดไฟล์ที่ส่งมาไม่ได้";; esac
  echo "ผ่าน: โปรแกรมเซิร์ฟเวอร์เปิดไฟล์ที่ส่งมาได้ใน $(( $(date +%s) - T0 )) วินาที ใช้หน่วยความจำ $(printf '%s' "$st" | grep -o '"rssMb":[0-9]*' | cut -d: -f2) เมกะไบต์"
  stop_stage; trap - EXIT
  if curl -fsS --max-time 2 "http://127.0.0.1:$STAGE_PORT/status" >/dev/null 2>&1; then no "เซิร์ฟเวอร์พักยังไม่หยุด"; fi
  echo "ผ่าน: หยุดเซิร์ฟเวอร์พักแล้ว"
elif [ "$ACT" = "clean" ]; then
  rm -rf "$STAGE_DIR"
  [ ! -e "$STAGE_DIR" ] || no "ลบโฟลเดอร์พักไม่ได้"
  echo "ผ่าน: ลบโฟลเดอร์พักแล้ว"
else
  no "ไม่ได้บอกว่าจะให้ทำอะไร (ACT=pre check หรือ clean)"
fi
