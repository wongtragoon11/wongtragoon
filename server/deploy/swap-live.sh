#!/usr/bin/env bash
# ตัวหยุดบริการและสลับไฟล์ฐานข้อมูลของเซิร์ฟเวอร์ไทย (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง วันย้ายจริง) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root ผ่าน ssh ... bash -s (สั่งจาก migrate-live.sh โหมด live เท่านั้น)
# ACT=stop   หยุดบริการ ipo-thai แล้วตรวจว่าหยุดจริง (ผู้เล่นรุ่นใหม่รอที่หน้าเข้าสู่ระบบและลองใหม่เอง)
# ACT=swap   บริการต้องหยุดอยู่ ไฟล์ในโฟลเดอร์พักต้องมีลายนิ้วมือ WANT_SHA: ย้ายไฟล์เดิมทั้งชุดไปเก็บที่ BAK_DIR/pre-migrate-วันเวลา (ไม่ลบ) ย้ายไฟล์ใหม่เข้าแทน เปิดบริการ รอหน้าสถานะตอบ (จำนวนแถว WANT_ROWS ตรวจแล้วโดย stage-check.sh ก่อนหน้า)
#            เปิดไม่ขึ้น: หยุดบริการ คืนไฟล์เดิม แล้วจบด้วยไม่ผ่าน โดยบริการยังหยุดอยู่ (ห้ามเปิดบริการด้วยฐานข้อมูลช่วงทดลอง เพราะเกมรุ่นใหม่ทุกเครื่องจะเข้าไปเจอฐานข้อมูลที่ไม่มีข้อมูลผู้เล่น)
# ACT=selftest บริการต้องหยุดอยู่: ลองเปิดบริการพร้อมไฟล์เสริมเพดานการเชื่อม รอหน้าสถานะตอบ แล้วหยุด (ใช้ในโหมดเตรียมก่อนลงเกมรุ่นใหม่ เพื่อรู้ก่อนว่าขั้นเปิดบริการทำงานบนเครื่องจริง)
# ACT=start  เปิดบริการด้วยไฟล์ที่มีอยู่ (ใช้ตอนถอยกลับหลังลงเกมรุ่นก่อนคืนแล้วเท่านั้น)
# ห้ามลบไฟล์ฐานข้อมูลใดๆ ในไฟล์นี้ ย้ายอย่างเดียว พิมพ์แต่ตัวเลขกับคำว่าผ่านหรือไม่ผ่าน
set -euo pipefail
ACT="${ACT:-}"; STAGE_DIR="${STAGE_DIR:-/var/lib/ipo-thai-stage}"; LIVE_DIR="${LIVE_DIR:-/var/lib/ipo-thai}"; BAK_DIR="${BAK_DIR:-/var/backups/ipo-thai}"
RUN_USER="${RUN_USER-ipo}"; SVC="${SVC:-ipo-thai}"; SYSTEMCTL="${SYSTEMCTL:-systemctl}"; PORT="${PORT:-8787}"; UNIT_DIR="${UNIT_DIR:-/etc/systemd/system}"; WANT_SHA="${WANT_SHA:-}"; WANT_ROWS="${WANT_ROWS:-}"
no() { echo "ไม่ผ่าน: $1"; exit 1; }
case "$STAGE_DIR" in /*-stage) ;; *) no "โฟลเดอร์พักต้องเป็นทางเต็มและลงท้ายด้วย -stage";; esac
[ "${STAGE_DIR%/}" != "${LIVE_DIR%/}" ] || no "โฟลเดอร์พักซ้ำกับโฟลเดอร์ของบริการจริง"
active() { [ "$($SYSTEMCTL is-active "$SVC" 2>/dev/null || true)" = "active" ]; }
status() { curl -fsS --max-time 3 "http://127.0.0.1:$PORT/status" 2>/dev/null || true; }
stop_svc() { $SYSTEMCTL stop "$SVC" || true; for _ in $(seq 1 30); do if ! active && [ -z "$(status)" ]; then return 0; fi; sleep 1; done; return 1; }
wait_up() { local st=""; for _ in $(seq 1 60); do st="$(status)"; case "$st" in *'"ok":true'*'"disk":true'*) printf '%s' "$st"; return 0;; esac; sleep 1; done; return 1; }
# เพดานเครื่องต่อที่อยู่อินเทอร์เน็ตเดียว 80 เป็น 300 (รุ่นนี้ไม่มีทางสำรองไป Firebase แล้ว ผู้เล่นที่ออกเน็ตทางเดียวกันเกินเพดานจะรออยู่ที่หน้าเข้าสู่ระบบ) ตั้งผ่านไฟล์เสริมของบริการ ไม่แก้ไฟล์บริการหลัก
dropin() { if [ -d "$UNIT_DIR" ]; then mkdir -p "$UNIT_DIR/$SVC.service.d"; printf '[Service]\nEnvironment=TH_MAX_PER_IP=300\n' > "$UNIT_DIR/$SVC.service.d/limits.conf"; $SYSTEMCTL daemon-reload || true; fi; }
if [ "$ACT" = "stop" ]; then
  stop_svc || no "หยุดบริการไม่ได้"
  echo "ผ่าน: บริการหยุดแล้ว"
elif [ "$ACT" = "swap" ]; then
  [ -n "$WANT_SHA" ] && [ -n "$WANT_ROWS" ] || no "ไม่ได้บอกลายนิ้วมือหรือจำนวนแถวที่ต้องได้"
  if active; then no "บริการยังทำงานอยู่ ต้องหยุดก่อนสลับ"; fi
  [ -z "$(status)" ] || no "ยังมีโปรแกรมตอบที่พอร์ตของบริการ"
  F="$STAGE_DIR/game.db"; [ -f "$F" ] || no "ไม่พบไฟล์ใหม่ในโฟลเดอร์พัก"
  if [ -s "$F-wal" ]; then no "ไฟล์ใหม่ยังมีส่วนที่ค้างนอกไฟล์หลัก"; fi
  [ "$(sha256sum "$F" | cut -d' ' -f1)" = "$WANT_SHA" ] || no "ลายนิ้วมือไฟล์ใหม่ไม่ตรงกับต้นทาง"
  [ "$(df -P "$STAGE_DIR" | awk 'NR==2{print $1}')" = "$(df -P "$LIVE_DIR" | awk 'NR==2{print $1}')" ] || no "โฟลเดอร์พักกับโฟลเดอร์จริงอยู่คนละดิสก์"
  mkdir -p "$BAK_DIR"; OLD="$(mktemp -d "$BAK_DIR/pre-migrate-$(date +%Y%m%d-%H%M%S)-XXXXXX")"; chmod 700 "$OLD"; moved=0   # ชื่อไม่ซ้ำแม้สั่งสองครั้งในวินาทีเดียวกัน ไฟล์ที่เก็บไว้รอบก่อนจึงไม่ถูกทับ
  for x in "" -wal -shm; do if [ -e "$LIVE_DIR/game.db$x" ]; then mv "$LIVE_DIR/game.db$x" "$OLD/game.db$x"; moved=$((moved+1)); fi; done
  echo "เก็บไฟล์เดิม $moved ไฟล์ไว้แล้ว (ไม่ลบ)"
  back() { stop_svc || true; for x in "" -wal -shm; do if [ -e "$LIVE_DIR/game.db$x" ]; then mv "$LIVE_DIR/game.db$x" "$OLD/new-game.db$x"; fi; done
    for x in "" -wal -shm; do if [ -e "$OLD/game.db$x" ]; then mv "$OLD/game.db$x" "$LIVE_DIR/game.db$x"; fi; done; echo "คืนไฟล์เดิมแล้ว บริการยังหยุดอยู่"; }
  mv "$F" "$LIVE_DIR/game.db"; rm -f "$F-wal" "$F-shm"
  if [ -n "$RUN_USER" ] && [ "$(id -u)" = "0" ]; then chown "$RUN_USER": "$LIVE_DIR/game.db"; fi
  chmod 600 "$LIVE_DIR/game.db"
  dropin
  $SYSTEMCTL start "$SVC" || { back; no "เปิดบริการไม่ได้"; }
  st="$(wait_up)" || { back; no "บริการไม่ตอบหลังสลับไฟล์"; }
  up="$(printf '%s' "$st" | grep -o '"up":[0-9]*' | head -n 1 | cut -d: -f2 || true)"   # หลังบริการเปิดด้วยไฟล์ใหม่แล้ว ห้ามมีคำสั่งใดทำให้ไฟล์นี้จบด้วยไม่ผ่าน
  rmdir "$STAGE_DIR" 2>/dev/null || true
  echo "ผ่าน: สลับไฟล์แล้ว บริการเปิดและตอบ (ทำงานมาแล้ว ${up:-0} วินาที) ไฟล์ใหม่มี $WANT_ROWS แถว ตรวจลายนิ้วมือแล้วตรง"
elif [ "$ACT" = "selftest" ]; then
  # ทดสอบบนเครื่องจริงก่อนวันย้าย: บริการต้องหยุดอยู่ ตั้งไฟล์เสริม เปิดบริการด้วยฐานข้อมูลที่มีอยู่ รอหน้าสถานะตอบ แล้วหยุดอีกครั้ง ไม่แตะไฟล์ฐานข้อมูล จบแล้วบริการหยุดอยู่เสมอ
  if active; then no "บริการยังทำงานอยู่ ต้องหยุดก่อนทดสอบ"; fi
  [ -d "$LIVE_DIR" ] || no "ไม่พบโฟลเดอร์ของบริการ"; mkdir -p "$BAK_DIR"; T="$(mktemp -d "$BAK_DIR/selftest-XXXXXX")" || no "สร้างโฟลเดอร์เก็บไฟล์เดิมไม่ได้"; rmdir "$T"
  dropin
  $SYSTEMCTL start "$SVC" || { stop_svc || true; no "เปิดบริการไม่ได้"; }
  if ! wait_up >/dev/null; then stop_svc || true; no "บริการไม่ตอบหลังเปิด"; fi
  lim="$($SYSTEMCTL show "$SVC" -p Environment 2>/dev/null | grep -o 'TH_MAX_PER_IP=[0-9]*' | head -n 1 | cut -d= -f2 || true)"
  stop_svc || no "หยุดบริการหลังทดสอบไม่ได้"
  echo "ผ่าน: เปิดบริการได้ หน้าสถานะตอบ แล้วหยุดได้ เพดานเครื่องต่อที่อยู่เดียว ${lim:-ไม่ทราบ} บริการหยุดอยู่"
elif [ "$ACT" = "start" ]; then
  $SYSTEMCTL start "$SVC" || no "เปิดบริการไม่ได้"; wait_up >/dev/null || no "บริการไม่ตอบ"; echo "ผ่าน: บริการเปิดและตอบ"
else
  no "ไม่ได้บอกว่าจะให้ทำอะไร (ACT=stop selftest swap หรือ start)"
fi
