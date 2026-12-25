#!/usr/bin/env bash
# ซ้อมทางเข้าของผู้ดูแลเครื่องกับระบบจริง (รอบ 316) รันในเครื่องของ GitHub โดย .github/workflows/drill.yml กับเครื่องจำลองที่เปิดไว้แล้ว (ssh vm) ห้ามชี้ไปเครื่องจริง ความลับในไฟล์นี้ใช้กับเครื่องจำลองเท่านั้น
# ใช้สคริปต์ตัวจริงทุกตัว (door-do.sh door-ssh.sh door-key.js door.sh keeper.sh) ทำพังทีละแบบ แล้วดูจากข้างนอกว่าเข้าได้ทางไหนบ้าง   check = ตรวจครั้งสุดท้ายหลังเครื่องดับและเปิดใหม่หลายแบบ
set -u; H="$(cd "$(dirname "${BASH_SOURCE[0]}")/../deploy" && pwd)"; export TH_SSH_HOST=127.0.0.1 TH_SSH_PORT=2222 DOOR_KNOWN="$HOME/vm/known" TH_SSH_PASSWORD=Drill-Only-316 SSHPASS=Drill-Only-316 BACKUP_PASSWORD=Drill-Backup-316 GAP=1; P=0; F=0
if [ "$(ssh vm 'grep -c "tls internal" /etc/caddy/Caddyfile' 2>/dev/null)" != 1 ]; then echo "ไม่ใช่เครื่องซ้อม ไม่ทำ"; exit 2; fi
ok() { if [ "$1" = "$2" ]; then P=$((P + 1)); echo "ผ่าน $3"; else F=$((F + 1)); echo "FAIL $3 ได้ $(tr '\n' ' ' <<< "$1" | cut -c1-500) ต้องการ $2"; fi; }
D() { echo "== $*" >> /tmp/do.log; bash "$H/door-do.sh" "$@" 2>&1 | tee -a /tmp/do.log; } # ผลเต็มของทุกคำสั่งพิมพ์ท้ายงานเมื่อมีข้อไม่ผ่าน
way() { ssh -F /dev/null -p 2222 -o BatchMode=yes -o PubkeyAuthentication=no -o PreferredAuthentications=none -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=5 -o LogLevel=ERROR root@127.0.0.1 true 2>&1 | sed -n 's/.*Permission denied (\([a-z,-]*\)).*/\1/p'; }
pw() { if sshpass -e ssh -F /dev/null -p 2222 -o PubkeyAuthentication=no -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=5 -o LogLevel=ERROR root@127.0.0.1 true 2>/dev/null; then echo เข้าได้; else echo เข้าไม่ได้; fi; }
adm() { ssh vm 'sed -n "s/.*\"adm\":\([-0-9]*\).*/\1/p" /run/ipo-keeper/state.json'; }; waitadm() { local i v=""; for i in $(seq 1 40); do v="$(adm)"; [ "$v" != "$1" ] || break; sleep 2; done; echo "$v"; }
pat() { ssh vm 'sed -n "s/.*\"pat\":\([-0-9]*\).*/\1/p" /run/ipo-keeper/state.json'; }
if [ "${1:-}" = check ]; then ok "$(D check | grep -c '^ผ่าน')" 2 "ฎ1 หลังเครื่องดับและเปิดใหม่ทุกแบบ ยังเข้าได้ด้วยกุญแจเท่านั้น"; ok "$(pw)" เข้าไม่ได้ "ฎ2 รหัสผ่านจริงเข้าไม่ได้"; exit $F; fi

# ให้เหมือนเครื่องจริงก่อนรอบนี้: root เข้าด้วยรหัสผ่านได้
ssh vm "echo 'root:$SSHPASS' | chpasswd; echo 'PasswordAuthentication yes' > /etc/ssh/sshd_config.d/50-cloud-init.conf; echo 'PermitRootLogin yes' >> /etc/ssh/sshd_config; systemctl reload-or-restart ssh"; sleep 1; ok "$(pw)" เข้าได้ "ฐ0 เครื่องจำลองเข้าด้วยรหัสผ่านได้เหมือนเครื่องจริง"
O="$(D host)"; grep -E '^\[127\.0\.0\.1\]:2222 ssh-ed25519 ' <<< "$O" > "$DOOR_KNOWN"; ok "$(wc -l < "$DOOR_KNOWN")" 1 "ฐ1 อ่านลายนิ้วมือของเครื่องจากสองทางตรงกัน"
bash "$H/door-ssh.sh" key > /tmp/key.log; O="$(D add)"; ok "$(grep -c '^ผ่าน' <<< "$O")" 1 "ฐ2 ใส่กุญแจด้วยรหัสผ่าน แล้วเข้าด้วยกุญแจได้"; ok "$(way)" publickey,password "ฐ3 ใส่กุญแจแล้วรหัสผ่านยังไม่ถูกปิด"; ok "$(D add | grep -c อยู่แล้ว) $(ssh vm 'grep -c " ipo-door$" /root/.ssh/authorized_keys; wc -l < /root/.ssh/authorized_keys' | tr '\n' ' ')" "1 1 2 " "ฐ4 สั่งซ้ำไม่ซ้อน กุญแจเดิมของเครื่องยังอยู่"
ssh vm 'echo "BadLine yes" > /etc/ssh/sshd_config.d/10-bad.conf'; O="$(D lock)"; ssh vm 'rm -f /etc/ssh/sshd_config.d/10-bad.conf'; ok "$(grep -c 'มีที่ผิดอยู่' <<< "$O") $(pw)" "1 เข้าได้" "ฑ1 ค่าตั้งของเครื่องมีที่ผิดอยู่ก่อน ไม่ยอมปิด"
ssh vm 'echo "PasswordAuthentication yes" > /etc/ssh/sshd_config.d/00-aaa.conf'; O="$(D lock)"; ssh vm 'rm -f /etc/ssh/sshd_config.d/00-aaa.conf'; ok "$(grep -c 'มีผลก่อนของเรา' <<< "$O") $(pw)" "1 เข้าได้" "ฑ2 มีไฟล์อื่นมาก่อนและเปิดรหัสผ่าน ไม่ยอมบอกว่าปิดแล้ว"
ssh vm 'HOLD=12 bash -s lock' < "$H/door.sh"; A="$(way)"; sleep 18; ok "$A $(way) $(pw)" "publickey publickey,password เข้าได้" "ฑ3 ปิดแล้วไม่มีใครยืนยัน เปิดคืนเองตามเวลา"
B="$(ssh vm 'cat /proc/sys/kernel/random/boot_id')"; ssh vm 'HOLD=25 bash -s lock' < "$H/door.sh"; ssh vm 'sync; systemctl reboot' || true; for _ in $(seq 1 90); do sleep 2; N="$(ssh vm 'cat /proc/sys/kernel/random/boot_id' 2>/dev/null)"; [ -z "$N" ] || [ "$N" = "$B" ] || break; done; A="$(way)"; for _ in $(seq 1 30); do [ "$(way)" != publickey ] && break; sleep 2; done; ok "$A $(way) $(pw)" "publickey publickey,password เข้าได้" "ฑ4 เครื่องเปิดใหม่ระหว่างรอยืนยัน ก็ยังเปิดคืนเอง"
O="$(D lock)"; ok "$(grep -c '^ผ่าน: จากข้างนอก' <<< "$O") $(way) $(pw) $(ssh vm 'systemctl list-timers --all --no-pager | grep -c ipo-door; ls /etc/systemd/system | grep -c ipo-door' | tr '\n' ' ')" "1 publickey เข้าไม่ได้ 0 0 " "ฒ1 ปิดรหัสผ่านและยืนยันด้วยกุญแจ รหัสผ่านจริงเข้าไม่ได้ ไม่มีตัวจับเวลาค้าง"
ssh vm 'rm -f /etc/ssh/sshd_config.d/00-ipo-door.conf; sed -i "/ ipo-door$/d" /root/.ssh/authorized_keys; ufw allow 22/tcp >/dev/null; systemctl reload-or-restart ssh'; A="$(way)"; ssh vm 'systemctl restart ipo-keeper'; ok "$A $(waitadm 2) $(way) $(pw)" "publickey,password 2 publickey เข้าไม่ได้" "ฒ2 ค่าตั้ง กุญแจ และไฟร์วอลล์ถูกแก้พร้อมกัน ผู้เฝ้าเครื่องตั้งคืนเอง"; ok "$(D check | grep -c '^ผ่าน')" 2 "ฒ3 ตั้งคืนแล้วใช้ได้ครบ"
ssh vm 'systemctl restart ipo-keeper'; ok "$(waitadm 1)" 1 "ฒ4 รอบถัดไปผู้เฝ้าเครื่องเห็นว่าปกติ"
ssh vm 'touch -d "15 days ago" /var/lib/ipo-door/last; systemctl restart ipo-keeper'; ok "$(waitadm 4) $(way) $(pw)" "4 publickey,password เข้าได้" "ณ1 ไม่มีใครเข้าด้วยกุญแจ 15 วัน เปิดรหัสผ่านคืนเอง ไม่ล็อกตัวเองออกถาวร"; O="$(D daily)"; ok "$(grep -c '^ผ่าน: จากข้างนอก' <<< "$O") $(way) $(pw)" "1 publickey เข้าไม่ได้" "ณ2 งานรายวันล็อกใหม่ให้เอง"
ok "$(D undo | grep -c '^ผ่าน') $(pw)" "1 เข้าได้" "ณ3 สั่งเปิดคืนเองได้ (ใช้ก่อนเปลี่ยนความลับ)"; O="$(D lock)"; ok "$(way)" publickey "ณ4 ล็อกใหม่ได้"
# คนข้างนอกต่อถี่: ที่อยู่ปลอมในเครื่องจำลอง ผ่านไฟร์วอลล์จริง
N="$(ssh vm 'ip netns add out; ip link add o0 type veth peer name o1; ip link set o1 netns out; ip addr add 198.51.100.1/24 dev o0; ip link set o0 up; ip netns exec out ip addr add 198.51.100.2/24 dev o1; ip netns exec out ip link set o1 up; sleep 2; n=0; for i in $(seq 1 14); do if ip netns exec out timeout 2 bash -c "exec 3<>/dev/tcp/198.51.100.1/22; read -r l <&3; [[ \$l == SSH-* ]]" 2>/dev/null; then n=$((n + 1)); fi; done; ip netns del out; echo $n')"; ok "$([ "$N" -ge 3 ] && [ "$N" -le 6 ] && echo กั้น)" กั้น "ด1 คนเดียวต่อ 14 ครั้งรวด ถึงโปรแกรมแค่ $N ครั้ง ที่เหลือไฟร์วอลล์กั้น"
ssh-keygen -q -t ed25519 -N '' -f /tmp/fake <<< y >/dev/null; echo "[127.0.0.1]:2222 $(cut -d' ' -f1,2 /tmp/fake.pub)" > /tmp/known2; ok "$(DOOR_NEW=1 DOOR_KNOWN=/tmp/known2 bash "$H/door-ssh.sh" 'echo เข้าได้' 2>&1 | grep -c 'verification failed')" 1 "ด2 เครื่องปลอมที่ลายนิ้วมือไม่ตรง ไม่ต่อ"
ok "$(grep -c 'AAAA' /tmp/key.log)" 1 "ด3 กุญแจสาธารณะอยู่ในคำสั่งปิดบังบรรทัดเดียว ไม่พิมพ์ที่อื่น"
# อัปเดตความปลอดภัยของเครื่อง: ลงจริงระหว่างที่มีคนถามเกมทุก 0.1 วินาที แล้วลงแพ็กเกจใหญ่ทับอีกชุดให้เครื่องทำงานหนักเท่าเครื่องที่ค้างมานาน
cat > /tmp/load.sh <<'L'
set -u; cat > /root/probe.py <<'Y'
import time,urllib.request,sys
w=0;n=0;b=0;e=time.time()+float(sys.argv[1])
while time.time()<e:
    t=time.time()
    try: urllib.request.urlopen('http://127.0.0.1:8787/healthz',timeout=5).read()
    except Exception: b+=1
    d=time.time()-t; w=max(w,d); n+=1; time.sleep(.1)
    try: open('/root/stop'); break
    except OSError: pass
print(int(w*1000),n,b)
Y
rm -f /root/stop; python3 /root/probe.py 900 > /root/probe.out & A="$(systemctl show ipo-thai caddy ipo-keeper -p MainPID --value | tr '\n' ' ')"; R="$(bash /usr/local/lib/ipo-keeper/patch.sh now)"
systemd-run --quiet --wait --collect -p Nice=19 -p CPUWeight=5 -p IOWeight=5 -p IOSchedulingClass=idle -p Environment=DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --reinstall libc6 libc-bin locales perl perl-base perl-modules-5.38 libperl5.38t64 python3.12 python3.12-minimal libpython3.12-stdlib vim-runtime vim openssh-server openssh-client sudo tzdata util-linux rsyslog >/dev/null 2>&1; C=$?
B="$(systemctl show ipo-thai caddy ipo-keeper -p MainPID --value | tr '\n' ' ')"; touch /root/stop; wait; [ "$A" = "$B" ] && S=เดิม || S=เปลี่ยน; read -r W N X < /root/probe.out; echo "$R|$C|$S|$W|$N|$X"
L
O="$(ssh vm 'bash -s' < /tmp/load.sh | tail -n 1)"; IFS='|' read -r R C S WW N X <<< "$O"; ok "$(grep -c '^ผ่าน' <<< "$R") $C $S $X" "1 0 เดิม 0" "ต1 ลงอัปเดตจริงและแพ็กเกจใหญ่ 17 ตัวทับ เกม ทางเข้าเว็บ ผู้เฝ้าเครื่องไม่ถูกเริ่มใหม่ เกมตอบครบทุกครั้ง ($R)"; ok "$([ "${WW:-99999}" -lt 1500 ] && echo ลื่น)" ลื่น "ต2 ระหว่างลง เกมตอบช้าสุด $WW มิลลิวินาที จาก $N ครั้ง"
ssh vm 'rm -f /etc/apt/apt.conf.d/99ipo-auto; systemctl disable -q --now apt-daily-upgrade.timer; systemctl restart ipo-keeper'; for _ in $(seq 1 40); do V="$(pat)"; [ "$V" != 2 ] || break; sleep 2; done; ok "$V $(ssh vm 'systemctl is-enabled apt-daily-upgrade.timer; apt-config dump | grep -c "Unattended-Upgrade \"1\""' | tr '\n' ' ')" "2 enabled 1 " "ต3 ตัวอัปเดตถูกปิด ผู้เฝ้าเครื่องเปิดคืนเอง"; ok "$(D check | grep -c '^ผ่าน')" 2 "ต4 ลงอัปเดตแล้วทางเข้าของผู้ดูแลยังเหมือนเดิม"
echo "รายละเอียดที่ look อ่านได้ $(bash "$H/door-ssh.sh" 'bash -s look' < "$H/door.sh" | wc -l) บรรทัด"; echo "ทางเข้าของผู้ดูแล ผ่าน $P ไม่ผ่าน $F"; [ "$F" = 0 ] || { sed -E "s/AAAA[^ ]*/KEY/g" /tmp/do.log | cut -c1-300 | sed "s/^/  | /"; exit 1; }
