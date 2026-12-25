#!/usr/bin/env bash
# สวิตช์ให้เซิร์ฟเวอร์ตัดสินจริงบนเครื่องเซิร์ฟเวอร์ (รอบ 315 ดู server/src/judge.js) รันด้วยสิทธิ์ root ผ่านงาน GitHub deploy-thai.yml แบบ mode=judge
#   ACT=see   ดูสถานะอย่างเดียว
#   ACT=off   กลับไปคิดและจดอย่างเดียวทันที
#   ACT=back  หยุดแก้ แล้วถอนคืนทุกเรื่องที่แก้ไปใน HOURS ชั่วโมงล่าสุด (ค่าตั้งต้น 72) คนที่ไม่อยู่ในเกมได้คืนตอนเข้าเกมครั้งหน้า
#   ACT=put   ใช้คำสั่งที่ปิดผนึกด้วย judge-seal.sh (SEALED_B64)
# ไม่เริ่มบริการใหม่ ผู้เล่นไม่หลุด เซิร์ฟเวอร์อ่านไฟล์เองภายในไม่กี่วินาที คำสั่งผิดรูปหรือเปิดผนึกไม่ได้ ของเดิมไม่ถูกแตะ บันทึกงานเปิดสาธารณะ จึงพิมพ์แค่เปิดหรือปิดกับจำนวน
set -euo pipefail; umask 077
D="${TH_DATA_DIR:-/var/lib/ipo-thai}"; K="${SIDE_KEY:-/etc/ipo-thai/side.pem}"; U="${TH_USER-ipo}"; NODE="${NODE_BIN:-/opt/node22/bin/node}"; PORT="${TH_PORT:-8787}"; JS="${JUDGE_JS:-/opt/ipo-thai/repo/server/src/judge.js}"; ID="${ID:-j$(date +%s)}"; F="$D/judge.json"
st() { curl -fsS --max-time 3 "http://127.0.0.1:$PORT/status" 2>/dev/null | grep -o '"judge":{[^}]*}' || true; }
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
S="$(st)"; [ -n "$S" ] || { echo "ไม่ผ่าน: เซิร์ฟเวอร์ที่ทำงานอยู่ไม่ตอบหรือยังไม่มีสวิตช์ ติดตั้งรุ่นรอบ 315 ขึ้นไปก่อน ไม่ได้เปลี่ยนอะไร"; exit 1; }
case "${ACT:-}" in
  see) echo "สถานะ $S"; exit 0 ;;
  off) echo '{"on":0}' > "$W/j" ;;
  back) case "${HOURS:-72}" in *[!0-9]*|'') echo "ไม่ผ่าน: HOURS ต้องเป็นตัวเลข"; exit 1;; esac; echo "{\"on\":1,\"back\":${HOURS:-72}}" > "$W/j" ;;
  put)
    [ -s "$K" ] || { echo "ไม่ผ่าน: เครื่องนี้ยังไม่มีกุญแจ"; exit 1; }
    printf %s "${SEALED_B64:-}" | base64 -d > "$W/in" 2>/dev/null || { echo "ไม่ผ่าน: ไม่ใช่คำสั่งที่ปิดผนึก"; exit 1; }; { read -r V; read -r FP; read -r EK; read -r BD; } < "$W/in" || true
    [ "${V:-}" = ipo-judge-1 ] && [ -n "${BD:-}" ] || { echo "ไม่ผ่าน: ไม่ใช่คำสั่งที่ปิดผนึก หรือข้อความขาด"; exit 1; }
    [ "$FP" = "$(openssl pkey -in "$K" -pubout -outform DER 2>/dev/null | sha256sum | cut -c1-64)" ] || { echo "ไม่ผ่าน: ปิดผนึกให้กุญแจอื่น"; exit 1; }
    printf %s "$EK" | base64 -d 2>/dev/null | openssl pkeyutl -decrypt -inkey "$K" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 > "$W/k" 2>/dev/null || { echo "ไม่ผ่าน: เปิดผนึกไม่ได้"; exit 1; }
    printf %s "$BD" | base64 -d 2>/dev/null | openssl enc -d -aes-256-cbc -pbkdf2 -pass file:"$W/k" 2>/dev/null | gzip -d > "$W/j" 2>/dev/null || { echo "ไม่ผ่าน: เนื้อคำสั่งเสีย"; exit 1; } ;;
  *) echo "ACT ต้องเป็น see off back หรือ put"; exit 1 ;;
esac
"$NODE" -e 'const fs=require("fs");let j=null;try{j=JSON.parse(fs.readFileSync(process.argv[1],"utf8"))}catch(e){}if(j&&typeof j==="object"){j.id=process.argv[3];j.at=Date.now()}const e=require(process.argv[2]).check(j);if(e){console.log("ไม่ผ่าน: คำสั่งใช้ไม่ได้ "+e+" ของเดิมไม่ถูกแตะ");process.exit(1)}fs.writeFileSync(process.argv[4],JSON.stringify(j))' "$W/j" "$JS" "$ID" "$W/out"
cp "$W/out" "$F.tmp"; if [ -n "$U" ]; then chown root:"$U" "$F.tmp"; fi; chmod 640 "$F.tmp"; mv "$F.tmp" "$F"
for i in $(seq 1 "${WAIT:-40}"); do S="$(st)"; case "$S" in *"\"id\":\"$ID\""*'"err":""'*) echo "เซิร์ฟเวอร์ทำตามแล้ว $S"; exit 0;; esac; sleep 1; done
echo "ยังไม่ผ่าน: วางคำสั่งแล้วแต่เซิร์ฟเวอร์ยังไม่ตอบรับ ล่าสุด $S"; exit 1
