#!/usr/bin/env bash
# ตัวติดตั้งเซิร์ฟเวอร์ไทยบนเครื่อง Ubuntu 24.04 (รอบ 267 ขั้นที่ 2) รันด้วยสิทธิ์ root รันซ้ำได้ (ครั้งถัดไปคือการอัปเดต)
# ใช้: BRANCH=round267 PUBLIC_IP=1.2.3.4 bash install.sh   ไม่มีความลับในไฟล์นี้
# ติดตั้ง: Node 22 (จาก nodejs.org ตรวจลายนิ้วมือไฟล์) โค้ดจากคลัง (เฉพาะโฟลเดอร์ server และไฟล์กฎ) บริการ ipo-thai (ผู้ใช้ ipo ไม่ใช่ root)
#          Caddy รับ https และ wss แล้วส่งต่อให้โปรแกรมที่ 127.0.0.1:8787 ออกใบรับรองและต่ออายุเอง ไฟร์วอลล์เปิดเฉพาะ 22 80 443 และสำรองฐานข้อมูลทุกวันเก็บ 14 วัน
set -euo pipefail
BRANCH="${BRANCH:-main}"; REPO="https://github.com/wongtragoon11/wongtragoon.git"; NODE_V="v22.24.0"
PUBLIC_IP="${PUBLIC_IP:-$(curl -fsS4 --max-time 10 https://api.ipify.org || hostname -I | awk '{print $1}')}"
HOST="$(echo "$PUBLIC_IP" | tr . -).sslip.io"
export DEBIAN_FRONTEND=noninteractive
echo "== 1 แพ็กเกจพื้นฐาน"; apt-get update -qq; apt-get install -y -qq curl git xz-utils ufw sqlite3 caddy >/dev/null
echo "== 2 Node $NODE_V"
if [ "$(/opt/node22/bin/node -v 2>/dev/null || true)" != "$NODE_V" ]; then
  cd /tmp; F="node-$NODE_V-linux-x64.tar.xz"; curl -fsSLO "https://nodejs.org/dist/$NODE_V/$F"; curl -fsSLO "https://nodejs.org/dist/$NODE_V/SHASUMS256.txt"
  grep " $F\$" SHASUMS256.txt | sha256sum -c -; rm -rf /opt/node22; mkdir -p /opt/node22; tar -xJf "$F" -C /opt/node22 --strip-components=1; rm -f "$F" SHASUMS256.txt
fi
echo "== 3 ผู้ใช้และโค้ด (สาขา $BRANCH)"
id ipo >/dev/null 2>&1 || useradd --system --home /opt/ipo-thai --shell /usr/sbin/nologin ipo
mkdir -p /opt/ipo-thai /var/lib/ipo-thai /var/backups/ipo-thai; chown ipo:ipo /var/lib/ipo-thai /var/backups/ipo-thai
if [ ! -d /opt/ipo-thai/repo/.git ]; then rm -rf /opt/ipo-thai/repo; git clone -q --depth 1 --filter=blob:none --sparse -b "$BRANCH" "$REPO" /opt/ipo-thai/repo; git -C /opt/ipo-thai/repo sparse-checkout set server; fi
OLD="$(git -C /opt/ipo-thai/repo rev-parse HEAD)"
git -C /opt/ipo-thai/repo fetch -q --depth 1 origin "$BRANCH"; git -C /opt/ipo-thai/repo checkout -q -B "$BRANCH" FETCH_HEAD
test -f /opt/ipo-thai/repo/firebase.rules && test -f /opt/ipo-thai/repo/server/src/server.js
echo "== 3.5 ลองเปิดโค้ดและกฎใหม่ข้างๆ ก่อน บริการจริงยังไม่ถูกแตะ (รอบ 271)"
( cd /opt/ipo-thai/repo && exec runuser -u ipo -- env TH_MEMORY_ONLY=1 TH_HOST=127.0.0.1 TH_PORT=18787 /opt/node22/bin/node --no-warnings server/src/server.js ipo-try ) >/tmp/ipo-try.log 2>&1 & TRY=$!
ok=0; for i in $(seq 1 40); do if curl -fsS --max-time 2 http://127.0.0.1:18787/status 2>/dev/null | grep -q '"ok":true'; then ok=1; break; fi; sleep 0.25; done
pkill -u ipo -f 'server.js ipo-try' 2>/dev/null || true; wait "$TRY" 2>/dev/null || true
if [ "$ok" != 1 ]; then echo "ไม่ผ่าน: โค้ดใหม่เปิดไม่ได้ คืนโค้ดเดิม บริการจริงไม่ถูกแตะ"; tail -n 5 /tmp/ipo-try.log | cut -c1-300; git -C /opt/ipo-thai/repo checkout -q -B "$BRANCH" "$OLD"; exit 1; fi
echo "โค้ดใหม่เปิดได้"
echo "== 3.6 ส่วนตรวจส่วนตัว (รอบ 283) ไม่มีหรือเปิดไม่ได้ ติดตั้งต่อ เกมทำงานเหมือนไม่มี"
if [ -f /opt/ipo-thai/repo/server/deploy/side-live.sh ]; then ACT=key bash /opt/ipo-thai/repo/server/deploy/side-live.sh || true; if [ -f /opt/ipo-thai/repo/server/private/side.sealed ]; then ACT=put WAIT=0 SEALED=/opt/ipo-thai/repo/server/private/side.sealed bash /opt/ipo-thai/repo/server/deploy/side-live.sh || true; fi; fi
echo "== 4 บริการ"
cat > /etc/systemd/system/ipo-thai.service <<EOF
[Unit]
Description=IPO Thai game server
After=network-online.target
Wants=network-online.target
[Service]
User=ipo
Group=ipo
WorkingDirectory=/opt/ipo-thai/repo
Environment=TH_HOST=127.0.0.1 TH_PORT=8787 TH_DATA_DIR=/var/lib/ipo-thai TH_TRUST_PROXY=1 NODE_ENV=production TH_DEFLATE=0
ExecStart=/opt/node22/bin/node --no-warnings server/src/server.js
Restart=always
RestartSec=2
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
for i in $(seq 1 240); do curl -fsS --max-time 2 http://127.0.0.1:8787/status >/dev/null 2>&1 && break; sleep 0.25; done; echo "บริการหยุดและกลับมาใน $(( ($(date +%s%N) - T0) / 1000000 )) มิลลิวินาที"
echo "== 5 Caddy ($HOST)"
cat > /tmp/Caddyfile.new <<EOF
$HOST {
	encode zstd gzip
	reverse_proxy 127.0.0.1:8787
}
EOF
if cmp -s /tmp/Caddyfile.new /etc/caddy/Caddyfile && systemctl is-active -q caddy; then echo "ค่าตั้งเดิม ไม่เริ่มใหม่ (ผู้เล่นไม่หลุดซ้ำ)"; else install -m 644 /tmp/Caddyfile.new /etc/caddy/Caddyfile; systemctl enable -q caddy; systemctl restart caddy; fi
echo "== 6 ไฟร์วอลล์"; ufw allow 22/tcp >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ufw --force enable >/dev/null
echo "== 7 ตรวจ"
for i in $(seq 1 20); do curl -fsS --max-time 3 http://127.0.0.1:8787/status >/dev/null 2>&1 && break; sleep 1; done
echo "ในเครื่อง: $(curl -fsS --max-time 5 http://127.0.0.1:8787/status | cut -c1-160)"
ok=0; for i in $(seq 1 30); do if curl -fsS --max-time 8 "https://$HOST/status" >/dev/null 2>&1; then ok=1; break; fi; sleep 4; done
if [ "$ok" = 1 ]; then echo "ผ่าน: https://$HOST/status ตอบแล้ว"; else echo "ยังไม่ผ่าน: https://$HOST/status ยังไม่ตอบ"; journalctl -u caddy -n 25 --no-pager | cut -c1-220; exit 1; fi
echo "== 8 ไฟล์สำรองบนเครื่อง"
if [ -n "$(find /var/backups/ipo-thai -maxdepth 1 -name 'game-*.db.gz' -mmin -1200 -size +1M 2>/dev/null | head -1)" ]; then echo "มีไฟล์สำรองใน 20 ชั่วโมงแล้ว"; else timeout 600 bash /opt/ipo-thai/repo/server/deploy/backup-daily.sh || { echo "ไม่ผ่าน: สำรองบนเครื่องไม่สำเร็จ บริการทำงานตามปกติ"; exit 1; }; fi
