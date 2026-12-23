#!/usr/bin/env bash
# ซ้อมส่งไฟล์ฐานข้อมูลขึ้นเครื่องเซิร์ฟเวอร์ไทย (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ก) รันใน GitHub Actions ต่อจาก rehearse-migrate.sh เมื่อ SHIP=1
# ส่งไฟล์เข้าโฟลเดอร์พักบนเครื่องเซิร์ฟเวอร์ ตรวจด้วย stage-check.sh (ลายนิ้วมือ ความสมบูรณ์ จำนวนแถว เปิดด้วยโปรแกรมเซิร์ฟเวอร์บนพอร์ตพัก) แล้วลบโฟลเดอร์พักทิ้ง
# ไม่แตะฐานข้อมูลและบริการที่ผู้เล่นใช้อยู่ ตรวจด้วยว่าบริการจริงไม่ถูกเริ่มใหม่ระหว่างซ้อม ต้องมี TH_SSH_HOST และ SSHPASS (ความลับ TH_SSH_PASSWORD)
# ใช้: bash server/deploy/ship-rehearsal.sh ไฟล์ฐานข้อมูล
set -euo pipefail
DB="${1:?}"; HOST="${TH_SSH_HOST:?}"; : "${SSHPASS:?}"; PUB="${TH_PUBLIC_URL:-}"
SSH=(sshpass -e ssh -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o ServerAliveInterval=15 "root@$HOST")
HERE="$(cd "$(dirname "$0")" && pwd)"
remote() { "${SSH[@]}" "ACT='$1' WANT_SHA='${2:-}' WANT_ROWS='${3:-}' bash -s" < "$HERE/stage-check.sh"; }
up_of() { if [ -n "$PUB" ]; then curl -fsS --max-time 15 "$PUB/status" 2>/dev/null | grep -o '"up":[0-9]*' | cut -d: -f2 || true; fi; }
ROWS="$(node --no-warnings -e 'const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1]); d.exec("PRAGMA wal_checkpoint(TRUNCATE)"); console.log(d.prepare("SELECT count(*) AS n FROM kv").get().n); d.close();' "$DB")"
if [ -s "$DB-wal" ]; then echo "::error::ไฟล์ฐานข้อมูลยังมีส่วนที่ค้างนอกไฟล์หลัก ไม่ส่ง"; exit 1; fi
SHA="$(sha256sum "$DB" | cut -d' ' -f1)"
echo "ไฟล์ที่จะส่ง $(du -m "$DB" | cut -f1) เมกะไบต์ จำนวนแถว $ROWS"
UP0="$(up_of)"; echo "บริการจริงก่อนซ้อม ทำงานมาแล้ว ${UP0:-ไม่ทราบ} วินาที"
CLEAN=0; trap 'if [ "$CLEAN" = 0 ]; then remote clean || echo "::error::ลบโฟลเดอร์พักบนเครื่องเซิร์ฟเวอร์ไม่ได้ ต้องลบเอง /var/lib/ipo-thai-stage"; fi' EXIT
remote pre
T0="$(date +%s)"
gzip -1 -c "$DB" | "${SSH[@]}" "umask 077; nice -n 19 gunzip -c > /var/lib/ipo-thai-stage/game.db"
echo "ส่งไฟล์เสร็จใน $(( $(date +%s) - T0 )) วินาที"
remote check "$SHA" "$ROWS"
remote clean; CLEAN=1
UP1="$(up_of)"; echo "บริการจริงหลังซ้อม ทำงานมาแล้ว ${UP1:-ไม่ทราบ} วินาที"
if [ -n "$UP0" ] && [ -n "$UP1" ] && [ "$UP1" -lt "$UP0" ]; then echo "::error::บริการจริงถูกเริ่มใหม่ระหว่างซ้อม"; exit 1; fi
echo "ซ้อมส่งขึ้นเครื่องเซิร์ฟเวอร์ผ่าน โฟลเดอร์พักถูกลบแล้ว ฐานข้อมูลและบริการที่ผู้เล่นใช้ไม่ถูกแตะ"
