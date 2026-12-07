#!/bin/bash
# ตัวรันชุดทดสอบเดิมทีละชุดผ่านตัวล็อก (หัวหน้าวิศวกร) ใช้: runall.sh <ไฟล์เกม> <ป้าย> <ชุด...>
F="$1"; TAG="$2"; shift 2
cd /home/claude/wongtragoon/tools/tests-r209
OUT=/home/claude/runs/$TAG; mkdir -p $OUT
for S in "$@"; do
  N=$(echo "$S" | tr '/ .' '___')
  case "$S" in
    keysweep_mw) CMD=(node t_keysweep.js "$F" "(DA.t=0,window.__NEWACC=false,1)" "(()=>{walk=false;DA.t=0;tele(12300,40326,'t');return 1})()");;
    keysweep_rj) CMD=(node t_keysweep.js "$F" "(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=500,S.step=25,1)" "(()=>{try{if(window.__RJ200.ses())window.__RJ200.T.sesEnd('ทดสอบ')}catch(e){}walk=false;tele(8300,40320,'t');return 1})()");;
    keysweep_v) CMD=(node t_keysweep.js "$F");;
    r201/t_diff.js|r201/t_old.js|r208/t_xver.js) CMD=(node "$S" /home/claude/base209/index.html "$F");;
    p197.js) CMD=(node p197.js "$F" real login);;
    *) CMD=(node "$S" "$F");;
  esac
  T0=$(date +%s)
  timeout 1500 /home/claude/company/bin/t "lead-$TAG" "${CMD[@]}" > $OUT/$N.log 2>&1; RC=$?
  T1=$(date +%s)
  echo "$(date +%T) $S rc=$RC $((T1-T0))s $(grep -E 'ผ่าน|ตก|passed|failed|bad|เสีย' $OUT/$N.log | tail -2 | tr '\n' ' ' | cut -c1-300)" >> $OUT/summary.txt
done
echo "$(date +%T) ALL DONE" >> $OUT/summary.txt
