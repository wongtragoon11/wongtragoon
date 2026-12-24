#!/usr/bin/env python3
# รอบ 290: เสียงของอีเวนต์เทศกาล (กล่องของขวัญ เลื่อนเหาะ คุณลุงเหมันต์ หิมะ พลุ ประทัด เสียงโห่ฉลอง) เสียงบันทึกจริงทุกไฟล์
# แหล่ง: ชุดข้อมูล FSD50K (คลิปของ Freesound ใบอนุญาต CC0 หรือ CC BY 3.0) ดึงทีละไฟล์จาก huggingface.co/datasets/Fhrozen/FSD50k ตามช่อง path ของ tools/soundlib/catalog_fsd50k.csv
# ใช้: python3 -I build_audio290.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับเสียงอื่นในเกม)
# ฟังก์ชัน loop_xf padded loop_check norm_peak คัดลอกจาก build266/build_audio266.py ไม่ดัดระดับเสียง ไม่สังเคราะห์ ตัดหัวท้ายและปรับความดังเท่านั้น
# ทุกไฟล์ผ่านโมเดลฟังเสียง PANNs CNN14 แล้ว ป้ายที่ได้อยู่ท้ายแต่ละแถวของ LIST
import sys, os, json, subprocess, hashlib
import numpy as np
SR = 44100; PAD = 0.1; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง จากชุดข้อมูล FSD50K ใช้เป็น%s ในอีเวนต์เทศกาล ตัดช่วงวินาที %.2f ถึง %.2f ปรับความดัง ไม่ดัดระดับเสียง รอบ 290'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p): return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def r50(x):
    w = int(.05 * SR); k = max(1, len(x) // w)
    if len(x) < w: return np.array([20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)])
    return 20 * np.log10(np.sqrt((x[:k * w].reshape(k, w) ** 2).mean(1)) + 1e-12)
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) // 2)); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def norm_peak(y, path, lo=0.85, hi=0.90, tgt=0.88):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(10):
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
# [ชื่อในเกม, เลขเสียง, ชื่อไฟล์ต้นฉบับ, ผู้บันทึก, ใบอนุญาต, หน้าที่, เริ่มวินาที, จบวินาที (0 = หาเอง), ค่อยเบาท้าย, ป้ายของโมเดล]
LIST = [
 ('r_fsbox_1', '369506', 'Sleigh bells hit', 'Selector', 'CC0', 'เสียงกล่องของขวัญที่รอให้เก็บ', 0, 0, .06, 'Jingle bell 0.74'),
 ('r_fsgld_1', '127553', 'Jingle-Bell.wav', 'romulofs', 'CC0', 'เสียงกล่องทองที่รอให้เก็บ', .1, 1.5, .25, 'Jingle bell 0.49 Wind chime 0.31'),
 ('r_fsopn_1', '111108', 'tearing paper_04.wav', 'Dymewiz', 'CC BY 3.0', 'เสียงฉีกกระดาษห่อของขวัญ', .95, 1.95, .12, 'Tearing 0.40'),
 ('r_fsgft_1', '369610', 'Metalliputket, helähdys Small metal tubes chimes a short tinkle', 'YleArkisto', 'CC BY 3.0', 'เสียงได้ของขวัญ', 1.6, 5.2, 1.2, 'Chime 0.42 Wind chime 0.40'),
 ('r_fsho_1', '110697', 'SantaHoHoHo2.wav', 'Jaqvaar', 'CC BY 3.0', 'เสียงหัวเราะโฮ่ โฮ่ โฮ่ ของคุณลุงเหมันต์บนเลื่อนเหาะ', 0, 0, .08, 'Speech 0.72 Male speech 0.13'),
 ('r_fsthr_1', '394873', 'Throw 1.mp3', 'deleted_user_6479820', 'CC0', 'เสียงขว้างก้อนหิมะ', 0, 0, .04, 'เสียงเหวี่ยงสั้น'),
 ('r_fshit_1', '65925', 'snowball to door.wav', 'juskiddink', 'CC BY 3.0', 'เสียงก้อนหิมะกระทบ แบบที่ 1', .24, .95, .2, 'Thunk 0.42'),
 ('r_fshit_2', '65925', 'snowball to door.wav', 'juskiddink', 'CC BY 3.0', 'เสียงก้อนหิมะกระทบ แบบที่ 2', 1.48, 2.2, .2, 'Thunk 0.42'),
 ('r_fshit_3', '65925', 'snowball to door.wav', 'juskiddink', 'CC BY 3.0', 'เสียงก้อนหิมะกระทบ แบบที่ 3', 2.56, 3.3, .2, 'Thunk 0.42'),
 ('r_fsroc_1', '140721', 'whistlingrocket_4.wav', 'j1987', 'CC0', 'เสียงพลุหวีดขึ้นฟ้าแล้วแตก แบบที่ 1', 0, 1.8, .3, 'Firecracker 0.30 Fireworks 0.24'),
 ('r_fsroc_2', '140723', 'whistlingrocket_2.wav', 'j1987', 'CC0', 'เสียงพลุหวีดขึ้นฟ้าแล้วแตก แบบที่ 2', 0, 2.05, .3, 'Whistle 0.27 Fireworks 0.23'),
 ('r_fsroc_3', '140725', 'whistlingrocket_3.wav', 'j1987', 'CC0', 'เสียงพลุหวีดขึ้นฟ้าแล้วแตก แบบที่ 3', 0, 2.05, .3, 'Whistle 0.53 Fireworks 0.25'),
 ('r_fsbig_1', '190698', 'Wichita Riverfest Fireworks 3.wav', 'redcrow1973', 'CC0', 'เสียงพลุใหญ่แตก แบบที่ 1', 0, 0, .8, 'Fireworks 0.75'),
 ('r_fsbig_2', '198345', 'fireworks impact6.wav', 'schafferdavid', 'CC0', 'เสียงพลุใหญ่แตก แบบที่ 2', 0, 0, .4, 'Fireworks 0.82'),
 ('r_fsbig_3', '202927', 'Fireworks.wav', 'Tritus', 'CC0', 'เสียงพลุใหญ่แตก แบบที่ 3', 0, 4.2, .9, 'Fireworks 0.93'),
 ('r_fscrk_1', '140710', 'rope firecracker', 'j1987', 'CC0', 'เสียงประทัดพวง', 5.2, 10.4, .8, 'Firecracker 0.64 Fireworks 0.52'),
 ('r_fschr_1', '221937', 'Celebration', 'sonsdebarcelona', 'CC BY 3.0', 'เสียงคนโห่ร้องฉลอง', 0, 0, .5, 'Crowd 0.45 Cheering 0.43'),
 ('r_fschr_2', '72836', 'Approx 800 Cheer and Clapping 2.wav', 'lonemonk', 'CC BY 3.0', 'เสียงคนปรบมือและโห่ร้องฉลอง', 0, 0, .9, 'Applause 0.61 Crowd 0.12'),
]
for name, n, title, by, lic, role, a, b, fo, tag in LIST:
    x = dec(os.path.join(SRC, n + '.wav')); hop = 441; e = np.array([np.sqrt((x[j:j + hop] ** 2).mean()) for j in range(0, len(x) - hop, hop)]); e = 20 * np.log10(e + 1e-9)
    lo = int(a * 100); hi = int(b * 100) if b else len(e); q = e[lo:hi]; act = np.nonzero(q > q.max() - (34 if b == 0 else 46))[0]
    s = max(0, (lo + act[0]) * hop - int(.006 * SR)); t = min(len(x), (lo + act[-1] + 1) * hop + int(.03 * SR)); y = fade(x[s:t], .003, fo)
    if len(y) < int(.21 * SR): y = np.concatenate([y, np.zeros(int(.22 * SR) - len(y))])
    p = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, p); z = dec(p); r = r50(z)
    put(name, p, len(y) / SR, None, CR % (n, title, by, 'CC0 สาธารณสมบัติ' if lic == 'CC0' else lic, role, s / SR, t / SR), dict(src=n + '.wav', gain_db=round(20 * np.log10(g), 1), top50=round(float(r.max()), 1), at=round(float(r.argmax() * .05), 2), tag=tag))
    print('%-10s %-7s ยาว %5.2f (%.2f-%.2f) ดังสุด %6.1f ที่ %.2f เพิ่ม %5.1f dB %d ไบต์' % (name, n, len(y) / SR, s / SR, t / SR, r.max(), r.argmax() * .05, 20 * np.log10(g), META[name]['bytes']))
# ---------- ลูปกระพรวนเลื่อนเหาะ ----------
x = dec(os.path.join(SRC, '110158.wav')); best = None
for a in (1.0, 2.0, 3.0, 4.0, 6.0, 8.0):
    y, n, rho = loop_xf(x, a, 7.5, 10.5, .35); p = os.path.join(OUT, 'r_fssle_1.mp3'); g = norm_peak(padded(y), p); ck = loop_check(p, n)
    if best is None or ck['seam_dev'] < best[0]: best = (ck['seam_dev'], a, y, n, rho)
_, a, y, n, rho = best; p = os.path.join(OUT, 'r_fssle_1.mp3'); g = norm_peak(padded(y), p); ck = loop_check(p, n); d = (n + 2 * int(PAD * SR)) / SR
if ck['seam_step'] > max(ck['step999'] * 2, .05): raise SystemExit('หยุด: รอยต่อลูปได้ยิน %s' % ck)
put('r_fssle_1', p, d, [round(PAD, 6), round(PAD + n / SR, 6)], CR % ('110158', 'Jingle bells.wav', 'juskiddink', 'CC BY 3.0', 'ลูปเสียงกระพรวนของเลื่อนเหาะ', a, a + n / SR), dict(src='110158.wav', gain_db=round(20 * np.log10(g), 1), rho=round(rho, 3), tag='Jingle bell 0.99', **ck))
print('r_fssle_1 ลูปจาก', a, 'ยาว', round(n / SR, 2), ck, META['r_fssle_1']['bytes'], 'ไบต์')
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์')
