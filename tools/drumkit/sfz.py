# อ่านไฟล์แผนที่เสียง sfz (รวม include กับ define) แล้วผสมไมค์ทุกตัวตามค่าตั้งต้นของชุดนั้น
import os, re, subprocess
import numpy as np, soundfile as sf
class Kit:
    def __init__(s, repo, preset, cc=None):
        s.repo = repo; s.root = os.path.dirname(os.path.join(repo, preset)); s.mac = {}; s.dp = ''; s.cc = {}; s.R = []; s.lv = {k: {} for k in ('global', 'master', 'group', 'region')}; s.h = None; s.fix = cc or {}; s.cv = {}; s.cu = {}
        s.load(os.path.basename(preset)); s.end()
    def sub(s, t):
        if '$' not in t: return t
        for k in sorted(s.mac, key=len, reverse=True):
            if k in t: t = t.replace(k, s.mac[k])
        return t
    def end(s):
        if s.h == 'curve' and s.cu:
            i = s.cu.get('curve_index'); P = {0: 0., 127: 1.}; P.update({int(k[1:]): float(v) for k, v in s.cu.items() if re.fullmatch(r'v\d{3}', k)})
            if i: s.cv[i] = sorted(P.items())
            s.cu = {}
        if s.h == 'region':
            d = {}
            for k in ('global', 'master', 'group', 'region'): d.update(s.lv[k])
            d['_dp'] = s.dp; s.R.append(d)
    def load(s, f):
        for ln in open(os.path.join(s.root, f.replace('\\', '/')), encoding='utf-8', errors='replace'):
            ln = re.sub(r'//.*', '', ln).strip()
            if not ln: continue
            if '#define' in ln:
                for m in re.finditer(r'#define\s+(\$\w+)\s+(\S+)', ln): s.mac[m.group(1)] = s.sub(m.group(2))
                ln = re.sub(r'#define\s+\$\w+\s+\S+', '', ln).strip()
                if not ln: continue
            m = re.match(r'#include\s+"([^"]+)"', ln)
            if m: s.load(s.sub(m.group(1))); continue
            s.line(s.sub(ln))
    def line(s, t):
        for part in re.split(r'(<\w+>)', t):
            m = re.match(r'<(\w+)>', part)
            if m:
                s.end(); s.h = m.group(1)
                if s.h in s.lv:
                    o = ('global', 'master', 'group', 'region')
                    for k in o[o.index(s.h):]: s.lv[k] = {}
                continue
            for k, v in re.findall(r'([\w#]+)=(.*?)(?=\s+[\w#]+=|$)', part.strip()):
                v = v.strip()
                if s.h == 'control':
                    if k == 'default_path': s.dp = v
                m = re.match(r'set_(hd)?cc(\d+)$', k)
                if m: s.cc[int(m.group(2))] = float(v) if m.group(1) else float(v) / 127; continue
                if s.h == 'curve': s.cu[k] = v
                if s.h in s.lv: s.lv[s.h][k] = v
    def key(s, d):
        n = lambda v: int(v) if re.fullmatch(r'-?\d+', v) else {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}[v[0].lower()] + (v[1] == '#') + 12 * (int(re.search(r'-?\d+$', v).group()) + 1)
        try:
            if 'key' in d: return n(d['key']), n(d['key'])
            return n(d.get('lokey', '0')), n(d.get('hikey', '127'))
        except Exception: return -1, -2
    def C(s, n): return s.fix.get(n, s.cc.get(n, 0.))
    def find(s, key, vel, rr=1):
        o = []
        for d in s.R:
            a, b = s.key(d)
            if not a <= key <= b or not int(d.get('lovel', 0)) <= vel <= int(d.get('hivel', 127)): continue
            L = int(d.get('seq_length', 1)); p = int(d.get('seq_position', 1))
            if L > 1 and (rr - 1) % L + 1 != p: continue
            r = (rr - .5) / 10 % 1
            if not float(d.get('lorand', 0)) <= r < float(d.get('hirand', 1.0001)): continue
            if d.get('trigger', 'attack') not in ('attack', 'first'): continue
            bad = 0
            for k, v in d.items():
                m = re.match(r'(lo|hi)(hd)?cc(\d+)$', k)
                if m:
                    c = s.C(int(m.group(3))); x = float(v) if m.group(2) else float(v) / 127
                    if (m.group(1) == 'lo' and c < x - 1e-6) or (m.group(1) == 'hi' and c > x + 1e-6): bad = 1
            if not bad and d.get('sample', '*').strip() not in ('*silence', '*sine'): o.append(d)
        return o
    def path(s, d): return os.path.normpath(os.path.join(s.root, (d['_dp'] + d['sample']).replace('\\', '/')))
    def gain(s, d):
        db = sum(float(d.get(k, 0)) for k in ('volume', 'group_volume', 'master_volume', 'global_volume')); amp = float(d.get('amplitude', 100)) / 100; pan = float(d.get('pan', 0))
        for k, v in d.items():
            m = re.match(r'(volume|gain|amplitude|pan)_?(?:on)?cc(\d+)$', k)
            if not m: continue
            c = s.C(int(m.group(2))); cv = d.get('%s_curvecc%s' % (m.group(1), m.group(2)))
            if cv in s.cv: X = s.cv[cv]; c = float(np.interp(c * 127, [a for a, _ in X], [b for _, b in X]))
            elif cv == '1': c = 2 * c - 1
            elif cv == '4': c = c * c
            if m.group(1) in ('volume', 'gain'): db += float(v) * c
            elif m.group(1) == 'amplitude': amp *= float(v) / 100 * c
            else: pan += float(v) * c
        return 10 ** (db / 20) * amp, max(-100, min(100, pan))
def fetch(repo, files):
    rel = sorted({os.path.relpath(f, repo) for f in files if not os.path.exists(f)})
    if rel: subprocess.run(['git', '-C', repo, 'checkout', '-q', 'HEAD', '--pathspec-from-file=-', '--pathspec-file-nul'], input='\0'.join(rel).encode(), check=True, stderr=subprocess.DEVNULL)
def mix(kit, regs, sr=44100):
    out = np.zeros((0, 2))
    for d in regs:
        y, q = sf.read(kit.path(d), dtype='float64', always_2d=True); y = y[int(float(d.get('offset', 0))):]
        g, pan = kit.gain(d)
        if g <= 0: continue
        if q != sr: import librosa; y = librosa.resample(y.T, orig_sr=q, target_sr=sr).T
        t = float(d.get('tune', 0)) + 100 * float(d.get('transpose', 0))
        if t: import librosa; y = librosa.resample(y.T, orig_sr=sr * 2 ** (t / 1200), target_sr=sr).T
        a = (pan + 100) / 200; l, r = np.cos(a * np.pi / 2) * 2 ** .5, np.sin(a * np.pi / 2) * 2 ** .5
        z = np.repeat(y, 2, 1) * [l, r] if y.shape[1] == 1 else y[:, :2] * [min(1, l), min(1, r)]
        z = z * g; n = max(len(z), len(out)); o = np.zeros((n, 2)); o[:len(out)] += out; o[:len(z)] += z; out = o
    return out
