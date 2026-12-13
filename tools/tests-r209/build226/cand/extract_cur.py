#!/usr/bin/env python3
"""Extract the sounds Bangkok uses now (option 0 of every topic) from the game file index.html.
Usage: python3 -I scripts/extract_cur.py <index.html> <outdir>"""
import sys, os, re, base64, json
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
s = open(src, encoding='utf8').read()
names = ['r_mwconc_%d' % i for i in range(1, 9)] + ['r_mwstone_%d' % i for i in range(1, 4)] + ['r_mwtile_%d' % i for i in range(1, 9)] + \
        ['r_mwgrass_%d' % i for i in range(1, 9)] + ['r_mwgravel_%d' % i for i in range(1, 9)] + ['r_st_wood_%d' % i for i in range(1, 7)] + ['r_mwwall_1', 'r_mwfence_1']
info = {}
for n in names:
    key = '"%s": {"b": "' % n
    i = s.find(key)
    if i < 0 or s.find(key, i + 1) >= 0: raise SystemExit('หยุด: หาไฟล์ %s ไม่ได้หรือมีซ้ำ' % n)
    j = s.index('"', i + len(key))
    b = base64.b64decode(s[i + len(key):j])
    if not (b[:3] == b'ID3' or b[:2] == b'\xff\xfb'): raise SystemExit('หยุด: %s ไม่ใช่ MP3' % n)
    open(os.path.join(out, n + '.mp3'), 'wb').write(b); info[n] = len(b)
json.dump(info, open(os.path.join(out, 'cur.json'), 'w'), indent=0)
print('ok', len(info))
