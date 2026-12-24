#!/usr/bin/env bash
# รายงานฉบับเต็มของตัวตรวจบนเซิร์ฟเวอร์ (รอบ 271) รันบนเครื่องเซิร์ฟเวอร์ผ่านงาน GitHub deploy-thai.yml แบบ mode=report อ่านอย่างเดียว ไม่แตะบริการและฐานข้อมูล
# ผลที่พิมพ์มีข้อความเต็มจากเครื่องผู้เล่น ห้ามพิมพ์ลงบันทึกงานหรือเก็บลงคลัง ผู้เรียกต้องเข้ารหัสก่อนเสมอ เปิดอ่านด้วย server/deploy/read-report.sh
set -euo pipefail
D="${TH_DATA_DIR:-/var/lib/ipo-thai}"
echo "#watch"; cat "$D/watch.json" 2>/dev/null || echo "{}"; echo
echo "#status"; curl -fsS --max-time 8 "http://127.0.0.1:${TH_PORT:-8787}/status" || echo "{}"; echo
echo "#log"; journalctl -u ipo-thai --since "-6 hours" --no-pager -o cat 2>/dev/null | grep -v "สถานะ {" | tail -n 120 | cut -c1-600 || true
# ส่วน #size ไล่นับทั้งฐานข้อมูล (ราว 800 เมกะไบต์) ผู้เล่นอาจสะดุดได้ครึ่งวินาที จึงทำเฉพาะเมื่อขอด้วย SIZE=1 (รอบ 278 B278-10)
if [ "${SIZE:-0}" = 1 ]; then echo "#size"; runuser -u "${TH_USER:-ipo}" -- nice -n 19 "${NODE_BIN:-/opt/node22/bin/node}" --no-warnings -e '
const { DatabaseSync } = require("node:sqlite"); const d = new DatabaseSync(process.argv[1], { readOnly: true }); // ขนาดของแต่ละช่องชั้นบนสุด: จำนวนแถว ไบต์ จำนวนลูก
for (const r of d.prepare("SELECT substr(k,1,instr(k,\x27/\x27)-1) AS t, count(*) AS n, sum(length(v)) AS b, count(DISTINCT substr(k,1,instr(k,\x27/\x27)+instr(substr(k,instr(k,\x27/\x27)+1)||\x27/\x27,\x27/\x27))) AS c FROM kv GROUP BY t ORDER BY b DESC").all()) console.log(r.t || "-", r.n, r.b, r.c);
d.close();' "$D/game.db" 2>/dev/null || true; fi
# เครื่องที่เซฟไม่ขึ้นในรายงาน 24 ชั่วโมงล่าสุด: สถานะการเซฟของเครื่องนั้น ไม่มีชื่อผู้เล่น (รอบ 292) อ่านเฉพาะช่อง devdiag ซึ่งมีไม่กี่พันแถว
echo "#stuck"; runuser -u "${TH_USER:-ipo}" -- nice -n 19 "${NODE_BIN:-/opt/node22/bin/node}" --no-warnings -e '
const { DatabaseSync } = require("node:sqlite"), h = s => require("crypto").createHash("sha1").update(s).digest("hex").slice(0, 6), d = new DatabaseSync(process.argv[1], { readOnly: true }), D = new Map(), now = Date.now();
for (const r of d.prepare("SELECT k,v FROM kv WHERE k>=? AND k<?").iterate("devdiag/", "devdiag0")) { const p = r.k.split("/"); if (p.length < 4 || p[2] === "thaiserver") continue; const id = p[1] + "/" + p[2]; let o = D.get(id); if (!o) D.set(id, o = { u: h(p[1]), d: h(id), s: {}, e: {} }); let v; try { v = JSON.parse(r.v); } catch (e) { continue; }
  if (p[3] === "t") o.t = v; else if (p[3] === "s" && p[4]) o.s[p[4]] = v; else if (p[3] === "e" && (p[4] === "b" || p[4] === "os" || p[4] === "br" || p[4] === "mob")) o.e[p[4]] = v; }
const g = d.prepare("SELECT v FROM kv WHERE k=?"), A = u => { const q = x => { const r = g.get("saves/" + u + "/" + x); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } }, t = q("t"), w = q("ow"), dv = q("dv"); return { saveAgo: t ? Math.round((now - t) / 60000) : -1, by: dv ? h(u + "/" + dv) : "", ow: String(w || "").slice(0, 6) }; };
let n = 0; for (const [id, o] of [...D].sort((a, b) => (b[1].t || 0) - (a[1].t || 0))) { if (!(now - o.t < 86400000)) continue; n++; const s = o.s; if (!(s.lock || s.hl || (typeof s.bh === "number" && (s.bh > 300 || s.bh < 0)))) continue; const u = id.split("/")[0]; console.log(JSON.stringify(Object.assign({ ago: Math.round((now - o.t) / 60000) }, o, { save: A(u), other: [...D].filter(x => x[0] !== id && x[0].startsWith(u + "/")).map(x => ({ d: x[1].d, ago: Math.round((now - x[1].t) / 60000), lock: x[1].s.lock, bh: x[1].s.bh, ok: x[1].s.ok, os: x[1].e.os })).sort((a, b) => a.ago - b.ago).slice(0, 4) }))); } d.close(); console.log("เครื่องที่รายงานใน 24 ชั่วโมง " + n);' "$D/game.db" 2>&1 | head -c 60000 || true
# รายการที่สมุดทั้งสามเล่มเห็นว่าผิดกติกา 60 รายการล่าสุดของแต่ละเล่ม พร้อม 3 รายการก่อนหน้าของคนเดียวกัน และเรื่องที่ผู้แก้ยอดจดหรือสั่งแก้ 60 เรื่องล่าสุด (รอบ 293) อ่านอย่างเดียวผ่านดัชนี led_bad ไม่ไล่ทั้งเล่ม รหัสผู้เล่นถูกย่อเหลือ 5 ตัว ไม่มีชื่อ
echo "#led"; runuser -u "${TH_USER:-ipo}" -- nice -n 19 "${NODE_BIN:-/opt/node22/bin/node}" --no-warnings -e '
const { DatabaseSync } = require("node:sqlite"), c = require("crypto"), h = u => c.createHash("sha1").update(u).digest("hex").slice(0, 5), D = process.argv[1];
for (const f of ["money", "items", "realm"]) { let d; try { d = new DatabaseSync(D + "/" + f + ".db", { readOnly: true }); } catch (e) { console.log(JSON.stringify({ f, err: String(e.message).slice(0, 80) })); continue; }
  try { const P = d.prepare("SELECT id,t,ep,n,w,d,c,r FROM led WHERE uid=? AND id<? ORDER BY id DESC LIMIT 3"), E = d.prepare("SELECT ep,n,t FROM eps WHERE uid=? ORDER BY t DESC LIMIT 4");
    for (const x of d.prepare("SELECT id,t,uid,ep,n,w,d,c,r FROM led INDEXED BY led_bad WHERE r<>\x27\x27 ORDER BY id DESC LIMIT 60").all()) { const u = x.uid; x.d = x.d.slice(0, 700); console.log(JSON.stringify({ f, u: h(u), x: Object.assign(x, { uid: undefined }), pre: P.all(u, x.id).map(y => (y.d = y.d.slice(0, 200), y)), eps: E.all(u) })); }
    console.log(JSON.stringify({ f, fix: d.prepare("SELECT n FROM cnt WHERE k=\x27x:mode\x27").all(), wait: d.prepare("SELECT uid,j FROM owe LIMIT 40").all().map(r => [h(r.uid), r.j.slice(0, 300)]) })); for (const x of d.prepare("SELECT * FROM fix ORDER BY id DESC LIMIT 60").all()) console.log(JSON.stringify({ f, fix: x.st, u: h(x.uid), t: x.t, w: x.w, id: x.fid, d: x.d.slice(0, 400) })); } catch (e) { console.log(JSON.stringify({ f, err: String(e.message).slice(0, 80) })); } d.close(); }' "$D" 2>/dev/null || true
# ผลของส่วนตรวจส่วนตัว (รอบ 283) มีชื่อผู้เล่น SIDE=1 ขอตัวโปรแกรมต้นฉบับด้วย เพื่อให้แชตอื่นแก้ต่อได้
echo "#side"; cat "$D/side/out/report.json" 2>/dev/null || echo "{}"; echo
if [ "${SIDE:-0}" = 1 ]; then echo "#sidesrc"; tar -C "$D/side" -cz app $( [ -d "$D/side/dev" ] && echo dev ) 2>/dev/null | base64 -w0 || true; echo; fi
echo "#machine"; echo "แกน $(nproc)"; vmstat 1 6 2>/dev/null | sed 1d; head -1 /proc/stat; uptime; free -m | sed -n 1,2p; df -h "$D" | tail -1; ls -l --time-style=+%F_%H:%M /var/backups/ipo-thai 2>/dev/null | tail -n 5 || true
