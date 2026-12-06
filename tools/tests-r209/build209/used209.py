#!/usr/bin/env python3
# รอบ 209: รวบรวมข้อความที่มาของไฟล์เสียงที่เกมใช้อยู่แล้วทั้งหมด (กฎข้อ 4 ห้ามใช้ไฟล์ต้นฉบับซ้ำ)
# ใช้: python3 used209.py ไฟล์เกม โฟลเดอร์tests-r208 ไฟล์ออก.json
# แหล่ง: const KNBY ในไฟล์เกม / สคริปต์ id sfx189 (by vok it192 src192) / สคริปต์ id sfxext (src) / build*/out/src*.json credit*.json / build/credit205.json
import sys, os, re, json, glob
game, tdir, outp = sys.argv[1:4]
h = open(game, encoding='utf8').read()
S = []
def walk(v):
    if isinstance(v, str): S.append(v)
    elif isinstance(v, dict):
        for a in v.values(): walk(a)
    elif isinstance(v, (list, tuple)):
        for a in v: walk(a)
i = h.find('const KNBY=')
knby, _ = json.JSONDecoder().raw_decode(h[i + len('const KNBY='):])
walk(knby)
def js(sid):
    m = re.search(r'<script[^>]*id="%s"[^>]*>' % sid, h); j = h.find('</script>', m.end()); return json.loads(h[m.end():j])
a = js('sfx189')
for k in ('by', 'vok', 'it192', 'src192'): walk(a.get(k, {}))
b = js('sfxext'); walk(b.get('src', [])); 
files = sorted(glob.glob(os.path.join(tdir, 'build*', 'out', 'src*.json')) + glob.glob(os.path.join(tdir, 'build*', 'out', 'credit*.json')) + glob.glob(os.path.join(tdir, 'build*', 'out', 'bed*.json')) + glob.glob(os.path.join(tdir, 'build', 'credit*.json')))
files = [f for f in files if os.sep + 'build209' + os.sep not in f]
for f in files: walk(json.load(open(f, encoding='utf8')))
U = sorted(set(s.lower() for s in S))
json.dump({'n': len(U), 'files': [os.path.relpath(f, tdir) for f in files], 'knby': len(knby), 'sfxext_src': len(b.get('src', [])), 'text': U}, open(outp, 'w', encoding='utf8'), ensure_ascii=False)
print('ข้อความที่มา', len(U), 'รายการ จาก KNBY', len(knby), 'sfxext.src', len(b.get('src', [])), 'ไฟล์', [os.path.relpath(f, tdir) for f in files])
