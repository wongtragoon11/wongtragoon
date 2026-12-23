#!/usr/bin/env bash
# ซ้อมย้ายข้อมูล (รอบ 267 ขั้นที่ 3 ส่วนที่ 1) รันใน GitHub Actions เท่านั้น สั่งผ่าน .github/workflows/migrate-rehearsal.yml
# ไม่อ่าน Firebase (ไม่กินโควตา) ไม่แตะเครื่องเซิร์ฟเวอร์ไทย ไม่เก็บอะไรไว้: เอาไฟล์สำรองรายวันล่าสุดที่ tools/backup.sh ทำและเข้ารหัสไว้
# มาถอดรหัสในเครื่องของ GitHub ย้ายเข้าไฟล์ฐานข้อมูลใหม่ด้วย server/src/migrate.js พิมพ์สรุปที่มีแต่ชื่อช่องกับตัวเลข แล้วลบทุกอย่างทิ้ง
# ต้องมี BACKUP_PASSWORD (รหัสผ่านเปิดไฟล์สำรอง) และ GH_TOKEN (สิทธิ์อ่าน Actions ของคลังนี้) ไม่มีความลับในไฟล์นี้
# ห้ามเพิ่มคำสั่งที่พิมพ์ชื่อไฟล์หรือเนื้อไฟล์ของข้อมูล (ชื่อไฟล์ลูกคือรหัสบัญชี) บันทึกของคลังสาธารณะเปิดอ่านได้ทุกคน
set -euo pipefail
REPO="${GITHUB_REPOSITORY:-wongtragoon11/wongtragoon}"
if [ -z "${BACKUP_PASSWORD:-}" ]; then echo "::error::ยังไม่ได้ตั้ง BACKUP_PASSWORD ใน GitHub Secrets"; exit 1; fi
echo "::add-mask::${BACKUP_PASSWORD}"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/art" "$WORK/x"
if [ -n "${REHEARSE_ENC:-}" ]; then
  ENC="$REHEARSE_ENC"   # ใช้ทดสอบตัวสคริปต์ในเครื่องพัฒนาด้วยไฟล์สำรองจำลองเท่านั้น
else
  RUN="$(gh run list -R "$REPO" --workflow backup.yml --status success --limit 1 --json databaseId -q '.[0].databaseId // empty')"
  case "$RUN" in ''|*[!0-9]*) echo "::error::ไม่พบรอบสำรองข้อมูลที่สำเร็จ"; exit 1;; esac
  echo "ใช้ไฟล์สำรองของรอบ $RUN (เริ่ม $(gh run view "$RUN" -R "$REPO" --json createdAt -q .createdAt) เวลาสากล)"
  gh run download "$RUN" -R "$REPO" --dir "$WORK/art" >/dev/null 2>&1 || { echo "::error::ดาวน์โหลดไฟล์สำรองไม่ได้ (อาจหมดอายุ 30 วัน)"; exit 1; }
  ENC="$(find "$WORK/art" -type f -name '*.enc' | head -n 1)"
fi
if [ -z "$ENC" ] || [ ! -f "$ENC" ]; then echo "::error::ไม่พบไฟล์สำรองที่เข้ารหัส"; exit 1; fi
echo "ขนาดไฟล์สำรองที่เข้ารหัส $(du -m "$ENC" | cut -f1) เมกะไบต์"
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$ENC" 2>/dev/null | tar -xzf - -C "$WORK/x" 2>/dev/null || { echo "::error::ถอดรหัสหรือแตกไฟล์สำรองไม่ได้"; exit 1; }
DIR="$(find "$WORK/x" -mindepth 1 -maxdepth 1 -type d -name 'backup-*' | head -n 1)"
if [ -z "$DIR" ]; then echo "::error::ไฟล์สำรองไม่มีโฟลเดอร์ข้อมูล"; exit 1; fi
echo "ขนาดข้อมูลหลังแตกไฟล์ $(du -sm "$DIR" | cut -f1) เมกะไบต์"
T0="$(date +%s)"; rc=0
node --no-warnings --max-old-space-size=6000 server/src/migrate.js "$DIR" "$WORK/game.db" --summary="${GITHUB_STEP_SUMMARY:-/dev/null}" 2>/dev/null || rc=$?
echo "ใช้เวลาย้าย $(( $(date +%s) - T0 )) วินาที รหัสออก $rc"
if [ "$rc" -ne 0 ]; then echo "::error::ซ้อมย้ายไม่ผ่าน ดูรหัสข้อผิดพลาดในสรุปข้างบน"; exit 1; fi
# เปิดไฟล์ที่ย้ายแล้วด้วยโปรแกรมเซิร์ฟเวอร์ตัวจริง ดูว่าเริ่มได้และหน้าสถานะตอบ (ไม่เปิดรับจากภายนอก)
mkdir -p "$WORK/data"; mv "$WORK/game.db" "$WORK/data/game.db"
TH_HOST=127.0.0.1 TH_PORT=8799 TH_DATA_DIR="$WORK/data" node --no-warnings server/src/server.js >/dev/null 2>&1 &
SP=$!; up=0
for i in $(seq 1 30); do if curl -fsS --max-time 2 http://127.0.0.1:8799/status 2>/dev/null | grep -q '"ok":true'; then up=1; break; fi; sleep 1; done
kill "$SP" 2>/dev/null || true; wait "$SP" 2>/dev/null || true
if [ "$up" -ne 1 ]; then echo "::error::โปรแกรมเซิร์ฟเวอร์เปิดไฟล์ที่ย้ายแล้วไม่ได้"; exit 1; fi
echo "ผ่าน: โปรแกรมเซิร์ฟเวอร์เปิดไฟล์ที่ย้ายแล้วได้ และหน้าสถานะตอบ"
if [ "${SHIP:-0}" = "1" ]; then
  # ส่วนที่ 2ก: ซ้อมส่งไฟล์เดียวกันนี้ขึ้นโฟลเดอร์พักบนเครื่องเซิร์ฟเวอร์ไทย ตรวจ แล้วลบทิ้ง
  bash server/deploy/ship-rehearsal.sh "$WORK/data/game.db"
  echo "ซ้อมย้ายและซ้อมส่งผ่าน ข้อมูลในเครื่องนี้ถูกลบเมื่อสคริปต์จบ"
else
  echo "ซ้อมย้ายผ่าน ข้อมูลในเครื่องนี้ถูกลบเมื่อสคริปต์จบ ไม่มีอะไรถูกส่งไปที่ใด"
fi
