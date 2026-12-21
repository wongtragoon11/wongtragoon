#!/usr/bin/env python3
# รอบ 262 (ผู้บงการสั่ง 21 ธ.ค. 2569 19:49 "เสียงลุก เสียงนั่ง มันดังเบาเกินไป"): เพิ่มความดังของไฟล์เสียงลุกขึ้น r_mwzup_1 และเสียงขยับตัวตอนนั่ง r_mwzbm_1 ถึง 5
# รอบ 261 ตั้งความดังสองชุดนี้เท่าเสียงก้าว (-22.5 และ -28 dB) ซึ่งเบากว่าท่าทาง (-14 dB) มาก จึงต้องเพิ่มที่ตัวไฟล์ (ตัวเล่นเสียงของเกมมีเพดานความดัง 1.2 เพิ่มที่ตัวคูณอย่างเดียวไม่พอ และคนรอบตัวต้องได้ยินไฟล์เดียวกัน)
# อ่านไฟล์ mp3 ของรอบ 261 (tools/tests-r209/build261/snd) ถอดเป็นคลื่นเสียง คูณความดัง เข้ารหัสใหม่แบบเดียวกับรอบ 261 (64 kbps โมโน 44100) ยอดหลังถอดรหัสไม่เกิน 0.89 ไม่ตัดเนื้อเสียง ไม่ดัดระดับเสียง
# แล้วฝังแทนไฟล์เดิมในชุดเสียงหลัก sfxpack ของ index.html และแก้ที่มา (KNBY) ใน src/game/audio-engine.js แบบแทนข้อความเฉพาะจุด (คัดลอกวิธีจาก build261/inject261.py)
# ใช้: python3 -I tools/tests-r209/build262/gain262.py โฟลเดอร์คลัง   แล้วรัน node build.js   รันซ้ำได้ (ไฟล์ที่ฝังแล้วตรงกันจะตรวจอย่างเดียว)
import sys, os, re, json, base64, subprocess
import numpy as np
ROOT = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'tools', 'tests-r209', 'build261', 'snd'); OUT = os.path.join(D, 'snd'); SR = 44100
os.makedirs(OUT, exist_ok=True)
# ชื่อไฟล์ ความดังเป้าหมาย (dB ค่าสูงสุดของ RMS ช่วง 50 มิลลิวินาที วิธีเดียวกับรอบ 261) ข้อความความดังเดิมในที่มา
LIST = [('r_mwzup_1', -14.0, '(ความดัง -22.5 dB)')] + [('r_mwzbm_%d' % i, -20.0, '(ความดัง -28.0 dB)') for i in range(1, 6)]
db = lambda v: 20 * np.log10(max(v, 1e-12))
def loud(x, win=0.05):
    w = int(SR * win)
    if len(x) < w: return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2])); return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def decf(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def enc(y, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=np.clip(y, -1, 1).astype('<f8').tobytes(), check=True)
    return decf(path)
M261 = json.load(open(os.path.join(SRC, 'meta.json'), encoding='utf8'))
META = {}; CRED = {}
for name, tgt, old in LIST:
    if name not in M261['meta'] or name not in M261['cred']: raise SystemExit('หยุด: ไม่มีไฟล์รอบ 261 ' + name)
    x = decf(os.path.join(SRC, name + '.mp3')); l0 = db(loud(x)); g = tgt - l0
    if float(np.abs(x).max()) * 10 ** (g / 20) > 0.87: g = db(0.87 / float(np.abs(x).max()))
    p = os.path.join(OUT, name + '.mp3'); z = enc(x * 10 ** (g / 20), p)
    for _ in range(6):
        if float(np.abs(z).max()) <= 0.89: break
        g += db(0.87 / float(np.abs(z).max())); z = enc(x * 10 ** (g / 20), p)
    b = open(p, 'rb').read(); pk = float(np.abs(z).max()); l1 = db(loud(z)); d = round(len(z) / SR, 3)
    if pk > 0.9 or not (1000 < len(b) < 130000) or g < 3: raise SystemExit('หยุด: ไฟล์ออกผิด %s ยอด %.2f ไบต์ %d เพิ่ม %.1f dB' % (name, pk, len(b), g))
    c0 = M261['cred'][name]
    if c0.count(old) != 1: raise SystemExit('หยุด: ที่มาเดิมไม่มีข้อความความดัง ' + name)
    CRED[name] = c0.replace(old, '(ความดัง %.1f dB รอบ 262 เพิ่ม %+.1f dB จากไฟล์รอบ 261 ซึ่งตั้งไว้ %s ผู้บงการสั่งว่าเสียงลุกและนั่งเบาเกินไป)' % (l1, g, old[1:-1]))
    META[name] = {'d': d, 'l': None, 'bytes': len(b), 'info': {'from': 'build261/snd/' + name + '.mp3', 'gain_db': round(g, 1), 'peak': round(pk, 3), 'loud0': round(l0, 1), 'loud': round(l1, 1)}}
    print(name, 'เดิม %.1f dB ใหม่ %.1f dB เพิ่ม %+.1f dB ยอด %.3f' % (l0, l1, g, pk))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
# 1 ที่มาใน audio-engine.js
pa = os.path.join(ROOT, 'src', 'game', 'audio-engine.js'); a = open(pa, encoding='utf8').read(); chg = 0
for k in META:
    key = json.dumps(k) + ':'
    if a.count(key) != 1: raise SystemExit('หยุด: หาที่มาเดิมไม่เจอหรือซ้ำ ' + k)
    i = a.index(key) + len(key); m = re.match(r'"(?:[^"\\]|\\.)*"', a[i:])
    if not m: raise SystemExit('หยุด: อ่านที่มาเดิมไม่ได้ ' + k)
    val = json.dumps(CRED[k], ensure_ascii=False)
    if m.group(0) != val: a = a[:i] + val + a[i + len(m.group(0)):]; chg += 1
if chg: open(pa, 'w', encoding='utf8').write(a)
print('audio-engine.js: แก้ที่มา', chg)
# 2 ชุดเสียงหลักใน index.html (ชื่อเดิม จำนวนเสียงเท่าเดิม KN_TOTAL ไม่เปลี่ยน)
pi = os.path.join(ROOT, 'index.html'); s = open(pi, encoding='utf8').read()
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag); j = s.index('</script>', i); P = json.loads(s[i:j])
if json.dumps(P) != s[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
n0 = len(P); rep = 0
for k in META:
    if k not in P: raise SystemExit('หยุด: ชุดเสียงหลักไม่มี ' + k)
    mp3 = open(os.path.join(OUT, k + '.mp3'), 'rb').read()
    if len(mp3) != META[k]['bytes'] or (mp3[:3] != b'ID3' and mp3[0] != 0xFF): raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป ' + k)
    e = {'b': base64.b64encode(mp3).decode('ascii'), 'd': '%.3f' % META[k]['d']}
    if any(isinstance(v, dict) and v.get('b') == e['b'] for n, v in P.items() if n != k): raise SystemExit('หยุด: ไฟล์ซ้ำกับเสียงอื่น ' + k)
    if P[k] != e: P[k] = e; rep += 1
if rep:
    s = s[:i] + json.dumps(P) + s[j:]; open(pi, 'w', encoding='utf8').write(s)
if len(P) != n0: raise SystemExit('หยุด: จำนวนเสียงเปลี่ยน')
print('index.html: แทน', rep, 'ชุดเสียงหลัก', len(P)); print('ตรวจผ่าน')
