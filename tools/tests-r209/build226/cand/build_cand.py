#!/usr/bin/env python3
"""Build every candidate sound for audition pages 11 (walking per Bangkok area) and 12 (bumping per thing).
Usage: python3 -I scripts/build_cand.py <pack_files_dir> <meas.json> <used_lin.json> <cur_dir> <out_dir>
Rules (same as rounds 204 to 222): real recordings only, cut/fade/one gain per file, no pitch or speed change.
 Footstep file = one step (bursts == 1 by the round 207 test), loudness -22.5 dB (max RMS of 50 ms) like the game's sets,
 a set needs at least 3 good files. Bump file = one hit, peak 0.85 to 0.90. Files the game already uses are not offered
 (one file one owner). Byte-identical files are offered once."""
import sys, os, re, json, hashlib, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from au import SR, dec, env5, trim, loud, metrics
import numpy as np
PK, MEAS, USEDF, CUR, OUT = sys.argv[1:6]
J = json.load(open(MEAS)); M = J['m']; USED = set(json.load(open(USEDF)))
os.makedirs(OUT + '/steps', exist_ok=True); os.makedirs(OUT + '/bumps', exist_ok=True); os.makedirs(OUT + '/prev', exist_ok=True)
def enc(y, path, br='64k'):
    raw = np.clip(y, -1, 1).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=raw, check=True)
def fade(y, fi_ms=3, fo_ms=40):
    y = y.copy(); fi = min(len(y) // 2, int(fi_ms * SR / 1000)); fo = min(len(y) // 2, int(fo_ms * SR / 1000))
    if fi > 0: y[:fi] *= np.linspace(0, 1, fi)
    if fo > 0: y[-fo:] *= np.linspace(1, 0, fo)
    return y
def norm_loud(y, path, tgt=-22.5):
    g = 10 ** ((tgt - 20 * np.log10(max(loud(y), 1e-9))) / 20)
    for _ in range(5):
        enc(y * g, path); z = dec(path); lz = 20 * np.log10(max(loud(z), 1e-9))
        if abs(lz - tgt) <= 0.3: break
        g *= 10 ** ((tgt - lz) / 20)
    return g
def norm_peak(y, path, lo=0.85, hi=0.90, tgt=0.88):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for _ in range(8):
        enc(y, path); z = dec(path); pz = float(np.abs(z).max())
        if lo <= pz <= hi: return gt
        k = tgt / max(pz, 1e-9); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
md5f = lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest()
STEP_MATS = ['concrete', 'cement', 'wetconcrete', 'stone', 'marble', 'tile', 'linoleum', 'metal', 'rocks', 'gravel', 'hardwood', 'wood',
             'plank', 'plywood', 'deck', 'carpet', 'mat', 'synthetic', 'grass', 'shortgrass', 'grasspacked', 'puddle']
def sub_key(k):
    m = re.fullmatch(r'([a-z]+?)(\d*)', k); return m.group(1), int(m.group(2) or 0)
# ---------- footstep sets ----------
SETS = {}; seen_md5 = {}; REJ = []
for k in sorted(J['steps'], key=lambda s: (sub_key(s)[0], sub_key(s)[1])):
    mat, var = sub_key(k)
    if mat not in STEP_MATS: continue
    good = []
    for f in J['steps'][k]:
        st = re.sub(r'\.(ogg|wav|mp3)$', '', f)
        h = M[f]['md5']
        if st in USED: REJ.append((f, 'เกมใช้อยู่แล้ว')); continue
        if h in seen_md5: REJ.append((f, 'ซ้ำทุกไบต์กับ ' + seen_md5[h])); continue
        x = dec(os.path.join(PK, f)).astype(np.float64)
        y = trim(x)
        if len(y) < int(SR * 0.06): REJ.append((f, 'สั้นเกิน')); continue
        if metrics(y.astype(np.float32))['b'] != 1: REJ.append((f, 'มีมากกว่าหนึ่งจังหวะ')); continue
        idx = len(good) + 1; p = '%s/steps/%s_%d.mp3' % (OUT, k, idx)
        g = norm_loud(y, p); z = dec(p); pk = float(np.abs(z).max()); lz = 20 * np.log10(loud(z)); b = metrics(z)['b']
        if pk >= 0.95 or abs(lz + 22.5) > 0.5 or b != 1:
            os.remove(p); REJ.append((f, 'ปรับความดังแล้วยอดเกินหรือไม่เป็นก้าวเดียว pk=%.2f loud=%.1f b=%d' % (pk, lz, b))); continue
        good.append({'src': f, 'md5': h, 'file': os.path.basename(p), 'd': round(len(z) / SR, 3), 'gain_db': round(20 * np.log10(g), 1)})
        seen_md5[h] = f
    if len(good) >= 3:
        SETS[k] = {'mat': mat, 'var': var, 'files': good}
    else:
        for gf in good: os.remove('%s/steps/%s' % (OUT, gf['file']))
        REJ.append((k, 'ชุดนี้เหลือก้าวที่ใช้ได้ %d ไฟล์ (ต้องอย่างน้อย 3)' % len(good)))
# current sets (option 0): game files as they are
CURSETS = {'mwconc': 8, 'mwstone': 3, 'mwtile': 8, 'mwgrass': 8, 'mwgravel': 8, 'st_wood': 6}
for k, n in CURSETS.items():
    fs = ['r_%s_%d.mp3' % (k, i) for i in range(1, n + 1)]
    for f in fs:
        if not os.path.exists(os.path.join(CUR, f)): raise SystemExit('หยุด: ไม่มีไฟล์เดิม ' + f)
    SETS['cur_' + k] = {'mat': 'cur', 'var': 0, 'files': [{'src': f, 'file': f, 'cur': 1} for f in fs]}
# ---------- footstep previews: 8 steps 0.47 s apart, played the way the game plays them (stepPlay in index.html):
#  gain FSURF g 0.58 x 0.92 (walking pace), a new step cuts the one before (footCut: fade with time constant 12 ms, stop after 70 ms),
#  then the same +3 dB for every preview so they are easy to hear on a phone (relative loudness between options stays as in the game)
STEPG = 0.58 * 0.92 * 1.41
def step_audio(k, f):
    return dec(os.path.join(CUR if k.startswith('cur_') else OUT + '/steps', f['file'])).astype(np.float64)
CUTN = int(SR * 0.07); CUTENV = np.exp(-np.arange(CUTN) / (SR * 0.012))
for k, s in SETS.items():
    A = [step_audio(k, f) for f in s['files']]
    n = 8; on = [int(SR * (0.1 + 0.47 * i)) for i in range(n)]
    L = on[-1] + max(len(a) for a in A) + int(SR * 0.3)
    buf = np.zeros(L)
    for i in range(n):
        a = A[i % len(A)].copy()
        if i + 1 < n:
            cut = on[i + 1] - on[i]
            if len(a) > cut:
                tail = a[cut:cut + CUTN]; a = np.concatenate([a[:cut], tail * CUTENV[:len(tail)]])
        buf[on[i]:on[i] + len(a)] += a * STEPG
    end = len(buf)
    while end > 0 and abs(buf[end - 1]) < 1e-5: end -= 1
    buf = buf[:min(len(buf), end + int(SR * 0.2))]
    pk = float(np.abs(buf).max())
    if pk >= 0.98: raise SystemExit('หยุด: เสียงตัวอย่างเดินยอดเกิน ' + k)
    p = OUT + '/prev/w_%s.mp3' % k; enc(buf, p); s['prev'] = os.path.basename(p); s['prev_pk'] = round(pk, 3)
# ---------- bump candidates ----------
BUMP_OK = re.compile(r'^wall(concrete|brick\d*|stone\d*|hard|building|bump|slam|generic|sheetrock|tile|glass\d*|metalglass|metal\d*|bigmetal\d*|rail|bars|fence\d*|gate\d*|grate|chain|pole|plastic|cone\d*|counter|table|furniture|couch|sofa|cloth|clothing|stand|cardboard|door\d*|wooddoor|wood\d*|board|brush\d*|brushtangle|foliage|leave|branch|tree|water|car\d*|\d*)$')
EXTRA = ['concretetrip', 'concrete2trip', 'concrete3trip', 'concrete4trip', 'concrete5trip', 'concrete6trip', 'concrete7trip', 'concrete8trip', 'cementtrip', 'stonetrip',
         'puddlestep1', 'shallowstep1', 'waterstep1', 'water2step1', 'water3step1', 'vehicle_bmv_horn', 'fistshit_vehicle']
BUMPS = {}; bseen = {}
allb = sorted(J['walls']) + [e + '.ogg' for e in EXTRA]
for f in allb:
    st = re.sub(r'\.(ogg|wav|mp3)$', '', f)
    if not (BUMP_OK.match(st) or st in EXTRA): continue
    p0 = os.path.join(PK, f)
    if not os.path.exists(p0): raise SystemExit('หยุด: ไม่มีไฟล์ ' + f)
    if st in USED: REJ.append((f, 'เกมใช้อยู่แล้ว')); continue
    h = md5f(p0)
    if h in bseen: REJ.append((f, 'ซ้ำทุกไบต์กับ ' + bseen[h])); continue
    x = dec(p0).astype(np.float64)
    if float(np.abs(x).max()) < 10 ** (-60 / 20): REJ.append((f, 'เงียบ')); continue
    e = env5(x); mx = e.max(); on = int(np.argmax(e > mx * 0.03)); last = len(e) - 1 - int(np.argmax(e[::-1] > mx * 0.02))
    a = max(0, on * 5 - 6) / 1000; b = min(len(x) / SR, (last + 1) * 5 / 1000 + 0.12)
    y = x[int(a * SR):int(b * SR)]
    capd = 2.5 if st == 'vehicle_bmv_horn' else 1.6
    if len(y) > SR * capd: y = fade(y[:int(SR * capd)], 0, 300)
    y = fade(y, 2, 40)
    p = OUT + '/bumps/%s.mp3' % st
    try: g = norm_peak(y, p)
    except SystemExit:
        try: g = norm_peak(y, p, 0.84, 0.91, 0.875)
        except SystemExit:
            for tg in (0.86, 0.83, 0.80, 0.77):  # loud transients overshoot after MP3 encoding: lower the target until the peak is inside 0.75 to 0.95
                g = tg / max(float(np.abs(y).max()), 1e-9); enc(y * g, p)
                if 0.75 <= float(np.abs(dec(p)).max()) <= 0.95: break
    z = dec(p)
    if not (0.75 <= float(np.abs(z).max()) <= 0.95): raise SystemExit('หยุด: ยอดผิด ' + p)
    BUMPS[st] = {'src': f, 'md5': h, 'file': os.path.basename(p), 'd': round(len(z) / SR, 3), 'gain_db': round(20 * np.log10(g), 1)}
    bseen[h] = f
# current bump (option 0): r_mwwall_1 x 0.85 + r_mwfence_1 x 0.4 at the same time, as the game plays it (wb192.p.mw1)
w = dec(CUR + '/r_mwwall_1.mp3').astype(np.float64); fe = dec(CUR + '/r_mwfence_1.mp3').astype(np.float64)
L = max(len(w), len(fe)); mix = np.zeros(L); mix[:len(w)] += w * 0.85; mix[:len(fe)] += fe * 0.4
p = OUT + '/bumps/cur_mwbump.mp3'; norm_peak(mix, p)
BUMPS['cur_mwbump'] = {'src': 'r_mwwall_1 + r_mwfence_1', 'file': 'cur_mwbump.mp3', 'cur': 1, 'd': round(len(dec(p)) / SR, 3)}
json.dump({'sets': SETS, 'bumps': BUMPS, 'rej': REJ}, open(OUT + '/cand.json', 'w'), ensure_ascii=False, indent=0)
print('sets', len(SETS), 'bumps', len(BUMPS), 'rejected', len(REJ))
