#!/usr/bin/env bash
# ใช้ครั้งเดียว อยู่ที่สาขานี้เท่านั้น ไม่เข้า main (รอบ 316 ผู้บงการอนุญาตในแชต 25 ธ.ค. 2569 17:16): ไฟล์สำรองที่เก็บไว้ก่อนหน้านี้ ปิดผนึกใหม่ด้วย backup-seal.sh แล้วเลิกเก็บของเดิม
# list  = ตารางงาน: ไฟล์แนบเดิมที่ยังไม่มีคู่ (ชื่อคู่ = ชื่อเดิม-v2) และจำนวนวันที่ของเดิมเหลืออยู่ คู่จึงหมดอายุพร้อมของเดิม ไม่เก็บนานกว่าเดิม
# seal  = ไฟล์แนบเดียว (ID NAME): โหลด เปิด ตรวจว่าเป็นไฟล์สำรองจริง ปิดใหม่ เปิดกลับ เทียบเนื้อใน ผลอยู่ใน out ไม่ลบอะไร
# check = โหลดของเดิมและคู่ของมันจากที่เก็บจริง เปิดทั้งสอง เทียบเนื้อในทุกไฟล์ ไม่ลบอะไร
# drop  = ทำแบบ check ให้ครบทุกตัวก่อน ไม่ตรงหรือขาดคู่แม้ตัวเดียวไม่ลบสักไฟล์ แล้วลบของเดิมเฉพาะตัวที่เพิ่งตรวจ ลบแล้วเอาคืนไม่ได้
# พิมพ์แต่ชื่อไฟล์แนบกับจำนวน
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; A="repos/${GITHUB_REPOSITORY:-wongtragoon11/wongtragoon}/actions/artifacts"; OUT="${OUT:-out}"; W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
PAT='^(backup|thai-db)-[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{4}$|^migrate-(live|rehearse|prep)-[0-9]+$'
die() { echo "::error::$*"; exit 1; }
arts() { gh api --paginate "$A?per_page=100" -q '.artifacts[]|select((.expired|not) and .workflow_run.head_repository_id==.workflow_run.repository_id)|[.id,.name,.expires_at]|@tsv'; }
fetch() { rm -rf "$2"; mkdir -p "$2"; gh api "$A/$1/zip" > "$W/z.zip" < /dev/null; (cd "$2" && unzip -q "$W/z.zip"); rm -f "$W/z.zip"; }
old() { openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$1" 2>/dev/null; }
new() { bash "$HERE/backup-seal.sh" dec "$1" - < /dev/null; }
sum() { sha256sum | cut -d' ' -f1; }
real() { [ -s "$2" ] || return 1; case "$1" in *.gz.enc) gzip -t "$2" 2>/dev/null;; *.json.enc) python3 -I -c 'import json,sys; json.load(open(sys.argv[1], encoding="utf8"))' "$2" 2>/dev/null;; *) return 1;; esac; }
files() { find "$1" -type f | sort; }
cnt() { awk -F'\t' -v n="$1" '$2==n{c++} END{print c+0}' "$2"; } # อ่านจนจบเสมอ ไม่ใช้ grep -q ต่อท่อ เพราะตัวส่งถูกตัดกลางทางแล้วผลกลับด้านได้
case "${1:-}" in
  list)
    arts > "$W/all"; NOW="$(date +%s)"; n=0; J=""
    while IFS=$'\t' read -r ID NAME EXP; do
      [[ "$NAME" =~ $PAT ]] || continue; [ "$(cnt "$NAME-v2" "$W/all")" = 0 ] || continue; [ "$(cnt "$NAME" "$W/all")" = 1 ] || die "ชื่อซ้ำ $NAME"
      D=$(( ($(date -d "$EXP" +%s) - NOW + 86399) / 86400 )); [ "$D" -ge 1 ] || D=1; [ "$D" -le 30 ] || D=30; J="$J${J:+,}{\"id\":$ID,\"name\":\"$NAME\",\"days\":$D}"; n=$((n + 1))
    done < "$W/all"
    echo "m={\"include\":[$J]}"; echo "n=$n";;
  seal)
    case "${ID:-}" in ''|*[!0-9]*) die "ไม่มีเลขไฟล์แนบ";; esac; [[ "${NAME:-}" =~ $PAT ]] || die "ชื่อไม่อยู่ในแบบของไฟล์สำรอง"; fetch "$ID" "$W/a"; c=0
    while IFS= read -r F; do
      R="${F#"$W/a/"}"; T="$OUT/${R%.enc}.v2.enc"; mkdir -p "$(dirname "$T")"; old "$F" > "$W/x" || die "เปิดของเดิมไม่ได้ $NAME"; real "$R" "$W/x" || die "ของเดิมเปิดแล้วไม่ใช่ไฟล์สำรอง $NAME"
      H="$(sum < "$W/x")"; bash "$HERE/backup-seal.sh" enc "$W/x" "$T" < /dev/null; rm -f "$W/x"; B="$(new "$T" | sum)" || die "เปิดของใหม่ไม่ได้ $NAME"; [ "$B" = "$H" ] || die "ปิดใหม่แล้วเปิดกลับมาไม่ตรง $NAME"; c=$((c + 1))
    done < <(files "$W/a")
    [ "$c" -gt 0 ] || die "ไม่มีไฟล์ในไฟล์แนบ $NAME"; echo "ผ่าน: ปิดผนึกใหม่ $NAME $c ไฟล์ เปิดกลับแล้วตรง";;
  check|drop)
    arts > "$W/all"; : > "$W/ok"; n=0; f=0; miss=0
    while IFS=$'\t' read -r ID NAME _; do
      [[ "$NAME" =~ $PAT ]] || continue; NID="$(awk -F'\t' -v n="$NAME-v2" '$2==n{print $1}' "$W/all" | sed -n 1p)"; if [ -z "$NID" ]; then echo "ยังไม่มีคู่ $NAME"; miss=$((miss + 1)); continue; fi
      fetch "$ID" "$W/o"; fetch "$NID" "$W/n"; c=0
      while IFS= read -r F; do
        R="${F#"$W/o/"}"; T="$W/n/${R%.enc}.v2.enc"; [ -f "$T" ] || die "คู่ขาดไฟล์ $NAME"; old "$F" > "$W/x" || die "เปิดของเดิมไม่ได้ $NAME"; real "$R" "$W/x" || die "ของเดิมเปิดแล้วไม่ใช่ไฟล์สำรอง $NAME"
        H="$(sum < "$W/x")"; rm -f "$W/x"; B="$(new "$T" | sum)" || die "เปิดคู่ไม่ได้ $NAME"; [ "$B" = "$H" ] || die "เนื้อในไม่ตรงกัน $NAME"; c=$((c + 1))
      done < <(files "$W/o")
      [ "$c" -gt 0 ] && [ "$(files "$W/n" | wc -l)" = "$c" ] || die "จำนวนไฟล์ไม่เท่ากัน $NAME"; printf '%s\t%s\n' "$ID" "$NAME" >> "$W/ok"; n=$((n + 1)); f=$((f + c)); echo "ตรงกัน $NAME $c ไฟล์"
    done < "$W/all"
    [ "$miss" = 0 ] || die "ยังไม่มีคู่ $miss ไฟล์แนบ ไม่ลบอะไร"; if [ "$1" = check ]; then echo "ผ่าน: ตรวจจากที่เก็บจริง $n ไฟล์แนบ $f ไฟล์ ตรงทุกไฟล์ ไม่ได้ลบอะไร"; exit 0; fi
    d=0; while IFS=$'\t' read -r ID NAME; do gh api -X DELETE "$A/$ID" < /dev/null > /dev/null || die "ลบ $NAME ไม่ได้ ลบไปแล้ว $d ไฟล์แนบ สั่งซ้ำได้"; d=$((d + 1)); done < "$W/ok"
    arts > "$W/after"; l=0; k=0; while IFS=$'\t' read -r _ NAME _; do if [[ "$NAME" =~ $PAT ]]; then l=$((l + 1)); fi; done < "$W/after"; while IFS=$'\t' read -r _ NAME; do if [ "$(cnt "$NAME-v2" "$W/after")" -gt 0 ]; then k=$((k + 1)); fi; done < "$W/ok"
    [ "$l" = 0 ] && [ "$k" = "$n" ] || die "หลังลบแล้วรายชื่อไม่ตรง เหลือของเดิม $l คู่ $k จาก $n"; echo "ผ่าน: ลบของเดิม $d ไฟล์แนบ เหลือ 0 คู่อยู่ครบ $k";;
  *) echo "คำสั่งต้องเป็น list seal check หรือ drop"; exit 1;;
esac
