#!/usr/bin/env bash
# ปิดผนึก เปิด และหยิบไฟล์สำรอง ทางเดียวที่ทุกงานใช้ (รอบ 316)
# ใช้: backup-seal.sh enc เข้า ออก      backup-seal.sh dec เข้า ออก      ใส่ - แทนชื่อไฟล์เมื่อรับหรือส่งทางท่อ
#      backup-seal.sh get รูปชื่อ โฟลเดอร์   หยิบไฟล์แนบล่าสุดของคลังนี้ที่ชื่อตรงรูป แตกไว้ในโฟลเดอร์ แล้วพิมพ์ชื่อของมัน (GH_TOKEN ที่อ่าน Actions ได้)
# กุญแจคิดจากความลับสองตัวของคลังรวมกัน (door-key.js เขียนไว้ให้ตอนขั้น door-ssh.sh key) ต้องรู้ครบทั้งสองตัวจึงเปิดได้ ไม่มีใครต้องเก็บกุญแจ ไฟล์ที่ปิดแล้วชื่อลงท้ายด้วย .v2.enc
# เปิดนอก GitHub: ตั้ง TH_SSH_PASSWORD กับ BACKUP_PASSWORD เป็นค่าที่ใช้ในวันที่สำรอง แล้ว bash server/deploy/door-ssh.sh key ก่อน
set -euo pipefail
K="${BK_KEY:-${RUNNER_TEMP:-/tmp}/ipo-door/k.bk}"; A=(-aes-256-cbc -pbkdf2 -iter 200000); I="${2:?}"; O="${3:?}"; IO=(); [ "$I" = - ] || IO+=(-in "$I"); [ "$O" = - ] || IO+=(-out "$O")
need() { [ -s "$K" ] || { echo "ยังไม่ได้เตรียมกุญแจของไฟล์สำรอง ต้องมีขั้น door-ssh.sh key ก่อนในงานเดียวกัน" >&2; exit 97; }; }
case "${1:-}" in
  enc) need; case "$O" in -|*.v2.enc) ;; *) echo "ชื่อไฟล์ที่ปิดผนึกต้องลงท้ายด้วย .v2.enc" >&2; exit 1;; esac; openssl enc "${A[@]}" -salt -pass "file:$K" "${IO[@]}";;
  dec) need; openssl enc -d "${A[@]}" -pass "file:$K" "${IO[@]}" 2>/dev/null;;
  get) case "$I" in *[\"\\]*) echo "รูปชื่อห้ามมีเครื่องหมายคำพูดหรือทับกลับ" >&2; exit 1;; esac; R="repos/${GITHUB_REPOSITORY:-wongtragoon11/wongtragoon}/actions/artifacts"
    # นับเฉพาะไฟล์แนบที่งานของคลังนี้ทำเอง ไม่ใช่ของสำเนาคลังที่คนอื่นส่งงานเข้ามา
    L="$(gh api --paginate "$R?per_page=100" -q ".artifacts[]|select((.expired|not) and .workflow_run.head_repository_id==.workflow_run.repository_id)|select(.name|test(\"$I\"))|[.created_at,.id,.name]|@tsv" | sort -r | sed -n 1p)"
    [ -n "$L" ] || { echo "ไม่พบไฟล์แนบที่ชื่อตรงกับ $I" >&2; exit 1; }; mkdir -p "$O"; Z="$(mktemp)"; trap 'rm -f "$Z"' EXIT; gh api "$R/$(printf %s "$L" | cut -f2)/zip" > "$Z"; (cd "$O" && unzip -q -o "$Z"); printf '%s\n' "$L" | cut -f3;;
  *) echo "คำสั่งต้องเป็น enc dec หรือ get" >&2; exit 1;;
esac
