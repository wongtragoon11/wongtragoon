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
LIM = {'r_jdbxs_1': 6.0, 'r_jdbxb_1': 7.0, 'r_jdppr_1': 5.0, 'r_jdslc_1': 5.0, 'r_jdpik_1': 6.0, 'r_jdbgt_1': 8.0, 'r_jdbhn_1': 4.0}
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
 ('r_jdcrk_1', '214191', 'ceramicCups3.wav', 'kikuchiyo', 'CC0', 'เสียงขวดกระเบื้องกระทบกันของน้ำทิพย์ฟื้นฟู', 0, .5, .12, 'Chink clink 0.20 Glass 0.18 Dishes 0.08'), # แทน 434143 Cork pop ที่คัดออก: ฟังแล้วไม่มีเสียงเหนือ 300 เฮิรตซ์ ลำโพงโทรศัพท์ไม่ได้ยิน และแทน 389685 ฝากาน้ำชา: ฟังด้วยหูใหม่เป็นเสียงดีดสาย
 ('r_jdglp_1', '418853', 'clean wet gulps.wav', 'Wizage', 'CC0', 'เสียงดื่มของน้ำทิพย์ฟื้นฟูและเครื่องดื่มขยัน', .05, 2.2, .1, 'Plop 0.86'),
 ('r_jdcan_1', '195228', 'Bottle05.wav', 'punpcklbw', 'CC BY 3.0', 'เสียงเปิดขวดน้ำอัดลมของเครื่องดื่มขยัน', .12, .82, .12, 'Spray 0.61 Hiss 0.46 Steam 0.31'), # แทน 387239 beerhiss1 ที่คัดออก: ฟังด้วยหูใหม่เป็นเสียงถูกับเสียงฉีดพ่นเบาๆ
 ('r_jdzip_1', '388478', 'Zip Unzip bigger bag.wav', 'bbrocer', 'CC0', 'เสียงรูดซิปของกระเป๋าเป้', 1.6, 2.14, .05, 'Zipper 0.83'),
 ('r_jdkey_1', '50912', 'Car Keys Tinkling.wav', 'RutgerMuller', 'CC0', 'เสียงกุญแจรถของสิทธิ์ขับรถฟรี', .9, 2.3, .2, 'Keys jangling 0.90'),
 ('r_jdlck_1', '43707', 'Unlocking Security Door.wav', 'digifishmusic', 'CC BY 3.0', 'เสียงไขกุญแจประตูของสิทธิ์ห้องพักฟรี', 2.0, 3.25, .12, 'Door 0.37'),
 ('r_jdswh_1', '395339', 'Woosh 4', 'ihitokage', 'CC0', 'เสียงเหวี่ยงใบมีดของเคียวหยก', .02, .48, .08, 'Whoosh 0.51 Whip 0.47'), # แทน 60009 ไม้ไผ่เหวี่ยงที่คัดออก: เสียงทึบ จุดกลาง 417 เฮิรตซ์ และแทน 395264: ฟังด้วยหูใหม่เป็น Whip 0.06
 ('r_jdslc_1', '135462', 'LETTUCE_SNAP_CRUNCH_LONG_002.wav', 'JoelAudio', 'CC BY 3.0', 'เสียงก้านผักขาดของเคียวหยก', .95, 1.9, .1, 'Crushing 0.59'), # แทน 418527 slice.wav ที่คัดออก: ฟังด้วยหูใหม่เป็นเสียงถูตะไบ (ลอง 256287 มีดตัดผัก กับ 214360 ด้วย ผลแกว่งตามจุดตัด จึงไม่ใช้)
 ('r_jdchm_1', '44164', 'chimes 3sec gliss up.wav', 'Stickinthemud', 'CC BY 3.0', 'เสียงระฆังลมไล่ขึ้นของปุ๋ยทอง', 0, 3.3, 1.0, 'Music 0.79'),
 ('r_jdbxs_1', '156892', 'Opening a small metal box with keys', 'lawnjelly', 'CC BY 3.0', 'เสียงปลดสลักและเปิดฝากล่องเล็ก', 5.35, 6.75, .2, 'คนฟังติดป้าย Keys jangling โมเดล Mechanisms 0.18 Gears 0.10 Cutlery 0.09'), # แทน 412550 แกะกล่องไพ่กระดาษที่คัดออก: โมเดลฟังเป็นเสียงเคี้ยว 0.14 ไม่ใช่กล่อง
 ('r_jdbxb_1', '423828', 'Key unlocks a squeaky door, the door opens and gets closed 2', 'crazymonke9', 'CC BY 3.0', 'เสียงไขกุญแจและฝาไม้ลั่นของกล่องใหญ่', .3, 2.35, .15, 'Thunk 0.35 Door 0.29'),
 ('r_jdlid_1', '403146', 'Horsewagon door.wav', 'lefthandwinnie', 'CC BY 3.0', 'เสียงฝาไม้หนักของกล่องใหญ่', .1, .75, .2, 'Thunk 0.35 Door 0.21'),
 ('r_jdppr_1', '398897', 'paper - crumple 02.wav', 'Anthousai', 'CC0', 'เสียงคลี่กระดาษของยันต์จดตำแหน่ง', 0, 1.0, .2, 'Crumpling 0.23 Crushing 0.29'),
 # เสียงประจำของของแต่ละชิ้นในกระเป๋า ชิ้นละเสียงไม่ซ้ำกัน (ผู้บงการสั่ง 24 ธ.ค. 2569 23:03 ต้องฟังก่อนใส่ทุกชิ้น เดิมยืมเสียงของของชิ้นอื่น)
 ('r_jdpik_1', '389692', 'Tiny Hammer on Stone.wav', 'meggiepie', 'CC0', 'เสียงเคาะสกัดหินของพลั่วมังกร', 1.05, 2.0, .15, 'Chink 0.43 Glass 0.31'), # แทน 84419 ที่ได้ Chop 0.22 (420876 กับ 420877 ขุดน้ำแข็ง ฟังเป็นเสียงไม้กับเสียงพิมพ์ดีด จึงไม่ใช้)
 ('r_jdrkt_1', '335983', 'firework_single.wav', 'zihengc', 'CC0', 'เสียงพลุพุ่งและแตกของพลุมงคล', .4, 1.9, .3, 'Fireworks 0.86 Firecracker 0.54'), # แทน 404434 ที่ฟังด้วยหูใหม่แล้วไม่ชัดว่าเป็นพลุ
 ('r_jdbhn_1', '398407', 'Tablets being shaken in a tub', 'Caitlin_100', 'CC0', 'เสียงเขย่าตลับเม็ดโอสถของกล่องเสบียงนักล่าอสูร', .2, 1.1, .12, 'Rattle 0.67'), # แทน 398882 ที่ฟังด้วยหูใหม่เป็น Drawer 0.17
 ('r_jdbbk_1', '70363', 'Grince Plac Lg Hi-Lo 4.aif', 'beskhu', 'CC BY 3.0', 'เสียงฝาตู้ไม้ลั่นของกล่องข้ามทัณฑ์สวรรค์', 0, .7, .1, 'Squeak 0.50'), # แทน 70341 ที่ได้ Door 0.11
 ('r_jdbtv_1', '434478', 'Zipper', 'dersuperanton', 'CC BY 3.0', 'เสียงรูดซิปกระเป๋าเดินทางของกล่องนักเดินทางพันลี้', .16, 1.16, .1, 'Zipper 1.00'), # แทน 391777 ที่ฟังด้วยหูใหม่เป็นเครื่องพิมพ์ดีด
 ('r_jdbpt_1', '401825', 'CatPurr.wav', 'jochen1988', 'CC0', 'เสียงสัตว์ครางพอใจของกล่องเลี้ยงสัตว์อสูร', .2, 1.6, .25, 'Purr 0.87 Cat 0.68'), # แทน 405043 ตะขอสายจูงที่ฟังด้วยหูใหม่แล้วไม่ชัด
 ('r_jdbct_1', '408070', 'Ripping Paper 1.WAV', 'vince2323', 'CC BY 3.0', 'เสียงฉีกกระดาษห่อพัสดุของกล่องคนเมือง', 14.15, 15.35, .15, 'Tearing 0.55'), # แทน 425641 ดึงเทปที่ฟังด้วยหูใหม่เป็นเครื่องกลอง
 ('r_jdbgt_1', '396874', 'Drawer opening and closing', 'pugaeme', 'CC BY 3.0', 'เสียงเลื่อนลิ้นชักไม้ของกล่องนักเก็บเกี่ยว', 1.25, 2.35, .15, 'Cupboard open or close 0.72 Door 0.29'), # แทน 412549 ที่ฟังด้วยหูใหม่แล้วไม่ชัด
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
