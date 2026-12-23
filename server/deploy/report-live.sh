#!/usr/bin/env bash
# รายงานฉบับเต็มของตัวตรวจบนเซิร์ฟเวอร์ (รอบ 271) รันบนเครื่องเซิร์ฟเวอร์ผ่านงาน GitHub deploy-thai.yml แบบ mode=report อ่านอย่างเดียว ไม่แตะบริการและฐานข้อมูล
# ผลที่พิมพ์มีข้อความเต็มจากเครื่องผู้เล่น ห้ามพิมพ์ลงบันทึกงานหรือเก็บลงคลัง ผู้เรียกต้องเข้ารหัสก่อนเสมอ เปิดอ่านด้วย server/deploy/read-report.sh
set -euo pipefail
D="${TH_DATA_DIR:-/var/lib/ipo-thai}"
echo "#watch"; cat "$D/watch.json" 2>/dev/null || echo "{}"; echo
echo "#status"; curl -fsS --max-time 8 "http://127.0.0.1:${TH_PORT:-8787}/status" || echo "{}"; echo
echo "#log"; journalctl -u ipo-thai --since "-6 hours" --no-pager -o cat 2>/dev/null | grep -v "สถานะ {" | tail -n 120 | cut -c1-600 || true
echo "#machine"; uptime; free -m | sed -n 1,2p; df -h "$D" | tail -1; ls -l --time-style=+%F_%H:%M /var/backups/ipo-thai 2>/dev/null | tail -n 5 || true
