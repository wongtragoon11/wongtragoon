#!/usr/bin/env python3
# รอบ 297: ตัดเสียงการต่อสู้คุณภาพดี 283 ไฟล์ 62 ชุด (อสูรตีตามชนิดการตี แรงกระแทก คมศาสตรา โล่ ร่างล้ม เสียงร้องจู่โจม ร้องเจ็บ และร้องตอนตาย) จากไฟล์ต้นฉบับของผู้บันทึก
# รายการอยู่ใน list297.json ข้างไฟล์นี้: ชื่อในเกม ไฟล์ต้นทาง ช่วงวินาที ความดังเป้า ที่มาและใบอนุญาต ทุกไฟล์ฟังด้วยเครื่องฟังแล้วก่อนเลือก (กฎเหล็กข้อ 35)
# หนึ่งไฟล์ = การอัดจริงหนึ่งครั้ง ตัดหัวท้ายและปรับความดังเท่านั้น ไม่ประกอบเสียง ไม่ดัดระดับเสียง ไม่สังเคราะห์
# ใช้: python3 -I build_audio297.py โฟลเดอร์ต้นทาง โฟลเดอร์คลัง   -> เขียน snd/ และ snd/meta.json ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 96 kbps เสียงร้องของอสูร 80 kbps)
#   โฟลเดอร์ต้นทางมี fsd/เลขเสียง.wav  filmcow/  oga/  cc0/  ส่วนไฟล์ที่ผู้บงการวางไว้อ่านจากโฟลเดอร์ sounds ของคลัง และ game/ชื่อเสียง คือไฟล์เดิมในเกมที่เสียงดีอยู่แล้วแต่เบา (ปรับความดังอย่างเดียว)
# ฟังก์ชัน run dec enc คัดลอกจาก build290/build_audio290.py
import sys, os, json, subprocess, hashlib, importlib.util
import numpy as np
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC, REPO = sys.argv[1], sys.argv[2]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p):
    if isinstance(p, bytes): return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], p), np.float32).astype(np.float64)
    return np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(np.float64)
def enc(y, p, kb='96k'): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', kb, '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def env(x, w=.02, h=.005):
    W, H = int(w * SR), int(h * SR); c = np.concatenate([[0.0], np.cumsum(x ** 2)]); s = np.arange(0, max(1, len(x) - W + 1), H); return np.sqrt(np.maximum(c[np.minimum(s + W, len(x))] - c[s], 0) / W), s
def r50(x):
    x = np.concatenate([x, np.zeros(max(0, int(.05 * SR) - len(x)))]); return 20 * np.log10(env(x, .05)[0].max() + 1e-12)
def hp300(x):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); f[q < 300] = 0; return np.fft.irfft(f, len(x))
def r99(x):
    p = np.abs(np.fft.rfft(x)) ** 2; c = np.cumsum(p); return float(np.fft.rfftfreq(len(x), 1 / SR)[np.searchsorted(c, .99 * c[-1])])
L = json.load(open(os.path.join(D, 'list297.json'), encoding='utf8')); META = {}; CRED = {}; bad = []; cache = {}
sp = importlib.util.spec_from_file_location('soundear', os.path.join(REPO, 'tools', 'soundear.py')); EAR = importlib.util.module_from_spec(sp); sp.loader.exec_module(EAR); GAME = EAR.game() if any(x['src'].startswith('game/') for x in L) else {}
for it in L:
    p = os.path.join(REPO, it['src']) if it['src'].startswith('sounds/') else os.path.join(SRC, it['src'])
    if p not in cache: cache = {p: dec(GAME[it['src'][5:]] if it['src'].startswith('game/') else p)}
    x = cache[p]; y = x[int(it['a'] * SR):int(it['b'] * SR)].copy(); e, s = env(y); k = int(np.argmax(e)); pk = s[k] + int(.01 * SR)
    on = np.nonzero(e > e[k] * 10 ** (-40 / 20))[0]; st = max(0, s[on[0]] - int(.004 * SR)); cut = max(0, pk - int(it['lead'] * SR)); fi = .003
    if cut > st: st = cut; fi = .008
    tail = np.nonzero(e > e[k] * 10 ** (-46 / 20))[0]; en = min(len(y), s[tail[-1]] + int(.06 * SR), st + int(it['max'] * SR)); y = y[st:en]
    n1, n2 = max(1, int(fi * SR)), max(1, min(int(it['fade'] * SR), len(y) // 2)); y[:n1] *= np.linspace(0, 1, n1); y[-n2:] *= np.cos(np.linspace(0, np.pi / 2, n2)) ** 2
    # เสียงร้องของอสูรผ่านช่องเสียงอสูรที่ตัดต่ำกว่า 300 เฮิรตซ์ จึงปรับความดังจากย่านที่ได้ยินจริง
    beast = it['kind'] in ('voice', 'squeak') and it['set'] not in ('hum_hurt', 'fhurt'); lv = r50(hp300(y)) if beast else r50(y)
    g = min(10 ** ((it['r50'] - lv) / 20), .87 / np.abs(y).max()); out = os.path.join(OUT, it['n'] + '.mp3')
    for _ in range(8):
        enc(y * g, out, '80k' if beast else '96k'); z = dec(out); m = float(np.abs(z).max())
        if m <= .93: break
        g *= .9 / m
    b = open(out, 'rb').read(); m = {'d': round(len(z) / SR, 3), 'l': None, 'bytes': len(b), 'md5': hashlib.md5(b).hexdigest(), 'set': it['set'], 'sec': round(len(y) / SR, 3), 'peak': round(float(np.abs(z).max()), 3), 'r50': round(r50(z), 1), 'ph': round(r50(hp300(z)), 1), 'r99': round(r99(z)), 'lead': round((pk - int(it['a'] * 0) - st) / SR, 3)}
    META[it['n']] = m; CRED[it['n']] = '%s เสียงบันทึกจริง ใช้เป็นเสียง%s ตัดช่วงวินาที %.2f ถึง %.2f ปรับความดัง ไม่ดัดระดับเสียง ฟังก่อนใส่แล้ว รอบ 297' % (it['by'], it['th'], it['a'] + st / SR, it['a'] + en / SR)
    if (m['ph'] if beast else m['r50']) < it['r50'] - 5 or len(b) < 1200 or len(b) > 130000: bad.append((it['n'], m['r50'], it['r50'], len(b)))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('เขียน', len(META), 'ไฟล์ รวม', sum(m['bytes'] for m in META.values()), 'ไบต์'); print('ต้องดู', bad)
