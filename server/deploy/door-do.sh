#!/usr/bin/env bash
# งานทางเข้าของผู้ดูแลเครื่อง (รอบ 316) รันในเครื่องของ GitHub ผ่าน deploy-thai.yml แบบ mode=door ค่าใน text คือคำสั่ง และงานสำรองรายวันเรียก daily
#   host   อ่านลายนิ้วมือของเครื่องจากสองทาง (จากข้างนอก และจากในเครื่องหลังเข้าด้วยรหัสผ่าน) ตรงกันจึงพิมพ์บรรทัดที่ต้องใส่ใน known_hosts   ใช้เมื่อย้ายเครื่องเท่านั้น
#   add    ใส่กุญแจด้วยรหัสผ่าน แล้วลองเข้าด้วยกุญแจจริง ยังไม่ปิดรหัสผ่าน (จุดเดียวในคลังที่ใช้รหัสผ่านเข้าเครื่องเพื่อทำงาน)
#   lock   ปิดรหัสผ่าน ต่อสายใหม่ด้วยกุญแจเพื่อยืนยัน แล้วลองรหัสผ่านจริงว่าเข้าไม่ได้   ขั้นไหนพลาดเครื่องเปิดรหัสผ่านคืนเองใน 5 นาที
#   undo   เปิดรหัสผ่านคืน (ก่อนเปลี่ยนความลับในหน้า GitHub ต้องสั่งก่อนเสมอ)      check  ดูจากข้างนอกว่ายังเข้าได้ด้วยกุญแจเท่านั้น
#   daily  check แล้วล็อกใหม่ให้ถ้าพบว่ายังไม่ได้ล็อกหรือเปิดคืนไป
set -euo pipefail
H="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; W="${RUNNER_TEMP:-/tmp}/ipo-door"; HOST="${TH_SSH_HOST:?}"; PORT="${TH_SSH_PORT:-22}"; KH="${DOOR_KNOWN:-$H/known_hosts}"; A="${1:-check}"; HOLD="${HOLD:-300}"
die() { echo "ไม่ผ่าน: $*"; exit 1; }
live() { bash "$H/door-ssh.sh" "HOLD=$HOLD bash -s $1" < "$H/door.sh"; }
raw() { ssh -F /dev/null -p "$PORT" -o StrictHostKeyChecking="${CHECKHOST:-yes}" -o UserKnownHostsFile="${KNOWN:-$KH}" -o GlobalKnownHostsFile=/dev/null -o PubkeyAuthentication=no -o ConnectTimeout=20 -o LogLevel=ERROR "$@"; }
word() { : "${SSHPASS:?}"; sshpass -e ssh -F /dev/null -p "$PORT" -o StrictHostKeyChecking="${CHECKHOST:-yes}" -o UserKnownHostsFile="${KNOWN:-$KH}" -o GlobalKnownHostsFile=/dev/null -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive -o NumberOfPasswordPrompts=1 -o ConnectTimeout=20 -o LogLevel=ERROR root@"$HOST" "$@"; }
# แบบการเข้าที่เครื่องเสนอให้คนข้างนอก   ต่อไม่ติดคืนค่าว่าง ไม่นับว่าปิดแล้ว (ไฟร์วอลล์กั้นชั่วคราวก็ต่อไม่ติดเหมือนกัน)
offered() { raw -o BatchMode=yes -o PreferredAuthentications=none root@"$HOST" true 2>&1 | sed -n 's/.*Permission denied (\([a-z,-]*\)).*/\1/p' | tail -n 1 || true; }
outside() { # ลองจากข้างนอกจริงทั้งสองทาง
  local m o; m="$(offered)"; [ "$m" = publickey ] || die "เครื่องยังเสนอการเข้าแบบอื่น (${m:-ต่อไม่ติด})"
  if o="$(word true 2>&1)"; then die "รหัสผ่านยังเข้าได้"; fi; case "$o" in *"Permission denied (publickey)"*) ;; *) die "ลองรหัสผ่านแล้วไม่ได้คำตอบที่คาด (${o:0:120})";; esac
  DOOR_NEW=1 bash "$H/door-ssh.sh" true || die "เข้าด้วยกุญแจไม่ได้"; echo "ผ่าน: จากข้างนอก กุญแจเข้าได้ รหัสผ่านจริงเข้าไม่ได้ และเครื่องไม่เสนอทางอื่น"
}
lock() {
  live lock || die "เครื่องไม่ปิดรหัสผ่าน ทุกอย่างเหมือนเดิม"; DOOR_NEW=1 live keep || die "ยืนยันด้วยกุญแจไม่ได้ เครื่องจะเปิดรหัสผ่านคืนเองใน $HOLD วินาที"
  sleep "${GAP:-31}"; outside # เว้นให้พ้นช่วง 30 วินาทีที่ไฟร์วอลล์นับ
}
case "$A" in
  host)
    P="$(ssh-keyscan -p "$PORT" -T 15 "$HOST" 2>/dev/null | grep -E ' (ssh-ed25519|ecdsa-sha2-nistp256|ssh-rsa) ' || true)"; [ -n "$P" ] || die "อ่านลายนิ้วมือจากข้างนอกไม่ได้"; KNOWN="$(mktemp)"; echo "$P" > "$KNOWN"
    I="$(word 'cut -d" " -f1,2 /etc/ssh/ssh_host_*_key.pub; echo "== $(stat -c %y /etc/ssh/ssh_host_*_key.pub | cut -c1-16 | sort -u | tr "\n" " ") / $(stat -c %w / | cut -c1-16)"')" || die "เข้าไปอ่านในเครื่องไม่ได้"
    while read -r _ k; do grep -qxF -- "$k" <<< "$I" || die "ลายนิ้วมือจากสองทางไม่ตรงกัน"; done <<< "$P"; for t in ssh-ed25519 ecdsa-sha2-nistp256 ssh-rsa; do B="$(grep " $t " <<< "$P" | head -n 1 || true)"; [ -z "$B" ] || break; done
    echo "ผ่าน: ตรงกันทั้งสองทาง ใส่บรรทัดนี้ใน server/deploy/known_hosts"; echo "$B"; echo "ชนิดที่เครื่องมี $(cut -d' ' -f2 <<< "$P" | tr '\n' ' ') สร้างเมื่อ / วันติดตั้งระบบ ${I##*== }";;
  add)
    if DOOR_NEW=1 bash "$H/door-ssh.sh" true 2>/dev/null; then echo "ผ่าน: เข้าด้วยกุญแจได้อยู่แล้ว"; exit 0; fi
    word "PUB='$(cat "$W/k.pub")' bash -s add" < "$H/door.sh" || die "ใส่กุญแจไม่ได้"; DOOR_NEW=1 bash "$H/door-ssh.sh" true || die "ใส่แล้วแต่ยังเข้าด้วยกุญแจไม่ได้ รหัสผ่านยังใช้ได้ตามเดิม"; echo "ผ่าน: เข้าด้วยกุญแจได้แล้ว รหัสผ่านยังใช้ได้ ยังไม่ปิด";;
  lock) lock;;
  undo) live undo; case "$(offered)" in *password*) echo "ผ่าน: เข้าด้วยรหัสผ่านได้แล้ว";; *) die "ยังไม่เสนอรหัสผ่าน";; esac;;
  check) outside; G="$(live guard | tail -n 1)"; [ "$G" = 1 ] || [ "$G" = 2 ] || die "ผู้เฝ้าทางเข้าบอกสถานะ $G"; echo "ผ่าน: ในเครื่องตั้งค่าถูกครบ (สถานะ $G)";;
  daily) G="$(live guard | tail -n 1)"; case "$G" in 1|2) outside;; 0|4) echo "ยังไม่ได้ล็อก (สถานะ $G) ล็อกให้"; lock;; *) die "ผู้เฝ้าทางเข้าบอกสถานะ $G";; esac;;
  *) die "text ต้องเป็น host add lock undo check หรือ daily";;
esac
