#!/usr/bin/env bash
# กู้เซิร์ฟเวอร์จากข้างนอก (รอบ 309) รันบนเครื่องเซิร์ฟเวอร์ด้วยสิทธิ์ root ผ่านงาน GitHub deploy-thai.yml แบบ mode=rescue ใช้เมื่อถามหน้าสถานะจากข้างนอกแล้วไม่ตอบ
# ทำอะไร: เอาป้ายพักงานออก เปิดบริการที่หยุดอยู่ เริ่มผู้เฝ้าเครื่องใหม่ แล้วรอจนเกมและทางเข้าเว็บตอบ ตัวกู้จริงคือผู้เฝ้าเครื่อง (keeper.sh) สายขาดกลางทางมันกู้ต่อเอง   ทุกอย่างปกติอยู่แล้ว = ไม่แตะเกมและ Caddy ผู้เล่นไม่หลุด
set -u; K="${KEEP_CONF:-/etc/ipo-keeper.conf}"; if [ -f "$K" ]; then . "$K"; fi; H="${KEEP_HOST:-}"
up() { curl -fsS -o /dev/null -m 5 http://127.0.0.1:8787/healthz 2>/dev/null; }; door() { curl -fsSk -o /dev/null -m 6 --resolve "$H:443:127.0.0.1" "https://$H/healthz" 2>/dev/null; }
see() { echo "เกม $(up && echo ตอบ || echo ไม่ตอบ) ทางเข้าเว็บ $(door && echo ตอบ || echo ไม่ตอบ) บริการ $(systemctl is-active ipo-thai caddy ipo-keeper 2>/dev/null | tr '\n' ' ')"; }
echo "ก่อนกู้: $(see)"; rm -f /run/ipo-keeper/hold; T="$(date '+%F %T')"
for u in ipo-thai caddy ipo-keeper ipo-keeper-wake.path; do systemctl unmask "$u" >/dev/null 2>&1; systemctl enable -q "$u" 2>/dev/null; systemctl reset-failed "$u" 2>/dev/null; systemctl is-active -q "$u" || systemctl start --no-block "$u"; done
if [ -x /usr/local/lib/ipo-keeper/keeper.sh ]; then systemctl restart ipo-keeper; elif ! up; then systemctl restart ipo-thai; fi; [ -x /usr/local/lib/ipo-keeper/keeper.sh ] || door || systemctl restart caddy
for i in $(seq 1 240); do if up && door; then echo "ผ่าน: กู้แล้ว $(see)"; journalctl -u ipo-keeper --since "$T" --no-pager -o cat 2>/dev/null | cut -c1-200 | tail -n 12; exit 0; fi; sleep 2; done
echo "ไม่ผ่าน: $(see)"; journalctl -u ipo-keeper --since "$T" --no-pager -o cat | cut -c1-220 | tail -n 30; journalctl -u ipo-thai -n 12 --no-pager -o cat | cut -c1-220; exit 1
