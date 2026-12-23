#!/usr/bin/env bash
# ตัวย้ายข้อมูลวันย้ายจริง (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง) รันใน GitHub Actions เท่านั้น สั่งผ่าน .github/workflows/migrate-live.yml
# MODE=rehearse (ค่าเริ่มต้น) ซ้อมทั้งลำดับด้วยข้อมูลล่าสุดจาก Firebase: ดึง ย้าย รวมเซฟช่วงทดลอง ส่งขึ้นโฟลเดอร์พัก ตรวจ แล้วลบ ไม่หยุดบริการ ไม่สลับไฟล์ ไม่แตะกฎบน Firebase (อ่านจำนวนกฎอย่างเดียว)
# MODE=prep     เตรียมก่อนลงเกมรุ่นใหม่ (เกมบนเว็บยังเป็นรุ่นเดิมบน Firebase ผู้เล่นไม่กระทบ): หยุดบริการเซิร์ฟเวอร์ไทยช่วงทดลอง ลองเปิดและหยุดบริการบนเครื่องจริง อ่านฐานข้อมูลช่วงทดลองตอนบริการหยุด
#               แล้วส่งประกาศจากผู้พัฒนาถึงผู้เล่นที่ออนไลน์เป็นระยะ (ข้อความในตัวแปร ANNOUNCE ANNOUNCE2 ANNOUNCE3 เว้นช่วง ANN_GAP1 และ ANN_GAP2 วินาที) จบแล้วบริการหยุดรออยู่ ต้องทำก่อนส่งเกมรุ่นใหม่เข้า main เพื่อไม่ให้เกมรุ่นใหม่เครื่องไหนเข้าไปเจอฐานข้อมูลช่วงทดลอง
# MODE=live     ย้ายจริง ทำได้เมื่อผู้บงการสั่งในแชตเท่านั้น และต้องรันจากสาขา main ที่มีเกมรุ่นทุกเครื่องใช้เซิร์ฟเวอร์ไทยอยู่ในคอมมิตเดียวกัน ลำดับ:
#   1 หยุดบริการเซิร์ฟเวอร์ไทย (หยุดอยู่แล้วก็ผ่าน เกมรุ่นใหม่ทุกเครื่องรอที่หน้าเข้าสู่ระบบและลองใหม่เอง)  2 รอให้หน้าเว็บเกมเป็นรุ่นเดียวกับคอมมิตนี้  3 รอให้เครื่องรุ่นเก่าเลิกต่อ Firebase (นับช่อง presence)
#   4 ดึงข้อมูลล่าสุดจาก Firebase (เก็บสำเนาเข้ารหัสไว้ด้วย)  5 ย้ายเข้าไฟล์ฐานข้อมูลใหม่  6 รวมเซฟช่วงทดลองที่ใหม่กว่า  7 ส่งขึ้นโฟลเดอร์พักและตรวจ  8 สลับไฟล์และเปิดบริการ (ทุกเครื่องเข้าเกมเอง)
#   9 ปิดการเขียนที่ Firebase (ผู้บงการอนุญาต 23 ธ.ค. 2569 10:20 และ 21:06 เฉพาะหลังย้ายข้อมูลเสร็จ จึงอยู่หลังขั้น 8 เสมอ ห้ามย้ายขึ้นก่อน)  10 สำรองฐานข้อมูลใหม่ออกนอกเครื่อง
# ตัวกันรันซ้ำ: ทุกโหมดหยุดทันทีถ้ากฎเขียนบน Firebase ปิดหมดแล้ว (แปลว่าย้ายไปแล้ว) เพราะการย้ายซ้ำจะเอาข้อมูลเก่าของ Firebase ไปทับข้อมูลใหม่ของเซิร์ฟเวอร์ไทย และโหมดเตรียมจะไปหยุดบริการที่ผู้เล่นใช้อยู่
# ผิดพลาดก่อนขั้น 8 สำเร็จ: บริการเซิร์ฟเวอร์ไทยยังหยุดอยู่ ผู้เล่นรออยู่ที่หน้าเข้าสู่ระบบ ข้อมูลบน Firebase ครบและยังเขียนได้ แก้แล้วสั่งโหมด live ซ้ำได้ (ทุกขั้นเริ่มใหม่จากต้น) หรือลงเกมรุ่นก่อนกลับ (ห้ามเปิดบริการด้วยฐานข้อมูลช่วงทดลอง)
# ห้ามให้การส่งเข้า main ครั้งเดียวกันไปปลุกงานอื่นในกลุ่มคิว deploy-thai (กลุ่มนี้รอได้ทีละงาน งานที่มาทีหลังจะยกเลิกงานที่รออยู่): ก่อนส่งต้องปิดงานอื่นของกลุ่มไว้ก่อน
# ต้องมี FIREBASE_DB_SECRET BACKUP_PASSWORD TH_SSH_HOST SSHPASS  ห้ามพิมพ์ชื่อไฟล์ลูก รหัสบัญชี หรือค่าใดๆ บันทึกของคลังสาธารณะเปิดอ่านได้ทุกคน
set -euo pipefail
MODE="${MODE:-rehearse}"; case "$MODE" in rehearse|prep|live) ;; *) echo "::error::MODE ต้องเป็น rehearse prep หรือ live"; exit 1;; esac
: "${FIREBASE_DB_SECRET:?}" "${BACKUP_PASSWORD:?}" "${TH_SSH_HOST:?}" "${SSHPASS:?}"
echo "::add-mask::${FIREBASE_DB_SECRET}"; echo "::add-mask::${BACKUP_PASSWORD}"; echo "::add-mask::${SSHPASS}"
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"; OUT="${OUT:-out}"; mkdir -p "$OUT"
DB_URL="${DB_URL:-https://wongtragoon-6123-default-rtdb.firebaseio.com}"; PUB="${TH_PUBLIC_URL:-}"; SITE="${SITE_URL:-https://wongtragoon11.github.io/wongtragoon/}"
WAIT_SITE="${WAIT_SITE:-900}"; WAIT_OLD="${WAIT_OLD:-360}"
WORK="$(mktemp -d)"; T00="$(date +%s)"; STOPPED=0; SWAPPED=0; ALREADY=0
SSH=(sshpass -e ssh -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o ServerAliveInterval=15 -o LogLevel=ERROR "root@$TH_SSH_HOST")
stage() { "${SSH[@]}" "ACT='$1' WANT_SHA='${2:-}' WANT_ROWS='${3:-}' bash -s" < "$HERE/stage-check.sh"; }
swap() { "${SSH[@]}" "ACT='$1' WANT_SHA='${2:-}' WANT_ROWS='${3:-}' bash -s" < "$HERE/swap-live.sh"; }
snap() { "${SSH[@]}" "ACT='$1' bash -s" < "$HERE/snap-live.sh"; }
say() { echo "[$(( $(date +%s) - T00 )) วินาที] $*"; if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "- $*" >> "$GITHUB_STEP_SUMMARY"; fi; }
finish() { rc=$?; rm -rf "$WORK"
  if [ "$rc" -ne 0 ] && [ "$ALREADY" = 0 ]; then
    if [ "$MODE" = "live" ] && [ "$SWAPPED" = 0 ] && [ "$STOPPED" = 1 ]; then echo "::error::ย้ายไม่สำเร็จก่อนสลับไฟล์ บริการเซิร์ฟเวอร์ไทยยังหยุดอยู่ ผู้เล่นรออยู่ที่หน้าเข้าสู่ระบบ ข้อมูลบน Firebase ครบและยังเขียนได้ ต้องแก้แล้วสั่งย้ายใหม่ หรือลงเกมรุ่นก่อนกลับ";
    elif [ "$MODE" = "live" ] && [ "$SWAPPED" = 1 ]; then echo "::error::สลับไฟล์และเปิดบริการแล้ว ผู้เล่นเข้าเกมได้ แต่ขั้นหลังจากนั้นไม่สำเร็จ ดูบรรทัดสุดท้ายข้างบน (ปิดการเขียนที่ Firebase หรือสำรองออกนอกเครื่อง)";
    elif [ "$MODE" = "prep" ]; then echo "::error::เตรียมไม่ผ่าน เกมบนเว็บยังเป็นรุ่นเดิมบน Firebase ผู้เล่นไม่กระทบ บริการเซิร์ฟเวอร์ไทยช่วงทดลองอาจหยุดอยู่ ห้ามส่งเกมรุ่นใหม่เข้า main จนกว่าจะแก้"; fi
    if [ "$MODE" != "live" ]; then stage clean >/dev/null 2>&1 || true; snap clean >/dev/null 2>&1 || true; fi
  fi; exit "$rc"; }
trap finish EXIT
# นับลูกชั้นแรกของช่องบน Firebase อ่านไม่ได้คืน -1 (ห้ามทำให้ทั้งไฟล์หยุดเพราะอ่านพลาดครั้งเดียว)
fbcount() { { curl -sS -f --max-time 30 "$DB_URL/$1.json?auth=${FIREBASE_DB_SECRET}&shallow=true" 2>/dev/null || true; } | python3 -c 'import json,sys
try:
    d=json.load(sys.stdin); print(len(d) if isinstance(d,dict) else 0)
except Exception: print(-1)'; }
build_of() { grep -o 'name="ipo-build" content="[0-9]*"' | head -n 1 | grep -o '[0-9]\{6,\}' || true; }
# ดึงฐานข้อมูลช่วงทดลองจากเครื่องเซิร์ฟเวอร์มาไว้ที่ $1 (ถ่ายสำเนาแบบอ่านอย่างเดียว ไม่แก้ไฟล์จริง) คืน 0 เมื่อได้ไฟล์ที่ลายนิ้วมือตรง คืน 1 เมื่อเครื่องเซิร์ฟเวอร์ไม่มีไฟล์หรืออ่านไม่ได้
trial() { local line rsha; line="$(snap snap 2>/dev/null || true)"; rsha="${line%% *}"
  case "$rsha" in ????????????????????????????????????????????????????????????????) ;; *) return 1;; esac
  "${SSH[@]}" "nice -n 19 gzip -1 -c /var/backups/ipo-thai/offsite-tmp.db" | gunzip -c > "$1" || true; snap clean >/dev/null 2>&1 || true
  if [ "$(sha256sum "$1" | cut -d' ' -f1)" != "$rsha" ]; then echo "::error::ไฟล์ช่วงทดลองที่ดึงมาไม่ตรงกับบนเครื่องเซิร์ฟเวอร์"; exit 1; fi
  return 0; }
say "โหมด $MODE เริ่ม $(TZ=Asia/Bangkok date '+%Y-%m-%d %H:%M:%S') เวลาไทย"
rc=0; node --no-warnings "$HERE/fb-writes.js" isopen || rc=$?
if [ "$rc" = 3 ]; then ALREADY=1; echo "::error::การเขียนที่ Firebase ปิดอยู่แล้ว แปลว่าย้ายข้อมูลไปแล้ว ไม่ทำซ้ำ ไม่มีอะไรถูกแตะ (ถ้าต้องย้ายใหม่จริง ต้องเปิดการเขียนคืนก่อน)"; exit 1; fi
if [ "$rc" != 0 ]; then echo "::error::อ่านกฎบน Firebase ไม่ได้ ไม่ทำต่อ ไม่มีอะไรถูกแตะ"; exit 1; fi
if [ "$MODE" = "prep" ]; then
  stage pre
  swap stop; STOPPED=1; say "หยุดบริการเซิร์ฟเวอร์ไทยช่วงทดลองแล้ว"
  swap selftest; say "ลองเปิดและหยุดบริการบนเครื่องจริงผ่าน"
  if trial "$WORK/trial.db"; then
    N="$(node --no-warnings -e 'const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1], { readOnly: true }); console.log(d.prepare("SELECT count(*) AS n FROM kv").get().n); d.close();' "$WORK/trial.db")"
    say "อ่านฐานข้อมูลช่วงทดลองตอนบริการหยุดได้ $N แถว"
  else echo "::error::อ่านฐานข้อมูลช่วงทดลองบนเครื่องเซิร์ฟเวอร์ไม่ได้ตอนบริการหยุด"; exit 1; fi
  stage clean
  # ประกาศถึงผู้เล่นเป็นระยะให้มีเวลาเตรียมตัว (ผู้บงการสั่ง 24 ธ.ค. 2569 00:18 และ 00:35) สูงสุด 3 ครั้ง เว้นช่วงตาม ANN_GAP1 และ ANN_GAP2 (วินาที) ส่งหลังขั้นเตรียมบนเครื่องผ่านครบแล้วเท่านั้น
  an() { node --no-warnings "$HERE/fb-announce.js" "$1"; say "ส่งประกาศถึงผู้เล่นที่ออนไลน์ครั้งที่ $2 แล้ว"; }
  if [ -n "${ANNOUNCE:-}" ]; then an "$ANNOUNCE" 1; fi
  if [ -n "${ANNOUNCE2:-}" ]; then sleep "${ANN_GAP1:-300}"; an "$ANNOUNCE2" 2; fi
  if [ -n "${ANNOUNCE3:-}" ]; then sleep "${ANN_GAP2:-120}"; an "$ANNOUNCE3" 3; fi
  say "เตรียมเสร็จ บริการเซิร์ฟเวอร์ไทยหยุดรออยู่ พร้อมย้ายจริง"
  exit 0
fi
if [ "$MODE" = "live" ]; then
  [ "${GITHUB_REF_NAME:-}" = "main" ] || { echo "::error::ย้ายจริงต้องรันจากสาขา main เท่านั้น"; exit 1; }
  grep -q "const TH267_URL='https://[^']*';/\*ipo-th267\*/" "$ROOT/index.html" || { echo "::error::ไฟล์เกมในคอมมิตนี้ไม่ได้ตั้งที่อยู่เซิร์ฟเวอร์ไทย ไม่ย้าย"; exit 1; }
  WANT_B="$(build_of < "$ROOT/index.html")"; [ -n "$WANT_B" ] || { echo "::error::อ่านเลขรุ่นของไฟล์เกมไม่ได้"; exit 1; }
  stage pre
  swap stop; STOPPED=1; say "ขั้น 1 หยุดบริการเซิร์ฟเวอร์ไทยแล้ว"
  t=0; while :; do GOT_B="$(curl -fsS --max-time 30 -H 'Cache-Control: no-cache' "${SITE}index.html?mig=$(date +%s)" 2>/dev/null | build_of || true)"; [ "$GOT_B" = "$WANT_B" ] && break
    t=$((t+10)); [ "$t" -lt "$WAIT_SITE" ] || { echo "::error::หน้าเว็บเกมยังไม่เป็นรุ่นใหม่ภายใน $WAIT_SITE วินาที"; exit 1; }; sleep 10; done
  say "ขั้น 2 หน้าเว็บเกมเป็นรุ่นของคอมมิตนี้แล้ว"
  t=0; last=-2; while :; do n="$(fbcount presence)"; if [ "$n" != "$last" ]; then echo "ช่องตำแหน่งสดบน Firebase เหลือ $n ช่อง"; last="$n"; fi; [ "$n" = "0" ] && break
    t=$((t+15)); [ "$t" -lt "$WAIT_OLD" ] || break; sleep 15; done
  say "ขั้น 3 รอเครื่องรุ่นเก่า $t วินาที ช่องตำแหน่งสดบน Firebase เหลือ $last ช่อง"
else
  stage pre
fi
T0="$(date +%s)"
KEEP_DIR="$WORK/src" OUT="$OUT" GITHUB_OUTPUT=/dev/null bash "$ROOT/tools/backup.sh"
[ -d "$WORK/src" ] || { echo "::error::ดึงข้อมูลจาก Firebase ไม่ได้โฟลเดอร์ข้อมูล"; exit 1; }
say "ขั้น 4 ดึงข้อมูลล่าสุดจาก Firebase เสร็จใน $(( $(date +%s) - T0 )) วินาที ขนาด $(du -sm "$WORK/src" | cut -f1) เมกะไบต์"
T0="$(date +%s)"; mkdir -p "$WORK/data"; rc=0
node --no-warnings --max-old-space-size=6000 "$ROOT/server/src/migrate.js" "$WORK/src" "$WORK/data/game.db" --summary="${GITHUB_STEP_SUMMARY:-/dev/null}" 2>/dev/null || rc=$?
[ "$rc" -eq 0 ] || { echo "::error::ย้ายเข้าไฟล์ฐานข้อมูลใหม่ไม่ผ่าน รหัสออก $rc"; exit 1; }
rm -rf "$WORK/src"; say "ขั้น 5 ย้ายเข้าไฟล์ฐานข้อมูลใหม่เสร็จใน $(( $(date +%s) - T0 )) วินาที"
if trial "$WORK/trial.db"; then node --no-warnings "$ROOT/server/src/merge-trial.js" "$WORK/trial.db" "$WORK/data/game.db"; rm -f "$WORK/trial.db" "$WORK/trial.db-wal" "$WORK/trial.db-shm"
elif [ "$MODE" = "live" ]; then echo "::error::อ่านฐานข้อมูลช่วงทดลองบนเครื่องเซิร์ฟเวอร์ไม่ได้ ไม่ย้ายต่อ (เซฟของผู้เล่นที่ลองเซิร์ฟเวอร์ไทยอาจหาย)"; exit 1
else echo "ไม่มีฐานข้อมูลช่วงทดลองให้รวม"; fi
node --no-warnings "$ROOT/server/src/drop-notices.js" "$WORK/data/game.db"
say "ขั้น 6 รวมเซฟช่วงทดลองแล้ว"
DB="$WORK/data/game.db"
ROWS="$(node --no-warnings -e 'const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1]); d.exec("PRAGMA wal_checkpoint(TRUNCATE)"); const ic = d.prepare("PRAGMA integrity_check").get(); if (String(ic && Object.values(ic)[0]) !== "ok") process.exit(3); console.log(d.prepare("SELECT count(*) AS n FROM kv").get().n); d.close();' "$DB")"
rm -f "$DB-shm"; if [ -s "$DB-wal" ]; then echo "::error::ไฟล์ฐานข้อมูลยังมีส่วนที่ค้างนอกไฟล์หลัก ไม่ส่ง"; exit 1; fi
SHA="$(sha256sum "$DB" | cut -d' ' -f1)"; T0="$(date +%s)"
gzip -1 -c "$DB" | "${SSH[@]}" "umask 077; nice -n 19 gunzip -c > /var/lib/ipo-thai-stage/game.db"
stage check "$SHA" "$ROWS"
say "ขั้น 7 ส่งไฟล์ $(du -m "$DB" | cut -f1) เมกะไบต์ $ROWS แถว ขึ้นโฟลเดอร์พักและตรวจผ่านใน $(( $(date +%s) - T0 )) วินาที"
if [ "$MODE" = "rehearse" ]; then
  stage clean
  say "ซ้อมผ่านทั้งลำดับ ใช้เวลารวม $(( $(date +%s) - T00 )) วินาที โฟลเดอร์พักถูกลบแล้ว บริการ ฐานข้อมูล และกฎบน Firebase ไม่ถูกแตะ"
  exit 0
fi
swap swap "$SHA" "$ROWS"; SWAPPED=1
if [ -n "$PUB" ]; then ok=0; for _ in $(seq 1 30); do if curl -fsS --max-time 8 "$PUB/status" 2>/dev/null | grep -q '"ok":true'; then ok=1; break; fi; sleep 2; done; [ "$ok" = 1 ] || { echo "::error::บริการเปิดแล้วแต่ที่อยู่สาธารณะยังไม่ตอบ"; exit 1; }; fi
say "ขั้น 8 สลับไฟล์และเปิดบริการแล้ว ผู้เล่นเข้าเกมได้ รวมเวลาตั้งแต่เริ่ม $(( $(date +%s) - T00 )) วินาที"
node --no-warnings "$HERE/fb-writes.js" close "$WORK/rules-before.json"
openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:BACKUP_PASSWORD -in "$WORK/rules-before.json" -out "$OUT/firebase-rules-before-close.json.enc"
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$OUT/firebase-rules-before-close.json.enc" | cmp -s - "$WORK/rules-before.json" || { echo "::error::เก็บกฎเดิมแบบเข้ารหัสแล้วเปิดกลับมาไม่ตรง"; exit 1; }
say "ขั้น 9 ปิดการเขียนที่ Firebase แล้ว เก็บกฎเดิมไว้ในไฟล์แนบของรอบนี้"
OUT="$OUT" GITHUB_OUTPUT=/dev/null bash "$HERE/backup-offsite.sh"
say "ขั้น 10 สำรองฐานข้อมูลใหม่ออกนอกเครื่องแล้ว ย้ายเสร็จ ใช้เวลารวม $(( $(date +%s) - T00 )) วินาที"
