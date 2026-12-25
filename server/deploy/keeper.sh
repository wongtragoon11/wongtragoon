#!/usr/bin/env bash
# ผู้เฝ้าเครื่องเซิร์ฟเวอร์ไทย (รอบ 309 ผู้บงการสั่ง 25 ธ.ค. 2569 06:25 "ห้ามหลวม ... ถ้าเซิร์ฟเวอร์ล่มแล้วก็ตายดิ") รันด้วยสิทธิ์ root เป็นบริการ ipo-keeper แยกจากโปรแกรมเกม
# ก่อนรอบนี้: โปรแกรมปิดตัวระบบเปิดคืนให้ใน 2 วินาที แต่ โปรแกรมค้าง ทางเข้าเว็บ (Caddy) ดับ ฐานข้อมูลเสีย รุ่นใหม่เปิดไม่ขึ้น ต้องรอคนมากู้ทั้งหมด
# ทำอะไร: ถามเกมทุก 3 วินาทีว่ายังตอบไหม ถามผ่านทางเข้าเว็บทุก 9 วินาที ไม่ตอบ 3 ครั้งติดกันจึงกู้ ไล่จากเบาไปหนัก หายเมื่อไรหยุด: เริ่มใหม่ > พื้นที่ดิสก์ สิทธิ์ไฟล์ โปรแกรมอื่นยึดช่อง > ฐานข้อมูล > ถอยรุ่น > เปิดเครื่องใหม่ (ไม่เกินหนึ่งครั้งใน 6 ชั่วโมง)
# ไม่ลบข้อมูลผู้เล่น: ฐานข้อมูลเดิมถูกย้ายไปเก็บในโฟลเดอร์ broken-วันเวลา เสมอ
# ใครเฝ้ามัน: systemd ฆ่าแล้วเปิดใหม่เมื่อเงียบ 60 วินาที (WatchdogSec) และเซิร์ฟเวอร์เกมดูไฟล์ชีพจร state.json (server/src/kept.js)
# พักงาน: วางเวลาหมดอายุ (วินาทีแบบ epoch) ใน /run/ipo-keeper/hold งานติดตั้งทำให้เอง บริการที่ถูกสั่งหยุดด้วยมือรอ 5 นาทีจึงเปิดคืน
# ใช้: keeper.sh        เฝ้าตลอดไป (บริการ)     keeper.sh once   ตรวจและกู้หนึ่งรอบแล้วพิมพ์ผล (งานกู้จากข้างนอก rescue.sh)
# แก้ไฟล์นี้แล้วรัน: node --no-warnings server/test/t_keeper309.js และซ้อมกับระบบจริงด้วย node tools/drill.js
set -u; export LC_ALL=C; PATH="${KEEP_PATH:+$KEEP_PATH:}/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"; export PATH
CONF="${KEEP_CONF:-/etc/ipo-keeper.conf}"; if [ -f "$CONF" ]; then . "$CONF"; fi
RUN="${KEEP_RUN:-/run/ipo-keeper}"; DIR="${KEEP_DIR:-/var/lib/ipo-keeper}"; LIB="${KEEP_LIB:-/usr/local/lib/ipo-keeper}"; DATA="${KEEP_DATA:-/var/lib/ipo-thai}"; BK="${KEEP_BK:-/var/backups/ipo-thai}"; REPO="${KEEP_REPO:-/opt/ipo-thai/repo}"; NODE="${KEEP_NODE:-/opt/node22/bin/node}"; USR="${KEEP_USER-ipo}"
GAME="${KEEP_GAME:-ipo-thai}"; DOOR="${KEEP_DOOR:-caddy}"; HOST="${KEEP_HOST:-}"; GURL="${KEEP_GURL:-http://127.0.0.1:8787/healthz}"; DURL="${KEEP_DURL:-https://$HOST/healthz}"; DFILE="${KEEP_DFILE:-/etc/caddy/Caddyfile}"
EVERY="${KEEP_EVERY:-3}"; TMO="${KEEP_TMO:-3}"; TRIES="${KEEP_TRIES:-3}"; OFFWAIT="${KEEP_OFFWAIT:-300}"; SLOW="${KEEP_SLOW:-20}"; GOODSEC="${KEEP_GOODSEC:-600}"; WPCT="${KEEP_WPCT:-100}"; CALM="${KEEP_CALM:-20}"
if [ -n "${KEEP_DOPT+x}" ]; then read -r -a DOPT <<< "$KEEP_DOPT"; else DOPT=(--resolve "$HOST:443:127.0.0.1"); fi
mkdir -p "$RUN" "$DIR"; chmod 755 "$RUN" "$DIR"; exec 9> "$RUN/lock"; flock -n 9 || { echo "ผู้เฝ้าเครื่องทำงานอยู่แล้ว"; exit 0; }
NOW=0; BAD=0; BAD0=0; OK0=0; ROUND=0; FAILS=0; CODE=0; DBAD=0; DBAD0=0; DNEXT=0; DRC=0; NR=0; BLIP=0; MARKED=0; CERT=-1; DNS=-1; ENA=-1; EVJ=""; L=0; BOOT0=0; HOLD=0

now() { NOW="${EPOCHREALTIME/[^0-9]/}"; NOW=$((NOW / 1000)); }
say() { echo "$*"; }
prop() { systemctl show "$GAME" -p "$1" --value 2>/dev/null; }
pet() { [ -z "${NOTIFY_SOCKET:-}" ] || systemd-notify "$@" 2>/dev/null || true; }
as() { if [ -n "$USR" ] && [ "$(id -u)" = 0 ]; then runuser -u "$USR" -- "$@"; else "$@"; fi; }
freepct() { df --output=pcent "$DATA" 2>/dev/null | tail -n 1 | tr -dc 0-9 | { read -r p || true; echo $((100 - ${p:-0})); }; }
game_ok() { curl -fsS -o /dev/null --connect-timeout 2 -m "$TMO" "$GURL" 2>/dev/null; }
door_ok() { curl -fsS -o /dev/null --connect-timeout 3 -m "$TMO" ${DOPT[@]+"${DOPT[@]}"} "$DURL" 2>/dev/null; DRC=$?; return $DRC; }
load_ev() { EVJ="$(tail -n 8 "$DIR/events.log" 2>/dev/null | awk 'NF==3{printf "%s[%s,\"%s\",%s]",(n++?",":""),$1,$2,$3}')"; }
ev() { now; printf '%s %s %s\n' "$NOW" "$1" "$2" >> "$DIR/events.log"; if [ "$(wc -l < "$DIR/events.log")" -gt 400 ]; then tail -n 200 "$DIR/events.log" > "$DIR/events.tmp" && mv -f "$DIR/events.tmp" "$DIR/events.log"; fi; load_ev; say "กู้แล้ว $1 ผู้เล่นเข้าไม่ได้ $2 วินาที"; }
beat() {
  local up=0 box good=0; now; [ "$OK0" = 0 ] || up=$(((NOW - OK0) / 1000)); read -r box _ < /proc/uptime; [ ! -d "$DIR/good/server" ] || good=1
  printf '{"v":309,"at":%s,"up":%s,"box":%s,"door":%s,"cert":%s,"dns":%s,"good":%s,"bad":%s,"hold":%s,"on":%s,"ev":[%s]}\n' "$NOW" "$up" "${box%.*}" "$((DBAD > 0 ? 0 : 1))" "$CERT" "$DNS" "$good" "$FAILS" "$HOLD" "$ENA" "$EVJ" > "$RUN/state.tmp" && mv -f "$RUN/state.tmp" "$RUN/state.json"; pet WATCHDOG=1
}
held() { local u=0; HOLD=0; [ -f "$RUN/hold" ] || return 1; read -r u < "$RUN/hold" || true; case "$u" in ''|*[!0-9]*) return 1;; esac; now; [ "$u" -gt $((NOW / 1000)) ] || return 1; HOLD=1; }
secs() { echo $(($1 * WPCT / 100 + 1)); }
# รอจนเกมตอบ เปิดไม่ขึ้นแล้วบอกเหตุด้วยรหัส 91 ถึง 94 ไม่ต้องรอครบเวลา
wait_game() { local e=$((SECONDS + $(secs "$1"))) c; while [ "$SECONDS" -lt "$e" ]; do game_ok && return 0; c="$(prop ExecMainStatus)"; case "$c" in 91|92|93|94) if [ "$(prop SubState)" != running ]; then CODE="$c"; return 2; fi;; esac; sleep .4; done; return 1; }
again() { systemctl reset-failed "$GAME" 2>/dev/null; timeout 60 systemctl restart "$GAME" >/dev/null 2>&1; wait_game "$1"; }
won() { now; ev "$1" $(((NOW - BAD0 + 999) / 1000)); BAD=0; ROUND=0; FAILS=0; OK0=$NOW; MARKED=0; BLIP=0; NR="$(prop NRestarts)"; NR="${NR:-0}"; pet WATCHDOG_USEC=60000000; }

# พื้นที่ดิสก์เหลือน้อย: ลบเฉพาะของที่ลบได้ ไม่แตะฐานข้อมูล และเหลือไฟล์สำรองอย่างน้อย 5 วันเสมอ
room() {
  local k; say "พื้นที่ดิสก์เหลือ $(freepct) เปอร์เซ็นต์ เก็บกวาด"; journalctl --vacuum-size=80M >/dev/null 2>&1; apt-get clean >/dev/null 2>&1; find "$BK" -maxdepth 1 \( -name '*.tmp' -o -name 'offsite-tmp.db*' \) -mmin +120 -delete 2>/dev/null; find "$BK" -maxdepth 1 -name daily-tmp -mmin +120 -exec rm -rf {} + 2>/dev/null
  find "$DATA" -maxdepth 1 -type d -name 'broken-*' 2>/dev/null | sort -r | tail -n +2 | while read -r k; do rm -rf "$k"; done; for k in game money items realm; do find "$BK" -maxdepth 1 -name "$k-*.db.gz" 2>/dev/null | sort -r | tail -n +6 | while read -r f; do rm -f "$f"; done; done; say "เหลือ $(freepct) เปอร์เซ็นต์"
}
# พื้นฐานที่ทำให้เปิดไม่ขึ้น: ดิสก์เต็ม ไฟล์กลายเป็นของผู้ใช้อื่น โปรแกรมอื่นยึดช่องของเกม
ground() {
  local p port; timeout 60 systemctl stop "$GAME" >/dev/null 2>&1; if [ "$CODE" = 93 ] || [ "$(freepct)" -lt 12 ]; then room; fi
  if [ -n "$USR" ] && [ "$(id -u)" = 0 ]; then chown -h "$USR:$USR" "$DATA"; chmod u+rwx "$DATA"; find "$DATA" -maxdepth 1 -type f ! -user "$USR" -exec chown -h "$USR:$USR" {} +; fi; find "$DATA" -maxdepth 1 -type f ! -perm -u+rw -exec chmod u+rw {} +
  port="${GURL#*://*:}"; port="${port%%/*}"; for p in $(ss -ltnpH "sport = :$port" 2>/dev/null | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do say "โปรแกรมเลข $p ยึดช่องของเกมอยู่ ปิดให้"; kill -9 "$p" 2>/dev/null; done
}
# ฐานข้อมูลเสียหรือหาย: ตรวจซ้ำสองครั้งตอนบริการหยุดแล้ว ไม่แน่ใจไม่แตะ ไฟล์เดิมย้ายเก็บเสมอ
dbck() { as timeout 600 "$NODE" --no-warnings "$LIB/heal.js" check "$DATA" "$BK" 2>/dev/null; }
heal_db() {
  local a b o s z need; timeout 60 systemctl stop "$GAME" >/dev/null 2>&1; a="$(dbck)"; case "$a" in
    bad|missing) sleep 1; b="$(dbck)"; [ "$b" = "$a" ] || { say "ตรวจฐานข้อมูลสองครั้งไม่ตรงกัน $a $b ไม่แตะ"; return 1; };;
    ok) [ "$CODE" = 91 ] || return 1;; # เกมอ่านแล้วเจอว่าเสียทั้งที่ตรวจผ่าน: สร้างใหม่จากไฟล์เดิม ส่วนที่ดีได้กลับมาครบทุกแถว
    *) say "ตรวจฐานข้อมูลได้ว่า ${a:-ตรวจไม่ได้} ไม่แตะ"; return 1;; esac
  z="$(stat -c %s "$DATA/game.db" 2>/dev/null || echo 0)"; need=$(((z > 900000000 ? z : 900000000) / 1024 * 5 / 2)); [ "$(df --output=avail "$DATA" | tail -n 1 | tr -dc 0-9)" -gt "$need" ] || room
  say "ฐานข้อมูล $a กำลังกู้"; o="$(as timeout 1500 "$NODE" --no-warnings "$LIB/heal.js" fix "$DATA" "$BK" 2>&1 | tail -n 1)"; case "$o" in '{"ok":1,'*) ;; *) say "กู้ฐานข้อมูลไม่สำเร็จ $o"; return 1;; esac
  s="$DATA/broken-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$s"; for b in game.db game.db-wal game.db-shm game.db-journal; do [ ! -e "$DATA/$b" ] || mv "$DATA/$b" "$s/"; done; mv "$DATA/game.db.new" "$DATA/game.db"; if [ -n "$USR" ] && [ "$(id -u)" = 0 ]; then chown "$USR:$USR" "$DATA/game.db"; chown -R "$USR:$USR" "$s"; fi; sync
  find "$DATA" -maxdepth 1 -type d -name 'broken-*' | sort -r | tail -n +3 | while read -r b; do rm -rf "$b"; done; CODE=0; say "กู้ฐานข้อมูลแล้ว $o"
}
# รุ่นที่ทำงานดีเกิน 10 นาทีเก็บไว้หนึ่งชุด รุ่นปัจจุบันเปิดไม่ขึ้นให้เอาชุดนั้นกลับมา ชุดที่พังเก็บไว้ดูเหตุ
same() { cmp -s "$DIR/good/firebase.rules" "$REPO/firebase.rules" && diff -rq "$DIR/good/server" "$REPO/server" >/dev/null 2>&1; }
keep_code() { [ -f "$REPO/server/src/server.js" ] || return 0; if [ -d "$DIR/good/server" ] && same; then return 0; fi; rm -rf "$DIR/good.new"; mkdir -p "$DIR/good.new" && cp -a "$REPO/server" "$REPO/firebase.rules" "$DIR/good.new/" && { rm -rf "$DIR/good.old"; [ ! -d "$DIR/good" ] || mv "$DIR/good" "$DIR/good.old"; mv "$DIR/good.new" "$DIR/good"; rm -rf "$DIR/good.old"; say "เก็บรุ่นนี้เป็นรุ่นที่ใช้ได้แล้ว"; }; }
back_code() {
  [ -f "$DIR/good/server/src/server.js" ] || return 1; if same; then return 1; fi; say "ถอยกลับรุ่นที่ใช้ได้ล่าสุด"; timeout 60 systemctl stop "$GAME" >/dev/null 2>&1; rm -rf "$DIR/bad-code"; mkdir -p "$DIR/bad-code"; mv "$REPO/server" "$DIR/bad-code/" 2>/dev/null; cp -a "$REPO/firebase.rules" "$DIR/bad-code/" 2>/dev/null; cp -a "$DIR/good/server" "$REPO/server" && cp -a "$DIR/good/firebase.rules" "$REPO/firebase.rules"
}
reboot_box() {
  local last=0 box; read -r box _ < /proc/uptime; [ ! -f "$DIR/reboot.at" ] || read -r last < "$DIR/reboot.at" || true; now; if [ "${box%.*}" -lt 900 ] || [ $((NOW / 1000 - ${last:-0})) -lt 21600 ]; then return 1; fi; echo $((NOW / 1000)) > "$DIR/reboot.at"; say "ทุกวิธีไม่หาย เปิดเครื่องใหม่"; sync
  if [ -n "${KEEP_REBOOT:-}" ]; then $KEEP_REBOOT; return 1; fi; systemctl reboot; sleep 90; echo b > /proc/sysrq-trigger
}

heal_game() {
  local st sub pid why s box; st="$(prop ActiveState)"; sub="$(prop SubState)"; CODE="$(prop ExecMainStatus)"; pid="$(prop MainPID)"; CODE="${CODE:-0}"
  if [ "$st" = inactive ]; then s="$(prop InactiveEnterTimestampMonotonic)"; read -r box _ < /proc/uptime; [ $((${box%.*} - ${s:-0} / 1000000)) -ge "$OFFWAIT" ] || return 1; why=off; elif [ "$sub" = running ]; then s="$(prop ExecMainStartTimestampMonotonic)"; read -r box _ < /proc/uptime; if [ $((${box%.*} - ${s:-0} / 1000000)) -ge $((10 * WPCT / 100)) ]; then why=hang; else why=crash; fi; else why=crash; fi # เปิดแล้วล้มวนก็เห็นว่ารันอยู่ได้ชั่วครู่ ไม่ใช่ค้าง
  ROUND=$((ROUND + 1)); say "เกมไม่ตอบ $why สถานะ $st $sub รหัส $CODE รอบ $ROUND"; pet WATCHDOG_USEC=2400000000
  if [ "$why" = hang ]; then
    s="$(timeout 5 "$NODE" "$LIB/hangwhy.js" "$pid" 2>/dev/null | head -c 900)"; say "โปรแกรมค้างที่ ${s:-อ่านไม่ได้}"; [ -z "$s" ] || { printf '%s %s\n' "$(date +%F_%T)" "$s" >> "$DIR/hang.log"; }
    systemctl kill -s KILL "$GAME" 2>/dev/null; wait_game 8 && { won hang; return 0; }; fi
  case "$CODE" in 91|92) ;; *) again 20 && { won "$why"; return 0; };; esac
  case "$CODE" in 91|92) ;; *) ground; again 20 && { won ground; return 0; };; esac
  heal_db && again 90 && { won db; return 0; }
  back_code && again 20 && { won code; return 0; }
  again 5 && { won "$why"; return 0; }
  FAILS=$((FAILS + 1)); [ "$ROUND" -lt 2 ] || reboot_box; pet WATCHDOG_USEC=60000000; return 1
}
heal_door() {
  local k; say "ทางเข้าเว็บไม่ตอบ รหัส $DRC"; pet WATCHDOG_USEC=300000000
  for k in 1 2; do
    if [ "$k" = 2 ]; then if [ -f "$DIR/Caddyfile" ] && ! cmp -s "$DIR/Caddyfile" "$DFILE"; then cp -f "$DFILE" "$DIR/Caddyfile.bad" 2>/dev/null; cat "$DIR/Caddyfile" > "$DFILE"; chmod 644 "$DFILE"; fi; ufw allow 80/tcp >/dev/null 2>&1; ufw allow 443/tcp >/dev/null 2>&1; fi
    systemctl reset-failed "$DOOR" 2>/dev/null; timeout 60 systemctl restart "$DOOR" >/dev/null 2>&1; local e=$((SECONDS + $(secs 12))); while [ "$SECONDS" -lt "$e" ]; do door_ok && { now; ev door $(((NOW - DBAD0 + 999) / 1000)); DBAD=0; DNEXT=0; FAILS=0; pet WATCHDOG_USEC=60000000; return 0; }; sleep .4; done
  done; FAILS=$((FAILS + 1)); now; DNEXT=$((NOW + (FAILS > 5 ? 300000 : 30000 * FAILS))); pet WATCHDOG_USEC=60000000; return 1
}
# งานช้าทุก 1 นาที: โปรแกรมปิดตัวแล้วระบบเปิดคืนเอง พื้นที่ดิสก์ เก็บรุ่นที่ดี   ทุกชั่วโมง: ใบรับรอง ชื่อเว็บ ตั้งให้เปิดเองหลังเครื่องเปิดใหม่ นาฬิกา
slow() {
  local n u d; n="$(prop NRestarts)"; n="${n:-0}"; if [ "$n" -gt "$NR" ]; then ev crash "${BLIP:-0}"; BLIP=0; fi; NR="$n"; [ "$(freepct)" -ge 12 ] || room; now; echo "$NOW" > "$DIR/alive"
  if [ "$MARKED" = 0 ] && [ "$OK0" != 0 ] && [ $((NOW - OK0)) -ge $((GOODSEC * 1000)) ]; then keep_code; MARKED=1; fi
  if [ $((L / SLOW % 60)) = 1 ] || [ "$ENA" = -1 ]; then
    ENA=1; for u in "$GAME" "$DOOR" ipo-keeper; do [ "$(systemctl is-enabled "$u" 2>/dev/null)" = enabled ] || { systemctl enable "$u" >/dev/null 2>&1; [ "$(systemctl is-enabled "$u" 2>/dev/null)" = enabled ] || ENA=0; }; done
    if [ -n "$HOST" ]; then d="$(timeout 8 openssl s_client -connect 127.0.0.1:443 -servername "$HOST" </dev/null 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)"; if [ -n "$d" ]; then CERT=$((($(date -d "$d" +%s) - NOW / 1000) / 86400)); if [ "$CERT" -lt 20 ] && [ -z "$(find "$DIR/cert.at" -mmin -1200 2>/dev/null)" ]; then : > "$DIR/cert.at"; say "ใบรับรองเหลือ $CERT วัน เริ่มทางเข้าเว็บใหม่ให้ต่ออายุ วันละครั้ง"; systemctl restart "$DOOR" >/dev/null 2>&1; fi; fi; if timeout 8 getent ahostsv4 "$HOST" >/dev/null 2>&1; then DNS=1; else DNS=0; fi; fi
    [ "$(timedatectl show -p NTPSynchronized --value 2>/dev/null)" != no ] || systemctl restart systemd-timesyncd >/dev/null 2>&1
  fi
}
# เพิ่งเริ่มไม่ถึง 20 วินาทีให้โอกาสก่อน แต่ถ้าดับรวมเกิน 45 วินาทีแล้วไม่รอ (เปิดแล้วล้มวนก็เข้าข้อนี้)
fresh() { local s box; [ "$(prop SubState)" = running ] || return 1; now; [ $((NOW - BAD0)) -lt $((45000 * WPCT / 100)) ] || return 1; s="$(prop ExecMainStartTimestampMonotonic)"; read -r box _ < /proc/uptime; [ $((${box%.*} - ${s:-0} / 1000000)) -lt $((CALM * WPCT / 100)) ]; }
look() {
  if game_ok; then
    now; if [ "$BAD" -gt 0 ]; then BLIP=$(((NOW - BAD0 + 999) / 1000)); fi; BAD=0; ROUND=0; if [ "$OK0" = 0 ]; then OK0=$NOW; if [ "$BOOT0" != 0 ]; then ev boot $(((NOW - BOOT0 + 999) / 1000)); BOOT0=0; fi; fi
    if [ "$DBAD" -gt 0 ] || [ $((L % 3)) = 0 ]; then if door_ok; then DBAD=0; else now; [ "$DBAD" -gt 0 ] || DBAD0=$NOW; DBAD=$((DBAD + 1)); if [ "$DBAD" -ge "$TRIES" ] && [ "$NOW" -ge "$DNEXT" ]; then heal_door; fi; fi; fi
  else now; [ "$BAD" -gt 0 ] || BAD0=$NOW; BAD=$((BAD + 1)); OK0=0; MARKED=0; if [ "$BAD" -ge "$TRIES" ] && ! fresh; then heal_game; fi; fi
}

load_ev; B="$(cat /proc/sys/kernel/random/boot_id)"; if [ -f "$DIR/boot_id" ] && [ "$(cat "$DIR/boot_id")" != "$B" ]; then BOOT0="$(cat "$DIR/alive" 2>/dev/null || echo 0)"; fi; echo "$B" > "$DIR/boot_id"; NR="$(prop NRestarts)"; NR="${NR:-0}"
if [ "${1:-}" = once ]; then
  TRIES=1; CALM=0; for _ in 1 2 3; do look; [ "$BAD" = 0 ] || continue; L=0; look; [ "$DBAD" != 0 ] || break; done; beat; if [ "$BAD" = 0 ]; then say "เกมตอบแล้ว"; else say "เกมยังไม่ตอบ"; fi; if [ "$DBAD" = 0 ] && [ "$BAD" = 0 ]; then say "ทางเข้าเว็บตอบแล้ว"; exit 0; fi; say "ทางเข้าเว็บยังไม่ตอบ"; exit 1; fi
say "ผู้เฝ้าเครื่องเริ่มทำงาน"; pet READY=1; beat
while :; do
  L=$((L + 1)); if held; then BAD=0; DBAD=0; OK0=0; else look; if [ $((L % SLOW)) = 1 ] && [ "$BAD" = 0 ]; then slow; fi; fi
  if [ $((L % 4)) = 1 ] || [ "$BAD" -gt 0 ] || [ "$DBAD" -gt 0 ]; then beat; fi; if [ "$BAD" -gt 0 ] || [ "$DBAD" -gt 0 ]; then sleep 1; else sleep "$EVERY"; fi
done
