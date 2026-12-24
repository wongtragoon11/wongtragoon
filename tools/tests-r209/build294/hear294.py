#!/usr/bin/env python3
# รอบ 294: ฟังไฟล์เสียงที่ตัดแล้วทุกไฟล์ด้วยโมเดล PANNs Cnn14 แบบเล่นซ้ำ ทั้งเต็มย่านและแบบลำโพงโทรศัพท์
# ทำไมต้องเล่นซ้ำ: วิธีเดิมเติมความเงียบให้ครบ 1 วินาที เสียงสั้นกว่า 0.55 วินาทีโมเดลไม่ได้ยินเลย (รอบ 297 วัด 24 ธ.ค. 2569)
# จึงเล่นซ้ำเว้น 0.3 วินาทีบนเสียงห้องเบา -60 dB ให้ครบ 3.2 วินาที ลำโพงโทรศัพท์จำลองด้วยการตัดเสียงต่ำกว่า 350 เฮิรตซ์
# ใช้: python3 hear294.py ที่อยู่ไฟล์โมเดล(Cnn14.pth) โฟลเดอร์ไฟล์เสียง > listen294.txt   (ต้องมี torch panns_inference numpy ffmpeg)
import sys, os, subprocess, numpy as np, torch
_ld = torch.load; torch.load = lambda *a, **k: _ld(*a, **dict(k, weights_only=False))
from panns_inference import AudioTagging, labels
at = AudioTagging(checkpoint_path=sys.argv[1], device='cpu'); SR = 32000; rng = np.random.default_rng(1); D = sys.argv[2]
def dec(p, af=''): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
def ear(x):
    x = x * (.85 / max(1e-6, float(np.abs(x).max()))); u = np.concatenate([x, np.zeros(int(.3 * SR), np.float32)]); y = np.tile(u, max(1, int(np.ceil(3.2 * SR / len(u))))); y = y + rng.normal(0, 1e-3, len(y)).astype(np.float32)
    with torch.no_grad(): o = at.inference(y[None, :].astype(np.float32))[0][0]
    return ' | '.join('%s %.2f' % (labels[k], o[k]) for k in np.argsort(-o)[:3])
db = lambda q: 10 * np.log10(float((q ** 2).mean()) + 1e-12)
print('ผลฟังไฟล์ที่ตัดแล้วของร้านหยก ไฟล์ละบรรทัด: ยาววินาที เบาลงบนโทรศัพท์กี่เดซิเบล ป้ายสามอันดับแรกเต็มย่าน และแบบโทรศัพท์')
for f in sorted(os.listdir(D)):
    if not f.endswith('.mp3'): continue
    p = os.path.join(D, f); x = dec(p); h = dec(p, 'highpass=f=350:p=2,highpass=f=350:p=2')
    print('%-10s %.2f โทรศัพท์เบาลง %2.0f เต็ม: %s โทรศัพท์: %s' % (f[:-4], len(x) / SR, db(x) - db(h), ear(x), ear(h)))
