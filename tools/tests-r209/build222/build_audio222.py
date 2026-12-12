#!/usr/bin/env python3
# รอบ 222 ส่วนที่ 1 (12 ธ.ค. 2569): เสียงประจำอสูรจากชุดเสียง Life In Nature ที่ผู้บงการส่งมา (ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต)
# ใช้: nice -n 10 python3 -I build_audio222.py โฟลเดอร์ชุดเสียง โฟลเดอร์ออก index.html-ของเกมฐาน mons.json
#  mons.json = รายชื่ออสูรทุกชนิดจากเกมที่รันจริง (window.__MVOX ชื่อ MD เสียงตระกูล และเสียงประจำที่มีอยู่ __Q9MV)
# กฎ (เหมือนรอบ 189 ถึง 221): หน้าที่ของเสียงมาจากชื่อไฟล์ต้นฉบับเท่านั้น voice noise rosnando = ร้องประจำตัว / attack bater bash = จู่โจม
#  pain hurt apanhando = ร้องเจ็บ / death morreu = ร้องตอนตาย / ไม่ใช้ชื่อที่ไม่บอกหน้าที่ (kill hit miss sneak stun spawn deathfree neutralize eat)
#  ไฟล์ที่ข้อมูลซ้ำกันทุกไบต์นับเป็นเสียงเดียว (เช่น bear_voice1 = bearnoise1, wolf_kill1 = wolfpain1, wolf_hit = wolfattack)
#  ชนิดสัตว์ต้องตรงกับชื่ออสูร (สิงโตใช้เสียงสิงโต เสือดาวใช้เสียงเสือดาว หมีน้ำแข็งใช้เสียงหมีขั้วโลก) ไม่ยืมสัตว์ต่างชนิด
#  เสียงหนึ่งไฟล์มีเจ้าของเดียว ไม่แตะหน้าที่ที่มีเสียงประจำอยู่แล้ว (44 หน้าที่ของรอบ 189 ถึง 191) ไม่ใช้เสียงที่ซ้ำกับเสียงในเกมเดิม (เทียบลายเสียง)
#  บันทึกจริงเท่านั้น ไม่ดัดความสูงต่ำหรือความเร็ว ตัดช่วงเงียบหัวท้าย เฟดสั้นๆ ปรับความดังด้วยตัวคูณเดียวทั้งไฟล์ (ยอด 0.85 ถึง 0.90) โมโน MP3 64 กิโลบิต
import sys, os, re, json, base64, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec, env5
import numpy as np
SRCD, OUT, BASEF, MONF = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
exec(src210[src210.index('def enc('):src210.index('E = {}; CRED')])  # enc norm_peak fade seg trim_rng ...
MON = json.load(open(MONF, encoding='utf8'))
# ---------- ชุดเสียงตามชนิดสัตว์ (ชื่อไฟล์ต้นฉบับ -> หน้าที่) ----------
def pool(pfx, rng): return [pfx + str(i) for i in rng]
SETS = [
 ('lion', r'ราชสีห์|สิงโต', {'call': pool('lionnoise', range(1, 6)), 'atk': ['lionattack', 'lionbash'], 'hurt': pool('lionpain', range(1, 6))}),
 ('leopard', r'เสือดาว', {'call': ['leopard_voice'], 'hurt': pool('leopard_pain', range(1, 4)), 'die': ['leoparddeath']}),
 ('mwolf', r'หมาป่า.*(กลายพันธุ์|โลหิต|มาร)', {'call': pool('mutated_wolfnoise', range(1, 6)), 'atk': ['mutated_wolfattack'], 'hurt': pool('mutated_wolfpain', range(1, 6))}),
 ('wolf', r'หมาป่า', {'call': pool('wolfnoise', range(1, 6)), 'atk': ['wolfattack'], 'hurt': pool('wolfpain', range(1, 6))}),
 ('polar', r'หมีน้ำแข็ง|หมีขาว', {'call': pool('polarbearnoise', range(1, 6)), 'atk': ['polarbearattack'], 'hurt': pool('polarbearpain', range(1, 4))}),
 ('bear', r'หมี', {'call': pool('bearnoise', range(1, 6)) + ['bear_voice6'], 'atk': ['bearattack'], 'hurt': pool('bearpain', range(1, 6))}),
 ('snake', r'งู|อสรพิษ', {'call': pool('python_snakenoise', range(1, 6)), 'atk': ['python_snakeattack'], 'hurt': pool('python_snakepain', range(1, 6))}),
 ('boar', r'หมูป่า', {'call': pool('boarnoise', range(1, 6)), 'atk': ['boarattack'], 'hurt': pool('boarpain', range(1, 6))}),
 ('hog', r'หมูป่า', {'call': ['hog_noise'], 'hurt': ['hog_hurt'], 'die': ['hog_death']}),
 ('monkey', r'วานร|(?<!เพ)ลิง', {'call': pool('monkeyrosnando', range(1, 6)), 'atk': pool('monkeybater', range(1, 4)), 'hurt': pool('monkeyapanhando', range(1, 4)), 'die': ['monkeymorreu']}),
 ('dragon', r'มังกร', {'call': pool('mega_dragon_voice', range(1, 4)), 'hurt': ['mega_dragon_pain1']}),
 ('giant', None, {'call': ['giant_noise'], 'die': ['giant_death']}),
 ('zombie', None, {'call': pool('zombie_voice', range(1, 10)), 'hurt': pool('zombie_pain', range(1, 17)), 'die': ['zombie_death']}),
 ('rabbit', r'กระต่าย', {'call': pool('rabitnoise', range(1, 6)), 'hurt': pool('rabitpain', range(1, 6))}),
 ('phoenix', r'วิหคเพลิง', {'call': ['fire_phoenix_voice']}),
]
FAMQ = {'giant': 'giant_call', 'zombie': 'zom_call'}  # สองชุดนี้เลือกอสูรตามตระกูลเสียงที่เกมตั้งไว้ (หุ่นศิลา / ซากศพและวิญญาณ)
WOLFFAM = ('wolf_call', 'wolfking_call')
def kinds_of(name, rx):
    ks = []
    for k, v in MON.items():
        n = v['n']
        if name in FAMQ:
            if v['call'] != FAMQ[name]: continue
            if name == 'zombie' and re.search(r'หมาป่า', n): continue  # หมาป่ากระดูกเป็นสัตว์ ไม่ใช้เสียงซากศพคน
        else:
            if not re.search(rx, n): continue
            if name in ('wolf', 'mwolf') and v['call'] not in WOLFFAM: continue
            if name == 'wolf' and re.search(SETS[2][1], n): continue
            if name == 'bear' and re.search(SETS[4][1], n): continue
            if name == 'lion' and v['call'] != 'lion_call': continue
        ks.append(k)
    # อสูรทั่วไปก่อน (เจอบ่อย ช่วยให้แยกออกว่าตัวไหนอยู่ใกล้) แล้วจึงบอส ตามลำดับในเกม
    return [k for k in ks if not MON[k]['boss']] + [k for k in ks if MON[k]['boss']]
# ---------- ไฟล์ซ้ำทุกไบต์ ----------
def md5(f): return hashlib.md5(open(os.path.join(SRCD, f + '.ogg'), 'rb').read()).hexdigest()
allf = [f for _, _, P in SETS for L in P.values() for f in L]
for f in allf:
    if not os.path.exists(os.path.join(SRCD, f + '.ogg')): raise SystemExit('หยุด: ไม่พบไฟล์ ' + f)
H = {}
for f in allf: H.setdefault(md5(f), []).append(f)
dups = [v for v in H.values() if len(v) > 1]
if dups: raise SystemExit('หยุด: รายการมีไฟล์ซ้ำกันเอง ' + str(dups))
# ---------- ลายเสียงของเสียงอสูรในเกมเดิม ----------
FR = 16000
def pcm16(b):
    r = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', '-', '-ac', '1', '-ar', str(FR), '-f', 's16le', '-'], input=b, capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768
EDG = np.geomspace(4, 128, 25).astype(int)
def fp(x):
    # ลายเสียงแบบเข้ม: พลังงานย่านความถี่ 24 แถบตามเวลา (ช่องละ 16 มิลลิวินาที) ไม่ปรับรายช่อง จึงจับได้เฉพาะการบันทึกเดียวกัน
    if len(x) < 512: x = np.pad(x, (0, 512 - len(x)))
    fr = np.lib.stride_tricks.sliding_window_view(x, 256)[::256] * np.hanning(256)
    S = np.abs(np.fft.rfft(fr, axis=1)) ** 2
    B = np.stack([S[:, EDG[i]:EDG[i + 1]].sum(1) for i in range(24)], 1)
    L = np.log(B + 1e-10); e = np.log((fr ** 2).sum(1) + 1e-10)
    on = np.where(e > e.max() - 6.9)[0]  # ตัดช่วงเงียบหัวท้าย (ต่ำกว่ายอด 30 เดซิเบล)
    if len(on): L = L[on[0]:on[-1] + 1]; e = e[on[0]:on[-1] + 1]
    return (L, e)
def pr(a, b):
    a = a - a.mean(); b = b - b.mean(); d = np.sqrt((a * a).sum() * (b * b).sum())
    return float((a * b).sum() / d) if d > 0 else 0.0
def sim(A, B):
    (La, ea), (Lb, eb) = A, B
    if len(La) > len(Lb): La, ea, Lb, eb = Lb, eb, La, ea
    n = len(La)
    if n < 20 or n < 0.7 * len(Lb): return 0.0
    best = 0.0
    for lag in range(0, len(Lb) - n + 1):
        r1 = pr(ea, eb[lag:lag + n])
        if r1 < 0.9: continue
        r2 = pr(La.ravel(), Lb[lag:lag + n].ravel())
        best = max(best, min(r1, r2))
    return best
base = open(BASEF, encoding='utf8').read()
def jtag(t):
    i = base.find('<script type="application/json" id="%s">' % t); j = base.find('</script>', i)
    return json.loads(base[i + len('<script type="application/json" id="%s">' % t):j])
M189 = jtag('sfx189'); EXT = jtag('sfxext'); PK = jtag('sfxpack')
BD = os.path.dirname(os.path.abspath(BASEF))
groups = set()
for v in MON.values():
    for t in ('call', 'atk', 'hurt', 'die', 'br'):
        if v.get(t): groups.add(v[t])
want = set()
for g in groups:
    rx = re.compile(r'^r_' + re.escape(g) + r'_\d+$')
    for n in list(PK.keys()) + [e[0] for e in M189['e']] + [e[0] for e in EXT['e']]:
        if rx.match(n): want.add(n)
for k, fs in M189['mv'].items():
    for t, c in fs.items():
        tg = M189['al'].get('r_' + c + '_1')
        if tg: want.add(tg)
want |= set(M189.get('vok', {}).keys())
def bytes_of(n):
    if n in PK: return base64.b64decode(PK[n]['b'])
    for man in (M189, EXT):
        for e in man['e']:
            if e[0] == n:
                with open(os.path.join(BD, man['packs'][e[1]]['f']), 'rb') as fh: fh.seek(e[2]); return fh.read(e[3])
    a = M189['al'].get(n)
    return bytes_of(a) if a else None
OLD = {}
for n in sorted(want):
    b = bytes_of(n)
    if b: OLD[n] = fp(pcm16(b))
print('เสียงอสูรในเกมเดิมที่เทียบ', len(OLD), 'ไฟล์ จากตระกูลเสียง', len(groups), 'ชุด')
# ---------- ตัด ปรับความดัง เข้ารหัส ----------
info = {}; clash = []
for f in allf:
    x = dec(os.path.join(SRCD, f + '.ogg')).astype(np.float64)
    a, b = trim_rng(x)
    y = fade(seg(x, a, b), 3, 40)
    if len(y) < SR * 0.2: raise SystemExit('หยุด: สั้นเกิน ' + f)
    if len(y) > SR * 8.0: y = fade(y[:int(SR * 8.0)], 0, 300)
    q = fp(pcm16(subprocess.run(['ffmpeg', '-v', 'quiet', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-f', 'wav', '-'], input=np.clip(y, -1, 1).astype('<f4').tobytes(), capture_output=True).stdout))
    for n, o in OLD.items():
        if 0.6 < len(q[0]) / max(1, len(o[0])) < 1.67:
            s = sim(q, o)
            if s > 0.9: clash.append((f, n, round(s, 3)))
    info[f] = {'y': y, 'd': round(len(y) / SR, 3)}
bad = {c[0] for c in clash}
print('ซ้ำกับเสียงในเกมเดิม', len(clash), clash[:10])
# ---------- จัดให้อสูรแต่ละชนิด ----------
have = {k: set((v.get('q') or {}).keys()) for k, v in MON.items()}
used = set(); A = []; left = []
for name, rx, P in SETS:
    ks = kinds_of(name, rx)
    for t, L in P.items():
        L = [f for f in L if f not in bad and f not in used]
        for k in ks:
            if not L: break
            if t in have[k]: continue
            f = L.pop(0); used.add(f); have[k].add(t); A.append([k, t, f, name])
        left += [(name, t, f) for f in L]
# ชื่อในเกม: เสียงจริง r_q9lNN_1 (ต่อท้ายชุดเสียงประจำ) ชื่อแฝง r_q9yNN_1 -> เสียงจริง (รหัสใน sfx189.mv = q9yNN)
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'
def code(i): return B36[i // 36] + B36[i % 36]
ent = []
for i, (k, t, f, name) in enumerate(A):
    c = code(i); real = 'r_q9l' + c + '_1'; path = os.path.join(OUT, real + '.mp3')
    try: g = norm_peak(info[f]['y'], path)
    except SystemExit:
        g = norm_peak(info[f]['y'], path, 0.84, 0.91, 0.875)  # ไฟล์ที่ยอดแกว่งหลังเข้ารหัส ขยายช่วงเล็กน้อย (ยังต่ำกว่า 0.95)
        print('ช่วงยอดขยาย', f, real)
    d = round(len(dec(path)) / SR, 3)
    ent.append({'k': k, 't': t, 'f': f, 'set': name, 'real': real, 'code': 'q9y' + c, 'd': d, 'n': MON[k]['n'], 'g': round(g, 4)})
json.dump({'a': ent, 'left': left, 'clash': clash, 'old': len(OLD)}, open(os.path.join(OUT, 'assign222.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('จัดให้แล้ว', len(ent), 'หน้าที่', len({e['k'] for e in ent}), 'ชนิด เหลือไม่ได้ใช้', len(left))
from collections import Counter
print(Counter(e['t'] for e in ent), Counter(e['set'] for e in ent))
