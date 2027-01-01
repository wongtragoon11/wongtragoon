#!/usr/bin/env bash
# เก็บสำเนาของสำคัญออกนอกเครื่อง (รอบ 386 ผู้บงการสั่ง 1 ม.ค. 2570 21:27 และ 21:29 ไม่ใช้ของที่ต้องเสียเงิน) รันใน GitHub Actions
# ใช้: copy-offsite.sh near    ทุกช่องของเกมเว้นกองสำรองเซฟเก่ากับคลังเพลง และรายการในสมุดที่ใหม่กว่าเล่มเต็มล่าสุด เล็ก ทำถี่ได้ (.github/workflows/copy-thai.yml)
#      copy-offsite.sh books   สมุดเงิน สมุดของ สมุดขั้นพลัง ทั้งเล่ม วันละครั้ง (.github/workflows/backup-thai.yml) ชื่อไฟล์แนบบอกว่าเล่มไหนถึงรายการที่เท่าไร near จึงรู้ว่าต้องต่อจากตรงไหน
#      copy-offsite.sh drill   หยิบไฟล์แนบล่าสุดทั้งสามชนิดกลับมาจากที่เก็บจริง ประกอบเป็นเครื่องใหม่ทั้งเครื่อง แล้วให้โปรแกรมเซิร์ฟเวอร์ตัวจริงเปิด (ท้ายงานรายวัน)   KEEP_DIR=โฟลเดอร์ เก็บผลไว้ใช้กู้จริง
#      copy-offsite.sh mark    บอกเครื่องเซิร์ฟเวอร์ว่าเก็บสำเร็จแล้ว (หลังเก็บไฟล์แนบเสร็จเท่านั้น) หน้าสถานะช่อง copy.far อ่านเวลาของไฟล์นี้
# ไม่หยุดเกม อ่านอย่างเดียว (server/src/copy-out.js ส่งเข้าไปทาง stdin) ปิดผนึกแบบเดียวกับไฟล์สำรองรายวัน เปิดกลับมาเทียบก่อนเก็บ และซ้อมประกอบกลับด้วยโปรแกรมเซิร์ฟเวอร์ตัวจริงทุกครั้ง พิมพ์แต่ตัวเลข
# ทดสอบในเครื่องพัฒนา: LOCAL_DIR=โฟลเดอร์ข้อมูล แทน TH_SSH_HOST
set -euo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; S="$H/../src"; M="${1:-}"; OUT="${OUT:-out}"; W="$(mktemp -d)"; SP=""; trap '[ -z "$SP" ] || kill "$SP" 2>/dev/null || true; rm -rf "$W"' EXIT
die() { echo "::error::$*"; exit 1; }
far() { if [ -n "${LOCAL_DIR:-}" ]; then if [ "$1" = mark ]; then touch "$LOCAL_DIR/offsite.ok"; else node --no-warnings - "$LOCAL_DIR" "$@" < "$S/copy-out.js"; fi; elif [ "$1" = mark ]; then bash "$H/door-ssh.sh" "touch /var/backups/ipo-thai/offsite.ok && chmod 644 /var/backups/ipo-thai/offsite.ok" < /dev/null; else bash "$H/door-ssh.sh" "runuser -u ipo -- nice -n 19 /opt/node22/bin/node --no-warnings - /var/lib/ipo-thai '$1' '${2:-}'" < "$S/copy-out.js"; fi; }
if [ "$M" = mark ]; then far mark; echo "บอกเครื่องเซิร์ฟเวอร์แล้ว"; exit 0; fi
case "$M" in near|books|drill) ;; *) die "ต้องบอก near books drill หรือ mark";; esac
# เปิดโฟลเดอร์ข้อมูลด้วยโปรแกรมเซิร์ฟเวอร์ตัวจริง คืนหน้าสถานะ
try_open() { local p="${DRILL_PORT:-8798}" s=""; TH_HOST=127.0.0.1 TH_PORT="$p" TH_DATA_DIR="$1" TH_BACKUP_DIR="$W" node --no-warnings "$S/server.js" > /dev/null 2>&1 & SP=$!; for _ in $(seq 1 60); do kill -0 "$SP" 2>/dev/null || break; s="$(curl -fsS --max-time 2 "http://127.0.0.1:$p/status" 2>/dev/null || true)"; case "$s" in *'"ok":true'*) break;; esac; s=""; sleep 1; done; kill "$SP" 2>/dev/null || true; wait "$SP" 2>/dev/null || true; SP=""; printf %s "$s"; }
if [ "$M" = drill ]; then
  T0="$(date +%s)"; for k in db books near; do bash "$H/backup-seal.sh" get "^thai-$k-[0-9]{4}-" "$W/$k" > "$W/$k.name" || die "หยิบไฟล์ $k กลับมาจากที่เก็บไม่ได้"; f="$(find "$W/$k" -type f -name '*.v2.enc' | sed -n 1p)"; [ -n "$f" ] || die "ในไฟล์แนบ $k ไม่มีไฟล์ที่ปิดผนึก"; bash "$H/backup-seal.sh" dec "$f" "$W/$k.gz" || die "เปิดผนึก $k ไม่ได้"; done
  D="${KEEP_DIR:-$W/all}"; R="$(node --no-warnings "$S/rebuild.js" "$D" base="$W/db.gz" books="$W/books.gz" near="$W/near.gz")" || die "ประกอบเครื่องใหม่ไม่ได้ $R"; cp -a "$D" "$W/run"; J="$(try_open "$W/run")"
  printf %s "$J" | node -e 'const s=JSON.parse(require("fs").readFileSync(0,"utf8"));for(const k of ["money","items","realm"])if(!s[k]||s[k].on!==1||s[k].broke||!(s[k].uid>0))process.exit(1)' 2>/dev/null || die "โปรแกรมเซิร์ฟเวอร์เปิดข้อมูลที่ประกอบแล้วใช้ไม่ครบ"
  MSG="ผ่าน: ประกอบเครื่องใหม่จาก $(cat "$W"/*.name | paste -sd' ' -) ใช้ $(( $(date +%s) - T0 )) วินาที ผล $R"; echo "$MSG"; [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "$MSG" >> "$GITHUB_STEP_SUMMARY"; exit 0
fi
SINCE="${SINCE:-}"
if [ "$M" = near ] && [ -z "$SINCE" ] && [ -z "${LOCAL_DIR:-}" ]; then
  # เล่มเต็มล่าสุด: thai-books-วันเวลา-m.เกิด.เลข-i.เกิด.เลข-r.เกิด.เลข-v2 ยังไม่เคยมี = ส่งทั้งเล่มไปกับ near
  N="$(gh api --paginate "repos/${GITHUB_REPOSITORY:-wongtragoon11/wongtragoon}/actions/artifacts?per_page=100" -q '.artifacts[]|select((.expired|not) and .workflow_run.head_repository_id==.workflow_run.repository_id)|select(.name|test("^thai-books-[0-9]{4}-"))|[.created_at,.name]|@tsv' | sort -r | sed -n 1p | cut -f2)" || N=""
  SINCE="$(printf %s "$N" | grep -oE '(m|i|r)\.[0-9]+\.[0-9]+' | sed -e 's/^m\./money:/' -e 's/^i\./items:/' -e 's/^r\./realm:/' -e 's/\./:/' | paste -sd, - || true)"
fi
mkdir -p "$OUT"; far "$M" "$SINCE" > "$W/raw.gz" || die "ตัดสำเนาบนเครื่องเซิร์ฟเวอร์ไม่ได้"
# ซ้อมก่อนเก็บ: ประกอบกลับจากไฟล์นี้ไฟล์เดียว ตรวจครบทุกแถว แล้วให้โปรแกรมเซิร์ฟเวอร์ตัวจริงเปิด
NAMEX=""
if [ "$M" = near ]; then
  R="$(node --no-warnings "$S/rebuild.js" "$W/d" near="$W/raw.gz" nobooks=1)" || die "ประกอบกลับไม่ได้ $R"
  [ -n "$(try_open "$W/d")" ] || die "โปรแกรมเซิร์ฟเวอร์เปิดข้อมูลชุดนี้ไม่ได้"
else
  T="$(gunzip -c "$W/raw.gz" | LC_ALL=C grep -aE '^\["(b|e)",' | node -e 'let n=[],e=0;for(const s of require("fs").readFileSync(0,"utf8").split("\n")){if(!s)continue;const a=JSON.parse(s);if(a[0]==="b")n.push(a[1][0]+"."+a[2].born+"."+a[2].max);else e=a[1]}if(!e||!n.length)process.exit(1);console.log(n.join("-")+" "+JSON.stringify(e.rows))')" || die "ไฟล์สมุดขาดท้าย"; NAMEX="-${T%% *}"; R="${T#* }"
fi
STAMP="$(TZ=Asia/Bangkok date +%Y-%m-%d_%H%M)"; E="$OUT/thai-$M-$STAMP.jsonl.gz.v2.enc"; bash "$H/backup-seal.sh" enc "$W/raw.gz" "$E"
[ "$(bash "$H/backup-seal.sh" dec "$E" - | sha256sum | cut -d' ' -f1)" = "$(sha256sum "$W/raw.gz" | cut -d' ' -f1)" ] || { rm -f "$E"; die "เปิดผนึกกลับมาแล้วไม่ตรง ไม่เก็บไฟล์นี้"; }
MSG="สำเนา $M สำเร็จ $STAMP ขนาด $(du -k "$E" | cut -f1) กิโลไบต์ ต่อจาก ${SINCE:-เริ่มใหม่ทั้งเล่ม} ผล $R"; echo "$MSG"; [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "$MSG" >> "$GITHUB_STEP_SUMMARY"
[ -z "${GITHUB_OUTPUT:-}" ] || echo "name=thai-$M-$STAMP$NAMEX-v2" >> "$GITHUB_OUTPUT"
