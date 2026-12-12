#!/usr/bin/env python3
# ให้เครื่องฟังเสียงทุกไฟล์ด้วยโมเดล PANNs Cnn14 (AudioSet 527 ป้าย) บันทึก 5 ป้ายแรกพร้อมคะแนน
# ใช้: python3 -I tag.py <โฟลเดอร์เสียง> <ไฟล์ checkpoint> <ไฟล์ผล jsonl>
import sys, os, json, subprocess, time
import numpy as np, torch
torch.set_num_threads(2)
from panns_inference import AudioTagging, labels
SRC, CK, OUT = sys.argv[1:4]
at = AudioTagging(checkpoint_path=CK, device='cpu')
SR = 32000
done = set()
if os.path.exists(OUT):
    for l in open(OUT, encoding='utf-8'):
        try: done.add(json.loads(l)['f'])
        except Exception: pass
names = [n for n in sorted(os.listdir(SRC)) if n.lower().rsplit('.', 1)[-1] in ('ogg', 'wav', 'mp3') and n not in done]
fh = open(OUT, 'a', encoding='utf-8')
t0 = time.time()
for i, n in enumerate(names):
    p = os.path.join(SRC, n)
    d = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    x = np.frombuffer(d.stdout, dtype=np.float32).copy()
    r = {'f': n}
    if x.size < SR // 10 or not np.isfinite(x).all() or np.abs(x).max() < 1e-4:
        r['skip'] = 'สั้นหรือเงียบ'
        fh.write(json.dumps(r, ensure_ascii=False) + '\n'); continue
    if x.size < SR: x = np.pad(x, (0, SR - x.size))
    W = 10 * SR
    if x.size <= 3 * W: segs = [x]
    else:
        st = [0, (x.size - W) // 2, x.size - W]; segs = [x[s:s + W] for s in st]
    outs = []
    with torch.no_grad():
        for s in segs:
            cw, _ = at.inference(s[None, :])
            outs.append(cw[0])
    o = np.max(np.stack(outs), axis=0)
    top = np.argsort(-o)[:5]
    r['top'] = [[labels[k], round(float(o[k]), 3)] for k in top]
    fh.write(json.dumps(r, ensure_ascii=False) + '\n'); fh.flush()
    if i % 200 == 0: print(i, len(names), round(time.time() - t0), flush=True)
print('DONE', flush=True)
