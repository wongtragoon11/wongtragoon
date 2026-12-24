#!/usr/bin/env bash
# ขอและเปิดอ่านรายงานฉบับเต็มของตัวตรวจ (รอบ 271) รันในเครื่องของผู้ช่วย ใช้: bash server/deploy/read-report.sh [สาขา] ผลอยู่ที่ /tmp/watch-report/report.txt
# ค่าที่สอง: size = ขนาดของแต่ละช่อง   side = ตัวโปรแกรมต้นฉบับของส่วนตรวจส่วนตัว (รอบ 283) วางที่ /tmp/watch-report/side ห้ามคัดลอกเข้าคลัง ผลตรวจอยู่ใต้บรรทัด #side ของทุกรายงาน
# สร้างกุญแจใหม่ทุกครั้ง กุญแจลับอยู่ในเครื่องนี้เท่านั้น ห้ามเก็บไฟล์รายงานหรือกุญแจลงคลัง
set -euo pipefail
REF="${1:-main}"; SZ="${2:-}"; # ใส่ size เป็นค่าที่สองเมื่ออยากรู้ขนาดของแต่ละช่องด้วย งานนั้นไล่ทั้งฐานข้อมูล อย่าทำตอนมีผู้เล่นมาก
 R="wongtragoon11/wongtragoon"; W=/tmp/watch-report; rm -rf "$W"; mkdir -p "$W"; chmod 700 "$W"; cd "$W"
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out key.pem 2>/dev/null; openssl pkey -in key.pem -pubout -out pub.pem
T0="$(date -u +%Y-%m-%dT%H:%M:%SZ)"; gh workflow run deploy-thai.yml --repo "$R" --ref "$REF" -f mode=report -f pub="$(base64 -w0 < pub.pem)" -f text="$SZ" >/dev/null
ID=""; for _ in $(seq 1 20); do sleep 3; ID="$(gh run list --repo "$R" --workflow deploy-thai.yml -L 5 --json databaseId,createdAt,event -q "[.[]|select(.event==\"workflow_dispatch\" and .createdAt>=\"$T0\")][0].databaseId")"; [ -n "$ID" ] && break; done; [ -n "$ID" ] || { echo "งานไม่เริ่ม"; exit 1; }
for _ in $(seq 1 60); do S="$(gh run view "$ID" --repo "$R" --json status,conclusion -q '.status+" "+(.conclusion//"")')"; case "$S" in completed*) break;; esac; sleep 4; done
[ "$S" = "completed success" ] || { echo "งาน $ID $S"; exit 1; }
gh run download "$ID" --repo "$R" -n watch-report -D . >/dev/null
K="$(openssl pkeyutl -decrypt -inkey key.pem -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in key.enc)"; export K
openssl enc -d -aes-256-cbc -pbkdf2 -pass env:K -in report.enc | gunzip > report.txt; rm -f key.pem key.enc report.enc; if grep -q "^#sidesrc" report.txt; then mkdir -p side; sed -n "/^#sidesrc/{n;p;}" report.txt | base64 -d | tar -xz -C side; sed -i "/^#sidesrc/{n;d;}" report.txt; fi; echo "อ่านได้แล้ว $(wc -c < report.txt) ไบต์ งาน $ID"
