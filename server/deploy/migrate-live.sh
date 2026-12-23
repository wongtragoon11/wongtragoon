#!/usr/bin/env bash
# ตัวย้ายข้อมูลวันย้ายจริง (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง) รันใน GitHub Actions เท่านั้น สั่งผ่าน .github/workflows/migrate-live.yml
# MODE=rehearse (ค่าเริ่มต้น) ซ้อมทั้งลำดับด้วยข้อมูลล่าสุดจาก Firebase: ดึง ย้าย รวมเซฟช่วงทดลอง ส่งขึ้นโฟลเดอร์พัก ตรวจ แล้วลบ ไม่หยุดบริการ ไม่สลับไฟล์ ไม่แตะกฎบน Firebase (อ่านจำนวนกฎอย่างเดียว)
# MODE=live     ย้ายจริง ทำได้เมื่อผู้บงการสั่งในแชตเท่านั้น และต้องรันจากสาขา main ที่มีเกมรุ่นทุกเครื่องใช้เซิร์ฟเวอร์ไทยอยู่ในคอมมิตเดียวกัน ลำดับ:
#   1 รอให้หน้าเว็บเกมเป็นรุ่นเดียวกับคอมมิตนี้  2 หยุดบริการเซิร์ฟเวอร์ไทย (เกมรุ่นใหม่ทุกเครื่องรอที่หน้าเข้าสู่ระบบและลองใหม่เอง)  3 รอให้เครื่องรุ่นเก่าเลิกต่อ Firebase (นับช่อง presence)
#   4 ดึงข้อมูลล่าสุดจาก Firebase (เก็บสำเนาเข้ารหัสไว้ด้วย)  5 ย้ายเข้าไฟล์ฐานข้อมูลใหม่  6 รวมเซฟช่วงทดลองที่ใหม่กว่า  7 ส่งขึ้นโฟลเดอร์พักและตรวจ  8 สลับไฟล์และเปิดบริการ (ทุกเครื่องเข้าเกมเอง)
#   9 ปิดการเขียนที่ Firebase (ผู้บงการอนุญาต 23 ธ.ค. 2569 10:20 และ 21:06 เฉพาะหลังย้ายข้อมูลเสร็จ จึงอยู่หลังขั้น 8 เสมอ ห้ามย้ายขึ้นก่อน)  10 สำรองฐานข้อมูลใหม่ออกนอกเครื่อง
# ผิดพลาดก่อนขั้น 8 สำเร็จ: บริการเซิร์ฟเวอร์ไทยยังหยุดอยู่ ผู้เล่นรออยู่ที่หน้าเข้าสู่ระบบ ข้อมูลบน Firebase ครบและยังเขียนได้ ทางถอยคือลงเกมรุ่นก่อนกลับ (ห้ามเปิดบริการด้วยฐานข้อมูลช่วงทดลอง)
# ต้องมี FIREBASE_DB_SECRET BACKUP_PASSWORD GH_TOKEN TH_SSH_HOST SSHPASS  ห้ามพิมพ์ชื่อไฟล์ลูก รหัสบัญชี หรือค่าใดๆ บันทึกของคลังสาธารณะเปิดอ่านได้ทุกคน
set -euo pipefail
MODE="${MODE:-rehearse}"; case "$MODE" in rehearse|live) ;; *) echo "::error::MODE ต้องเป็น rehearse หรือ live"; exit 1;; esac
: "${FIREBASE_DB_SECRET:?}" "${BACKUP_PASSWORD:?}" "${TH_SSH_HOST:?}" "${SSHPASS:?}"
echo "::add-mask::${FIREBASE_DB_SECRET}"; echo "::add-mask::${BACKUP_PASSWORD}"; echo "::add-mask::${SSHPASS}"
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"; OUT="${OUT:-out}"; mkdir -p "$OUT"
DB_URL="${DB_URL:-https://wongtragoon-6123-default-rtdb.firebaseio.com}"; PUB="${TH_PUBLIC_URL:-}"; SITE="${SITE_URL:-https://wongtragoon11.github.io/wongtragoon/}"
WAIT_SITE="${WAIT_SITE:-900}"; WAIT_OLD="${WAIT_OLD:-360}"
WORK="$(mktemp -d)"; T00="$(date +%s)"; STOPPED=0; SWAPPED=0
SSH=(sshpass -e ssh -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o ServerAliveInterval=15 -o LogLevel=ERROR "root@$TH_SSH_HOST")
stage() { "${SSH[@]}" "ACT='$1' WANT_SHA='${2:-}' WANT_ROWS='${3:-}' bash -s" < "$HERE/stage-check.sh"; }
swap() { "${SSH[@]}" "ACT='$1' WANT_SHA='${2:-}' WANT_ROWS='${3:-}' bash -s" < "$HERE/swap-live.sh"; }
snap() { "${SSH[@]}" "ACT='$1' bash -s" < "$HERE/snap-live.sh"; }
say() { echo "[$(( $(date +%s) - T00 )) วินาที] $*"; if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "- $*" >> "$GITHUB_STEP_SUMMARY"; fi; }
finish() { rc=$?; rm -rf "$WORK"
  if [ "$rc" -ne 0 ]; then
    if [ "$MODE" = "live" ] && [ "$SWAPPED" = 0 ] && [ "$STOPPED" = 1 ]; then echo "::error::ย้ายไม่สำเร็จก่อนสลับไฟล์ บริการเซิร์ฟเวอร์ไทยยังหยุดอยู่ ผู้เล่นรออยู่ที่หน้าเข้าสู่ระบบ ข้อมูลบน Firebase ครบและยังเขียนได้ ต้องลงเกมรุ่นก่อนกลับ หรือแก้แล้วสั่งย้ายใหม่";
    elif [ "$MODE" = "live" ] && [ "$SWAPPED" = 1 ]; then echo "::error::สลับไฟล์และเปิดบริการแล้ว แต่ขั้นหลังจากนั้นไม่สำเร็จ ดูบรรทัดสุดท้ายข้างบน (ปิดการเขียนที่ Firebase หรือสำรองออกนอกเครื่อง)"; fi
    if [ "$MODE" = "rehearse" ]; then stage clean >/dev/null 2>&1 || true; snap clean >/dev/null 2>&1 || true; fi
  fi; exit "$rc"; }
trap finish EXIT
fbcount() { curl -sS -f --max-time 30 "$DB_URL/$1.json?auth=${FIREBASE_DB_SECRET}&shallow=true" 2>/dev/null | python3 -c 'import json,sys
try:
    d=json.load(sys.stdin); print(len(d) if isinstance(d,dict) else 0)
except Exception: print(-1)'; }
build_of() { grep -o 'name="ipo-build" content="[0-9]*"' | head -n 1 | grep -o '[0-9]\{6,\}' || true; }
say "โหมด $MODE เริ่ม $(TZ=Asia/Bangkok date '+%Y-%m-%d %H:%M:%S') เวลาไทย"
node --no-warnings "$HERE/fb-writes.js" status
if [ "$MODE" = "live" ]; then
  [ "${GITHUB_REF_NAME:-}" = "main" ] || { echo "::error::ย้ายจริงต้องรันจากสาขา main เท่านั้น"; exit 1; }
  grep -q "const TH267_URL='https://[^']*';/\*ipo-th267\*/" "$ROOT/index.html" || { echo "::error::ไฟล์เกมในคอมมิตนี้ไม่ได้ตั้งที่อยู่เซิร์ฟเวอร์ไทย ไม่ย้าย"; exit 1; }
  WANT_B="$(build_of < "$ROOT/index.html")"; [ -n "$WANT_B" ] || { echo "::error::อ่านเลขรุ่นของไฟล์เกมไม่ได้"; exit 1; }
  t=0; while :; do GOT_B="$(curl -fsS --max-time 30 -H 'Cache-Control: no-cache' "${SITE}index.html?mig=$(date +%s)" 2>/dev/null | build_of)"; [ "$GOT_B" = "$WANT_B" ] && break
    t=$((t+10)); [ "$t" -lt "$WAIT_SITE" ] || { echo "::error::หน้าเว็บเกมยังไม่เป็นรุ่นใหม่ภายใน $WAIT_SITE วินาที ไม่ย้าย ไม่มีอะไรถูกแตะ"; exit 1; }; sleep 10; done
  say "ขั้น 1 หน้าเว็บเกมเป็นรุ่นของคอมมิตนี้แล้ว"
  stage pre
  swap stop; STOPPED=1; say "ขั้น 2 หยุดบริการเซิร์ฟเวอร์ไทยแล้ว"
  t=0; last=-1; while :; do n="$(fbcount presence)"; if [ "$n" != "$last" ]; then echo "ช่องตำแหน่งสดบน Firebase เหลือ $n ช่อง"; last="$n"; fi; [ "$n" = "0" ] && break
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
LINE="$(snap snap 2>/dev/null || true)"; RSHA="${LINE%% *}"
case "$RSHA" in ????????????????????????????????????????????????????????????????)
  "${SSH[@]}" "nice -n 19 gzip -1 -c /var/backups/ipo-thai/offsite-tmp.db" | gunzip -c > "$WORK/trial.db"; snap clean >/dev/null
  [ "$(sha256sum "$WORK/trial.db" | cut -d' ' -f1)" = "$RSHA" ] || { echo "::error::ไฟล์ช่วงทดลองที่ดึงมาไม่ตรงกับบนเครื่องเซิร์ฟเวอร์"; exit 1; }
  node --no-warnings "$ROOT/server/src/merge-trial.js" "$WORK/trial.db" "$WORK/data/game.db"; rm -f "$WORK/trial.db"* ;;
  *) if [ "$MODE" = "live" ]; then echo "::error::อ่านฐานข้อมูลช่วงทดลองบนเครื่องเซิร์ฟเวอร์ไม่ได้ ไม่ย้ายต่อ (เซฟของผู้เล่นที่ลองเซิร์ฟเวอร์ไทยอาจหาย)"; exit 1; fi; echo "ไม่มีฐานข้อมูลช่วงทดลองให้รวม";; esac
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
say "ขั้น 8 สลับไฟล์และเปิดบริการแล้ว ผู้เล่นเข้าเกมไม่ได้รวม $(( $(date +%s) - T00 )) วินาทีนับจากเริ่ม"
node --no-warnings "$HERE/fb-writes.js" close "$WORK/rules-before.json"
openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:BACKUP_PASSWORD -in "$WORK/rules-before.json" -out "$OUT/firebase-rules-before-close.json.enc"
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$OUT/firebase-rules-before-close.json.enc" | cmp -s - "$WORK/rules-before.json" || { echo "::error::เก็บกฎเดิมแบบเข้ารหัสแล้วเปิดกลับมาไม่ตรง"; exit 1; }
say "ขั้น 9 ปิดการเขียนที่ Firebase แล้ว เก็บกฎเดิมไว้ในไฟล์แนบของรอบนี้"
OUT="$OUT" GITHUB_OUTPUT=/dev/null bash "$HERE/backup-offsite.sh"
say "ขั้น 10 สำรองฐานข้อมูลใหม่ออกนอกเครื่องแล้ว ย้ายเสร็จ ใช้เวลารวม $(( $(date +%s) - T00 )) วินาที"
