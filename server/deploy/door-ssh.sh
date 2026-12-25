#!/usr/bin/env bash
# ทางเดียวที่งานของ GitHub เข้าเครื่องเซิร์ฟเวอร์ไทย (รอบ 316) ใช้แทน ssh ทุกที่ เข้าด้วยกุญแจเท่านั้น ไม่เคยส่งรหัสผ่านออกไป
# ใช้: door-ssh.sh key                          เตรียมกุญแจหนึ่งครั้งต่องาน เป็นขั้นเดียวของงานที่เห็นความลับสองตัว (TH_SSH_PASSWORD BACKUP_PASSWORD)
#      door-ssh.sh "คำสั่งบนเครื่อง" < สคริปต์      เข้าด้วยกุญแจที่เตรียมไว้   DOOR_NEW=1 บังคับต่อสายใหม่ ไม่ใช้สายที่เปิดค้าง
# เชื่อเฉพาะเครื่องที่ลายนิ้วมือตรงกับ server/deploy/known_hosts เครื่องปลอมที่มาดักกลางทางจึงต่อไม่ได้   ย้ายเครื่องเมื่อไรอ่านวิธีเปลี่ยนไฟล์นั้นท้าย server/README.md
# หลายคำสั่งในงานเดียวใช้สายเดียวร่วมกัน เพราะไฟร์วอลล์กั้นที่อยู่ที่ต่อเกิน 5 ครั้งใน 30 วินาที   ทุกครั้งที่เข้าได้จดเวลาไว้บนเครื่อง ไม่มีใครเข้าได้ 14 วันเครื่องเปิดรหัสผ่านคืนเอง (door.sh)
set -euo pipefail
H="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; W="${RUNNER_TEMP:-/tmp}/ipo-door"; KH="${DOOR_KNOWN:-$H/known_hosts}"
if [ "${1:-}" = key ]; then umask 077; mkdir -p "$W"; node "$H/door-key.js" "$W/k"; echo "::add-mask::$(cut -d' ' -f2 "$W/k.pub")"; echo "เตรียมกุญแจแล้ว"; exit 0; fi
[ -s "$W/k" ] || { echo "ยังไม่ได้เตรียมกุญแจ ต้องมีขั้น door-ssh.sh key ก่อนในงานเดียวกัน"; exit 97; }
MUX=(-o ControlMaster=auto -o ControlPath="$W/m" -o ControlPersist=20); if [ "${DOOR_NEW:-0}" = 1 ]; then MUX=(-o ControlMaster=no -o ControlPath=none); fi
exec ssh -F /dev/null -p "${TH_SSH_PORT:-22}" -i "$W/k" -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes -o PreferredAuthentications=publickey -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$KH" -o GlobalKnownHostsFile=/dev/null \
  -o ConnectTimeout=20 -o ServerAliveInterval=15 -o LogLevel=ERROR "${MUX[@]}" root@"${TH_SSH_HOST:?}" "touch ${DOOR_DIR:-/var/lib/ipo-door}/last 2>/dev/null; $*"
