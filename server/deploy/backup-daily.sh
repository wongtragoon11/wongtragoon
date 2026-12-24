#!/usr/bin/env bash
# สำรองฐานข้อมูลรายวันไว้บนเครื่องเซิร์ฟเวอร์ เก็บ 14 วัน (รอบ 271) เรียกจาก /etc/cron.daily/ipo-thai-backup และจาก install.sh
# ห้ามกลับไปใช้คำสั่ง .backup ของ sqlite3: เมื่อมีคนเขียนฐานข้อมูลระหว่างทางมันเริ่มใหม่ตั้งแต่ต้น ผู้เล่นเขียนราว 31 ครั้งต่อวินาที จึงไม่มีวันจบและกินหน่วยประมวลผลไปเรื่อยๆ
#   (วัดจริง 24 ธ.ค. 2569 ฐาน 827 เมกะไบต์: ครบ 40 วินาทีเริ่มใหม่ 1,244 ครั้ง ส่วน VACUUM INTO จบใน 2 วินาที) (B271-04)
# ใช้ตัวถ่ายสำเนาเดียวกับงานสำรองนอกเครื่อง (snap-live.sh อ่านอย่างเดียว เปิดด้วยผู้ใช้ ipo ตรวจความสมบูรณ์แล้ว) แล้วบีบและเปลี่ยนชื่อเมื่อเสร็จเท่านั้น ไฟล์ครึ่งๆ กลางๆ จึงไม่ถูกนับว่าเป็นไฟล์สำรอง
set -euo pipefail
B="${BK_DIR:-/var/backups/ipo-thai}"; HERE="$(cd "$(dirname "$0")" && pwd)"; T="$B/daily-tmp"; F="$B/game-$(date +%Y%m%d).db.gz"; U="${RUN_USER-ipo}"
rm -rf "$T"; mkdir -p "$T"; if [ -n "$U" ] && [ "$(id -u)" = 0 ]; then chown "$U:$U" "$T"; fi; trap 'rm -rf "$T" "$F.tmp"' EXIT
LINE="$(ACT=snap SNAP_DB="$T/offsite-tmp.db" bash "$HERE/snap-live.sh")"
nice -n 19 gzip -c "$T/offsite-tmp.db" > "$F.tmp"; gzip -t "$F.tmp"; mv "$F.tmp" "$F"
find "$B" -maxdepth 1 -name 'game-*.db.gz' -mtime +14 -delete
echo "สำรองบนเครื่องสำเร็จ $(basename "$F") จำนวนแถว ${LINE##* } ขนาด $(du -m "$F" | cut -f1) เมกะไบต์"
# สมุดบัญชีเงิน (รอบ 278) สมุดของ (รอบ 284) และสมุดขั้นพลัง (รอบ 286) สำรองคู่กันหลังเซฟของผู้เล่นเสร็จแล้ว ไฟล์ยังไม่มี เสีย หรือถ่ายไม่ได้ ต้องไม่ทำให้การสำรองเซฟล้ม และไม่ทำให้อีกเล่มล้ม
for N in money:สมุดบัญชีเงิน items:สมุดของ realm:สมุดขั้นพลัง; do
  K="${N%%:*}"; NM="${N#*:}"; M="$(dirname "${LIVE_DB:-/var/lib/ipo-thai/game.db}")/$K.db"; G="$B/$K-$(date +%Y%m%d).db.gz"
  [ -f "$M" ] || continue
  if ML="$(ACT=snap LIVE_DB="$M" SNAP_TABLE=led SNAP_DB="$T/offsite-tmp.db" bash "$HERE/snap-live.sh" 2>/dev/null)" && nice -n 19 gzip -c "$T/offsite-tmp.db" > "$G.tmp" && gzip -t "$G.tmp" && mv "$G.tmp" "$G"; then
    find "$B" -maxdepth 1 -name "$K-*.db.gz" -mtime +14 -delete; echo "สำรอง${NM}สำเร็จ จำนวนแถว ${ML##* }"
  else rm -f "$G.tmp"; echo "สำรอง${NM}ไม่สำเร็จ เซฟของผู้เล่นสำรองแล้วครบ"; fi
done
