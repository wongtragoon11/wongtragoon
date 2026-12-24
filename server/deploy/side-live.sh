#!/usr/bin/env bash
# ส่วนตรวจส่วนตัวบนเครื่องเซิร์ฟเวอร์ (รอบ 283 ดู server/src/side.js) รันด้วยสิทธิ์ root ผ่านงาน GitHub deploy-thai.yml แบบ mode=side หรือจาก install.sh
#   ACT=key  สร้างกุญแจของเครื่องนี้ถ้ายังไม่มี แล้วพิมพ์กุญแจสาธารณะ กุญแจลับอยู่ในเครื่องนี้เท่านั้น
#   ACT=put  เปิดชุดไฟล์ที่ปิดผนึกด้วย side-seal.sh (SEALED=ไฟล์ หรือ SEALED_B64) วางให้เซิร์ฟเวอร์ บริการไม่เริ่มใหม่ เซิร์ฟเวอร์เปลี่ยนตัวให้เองภายใน 15 วินาที ผู้เล่นไม่หลุด
#   ACT=off  ถอดออก ผลตรวจเดิมยังอยู่
# พลาดขั้นไหนก็ตาม ตัวเดิมที่ทำงานอยู่ไม่ถูกแตะ บันทึกงานเปิดสาธารณะ จึงพิมพ์แค่เลขรุ่นกับเปิดหรือปิด
set -euo pipefail; umask 077
D="${TH_DATA_DIR:-/var/lib/ipo-thai}/side"; K="${SIDE_KEY:-/etc/ipo-thai/side.pem}"; U="${TH_USER-ipo}"; NODE="${NODE_BIN:-/opt/node22/bin/node}"; PORT="${TH_PORT:-8787}"
fp() { openssl pkey -in "$K" -pubout -outform DER 2>/dev/null | sha256sum | cut -c1-64; }
own() { [ -z "$U" ] || chown "$@"; }
key() {
  if [ ! -s "$K" ]; then mkdir -p "$(dirname "$K")"; openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out "$K.tmp" 2>/dev/null; chmod 600 "$K.tmp"; mv "$K.tmp" "$K"; echo "สร้างกุญแจของเครื่องนี้แล้ว"; fi
  echo "กุญแจสาธารณะ $(openssl pkey -in "$K" -pubout | base64 -w0)"
}
put() {
  [ -s "$K" ] || { echo "ไม่ผ่าน: เครื่องนี้ยังไม่มีกุญแจ สั่ง ACT=key ก่อน"; return 1; }
  W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT; if [ -n "${SEALED_B64:-}" ]; then printf %s "$SEALED_B64" | base64 -d > "$W/in"; else cat "$SEALED" > "$W/in"; fi
  local V FP EK BD N O; { read -r V; read -r FP; read -r EK; read -r BD; } < "$W/in" || true
  [ "${V:-}" = ipo-side-1 ] && [ -n "${BD:-}" ] || { echo "ไม่ผ่าน: ไม่ใช่ชุดไฟล์ที่ปิดผนึก หรือไฟล์ขาด"; return 1; }
  [ "$FP" = "$(fp)" ] || { echo "ไม่ผ่าน: ชุดนี้ปิดผนึกให้กุญแจอื่น ปิดผนึกใหม่ด้วยกุญแจสาธารณะของเครื่องนี้"; return 1; }
  mkdir "$W/new"; printf %s "$EK" | base64 -d | openssl pkeyutl -decrypt -inkey "$K" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 > "$W/k" 2>/dev/null || { echo "ไม่ผ่าน: เปิดผนึกไม่ได้"; return 1; }
  printf %s "$BD" | base64 -d | openssl enc -d -aes-256-cbc -pbkdf2 -pass file:"$W/k" 2>/dev/null | tar -xz -C "$W/new" 2>/dev/null || { echo "ไม่ผ่าน: เนื้อไฟล์เสีย"; return 1; }
  ( cd "$W/new" && sha256sum -c --quiet MANIFEST >/dev/null 2>&1 ) && [ -s "$W/new/app/main.js" ] || { echo "ไม่ผ่าน: ไฟล์ในชุดไม่ครบหรือไม่ตรงลายนิ้วมือ"; return 1; }
  "$NODE" --check "$W/new/app/main.js" >/dev/null 2>&1 || { echo "ไม่ผ่าน: โปรแกรมในชุดเขียนผิด"; return 1; }
  N="$(sha256sum "$W/new/MANIFEST" | cut -c1-12)"; O="$(cut -d' ' -f1 "$D/app/ok" 2>/dev/null || true)"; if [ "$O" = "$N" ]; then echo "รุ่น $N อยู่บนเครื่องแล้ว"; return 0; fi
  mkdir -p "$D/out"; own root:"$U" "$D"; chmod 750 "$D"; own "$U":"$U" "$D/out"; chmod 700 "$D/out"
  rm -rf "$D/app.new" "$D/app.old" "$D/dev.new"; cp -r "$W/new/app" "$D/app.new"; rm -f "$D/app.new/ok"; own -R root:"$U" "$D/app.new"; chmod 750 "$D/app.new"; chmod 640 "$D/app.new"/*
  if [ -d "$W/new/dev" ]; then cp -r "$W/new/dev" "$D/dev.new"; own -R root:root "$D/dev.new"; rm -rf "$D/dev"; mv "$D/dev.new" "$D/dev"; fi
  if [ -d "$D/app" ]; then mv "$D/app" "$D/app.old"; fi; mv "$D/app.new" "$D/app"; printf '%s %s\n' "$N" "$(date -u +%Y%m%dT%H%M%SZ)" > "$D/app/ok.tmp"; own root:"$U" "$D/app/ok.tmp"; chmod 640 "$D/app/ok.tmp"; mv "$D/app/ok.tmp" "$D/app/ok"; rm -rf "$D/app.old"
  echo "วางรุ่น $N แล้ว"
}
see() { # ดูจากหน้าสถานะว่าเซิร์ฟเวอร์เปิดหรือปิดตามแล้ว ($1 = 1 หรือ 0)
  local i s=""; for i in $(seq 1 "${WAIT:-40}"); do s="$(curl -fsS --max-time 3 "http://127.0.0.1:$PORT/status" 2>/dev/null | grep -o '"side":{[^}]*}' || true)"; case "$s" in *'"on":'"$1"*) echo "เซิร์ฟเวอร์ตอบว่า $s"; return 0;; esac; sleep 1; done
  if [ -z "$s" ]; then echo "เซิร์ฟเวอร์ที่ทำงานอยู่ยังไม่รู้จักส่วนตรวจ จะเริ่มใช้เมื่อติดตั้งรุ่นใหม่"; else echo "ยังไม่ผ่าน: เซิร์ฟเวอร์ตอบว่า $s"; return 1; fi
}
case "${ACT:-}" in
  key) key ;;
  put) put; if [ "${WAIT:-40}" != 0 ]; then see 1; fi ;;
  off) rm -f "$D/app/ok"; echo "ถอดแล้ว"; if [ "${WAIT:-40}" != 0 ]; then see 0; fi ;;
  *) echo "ACT ต้องเป็น key put หรือ off"; exit 1 ;;
esac
