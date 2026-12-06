#!/usr/bin/env python3
# รอบ 210 ส่วนที่ 1 (ใบสั่งงาน S210-3 ฝ่ายเสียง): สร้างไฟล์เสียงชุดจราจร r_mwt* จากการบันทึกจริง
# ใช้: nice -n 10 python3 -I build_audio210.py โฟลเดอร์ต้นทาง โฟลเดอร์ออก used209.json src209.json index.html-ของเกมฐาน
#  โฟลเดอร์ต้นทาง: มีโฟลเดอร์ย่อยตามรหัสคลังใน REPO (ดึงด้วย git show จากคลัง GitHub ที่คอมมิตที่จดไว้ ไม่แก้ไฟล์ต้นทาง)
#   FC/A/ambience - car sedan idling.wav
#   SD/car-sound/VEHSkid_Screeching tires 1 (ID 2368)_BigSoundBank.com.wav
#   SK/site/games/bilibili-theft-auto/audio/sfx/{horn_car_4,brake_squeal_1,eng_moto_idle}.ogg
#   BT/public/sounds/car-honks.mp3
#   LU/IENBA_828204_take1.wav = ข้อมูล base64 (PCM 16 บิต 22050 Hz) ในไฟล์ recipes/_recordings/small-motorbike-road-pass.ts ถอดตรงๆ ไม่แต่ง
# หลักฐานว่าบันทึกจริง (ใบสั่งงาน S210-3 ข้อ 2): รับเฉพาะไฟล์ที่ README หรือไฟล์เครดิตของคลังบอกว่าเป็นการบันทึก หรือชื่อต้นฉบับในไฟล์เครดิตระบุยานพาหนะจริงที่ถูกบันทึก
#  (รายละเอียดรายไฟล์อยู่ใน /home/claude/company/sound/S210-3-report.md)
# กฎ: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว ทำได้แค่ ตัดช่วง เฟด เติมความเงียบ
#  เฟดไขว้ภายในไฟล์เดียวกันเพื่อทำลูป และขยายหรือลดความดังด้วยตัวคูณเดียวทั้งไฟล์
#  ไฟล์ต้นทางต้องไม่เคยใช้ในเกม (ตรวจชื่อไฟล์กับ used209.json, src209.json, index.html ของเกมฐาน และตรวจเลขเสียงต้นฉบับกับข้อความเครดิต) ใช้ไฟล์ต้นทางละครั้ง
#  ผล: โมโน MP3 libmp3lame 64 กิโลบิต ไม่มีเมทาดาทา ยอดหลังถอดรหัส 0.85 ถึง 0.90 (ต่ำกว่า 0.95 เสมอ) ความยาว 0.2 ถึง 20 วินาที
#  ออก: entries210.json credit210.json src210.json use210.json info210.json และไฟล์ .mp3 รายไฟล์ในโฟลเดอร์ออก
import sys, os, re, json, base64, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build207'))
from au import SR, dec, env5
import numpy as np
SRCD, OUT, USEDF, SRC209F, BASEF = sys.argv[1:6]
os.makedirs(OUT, exist_ok=True)
# รหัสคลัง: (ที่อยู่คลัง, คอมมิตที่ดึง, ข้อความที่มาและใบอนุญาตสำหรับเครดิต)
REPO = {
    'FC': ('github.com/mcdoolz/filmcow-recorded-sounds', '0c234faec13f4b021224c840eac38906421bbf02',
           'FilmCow Royalty Free SFX ชุด Recorded (Jason Steele, filmcow.itch.io/filmcow-sfx) ใช้ได้ทั้งงานส่วนตัวและการค้า ไม่บังคับเครดิต ผ่านคลัง github.com/mcdoolz/filmcow-recorded-sounds'),
    'SD': ('github.com/Harshit17x/Slop-Drift', 'eeebfd5e2e9d3408c999d552f6a690f6890b5a49',
           'BigSoundBank.com เสียงหมายเลข 2368 Screeching tires 1 ใบอนุญาต CC0 สาธารณสมบัติ (ไฟล์ดิบตั้งชื่อแบบ BigSoundBank) ผ่านคลัง github.com/Harshit17x/Slop-Drift'),
    'SK': ('github.com/smarty-kiki/game', 'c5e4dbd5cb15507165f61f1682966612e7661b25',
           'ไฟล์ตัดในคลัง github.com/smarty-kiki/game ซึ่งประกาศ CC0 ทุกไฟล์และจดที่มาไว้ในไฟล์ site/games/bilibili-theft-auto/licenses/audio-sfx-CC0.md'),
    'LU': ('github.com/LuminaBench/lumina-sfx', '81939e5',
           'คลิปเสียงบันทึกที่ฝังในคลัง github.com/LuminaBench/lumina-sfx (PCM 22050 Hz)'),
    'BT': ('github.com/brijs/bengaluru-traffic', 'a89e8fc2979dd1cf91e7f533bf734bd3940445f7',
           'ไฟล์ตัวอย่างคุณภาพสูงของ Freesound ในคลัง github.com/brijs/bengaluru-traffic ซึ่งประกาศ CC0 ทุกไฟล์ในไฟล์ public/sounds/CREDITS.md'),
}
D = 'site/games/bilibili-theft-auto/audio/sfx'
USEDT = [t.lower() for t in json.load(open(USEDF, encoding='utf8'))['text']]
SRC9 = [str(v).lower() for v in json.load(open(SRC209F, encoding='utf8')).values()]
BASER = open(BASEF, encoding='utf8').read(); BASET = BASER.lower()
BASECR = [c.lower() for c in re.findall(r'"r_[a-z]+_\d+":"([^"]*)"', BASER)]
if len(BASECR) < 100: raise SystemExit('หยุด: อ่านข้อความเครดิตในเกมฐานไม่ได้ (%d)' % len(BASECR))
def tok_in(tok, texts):
    rx = re.compile(r'(?<![0-9a-z])' + re.escape(tok.lower()) + r'(?![0-9a-z])')
    return any(rx.search(t) for t in texts)
def was_used(path, ids=()):
    p = path.lower(); b = os.path.basename(p)
    if any(p in t or b in t for t in USEDT): return 'used209.json'
    if any(p == v or b == os.path.basename(v) for v in SRC9): return 'src209.json'
    if b in BASET: return 'index.html ของเกมฐาน'
    for k in ids:
        if tok_in(k, USEDT): return 'used209.json (' + k + ')'
        if tok_in(k, BASECR): return 'เครดิตใน index.html (' + k + ')'
    return ''
def enc(y, path, br='64k'):
    raw = np.clip(y, -1, 1).astype('<f4').tobytes()
    subprocess.run(['nice', '-n', '10', 'ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=raw, check=True)
def norm_peak(y, path, lo=0.85, hi=0.90, tgt=0.88):
    # ขยายหรือลดความดังทั้งไฟล์ด้วยตัวคูณเดียว จนยอดหลังเข้ารหัสและถอดรหัสอยู่ในช่วง lo ถึง hi
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(8):
        enc(y, path); z = dec(path); pz = float(np.abs(z).max())
        if lo <= pz <= hi: return gt
        k = tgt / max(pz, 1e-9); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
def fade(y, fi_ms=3, fo_ms=40):
    y = y.copy(); fi = min(len(y) // 2, int(fi_ms * SR / 1000)); fo = min(len(y) // 2, int(fo_ms * SR / 1000))
    if fi > 0: y[:fi] *= np.linspace(0, 1, fi)
    if fo > 0: y[-fo:] *= np.linspace(1, 0, fo)
    return y
def seg(x, a, b):
    return x[int(a * SR):int(b * SR)].astype(np.float64).copy()
def trim_rng(x, thr=0.03, pre_ms=8, post_ms=70):
    # หาช่วงที่มีเสียงจริง (ซองความดังทุก 5 มิลลิวินาทีเกิน thr ของค่าสูงสุด) เผื่อหน้า pre_ms หลัง post_ms คืนค่าเป็นวินาที
    e = env5(x); mx = e.max()
    if mx <= 0: return 0.0, len(x) / SR
    on = int(np.argmax(e > mx * thr)); last = len(e) - 1 - int(np.argmax(e[::-1] > mx * thr))
    return max(0, on * 5 - pre_ms) / 1000.0, min(len(x) / SR * 1000, (last + 1) * 5 + post_ms) / 1000.0
def loud_peak_t(z, win=0.25):
    # วินาทีกึ่งกลางของช่วง 0.25 วินาทีที่ดังที่สุด (เลื่อนทีละตัวอย่าง)
    w = int(win * SR)
    if len(z) <= w: return round(len(z) / 2 / SR, 3)
    c = np.cumsum(np.concatenate([[0.0], z.astype(np.float64) ** 2])); m = (c[w:] - c[:-w]) / w
    return round((int(np.argmax(m)) + w / 2) / SR, 3)
def loop_xf(x, a, L_lo, L_hi, cf):
    # ทำลูปจากช่วงที่เริ่มวินาที a: ค้นความยาวลูป n (ตัวอย่าง) ในช่วง L_lo ถึง L_hi วินาที ที่คลื่นต่อจากปลายลูปคล้ายต้นลูปที่สุด (สหสัมพันธ์สูงสุด)
    # แล้วเฟดไขว้ cf วินาทีแบบกำลังคงที่ที่ชดเชยสหสัมพันธ์ rho: รอยต่อตรงกันทุกตัวอย่างและความดังช่วงเฟดไม่โป่งไม่ยุบ
    s = int(a * SR); c = int(cf * SR); x = x.astype(np.float64); ref = x[s:s + c]
    lo = s + int(L_lo * SR); hi = s + int(L_hi * SR) + c; g = x[lo:hi]
    if len(ref) < c or len(g) < int((L_hi - L_lo) * SR) + c: raise SystemExit('หยุด: ไฟล์สั้นเกินช่วงลูป')
    N = 1 << int(np.ceil(np.log2(len(g) + c)))
    cc = np.fft.irfft(np.fft.rfft(g, N) * np.conj(np.fft.rfft(ref, N)), N)[:len(g) - c + 1]
    e = np.cumsum(np.concatenate([[0.0], g ** 2])); en = e[c:] - e[:-c]
    nc = cc / np.sqrt(np.maximum(en * float(np.sum(ref ** 2)), 1e-20)); b = int(np.argmax(nc)); n = lo + b - s; rho = float(nc[b])
    y = x[s:s + n].copy(); t = x[s + n:s + n + c]
    w = np.linspace(0, np.pi / 2, c); gi = np.sin(w); go = np.cos(w)
    y[:c] = (y[:c] * gi + t * go) / np.sqrt(1 + 2 * rho * gi * go)
    return y, n, rho
PAD = 0.1
def padded(y):
    # ใส่หางลูปไว้หน้าและหัวลูปไว้หลัง 0.1 วินาที ให้จุดลูป [PAD, PAD+ยาวลูป] ต่อเนื่องแม้ตัวถอดรหัสจะเลื่อนเวลาเล็กน้อย
    p = int(PAD * SR); return np.concatenate([y[-p:], y, y[:p]])
def loop_check(path, n):
    # วัดรอยต่อจริงจากไฟล์ที่ถอดแล้ว: เล่นช่วงลูปสองรอบต่อกัน ดูความดังทุก 50 มิลลิวินาทีรอบรอยต่อ และขนาดการกระโดดของตัวอย่างที่รอยต่อ
    z = dec(path).astype(np.float64); p = int(PAD * SR); L = z[p:p + n]; two = np.concatenate([L, L])
    w = int(0.05 * SR); m = len(two) // w; r = 20 * np.log10(np.sqrt(np.mean(two[:m * w].reshape(m, w) ** 2, axis=1)) + 1e-12)
    md = float(np.median(r)); k = n // w; near = r[max(0, k - 4):k + 4]
    st = np.abs(np.diff(two)); jump = float(abs(two[n] - two[n - 1])); p999 = float(np.percentile(st, 99.9))
    return {'rms50_median_db': round(md, 1), 'rms50_dev_at_seam_db': round(float(np.abs(near - md).max()), 1),
            'rms50_dev_all_db': round(float(np.abs(r - md).max()), 1), 'seam_step': round(jump, 4), 'step_p99_9': round(p999, 4)}
E = {}; CRED = {}; SRC = {}; USE = {}; INFO = {}; IDS = {}
def load(code, local, ids=(), src=None):
    src = src or local
    u = was_used(src, ids)
    if u: raise SystemExit('หยุด: ไฟล์ต้นทางเคยใช้ในเกมแล้ว (' + u + ') ' + src)
    f = os.path.join(SRCD, code, local)
    x = dec(f).astype(np.float64)
    if len(x) < SR // 20: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + f)
    return x
def put(name, y, use, code, src, note, loop_n=0, ids=()):
    if not re.fullmatch(r'r_mwt[a-z]+_[1-9]', name): raise SystemExit('หยุด: ชื่อผิดรูปแบบ ' + name)
    if name in E: raise SystemExit('หยุด: ชื่อซ้ำ ' + name)
    key = REPO[code][0] + ':' + src
    if key in SRC.values(): raise SystemExit('หยุด: ใช้ไฟล์ต้นทางซ้ำในรอบนี้ ' + key)
    out = os.path.join(OUT, name + '.mp3')
    g = norm_peak(y, out)
    z = dec(out); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if pk >= 0.95: raise SystemExit('หยุด: ยอดเสียงเกิน 0.95 ' + name)
    if not (0.2 <= d <= 20.0): raise SystemExit('หยุด: ความยาวนอกช่วง 0.2 ถึง 20 วินาที ' + name)
    e = {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d}
    if loop_n: e['l'] = [PAD, round(PAD + loop_n / SR, 5)]
    cr = REPO[code][2] + ' คอมมิต ' + REPO[code][1][:12] + ' ไฟล์ ' + src + ' ' + note + ' ปรับระดับ %+.1f dB' % (20 * np.log10(g)) + ' รอบ 210'
    for bad in ('undefined', 'NaN', 'null', '"'):
        if bad in cr or bad in use: raise SystemExit('หยุด: ข้อความมีคำหรืออักขระต้องห้าม ' + name)
    E[name] = e; CRED[name] = cr; SRC[name] = key; USE[name] = use; IDS[name] = list(ids)
    a = np.abs(z); rr = 20 * np.log10(np.sqrt(np.mean(z.astype(np.float64) ** 2)) + 1e-12)
    INFO[name] = {'d': d, 'pk': round(pk, 3), 't_pk': round(float(np.argmax(a)) / SR, 3), 't_loud025': loud_peak_t(z),
                  'rms_db': round(float(rr), 1), 'gain_db': round(float(20 * np.log10(g)), 1), 'kb': round(os.path.getsize(out) / 1024, 1)}
    if loop_n: INFO[name]['l'] = e['l']; INFO[name].update(loop_check(out, loop_n))
    print(name, INFO[name], key)
def shot(name, code, local, use, note, ids, thr=0.03, fo=40, post=70, a0=0.0, b0=None):
    # เสียงครั้งเดียว: (ถ้าให้ a0 b0 ตัดช่วงนั้นก่อน) ตัดหัวท้ายที่เงียบ เฟดสั้น
    x = load(code, local, ids)
    if b0 is not None: x = seg(x, a0, b0)
    a, b = trim_rng(x, thr, 8, post)
    put(name, fade(seg(x, a, b), 3, fo), use, code, local, note + ' ตัดช่วง %.3f ถึง %.3f วินาทีของไฟล์นั้น' % (a0 + a, a0 + b), 0, ids)
W = 'โลกปัจจุบัน: '
# ---------- 1) รถยนต์จอดเดินเบา (ลูป) ----------
# ต้นทาง 61.05 วินาที 48 kHz โมโน 24 บิต ยอด 0.094 วัดรายวินาทีแล้วนิ่งทั้งไฟล์ (RMS -33.5 ถึง -34.8 dB ทุกแถบความถี่เบี่ยงไม่เกิน 1.6 dB ไม่มีช่วง 50 มิลลิวินาทีที่ดังเกินพื้น 2.5 dB)
# เลือกช่วง 30.0 ถึงราว 46.9 วินาที ซึ่งนิ่งที่สุด (RMS ต่างกันไม่เกิน 0.7 dB) ความยาวลูปค้นในช่วง 15.5 ถึง 16.5 วินาที เฟดไขว้ 1 วินาที
x = load('FC', 'A/ambience - car sedan idling.wav')
y, n, rho = loop_xf(x, 30.0, 15.5, 16.5, 1.0)
put('r_mwtidle_1', fade(padded(y), 3, 20), W + 'ลูปเสียงรถยนต์จอดเดินเบา (รถจอดรอไฟแดง รอคนข้าม รอออกจากซอย หรือจอดริมทาง)', 'FC', 'A/ambience - car sedan idling.wav',
    'ช่วง 30.000 ถึง %.3f วินาที ทำลูป %.3f วินาที (เฟดไขว้ 1 วินาทีภายในไฟล์เดียวกัน)' % (30.0 + (n + int(1.0 * SR)) / SR, n / SR), n)
INFO['r_mwtidle_1']['rho'] = round(rho, 3)
# ---------- 2) แตรรถยนต์ บีบสั้นครั้งเดียว ----------
# ต้นฉบับ Freesound ทั้งสองไฟล์ CC0 (ผู้ทำคลัง smarty-kiki อ่านใบอนุญาตจากหน้าเสียงแล้วตัดมา ตารางไม่ได้ระบุว่าดัดความเร็ว)
shot('r_mwthorn_1', 'SK', D + '/horn_car_4.ogg', W + 'รถยนต์บีบแตรสั้นหนึ่งครั้ง (เตือนคนที่ลงมายืนในช่องทางรถ)',
     'ต้นฉบับ Freesound 734253 Car Horn โดย yfjesse ใบอนุญาต CC0 (ผู้ทำคลังตัดช่วง 0.00 ถึง 0.70 วินาที)', ['734253', 'yfjesse'])
# ต้นฉบับ Freesound 349922 (ไฟล์ตัวอย่าง MP3 ของ Freesound) มีแตรหลายครั้ง ใช้ครั้งสุดท้ายช่วงราว 2.5 ถึง 2.95 วินาที (บีบครั้งเดียวราว 0.45 วินาที)
shot('r_mwthorn_2', 'BT', 'public/sounds/car-honks.mp3', W + 'รถยนต์บีบแตรสั้นหนึ่งครั้ง (เสียงแตรรถอีกคัน)',
     'ต้นฉบับ Freesound 349922 Car Horn Honk.wav โดย DeVern ใบอนุญาต CC0', ['349922', 'car horn honk.wav'], a0=2.40, b0=3.20)
# ---------- 3) เบรกและยางเสียดสีตอนรถหยุดกะทันหัน ----------
shot('r_mwtbrk_1', 'SD', 'car-sound/VEHSkid_Screeching tires 1 (ID 2368)_BigSoundBank.com.wav', W + 'ล้อรถยางลากเสียงดังตอนรถเบรกหยุดกะทันหัน (แบบยาว)',
     'ไฟล์ดิบ 2.152 วินาที 48 kHz 24 บิต', ['2368', 'screeching tires 1'], thr=0.02, fo=80, post=100)
shot('r_mwtbrk_2', 'SK', D + '/brake_squeal_1.ogg', W + 'เบรกรถดังเอี๊ยดสั้นตอนรถหยุดทันที (แบบสั้น)',
     'ต้นฉบับ Freesound 71741 Nissan Maxima handbrake turn (04-25-2009).wav โดย audible-edge ใบอนุญาต CC0 (ผู้ทำคลังตัดช่วง 5.05 ถึง 5.80 วินาที)', ['71741', 'nissan maxima handbrake turn'], fo=80)
# ---------- 4) มอเตอร์ไซค์จอดเดินเบา (ลูป) ----------
# ไฟล์ของคลังเป็นลูป 9.00 วินาทีที่ผู้ทำคลังตัดจากวินาที 21 ถึง 30 ของต้นฉบับและเฟดไขว้ 0.30 วินาทีไว้แล้ว ถ้ารอยต่อเดิมกระโดดเกินปกติจะทำลูปใหม่ภายในไฟล์
mid_src = D + '/eng_moto_idle.ogg'; mid_ids = ['362941', 'cb400 vtec']
x = load('SK', mid_src, mid_ids)
st = np.abs(np.diff(x)); p999 = float(np.percentile(st, 99.9)); jump = float(abs(x[0] - x[-1]))
if jump <= p999:
    y, n = x.copy(), len(x); how = 'ใช้ทั้งไฟล์เป็นลูป %.3f วินาที (รอยต่อเดิมกระโดด %.4f ไม่เกินการกระโดดปกติ %.4f)' % (n / SR, jump, p999)
else:
    y, n, rho2 = loop_xf(x, 0.0, 7.0, 8.0, 0.5); how = 'ทำลูปใหม่ %.3f วินาที เฟดไขว้ 0.5 วินาทีภายในไฟล์เดียวกัน (รอยต่อเดิมกระโดด %.4f เกินปกติ %.4f)' % (n / SR, jump, p999)
put('r_mwtmid_1', fade(padded(y), 3, 20), W + 'ลูปเสียงมอเตอร์ไซค์จอดเดินเบา (รอไฟแดง รอคนข้าม จอดรอที่วินมอเตอร์ไซค์)', 'SK', mid_src,
    'ต้นฉบับ Freesound 362941 ignition, engine start, idle, motorcycle, bike, CB400 vtec 3 โดย AlexanderChe ใบอนุญาต CC0 (ผู้ทำคลังตัดวินาที 21 ถึง 30 ทำเป็นลูป) ' + how, n, mid_ids)
print('r_mwtmid_1', how)
# ---------- 5) มอเตอร์ไซค์ขับผ่าน (ยอดที่วินาที 3.0 เหมือน r_mwcar_*) ----------
# คลิปยาว 3.85 วินาที ต้นคลิปยังมีเสียงรถไกลๆ (ราว -31 dB) จึงเฟดเข้า 150 มิลลิวินาที แล้วเติมความเงียบด้านหน้าให้ช่วง 0.25 วินาทีที่ดังที่สุดอยู่ที่วินาที 3.0
mop_src = 'recipes/_recordings/small-motorbike-road-pass.ts'; mop_ids = ['828204', 'ienba']
x = load('LU', 'IENBA_828204_take1.wav', mop_ids, mop_src)
y = fade(x, 150, 80); tc = loud_peak_t(y); sh = 3.0 - tc
y = np.concatenate([np.zeros(int(round(sh * SR))), y]) if sh >= 0 else y[int(round(-sh * SR)):]
put('r_mwtmop_1', y, W + 'มอเตอร์ไซค์ขับผ่าน (เสียงดังที่สุดตอนรถอยู่ใกล้ที่สุดที่วินาที 3.0)', 'LU', mop_src,
    'ต้นฉบับ Freesound 828204 Small Motorbike Passing By โดย IENBA ใบอนุญาต CC0 (คลังตรวจใบอนุญาต 2026-11-21) ใช้ทั้งคลิป 3.850 วินาที %s %.3f วินาที' % ('เติมความเงียบด้านหน้า' if sh >= 0 else 'ตัดหัวออก', abs(sh)), 0, mop_ids)
INFO['r_mwtmop_1']['src_loud_t'] = tc; INFO['r_mwtmop_1']['shift'] = round(sh, 3)
# ---------- จบ: ตรวจซ้ำและเขียนผล ----------
for nm in E:
    k = SRC[nm].split(':', 1)[1]
    if was_used(k, IDS[nm]): raise SystemExit('หยุด: ไฟล์เคยใช้ ' + k)
json.dump(E, open(os.path.join(OUT, 'entries210.json'), 'w'), ensure_ascii=False)
json.dump(CRED, open(os.path.join(OUT, 'credit210.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(SRC, open(os.path.join(OUT, 'src210.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(USE, open(os.path.join(OUT, 'use210.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(INFO, open(os.path.join(OUT, 'info210.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
tot = sum(len(base64.b64decode(E[k]['b'])) for k in E)
print('ไฟล์ใหม่', len(E), 'ไฟล์ รวม', tot, 'ไบต์')
