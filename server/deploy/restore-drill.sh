#!/usr/bin/env bash
# ซ้อมกู้ฐานข้อมูลจากไฟล์สำรองที่เก็บนอกเครื่องจริง (รอบ 316) รันท้ายงานสำรองทุกวัน (.github/workflows/backup-thai.yml) ไฟล์สำรองที่ไม่เคยลองกู้ยังนับว่าใช้ได้ไม่ได้
# ใช้: NAME=ชื่อไฟล์แนบ ROWS=จำนวนแถวตอนสำรอง bash server/deploy/restore-drill.sh   ไม่บอก NAME = ไฟล์ล่าสุด ไม่บอก ROWS = ไม่เทียบจำนวน   ต้องมีขั้น door-ssh.sh key ก่อน และ GH_TOKEN ที่อ่าน Actions ได้
# หยิบไฟล์กลับมาจากที่เก็บจริง เปิดผนึก ตรวจฐานข้อมูลทั้งไฟล์ เทียบจำนวนแถว แล้วให้โปรแกรมเซิร์ฟเวอร์ตัวจริงเปิดและตอบ   ทำในเครื่องของ GitHub ไม่แตะเครื่องจริง พิมพ์แต่ตัวเลข ลบทุกอย่างเมื่อจบ
set -euo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; W="$(mktemp -d)"; SP=""; trap '[ -z "$SP" ] || kill "$SP" 2>/dev/null || true; rm -rf "$W"' EXIT; T0="$(date +%s)"; PORT="${DRILL_PORT:-8799}"
die() { echo "::error::ซ้อมกู้ไม่ผ่าน $*"; exit 1; }
P='^thai-db-[0-9]{4}-'; [ -z "${NAME:-}" ] || P="^$NAME\$"
N="$(bash "$H/backup-seal.sh" get "$P" "$W/a")" || die "หยิบไฟล์กลับมาจากที่เก็บไม่ได้"
F="$(find "$W/a" -type f -name '*.db.gz.v2.enc' | sed -n 1p)"; [ -n "$F" ] || die "ในไฟล์แนบไม่มีฐานข้อมูล"
mkdir -p "$W/d"; bash "$H/backup-seal.sh" dec "$F" - | gunzip -c > "$W/d/game.db" 2>/dev/null || die "เปิดผนึกหรือคลายไฟล์ไม่ได้"
CHK="$(node --no-warnings -e 'const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1]); const ic = d.prepare("PRAGMA integrity_check").get(), n = d.prepare("SELECT count(*) AS n FROM kv").get().n; d.close(); console.log(String(ic && Object.values(ic)[0]) + " " + n);' "$W/d/game.db" 2>/dev/null)" || die "ฐานข้อมูลเปิดไม่ได้"
[ "${CHK%% *}" = ok ] && [ "${CHK##* }" -gt 0 ] || die "ฐานข้อมูลไม่สมบูรณ์"; [ -z "${ROWS:-}" ] || [ "${CHK##* }" = "$ROWS" ] || die "จำนวนแถวไม่เท่าตอนสำรอง"
TH_HOST=127.0.0.1 TH_PORT="$PORT" TH_DATA_DIR="$W/d" node --no-warnings "$H/../src/server.js" > /dev/null 2>&1 & SP=$!
up=0; for _ in $(seq 1 60); do kill -0 "$SP" 2>/dev/null || break; if curl -fsS --max-time 2 "http://127.0.0.1:$PORT/status" 2>/dev/null | grep -q '"ok":true'; then up=1; break; fi; sleep 1; done
[ "$up" = 1 ] || die "โปรแกรมเซิร์ฟเวอร์เปิดฐานข้อมูลนี้แล้วไม่ตอบ"; kill "$SP" 2>/dev/null || true; wait "$SP" 2>/dev/null || true; SP=""
MSG="ผ่าน: ซ้อมกู้จาก $N จำนวนแถว ${CHK##* } โปรแกรมเซิร์ฟเวอร์เปิดได้ ตั้งแต่หยิบไฟล์จนเกมตอบ $(( $(date +%s) - T0 )) วินาที"; echo "$MSG"; [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "$MSG" >> "$GITHUB_STEP_SUMMARY"
