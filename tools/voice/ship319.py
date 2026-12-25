# ทำชุดเสียงผู้คน sfx319a.bin จากประโยคที่ผ่านการตรวจแล้ว และใส่รายการลงแท็ก sfx189 ของ index.html
# ใช้: python tools/voice/ship319.py โฟลเดอร์ไฟล์_wav   (ชื่อไฟล์ = ชื่อเสียงในเกมจาก lines319.py ประโยคที่ใช้เสียงเดิมจากหน้าเลือก ใช้ไฟล์ชื่อรหัสคน.wav ในโฟลเดอร์เดียวกันหรือ VOICE_DIR/w1)
# แล้วรัน node build.js   รันซ้ำได้ ประโยคที่ไม่เปลี่ยนได้ไบต์เดิม
import sys, os, json, subprocess, hashlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lines319 as T
from base import W
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); PK = 'sfx319a.bin'; KB = os.environ.get('KBPS', '64k')
os.environ.setdefault('PAGE_IMPORT', '1')
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
def cut(f):  # ตัดหัวท้าย: เริ่ม 60 มิลลิวินาทีก่อนคำแรกดังถึง -30 เดซิเบลของจุดดังสุด (เสียงลมหายใจก่อนพูดไม่เหลือ เสียงมาไม่ช้า) จบ 140 มิลลิวินาทีหลังคำสุดท้าย หัวท้ายค่อยๆ ดังค่อยๆ จาง
    y, sr = sf.read(f, dtype='float32'); w = int(sr * .01); e = np.sqrt(np.convolve(y * y, np.ones(w) / w, 'same')) + 1e-9; m = e.max(); a = np.nonzero(e > m * 10 ** (-30 / 20))[0]; b = np.nonzero(e > m * 10 ** (-36 / 20))[0]
    s, t = max(0, a[0] - int(.06 * sr)), min(len(y), b[-1] + int(.14 * sr)); z = y[s:t].copy(); n = int(.025 * sr); z[:n] *= np.linspace(0, 1, n); n = min(int(.09 * sr), len(z) // 4); z[-n:] *= np.linspace(1, 0, n) ** 1.5; return z, sr
def enc(f, lufs=-17.5, peak=.93):  # ทุกประโยคดังเท่ากัน กดเฉพาะยอดแหลมที่พุ่งเกิน ไม่แตก
    z, sr = cut(f); m = pyln.Meter(sr); x = z if len(z) > .45 * sr else np.pad(z, (0, int(.45 * sr))); z = z * 10 ** ((lufs - m.integrated_loudness(x)) / 20)
    if np.abs(z).max() > peak:
        n = int(.004 * sr); v = np.minimum(1, peak / np.maximum(maximum_filter1d(np.abs(z), 2 * n + 1), 1e-9)); k = np.exp(-1 / (.05 * sr)); o = np.empty_like(v); c = 1.
        for i, q in enumerate(v): c = q if q < c else min(q, 1 - (1 - c) * k); o[i] = c
        z = np.clip(z * uniform_filter1d(o, n), -peak, peak)
    b = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', KB, '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], input=z.astype('<f4').tobytes(), stdout=subprocess.PIPE, check=True).stdout
    return b, round(len(z) / sr, 3)
def fnv(u):
    h = 0x811c9dc5
    for x in u[::7]: h = ((h ^ x) * 16777619) & 0xffffffff
    return '%08x' % h
buf = bytearray(); E = []; BY = {}; sec = 0
for i, (w, t, s) in enumerate(T.L):
    n = T.key(i); f = os.path.join(D, n + '.wav')
    if s == '=':
        f = os.path.join(D, T.WHO[w] + '.wav')
        if not os.path.exists(f): f = os.path.join(W, 'w1', T.WHO[w] + '.wav')
    if not os.path.exists(f): raise SystemExit('หยุด: ไม่มีไฟล์เสียงของ ' + n + ' ' + T.text(i))
    b, d = enc(f)
    if not (1500 < len(b) < 160000 and .3 < d < 14): raise SystemExit('หยุด: ไฟล์เสียงผิดรูป ' + n + ' %d ไบต์ %.2f วินาที' % (len(b), d))
    E.append([n, len(buf), len(b), d]); buf += b; sec += d
    BY[n] = 'เสียงพูดที่สร้างด้วย VoxCPM2 (openbmb สัญญา Apache-2.0 ใช้ในงานการค้าได้ ไม่เลียนเสียงคนจริง) ผู้บงการเลือกคนนี้เองจากหน้าฟังเลือก รหัส ' + T.WHO[w] + ' รอบ 319'
if len({x[0] for x in E}) != len(T.L): raise SystemExit('หยุด: ชื่อเสียงซ้ำ')
open(os.path.join(ROOT, PK), 'wb').write(buf); p = os.path.join(ROOT, 'index.html'); h = open(p, encoding='utf-8').read(); tag = '<script type="application/json" id="sfx189">'
if h.count(tag) != 1: raise SystemExit('หยุด: ไม่พบรายการชุดเสียง sfx189')
i = h.index(tag) + len(tag); j = h.index('</script>', i); M = json.loads(h[i:j])
if json.dumps(M, ensure_ascii=False, separators=(',', ':')) != h[i:j]: raise SystemExit('หยุด: รายการชุดเสียงเขียนกลับไม่ตรงรูปเดิม')
row = {'f': PK, 'n': len(buf), 'h': fnv(bytes(buf))}; k = next((q for q, x in enumerate(M['packs']) if x['f'] == PK), -1)
if k < 0: k = len(M['packs']); M['packs'].append(row)
else: M['packs'][k] = row
M['e'] = [x for x in M['e'] if not x[0].startswith('r_mwv') or x[1] != k] + [[n, k, o, l, d] for n, o, l, d in E]
M['by'] = {**{a: b for a, b in M['by'].items() if not (a.startswith('r_mwv') and 'VoxCPM2' in b)}, **BY}
h = h[:i] + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + h[j:]; open(p, 'w', encoding='utf-8').write(h)
print('ชุดเสียง', PK, len(buf), 'ไบต์', len(E), 'ประโยค', round(sec), 'วินาที เลขชุด', k, 'ลายนิ้วมือ', row['h'])
