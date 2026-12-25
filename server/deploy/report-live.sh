#!/usr/bin/env bash
# รอบ 311 ใช้ครั้งเดียว ไม่เข้า main: นับว่าโทรโข่งที่คืนถึงผู้เล่นกี่คน อ่านอย่างเดียว ไม่มีชื่อ รหัสผู้เล่นย่อเหลือ 5 ตัว
set -euo pipefail
D="${TH_DATA_DIR:-/var/lib/ipo-thai}"
echo "#refund"; runuser -u "${TH_USER:-ipo}" -- nice -n 19 "${NODE_BIN:-/opt/node22/bin/node}" --no-warnings -e '
const { DatabaseSync } = require("node:sqlite"), h = u => require("crypto").createHash("sha1").update(u).digest("hex").slice(0, 5), d = new DatabaseSync(process.argv[1] + "/items.db", { readOnly: true }), REL = 1798171687000, P = new Map(), top = d.prepare("SELECT max(id) AS m FROM led").get().m || 0;
const o = u => { let x = P.get(u); if (!x) P.set(u, x = { first: 0, strip: 0, back: [], flag: "" }); return x; };
for (const r of d.prepare("SELECT t,uid,w,d,r FROM led WHERE id>?").iterate(top - 400000)) { if (r.w.startsWith("gift,a_-P9eQ")) { const x = o(r.uid); if (!x.first) x.first = r.t; else x.back.push([r.t, r.d.slice(0, 40), r.r]); } else if (r.w === "pfix,cmega") { const x = o(r.uid); if (/-/.test(r.d)) { x.strip = r.t; x.flag = r.r; } else x.back.push([r.t, "pfix " + r.d.slice(0, 40), r.r]); } }
const E = d.prepare("SELECT max(t) AS t FROM eps WHERE uid=?"); for (const [u, x] of P) console.log(JSON.stringify({ u: h(u), first: x.first, strip: x.strip, flag: x.flag, on: (E.get(u).t || 0) > REL + 90000, back: x.back })); console.log("people " + P.size); d.close();' "$D"
