# หูของรอบ 376: ฟังเสียงพูดที่สร้างใหม่ทุกประโยคก่อนใส่เกม (กฎเหล็กข้อ 35 ต้องฟังเสียงก่อนใส่ทุกชิ้น)
# หูภาษาไทยสองตัวถอดคำเทียบกับบท ลายเสียงเทียบว่าเป็นคนเดิมและไม่ไปเหมือนคนอื่น ความสูงเสียงตามเพศ ความยาวเทียบจำนวนตัวอักษร ช่องเงียบกลางประโยค และเสียงแตก
import os, sys, re, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import W
import thaiear as TE
import onnxruntime as ort, torch, parselmouth
import torchaudio.compliance.kaldi as K
from scipy.signal import resample_poly
if TE.Y is None: raise SystemExit('หยุด: หูภาษาไทยตัวที่สองโหลดไม่ได้ ต้องมีสองตัวเสมอ')
E = W + '/m/ear/'
_so = ort.SessionOptions(); _so.intra_op_num_threads = 2
SP = ort.InferenceSession(E + 'spk.onnx', _so, providers=['CPUExecutionProvider'])
DN = ort.InferenceSession(E + 'dnsmos.onnx', _so, providers=['CPUExecutionProvider'])
def spk(y16):
    f = K.fbank(torch.from_numpy(y16 * 32768)[None], num_mel_bins=80, frame_length=25, frame_shift=10, sample_frequency=16000, window_type='hamming').numpy(); f = f - f.mean(0)
    e = SP.run(None, {SP.get_inputs()[0].name: f[None].astype('float32')})[0][0]; return e / np.linalg.norm(e)
def dns(y16):
    n = int(9.01 * 16000); y = y16
    while len(y) < n: y = np.concatenate([y, y16])
    s, b, v = DN.run(None, {'input_1': y[:n][None].astype('float32')})[0][0]
    return float(np.poly1d([-0.06766283, 1.11546468, 0.04602535])(v))
D1 = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า']
def num(n):
    n = int(n)
    if n <= 0 or n > 999: return str(n)
    h, t, u = n // 100, n % 100 // 10, n % 10; s = D1[h] + 'ร้อย' if h else ''
    if t: s += 'สิบ' if t == 1 else 'ยี่สิบ' if t == 2 else D1[t] + 'สิบ'
    if u: s += 'เอ็ด' if (u == 1 and (t or h)) else D1[u]
    return s
# เขียนต่างกันแต่อ่านเหมือนกัน หูถอดออกมาได้ทั้งสองแบบ จึงทำให้เป็นแบบเดียวก่อนเทียบ
VAR = [('ํา', 'ำ'), ('คะ', 'ค่ะ'), ('จ๊ะ', 'จ้ะ'), ('จ๊า', 'จ้า'), ('เหรอ', 'หรอ'), ('หรือ', 'หรอ'), ('หนึ่งร้อย', 'ร้อย'), ('เท่าไหร่', 'เท่าไร'), ('แป๊บ', 'แปบ'), ('อ่ะ', 'อะ'), ('มั้ย', 'ไหม'), ('ฮัลโล', 'ฮัลโหล'), ('นึง', 'หนึ่ง'), ('อ๋อ', 'อ้อ'), ('เอ้อ', 'เออ'), ('โอ๊ย', 'โอ้ย'), ('นิดนึง', 'นิดหนึ่ง')]
def norm(s):
    s = re.sub(r'\d+', lambda m: num(m.group(0)), s); s = re.sub(r"[\s\.\,\!\?\"\'\-–…ๆ]", '', s).lower()
    for a, b in VAR: s = s.replace(a, b)
    return s
def lev(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        c = [i]
        for j, y in enumerate(b, 1): c.append(min(p[j] + 1, c[-1] + 1, p[j - 1] + (x != y)))
        p = c
    return p[-1]
def trim(y, sr):
    w = int(sr * .02); e = np.sqrt(np.convolve(y * y, np.ones(w) / w, 'same')) + 1e-9; a = np.nonzero(e > e.max() * 10 ** (-42 / 20))[0]
    s, t = max(0, a[0] - int(.02 * sr)), min(len(y), a[-1] + int(.05 * sr)); ez = e[a[0]:a[-1] + 1]; q = ez <= e.max() * 10 ** (-38 / 20); g = c = 0
    for v in q[::48]:
        c = c + 1 if v else 0; g = max(g, c)
    return y[s:t], g * 48 / sr
def listen(text, y, sr, want=None):
    """คืนผลฟังของเสียงหนึ่งประโยค y ที่ sr เฮิรตซ์ เทียบกับบท text"""
    pk = float(np.abs(y).max()) if len(y) else 0.
    if pk < 1e-4 or len(y) < sr * .2: return dict(ok=0, why='เงียบ', sec=round(len(y) / sr, 2))
    z, gap = trim(y, sr); y16 = resample_poly(z, 1, sr // 16000).astype('float32') if sr % 16000 == 0 else resample_poly(z, 16000, sr).astype('float32')
    H = [TE.hear(r, z, sr) for r in (TE.Z, TE.Y)]; T = norm(text); Ed = [lev(T, norm(h)) for h in H]; n = max(1, len(T))
    p = parselmouth.Sound(z.astype('float64'), sr).to_pitch_ac(time_step=.01, pitch_floor=70, pitch_ceiling=750, very_accurate=False).selected_array['frequency']; v = p[p > 0]
    return dict(sec=round(len(z) / sr, 2), pk=round(pk, 3), clip=round(float((np.abs(y) >= .999).mean() * 100), 3), gap=round(gap, 2), f0=int(np.median(v)) if len(v) else 0, voiced=round(float(len(v) / max(1, len(p))), 2),
                ed=Ed, n=n, asr=H, emb=spk(y16), cps=round(n / max(.05, len(z) / sr), 1))
def words_ok(r):
    """พูดครบและตรงบท: หูตัวใดตัวหนึ่งผิดไม่เกินหนึ่งในสิบ ประโยคสั้นไม่เกิน 12 ตัวอักษรยอมผิดได้ 1 ตัวถ้าหูอีกตัวผิดไม่เกิน 3"""
    a, b = sorted(r['ed']); n = r['n']
    return a <= .1 * n or (n <= 12 and a <= 1 and b <= 3)
FR = {'m': (75, 215), 'f': (150, 345)}
def sound_ok(r, g):
    lo, hi = FR[g]
    if r.get('why'): return r['why']
    if not (.3 <= r['sec'] <= 9.5): return 'ยาวผิด'
    if r['clip'] > .1: return 'เสียงแตก'
    if r['gap'] > .75: return 'เงียบกลางประโยค'
    if not (lo <= r['f0'] <= hi): return 'ความสูงเสียงไม่ตรงเพศ'
    if not (6 <= r['cps'] <= 19.5): return 'เร็วช้าผิดปกติ'  # วัดจากชุดลอง: พูดปกติ 12 ถึง 16 ตัวอักษรต่อวินาที เกิน 20 ฟังรัวจนไม่เป็นธรรมชาติ
    if not words_ok(r): return 'คำไม่ตรงบท'
    return ''
