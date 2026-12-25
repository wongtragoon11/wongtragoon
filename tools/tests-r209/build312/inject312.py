#!/usr/bin/env python3
# รอบ 312: ฝังเสียงร้านหยกชุดที่ 2 (โฟลเดอร์ snd ข้างไฟล์นี้ สร้างโดย build_audio312.py) ลงในชุดเสียงหลัก sfxpack ใช้ตัวฝังของ build302/inject302.py ตัวเดิม เปลี่ยนแค่รูปชื่อเสียงกับเลขรอบ
# ใช้: python3 -I tools/tests-r209/build312/inject312.py โฟลเดอร์คลัง   แล้วรัน node build.js   รันซ้ำได้
import os
s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build302', 'inject302.py'), encoding='utf8').read()
a = r"r'r_mwpt(cm_1|cm_2|cp_1|db_1|db_2|dp_1|fd_1)'"
if s.count(a) != 1: raise SystemExit('หยุด: ตัวฝังต้นฉบับเปลี่ยนรูป')
exec(s.replace(a, r"r'r_jg(rg[abc]|hn[abc]|em[a-e]|ft[abc]|sw[ab]|mp[abc]|pla)_[1-5]'").replace('รอบ 302', 'รอบ 312'))
