#!/usr/bin/env bash
# ตัวติดตั้งเซิร์ฟเวอร์ไทยบนเครื่อง Ubuntu 24.04 (รอบ 267 ขั้นที่ 2) รันด้วยสิทธิ์ root รันซ้ำได้ (ครั้งถัดไปคือการอัปเดต)
# ใช้: BRANCH=round267 PUBLIC_IP=1.2.3.4 bash install.sh   ไม่มีความลับในไฟล์นี้
# ติดตั้ง: Node 22 (จาก nodejs.org ตรวจลายนิ้วมือไฟล์) โค้ดจากคลัง (เฉพาะโฟลเดอร์ server และไฟล์กฎ) บริการ ipo-thai (ผู้ใช้ ipo ไม่ใช่ root)
#          Caddy รับ https และ wss แล้วส่งต่อให้โปรแกรมที่ 127.0.0.1:8787 ออกใบรับรองและต่ออายุเอง ไฟร์วอลล์เปิดเฉพาะ 22 80 443 และสำรองฐานข้อมูลทุกวันเก็บ 14 วัน
# รอบ 309: รุ่นใหม่เปิดไม่ขึ้นหรือติดตั้งล้มกลางทาง คืนรุ่นเดิมให้เอง และวางผู้เฝ้าเครื่อง (server/deploy/keeper.sh) ระหว่างติดตั้งวางป้ายพักงานให้มัน   DRILL=1 ใช้ตอนซ้อมบนเครื่องเปล่าเท่านั้น (ใบรับรองออกเองในเครื่อง)
# ทั้งไฟล์อยู่ในฟังก์ชันเดียว bash จึงอ่านครบก่อนเริ่มทำ สายขาดกลางทางไม่ทำให้รันครึ่งไฟล์
set -euo pipefail
main() {
R=/opt/ipo-thai/repo; KD=/var/lib/ipo-keeper; KR=/run/ipo-keeper; KL=/usr/local/lib/ipo-keeper; CODE_NEW=0
step() { echo "== $1"; mkdir -p "$KR" "$KD"; echo $(($(date +%s) + 300)) > "$KR/hold"; } # ป้ายพักงานต่ออายุทุกขั้น ตัวติดตั้งหายไปเฉยๆ ผู้เฝ้าเครื่องกลับมาทำงานเองใน 5 นาที
up() { curl -fsS -o /dev/null --max-time 4 http://127.0.0.1:8787/healthz 2>/dev/null; }
wait_up() { local i; for i in $(seq 1 "$1"); do up && return 0; if [ $((i % 8)) = 0 ] && [ "$(systemctl show ipo-thai -p NRestarts --value 2>/dev/null || echo 0)" -ge 3 ]; then return 1; fi; sleep 0.25; done; return 1; } # เปิดแล้วล้มวน 3 ครั้ง ไม่ต้องรอครบเวลา
# คืนโค้ดและไฟล์บริการที่ทำงานอยู่ก่อนติดตั้ง ไม่มีก็ใช้รุ่นที่ผู้เฝ้าเครื่องเก็บไว้
put_back() {
  local s; CODE_NEW=0; for s in prev good; do if [ -f "$KD/$s/server/src/server.js" ]; then
    rm -rf "$R/server"; cp -a "$KD/$s/server" "$R/server"; cp -a "$KD/$s/firebase.rules" "$R/firebase.rules"; if [ -f "$KD/$s/unit" ]; then cat "$KD/$s/unit" > /etc/systemd/system/ipo-thai.service; systemctl daemon-reload; fi; echo "คืนรุ่นเดิมแล้ว ($s)"; return 0; fi; done
  echo "ไม่มีรุ่นเดิมให้คืน"; return 1
}
bye() { local c=$?; trap - EXIT; if [ "$c" != 0 ] && [ "$CODE_NEW" = 1 ]; then put_back || true; fi; rm -f "$KR/hold"; exit "$c"; }
trap bye EXIT; trap 'exit 1' HUP INT TERM
BRANCH="${BRANCH:-main}"; REPO="https://github.com/wongtragoon11/wongtragoon.git"; NODE_V="v22.24.0"
PUBLIC_IP="${PUBLIC_IP:-$(curl -fsS4 --max-time 10 https://api.ipify.org || hostname -I | awk '{print $1}')}"
HOST="$(echo "$PUBLIC_IP" | tr . -).sslip.io"
export DEBIAN_FRONTEND=noninteractive
step "0 พักผู้เฝ้าเครื่อง"
# กำลังกู้อยู่ต้องรอให้จบก่อน สองตัวแตะฐานข้อมูลพร้อมกันไม่ได้
if systemctl is-active -q ipo-keeper 2>/dev/null; then for i in $(seq 1 900); do if grep -q '"hold":1' "$KR/state.json" 2>/dev/null; then break; fi; if [ $((i % 60)) = 0 ]; then step "0 รอผู้เฝ้าเครื่องกู้ให้จบ $i วินาที"; fi; systemctl is-active -q ipo-keeper || break; sleep 1; done; fi
step "1 แพ็กเกจพื้นฐาน"; NEED=""; for i in curl git xz-utils ufw sqlite3 unattended-upgrades caddy; do dpkg -s "$i" 2>/dev/null | grep -q '^Status: install ok installed' || NEED="$NEED $i"; done
if [ -n "$NEED" ]; then apt-get update -qq; apt-get install -y -qq $NEED >/dev/null; else echo "มีครบแล้ว ไม่แตะ (ลงซ้ำอาจอัปเดต Caddy แล้วเริ่มใหม่ ผู้เล่นหลุดทุกคน)"; fi
step "2 Node $NODE_V"
if [ "$(/opt/node22/bin/node -v 2>/dev/null || true)" != "$NODE_V" ]; then
  cd /tmp; F="node-$NODE_V-linux-x64.tar.xz"; curl -fsSLO "https://nodejs.org/dist/$NODE_V/$F"; curl -fsSLO "https://nodejs.org/dist/$NODE_V/SHASUMS256.txt"
  grep " $F\$" SHASUMS256.txt | sha256sum -c -; rm -rf /opt/node22; mkdir -p /opt/node22; tar -xJf "$F" -C /opt/node22 --strip-components=1; rm -f "$F" SHASUMS256.txt
fi
step "3 ผู้ใช้และโค้ด (สาขา $BRANCH)"
id ipo >/dev/null 2>&1 || useradd --system --home /opt/ipo-thai --shell /usr/sbin/nologin ipo
mkdir -p /opt/ipo-thai /var/lib/ipo-thai /var/backups/ipo-thai; chown ipo:ipo /var/lib/ipo-thai /var/backups/ipo-thai
if [ ! -d /opt/ipo-thai/repo/.git ]; then rm -rf /opt/ipo-thai/repo; git clone -q --depth 1 --filter=blob:none --sparse -b "$BRANCH" "$REPO" /opt/ipo-thai/repo; git -C /opt/ipo-thai/repo sparse-checkout set server; fi
# เก็บรุ่นที่ทำงานอยู่ตอนนี้ไว้คืน (คัดจากไฟล์จริง ไม่ใช่จาก git เพราะผู้เฝ้าเครื่องอาจถอยรุ่นด้วยการเปลี่ยนโฟลเดอร์)
rm -rf "$KD/prev" "$KD/prev.new"; if [ -f "$R/server/src/server.js" ] && up; then mkdir -p "$KD/prev.new"; cp -a "$R/server" "$R/firebase.rules" "$KD/prev.new/"; cp /etc/systemd/system/ipo-thai.service "$KD/prev.new/unit"; mv "$KD/prev.new" "$KD/prev"; if [ ! -d "$KD/good/server" ]; then rm -rf "$KD/good"; cp -a "$KD/prev" "$KD/good"; fi; fi
git -C "$R" fetch -q --depth 1 origin "$BRANCH"; CODE_NEW=1; git -C "$R" checkout -q -f -B "$BRANCH" FETCH_HEAD; git -C "$R" clean -fdq -- server
test -f /opt/ipo-thai/repo/firebase.rules && test -f /opt/ipo-thai/repo/server/src/server.js
step "3.5 ลองเปิดโค้ดและกฎใหม่ข้างๆ ก่อน บริการจริงยังไม่ถูกแตะ (รอบ 271)"
( cd /opt/ipo-thai/repo && exec runuser -u ipo -- env TH_MEMORY_ONLY=1 TH_HOST=127.0.0.1 TH_PORT=18787 /opt/node22/bin/node --no-warnings server/src/server.js ipo-try ) >/tmp/ipo-try.log 2>&1 & TRY=$!
ok=0; for i in $(seq 1 40); do if curl -fsS --max-time 2 http://127.0.0.1:18787/status 2>/dev/null | grep -q '"ok":true'; then ok=1; break; fi; sleep 0.25; done
pkill -u ipo -f 'server.js ipo-try' 2>/dev/null || true; wait "$TRY" 2>/dev/null || true
if [ "$ok" != 1 ]; then echo "ไม่ผ่าน: โค้ดใหม่เปิดไม่ได้ คืนโค้ดเดิม บริการจริงไม่ถูกแตะ"; tail -n 5 /tmp/ipo-try.log | cut -c1-300; exit 1; fi
echo "โค้ดใหม่เปิดได้"
step "3.6 ส่วนตรวจส่วนตัว (รอบ 283) ไม่มีหรือเปิดไม่ได้ ติดตั้งต่อ เกมทำงานเหมือนไม่มี"
if [ -f /opt/ipo-thai/repo/server/deploy/side-live.sh ]; then ACT=key bash /opt/ipo-thai/repo/server/deploy/side-live.sh || true; if [ -f /opt/ipo-thai/repo/server/private/side.sealed ]; then ACT=put WAIT=0 SEALED=/opt/ipo-thai/repo/server/private/side.sealed bash /opt/ipo-thai/repo/server/deploy/side-live.sh || true; fi; fi
step "4 บริการ"
cat > /etc/systemd/system/ipo-thai.service <<EOF
[Unit]
Description=IPO Thai game server
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0
[Service]
User=ipo
Group=ipo
WorkingDirectory=/opt/ipo-thai/repo
Environment=TH_HOST=127.0.0.1 TH_PORT=8787 TH_DATA_DIR=/var/lib/ipo-thai TH_TRUST_PROXY=1 NODE_ENV=production TH_DEFLATE=1 TH_KEEPER=/run/ipo-keeper/state.json
ExecStart=/opt/node22/bin/node --no-warnings server/src/server.js
Restart=always
RestartSec=1
TimeoutStopSec=8
OOMScoreAdjust=-600
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/ipo-thai
MemoryMax=2G
LimitNOFILE=65536
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/cron.daily/ipo-thai-backup <<'EOF'
#!/bin/sh
# สำรองฐานข้อมูลเซิร์ฟเวอร์ไทยทุกวัน เก็บ 14 วัน ตัวงานอยู่ในคลัง (รอบ 271)
exec bash /opt/ipo-thai/repo/server/deploy/backup-daily.sh
EOF
chmod 755 /etc/cron.daily/ipo-thai-backup
systemctl daemon-reload; systemctl enable -q ipo-thai
echo "ข้อมูลที่ต้องอยู่ข้ามการเริ่มใหม่ (รอบ 276): $(timeout 30 runuser -u ipo -- env TH_DATA_DIR=/var/lib/ipo-thai /opt/node22/bin/node --no-warnings /opt/ipo-thai/repo/server/src/carry.js 2>&1 | tail -n 1 | cut -c1-200 || true)"
T0=$(date +%s%N); systemctl restart ipo-thai
if ! wait_up 240; then echo "รุ่นใหม่เปิดไม่ขึ้น"; journalctl -u ipo-thai -n 12 --no-pager -o cat | cut -c1-240 || true
  if put_back; then systemctl reset-failed ipo-thai || true; systemctl restart ipo-thai || true; if wait_up 240; then echo "ไม่ผ่าน: กลับไปใช้รุ่นเดิมแล้ว ผู้เล่นเล่นได้ตามปกติ"; else echo "ไม่ผ่าน: รุ่นเดิมก็ยังไม่ตอบ ผู้เฝ้าเครื่องจะกู้ต่อ"; fi; fi; exit 1; fi
CODE_NEW=0; rm -f "$KD/rolled"; echo "บริการหยุดและกลับมาใน $(( ($(date +%s%N) - T0) / 1000000 )) มิลลิวินาที"
step "5 Caddy ($HOST)"
# ประตูเว็บดับแล้วต้องกลับมาเอง แพ็กเกจของ Ubuntu ไม่ได้ตั้งไว้ (B309-02) สั่งแค่ daemon-reload ไม่เริ่ม Caddy ใหม่
mkdir -p /etc/systemd/system/caddy.service.d; printf '[Unit]\nStartLimitIntervalSec=0\n[Service]\nRestart=always\nRestartSec=1\nOOMScoreAdjust=-500\n' > /etc/systemd/system/caddy.service.d/ipo.conf; systemctl daemon-reload
TLS=""; if [ "${DRILL:-0}" = 1 ]; then TLS="	tls internal"; fi
cat > /tmp/Caddyfile.new <<EOF
$HOST {
$TLS
	encode zstd gzip
	handle /panel* {
		reverse_proxy 127.0.0.1:8788
	}
	handle {
		reverse_proxy 127.0.0.1:8787
	}
}
EOF
sed -i '/^$/d' /tmp/Caddyfile.new
if cmp -s /tmp/Caddyfile.new /etc/caddy/Caddyfile && systemctl is-active -q caddy; then echo "ค่าตั้งเดิม ไม่เริ่มใหม่ (ผู้เล่นไม่หลุดซ้ำ)"; else install -m 644 /tmp/Caddyfile.new /etc/caddy/Caddyfile; systemctl enable -q caddy; systemctl restart caddy; if [ -n "$TLS" ]; then sleep 3; caddy trust >/dev/null 2>&1 || true; fi; fi
# ทางเข้าของผู้ดูแล (22) กั้นที่อยู่ที่ต่อเกิน 5 ครั้งใน 30 วินาที (รอบ 316 door.sh)   เครื่องซ้อมสั่งงานถี่กว่านั้นจากที่อยู่เดียว จึงยกเว้นให้เฉพาะเครื่องซ้อม
step "6 ไฟร์วอลล์"; if [ "${DRILL:-0}" = 1 ]; then ufw allow from 10.0.2.2 to any port 22 proto tcp >/dev/null; fi; ufw limit 22/tcp >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ufw --force enable >/dev/null
step "7 ตรวจ"
for i in $(seq 1 20); do curl -fsS --max-time 3 http://127.0.0.1:8787/status >/dev/null 2>&1 && break; sleep 1; done
echo "ในเครื่อง: $(curl -fsS --max-time 5 http://127.0.0.1:8787/status | cut -c1-160)"
ok=0; for i in $(seq 1 30); do if curl -fsS --max-time 8 "https://$HOST/status" >/dev/null 2>&1; then ok=1; break; fi; sleep 4; done
if [ "$ok" = 1 ]; then echo "ผ่าน: https://$HOST/status ตอบแล้ว"; else echo "ยังไม่ผ่าน: https://$HOST/status ยังไม่ตอบ"; journalctl -u caddy -n 25 --no-pager | cut -c1-220; exit 1; fi
step "7.5 ผู้เฝ้าเครื่อง (รอบ 309)"
cp /etc/caddy/Caddyfile "$KD/Caddyfile" # เว็บตอบแล้ว ค่าตั้งชุดนี้ใช้ได้
printf 'kernel.panic=10\nkernel.panic_on_oops=1\n' > /etc/sysctl.d/60-ipo.conf; sysctl -q -p /etc/sysctl.d/60-ipo.conf || true # เครื่องล้มแล้วเปิดใหม่เองใน 10 วินาที
mkdir -p "$KL"; for i in deploy/keeper.sh deploy/door.sh deploy/patch.sh deploy/hangwhy.js src/copylog.js src/heal.js; do install -m 755 "$R/server/$i" "$KL/$(basename "$i").new"; mv -f "$KL/$(basename "$i").new" "$KL/$(basename "$i")"; done # เปลี่ยนชื่อทับ ตัวที่กำลังทำงานอ่านไฟล์เดิมต่อได้
{ grep -vE '^(KEEP_HOST|PATCH_AT)=' /etc/ipo-keeper.conf 2>/dev/null || true; echo "KEEP_HOST=$HOST"; if [ "${DRILL:-0}" = 1 ]; then echo "PATCH_AT=$(date -d '+12 hours' +%H:%M)"; fi; } > /tmp/ipo-keeper.conf; install -m 644 /tmp/ipo-keeper.conf /etc/ipo-keeper.conf
bash "$KL/patch.sh" set # อัปเดตความปลอดภัยของเครื่องทุกคืน (รอบ 316) เครื่องซ้อมตั้งเวลาไว้อีก 12 ชั่วโมง จะได้ไม่ชนกับข้อที่วัดเวลา
for i in ipo-keeper.service ipo-keeper-wake.path ipo-keeper-wake.service; do install -m 644 "$R/server/deploy/$i" "/etc/systemd/system/$i"; done
rm -f /var/lib/ipo-thai/inbox/wake-keeper "$KR/hold"; systemctl daemon-reload; systemctl enable -q ipo-keeper ipo-keeper-wake.path; systemctl restart ipo-keeper ipo-keeper-wake.path
ok=0; for i in $(seq 1 30); do sleep 1; if systemctl is-active -q ipo-keeper && [ -n "$(find "$KR/state.json" -mmin -0.3 2>/dev/null)" ]; then ok=1; break; fi; done
if [ "$ok" = 1 ]; then echo "ผ่าน: ผู้เฝ้าเครื่องทำงานแล้ว"; else echo "ไม่ผ่าน: ผู้เฝ้าเครื่องไม่ทำงาน เกมทำงานตามปกติ"; journalctl -u ipo-keeper -n 20 --no-pager -o cat | cut -c1-220; exit 1; fi
step "7.7 แผงปุ่มของผู้บงการ (รอบ 349) เปิดไม่ขึ้นก็ติดตั้งต่อ เกมไม่เกี่ยว"; if [ -f "$R/server/deploy/panel-live.sh" ]; then PANEL_REPO="$R" ACT=set bash "$R/server/deploy/panel-live.sh" || true; fi; rm -f "$KR/hold"
echo "== 8 ไฟล์สำรองบนเครื่อง"
if [ -n "$(find /var/backups/ipo-thai -maxdepth 1 -name 'game-*.db.gz' -mmin -1200 -size +1M 2>/dev/null | head -1)" ]; then echo "มีไฟล์สำรองใน 20 ชั่วโมงแล้ว"; else timeout 600 bash /opt/ipo-thai/repo/server/deploy/backup-daily.sh || { echo "ไม่ผ่าน: สำรองบนเครื่องไม่สำเร็จ บริการทำงานตามปกติ"; exit 1; }; fi
}
main "$@" </dev/null
