#!/usr/bin/env bash
# ถ่ายสำเนาฐานข้อมูลที่บริการจริงใช้อยู่ โดยไม่หยุดบริการ (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ข) รันบนเครื่องเซิร์ฟเวอร์ผ่าน ssh ... bash -s (สั่งจาก backup-offsite.sh)
# เปิดฐานข้อมูลจริงแบบอ่านอย่างเดียวด้วยผู้ใช้ของบริการ (ipo) แล้วสั่ง VACUUM INTO ไปที่ไฟล์สำเนา ไม่เขียนอะไรลงฐานข้อมูลจริง ไม่หยุดและไม่เริ่มบริการ
# ห้ามเปิดฐานข้อมูลจริงด้วย root (ไฟล์ช่วยของ SQLite จะกลายเป็นของ root แล้วบริการเปิดไม่ได้)
# ACT=snap พิมพ์บรรทัดเดียว: sha256 ของสำเนา เว้นวรรค จำนวนแถว   ACT=clean ลบไฟล์สำเนา   SNAP_TABLE=led ใช้กับสมุดบัญชีเงิน money.db (รอบ 278)
set -euo pipefail
ACT="${ACT:-}"; LIVE_DB="${LIVE_DB:-/var/lib/ipo-thai/game.db}"; SNAP_DB="${SNAP_DB:-/var/backups/ipo-thai/offsite-tmp.db}"
NODE_BIN="${NODE_BIN:-/opt/node22/bin/node}"; RUN_USER="${RUN_USER-ipo}"
no() { echo "ไม่ผ่าน: $1" >&2; exit 1; }
case "$SNAP_DB" in /*/offsite-tmp.db) ;; *) no "ชื่อไฟล์สำเนาต้องเป็นทางเต็มและชื่อ offsite-tmp.db";; esac
[ "$(dirname "$SNAP_DB")" != "$(dirname "$LIVE_DB")" ] || no "ไฟล์สำเนาห้ามอยู่ในโฟลเดอร์ของบริการจริง"
SW=0; if [ -n "$RUN_USER" ] && [ "$(id -u)" = "0" ]; then SW=1; fi
as_user() { if [ "$SW" = "1" ]; then runuser -u "$RUN_USER" -- "$@"; else "$@"; fi; }
if [ "$ACT" = "snap" ]; then
  [ -f "$LIVE_DB" ] || no "ไม่พบฐานข้อมูลของบริการจริง"
  rm -f "$SNAP_DB"
  rows="$(as_user nice -n 19 "$NODE_BIN" --no-warnings -e '
const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1], { readOnly: true });
d.exec("VACUUM INTO \x27" + process.argv[2].replace(/\x27/g, "\x27\x27") + "\x27"); d.close();
const s = new DatabaseSync(process.argv[2]); const ic = s.prepare("PRAGMA integrity_check").get(), n = s.prepare("SELECT count(*) AS n FROM " + (process.argv[3] === "led" ? "led" : "kv")).get().n; s.close();
if (String(ic && Object.values(ic)[0]) !== "ok") process.exit(3); console.log(n);' "$LIVE_DB" "$SNAP_DB" "${SNAP_TABLE:-kv}" 2>/dev/null)" || no "ถ่ายสำเนาไม่ได้"
  rm -f "$SNAP_DB-wal" "$SNAP_DB-shm"
  echo "$(sha256sum "$SNAP_DB" | cut -d' ' -f1) $rows"
elif [ "$ACT" = "clean" ]; then
  rm -f "$SNAP_DB" "$SNAP_DB-wal" "$SNAP_DB-shm"; echo "ลบไฟล์สำเนาแล้ว"
else no "ไม่ได้บอกว่าจะให้ทำอะไร (ACT=snap หรือ clean)"; fi
