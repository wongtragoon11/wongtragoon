#!/usr/bin/env bash
# ทางเข้าของผู้ดูแลเครื่องเซิร์ฟเวอร์ไทย (รอบ 316 ผู้บงการสั่ง 25 ธ.ค. 2569 11:59) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root
# ก่อนรอบนี้เข้าดูแลเครื่องด้วยรหัสผ่านผ่านอินเทอร์เน็ต ตั้งแต่รอบนี้เข้าได้ด้วยกุญแจเท่านั้น คนที่ต่อถี่ถูกกั้นที่ไฟร์วอลล์ก่อนถึงโปรแกรม
# ใช้: door.sh add    ใส่กุญแจ (PUB = กุญแจสาธารณะ) ยังไม่ปิดรหัสผ่าน
#      door.sh lock   ปิดรหัสผ่าน และตั้งเวลาเปิดคืนเองใน HOLD วินาที ต้องมีคนเข้าใหม่ด้วยกุญแจแล้วสั่ง keep จึงอยู่ถาวร
#      door.sh keep   ยืนยัน      door.sh undo   เปิดรหัสผ่านคืน      door.sh look   รายละเอียดของเครื่อง ห้ามพิมพ์ลงบันทึกงานเพราะคลังเปิดสาธารณะ
#      door.sh guard  ผู้เฝ้าเครื่องเรียกทุกชั่วโมง ตรวจแล้วซ่อม พิมพ์ตัวเลขเดียว: 0 ยังไม่ได้ล็อก  1 ปกติ  2 ถูกเปลี่ยนและตั้งคืนแล้ว  3 ตั้งคืนไม่ได้  4 เปิดรหัสผ่านคืนเองเพราะไม่มีใครเข้าด้วยกุญแจได้นาน
# กันล็อกตัวเองออก 3 ชั้น: หนึ่ง ค่าตั้งที่ผิดหรือไม่มีผลจริง ไม่ถูกใช้  สอง ไม่มีใครยืนยันด้วยกุญแจใน 5 นาที เปิดคืนเอง แม้เครื่องเปิดใหม่ระหว่างนั้น  สาม ไม่มีใครเข้าด้วยกุญแจได้ 14 วัน (ปกติงานสำรองเข้าทุกวัน) เปิดคืนเอง
# แก้ไฟล์นี้แล้วรัน: node --no-warnings server/test/t_door316.js แล้วซ้อมกับระบบจริงด้วย node tools/drill.js
set -u; export LC_ALL=C; PATH="${DOOR_PATH:+$DOOR_PATH:}/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"; export PATH; umask 077
ACT="${1:-look}"; HOLD="${HOLD:-300}"; IDLE="${DOOR_IDLE:-14}"; SC="${DOOR_ETC:-/etc/ssh}"; SD="$SC/sshd_config.d"; RH="${DOOR_HOME:-/root}"; D="${DOOR_DIR:-/var/lib/ipo-door}"; UD="${DOOR_UNITS:-/etc/systemd/system}"
C="$SD/00-ipo-door.conf"; AK="$RH/.ssh/authorized_keys"; T=ipo-door-undo; mkdir -p "$D" 2>/dev/null; [ -n "${DOOR_ETC:-}" ] || mkdir -p -m 755 /run/sshd

# ค่าแรกที่ sshd อ่านเจอคือค่าที่ใช้ ชื่อไฟล์จึงขึ้นต้นด้วย 00   AuthenticationMethods กันทุกทางที่ไม่ใช่กุญแจ แม้มีเงื่อนไข Match เปิดรหัสผ่านไว้ที่อื่น
conf() {
  echo "# ipo door, written by server/deploy/door.sh. Do not edit: the keeper puts it back every hour. How to open it again: end of server/README.md"
  if [ "$1" = shut ]; then printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\nAuthenticationMethods publickey\n'; else printf 'PasswordAuthentication yes\nPermitRootLogin yes\n'; fi
  printf 'PubkeyAuthentication yes\nMaxAuthTries 3\nLoginGraceTime 30\nMaxStartups 10:30:60\nPerSourceMaxStartups 4\nX11Forwarding no\nAllowAgentForwarding no\nAllowTcpForwarding no\nAllowStreamLocalForwarding no\nPermitTunnel no\nPermitUserEnvironment no\n'
}
# เขียนค่าตั้ง แล้วให้ sshd ตรวจทั้งชุด ผิดคืนของเดิมทันที โปรแกรมที่ทำงานอยู่ยังไม่อ่านจนกว่าจะสั่ง again
put() { rm -f "$D/was"; if [ -f "$C" ]; then cp -p "$C" "$D/was"; fi; conf "$1" > "$C.new" && mv -f "$C.new" "$C" && sshd -t 2>/dev/null && return 0; back; return 1; }
back() { rm -f "$C.new"; if [ -f "$D/was" ]; then cp -p "$D/was" "$C"; else rm -f "$C"; fi; }
again() { systemctl reload-or-restart ssh >/dev/null 2>&1 || systemctl restart ssh >/dev/null 2>&1; }
# ถามโปรแกรมที่ทำงานอยู่จริงว่ารับการยืนยันตัวแบบไหนบ้าง (ต่อจากในเครื่อง ไม่ผ่านไฟร์วอลล์)   ให้เวลาโปรแกรมอ่านค่าใหม่ไม่เกิน 5 วินาที
offers() { ssh -F /dev/null -p "${DOOR_PORT:-22}" -o BatchMode=yes -o PubkeyAuthentication=no -o PreferredAuthentications=none -o ConnectTimeout=5 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR root@127.0.0.1 true 2>&1 | sed -n 's/.*Permission denied (\([a-z,-]*\)).*/\1/p' | tail -n 1; }
shut_now() { local i; for i in 1 2 3 4 5 6 7 8 9 10; do [ "$(offers)" != publickey ] || return 0; sleep "${DOOR_NAP:-0.5}"; done; return 1; }
# ค่าที่มีผลจริงหลังรวมทุกไฟล์และทุกเงื่อนไข ทั้งกับ root และบัญชีอื่น
tight() {
  local u t l; for u in root nobody; do t="$(sshd -T -C "user=$u,host=x,addr=203.0.113.9" 2>/dev/null)" || return 1
    for l in 'passwordauthentication no' 'kbdinteractiveauthentication no' 'authenticationmethods publickey' 'pubkeyauthentication yes'; do grep -qx "$l" <<< "$t" || return 1; done
    grep -qxE 'permitrootlogin (without-password|prohibit-password)' <<< "$t" && grep -qE '^authorizedkeysfile .*\.ssh/authorized_keys( |$)' <<< "$t" || return 1; done
}
# กุญแจของเราอยู่ในไฟล์ที่ sshd อ่าน และไม่มีใครอื่นเขียนไฟล์นั้นได้ (ไม่อย่างนั้น sshd ไม่รับกุญแจ)
keyed() { local p; [ -s "$D/key" ] && [ -f "$AK" ] && grep -qxF -- "$(cat "$D/key")" "$AK" || return 1; for p in "$RH" "$RH/.ssh" "$AK"; do [ -O "$p" ] && [ -z "$(find "$p" -maxdepth 0 -perm /022 2>/dev/null)" ] || return 1; done; }
setkey() { [ -s "$D/key" ] || return 1; mkdir -p "$RH/.ssh"; chmod go-w "$RH"; chmod 700 "$RH/.ssh"; touch "$AK"; { grep -v ' ipo-door$' "$AK"; cat "$D/key"; } > "$AK.new"; chmod 600 "$AK.new"; mv -f "$AK.new" "$AK"; }
# ไฟร์วอลล์กั้นที่อยู่ที่ต่อเกิน 5 ครั้งใน 30 วินาที   ไฟร์วอลล์ถูกปิดอยู่ไม่แตะ (อาจมีคนปิดไว้โดยตั้งใจ)
wall() { local s; s="$(ufw status 2>/dev/null)"; case "$s" in *"Status: active"*) ;; *) return 0;; esac; ! grep -qE '^(22|22/tcp|OpenSSH)( \(v6\))? +ALLOW( IN)? +Anywhere' <<< "$s" && grep -qE '^22/tcp +LIMIT( IN)? +Anywhere' <<< "$s"; }
fixwall() { local r; ufw limit 22/tcp >/dev/null 2>&1; for r in OpenSSH 22; do ufw delete allow "$r" >/dev/null 2>&1; done; }
good() { tight && keyed && wall && [ "$(offers)" = publickey ]; }

# เปิดคืนเอง: เป็นบริการของระบบ ไม่พึ่งสายที่ต่ออยู่ และตั้งให้เริ่มเองหลังเครื่องเปิดใหม่ ไฟดับกลางทางจึงยังเปิดคืน
arm() {
  conf open > "$D/open.conf"
  printf '[Unit]\nDescription=ipo door: allow the password again unless confirmed\n[Service]\nType=oneshot\nExecStart=/bin/sh -c "cp -f %s/open.conf %s || rm -f %s; rm -f %s/on; systemctl reload-or-restart ssh; systemctl disable %s.timer"\n' "$D" "$C" "$C" "$D" "$T" > "$UD/$T.service"
  printf '[Unit]\nDescription=ipo door: time left to confirm\n[Timer]\nOnActiveSec=%s\nAccuracySec=1s\n[Install]\nWantedBy=timers.target\n' "$HOLD" > "$UD/$T.timer"
  chmod 644 "$UD/$T.service" "$UD/$T.timer"; systemctl daemon-reload; systemctl enable "$T.timer" >/dev/null 2>&1; systemctl restart "$T.timer" >/dev/null 2>&1; [ "$(systemctl is-active "$T.timer" 2>/dev/null)" = active ] && [ "$(systemctl is-enabled "$T.timer" 2>/dev/null)" = enabled ]
}
disarm() { systemctl disable --now "$T.timer" >/dev/null 2>&1; rm -f "$UD/$T.service" "$UD/$T.timer"; systemctl daemon-reload; }

add() {
  [[ "${PUB:-}" =~ ^ssh-ed25519\ [A-Za-z0-9+/]{68}\ ipo-door$ ]] || { echo "กุญแจสาธารณะผิดรูป ไม่ใส่"; return 1; }
  echo "restrict $PUB" > "$D/key"; setkey; keyed || { echo "ใส่กุญแจไม่สำเร็จ"; return 1; }
  touch "$D/last"; echo "ใส่กุญแจแล้ว ยังไม่ปิดรหัสผ่าน"
}
lock() {
  keyed || setkey; keyed || { echo "ยังไม่มีกุญแจบนเครื่อง ไม่ปิดรหัสผ่าน"; return 1; }
  put shut || { echo "ค่าตั้งของเครื่องมีที่ผิดอยู่ ไม่ปิดรหัสผ่าน"; return 1; }
  tight || { back; echo "มีค่าตั้งอื่นมีผลก่อนของเรา ไม่ปิดรหัสผ่าน"; return 1; }
  arm || { back; disarm; echo "ตั้งเวลาเปิดคืนเองไม่ได้ ไม่ปิดรหัสผ่าน"; return 1; }
  again; shut_now || { undo >/dev/null; echo "โปรแกรมไม่ใช้ค่าใหม่ เปิดรหัสผ่านคืนแล้ว"; return 1; }
  wall || fixwall; echo "ปิดรหัสผ่านแล้ว ไม่มีใครยืนยันด้วยกุญแจใน $HOLD วินาที จะเปิดคืนเอง"
}
keep() { disarm; if [ -f "$C" ] && tight && shut_now; then date +%s > "$D/on"; touch "$D/last"; rm -f "$D/fails" "$D/idle"; echo "ยืนยันแล้ว เข้าได้ด้วยกุญแจเท่านั้น"; return 0; fi; echo "เปิดคืนไปก่อนแล้ว ยังไม่ได้ล็อก"; return 1; }
undo() { rm -f "$D/on" "$D/fails"; disarm; put open; again; echo "เปิดรหัสผ่านคืนแล้ว"; }
guard() {
  local n; [ -f "$D/on" ] || { if [ -f "$D/idle" ]; then echo 4; else echo 0; fi; return 0; }
  [ -f "$D/last" ] || touch "$D/last"; if [ -n "$(find "$D/last" -maxdepth 0 -mmin +$((IDLE * 1440)))" ]; then undo >/dev/null; : > "$D/idle"; echo 4; return 0; fi
  if good; then rm -f "$D/fails"; echo 1; return 0; fi
  n="$(cat "$D/fails" 2>/dev/null)"; case "$n" in ''|*[!0-9]*) n=0;; esac; [ "$n" -lt 3 ] || { echo 3; return 0; } # ซ่อมไม่หาย 3 ครั้งหยุดซ่อม (กฎเหล็กข้อ 27)
  keyed || setkey; wall || fixwall; if keyed && put shut; then again; shut_now; fi
  if good; then rm -f "$D/fails"; echo 2; else echo $((n + 1)) > "$D/fails"; echo 3; fi
}
look() {
  echo "ล็อกเมื่อ $(cat "$D/on" 2>/dev/null || echo -) เปิดคืนเองเพราะไม่มีคนเข้า $([ -f "$D/idle" ] && echo 1 || echo 0) ซ่อมไม่หาย $(cat "$D/fails" 2>/dev/null || echo 0) เข้าด้วยกุญแจล่าสุด $(stat -c %y "$D/last" 2>/dev/null | cut -c1-16)"
  echo "ระบบ $(sed -n 's/^PRETTY_NAME=//p' /etc/os-release) openssh $(dpkg-query -W -f='${Version}' openssh-server 2>/dev/null) ssh.socket $(systemctl is-active ssh.socket) ssh.service $(systemctl is-active ssh.service) เปิดเครื่องมา $(uptime -p)"
  echo "โปรแกรมรับการเข้าแบบ: $(offers)"; echo "-- ค่าที่มีผล"; sshd -T -C user=root,host=x,addr=203.0.113.9 2>&1 | grep -E '^(port|listenaddress|permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication|authenticationmethods|authorizedkeysfile|maxauthtries|logingracetime|maxstartups|persourcemaxstartups|usepam|permitemptypasswords|allowtcpforwarding|x11forwarding|subsystem) '
  echo "-- ไฟล์ค่าตั้ง"; ls -l --time-style=+%F "$SC" "$SD"; grep -nE '^[[:space:]]*(Include|Match|PasswordAuthentication|PermitRootLogin|AuthenticationMethods|KbdInteractive|ChallengeResponse|AuthorizedKeys)' "$SC/sshd_config" "$SD"/*.conf
  echo "-- บัญชีที่ตั้งรหัสผ่านไว้ $(awk -F: '$2!="" && $2 !~ /^[!*]/{printf "%s ",$1}' /etc/shadow) บัญชีสิทธิ์สูงสุด $(awk -F: '$3==0{printf "%s ",$1}' /etc/passwd) บัญชีที่เข้าได้ $(awk -F: '$7 !~ /(nologin|false|sync)$/{printf "%s ",$1}' /etc/passwd) กลุ่ม sudo $(getent group sudo | cut -d: -f4)"
  echo "-- กุญแจที่วางไว้ (ไม่พิมพ์ตัวกุญแจ)"; awk -F: '{print $6}' /etc/passwd | sort -u | while read -r h; do for f in "$h/.ssh/authorized_keys" "$h/.ssh/authorized_keys2"; do [ ! -f "$f" ] || { echo "$f $(stat -c '%U %a %y' "$f" | cut -c1-26)"; sed -E 's/AAAA[A-Za-z0-9+\/=]+/KEY/; /^#|^$/d' "$f" | cut -c1-160; }; done; done
  echo "-- ไฟร์วอลล์"; ufw status verbose 2>&1 | head -n 30; echo "-- ช่องที่รับจากภายนอก"; ss -Hltnup 2>/dev/null | awk '$5 !~ /^(127\.|\[::1\])/{print $1,$5,$7}' | cut -c1-140
  echo "-- เข้าสำเร็จ 10 วัน (วัน ชั่วโมง นาที วิธี บัญชี ที่อยู่)"; journalctl _COMM=sshd --since "-10 days" --no-pager -o short-iso 2>/dev/null | sed -nE 's/^([0-9T:-]{16}).*Accepted ([a-z/-]+) for ([^ ]+) from ([^ ]+) .*/\1 \2 \3 \4/p' | tail -n 400
  echo "-- เดารหัสไม่สำเร็จต่อวัน"; journalctl _COMM=sshd --since "-10 days" --no-pager -o short-iso 2>/dev/null | grep -E 'Failed password|Invalid user|Connection closed by (authenticating|invalid) user' | cut -c1-10 | uniq -c | tail -n 12
  echo "-- อัปเดตที่ค้าง $(apt list --upgradable 2>/dev/null | grep -c /) ด้านความปลอดภัย $(apt list --upgradable 2>/dev/null | grep -c -- -security) อัปเดตเอง $(systemctl is-active unattended-upgrades) ต้องเปิดเครื่องใหม่ $([ -f /var/run/reboot-required ] && echo 1 || echo 0)"
  echo "-- ตัวอัปเดตเอง"; cat /etc/apt/apt.conf.d/20auto-upgrades /etc/apt/apt.conf.d/10periodic 2>/dev/null | sort -u; grep -hvE '^[[:space:]]*(//|$)' /etc/apt/apt.conf.d/50unattended-upgrades 2>/dev/null | tr -s ' \n' ' '; echo; systemctl list-timers 'apt-*' --all --no-pager 2>/dev/null | head -n 4 | cut -c1-150; ls -l --time-style=+%F_%H:%M /var/lib/apt/periodic /var/log/unattended-upgrades 2>/dev/null | awk '{print $6,$7}'; tail -n 12 /var/log/unattended-upgrades/unattended-upgrades.log 2>/dev/null | cut -c1-300
  echo "เวลาเครื่อง $(date +%F_%H:%M_%Z) แกนระบบที่ใช้ $(uname -r) ที่ลงไว้ $(ls /boot/vmlinuz-* 2>/dev/null | sed 's/.*vmlinuz-//' | tr '\n' ' ') หยุดไว้ $(apt-mark showhold | tr '\n' ' ') needrestart $(dpkg-query -W -f='${Version}' needrestart 2>/dev/null) $(grep -hE '^[^#]*restart' /etc/needrestart/needrestart.conf /etc/needrestart/conf.d/*.conf 2>/dev/null | tr '\n' ' ')"
  echo "-- อัปเดตด้านความปลอดภัยที่ค้าง"; apt list --upgradable 2>/dev/null | grep -- -security | sed 's/\/.* \(\S*\) \S* \[upgradable from: \(.*\)\]/ \2 > \1/' | cut -c1-90 | paste -sd'|' | fold -w 900
  echo "-- บริการและงานตามเวลาที่ไม่ได้มาจากแพ็กเกจ"; for f in /etc/systemd/system/*.service /etc/systemd/system/*.timer /etc/systemd/system/*.path /etc/cron.d/* /etc/cron.daily/* /etc/cron.hourly/* /var/spool/cron/crontabs/* /etc/profile.d/* /etc/ld.so.preload; do [ -f "$f" ] || continue; dpkg -S "$f" >/dev/null 2>&1 || ls -l --time-style=+%F "$f" | awk '{print $6,$7,$8,$9}'; done
}
case "$ACT" in add|lock|keep|undo|guard|look) "$ACT";; *) echo "คำสั่งต้องเป็น add lock keep undo guard หรือ look"; exit 2;; esac
