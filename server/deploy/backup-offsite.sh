#!/usr/bin/env bash
# สำรองฐานข้อมูลของเซิร์ฟเวอร์ไทยออกนอกเครื่อง (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ข) รันใน GitHub Actions ผ่าน .github/workflows/backup-thai.yml
# ถ่ายสำเนาบนเครื่องเซิร์ฟเวอร์ด้วย snap-live.sh (ไม่หยุดบริการ) ดึงมาเครื่องของ GitHub ตรวจลายนิ้วมือ ความสมบูรณ์ จำนวนแถว เข้ารหัสแบบเดียวกับ tools/backup.sh แล้วลองถอดรหัสกลับ
# ไฟล์ที่ได้: out/thai-db-วันเวลา.db.gz.enc เปิดด้วย: openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in ไฟล์ | gunzip > game.db
# ต้องมี BACKUP_PASSWORD และ TH_SSH_HOST กับ SSHPASS (หรือ LOCAL_DB สำหรับทดสอบสคริปต์ในเครื่องพัฒนา) พิมพ์แต่ตัวเลข
set -euo pipefail
if [ -z "${BACKUP_PASSWORD:-}" ]; then echo "::error::ยังไม่ได้ตั้ง BACKUP_PASSWORD ใน GitHub Secrets"; exit 1; fi
echo "::add-mask::${BACKUP_PASSWORD}"
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="${OUT:-out}"; mkdir -p "$OUT"; WORK="$(mktemp -d)"
STAMP="$(TZ=Asia/Bangkok date +%Y-%m-%d_%H%M)"; SNAP="$WORK/game.db"; ENC="$OUT/thai-db-$STAMP.db.gz.enc"
if [ -n "${LOCAL_DB:-}" ]; then
  remote() { ACT="$1" LIVE_DB="$LOCAL_DB" SNAP_DB="$WORK/r/offsite-tmp.db" NODE_BIN="$(command -v node)" RUN_USER="" bash "$HERE/snap-live.sh"; }
  pull() { gzip -1 -c "$WORK/r/offsite-tmp.db"; }
  mkdir -p "$WORK/r"
else
  HOST="${TH_SSH_HOST:?}"; : "${SSHPASS:?}"
  SSH=(sshpass -e ssh -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o ServerAliveInterval=15 -o LogLevel=ERROR "root@$HOST")
  remote() { "${SSH[@]}" "ACT='$1' bash -s" < "$HERE/snap-live.sh"; }
  pull() { "${SSH[@]}" "nice -n 19 gzip -1 -c /var/backups/ipo-thai/offsite-tmp.db"; }
fi
trap 'remote clean >/dev/null 2>&1 || true; rm -rf "$WORK"' EXIT
LINE="$(remote snap)"; RSHA="${LINE%% *}"; RROWS="${LINE##* }"
case "$RSHA" in ????????????????????????????????????????????????????????????????) ;; *) echo "::error::ถ่ายสำเนาบนเครื่องเซิร์ฟเวอร์ไม่ได้"; exit 1;; esac
pull | gunzip -c > "$SNAP"
remote clean >/dev/null
[ "$(sha256sum "$SNAP" | cut -d' ' -f1)" = "$RSHA" ] || { echo "::error::ไฟล์ที่ดึงมาไม่ตรงกับสำเนาบนเครื่องเซิร์ฟเวอร์"; exit 1; }
CHK="$(node --no-warnings -e 'const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1]); const ic = d.prepare("PRAGMA integrity_check").get(), n = d.prepare("SELECT count(*) AS n FROM kv").get().n; d.exec("PRAGMA wal_checkpoint(TRUNCATE)"); d.close(); console.log(String(ic && Object.values(ic)[0]) + " " + n);' "$SNAP" 2>/dev/null)" || { echo "::error::เปิดไฟล์ที่ดึงมาไม่ได้"; exit 1; }
[ "${CHK%% *}" = "ok" ] && [ "${CHK##* }" = "$RROWS" ] || { echo "::error::ไฟล์ที่ดึงมาไม่สมบูรณ์หรือจำนวนแถวไม่ตรง"; exit 1; }
PSHA="$(sha256sum "$SNAP" | cut -d' ' -f1)"
gzip -6 -c "$SNAP" | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:BACKUP_PASSWORD -out "$ENC"
BACK="$(openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$ENC" 2>/dev/null | gunzip -c 2>/dev/null | sha256sum | cut -d' ' -f1)"
[ "$BACK" = "$PSHA" ] || { rm -f "$ENC"; echo "::error::ถอดรหัสไฟล์สำรองกลับมาแล้วไม่ตรง ไม่เก็บไฟล์นี้"; exit 1; }
MSG="สำรองเซิร์ฟเวอร์ไทยสำเร็จ $STAMP จำนวนแถว $RROWS ขนาดฐานข้อมูล $(du -m "$SNAP" | cut -f1) เมกะไบต์ ขนาดไฟล์เข้ารหัส $(du -k "$ENC" | cut -f1) กิโลไบต์ ถอดรหัสกลับแล้วตรง"
echo "$MSG"; if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "$MSG" >> "$GITHUB_STEP_SUMMARY"; fi
if [ -n "${GITHUB_OUTPUT:-}" ]; then echo "name=thai-db-$STAMP" >> "$GITHUB_OUTPUT"; fi
