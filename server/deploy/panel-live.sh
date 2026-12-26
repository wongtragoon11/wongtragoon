#!/usr/bin/env bash
# ติดตั้งและดูแลแผงปุ่มบนเครื่องเซิร์ฟเวอร์ (รอบ 349) รันด้วย root   ใช้: ACT=set วางไฟล์และเปิดบริการ (install.sh เรียก)   ACT=see ดูสถานะ
#   ACT=pin ลืมรหัสชั้นที่สอง ล้างให้ตั้งใหม่ และออกทุกเครื่อง   ACT=off ปิดแผง (เกมไม่เกี่ยว)   ACT=on เปิดกลับ   สั่งผ่าน GitHub: deploy-thai.yml แบบ mode=panel ค่า text เป็น see pin off หรือ on
# แผงเป็นสำเนาแยกที่ /usr/local/lib/ipo-panel ย้อนรุ่นเกมแล้วแผงไม่หายตาม   พังแล้วเกมไม่กระทบ
set -euo pipefail; umask 022
R="${PANEL_REPO:-/opt/ipo-thai/repo}"; L=/usr/local/lib/ipo-panel; S=/var/lib/ipo-panel; Q=/var/lib/ipo-panel-q; O=/var/lib/ipo-panel-out; UD=/etc/systemd/system
live() { curl -fsS -o /dev/null -m 3 http://127.0.0.1:8788/panel/ping 2>/dev/null; }
wait_live() { local i; for i in $(seq 1 40); do live && return 0; sleep 0.25; done; return 1; }
case "${ACT:-see}" in
  set)
    id ipo-panel >/dev/null 2>&1 || useradd --system --home /nonexistent --shell /usr/sbin/nologin ipo-panel
    # สามโฟลเดอร์แยกสิทธิ์: ของแผงเอง / คิวที่แผงวางคำสั่ง / ผลที่ root เขียนและแผงอ่านอย่างเดียว
    install -d -m 700 -o ipo-panel -g ipo-panel "$S"; install -d -m 770 -o root -g ipo-panel "$Q"; install -d -m 2750 -o root -g ipo-panel "$O"
    mkdir -p "$L/panel" "$L/deploy" "$L/src"; CH=0
    put() { if ! cmp -s "$R/server/$1" "$L/$1"; then install -m "$2" "$R/server/$1" "$L/$1.new"; mv -f "$L/$1.new" "$L/$1"; CH=1; fi; }
    for i in panel.js ops.js index.html app.js app.css; do put "panel/$i" 644; done
    for i in auth.js judge.js proof.js money-sum.js heal.js; do put "src/$i" 644; done
    for i in fb-announce.js devwords.txt panel-judge.js; do put "deploy/$i" 644; done
    for i in panel-do.sh announce-live.sh rescue.sh backup-daily.sh snap-live.sh; do put "deploy/$i" 755; done
    for i in ipo-panel.service ipo-panel-do.service ipo-panel-do.path; do if ! cmp -s "$R/server/deploy/$i" "$UD/$i"; then install -m 644 "$R/server/deploy/$i" "$UD/$i"; CH=1; fi; done
    systemctl daemon-reload; if [ -f "$S.off" ]; then echo "แผงถูกสั่งปิดไว้ วางไฟล์ให้แล้วแต่ไม่เปิด"; exit 0; fi
    systemctl enable -q ipo-panel ipo-panel-do.path; systemctl start ipo-panel-do.path; if [ "$CH" = 1 ] || ! live; then systemctl restart ipo-panel; fi
    if wait_live; then echo "ผ่าน: แผงปุ่มเปิดแล้ว"; else echo "ไม่ผ่าน: แผงปุ่มเปิดไม่ขึ้น เกมไม่กระทบ"; journalctl -u ipo-panel -n 8 --no-pager -o cat | cut -c1-200; exit 1; fi;;
  see) echo "แผง $(systemctl is-active ipo-panel 2>/dev/null || true) ตัวรอคำสั่ง $(systemctl is-active ipo-panel-do.path 2>/dev/null || true) ตอบ $(live && echo ใช่ || echo ไม่) ตั้งรหัสชั้นที่สองแล้ว $([ -s "$S/pin.json" ] && echo ใช่ || echo ยัง)";;
  pin) rm -f "${S:?}/pin.json" "${S:?}/ses.json" "${S:?}/lock.json"; systemctl restart ipo-panel; wait_live && echo "ผ่าน: ล้างรหัสชั้นที่สองแล้ว เข้าแผงครั้งหน้าให้ตั้งใหม่";;
  off) : > "$S.off"; systemctl disable -q --now ipo-panel ipo-panel-do.path; echo "ผ่าน: ปิดแผงแล้ว เกมไม่กระทบ";;
  on) rm -f "${S:?}.off"; systemctl enable -q --now ipo-panel ipo-panel-do.path; wait_live && echo "ผ่าน: เปิดแผงแล้ว";;
  *) echo "ACT ต้องเป็น set see pin off หรือ on"; exit 1;;
esac
