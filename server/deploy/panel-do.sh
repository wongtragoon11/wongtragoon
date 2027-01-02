#!/usr/bin/env bash
# ตัวทำงานของแผงปุ่ม (รอบ 349 กฎเหล็กข้อ 48) รันด้วย root โดย ipo-panel-do.service เมื่อแผงวางไฟล์คำสั่งในโฟลเดอร์คิว
# แผง (server/panel/panel.js) ไม่มีสิทธิ์ root วางได้แค่ รหัส ชื่อปุ่ม และค่าที่เข้ารหัสฐาน64 ตัวนี้ตรวจซ้ำทุกค่า ทำได้เฉพาะกิ่งใน run_op ไม่มีทางรันข้อความจากแผงเป็นคำสั่ง
# ผลเขียนที่ $O/รหัส.txt: บรรทัดแรก สถานะ(run ok bad stop) วินาทีที่เหลือก่อนลงมือ เวลาเริ่ม เวลาล่าสุด   บรรทัดถัดไปคือข้อความถึงผู้บงการ
# งานที่กระทบผู้เล่นทุกงานผ่าน warn60: ประกาศพร้อมเหตุผล รอ 60 วินาที ยกเลิกได้ (กฎเหล็กข้อ 26)   ทำทีละงาน งานเก่าเกิน 2 นาทีไม่ทำ (เครื่องดับแล้วกลับมาไม่ทำย้อนหลัง)
# คำสั่งลบทุกจุดใช้ ${ชื่อ:?} ตัวแปรว่างเมื่อไรสคริปต์หยุด ไม่มีทางลบจากหัวเครื่อง (precheck.js ล็อก)
# แก้ไฟล์นี้แล้วรัน node --no-warnings server/test/t_panel349.js และซ้อมบนเครื่องจำลองด้วย node tools/drill.js
set -u; export LC_ALL=C.UTF-8; PATH="${PANEL_PATH:+$PANEL_PATH:}/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"; export PATH HOME="${HOME:-/root}"; umask 022 # ตัวติดตั้งที่เรียกจากที่นี่ต้องได้สิทธิ์ไฟล์แบบปกติ ไม่อย่างนั้นผู้ใช้ ipo อ่านโค้ดไม่ได้
main() {
Q="${PANEL_Q:-/var/lib/ipo-panel-q}"; O="${PANEL_OUT:-/var/lib/ipo-panel-out}"; R="${PANEL_REPO:-/opt/ipo-thai/repo}"; KD="${PANEL_KD:-/var/lib/ipo-keeper}"; KR="${PANEL_KR:-/run/ipo-keeper}"; KL="${PANEL_KL:-/usr/local/lib/ipo-keeper}"; BK="${PANEL_BK:-/var/backups/ipo-thai}"; D="${PANEL_DATA:-/var/lib/ipo-thai}"
NODE="${PANEL_NODE:-/opt/node22/bin/node}"; U="${PANEL_USER-ipo}"; URL="${PANEL_GAME:-http://127.0.0.1:8787}"; CONF="${KEEP_CONF:-/etc/ipo-keeper.conf}"; UNIT="${PANEL_UNIT:-/etc/systemd/system/ipo-thai.service}"; S1="${PANEL_SEC:-1}"; DEP="$(cd "$(dirname "$0")" && pwd)"
H=""; if [ -f "$CONF" ]; then H="$(sed -n 's/^KEEP_HOST=//p' "$CONF" | tail -n 1)"; fi; AS=(); if [ -n "$U" ] && [ "$(id -u)" = 0 ]; then AS=(runuser -u "$U" --); fi
mkdir -p "$O"; W="$(mktemp -d)" || exit 1; trap 'rm -rf "${W:?}"' EXIT
find "$O" -maxdepth 1 -name '*.txt' -mtime +2 -delete 2>/dev/null; find "$Q" -maxdepth 1 \( -name '*.stop' -o -name '*.tmp' \) -mmin +10 -delete 2>/dev/null
# งานที่ค้างว่ากำลังทำจากรอบก่อน (เครื่องดับหรือตัวทำงานถูกหยุดกลางทาง) ปิดเรื่องให้ บอกตามจริงว่าไม่รู้ผล
local f x n=0; for f in "$O"/*.txt; do [ -f "$f" ] || continue; read -r x _ < "$f"; if [ "$x" = run ]; then if grep -q '^กำลังเปิดเครื่องใหม่' "$f"; then sed -i '1s/^run/ok/' "$f"; echo "เครื่องเปิดใหม่แล้ว" >> "$f"; else sed -i '1s/^run/bad/' "$f"; echo "งานถูกตัดกลางทาง ไม่รู้ผล ดูสรุปเซิร์ฟเวอร์ก่อนสั่งใหม่" >> "$f"; fi; fi; done
while [ "$n" -lt 20 ]; do n=$((n + 1)); f="$(ls -1tr "$Q" 2>/dev/null | grep -E '^p[a-z0-9]{8,24}\.ask$' | head -n 1)"; [ -n "$f" ] || break; one "$Q/$f"; done
# ไฟล์ชื่อแปลกในคิวทำให้ตัวปลุกวนไม่จบ ลบทิ้ง
find "$Q" -maxdepth 1 -name '*.ask' ! -regex '.*/p[a-z0-9]*\.ask' -delete 2>/dev/null; return 0
}
one() {
  local raw="" old=0 i c=0 F="$1"; [ -f "$F" ] && [ ! -L "$F" ] && raw="$(head -c 4000 "$F" | head -n 1)"; [ -z "$(find "$F" -maxdepth 0 -mmin +2 2>/dev/null)" ] || old=1; rm -f "${F:?}"; if [ -e "$F" ] || [ -L "$F" ]; then sleep 5; return 0; fi
  [[ "$raw" =~ ^p[a-z0-9]{8,24}\ [a-z]{2,10}(\ [A-Za-z0-9+/=-]{1,1200}){0,3}$ ]] || return 0; read -r ID OP A1 A2 A3 <<< "$raw"; [ "$F" = "$Q/$ID.ask" ] || return 0
  T0="$(date +%s)"; LEFT=0; MSG="$W/msg"; : > "$MSG"; put run; if [ "$old" = 1 ]; then say "คำสั่งเก่าเกินไป ไม่ทำ กดใหม่อีกครั้ง"; put bad; return 0; fi
  for i in A1 A2 A3; do if [ -n "${!i:-}" ]; then if [ "${!i}" = - ]; then printf -v "$i" '%s' ''; else printf -v "$i" '%s' "$(printf %s "${!i}" | base64 -d 2>/dev/null | tr -d '\000-\037' | head -c 900)"; fi; fi; done
  run_op; c=$?; LEFT=0; case "$c" in 0) put ok;; 3) put stop;; *) put bad;; esac; rm -f "${Q:?}/${ID:?}.stop"
}
put() { { echo "$1 $LEFT $T0 $(date +%s)"; cat "$MSG"; } > "$O/$ID.tmp"; chmod 640 "$O/$ID.tmp"; mv -f "$O/$ID.tmp" "$O/$ID.txt"; }
say() { printf '%s\n' "$*" >> "$MSG"; put run; }
lines() { tail -n "${2:-12}" "$1" | cut -c1-300 >> "$MSG"; put run; }
num() { [[ "$1" =~ ^[0-9]{1,5}$ ]] && [ "$1" -ge "$2" ] && [ "$1" -le "$3" ]; }
up() { curl -fsS -o /dev/null -m 4 "$URL/healthz" 2>/dev/null; }
door() { [ -n "$H" ] || return 0; curl -fsSk -o /dev/null -m 6 --resolve "$H:443:127.0.0.1" "https://$H/healthz" 2>/dev/null; }
conns() { curl -fsS -m 4 "$URL/status" 2>/dev/null | grep -o '"conns":[0-9]*' | head -n 1 | cut -d: -f2; }
wait_up() { local i; for i in $(seq 1 "$1"); do up && return 0; sleep "$S1"; done; return 1; }
hold() { mkdir -p "$KR"; echo $(($(date +%s) + $1)) > "$KR/hold"; }
unhold() { rm -f "${KR:?}/hold" "${KR:?}/mine"; }
announce() { MSG_B64="$(printf %s "$1" | base64 -w0)" ID="$ID$2" TH_DATA_DIR="$D" NODE_BIN="$NODE" TH_USER="$U" bash "$DEP/announce-live.sh" > "$W/ann" 2>&1; }
# บอกผู้เล่นก่อนพร้อมเหตุผล แล้วนับถอยหลัง คืน 3 = ผู้บงการยกเลิก
warn60() {
  local n i; if ! up; then say "เกมไม่ตอบอยู่แล้ว ทำทันที"; return 0; fi; n="$(conns)"; if [ "${n:-1}" = 0 ]; then say "ไม่มีผู้เล่นต่ออยู่ ทำทันที"; return 0; fi
  if ! announce "เซิร์ฟเวอร์จะเริ่มใหม่ในอีก 60 วินาที เพราะ$1 เกมต่อกลับให้เอง" a; then say "ประกาศบอกผู้เล่นไม่ได้ จึงยังไม่ทำ ลองกด ตรวจทั้งหมดแล้วซ่อมให้"; return 1; fi
  LEFT=60; say "ประกาศบอกผู้เล่น ${n:-} เครื่องแล้ว กำลังนับถอยหลัง 60 วินาที ยกเลิกได้"; for ((i = 60; i > 0; i--)); do LEFT=$i; if [ $((i % 5)) = 0 ]; then put run; fi; if [ -e "$Q/$ID.stop" ]; then LEFT=0; announce "ยกเลิกการเริ่มใหม่แล้ว เล่นต่อได้ตามปกติ" b || true; say "ยกเลิกแล้ว บอกผู้เล่นให้แล้ว"; return 3; fi; sleep "$S1"; done; LEFT=0; put run
}
back_up() { local t="$1"; if wait_up 60; then say "เกมกลับมาแล้ว หยุดไป $(((($(date +%s%N) - t) / 1000000 + 999) / 1000)) วินาที"; return 0; fi; say "เกมยังไม่กลับ ผู้เฝ้าเครื่องกำลังซ่อม รอสูงสุด 4 นาที"; unhold; if wait_up 240; then say "เกมกลับมาแล้ว"; return 0; fi; say "เกมยังไม่ตอบ ลองกด ตรวจทั้งหมดแล้วซ่อมให้"; return 1; }
restart_game() { local t; t="$(date +%s%N)"; systemctl reset-failed ipo-thai 2>/dev/null; systemctl restart ipo-thai; back_up "$t"; }
# คำสั่งที่โปรแกรมเกมทำเอง (server/src/owner.js) วางไฟล์แล้วรอคำตอบ ทำงานเป็นผู้ใช้ ipo ทั้งหมด
game_do() {
  local r; "${AS[@]+"${AS[@]}"}" env J="$1" ID="$ID" X="$D/inbox" "$NODE" -e '
const fs=require("fs"),p=require("path"),X=process.env.X,F=p.join(X,"owner.json"),O=p.join(X,"owner.out"),id=process.env.ID,j=JSON.parse(process.env.J);j.id=id;j.at=Date.now();try{fs.unlinkSync(O)}catch(e){}
fs.writeFileSync(F+".tmp",JSON.stringify(j),{mode:0o600});fs.renameSync(F+".tmp",F);const t=Date.now(),v=setInterval(()=>{let r=null;try{r=JSON.parse(fs.readFileSync(O,"utf8"))}catch(e){}
if(r&&r.id===id){clearInterval(v);try{fs.unlinkSync(O)}catch(e){}for(const l of r.L)console.log(l);process.exit(r.ok===1?0:1)}if(Date.now()-t>15000){clearInterval(v);try{fs.unlinkSync(F)}catch(e){}console.log("เกมไม่ตอบ ทำไม่ได้ตอนนี้");process.exit(1)}},100);' > "$W/own" 2>/dev/null; r=$?; if [ -s "$W/own" ]; then lines "$W/own" 40; else say "ทำไม่ได้ตอนนี้ เกมอาจปิดอยู่"; fi; return "$r"
}
judge() {
  local o i; o="$("$NODE" "$DEP/panel-judge.js" "$D/judge.json" "$DEP/../src/judge.js" "$@" 2>/dev/null)" || { say "${o:-แก้สวิตช์ไม่ได้ ไม่มีอะไรเปลี่ยน}"; return 1; }; case "$o" in "ID "*) ;; *) say "$o"; return 0;; esac
  if [ "$1" = set ]; then say "ตั้งแล้ว มีผลภายใน 1 นาที"; return 0; fi; o="${o#ID }"; for i in $(seq 1 40); do case "$(curl -fsS -m 4 "$URL/status" 2>/dev/null | grep -o '"judge":{[^}]*}')" in *"\"id\":\"$o\""*'"err":""'*) say "เซิร์ฟเวอร์ทำตามแล้ว"; return 0;; esac; sleep "$S1"; done; say "ตั้งแล้ว แต่เกมยังไม่ตอบรับ ดูที่ เรื่องไหนตัดสินจริงแล้วบ้าง"; return 1
}
ver_of() { git -C "$R" log -1 --format='%cd %s' --date=format:'%d/%m %H:%M' "$1" 2>/dev/null | cut -c1-160; }
# 0 = โค้ดที่ใช้อยู่ตรงกับ main ล่าสุด  1 = มีรุ่นใหม่  2 = ถามไม่ได้
newer() { timeout 90 git -C "$R" fetch -q --depth 1 origin main 2>/dev/null || return 2; if git -C "$R" diff --quiet FETCH_HEAD -- server firebase.rules 2>/dev/null; then return 0; fi; return 1; }
free_pct() { local p; p="$(df --output=pcent "$D" 2>/dev/null | tail -n 1 | tr -dc 0-9)"; echo $((100 - ${p:-0})); }
avail() { df --output=avail "$D" 2>/dev/null | tail -n 1 | tr -dc 0-9; }
newest() { find "$BK" -maxdepth 1 -name 'game-*.db.gz' -printf '%T@ %p\n' 2>/dev/null | sort -rn | head -n 1 | cut -d' ' -f2-; }
# ลบเฉพาะบันทึกของระบบ ไฟล์ติดตั้งที่ใช้แล้ว และของชั่วคราวที่ค้างเกิน 2 ชั่วโมงในโฟลเดอร์สำรอง
sweep() { local a b; a="$(avail)"; journalctl --vacuum-size=100M >/dev/null 2>&1; apt-get clean >/dev/null 2>&1; find "$BK" -maxdepth 1 -type f \( -name '*.tmp' -o -name 'offsite-tmp.db*' \) -mmin +120 -delete 2>/dev/null; find "$BK" -mindepth 1 -maxdepth 2 \( -path "$BK/daily-tmp*" -o -path "$BK/panel-*" \) -mmin +120 -depth -delete 2>/dev/null; b="$(avail)"; say "ได้พื้นที่คืน $(((b - a) / 1024 > 0 ? (b - a) / 1024 : 0)) เมกะไบต์ ตอนนี้ว่าง $(free_pct) เปอร์เซ็นต์"; }
bak_now() { if bash "$DEP/backup-daily.sh" > "$W/bk" 2>&1; then grep 'สำรอง' "$W/bk" > "$W/b2"; lines "$W/b2" 6; return 0; fi; say "สำรองไม่สำเร็จ"; lines "$W/bk" 3; return 1; }
tmp_in_bk() { TD="$(mktemp -d -p "$BK" panel-XXXXXX)" || { say "สร้างที่พักไม่ได้ พื้นที่อาจเต็ม"; return 1; }; if [ -n "$U" ]; then chown "$U" "$TD" 2>/dev/null; fi; return 0; }

run_op() {
  local c n i t T d g TD=""; case "$OP" in
    room) say "พื้นที่ว่าง $(free_pct) เปอร์เซ็นต์ เหลือ $(($(avail) / 1048576)) กิกะไบต์"; say "หน่วยความจำเหลือ $(awk '/^MemAvailable/{a=$2}/^MemTotal/{t=$2}END{printf "%d จาก %d เมกะไบต์",a/1024,t/1024}' /proc/meminfo)"; say "ไฟล์เซฟของผู้เล่นใหญ่ $(du -m "$D/game.db" 2>/dev/null | cut -f1) เมกะไบต์"; say "เครื่องเปิดมา $(awk '{printf "%d วัน %d ชั่วโมง",$1/86400,$1%86400/3600}' /proc/uptime)"
      c="$(grep -o '"cert":-\?[0-9]*' "$KR/state.json" 2>/dev/null | cut -d: -f2)"; [ "${c:--1}" -lt 0 ] || say "ใบรับรองเว็บเหลือ $c วัน ต่ออายุเอง";;
    ver) say "ใช้อยู่ $(ver_of HEAD)"; if [ -f "$KD/rolled" ]; then say "ตอนนี้ย้อนไปใช้รุ่นก่อนหน้านี้อยู่"; fi; newer; c=$?; case "$c" in 0) say "เป็นรุ่นล่าสุดแล้ว";; 1) say "มีรุ่นใหม่ $(ver_of FETCH_HEAD)"; say "กด ติดตั้งรุ่นล่าสุด ได้เลย";; *) say "ถามรุ่นล่าสุดไม่ได้ อินเทอร์เน็ตของเครื่องอาจมีปัญหา"; return 1;; esac;;
    restart) warn60 "$A1" || return $?; say "กำลังเริ่มเกมใหม่"; restart_game;;
    close) num "$A1" 15 60 || return 1; warn60 "ปิดปรับปรุงไม่เกิน $A1 นาที" || return $?; hold $((A1 * 60)); : > "$KR/mine"; systemctl stop ipo-thai; say "ปิดเกมแล้ว จะเปิดให้เองเวลา $(TZ=Asia/Bangkok date -d "+$A1 minutes" +%H:%M) หรือกด เปิดเกมกลับ";;
    open) if up; then say "เกมเปิดอยู่แล้ว"; return 0; fi; t="$(date +%s%N)"; systemctl reset-failed ipo-thai 2>/dev/null; systemctl start ipo-thai; if wait_up 60; then unhold; say "เปิดเกมแล้ว ผู้เล่นเข้าได้"; else unhold; back_up "$t"; fi;;
    door) warn60 "ปรับทางเข้าเว็บให้เข้าได้ลื่นขึ้น" || return $?; systemctl restart caddy; for i in $(seq 1 30); do if door; then say "ทางเข้าเว็บกลับมาแล้ว"; return 0; fi; sleep "$S1"; done; say "ทางเข้าเว็บยังไม่ตอบ ผู้เฝ้าเครื่องกำลังซ่อม"; return 1;;
    reboot) warn60 "$A1" || return $?; say "กำลังเปิดเครื่องใหม่ หน้านี้ใช้ได้อีกครั้งในราว 1 นาที"; sync; systemctl reboot; for i in $(seq 1 90); do sleep "$S1"; done; say "เครื่องไม่ยอมเปิดใหม่"; return 1;;
    fix) c=0; say "กำลังตรวจเกมและทางเข้าเว็บ"; if bash "$DEP/rescue.sh" > "$W/rs" 2>&1; then say "เกมและทางเข้าเว็บปกติ ผู้เฝ้าเครื่องทำงาน"; else c=1; say "เกมหรือทางเข้าเว็บยังไม่ปกติ"; lines "$W/rs" 3; fi
      for i in door patch; do n=""; [ ! -f "$KL/$i.sh" ] || n="$(timeout 60 bash "$KL/$i.sh" guard 2>/dev/null | tail -n 1)"; t="ทางเข้าดูแลเครื่อง"; [ "$i" = door ] || t="อัปเดตความปลอดภัย"; case "$n" in 1) say "$t ปกติ";; 2) say "$t ถูกเปลี่ยนค่า ตั้งคืนให้แล้ว";; *) c=1; say "$t ต้องให้ผู้ช่วยดู รหัส ${n:-ไม่มี}";; esac; done
      if [ "$(free_pct)" -lt 20 ]; then sweep; else say "พื้นที่ว่างพอ $(free_pct) เปอร์เซ็นต์"; fi; if [ -n "$(find "$BK" -maxdepth 1 -name 'game-*.db.gz' -mmin -1560 -size +0 2>/dev/null | head -n 1)" ]; then say "มีไฟล์สำรองใหม่แล้ว"; else say "ไฟล์สำรองเก่าเกินไป กำลังสำรองให้"; bak_now || c=1; fi; return "$c";;
    install) newer; c=$?; if [ "$c" = 2 ]; then say "ถามรุ่นล่าสุดไม่ได้ ไม่ได้เปลี่ยนอะไร"; return 1; fi; if [ "$c" = 0 ] && [ ! -f "$KD/rolled" ]; then say "เป็นรุ่นล่าสุดอยู่แล้ว ไม่ต้องติดตั้ง ผู้เล่นไม่ถูกรบกวน"; return 0; fi
      git -C "$R" show FETCH_HEAD:server/deploy/install.sh > "$W/install.sh" 2>/dev/null && bash -n "$W/install.sh" && [ -n "$H" ] || { say "อ่านตัวติดตั้งไม่ได้ ไม่ได้เปลี่ยนอะไร"; return 1; }; d="$(ver_of FETCH_HEAD)"; g="${H%.sslip.io}"; warn60 "$A1" || return $?; say "กำลังติดตั้ง $d"
      if BRANCH=main PUBLIC_IP="${g//-/.}" bash "$W/install.sh" > "$W/in" 2>&1; then grep -E '^บริการหยุดและกลับมา' "$W/in" > "$W/i2"; lines "$W/i2" 2; say "ติดตั้งเสร็จแล้ว"; else say "ติดตั้งไม่สำเร็จ"; grep -E 'ไม่ผ่าน|คืนรุ่นเดิม' "$W/in" > "$W/i2"; lines "$W/i2" 4; if up; then say "เกมยังเปิดอยู่ ผู้เล่นเล่นได้"; else say "เกมไม่ตอบ กด ตรวจทั้งหมดแล้วซ่อมให้"; fi; return 1; fi;;
    undo) [ -f "$KD/prev/server/src/server.js" ] || { say "ไม่มีรุ่นก่อนหน้าให้ย้อน"; return 1; }; if diff -rq "$KD/prev/server" "$R/server" >/dev/null 2>&1 && cmp -s "$KD/prev/firebase.rules" "$R/firebase.rules"; then say "รุ่นก่อนหน้าเหมือนรุ่นที่ใช้อยู่ ไม่มีอะไรให้ย้อน"; return 1; fi
      warn60 "$A1" || return $?; hold 300; rm -rf "${KD:?}/swap"; mkdir -p "$KD/swap"; cp -a "$R/server" "$R/firebase.rules" "$KD/swap/" && cp "$UNIT" "$KD/swap/unit" || { unhold; say "เก็บรุ่นปัจจุบันไม่ได้ ไม่ได้เปลี่ยนอะไร"; return 1; }
      place "$KD/prev"; t="$(date +%s%N)"; systemctl reset-failed ipo-thai 2>/dev/null; systemctl restart ipo-thai; if wait_up 60; then rm -rf "${KD:?}/prev"; mv "$KD/swap" "$KD/prev"; if [ -z "$(git -C "$R" status --porcelain -- server firebase.rules 2>/dev/null)" ]; then rm -f "${KD:?}/rolled"; say "กลับมาใช้รุ่นล่าสุดแล้ว"; else : > "$KD/rolled"; say "ย้อนไปใช้รุ่นก่อนหน้าแล้ว กดอีกครั้งคือกลับมารุ่นใหม่"; fi; unhold; back_up "$t"
      else say "รุ่นก่อนหน้าเปิดไม่ขึ้น กำลังกลับไปรุ่นเดิม"; place "$KD/swap"; systemctl reset-failed ipo-thai 2>/dev/null; systemctl restart ipo-thai; unhold; back_up "$t"; return 1; fi;;
    patch) say "กำลังลงอัปเดต ใช้หลายนาที เกมไม่หยุด"; timeout 1800 bash "$KL/patch.sh" now > "$W/pt" 2>&1; c=$?; lines "$W/pt" 4; return "$c";;
    backup) say "กำลังสำรอง เกมไม่หยุด"; bak_now;;
    baks) find "$BK" -maxdepth 1 -name 'game-*.db.gz' -printf '%T@ %s\n' 2>/dev/null | sort -rn | head -n 14 | while read -r t n; do echo "$(TZ=Asia/Bangkok date -d "@${t%.*}" '+วันที่ %d/%m เวลา %H:%M') ขนาด $((n / 1048576)) เมกะไบต์"; done > "$W/l"; if [ -s "$W/l" ]; then lines "$W/l" 14; else say "ยังไม่มีไฟล์สำรอง"; return 1; fi;;
    bakck) T="$(newest)"; [ -n "$T" ] || { say "ยังไม่มีไฟล์สำรอง"; return 1; }; say "กำลังเปิดดูไฟล์สำรองล่าสุด"; tmp_in_bk || return 1; c=1; if nice -n 19 gzip -dc "$T" > "$TD/game.db" 2>/dev/null; then if [ -n "$U" ]; then chown "$U" "$TD/game.db" 2>/dev/null; fi; [ "$("${AS[@]+"${AS[@]}"}" nice -n 19 "$NODE" --no-warnings "$DEP/../src/heal.js" check "$TD" "" 2>/dev/null)" != ok ] || c=0; fi; rm -rf "${TD:?}"; if [ "$c" = 0 ]; then say "ไฟล์สำรอง $(TZ=Asia/Bangkok date -r "$T" '+วันที่ %d/%m เวลา %H:%M') เปิดได้และสมบูรณ์"; else say "ไฟล์สำรองล่าสุดใช้ไม่ได้ กด สำรองเดี๋ยวนี้"; fi; return "$c";;
    dbck) say "กำลังตรวจ เกมไม่หยุด"; tmp_in_bk || return 1; n="$(ACT=snap LIVE_DB="$D/game.db" SNAP_DB="$TD/offsite-tmp.db" NODE_BIN="$NODE" RUN_USER="$U" bash "$DEP/snap-live.sh" 2>/dev/null)"; c=$?; rm -rf "${TD:?}"; if [ "$c" = 0 ]; then say "ฐานข้อมูลสมบูรณ์ ${n##* } แถว"; else say "ตรวจไม่ผ่าน ผู้เฝ้าเครื่องจะกู้เองเมื่อเสียจริง ให้ผู้ช่วยดูด้วย"; fi; return "$c";;
    clean) sweep;;
    jset) judge set "$A1" "$A2";; joff) judge off;; jon) judge on;; jback) num "$A1" 1 72 || return 1; judge back "$A1";;
    cut|clip|clipmore|chat|anns|webback|webnew) game_do "{\"do\":\"$OP\"}";;
    cap|anndel) num "$A1" 0 1500 || return 1; game_do "{\"do\":\"$OP\",\"n\":$((10#$A1))}";;
    say) if [ "${#A1}" -lt 4 ] || [ "${#A1}" -gt 200 ] || printf %s "$A1" | grep -q '[<>]' || printf %s "$A1" | grep -qEf "$DEP/devwords.txt"; then say "ข้อความนี้ใช้ประกาศไม่ได้"; return 1; fi; if announce "$A1" a; then say "ประกาศแล้ว"; else say "ประกาศไม่ได้ เกมอาจไม่ตอบ"; return 1; fi;;
    *) say "เครื่องนี้ยังไม่รู้จักปุ่มนี้"; return 1;;
  esac
}
place() { rm -rf "${R:?}/server"; cp -a "$1/server" "$R/server"; cp -a "$1/firebase.rules" "$R/firebase.rules"; if [ -f "$1/unit" ]; then cat "$1/unit" > "$UNIT"; systemctl daemon-reload; fi; }
main "$@"
