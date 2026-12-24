#!/usr/bin/env bash
# ปิดผนึกส่วนตรวจส่วนตัวก่อนส่งขึ้นคลัง (รอบ 283) เปิดได้เครื่องเดียวคือเครื่องเซิร์ฟเวอร์ที่ถือกุญแจลับ รันในเครื่องของผู้ช่วย
# ใช้: bash server/deploy/side-seal.sh โฟลเดอร์ส่วนตัว   (มี app/main.js เป็นตัวที่ทำงานจริง และ dev/ เป็นชุดทดสอบกับบันทึก)   ได้ server/private/side.sealed
# กุญแจสาธารณะอยู่ที่ server/private/host.pub ได้จากงาน deploy-thai.yml แบบ mode=side text=key   โฟลเดอร์ส่วนตัวต้องอยู่นอกคลังเสมอ
set -euo pipefail; umask 077
SRC="$(cd "${1:?ต้องบอกโฟลเดอร์ส่วนตัว}" && pwd)"; HERE="$(cd "$(dirname "$0")/../.." && pwd)"; PUB="${PUB:-$HERE/server/private/host.pub}"; OUT="${OUT:-$HERE/server/private/side.sealed}"
case "$SRC/" in "$HERE"/*) echo "ไม่ผ่าน: โฟลเดอร์ส่วนตัวอยู่ในคลัง ย้ายออกก่อน"; exit 1;; esac
[ -s "$SRC/app/main.js" ] || { echo "ไม่ผ่าน: ไม่มี app/main.js"; exit 1; }
openssl pkey -pubin -in "$PUB" -noout 2>/dev/null || { echo "ไม่ผ่าน: กุญแจสาธารณะใช้ไม่ได้"; exit 1; }
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT; mkdir "$W/s"; cp -r "$SRC/app" "$W/s/app"; rm -f "$W/s/app/ok"; if [ -d "$SRC/dev" ]; then cp -r "$SRC/dev" "$W/s/dev"; fi
( cd "$W/s" && find app dev -type f 2>/dev/null | LC_ALL=C sort | xargs -d '\n' sha256sum > MANIFEST )
openssl rand -hex 32 | tr -d '\n' > "$W/k"
{ echo ipo-side-1; openssl pkey -pubin -in "$PUB" -outform DER | sha256sum | cut -c1-64; openssl pkeyutl -encrypt -pubin -inkey "$PUB" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$W/k" | base64 -w0; echo
  tar -C "$W/s" --owner=0 --group=0 --mtime=@0 --sort=name -cf - MANIFEST app $( [ -d "$W/s/dev" ] && echo dev ) | gzip -9n | openssl enc -aes-256-cbc -pbkdf2 -salt -pass file:"$W/k" | base64 -w0; echo; } > "$W/out"
[ "$(stat -c %s "$W/out")" -lt 88000 ] || { echo "ไม่ผ่าน: ชุดใหญ่เกิน 88 กิโลไบต์ ส่งผ่านงานของ GitHub ไม่ได้"; exit 1; }
mv "$W/out" "$OUT"; chmod 644 "$OUT"; echo "ปิดผนึกแล้ว รุ่น $(sha256sum "$W/s/MANIFEST" | cut -c1-12) ขนาด $(stat -c %s "$OUT") ไบต์"
