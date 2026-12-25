#!/usr/bin/env bash
# ผู้เฝ้าเครื่องเซิร์ฟเวอร์ไทย (รอบ 309 ผู้บงการสั่ง 25 ธ.ค. 2569 06:25 "ห้ามหลวม ... ถ้าเซิร์ฟเวอร์ล่มแล้วก็ตายดิ") รันด้วยสิทธิ์ root เป็นบริการ ipo-keeper แยกจากโปรแกรมเกม
# ก่อนรอบนี้: โปรแกรมปิดตัวระบบเปิดคืนให้ใน 2 วินาที แต่ โปรแกรมค้าง ทางเข้าเว็บ (Caddy) ดับ ฐานข้อมูลเสีย รุ่นใหม่เปิดไม่ขึ้น ต้องรอคนมากู้ทั้งหมด
# ทำอะไร: ถามเกมทุก 3 วินาทีว่ายังตอบไหม ถามผ่านทางเข้าเว็บทุก 9 วินาที ไม่ตอบ 3 ครั้งติดกันจึงกู้ ไล่จากเบาไปหนัก หายเมื่อไรหยุด:
#   เริ่มใหม่ > พื้นที่ดิสก์ สิทธิ์ไฟล์ โปรแกรมอื่นยึดช่อง > ถอยรุ่นที่ยังไม่เคยทำงานดี > ฐานข้อมูล > ถอยรุ่น > เปิดเครื่องใหม่ (ไม่เกินหนึ่งครั้งใน 6 ชั่วโมง)
# ไม่ฆ่าโปรแกรมที่แค่ช้า (B309-07): เครื่องเช่าถูกแย่งแรงจากภายนอกได้ วัดจริง 25 ธ.ค. 2569 07:16 เกมสะดุด 6.3 วินาทีขณะถูกแย่ง 4 ใน 10 ส่วน เวลาที่ถูกแย่งกับเวลาที่ติดรอดิสก์จึงไม่นับ รอได้ถึง 45 วินาที
# ไม่เริ่มทางเข้าเว็บใหม่พร่ำเพรื่อ (B309-08): เริ่มใหม่หนึ่งครั้งผู้เล่นทุกคนหลุด เหตุที่เริ่มใหม่แล้วไม่หาย (ใบรับรอง นาฬิกา ชื่อเว็บ) ลองครั้งเดียวแล้วรอ 1 ชั่วโมง
# ไม่ลบข้อมูลผู้เล่น: ฐานข้อมูลเดิมถูกย้ายไปเก็บในโฟลเดอร์ broken-วันเวลา เสมอ
# ใครเฝ้ามัน: systemd ฆ่าแล้วเปิดใหม่เมื่อเงียบ 30 วินาที (WatchdogSec) และเซิร์ฟเวอร์เกมดูไฟล์ชีพจร state.json (server/src/kept.js) งานที่นานจึงต้องสั่งผ่าน long เพื่อให้ชีพจรเดินต่อ
# พักงาน: วางเวลาหมดอายุ (วินาทีแบบ epoch) ใน /run/ipo-keeper/hold งานติดตั้งทำให้เอง บริการที่ถูกสั่งหยุดด้วยมือรอ 5 นาทีจึงเปิดคืน
# ใช้: keeper.sh        เฝ้าตลอดไป (บริการ)     keeper.sh once   ตรวจและกู้หนึ่งรอบแล้วพิมพ์ผล
# แก้ไฟล์นี้แล้วรัน: node --no-warnings server/test/t_keeper309.js แล้วซ้อมกับระบบจริงด้วย node tools/drill.js
set -u; export LC_ALL=C; PATH="${KEEP_PATH:+$KEEP_PATH:}/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"; export PATH
CONF="${KEEP_CONF:-/etc/ipo-keeper.conf}"; if [ -f "$CONF" ]; then . "$CONF"; fi
RUN="${KEEP_RUN:-/run/ipo-keeper}"; DIR="${KEEP_DIR:-/var/lib/ipo-keeper}"; LIB="${KEEP_LIB:-/usr/local/lib/ipo-keeper}"; DATA="${KEEP_DATA:-/var/lib/ipo-thai}"; BK="${KEEP_BK:-/var/backups/ipo-thai}"; REPO="${KEEP_REPO:-/opt/ipo-thai/repo}"; NODE="${KEEP_NODE:-/opt/node22/bin/node}"; USR="${KEEP_USER-ipo}"
GAME="${KEEP_GAME:-ipo-thai}"; DOOR="${KEEP_DOOR:-caddy}"; HOST="${KEEP_HOST:-}"; GURL="${KEEP_GURL:-http://127.0.0.1:8787/healthz}"; DURL="${KEEP_DURL:-https://$HOST/healthz}"; DFILE="${KEEP_DFILE:-/etc/caddy/Caddyfile}"
EVERY="${KEEP_EVERY:-3}"; TMO="${KEEP_TMO:-3}"; TRIES="${KEEP_TRIES:-3}"; OFFWAIT="${KEEP_OFFWAIT:-300}"; SLOW="${KEEP_SLOW:-20}"; GOODSEC="${KEEP_GOODSEC:-600}"; CALM="${KEEP_CALM:-20}"; HANGMS="${KEEP_HANGMS:-9000}"; PATIENT="${KEEP_PATIENT:-45000}"; MINUP="${KEEP_MINUP:-900}"; NETCHK="${KEEP_NET:-1}"; STATF="${KEEP_STAT:-/proc/stat}"
WPCT="${KEEP_WPCT:-100}" # ชุดทดสอบย่อเวลารอทุกอย่างด้วยค่านี้ เครื่องจริงคือ 100
if [ -n "${KEEP_DOPT+x}" ]; then read -r -a DOPT <<< "$KEEP_DOPT"; else DOPT=(--resolve "$HOST:443:127.0.0.1"); fi
AS=(); if [ -n "$USR" ] && [ "$(id -u)" = 0 ]; then AS=(runuser -u "$USR" --); fi; GP="${GURL#*://}"; GP="${GP%%/*}"; GHOST="${GP%:*}"; GPORT="${GP##*:}"
mkdir -p "$RUN" "$DIR"; chmod 755 "$RUN" "$DIR"; exec 9> "$RUN/lock"; flock -n 9 || { echo "ผู้เฝ้าเครื่องทำงานอยู่แล้ว"; exit 0; }
exec 8<> <(:) # ช่องเปล่าไว้รอเวลา (nap) โดยไม่ต้องเปิดโปรแกรม sleep ทุกรอบ
NOW=0; MS=0; BEAT=0; BAD=0; BAD0=0; BNR=0; OK0=0; ROUND=0; FAILS=0; CODE=0; GRC=0; DBAD=0; DBAD0=0; DNEXT=0; DRC=0; DFAILS=0; NETBAD=0; NR=0; BLIP=0; MARKED=0; CERT=-1; CW=0; DNS=-1; ENA=-1; ADM=-1; PAT=-1; EVJ=""; L=0; BOOT0=0; HOLD=0; ROOMT=0
CK=""; ROUTE=""; USE=0; IT=0; IC=0; IS=0; CT=0; CS=0; ST=""; SUB=""; XS=0; PID=0; NRE=0; T1=0; T2=0

now() { NOW="${EPOCHREALTIME/[^0-9]/}"; NOW=$((NOW / 1000)); } # เวลานาฬิกา ใช้จดว่าเกิดเมื่อไรเท่านั้น
mono() { local s; read -r s _ < /proc/uptime; s="${s/./}"; MS=$((10#$s * 10)); } # มิลลิวินาทีนับจากเปิดเครื่อง ใช้วัดระยะทุกที่ นาฬิกาถูกตั้งใหม่กลางทางแล้วไม่เพี้ยน
nap() { read -rt "$1" -u 8 _ || true; }
say() { echo "$*"; }
pet() { [ -z "${NOTIFY_SOCKET:-}" ] || systemd-notify "$@" 2>/dev/null || true; }
# สภาพบริการเกม: ST กับ SUB สถานะ XS รหัสออกล่าสุด PID เลขกระบวนการ NRE เปิดคืนเองมาแล้วกี่ครั้ง T1 T2 เวลาที่เริ่มและที่หยุด (มิลลิวินาทีนับจากเปิดเครื่อง)
props() {
  local k v; ST=""; SUB=""; XS=0; PID=0; NRE=0; T1=0; T2=0
  while IFS='=' read -r k v; do case "$k" in ActiveState) ST="$v";; SubState) SUB="$v";; ExecMainStatus) XS="${v:-0}";; MainPID) PID="${v:-0}";; NRestarts) NRE="${v:-0}";; ExecMainStartTimestampMonotonic) T1=$((${v:-0} / 1000));; InactiveEnterTimestampMonotonic) T2=$((${v:-0} / 1000));; esac
  done < <(timeout 10 systemctl show "$GAME" -p ActiveState -p SubState -p ExecMainStatus -p MainPID -p NRestarts -p ExecMainStartTimestampMonotonic -p InactiveEnterTimestampMonotonic 2>/dev/null)
}
pstate() { local s; s="$(cat "/proc/$PID/stat" 2>/dev/null)"; s="${s##*) }"; echo "${s%% *}"; } # R ทำงาน S รอ D ติดรอดิสก์ T ถูกหยุด
freepct() { local p; p="$(df --output=pcent "$DATA" 2>/dev/null | tail -n 1 | tr -dc 0-9)"; echo $((100 - ${p:-0})); }
# รหัสของ curl ที่แปลว่าปลายทางไม่ตอบจริง: 7 ปิดอยู่ 28 หมดเวลา 52 56 ตัดสายกลางทาง 22 ตอบว่าใช้ไม่ได้ 35 60 ใบรับรอง   รหัสอื่นคือตัวถามเองเสีย (โปรแกรมหาย ไฟล์ประกอบเสียกลางการอัปเดตของระบบ) ห้ามเชื่อว่าเกมล่ม ถามด้วยทางที่สอง
game_ok() { curl -fsS -o /dev/null --connect-timeout 2 -m "$TMO" "$GURL" 2>/dev/null; GRC=$?; case "$GRC" in 0|7|22|28|52|56) return "$GRC";; esac; plain_ok; }
plain_ok() { timeout "$TMO" bash -c 'exec 3<> "/dev/tcp/$1/$2" && printf "GET /healthz HTTP/1.0\r\n\r\n" >&3 && read -r l <&3 && case "$l" in *" 200 "*) exit 0;; esac; exit 1' _ "$GHOST" "$GPORT" 2>/dev/null; }
door_ok() { curl -fsS -o /dev/null --connect-timeout 3 -m "$TMO" ${DOPT[@]+"${DOPT[@]}"} "$DURL" 2>/dev/null; DRC=$?; case "$DRC" in 7|22|28|35|51|52|56|60) return 1;; esac; return 0; }
load_ev() { EVJ="$(tail -n 8 "$DIR/events.log" 2>/dev/null | awk 'NF==3{printf "%s[%s,\"%s\",%s]",(n++?",":""),$1,$2,$3}')"; }
ev() { now; printf '%s %s %s\n' "$NOW" "$1" "$2" >> "$DIR/events.log"; if [ "$(wc -l < "$DIR/events.log")" -gt 400 ]; then tail -n 200 "$DIR/events.log" > "$DIR/events.tmp" && mv -f "$DIR/events.tmp" "$DIR/events.log"; fi; load_ev; say "กู้แล้ว $1 ผู้เล่นเข้าไม่ได้ $2 วินาที"; }
beat() {
  local up=0 good=0 old=0; now; mono; BEAT=$MS; [ "$OK0" = 0 ] || up=$(((MS - OK0) / 1000)); [ ! -d "$DIR/good/server" ] || good=1; [ ! -f "$DIR/rolled" ] || old=1
  printf '{"v":309,"at":%s,"up":%s,"box":%s,"door":%s,"cert":%s,"cw":%s,"dns":%s,"net":%s,"good":%s,"old":%s,"bad":%s,"hold":%s,"on":%s,"adm":%s,"pat":%s,"ev":[%s]}\n' "$NOW" "$up" "$((MS / 1000))" "$((DBAD > 0 ? 0 : 1))" "$CERT" "$CW" "$DNS" "$((NETBAD > 0 ? 0 : 1))" "$good" "$old" "$((FAILS > DFAILS ? FAILS : DFAILS))" "$HOLD" "$ENA" "$ADM" "$PAT" "$EVJ" > "$RUN/state.tmp" && mv -f "$RUN/state.tmp" "$RUN/state.json"; pet WATCHDOG=1
}
tick() { mono; [ $((MS - BEAT)) -lt 4000 ] || beat; }
# คำสั่งที่อาจนาน: ชีพจรต้องเดินต่อระหว่างรอ ไม่อย่างนั้นถูกเริ่มใหม่กลางการกู้แล้ววนอยู่ขั้นแรกไม่จบ (B309-09)
long() { local t="$1" p; shift; timeout -k 5 "$t" "$@" & p=$!; while kill -0 "$p" 2>/dev/null; do tick; nap .1; done; wait "$p"; }
held() { local u=0; HOLD=0; [ -f "$RUN/hold" ] || return 1; read -r u < "$RUN/hold" || true; case "$u" in ''|*[!0-9]*) return 1;; esac; now; [ "$u" -gt $((NOW / 1000)) ] || return 1; HOLD=1; }

# เวลาที่นับว่าไม่ตอบจริง (B309-07): หักส่วนที่ผู้ให้เช่าเอาแรงไปให้เครื่องอื่น (steal) และช่วงที่โปรแกรมติดรอดิสก์ (D) ฆ่าแล้วเปิดใหม่ตอนนั้นยิ่งช้า
cpu() { local a b c d e f g h; read -r _ a b c d e f g h _ < "$STATF"; CT=$((a + b + c + d + e + f + g + h)); CS=$h; }
count() { local dt sh=0; mono; cpu; dt=$((MS - IT)); [ "$CT" -le "$IC" ] || sh=$(((CS - IS) * 100 / (CT - IC))); [ "$1" != D ] || sh=100; USE=$((USE + dt * (100 - sh) / 100)); IT=$MS; IC=$CT; IS=$CS; }
slowbox() { [ "$USE" -lt $((HANGMS * WPCT / 100)) ] && [ $((MS - $1)) -lt $((PATIENT * WPCT / 100)) ]; }

# รอจนเกมตอบ  2 = เปิดไม่ขึ้นและบอกเหตุด้วยรหัส 91 ถึง 94  3 = เปิดแล้วล้มวน ไม่ต้องรอครบเวลา
wait_game() {
  local e n0; mono; e=$((MS + $1 * 10 * WPCT + 1000)); props; n0="$NRE"
  while :; do
    game_ok && return 0; tick; [ "$MS" -lt "$e" ] || return 1; props
    if [ "$SUB" != running ]; then case "$XS" in 91|92|93|94) CODE="$XS"; return 2;; esac; if [ $((NRE - n0)) -ge 3 ]; then CODE="$XS"; return 3; fi; fi; nap .3
  done
}
# ป้าย mine: ผู้เฝ้าเครื่องเป็นคนหยุดเกมเอง ถูกฆ่ากลางการกู้แล้วตัวใหม่ต้องกู้ต่อทันที ไม่เข้าใจว่ามีคนสั่งหยุดแล้วรอ 5 นาที (B309-10)
stop_game() { : > "$RUN/mine"; long 60 systemctl stop "$GAME" >/dev/null 2>&1; }
again() { systemctl reset-failed "$GAME" 2>/dev/null; long 60 systemctl restart "$GAME" >/dev/null 2>&1; rm -f "$RUN/mine"; wait_game "$1"; }
won() { mono; ev "$1" $(((MS - BAD0 + 999) / 1000)); BAD=0; ROUND=0; FAILS=0; OK0=$MS; MARKED=0; BLIP=0; props; NR="$NRE"; }

# พื้นที่ดิสก์เหลือน้อย: ลบเฉพาะของที่ลบได้ ไม่แตะฐานข้อมูล และเหลือไฟล์สำรองอย่างน้อย 5 วันเสมอ
room() {
  local k f; say "พื้นที่ดิสก์เหลือ $(freepct) เปอร์เซ็นต์ เก็บกวาด"; long 60 journalctl --vacuum-size=80M >/dev/null 2>&1; long 60 apt-get clean >/dev/null 2>&1; find "$BK" -maxdepth 1 \( -name '*.tmp' -o -name 'offsite-tmp.db*' \) -mmin +120 -delete 2>/dev/null; find "$BK" -maxdepth 1 -name daily-tmp -mmin +120 -exec rm -rf {} + 2>/dev/null
  find "$DATA" -maxdepth 1 -type d -name 'broken-*' 2>/dev/null | sort -r | tail -n +2 | while read -r k; do rm -rf "$k"; done; for k in game money items realm; do find "$BK" -maxdepth 1 -name "$k-*.db.gz" 2>/dev/null | sort -r | tail -n +6 | while read -r f; do rm -f "$f"; done; done; say "เหลือ $(freepct) เปอร์เซ็นต์"
}
# โปรแกรมที่เปิดช่องหมายเลขนี้รออยู่ อ่านจาก /proc ตรงๆ ไม่พึ่งโปรแกรมเสริม
holders() { local h i; printf -v h ':%04X' "$1"; for i in $(awk -v p="$h" '$4 == "0A" && substr($2, length($2) - 4) == p { print $10 }' /proc/net/tcp /proc/net/tcp6 2>/dev/null | sort -u); do find /proc/[0-9]*/fd -lname "socket:\[$i\]" 2>/dev/null | cut -d/ -f3; done | sort -un; }
# พื้นฐานที่ทำให้เปิดไม่ขึ้น: ดิสก์เต็ม ไฟล์กลายเป็นของผู้ใช้อื่น โปรแกรมอื่นยึดช่องของเกม   ไม่พบอะไรผิด = ไม่สำเร็จ ไปขั้นถัดไปโดยไม่เสียเวลาลองเปิดซ้ำ
ground() {
  local p n=1 F=("$DATA" "$DATA/inbox" -maxdepth 1 \( -type f -o -path "$DATA" -o -path "$DATA/inbox" \)); stop_game; # โฟลเดอร์ side เป็นของ root โดยตั้งใจ (รอบ 283) ห้ามแตะ
  if [ "$CODE" = 93 ] || [ "$(freepct)" -lt 12 ]; then room; n=0; fi
  if [ ${#AS[@]} -gt 0 ] && [ -n "$(find "${F[@]}" ! -user "$USR" -print -quit 2>/dev/null)" ]; then say "ไฟล์ข้อมูลเป็นของผู้ใช้อื่น คืนให้"; find "${F[@]}" ! -user "$USR" -exec chown -h "$USR:$USR" {} + 2>/dev/null; n=0; fi
  if [ -n "$(find "${F[@]}" ! -perm -u+rw -print -quit 2>/dev/null)" ]; then say "ไฟล์ข้อมูลอ่านหรือเขียนไม่ได้ แก้สิทธิ์ให้"; find "${F[@]}" ! -perm -u+rw -exec chmod u+rwX {} + 2>/dev/null; n=0; fi
  for p in $(holders "$GPORT"); do say "โปรแกรมเลข $p ยึดช่องของเกมอยู่ ปิดให้"; kill -9 "$p" 2>/dev/null && n=0; done; return "$n"
}
# ฐานข้อมูลเสียหรือหาย: ตรวจซ้ำสองครั้งตอนบริการหยุดแล้ว ไม่แน่ใจไม่แตะ ไฟล์เดิมย้ายเก็บเสมอ
dbck() { long 600 ${AS[@]+"${AS[@]}"} "$NODE" --no-warnings "$LIB/heal.js" check "$DATA" "$BK" > "$RUN/out" 2>/dev/null; CK="$(tail -n 1 "$RUN/out")"; }
heal_db() {
  local a b o s z need; stop_game; dbck; a="$CK"; case "$a" in
    bad|missing) nap 1; dbck; b="$CK"; [ "$b" = "$a" ] || { say "ตรวจฐานข้อมูลสองครั้งไม่ตรงกัน $a $b ไม่แตะ"; return 1; };;
    ok) [ "$CODE" = 91 ] || return 1;; # เกมอ่านแล้วเจอว่าเสียทั้งที่ตรวจผ่าน: สร้างใหม่จากไฟล์เดิม ส่วนที่ดีได้กลับมาครบทุกแถว
    *) say "ตรวจฐานข้อมูลได้ว่า ${a:-ตรวจไม่ได้} ไม่แตะ"; return 1;; esac
  z="$(stat -c %s "$DATA/game.db" 2>/dev/null || echo 0)"; need=$(((z > 900000000 ? z : 900000000) / 1024 * 5 / 2)); [ "$(df --output=avail "$DATA" | tail -n 1 | tr -dc 0-9)" -gt "$need" ] || room
  say "ฐานข้อมูล $a กำลังกู้"; long 1500 ${AS[@]+"${AS[@]}"} "$NODE" --no-warnings "$LIB/heal.js" fix "$DATA" "$BK" > "$RUN/out" 2>&1; o="$(tail -n 1 "$RUN/out")"; case "$o" in '{"ok":1,'*) ;; *) say "กู้ฐานข้อมูลไม่สำเร็จ $o"; return 1;; esac
  s="$DATA/broken-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$s"; for b in game.db game.db-wal game.db-shm game.db-journal; do [ ! -e "$DATA/$b" ] || mv "$DATA/$b" "$s/"; done; mv "$DATA/game.db.new" "$DATA/game.db"; if [ ${#AS[@]} -gt 0 ]; then chown "$USR:$USR" "$DATA/game.db"; chown -R "$USR:$USR" "$s"; fi; long 60 sync
  find "$DATA" -maxdepth 1 -type d -name 'broken-*' | sort -r | tail -n +3 | while read -r b; do rm -rf "$b"; done; CODE=0; say "กู้ฐานข้อมูลแล้ว $o"
}
# รุ่นที่ทำงานดีเกิน 10 นาทีเก็บไว้หนึ่งชุด รุ่นปัจจุบันเปิดไม่ขึ้นให้เอาชุดนั้นกลับมา ชุดที่พังเก็บไว้ดูเหตุ ป้าย rolled บอกหน้าสถานะว่ากำลังใช้รุ่นก่อนหน้า งานติดตั้งครั้งถัดไปที่สำเร็จเอาออก
same() { cmp -s "$DIR/good/firebase.rules" "$REPO/firebase.rules" && diff -rq "$DIR/good/server" "$REPO/server" >/dev/null 2>&1; }
keep_code() { [ -f "$REPO/server/src/server.js" ] || return 0; if [ -d "$DIR/good/server" ] && same; then return 0; fi; rm -rf "$DIR/good.new"; mkdir -p "$DIR/good.new" && cp -a "$REPO/server" "$REPO/firebase.rules" "$DIR/good.new/" && { rm -rf "$DIR/good.old"; [ ! -d "$DIR/good" ] || mv "$DIR/good" "$DIR/good.old"; mv "$DIR/good.new" "$DIR/good"; rm -rf "$DIR/good.old"; say "เก็บรุ่นนี้เป็นรุ่นที่ใช้ได้แล้ว"; }; }
back_code() {
  [ -f "$DIR/good/server/src/server.js" ] || return 1; if same; then return 1; fi; say "ถอยกลับรุ่นที่ใช้ได้ล่าสุด"; stop_game; rm -rf "$DIR/bad-code"; mkdir -p "$DIR/bad-code"; mv "$REPO/server" "$DIR/bad-code/" 2>/dev/null; cp -a "$REPO/firebase.rules" "$DIR/bad-code/" 2>/dev/null; cp -a "$DIR/good/server" "$REPO/server" && cp -a "$DIR/good/firebase.rules" "$REPO/firebase.rules" && date +%s > "$DIR/rolled"
}
reboot_box() {
  local last=0; [ ! -f "$DIR/reboot.at" ] || read -r last < "$DIR/reboot.at" || true; now; mono; if [ $((MS / 1000)) -lt "$MINUP" ] || [ $((NOW / 1000 - ${last:-0})) -lt 21600 ]; then return 1; fi; echo $((NOW / 1000)) > "$DIR/reboot.at"; say "ทุกวิธีไม่หาย เปิดเครื่องใหม่"; long 30 sync
  if [ -n "${KEEP_REBOOT:-}" ]; then $KEEP_REBOOT; return 1; fi; systemctl reboot; sleep 90; echo b > /proc/sysrq-trigger
}

heal_game() {
  local why s new=0; props; CODE="$XS"; mono
  if [ "$ST" = inactive ]; then [ -f "$RUN/mine" ] || [ $((MS - T2)) -ge $((OFFWAIT * 1000)) ] || return 1; why=off
  elif [ "$SUB" = running ] && [ $((MS - T1)) -ge $((100 * WPCT)) ]; then why=hang; else why=crash; fi # เปิดแล้วล้มวนก็เห็นว่ารันอยู่ได้ชั่วครู่ ไม่ใช่ค้าง
  ROUND=$((ROUND + 1)); say "เกมไม่ตอบ $why สถานะ $ST $SUB รหัส $CODE รอบ $ROUND ตัวถามได้รหัส $GRC"
  if [ "$why" = hang ]; then
    s="$(pstate)"; case "$s" in D|T) say "โปรแกรมอยู่ในสถานะ $s";; *) s="$(timeout 4 "$NODE" "$LIB/hangwhy.js" "$PID" 2>/dev/null | head -c 900)"; say "โปรแกรมค้างที่ ${s:-อ่านไม่ได้}"; [ -z "$s" ] || { printf '%s %s\n' "$(date +%F_%T)" "$s" >> "$DIR/hang.log"; };; esac
    systemctl kill -s KILL "$GAME" 2>/dev/null; wait_game 8 && { won hang; return 0; }; fi
  if [ -d "$DIR/good/server" ] && ! same; then new=1; fi # รุ่นที่รันอยู่ยังไม่เคยทำงานดีครบ 10 นาที
  case "$CODE" in 91|92) ;; *) again 20 && { won "$why"; return 0; };; esac
  case "$CODE" in 91|92) ;; *) ground && again 20 && { won ground; return 0; };; esac
  case "$CODE" in 91|92) ;; *) [ "$new" = 1 ] && back_code && again 20 && { won code; return 0; };; esac # รุ่นใหม่ล้มวนโดยไม่บอกว่าฐานข้อมูลเสีย ถอยก่อนตรวจฐานข้อมูลซึ่งนานกว่ามาก (B309-11)
  heal_db && again 90 && { won db; return 0; }
  back_code && again 20 && { won code; return 0; }
  again 5 && { won "$why"; return 0; }
  FAILS=$((FAILS + 1)); [ "$ROUND" -lt 2 ] || reboot_box; return 1
}
heal_door() {
  local k e; say "ทางเข้าเว็บไม่ตอบ รหัส $DRC ครั้งที่ $((DFAILS + 1))"
  if [ -f "$DIR/Caddyfile" ] && ! cmp -s "$DIR/Caddyfile" "$DFILE"; then say "ค่าตั้งของทางเข้าเว็บไม่ตรงกับชุดที่ใช้ได้ คืนให้"; cp -f "$DFILE" "$DIR/Caddyfile.bad" 2>/dev/null; cat "$DIR/Caddyfile" > "$DFILE"; chmod 644 "$DFILE"; fi
  for k in 1 2; do
    if [ "$k" = 2 ]; then ufw allow 80/tcp >/dev/null 2>&1; ufw allow 443/tcp >/dev/null 2>&1; fi; if [ "$DRC" = 28 ]; then systemctl kill -s KILL "$DOOR" 2>/dev/null; fi
    systemctl reset-failed "$DOOR" 2>/dev/null; long 60 systemctl restart "$DOOR" >/dev/null 2>&1; mono; e=$((MS + 120 * WPCT + 1000))
    while [ "$MS" -lt "$e" ]; do if door_ok; then mono; ev door $(((MS - DBAD0 + 999) / 1000)); DBAD=0; DNEXT=0; DFAILS=0; return 0; fi; nap .3; tick; done
  done; DFAILS=$((DFAILS + 1)); mono; case "$DRC" in 7|28|52|56) DNEXT=$((MS + (DFAILS > 5 ? 300000 : 60000 * DFAILS)));; *) DNEXT=$((MS + 3600000));; esac; return 1
}
# เครื่องไม่มีทางออกอินเทอร์เน็ต (เส้นทางหลักหายจากตารางของระบบ) ถามในเครื่องยังตอบทุกอย่าง แต่ผู้เล่นเข้าไม่ได้สักคน
net_ok() { local d m; [ "$NETCHK" = 1 ] || return 0; while read -r _ d _ _ _ _ _ m _; do if [ "$d" = 00000000 ] && [ "$m" = 00000000 ]; then return 0; fi; done < /proc/net/route; return 1; }
heal_net() {
  local k i r; say "เครื่องไม่มีทางออกอินเทอร์เน็ต"; r="$(cat "$DIR/route" 2>/dev/null)"; for k in ${r:+"ip route replace $r"} "systemctl restart systemd-networkd" "netplan apply"; do long 60 $k >/dev/null 2>&1; for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do if net_ok; then ev net $((NETBAD * EVERY * 3)); NETBAD=0; return 0; fi; nap 1; tick; done; done
  NETBAD=1; FAILS=$((FAILS + 1)); [ "$FAILS" -lt 5 ] || reboot_box; return 1
}
# งานช้าทุก 1 นาที: โปรแกรมปิดตัวแล้วระบบเปิดคืนเอง พื้นที่ดิสก์ เก็บรุ่นที่ดี   ทุกชั่วโมง: ใบรับรอง ชื่อเว็บ ตั้งให้เปิดเองหลังเครื่องเปิดใหม่ นาฬิกา ไฟร์วอลล์ ทางเข้าของผู้ดูแลกับอัปเดตความปลอดภัยของเครื่อง (รอบ 316 door.sh patch.sh ตรวจแล้วซ่อมเอง ตอบเป็นตัวเลขเดียว ความหมายอยู่หัวไฟล์นั้น)
slow() {
  local u d a b h; props; if [ "$NRE" -gt "$NR" ]; then ev crash "$BLIP"; BLIP=0; fi; NR="$NRE"; mono; if [ "$(freepct)" -lt 12 ] && { [ "$ROOMT" = 0 ] || [ $((MS - ROOMT)) -ge 1800000 ]; }; then ROOMT=$MS; room; fi; now; echo "$NOW" > "$DIR/alive"
  if net_ok; then d="$(ip -4 route show default 2>/dev/null | head -n 1)"; if [ -n "$d" ] && [ "$d" != "$ROUTE" ]; then ROUTE="$d"; echo "$d" > "$DIR/route"; fi; fi # เส้นทางหลักที่ใช้ได้ล่าสุด ใส่คืนได้ทันทีเมื่อหาย
  if [ "$MARKED" = 0 ] && [ "$OK0" != 0 ] && [ $((MS - OK0)) -ge $((GOODSEC * 1000)) ]; then keep_code; MARKED=1; fi
  if [ $((L / SLOW % 60)) = 1 ] || [ "$ENA" = -1 ]; then
    ENA=1; for u in "$GAME" "$DOOR" ipo-keeper ipo-keeper-wake.path; do [ "$(timeout 10 systemctl is-enabled "$u" 2>/dev/null)" = enabled ] || { timeout 20 systemctl enable "$u" >/dev/null 2>&1; [ "$(timeout 10 systemctl is-enabled "$u" 2>/dev/null)" = enabled ] || ENA=0; }; done
    if [ -n "$HOST" ]; then
      # Caddy ต่ออายุใบรับรองเองเมื่อเหลือหนึ่งในสามของอายุ เหลือไม่ถึงหนึ่งในห้าคือต่อไม่สำเร็จมานาน (CW) เริ่มใหม่ให้ลองต่ออีกวันละครั้งตอนตี 4 ซึ่งคนน้อย หรือทันทีเมื่อเหลือไม่ถึง 2 วัน
      d="$(timeout 8 openssl s_client -connect 127.0.0.1:443 -servername "$HOST" </dev/null 2>/dev/null | openssl x509 -noout -startdate -enddate 2>/dev/null)"; if [ -n "$d" ]; then a="${d#*notBefore=}"; a="$(date -d "${a%%$'\n'*}" +%s 2>/dev/null || echo 0)"; b="$(date -d "${d##*notAfter=}" +%s 2>/dev/null || echo 0)"; now; CERT=$(((b - NOW / 1000) / 86400)); CW=$(((b - NOW / 1000) * 5 < b - a ? 1 : 0)); h=$(((NOW / 1000 + 25200) / 3600 % 24))
        if [ "$CW" = 1 ] && { [ "$h" = 4 ] || [ "$CERT" -lt 2 ]; } && [ -z "$(find "$DIR/cert.at" -mmin -1200 2>/dev/null)" ]; then : > "$DIR/cert.at"; say "ใบรับรองเหลือ $CERT วัน เริ่มทางเข้าเว็บใหม่ให้ต่ออายุ"; long 60 systemctl restart "$DOOR" >/dev/null 2>&1; fi; fi
      if timeout 8 getent ahostsv4 "$HOST" >/dev/null 2>&1; then DNS=1; else DNS=0; fi
    fi
    [ "$(timeout 10 timedatectl show -p NTPSynchronized --value 2>/dev/null)" != no ] || timeout 20 systemctl restart systemd-timesyncd >/dev/null 2>&1
    d="$(timeout 10 ufw status 2>/dev/null)"; case "$d" in *"Status: active"*) case "$d" in *443/tcp*ALLOW*) ;; *) say "ไฟร์วอลล์ไม่เปิดช่อง 443 เปิดให้"; ufw allow 443/tcp >/dev/null 2>&1; ufw allow 80/tcp >/dev/null 2>&1;; esac;; esac
    for u in door patch; do [ -f "$LIB/$u.sh" ] || continue; long 40 bash "$LIB/$u.sh" guard > "$RUN/$u.out" 2>/dev/null; d="$(tail -n 1 "$RUN/$u.out" 2>/dev/null)"; case "$d" in [0-5]) ;; *) d=-1;; esac; if [ "$u" = door ]; then ADM=$d; else PAT=$d; fi; [ "$d" != 2 ] || say "ค่าตั้งของเครื่อง ($u) ถูกเปลี่ยน ตั้งคืนแล้ว"; done
  fi
}
# เพิ่งเริ่มไม่ถึง 20 วินาทีให้โอกาสก่อน แต่ถ้าดับรวมเกิน 45 วินาที หรือเปิดแล้วล้มวนเกิน 3 ครั้ง ไม่รอ
fresh() { props; [ "$SUB" = running ] && [ $((NRE - BNR)) -lt 3 ] || return 1; mono; [ $((MS - BAD0)) -lt $((450 * WPCT)) ] && [ $((MS - T1)) -lt $((CALM * 10 * WPCT)) ]; }
look() {
  local t c s; mono; t=$MS; cpu; c=$CT; s=$CS
  if game_ok; then
    mono; if [ "$BAD" -gt 0 ]; then BLIP=$(((MS - BAD0 + 999) / 1000)); fi; BAD=0; ROUND=0; FAILS=0; if [ "$OK0" = 0 ]; then OK0=$MS; if [ "$BOOT0" != 0 ]; then now; ev boot $(((NOW - BOOT0 + 999) / 1000)); BOOT0=0; fi; fi
    if [ "$DBAD" -gt 0 ] || [ $((L % 3)) = 0 ]; then
      mono; t=$MS; cpu; c=$CT; s=$CS; if door_ok; then DBAD=0; DNEXT=0; DFAILS=0; else
        if [ "$DBAD" = 0 ]; then DBAD0=$t; USE=0; IT=$t; IC=$c; IS=$s; fi; DBAD=$((DBAD + 1)); if [ "$DRC" = 28 ]; then count -; fi; mono; if [ "$DBAD" -ge "$TRIES" ] && [ "$MS" -ge "$DNEXT" ] && { [ "$DRC" != 28 ] || ! slowbox "$DBAD0"; }; then heal_door; fi; fi
      if net_ok; then NETBAD=0; else NETBAD=$((NETBAD + 1)); if [ "$NETBAD" -ge 3 ]; then heal_net; fi; fi; fi
  else
    if [ "$BAD" = 0 ]; then BAD0=$t; USE=0; IT=$t; IC=$c; IS=$s; props; BNR="$NRE"; fi; BAD=$((BAD + 1)); OK0=0; MARKED=0; if [ "$GRC" = 28 ]; then props; count "$(pstate)"; fi; mono
    if [ "$BAD" -ge "$TRIES" ] && { [ "$GRC" != 28 ] || ! slowbox "$BAD0"; } && ! fresh; then heal_game; fi; fi
}

load_ev; B="$(cat /proc/sys/kernel/random/boot_id)"; if [ -f "$DIR/boot_id" ] && [ "$(cat "$DIR/boot_id")" != "$B" ]; then BOOT0="$(cat "$DIR/alive" 2>/dev/null || echo 0)"; fi; echo "$B" > "$DIR/boot_id"; props; NR="$NRE"
if [ "${1:-}" = once ]; then
  TRIES=1; CALM=0; HANGMS=0; OFFWAIT=0; for _ in 1 2 3; do look; [ "$BAD" = 0 ] || continue; L=0; look; [ "$DBAD" != 0 ] || break; done; beat; if [ "$BAD" = 0 ]; then say "เกมตอบแล้ว"; else say "เกมยังไม่ตอบ"; fi; if [ "$DBAD" = 0 ] && [ "$BAD" = 0 ]; then say "ทางเข้าเว็บตอบแล้ว"; exit 0; fi; say "ทางเข้าเว็บยังไม่ตอบ"; exit 1; fi
say "ผู้เฝ้าเครื่องเริ่มทำงาน"; pet READY=1; beat
while :; do
  L=$((L + 1)); if held; then BAD=0; DBAD=0; OK0=0; MARKED=0; else look; if [ $((L % SLOW)) = 1 ] && [ "$BAD" = 0 ]; then slow; fi; fi
  mono; if [ "$BAD" -gt 0 ] || [ "$DBAD" -gt 0 ] || [ $((MS - BEAT)) -ge $((90 * WPCT)) ] || [ "$HOLD" != "${HOLD0:-0}" ]; then beat; fi; HOLD0="$HOLD"; if [ "$BAD" -gt 0 ] || [ "$DBAD" -gt 0 ]; then nap 1; else nap "$EVERY"; fi
done
