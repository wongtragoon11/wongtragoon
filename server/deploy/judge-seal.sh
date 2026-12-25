#!/usr/bin/env bash
# ปิดผนึกคำสั่งของสวิตช์ตัดสินจริง (รอบ 315 ดู server/src/judge.js) เปิดได้เครื่องเดียวคือเครื่องเซิร์ฟเวอร์ รันในเครื่องของผู้ช่วย
# ใช้: bash server/deploy/judge-seal.sh คำสั่ง.json   ได้ข้อความบรรทัดเดียว ส่งด้วย gh workflow run deploy-thai.yml --ref main -f mode=judge -f text="ข้อความนั้น"
# คำสั่ง.json: {"on":1,"real":{"mon":[...],"itm":[...],"rlm":[...],"jad":[...]},"proof":{...}} ห้ามอยู่ในคลัง เพราะบอกได้ว่าเหตุไหนยังไม่ถูกแก้จริง (คลังเปิดสาธารณะ) ฉบับที่ใช้อยู่อ่านได้จากรายงานเข้ารหัส bash server/deploy/read-report.sh หัวข้อ #judge
set -euo pipefail; umask 077
IN="$(cd "$(dirname "${1:?ต้องบอกไฟล์คำสั่ง}")" && pwd)/$(basename "$1")"; HERE="$(cd "$(dirname "$0")/../.." && pwd)"; PUB="${PUB:-$HERE/server/private/host.pub}"
case "$IN" in "$HERE"/*) echo "ไม่ผ่าน: ไฟล์คำสั่งอยู่ในคลัง ย้ายออกก่อน" >&2; exit 1;; esac
node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const e=require(process.argv[2]).check(Object.assign({},j,{id:"check",at:1}));if(e){console.error("ไม่ผ่าน: คำสั่งใช้ไม่ได้ "+e);process.exit(1)}' "$IN" "$HERE/server/src/judge.js"
openssl pkey -pubin -in "$PUB" -noout 2>/dev/null || { echo "ไม่ผ่าน: กุญแจสาธารณะใช้ไม่ได้" >&2; exit 1; }
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT; openssl rand -hex 32 | tr -d '\n' > "$W/k"
{ echo ipo-judge-1; openssl pkey -pubin -in "$PUB" -outform DER | sha256sum | cut -c1-64; openssl pkeyutl -encrypt -pubin -inkey "$PUB" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$W/k" | base64 -w0; echo; gzip -9n < "$IN" | openssl enc -aes-256-cbc -pbkdf2 -salt -pass file:"$W/k" | base64 -w0; echo; } | base64 -w0; echo
