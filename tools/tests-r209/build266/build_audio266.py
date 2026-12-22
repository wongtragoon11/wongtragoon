#!/usr/bin/env python3
# รอบ 266: เสียงฝน ฟ้าร้อง ฝนบนหลังคาและบนร่ม เสียงเท้าบนพื้นเปียก แอ่งน้ำ หญ้าแฉะ โคลน และเสียงร่ม ของโลกปัจจุบัน
# ใช้: python3 -I build_audio266.py โฟลเดอร์ไฟล์ต้นทาง(.ogg ที่แตกจากชุดเสียง)  -> เขียน snd/ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับเสียงอื่นในเกม)
# วิธีเลือก: ทุกไฟล์ผ่านโมเดลฟังเสียง PANNs CNN14 แล้ว (tools/sound-catalog/pack-r222/tags.jsonl) ฝนเลือกไฟล์ที่ได้ยินเป็นฝนล้วนเกิน 60% ไม่มีฟ้าร้องปน
#   ฟ้าผ่าใกล้ เลือกจากการวัด: เสียงขึ้นทันที (ดังสุดภายใน 0.95 วินาที) และมีเสียงแหลมเหนือ 2 กิโลเฮิรตซ์ / ฟ้าร้องไกล: เสียงต่ำล้วน ไม่มีเสียงแหลม ค่อยๆ ดัง
#   เสียงเท้า ชุดเดียวกับพื้นอื่นของโลกปัจจุบัน: ก้าวละไฟล์ ความดังสูงสุดช่วง 50 มิลลิวินาที -22.4 เดซิเบล (แอ่งน้ำ -21) เท่าพื้นเดิม
# ฟังก์ชัน loop_xf padded loop_check norm_peak คัดลอกจาก build210/build_audio210.py (ลูปต่อเนื่องไม่มีรอยต่อ)
import sys, os, json, subprocess, hashlib
import numpy as np
SR = 44100; PAD = 0.1; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
CR = 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็น%s ในโลกปัจจุบัน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่รู้ผู้บันทึกต้นฉบับ (รอบ 266 %s)'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p): return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(np.float64)
def load(n): return dec(os.path.join(SRC, n + '.ogg'))
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def r50(x):
    w = int(.05 * SR); k = max(1, len(x) // w)
    if len(x) < w: return np.array([20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)])
    return 20 * np.log10(np.sqrt((x[:k * w].reshape(k, w) ** 2).mean(1)) + 1e-12)
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) // 2)); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def norm_peak(y, path, lo=0.85, hi=0.90, tgt=0.88):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(8):
        enc(y, path); pz = float(np.abs(dec(path)).max())
        if lo <= pz <= hi: return gt
        k = tgt / max(pz, 1e-9); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
def loop_xf(x, a, L_lo, L_hi, cf):
    s = int(a * SR); c = int(cf * SR); ref = x[s:s + c]; lo = s + int(L_lo * SR); hi = s + int(L_hi * SR) + c; g = x[lo:hi]
    if len(ref) < c or len(g) < int((L_hi - L_lo) * SR) + c: raise SystemExit('หยุด: ไฟล์สั้นเกินช่วงลูป')
    N = 1 << int(np.ceil(np.log2(len(g) + c))); cc = np.fft.irfft(np.fft.rfft(g, N) * np.conj(np.fft.rfft(ref, N)), N)[:len(g) - c + 1]
    e = np.cumsum(np.concatenate([[0.0], g ** 2])); en = e[c:] - e[:-c]; nc = cc / np.sqrt(np.maximum(en * float(np.sum(ref ** 2)), 1e-20)); b = int(np.argmax(nc)); n = lo + b - s; rho = float(nc[b])
    y = x[s:s + n].copy(); t = x[s + n:s + n + c]; w = np.linspace(0, np.pi / 2, c); gi = np.sin(w); go = np.cos(w); y[:c] = (y[:c] * gi + t * go) / np.sqrt(1 + 2 * rho * gi * go); return y, n, rho
def padded(y): p = int(PAD * SR); return np.concatenate([y[-p:], y, y[:p]])
def loop_check(path, n):
    z = dec(path); p = int(PAD * SR); L = z[p:p + n]; two = np.concatenate([L, L]); r = r50(two); md = float(np.median(r)); k = n // int(.05 * SR); near = r[max(0, k - 4):k + 4]
    st = np.abs(np.diff(two)); return dict(med=round(md, 1), seam_dev=round(float(np.abs(near - md).max()), 1), all_dev=round(float(np.abs(r - md).max()), 1), seam_step=round(float(abs(two[n] - two[n - 1])), 4), step999=round(float(np.percentile(st, 99.9)), 4))
META = {}; CRED = {}
def put(name, path, d, lp, cred, info):
    b = open(path, 'rb').read()
    if not 2000 < len(b) < 130000: raise SystemExit('หยุด: ขนาดไฟล์นอกช่วง %s %d' % (name, len(b)))
    META[name] = {'d': round(d, 3), 'l': lp, 'bytes': len(b), 'info': dict(info, md5=hashlib.md5(b).hexdigest())}; CRED[name] = cred
# ลดเม็ดฝนที่ดังโดดเดี่ยว (หยดใส่ไมค์) ให้ยอดไม่กินความดังทั้งไฟล์: ตัวหรี่เร็ว 5 มิลลิวินาที เฉพาะช่วงที่ยอดเกิน 5 เท่าของค่าเฉลี่ยรอบตัว
def tame(x, k=5.0):
    w = int(.005 * SR); m = len(x) // w; f = np.abs(x[:m * w]).reshape(m, w).max(1); W = 200; pad = np.pad(f, W, mode='reflect'); med = np.array([np.median(pad[i:i + 2 * W]) for i in range(0, m)]) if m < 20000 else None
    g = np.minimum(1.0, (k * med / 1.6) / np.maximum(f, 1e-9)); g = np.minimum(g, np.minimum(np.roll(g, 1), np.roll(g, -1))); G = np.interp(np.arange(len(x)), (np.arange(m) + .5) * w, g); return x * G, float((g < .999).mean())
# ---------- ลูปฝน 3 ระดับ และฝนบนหลังคากับบนร่ม ----------
LOOPS = [('r_wxrna_1', 'lightrain3', 'ลูปเสียงฝนตกเบา', 1.0), ('r_wxrnb_1', 'rain3', 'ลูปเสียงฝนตกปานกลาง', .5), ('r_wxrnc_1', 'rain5', 'ลูปเสียงฝนตกหนัก', 1.0), ('r_wxrof_1', 'rainontent', 'ลูปเสียงฝนตกบนหลังคารถ หลังคากันสาด และบนร่ม (ต้นฉบับเป็นฝนบนผ้าใบ)', 8.0)]
for name, src, role, a in LOOPS:
    x = load(src); z, hit = tame(x); y, n, rho = loop_xf(z, a, 12.6, 14.6, 1.2); p = os.path.join(OUT, name + '.mp3'); g = norm_peak(padded(y), p); ck = loop_check(p, n); d = (n + 2 * int(PAD * SR)) / SR
    if ck['seam_dev'] > 3.5 or ck['seam_step'] > max(ck['step999'] * 2, .05): raise SystemExit('หยุด: รอยต่อลูปได้ยิน %s %s' % (name, ck))
    put(name, p, d, [round(PAD, 6), round(PAD + n / SR, 6)], CR % (src, role, 'ลูปจากวินาที %.2f ยาว %.2f วินาที' % (a, n / SR)), dict(src=src + '.ogg', gain_db=round(20 * np.log10(g), 1), rho=round(rho, 3), tamed=round(hit, 4), **ck)); print(name, src, round(d, 2), ck, 'หรี่เม็ดฝน %.2f%%' % (hit * 100))
# ---------- ฟ้าผ่าใกล้ 4 ฟ้าร้องไกล 4 ----------
THN = ['thunder6', 'lightning', 'thunder8', 'thunder2']; THF = ['thunder5', 'thunder3', 'thunder20', 'thunder15']
for grp, L, role in [('wxthn', THN, 'เสียงฟ้าผ่าใกล้ตัว'), ('wxthf', THF, 'เสียงฟ้าร้องไกล')]:
    for i, src in enumerate(L):
        x = load(src); r = r50(x); act = np.nonzero(r > r.max() - 34)[0]; a = max(0, act[0] * .05 - .02); b = min(len(x) / SR, act[-1] * .05 + .05); b = min(b, a + 13.8)
        y = fade(x[int(a * SR):int(b * SR)], .006, 2.2 if b - a > 5 else .8); name = 'r_%s_%d' % (grp, i + 1); p = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, p); z = dec(p); q = r50(z)
        F = np.abs(np.fft.rfft(z)) ** 2; f = np.fft.rfftfreq(len(z), 1 / SR); hi = float(F[f > 2000].sum() / F.sum())
        put(name, p, len(y) / SR, None, CR % (src, role, 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a, b)), dict(src=src + '.ogg', gain_db=round(20 * np.log10(g), 1), top50=round(float(q.max()), 1), at=round(float(q.argmax() * .05), 2), hi2k=round(hi, 4)))
        print(name, src, round(len(y) / SR, 2), 'ดังสุด', round(float(q.max()), 1), 'ที่', round(float(q.argmax() * .05), 2), 'แหลม', round(hi, 4))
# ---------- เสียงเท้า 4 ชุด ----------
STEP = [('m5wet', 'wetconcretestep', 'เสียงเท้าบนพื้นแข็งที่เปียก', -22.4), ('m5pud', 'puddlestep', 'เสียงเท้าเหยียบแอ่งน้ำ', -21.0), ('m5sog', 'swampstep', 'เสียงเท้าบนหญ้าแฉะ', -22.4), ('m5mud', 'mudstep', 'เสียงเท้าบนดินโคลน', -22.4)]
for k, src, role, lv in STEP:
    for i in range(1, 6):
        s = src + str(i); x = load(s); r = r50(x); hop = 441; e = np.array([np.sqrt((x[j:j + hop] ** 2).mean()) for j in range(0, len(x) - hop, hop)]); e = 20 * np.log10(e + 1e-9); act = np.nonzero(e > e.max() - 32)[0]
        a = max(0, act[0] * hop - int(.004 * SR)); b = min(len(x), (act[-1] + 1) * hop + int(.03 * SR)); y = x[a:b]
        if len(y) < int(.21 * SR): y = x[a:min(len(x), a + int(.24 * SR))]
        if len(y) < int(.21 * SR): y = np.concatenate([y, np.zeros(int(.22 * SR) - len(y))])
        y = fade(y, .002, .03); y = y * 10 ** ((lv - r50(y).max()) / 20); pk = float(np.abs(y).max())
        if pk > .95: y = y * .95 / pk
        name = 'r_%s_%d' % (k, i); p = os.path.join(OUT, name + '.mp3'); enc(y, p); z = dec(p); m = float(r50(z).max()); c = 0
        while abs(m - lv) > .4 and c < 5: y = y * 10 ** ((lv - m) / 20); enc(y, p); z = dec(p); m = float(r50(z).max()); c += 1
        if abs(m - lv) > 1.2: raise SystemExit('หยุด: ความดังเสียงเท้าไม่เข้าเป้า %s %.1f' % (name, m))
        put(name, p, len(y) / SR, None, CR % (s, role, 'ตัดช่วงวินาที %.2f ถึง %.2f ปรับความดังเท่าพื้นอื่น' % (a / SR, b / SR)), dict(src=s + '.ogg', top50=round(m, 1), peak=round(float(np.abs(z).max()), 2)))
    L = [META['r_%s_%d' % (k, i)] for i in range(1, 6)]; print(k, 'ยาว', [m['d'] for m in L], 'ดัง', [m['info']['top50'] for m in L], 'ยอด', [m['info']['peak'] for m in L])
# ---------- ร่ม ----------
for name, src, role in [('r_wxumo_1', 'wearumbrella', 'เสียงกางร่ม'), ('r_wxumc_1', 'removeumbrella', 'เสียงหุบร่ม'), ('r_wxumd_1', 'drawumbrella', 'เสียงหยิบร่มออกมา'), ('r_wxumg_1', 'getumbrella', 'เสียงเก็บร่มเข้ากระเป๋า')]:
    x = load(src); r = r50(x); act = np.nonzero(r > r.max() - 35)[0]; a = max(0, act[0] * .05 - .01); b = min(len(x) / SR, act[-1] * .05 + .08); y = fade(x[int(a * SR):int(b * SR)], .003, .04); p = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, p, .74, .94, .85)
    put(name, p, len(y) / SR, None, CR % (src, role, 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a, b)), dict(src=src + '.ogg', gain_db=round(20 * np.log10(g), 1))); print(name, src, round(len(y) / SR, 2))
h = [m['info']['md5'] for m in META.values()]
if len(set(h)) != len(h): raise SystemExit('หยุด: มีไฟล์ซ้ำ')
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ไฟล์', len(META), 'รวม', round(sum(m['d'] for m in META.values()), 1), 'วินาที', sum(m['bytes'] for m in META.values()), 'ไบต์')
