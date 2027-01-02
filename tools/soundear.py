#!/usr/bin/env python3
# เครื่องฟังกลางของทุกแชต (รอบ 297 กฎเหล็กข้อ 35 ผู้บงการสั่ง 24 ธ.ค. 2569 23:06 "เป็นกฎถาวรให้ต้องฟังเสียงก่อน ... ต้องทำทุกชิ้น ... จะได้ไม่มั่วเสียง")
# เสียงทุกไฟล์ที่จะเข้าเกมต้องผ่านเครื่องนี้ก่อน แล้วจดลงทะเบียน tools/soundlib/heard.tsv ไฟล์ไหนไม่มีในทะเบียน tools/precheck.js ด่าน และตัวขึ้นเว็บไม่ให้ผ่าน
#
# ใช้ตามลำดับ
#   python3 -I tools/soundear.py setup                         ติดตั้งครั้งแรก (โหลดโมเดล 2 ตัวราว 1.1 กิกะไบต์ เก็บที่ ~/.cache/ipo-ear ตรวจลายนิ้วมือ)
#   python3 -I tools/soundear.py hear --kind ชนิด --want "ป้าย|ป้าย" ไฟล์...      ฟังผู้สมัคร ยังไม่จด (ไม่ใส่ --want ก็ได้ จะบอกว่าได้ยินเป็นอะไร)
#   python3 -I tools/soundear.py book --round เลขรอบ --plan แผน.json    ฟังเสียงที่อยู่ในเกมแล้ว (ฝังแล้ว) ที่ยังไม่มีในทะเบียนหรือไฟล์เปลี่ยน แล้วจดลงทะเบียน
#        แผน.json = {"ชื่อเสียงในเกม": {"kind": "hit", "as": "เสียงหมาป่างับ", "want": "Biting|Crunch"}}  ผู้บงการเลือกเองใส่ "owner": "คัดคำสั่ง"  หรือใช้รายการตัดเสียงแบบ tools/tests-r209/build297/list297.json
#   python3 -I tools/soundear.py book --first --round เลขรอบ             จดเสียงที่อยู่ในเกมก่อนมีกฎ (ทำแล้วรอบ 297) สั่งซ้ำเพื่อไล่ฟังเสียงเดิมที่ยังไม่ได้ฟังต่อ
#   python3 -I tools/soundear.py exam                          สอบหู ฟังเสียงสั้นที่รู้คำตอบ 268 ไฟล์ ต้องถูกในห้าอันดับแรกไม่ต่ำกว่า 70 จาก 100
#   node tools/soundbook.js --check                            ตรวจทะเบียนกับเกมจริง (ไม่ต้องมีโมเดล ตัวเช็คเร็วเรียกให้)
#
# ชนิด (kind): hit เสียงกระทบ / voice เสียงร้องของคนและสัตว์ / squeak เสียงร้องสั้นของสัตว์เล็กและนก / swing เสียงเหวี่ยง / item เสียงของและการหยิบ / ui เสียงเมนู / step ก้าวเดิน / amb บรรยากาศ / loop ลูป / motor รถและเครื่องจักร / music ดนตรี / other อื่นๆ
#
# ทำไมต้องใช้เครื่องนี้ (B297-01 วัดจริง 24 ธ.ค. 2569): วิธีฟังเดิมเติมความเงียบให้ไฟล์ครบ 1 วินาที โมเดลหูหนวกกับเสียงสั้นกว่า 0.55 วินาที ทดสอบกับเสียงสั้นที่รู้คำตอบ 268 ไฟล์
#   ถูกในห้าอันดับแรก 0 ไฟล์ ผลเป็น Music 0.14 Speech 0.05 Vehicle 0.03 เหมือนกันหมด เครื่องนี้เล่นเสียงซ้ำบนเสียงห้องเบาๆ แล้วใช้โมเดลสองตัวช่วยกัน (PANNs Cnn14 และ CLAP) ถูก 81 จาก 100
# เครื่องไม่มีหูแบบคน บอกได้ว่าได้ยินเป็นอะไร ดังเท่าไร ใสหรืออับ แต่บอกไม่ได้ว่าไพเราะ ก้ำกึ่งให้ส่งไฟล์ให้ผู้บงการฟังแล้วใส่ owner
import sys, os, re, json, hashlib, subprocess, base64, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
HOME = os.environ.get('IPO_EAR') or os.path.join(os.path.expanduser('~'), '.cache', 'ipo-ear')
BOOK = os.path.join(ROOT, 'tools', 'soundlib', 'heard.tsv')
HF = 'https://huggingface.co/'
FILES = {  # ไฟล์ในเครื่อง: (ที่อยู่, sha256)
    'Cnn14.pth': (HF + 'thelou1s/panns-inference/resolve/main/Cnn14_mAP%3D0.431.pth', '0dc499e40e9761ef5ea061ffc77697697f277f6a960894903df3ada000e34b31'),
    'clap/pytorch_model.bin': (HF + 'laion/larger_clap_general/resolve/main/pytorch_model.bin', '314eb00cce6ad68d25237b8446b659ccdb136ed4672c1bca470f142f72455026'),
    'clap/config.json': (HF + 'laion/larger_clap_general/resolve/main/config.json', ''),
    'clap/preprocessor_config.json': (HF + 'laion/larger_clap_general/resolve/main/preprocessor_config.json', ''),
    'clap/tokenizer.json': (HF + 'laion/larger_clap_general/resolve/main/tokenizer.json', ''),
    'clap/tokenizer_config.json': (HF + 'laion/larger_clap_general/resolve/main/tokenizer_config.json', ''),
    'clap/special_tokens_map.json': (HF + 'laion/larger_clap_general/resolve/main/special_tokens_map.json', ''),
    'clap/vocab.json': (HF + 'laion/larger_clap_general/resolve/main/vocab.json', ''),
    'clap/merges.txt': (HF + 'laion/larger_clap_general/resolve/main/merges.txt', ''),
}
SR = 32000
COLS = ['ชื่อ', 'md5', 'ผล', 'ชนิด', 'หน้าที่', 'วินาที', 'ดัง', 'โทรศัพท์', 'แหลมสุด', 'ได้ยินเป็น', 'ต้องได้ยิน', 'รอบ', 'ลายเซ็น']
# เกณฑ์ของแต่ละชนิด: สั้นสุด (วินาทีที่ได้ยินจริง) ดังต่ำสุดของช่วง 50 มิลลิวินาทีที่ดังที่สุด ดังต่ำสุดที่ลำโพงโทรศัพท์เล่นได้ (เกิน 300 เฮิรตซ์) ย่านแหลมต่ำสุด เงียบหน้าไฟล์นานสุด (มิลลิวินาที)
RULE = {
    'hit': (.12, -18, -24, 2000, 60), 'voice': (.18, -20, -22, 800, 120), 'squeak': (.1, -20, -22, 2000, 80), 'swing': (.08, -22, -28, 900, 80), 'item': (.05, -26, -30, 1500, 90), 'ui': (.03, -28, -30, 1200, 60), 'step': (.05, -30, -34, 1200, 60),
    'amb': (.5, -36, -44, 700, 400), 'loop': (.5, -36, -44, 500, 400), 'motor': (.3, -30, -36, 700, 300), 'music': (.1, -30, -36, 700, 200), 'other': (.05, -30, -36, 900, 200)}
# เสียงกระทบที่เครื่องได้ยินเป็นของพวกนี้อันดับแรก คือเสียงกาก (B297-02 เสียงอสูรตีผู้เล่นเดิม 23 จาก 24 ไฟล์ได้ยินเป็น Tick)
WEAK = {'hit': re.compile(r'^(Tick|Tick-tock|Clicking|Mouse|Computer keyboard|Typing|Finger snapping|Scissors|Camera|Single-lens reflex camera|Drum machine|Music|Scratch|Noise|Static|Hum|Silence|Clock|Writing|Rub)$')}


def say(*a): print(*a, flush=True)


def die(t): say('หยุด: ' + t); sys.exit(1)


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


def setup():
    need = [m for m in ('numpy', 'torch', 'panns_inference', 'transformers', 'librosa') if not has(m)]
    if need:
        say('ติดตั้งโปรแกรมเสริม', ' '.join(need)); pip = [sys.executable, '-m', 'pip', 'install', '-q', '--break-system-packages']
        if 'torch' in need and subprocess.run(pip + ['torch', '--index-url', 'https://download.pytorch.org/whl/cpu']).returncode: subprocess.run(pip + ['torch'], check=True)
        rest = [{'panns_inference': 'panns-inference'}.get(m, m) for m in need if m != 'torch']
        if rest: subprocess.run(pip + rest, check=True)
    for n, (u, h) in FILES.items():
        p = os.path.join(HOME, n); os.makedirs(os.path.dirname(p), exist_ok=True)
        if os.path.exists(p) and os.path.getsize(p) > 100 and (not h or sha(p) == h): continue
        say('โหลด', n); subprocess.run(['curl', '-fL', '--retry', '3', '-sS', '-o', p + '.part', u], check=True)
        if h and sha(p + '.part') != h: die('ลายนิ้วมือของ ' + n + ' ไม่ตรงกับที่จดไว้ ห้ามใช้')
        os.replace(p + '.part', p)
    say('พร้อมใช้ที่', HOME)


def has(m):
    import importlib.util
    try: return importlib.util.find_spec(m) is not None
    except Exception: return False


class Ear:
    """หูสองข้าง: PANNs ฟังแบบเล่นซ้ำบนเสียงห้องเบา -60 dB (เสียงสั้นจึงได้ยิน) และ CLAP เทียบกับชื่อป้ายทั้ง 527 ป้าย"""

    def __init__(s):
        for n in FILES:
            if not os.path.exists(os.path.join(HOME, n)): die('ยังไม่มีโมเดล สั่ง python3 -I tools/soundear.py setup ก่อน')
        import numpy as np, torch
        torch.set_num_threads(max(1, os.cpu_count() or 1)); ld = torch.load; torch.load = lambda *a, **k: ld(*a, **dict(k, weights_only=False))  # ไฟล์โมเดลรุ่นเก่า ตรวจลายนิ้วมือแล้ว
        import logging, warnings; warnings.filterwarnings('ignore'); logging.disable(logging.WARNING)
        so = sys.stdout; sys.stdout = open(os.devnull, 'w')
        try:
            from panns_inference import AudioTagging, labels
            s.at = AudioTagging(checkpoint_path=os.path.join(HOME, 'Cnn14.pth'), device='cpu'); s.L = list(labels)
        finally: sys.stdout = so
        torch.load = ld
        from transformers import ClapModel, ClapProcessor
        s.np, s.torch = np, torch; s.M = ClapModel.from_pretrained(os.path.join(HOME, 'clap')).eval(); s.Z = ClapProcessor.from_pretrained(os.path.join(HOME, 'clap'))
        rng = np.random.default_rng(297); n = SR * 14; w = np.fft.rfft(rng.standard_normal(n)); f = np.arange(len(w)); f[0] = 1; y = np.fft.irfft(w / np.sqrt(f), n); s.room = y / np.sqrt((y ** 2).mean()) * 10 ** (-60 / 20)
        s.T = s.text(['the sound of ' + l.lower() for l in s.L]); s.deaf = s.pann([s.room[:3 * SR]])[0]

    def text(s, A):
        T = []
        with s.torch.no_grad():
            for i in range(0, len(A), 64): t = s.Z(text=A[i:i + 64], return_tensors='pt', padding=True); T.append(s.M.text_projection(s.M.text_model(**t).pooler_output))
        T = s.torch.cat(T); return T / T.norm(dim=-1, keepdim=True)

    def pann(s, X):
        np = s.np; n = max(len(x) for x in X); B = [np.concatenate([x, s.room[-(n - len(x)):]]) if len(x) < n else x for x in X]
        with s.torch.no_grad(): c, _ = s.at.inference(np.stack(B).astype(np.float32))
        return c

    def rep(s, x):
        np = s.np
        if len(x) > 2.7 * SR: y = s.room[:len(x) + int(.3 * SR)].copy(); y[int(.1 * SR):int(.1 * SR) + len(x)] += x; return y
        k = len(x) + int(.3 * SR); r = max(2, int(np.ceil(3 * SR / k))); y = s.room[:k * r + int(.2 * SR)].copy()
        for i in range(r): a = int(.1 * SR) + i * k; y[a:a + len(x)] += x
        return y

    def hear(s, X):
        """X = รายการคลื่น 44.1 kHz คืน [ป้ายห้าอันดับของสองหูรวมกัน, ป้ายทั้งหมดที่ได้ยิน, หูหนวกไหม]"""
        np = s.np; import librosa; A = []
        for x in X:
            x = librosa.resample(x[:44100 * 9], orig_sr=44100, target_sr=SR, res_type='polyphase'); x = x / (np.abs(x).max() + 1e-9) * .89; e = np.nonzero(np.abs(x) > .89 * 10 ** (-50 / 20))[0]
            A.append(x[max(0, e[0] - 160):e[-1] + 320] if len(e) else x)
        p = s.pann([s.rep(x) for x in A]); Y = [librosa.resample(x, orig_sr=SR, target_sr=48000, res_type='polyphase').astype(np.float32) for x in A]
        with s.torch.no_grad():
            a = s.Z(audio=Y, sampling_rate=48000, return_tensors='pt'); o = s.M.audio_model(**{k: v for k, v in a.items() if k in ('input_features', 'is_longer')}); e = s.M.audio_projection(o.pooler_output); c = (e / e.norm(dim=-1, keepdim=True) @ s.T.T).numpy()
        R = []
        for i in range(len(X)):
            q = np.log(p[i] + 1e-4) + c[i] / .04; top = [s.L[j] for j in np.argsort(-q)[:5]]; al = top + [s.L[j] for j in np.argsort(-p[i])[:6]] + [s.L[j] for j in np.argsort(-c[i])[:5]]
            d = float(np.abs(p[i] - s.deaf).max()); R.append((top, list(dict.fromkeys(al)), d < .02))
        return R


def dec(b_or_p):
    import numpy as np
    a = ['ffmpeg', '-v', 'error', '-i', '-' if isinstance(b_or_p, bytes) else b_or_p, '-f', 'f32le', '-ac', '1', '-ar', '44100', '-']
    return np.frombuffer(subprocess.run(a, input=b_or_p if isinstance(b_or_p, bytes) else None, capture_output=True).stdout, dtype=np.float32).astype(np.float64)


def meas(x):
    """วัดคลื่น: ได้ยินจริงกี่วินาที ดังแค่ไหน ลำโพงโทรศัพท์ได้ยินแค่ไหน แหลมสุดเท่าไร เงียบหน้าไฟล์เท่าไร เสียงแตกไหม"""
    import numpy as np
    db = lambda v: 20 * np.log10(max(float(v), 1e-9)); n = len(x)
    if n < 200: return None
    pk = np.abs(x).max(); w = 441; c = np.concatenate([[0], np.cumsum(x * x)]); s = np.arange(0, max(1, n - w), 220); e = np.sqrt((c[np.minimum(s + w, n)] - c[s]) / w) + 1e-9
    a = np.nonzero(e > e.max() * 10 ** (-30 / 20))[0]; act = (a[-1] - a[0] + 2) * 220 / 44100; lead = a[0] * 220 / 44.1
    r5 = lambda y: (lambda q, z: db(np.sqrt((q[np.minimum(z + 2205, len(y))] - q[z]) / 2205).max()))(np.concatenate([[0], np.cumsum(y * y)]), np.arange(0, max(1, len(y) - 2205), 220))
    N = 1 << int(np.ceil(np.log2(max(4096, n)))); F = np.fft.rfft(x, N); f = np.fft.rfftfreq(N, 1 / 44100); g = 1 / np.sqrt(1 + (300 / np.maximum(f, 1)) ** 8); ph = np.fft.irfft(F * g, N)[:n]; P = np.abs(F) ** 2; cc = np.cumsum(P) / (P.sum() + 1e-20)
    return dict(sec=round(min(act, n / 44100), 2), pk=round(db(pk), 1), r50=round(r5(x), 1), ph=round(r5(ph), 1), r99=int(f[np.searchsorted(cc, .99)]), lead=round(lead), clip=round(float((np.abs(x) >= .999).mean()) * 100, 2))


def judge(kind, m, top, al, deaf, want):
    """คืนรายการเหตุที่ไม่ผ่าน ว่าง = ผ่าน"""
    if m is None: return ['ถอดเสียงไม่ได้หรือไฟล์ว่าง']
    sec, r, ph, hi, lead = RULE[kind]; o = []
    if deaf: o.append('เครื่องไม่ได้ยินอะไรเลย')
    if m['sec'] < sec: o.append('สั้นไป %.2f วินาที ต้องไม่ต่ำกว่า %.2f' % (m['sec'], sec))
    if m['r50'] < r: o.append('เบาไป %.1f dB ต้องไม่ต่ำกว่า %d' % (m['r50'], r))
    if m['ph'] < ph: o.append('ลำโพงโทรศัพท์แทบไม่ได้ยิน %.1f dB ต้องไม่ต่ำกว่า %d' % (m['ph'], ph))
    if m['r99'] < hi: o.append('อับ เสียงแหลมสุด %d เฮิรตซ์ ต้องไม่ต่ำกว่า %d' % (m['r99'], hi))
    if m['lead'] > lead: o.append('เงียบหน้าไฟล์ %d มิลลิวินาที เสียงจะมาช้า' % m['lead'])
    if m['clip'] > 1: o.append('เสียงแตก %.1f เปอร์เซ็นต์ของไฟล์' % m['clip'])
    if want:
        w = re.compile(want, re.I)
        if not any(w.search(l) for l in al): o.append('ไม่ได้ยินเป็นสิ่งที่ต้องเป็น ได้ยินเป็น ' + ' / '.join(top[:3]))
    k = WEAK.get(kind)
    if k and k.search(top[0]) and not (want and re.search(want, top[0], re.I)): o.append('เสียงกระทบที่ได้ยินเป็น ' + top[0] + ' คือเสียงกาก')
    return o


def sign(row): return hashlib.sha256(('ฟังด้วยเครื่องกลางรอบ297|' + '|'.join(row[:-1])).encode('utf8')).hexdigest()[:10]


def load_book():
    R = {}
    if os.path.exists(BOOK):
        for l in open(BOOK, encoding='utf8').read().split('\n')[1:]:
            c = l.split('\t')
            if len(c) == len(COLS): R[c[0]] = c
    return R


def save_book(R):
    os.makedirs(os.path.dirname(BOOK), exist_ok=True)
    with open(BOOK + '.tmp', 'w', encoding='utf8') as f: f.write('\t'.join(COLS) + '\n' + ''.join('\t'.join(R[k]) + '\n' for k in sorted(R)))
    os.replace(BOOK + '.tmp', BOOK)


def game():
    """เสียงทุกไฟล์ในเกมจริง (ชุดหลัก sfxm*.bin และไฟล์ sfx*.bin อื่น) คืน {ชื่อ: ไบต์}"""
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read(); G = {}

    def js(i):
        t = '<script type="application/json" id="%s">' % i; a = s.find(t)
        return json.loads(s[a + len(t):s.index('</script>', a)]) if a >= 0 else None
    K = [open(os.path.join(ROOT, p[0]), 'rb').read() for p in (js('sfxm') or {}).get('packs', [])]  # รอบ 406: เนื้อเสียงอยู่ใน sfxm*.bin รายการมีแต่ตำแหน่ง ยังฝังอยู่ (เพิ่งใส่ ยังไม่รัน build.js) อ่านจาก b
    for n, v in js('sfxpack').items(): G[n] = base64.b64decode(v['b']) if 'b' in v else K[v['p']][v['o']:v['o'] + v['n']]
    for i in ('sfxext', 'sfx189'):
        M = js(i)
        if not M: continue
        B = [open(os.path.join(ROOT, p[0] if isinstance(p, list) else p['f'] if isinstance(p, dict) else p), 'rb').read() for p in M['packs']]
        for e in M.get('e', []): G.setdefault(e[0], B[e[1]][e[2]:e[2] + e[3]])
        for b in (M.get('beds') or {}).values(): G.setdefault(b[0], B[b[1]][b[2]:b[2] + b[3]])
    return G


def clean(t): return re.sub(r'[\t\r\n]+', ' ', str(t or '')).strip()


def row(name, md, res, kind, as_, m, top, want, rnd):
    r = [name, md, res, kind, clean(as_), '%.2f' % m['sec'], '%.1f' % m['r50'], '%.1f' % m['ph'], str(m['r99']), ' / '.join(top), clean(want), str(rnd)]; r.append(''); r[-1] = sign(r); return r


def book(rnd, plan, first, limit):
    R = load_book(); G = game(); gone = [k for k in R if k not in G]; todo = [n for n in G if n not in R or R[n][1] != hashlib.md5(G[n]).hexdigest() or R[n][-1] != sign(R[n])]
    for k in gone: del R[k]
    say('เสียงในเกม', len(G), 'ในทะเบียน', len(R), 'ต้องฟัง', len(todo), 'เอาออกเพราะไม่มีในเกมแล้ว', len(gone))
    if first: return old(rnd, R, G, [n for n in todo if n not in plan], limit)  # เสียงที่มีแผนแล้วต้องฟังแบบเต็ม ไม่นับเป็นเสียงเดิม
    if not todo: save_book(R); return 0
    miss = [n for n in todo if n not in plan]
    if miss: die('เสียงเหล่านี้ยังไม่มีในแผน ต้องบอกว่าเป็นเสียงอะไรก่อนฟัง: ' + ' '.join(miss[:20]))
    for n in todo:
        if plan[n].get('kind') not in RULE or not plan[n].get('as') or not (plan[n].get('want') or plan[n].get('owner')): die('แผนของ ' + n + ' ต้องมี kind as และ want (หรือ owner)')
    E = Ear(); bad = []; t0 = time.time(); todo = sorted(todo, key=lambda n: len(G[n]))[:limit or None]
    for i in range(0, len(todo), 8):
        b = todo[i:i + 8]; X = [dec(G[n]) for n in b]; ok = [k for k, x in enumerate(X) if len(x) >= 200]; H = dict(zip(ok, E.hear([X[k] for k in ok]))) if ok else {}
        for k, n in enumerate(b):
            md = hashlib.md5(G[n]).hexdigest(); m = meas(X[k]) if k in H else None; top, al, deaf = H.get(k, ([], [], True)); q = plan[n]; kind = q['kind']
            why = judge(kind, m, top, al, deaf, q.get('want'))
            if why and q.get('owner'): say('ผู้บงการเลือก', n, '/'.join(top[:3]), '|', ' , '.join(why)); R[n] = row(n, md, 'ผู้บงการเลือก', kind, q['as'] + ' คำสั่ง: ' + q['owner'], m, top, q.get('want'), rnd); continue
            if why: bad.append(n); say('ไม่ผ่าน', n, '|', ' , '.join(why)); continue
            R[n] = row(n, md, 'ผ่าน', kind, q['as'], m, top, q.get('want'), rnd); say('ผ่าน', n, '| ได้ยินเป็น', ' / '.join(top[:4]), '| %.2f วินาที ดัง %.1f โทรศัพท์ %.1f แหลม %d' % (m['sec'], m['r50'], m['ph'], m['r99']))
        if i % 160 == 0: save_book(R); say(i, 'จาก', len(todo), round(time.time() - t0), 'วินาที')
    save_book(R); say('จดแล้ว', len(todo) - len(bad), 'ไม่ผ่าน', len(bad), ' '.join(bad)); return 1 if bad else 0


def old(rnd, R, G, todo, limit):
    """เสียงที่อยู่ในเกมก่อนมีกฎ: จดลายนิ้วมือและวัดความดังให้ครบก่อน (ราว 3 นาที) แล้วไล่ฟังทีละไฟล์ หยุดกลางทางได้ สั่งซ้ำแล้วฟังต่อจากเดิม"""
    import concurrent.futures as cf
    none = dict(sec=0, r50=-99, ph=-99, r99=0); t0 = time.time()

    def one(n): x = dec(G[n]); return n, (meas(x) if len(x) >= 200 else None) or none
    with cf.ThreadPoolExecutor(max(2, os.cpu_count() or 2)) as ex:
        for n, m in ex.map(one, todo): R[n] = row(n, hashlib.md5(G[n]).hexdigest(), 'เดิม', guess(n), '', m, [], '', rnd)
    save_book(R); L = sorted((n for n in R if R[n][2] == 'เดิม' and not R[n][9]), key=lambda n: len(G[n])); say('จดลายนิ้วมือและวัดความดังแล้ว', len(todo), 'เสียง', round(time.time() - t0), 'วินาที เสียงเดิมที่ยังไม่ได้ฟัง', len(L)); L = L[:limit or None]
    if not L: return 0
    E = Ear(); t0 = time.time()
    for i in range(0, len(L), 8):
        b = L[i:i + 8]; X = [dec(G[n]) for n in b]; ok = [k for k, x in enumerate(X) if len(x) >= 200]; H = dict(zip(ok, E.hear([X[k] for k in ok]))) if ok else {}
        for k, n in enumerate(b): c = R[n]; c[9] = ' / '.join(H[k][0]) if k in H else 'ถอดเสียงไม่ได้'; c[-1] = sign(c)
        if i % 160 == 0: save_book(R); say(i, 'จาก', len(L), round(time.time() - t0), 'วินาที')
    save_book(R); say('ฟังเสียงเดิมครบแล้ว', len(L)); return 0


def guess(n):
    for k, r in (('step', r'^r_(st_|mst|wade|.*step)'), ('hit', r'^r_(hit_|thud|bossimp|bossclang)|^impact'), ('voice', r'_(call|atk|hurt|die)_\d+$|^r_(crow|bird|frog|owl|gull|dogbark|wolf|talk|hum_)'), ('swing', r'^r_(sw_|swish|whoosh|twirl)'), ('loop', r'^r_(lp_|q9b|mwlp)'), ('ui', r'^r_(tick|tap|chs|chi|notif)')):
        if re.search(r, n): return k
    return 'other'


def exam():
    """สอบหูกับเสียงสั้นที่รู้คำตอบ (ชุดข้อมูล FSD50K เลือกไฟล์ไม่เกิน 0.55 วินาที ป้ายละไม่เกิน 8 ไฟล์ ลำดับสุ่มตายตัว)"""
    import csv, random, collections, concurrent.futures as cf
    S = collections.defaultdict(list); D = os.path.join(HOME, 'exam'); os.makedirs(D, exist_ok=True)
    for r in csv.DictReader(open(os.path.join(ROOT, 'tools', 'soundlib', 'catalog_fsd50k.csv'), encoding='utf8')):
        m = re.match(r'\S*\s*ป้าย (\S+) ชื่อ (.*)$', r['ใช้ในเกมแล้ว_และหมายเหตุ'])
        if m and float(r['ยาว_วินาที'] or 0) <= .55: S[m.group(1).split('+')[0]].append(r['path'])
    W = 'Whoosh_and_swoosh_and_swish Coin_(dropping) Clapping Finger_snapping Thump_and_thud Tap Burping_and_eructation Cutlery_and_silverware Gunshot_and_gunfire Dishes_and_pots_and_pans Camera Shatter Walk_and_footsteps Drip Explosion Zipper_(clothing) Bark Crushing Tearing Squeak Scissors Hammer Cowbell Cough Tick Slam Splash_and_splatter Knock Meow Crack Chink_and_clink Gasp Typing Computer_keyboard Laughter Wood Glass'.split()
    FIX = {'Whoosh_and_swoosh_and_swish': 'Whoosh, swoosh, swish', 'Gunshot_and_gunfire': 'Gunshot, gunfire', 'Dishes_and_pots_and_pans': 'Dishes, pots, and pans', 'Walk_and_footsteps': 'Walk, footsteps', 'Burping_and_eructation': 'Burping, eructation', 'Cutlery_and_silverware': 'Cutlery, silverware', 'Chink_and_clink': 'Chink, clink', 'Thump_and_thud': 'Thump, thud', 'Splash_and_splatter': 'Splash, splatter'}
    random.seed(5); L = []
    for w in W: q = S.get(w, []); random.shuffle(q); L += [(FIX.get(w, w.replace('_', ' ')), p) for p in q[:8]]

    def g(x):
        p = os.path.join(D, x[1].split('/')[-1])
        if not os.path.exists(p) or os.path.getsize(p) < 1000: subprocess.run(['curl', '-sfL', '-m', '40', '-o', p, HF + 'datasets/Fhrozen/FSD50k/resolve/main/' + x[1]])
        return p if os.path.exists(p) and os.path.getsize(p) > 1000 else None
    with cf.ThreadPoolExecutor(8) as ex: P = list(ex.map(g, L))
    Q = [(l, dec(p)) for (l, _), p in zip(L, P) if p]; Q = [(l, x) for l, x in Q if len(x) > 200]; E = Ear(); ok = df = 0
    for i in range(0, len(Q), 8):
        for (l, _), (top, al, deaf) in zip(Q[i:i + 8], E.hear([x for _, x in Q[i:i + 8]])): ok += l in top; df += deaf
    pc = 100 * ok / max(1, len(Q)); say('สอบหู: เสียงสั้นที่รู้คำตอบ %d ไฟล์ ถูกในห้าอันดับแรก %d ไฟล์ (%.0f จาก 100) ไม่ได้ยินเลย %d ไฟล์' % (len(Q), ok, pc, df)); say('ผ่าน หูใช้ได้' if len(Q) >= 200 and pc >= 70 else 'ไม่ผ่าน หูใช้ไม่ได้ ห้ามใช้ผลฟัง'); return 0 if len(Q) >= 200 and pc >= 70 else 1


def main():
    A = sys.argv[1:]; cmd = A[0] if A else ''; opt = {}; fs = []; i = 1
    while i < len(A):
        if A[i] in ('--first',): opt[A[i][2:]] = True; i += 1
        elif A[i].startswith('--') and i + 1 < len(A): opt[A[i][2:]] = A[i + 1]; i += 2
        else: fs.append(A[i]); i += 1
    if cmd == 'setup': return setup()
    if cmd == 'exam': return exam()
    if cmd == 'hear':
        L = []
        for f in fs: L += sorted(os.path.join(d, x) for d, _, y in os.walk(f) for x in y if x.lower().rsplit('.', 1)[-1] in ('wav', 'mp3', 'ogg', 'flac', 'm4a')) if os.path.isdir(f) else [f]
        kind = opt.get('kind') or 'other'
        if kind not in RULE: die('ชนิดไม่รู้จัก ใช้ได้ ' + ' '.join(RULE))
        E = Ear(); n = 0
        for i in range(0, len(L), 8):
            b = L[i:i + 8]; X = [dec(p) for p in b]; ok = [k for k, x in enumerate(X) if len(x) >= 200]; H = dict(zip(ok, E.hear([X[k] for k in ok]))) if ok else {}
            for k, p in enumerate(b):
                if k not in H: say('ไม่ผ่าน', os.path.basename(p), '| ถอดเสียงไม่ได้'); n += 1; continue
                m = meas(X[k]); top, al, deaf = H[k]; why = judge(kind, m, top, al, deaf, opt.get('want')); n += bool(why)
                say('ไม่ผ่าน' if why else 'ผ่าน', os.path.basename(p), '| ได้ยินเป็น', ' / '.join(top), '| %.2f วินาที ดัง %.1f โทรศัพท์ %.1f แหลม %d เงียบหน้า %d' % (m['sec'], m['r50'], m['ph'], m['r99'], m['lead']), ('| ' + ' , '.join(why)) if why else '')
        say('ฟัง', len(L), 'ไฟล์ ไม่ผ่าน', n); return 0
    if cmd == 'book':
        rnd = opt.get('round') or ''
        if not re.fullmatch(r'\d{3}', rnd): die('บอกเลขรอบด้วย --round เลขสามหลัก')
        plan = {}
        for p in [x for x in (opt.get('plan') or '').split(',') if x]:
            q = json.load(open(p, encoding='utf8')); plan.update({x['n']: {'kind': x['kind'], 'as': x['th'], 'want': x['want'], **({'owner': x['owner']} if x.get('owner') else {})} for x in q} if isinstance(q, list) else q)  # รายการตัดเสียงของรอบ (แบบ build297/list297.json) ใช้เป็นแผนได้เลย
        return book(rnd, plan, bool(opt.get('first')), int(opt.get('limit') or 0))
    say(__doc__ or '', '\nวิธีใช้อยู่ที่หัวไฟล์ คำสั่ง setup hear book exam'); return 2


if __name__ == '__main__': sys.exit(main() or 0)
