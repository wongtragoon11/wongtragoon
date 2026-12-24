#!/usr/bin/env python3
# รอบ 294: เสียงของของในร้านหยก (ผู้บงการถาม 24 ธ.ค. 2569 20:24 ว่าเสียงดีจริงไหม จึงใช้เสียงบันทึกจริงของตัวเองทุกชิ้น และส่งให้ฟังก่อนเปิดขาย)
# แหล่ง: ชุดข้อมูล FSD50K (คลิปของ Freesound ใบอนุญาต CC0 หรือ CC BY 3.0) ดึงทีละไฟล์จาก huggingface.co/datasets/Fhrozen/FSD50k
# ใช้: python3 -I build_audio294.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับเสียงอื่นในเกม)
# ฟังก์ชันทั้งหมดคัดลอกจาก build290/build_audio290.py ไม่ดัดระดับเสียง ไม่สังเคราะห์ ตัดหัวท้ายและปรับความดังเท่านั้น
import sys, os, json, subprocess, hashlib
import numpy as np
SR = 44100; PAD = 0.1; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง จากชุดข้อมูล FSD50K ใช้เป็น%s ในร้านหยก ตัดช่วงวินาที %.2f ถึง %.2f ปรับความดัง ไม่ดัดระดับเสียง รอบ 294'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p): return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def r50(x):
    w = int(.05 * SR); k = max(1, len(x) // w)
    if len(x) < w: return np.array([20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)])
    return 20 * np.log10(np.sqrt((x[:k * w].reshape(k, w) ** 2).mean(1)) + 1e-12)
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) // 2)); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def norm_peak(y, path, lo=0.80, hi=0.93, tgt=0.87):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(10):
        enc(y, path); pz = float(np.abs(dec(path)).max())
        if lo <= pz <= hi: return gt
        k = tgt / max(pz, 1e-9); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
# เสียงกล่องมียอดแหลมสั้นๆ สูงกว่าตัวเสียงมาก ลดเฉพาะยอด (ลิมิตเตอร์มองล่วงหน้า 3 มิลลิวินาที คืนตัว 60 มิลลิวินาที) ตัวเสียงไม่ถูกดัด
LIM = {'r_jdbxs_1': 6.0, 'r_jdbxb_1': 7.0, 'r_jdbtv_1': 10.0, 'r_jdbct_1': 5.0, 'r_jdppr_1': 5.0}
def limit(y, db):
    thr = float(np.abs(y).max()) * 10 ** (-db / 20); k = max(1, int(.003 * SR)); a = np.abs(y); pad = np.concatenate([a, np.zeros(k)]); pk = np.max(np.lib.stride_tricks.sliding_window_view(pad, k + 1), axis=1)[:len(y)]
    want = np.minimum(1, thr / np.maximum(pk, 1e-12)); g = np.empty_like(want); c = 1.0; r = np.exp(-1 / (.06 * SR))
    for i, w in enumerate(want): c = w if w < c else 1 - (1 - c) * r if 1 - (1 - c) * r < w else w; g[i] = c
    w = np.hanning(2 * k + 1); w /= w.sum(); return y * np.convolve(np.pad(g, k, mode='edge'), w, 'valid')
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
# [ชื่อในเกม, เลขเสียง, ชื่อไฟล์ต้นฉบับ, ผู้บันทึก, ใบอนุญาต, หน้าที่, เริ่มวินาที, จบวินาที, วินาทีที่ค่อยๆ เบาตอนท้าย, ป้ายจากโมเดลฟังเสียง]
LIST = [
 ('r_jdgng_1', '413613', 'Orchestral_Concert_TamTam_Gong_13.wav', 'pjcohen', 'CC BY 3.0', 'เสียงฆ้องใหญ่ของโทรโข่งเซียน', 0, 5.0, 3.2, 'Gong 0.79'),
 ('r_jdbel_1', '200318', 'Hand Bell.wav', 'WebbFilmsUK', 'CC0', 'เสียงกระดิ่งมือของยันต์เรียกสหาย', 0, 2.6, .8, 'Bell 0.89'),
 ('r_jdbwl_1', '415136', 'singing bowl - single strike 5', 's-light', 'CC0', 'เสียงชามเสียงของลูกแก้วเสียงธรรมชาติ', 0, 5.0, 2.8, 'Singing bowl 0.72'),
 ('r_jdgls_1', '35631', 'crystal_glass.wav', 'reinsamba', 'CC BY 3.0', 'เสียงแก้วคริสตัลของยันต์เกราะเพชร', .2, 3.0, 1.0, 'Ding 0.90 Clang 0.54'),
 ('r_jdcrk_1', '389685', 'Tea Pot Lid; Opening.wav', 'meggiepie', 'CC0', 'เสียงเปิดฝาขวดกระเบื้องของน้ำทิพย์ฟื้นฟู', .76, 1.62, .3, 'คนฟังติดป้าย Dishes and pots โมเดล Plucked 0.08 Chink 0.07 เสียงกระเบื้องกังวานสองครั้ง'), # แทน 434143 Cork pop ที่คัดออก: ไม่มีเสียงเกิน 300 เฮิรตซ์เลย ลำโพงโทรศัพท์แทบไม่ได้ยิน และ 347353 จุกขวดเอี๊ยดที่คัดออก: โมเดลฟังเป็นเสียงสปริงเด้ง
 ('r_jdglp_1', '418853', 'clean wet gulps.wav', 'Wizage', 'CC0', 'เสียงดื่มของน้ำทิพย์ฟื้นฟูและเครื่องดื่มขยัน', .05, 2.2, .1, 'Plop 0.86'),
 ('r_jdcan_1', '387239', 'beerhiss1.wav', 'The_Funktasm', 'CC BY 3.0', 'เสียงเปิดกระป๋องของเครื่องดื่มขยัน', 0, .58, .12, 'เสียงซ่าสั้นของการเปิดกระป๋องตามคำอธิบายของผู้บันทึก'),
 ('r_jdzip_1', '388478', 'Zip Unzip bigger bag.wav', 'bbrocer', 'CC0', 'เสียงรูดซิปของกระเป๋าเป้', 1.6, 2.14, .05, 'Zipper 0.83'),
 ('r_jdkey_1', '50912', 'Car Keys Tinkling.wav', 'RutgerMuller', 'CC0', 'เสียงกุญแจรถของสิทธิ์ขับรถฟรี', .9, 2.3, .2, 'Keys jangling 0.90'),
 ('r_jdlck_1', '43707', 'Unlocking Security Door.wav', 'digifishmusic', 'CC BY 3.0', 'เสียงไขกุญแจประตูของสิทธิ์ห้องพักฟรี', 2.0, 3.25, .12, 'Door 0.37'),
 ('r_jdswh_1', '395264', 'Sword Movement Single 3', 'deleted_user_6479820', 'CC0', 'เสียงเหวี่ยงใบมีดของเคียวหยก', 0, .68, .1, 'คนฟังติดป้าย Whoosh โมเดล Whip 0.15 Arrow 0.10'), # แทน 60009 ไม้ไผ่เหวี่ยงที่คัดออก: เสียงทึบ จุดกลาง 417 เฮิรตซ์ และเป็นไม้ไม่ใช่ใบมีด
 ('r_jdslc_1', '418527', 'slice.wav', '14FPanskaKremenakova_Marie', 'CC0', 'เสียงคมมีดตัดของเคียวหยก', 5.3, 5.6, .06, 'Rub 0.61 Filing 0.28'),
 ('r_jdchm_1', '44164', 'chimes 3sec gliss up.wav', 'Stickinthemud', 'CC BY 3.0', 'เสียงระฆังลมไล่ขึ้นของปุ๋ยทอง', 0, 3.3, 1.0, 'Music 0.79'),
 ('r_jdbxs_1', '156892', 'Opening a small metal box with keys', 'lawnjelly', 'CC BY 3.0', 'เสียงปลดสลักและเปิดฝากล่องเล็ก', 5.35, 6.75, .2, 'คนฟังติดป้าย Keys jangling โมเดล Mechanisms 0.18 Gears 0.10 Cutlery 0.09'), # แทน 412550 แกะกล่องไพ่กระดาษที่คัดออก: โมเดลฟังเป็นเสียงเคี้ยว 0.14 ไม่ใช่กล่อง
 ('r_jdbxb_1', '423828', 'Key unlocks a squeaky door, the door opens and gets closed 2', 'crazymonke9', 'CC BY 3.0', 'เสียงไขกุญแจและฝาไม้ลั่นของกล่องใหญ่', .3, 2.35, .15, 'Thunk 0.35 Door 0.29'),
 ('r_jdlid_1', '403146', 'Horsewagon door.wav', 'lefthandwinnie', 'CC BY 3.0', 'เสียงฝาไม้หนักของกล่องใหญ่', .1, .75, .2, 'Thunk 0.35 Door 0.21'),
 ('r_jdppr_1', '398897', 'paper - crumple 02.wav', 'Anthousai', 'CC0', 'เสียงคลี่กระดาษของยันต์จดตำแหน่ง', 0, 1.0, .2, 'Crumpling 0.23 Crushing 0.29'),
 # เสียงประจำของของแต่ละชิ้นในกระเป๋า ชิ้นละเสียงไม่ซ้ำกัน (ผู้บงการสั่ง 24 ธ.ค. 2569 23:03 ต้องฟังก่อนใส่ทุกชิ้น เดิมยืมเสียงของของชิ้นอื่น)
 ('r_jdpik_1', '84419', 'hammer_3pulse.flac', 'ignotus', 'CC BY 3.0', 'เสียงสิ่วสกัดหินของพลั่วมังกร', .68, 1.2, .1, 'คนฟังติดป้าย Tools โมเดล Chop 0.20 Hammer 0.12'),
 ('r_jdrkt_1', '404434', 'Bottle_Rocket_3.wav', 'Duesenbert', 'CC0', 'เสียงพลุพุ่งของพลุมงคล', 5.88, 6.5, .15, 'คนฟังติดป้าย Fireworks โมเดล Firecracker 0.36 Fireworks 0.27'),
 ('r_jdbhn_1', '398882', 'chocolate covered almonds - 3 shakes.wav', 'Anthousai', 'CC0', 'เสียงเขย่ากล่องเสบียงของกล่องเสบียงนักล่าอสูร', .1, .9, .12, 'คนฟังติดป้าย Rattle โมเดล Crack 0.12 Shuffling 0.20'),
 ('r_jdbbk_1', '70341', 'Grince Arm Lo and Mid Crt 3.aif', 'beskhu', 'CC BY 3.0', 'เสียงฝาไม้ลั่นของกล่องข้ามทัณฑ์สวรรค์', 0, .7, .1, 'คนฟังติดป้าย Cupboard open or close Door'),
 ('r_jdbtv_1', '391777', 'Zipper,fast suitcase.wav', 'Alexbuk', 'CC0', 'เสียงรูดซิปกระเป๋าเดินทางของกล่องนักเดินทางพันลี้', 7.2, 8.3, .1, 'คนฟังติดป้าย Zipper โมเดล Tearing 0.12'),
 ('r_jdbpt_1', '405043', 'metal clips and climbing gear handling', 'kyles', 'CC0', 'เสียงตะขอสายจูงของกล่องเลี้ยงสัตว์อสูร', 5.65, 6.4, .12, 'คนฟังติดป้าย Mechanisms โมเดล Keys jangling 0.09 Chink 0.06'),
 ('r_jdbct_1', '425641', 'props duct tape using short pulls mono 8040.wav', 'Soundholder', 'CC BY 3.0', 'เสียงดึงเทปกล่องพัสดุของกล่องคนเมือง', 2.95, 3.8, .1, 'คนฟังติดป้าย Packing tape and duct tape'),
 ('r_jdbgt_1', '412549', 'old drawer.wav', 'hmilleo', 'CC0', 'เสียงเลื่อนลิ้นชักไม้เก่าของกล่องนักเก็บเกี่ยว', .18, 1.3, .15, 'คนฟังติดป้าย Drawer open or close'),
]
for name, n, title, by, lic, role, a, b, fo, tag in LIST:
    x = dec(os.path.join(SRC, n + '.wav')); hop = 441; e = np.array([np.sqrt((x[j:j + hop] ** 2).mean()) for j in range(0, len(x) - hop, hop)]); e = 20 * np.log10(e + 1e-9)
    lo = int(a * 100); hi = int(b * 100) if b else len(e); q = e[lo:hi]; act = np.nonzero(q > q.max() - (34 if b == 0 else 46))[0]
    s = max(0, (lo + act[0]) * hop - int(.006 * SR)); t = min(len(x), (lo + act[-1] + 1) * hop + int(.03 * SR)); y = fade(x[s:t], .003, fo)
    if name in LIM: y = limit(y, LIM[name])
    if len(y) < int(.21 * SR): y = np.concatenate([y, np.zeros(int(.22 * SR) - len(y))])
    p = os.path.join(OUT, name + '.mp3'); g = norm_peak(y, p); z = dec(p); r = r50(z)
    put(name, p, len(y) / SR, None, CR % (n, title, by, 'CC0 สาธารณสมบัติ' if lic == 'CC0' else lic, role, s / SR, t / SR), dict(src=n + '.wav', gain_db=round(20 * np.log10(g), 1), top50=round(float(r.max()), 1), at=round(float(r.argmax() * .05), 2), tag=tag))
    print('%-10s %-7s ยาว %5.2f (%.2f-%.2f) ดังสุด %6.1f ที่ %.2f เพิ่ม %5.1f dB %d ไบต์' % (name, n, len(y) / SR, s / SR, t / SR, r.max(), r.argmax() * .05, 20 * np.log10(g), META[name]['bytes']))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์')
