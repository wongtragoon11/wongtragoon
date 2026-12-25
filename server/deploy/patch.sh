#!/usr/bin/env bash
# เครื่องเซิร์ฟเวอร์ไทยลงอัปเดตความปลอดภัยของระบบเองทุกคืน (รอบ 316) รันบนเครื่องด้วยสิทธิ์ root
# ลงเฉพาะอัปเดตด้านความปลอดภัยของ Ubuntu เวลา 04:50 หลังงานสำรองรายวัน ใช้แรงเครื่องและดิสก์เฉพาะที่เกมไม่ใช้ และไม่เริ่มเกม ทางเข้าเว็บ หรือผู้เฝ้าเครื่องใหม่ ผู้เล่นจึงไม่หลุด
# แกนของระบบ (linux-*) กับ Caddy ไม่ลงเอง เพราะต้องเปิดเครื่องหรือเริ่มทางเข้าเว็บใหม่ ให้คนสั่งพร้อมประกาศบอกผู้เล่นก่อน
# ใช้: patch.sh set    วางค่าตั้ง (install.sh เรียก)      patch.sh now    ลงทันทีหนึ่งรอบแล้วตรวจว่าเกมและทางเข้ายังปกติ พิมพ์แต่จำนวน
#      patch.sh guard  ผู้เฝ้าเครื่องเรียกทุกชั่วโมง พิมพ์ตัวเลขเดียว: 1 ปกติ  2 ค่าตั้งถูกเปลี่ยนและตั้งคืนแล้ว  3 ตั้งคืนไม่ได้  5 ไม่ได้ลงมานานเกิน 5 วัน
set -u; export LC_ALL=C; PATH="${DOOR_PATH:+$DOOR_PATH:}/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"; export PATH; umask 022
E="${PATCH_ETC:-/etc}"; if [ -f "$E/ipo-keeper.conf" ]; then . "$E/ipo-keeper.conf"; fi; AT="${PATCH_AT:-04:50}"; ST="${PATCH_STAMP:-/var/lib/apt/periodic/unattended-upgrades-stamp}"; HL="${KEEP_LIB:-/usr/local/lib/ipo-keeper}"
LOW='Nice=19\nCPUWeight=5\nIOWeight=5\nIOSchedulingClass=idle\nOOMScoreAdjust=800\n'; FILES="apt/apt.conf.d/99ipo-auto needrestart/conf.d/ipo.conf systemd/system/apt-daily.timer.d/ipo.conf systemd/system/apt-daily-upgrade.timer.d/ipo.conf systemd/system/apt-daily.service.d/ipo.conf systemd/system/apt-daily-upgrade.service.d/ipo.conf"
text() { # เนื้อไฟล์ค่าตั้งแต่ละไฟล์ (ภาษาอังกฤษล้วน โปรแกรมของระบบเป็นคนอ่าน)
  case "$1" in
    apt/*) printf '// ipo: security updates every night (server/deploy/patch.sh). The keeper puts this file back.\nAPT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Download-Upgradeable-Packages "0";\nAPT::Periodic::Unattended-Upgrade "1";\n#clear Unattended-Upgrade::Allowed-Origins;\nUnattended-Upgrade::Allowed-Origins { "${distro_id}:${distro_codename}-security"; };\n#clear Unattended-Upgrade::Package-Blacklist;\nUnattended-Upgrade::Package-Blacklist { "^linux-"; "^caddy$"; };\nUnattended-Upgrade::Automatic-Reboot "false";\nUnattended-Upgrade::Remove-Unused-Kernel-Packages "false";\nDpkg::Options { "--force-confdef"; "--force-confold"; };\n';;
    needrestart/*) printf '# ipo: never restart the game, its web door or the keeper by themselves (server/deploy/patch.sh)\n$nrconf{override_rc}{qr(^(ipo-|caddy))} = 0;\n1;\n';;
    *apt-daily.timer*) printf '[Timer]\nOnCalendar=\nOnCalendar=*-*-* %s\nRandomizedDelaySec=0\nPersistent=false\n' "$(date -d "$AT 20 minutes ago" +%H:%M)";;
    *upgrade.timer*) printf '[Timer]\nOnCalendar=\nOnCalendar=*-*-* %s\nRandomizedDelaySec=0\nPersistent=false\n' "$AT";;
    *) printf "[Service]\\n$LOW";;
  esac
}
same() { local f; for f in $FILES; do [ "$(cat "$E/$f" 2>/dev/null)" = "$(text "$f")" ] || return 1; done; for f in apt-daily.timer apt-daily-upgrade.timer; do [ "$(systemctl is-enabled "$f" 2>/dev/null)" = enabled ] && [ "$(systemctl is-active "$f" 2>/dev/null)" = active ] || return 1; done; }
put() { local f; for f in $FILES; do mkdir -p "$E/$(dirname "$f")"; text "$f" > "$E/$f.ipo-new" && mv -f "$E/$f.ipo-new" "$E/$f"; done; systemctl daemon-reload; systemctl enable apt-daily.timer apt-daily-upgrade.timer >/dev/null 2>&1; systemctl restart apt-daily.timer apt-daily-upgrade.timer >/dev/null 2>&1; }
guard() { if ! same; then put; if same; then echo 2; else echo 3; fi; return 0; fi; if [ -n "$(find "$ST" -maxdepth 0 -mtime +4 2>/dev/null)" ]; then echo 5; else echo 1; fi; }
left() { apt-get -s -o Debug::NoLocking=true upgrade 2>/dev/null | grep -E '^Inst .*-security' | grep -cvE '^Inst (linux-|caddy )'; }
now() {
  local a b g; same || put; g="$(systemctl show ipo-thai caddy -p MainPID --value | tr '\n' ' ')"; systemd-run --quiet --wait --collect -p Nice=19 -p CPUWeight=5 -p IOWeight=5 -p IOSchedulingClass=idle -p OOMScoreAdjust=800 apt-get update -qq >/dev/null 2>&1; a="$(left)"
  systemd-run --quiet --wait --collect -p Nice=19 -p CPUWeight=5 -p IOWeight=5 -p IOSchedulingClass=idle -p OOMScoreAdjust=800 -p Environment=DEBIAN_FRONTEND=noninteractive unattended-upgrade >/dev/null 2>&1 || { echo "ไม่ผ่าน: ตัวลงอัปเดตล้ม"; return 1; }
  b="$(left)"; [ "$g" = "$(systemctl show ipo-thai caddy -p MainPID --value | tr '\n' ' ')" ] || { echo "ไม่ผ่าน: เกมหรือทางเข้าเว็บถูกเริ่มใหม่ระหว่างลง"; return 1; }
  sshd -t 2>/dev/null && curl -fsS -o /dev/null -m 5 http://127.0.0.1:8787/healthz && [ -z "$(dpkg --audit 2>/dev/null)" ] || { echo "ไม่ผ่าน: ลงแล้วมีบางอย่างไม่ปกติ"; return 1; }
  g="$(bash "$HL/door.sh" guard 2>/dev/null | tail -n 1)"; case "$g" in 3|4) echo "ไม่ผ่าน: ทางเข้าของผู้ดูแลเปลี่ยนหลังลง"; return 1;; esac
  [ "$b" -le $((a / 10)) ] || { echo "ไม่ผ่าน: ยังลงไม่ครบ"; return 1; }; touch "$ST"; echo "ผ่าน: ลงอัปเดตของระบบแล้ว เกมไม่หยุด ทุกอย่างปกติ"
}
case "${1:-guard}" in set) put; same && echo "ตั้งให้ลงอัปเดตความปลอดภัยเองทุกคืนแล้ว $AT";; guard) guard;; now) now;; *) echo "คำสั่งต้องเป็น set guard หรือ now"; exit 2;; esac
