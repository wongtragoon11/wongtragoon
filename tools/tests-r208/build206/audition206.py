# รอบ 206: ไฟล์ตัวอย่างเสียงโลกปัจจุบันให้ผู้บงการฟัง (ไม่ได้อยู่ในตัวเกม) สเตอริโอ
# ทุกช่วงเริ่มด้วยเสียงกริ๊งหนึ่งครั้ง (ตัวคั่น ไม่ใช่เสียงในเกม) แล้วตามด้วยเสียงใหม่ ความดังในช่วงเดียวกันตามตารางในเกม (FSURF SCNX wb192 xing beacon)
# ช่วงสุดท้ายเป็นฉากรวมแบบที่ได้ยินในเกม ใช้ความดังของช่องเสียงในเกม (BUSB) ลูปประจำเขต เสียงเท้า รถ ประตูบ้าน และประตูมิติ
# ใช้: python3 audition206.py โฟลเดอร์ไฟล์เสียง(out) ไฟล์ลูป(sfx206a.bin) ไฟล์ผล.mp3
import sys, os, subprocess, json, numpy as np
SR = 44100
OUT, BED, DST = sys.argv[1], sys.argv[2], sys.argv[3]
def dec(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()
F = {}
for n in sorted(os.listdir(OUT)):
    if n.endswith('.mp3'): F[n[:-4]] = dec(os.path.join(OUT, n))
F['r_q9bmw1_1'] = dec(BED)
def pan2(x, p, g):
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a) * g, x * np.sin(a) * g], 1)
class TL:
    def __init__(s): s.buf = np.zeros((SR * 400, 2), np.float32); s.end = 0
    def put(s, x, t, p=0.0, g=1.0):
        i = int(t * SR); y = pan2(x, p, g); s.buf[i:i + len(y)] += y; s.end = max(s.end, i + len(y))
def chime(n=1):
    t = np.arange(int(SR * .16)) / SR; c = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 28) * .22
    if n == 1: return c
    return np.concatenate([c, np.zeros(int(SR * .08)), c])
segs = []
T = TL(); t = 0.5
def seg(name):
    global t
    segs.append((t, name)); T.put(chime(), t, 0, 1); t += .55
def norm_seg(t0, t1, target=-3.0):
    a, b = int(t0 * SR), int(t1 * SR); pk = np.abs(T.buf[a:b]).max()
    if pk > 0: T.buf[a:b] *= 10 ** (target / 20) / pk
def steps(set_, g, n, dt=.42, p=0.0):
    global t
    L = [k for k in sorted(F) if k.startswith('r_' + set_ + '_')]
    for i in range(n): T.put(F[L[i % len(L)]], t, p + (.08 if i % 2 else -.08), g * .92); t += dt
# 1 ถึง 3 เสียงเท้า (ความดังของพื้น FSURF: คอนกรีต .58 หญ้า .6 กรวด .56)
for name, st, g in [('เสียงเท้าบนถนน ทางเท้า ทางม้าลาย และลาน (คอนกรีต)', 'mwconc', .58), ('เสียงเท้าบนสนามหญ้าในสวนสาธารณะ', 'mwgrass', .6), ('เสียงเท้าบนลานกรวดในที่ดินว่าง', 'mwgravel', .56)]:
    seg(name); a = t; steps(st, g, 16); norm_seg(a, t + .6, -4.5); t += 1.4
# 4 เดินจากลานคอนกรีตลงสนามหญ้า แล้วขึ้นลานกรวด (ได้ยินพื้นเปลี่ยนใต้เท้า)
seg('เดินข้ามพื้น คอนกรีต สนามหญ้า กรวด'); a = t; steps('mwconc', .58, 6); steps('mwgrass', .6, 6); steps('mwgravel', .56, 6); norm_seg(a, t + .6, -4.5); t += 1.4
# 5 ชนกำแพง รั้ว อาคาร ต้นไม้ เกาะกลางถนน (wb192.p.mw1: ชั้นทึบ .85 กับชั้นรั้วเหล็กสั่น .4 ดังพร้อมกัน)
seg('เดินชนกำแพง รั้ว อาคาร หรือเกาะกลางถนน (3 ครั้ง)'); a = t
for i in range(3): T.put(F['r_mwwall_1'], t, 0, .85); T.put(F['r_mwfence_1'], t, 0, .4); t += 1.3
norm_seg(a, t + .4, -3); t += 1.0
# 6 ข้ามประตูมิติ (ก้าวเข้าประตู .8 แล้วร่างปรากฏ .75 หลัง 0.9 วินาที)
seg('ก้าวผ่านประตูมิติ แล้วร่างปรากฏอีกฝั่ง (2 ครั้ง)'); a = t
for i in range(2): T.put(F['r_mwgate_1'], t, 0, .8); T.put(F['r_mwgate_2'], t + .9, 0, .75); t += 3.2
norm_seg(a, t, -3); t += .8
# 7 เสียงประตูมิติดังเป็นระยะ (ได้ยินในระยะ 45 ก้าว ไกลเบา ใกล้ดัง ซ้ายขวาตามตำแหน่ง)
seg('เสียงประตูมิติดังเป็นระยะ ไกลทางซ้าย ใกล้ตรงหน้า และกลางทางขวา'); a = t
for p, g in [(-.75, .3), (0, .95), (.55, .6)]: T.put(F['r_mwgate_2'], t, p, .45 * g); t += 2.6
norm_seg(a, t, -6); t += .8
# 8 ถึง 13 เสียงชีวิตในย่าน (SCNX: รถ .3 มอเตอร์ไซค์ .26 ประตูรถ .3 ล็อกรถ .26 มุ้งลวด .25)
for name, k, g, n, pans, dt in [('รถยนต์แล่นผ่านบนถนนเลียบเมือง (3 คัน)', 'mwcar', .3, 3, [-.6, 0, .6], 0),
                               ('มอเตอร์ไซค์เร่งเครื่องออกตัว', 'mwmoto', .26, 1, [.3], 0),
                               ('เพื่อนบ้านปิดประตูรถ (3 แบบ)', 'mwcdoor', .3, 3, [-.4, .2, .6], 1.6),
                               ('เพื่อนบ้านกดล็อกรถ (2 แบบ)', 'mwlock', .26, 2, [-.3, .4], 1.6),
                               ('เพื่อนบ้านเปิดประตูมุ้งลวด (2 แบบ)', 'mwscro', .25, 2, [-.5, .3], 1.8),
                               ('เพื่อนบ้านปิดประตูมุ้งลวด (2 แบบ)', 'mwscrc', .25, 2, [.5, -.3], 1.8)]:
    seg(name); a = t
    for i in range(n):
        x = F['r_%s_%d' % (k, i + 1)]; T.put(x, t, pans[i], g); t += (len(x) / SR + .5) if not dt else max(dt, len(x) / SR + .4)
    norm_seg(a, t, -4); t += .9
# 14 ลูปประจำหมู่บ้านรื่นรมย์ (วนที่ 0.1 ถึง 24.1 วินาที เล่นสองรอบครึ่ง ฟังรอยต่อตรงวินาทีที่ 24 และ 48 ของช่วงนี้)
seg('ลูปบรรยากาศประจำหมู่บ้านรื่นรมย์ (วนต่อกัน 2 รอบครึ่ง รอยต่ออยู่ที่วินาทีที่ 24 และ 48 ของช่วงนี้)'); a = t
B = F['r_q9bmw1_1']; L0, L1 = int(.1 * SR), int(24.1 * SR); loop = np.concatenate([B[:L1], B[L0:L1], B[L0:L0 + int(12 * SR)]])
f = np.ones(len(loop)); fo = int(1.5 * SR); f[-fo:] = np.linspace(1, 0, fo); T.put(loop * f, t, 0, 1); t += len(loop) / SR
norm_seg(a, t, -6); t += 1.0
# 15 ลูปสำรอง (เล่นระหว่างรอชุดเสียง sfx206a.bin โหลด) วนที่ 0.1 ถึง 10.1
seg('ลูปสำรองบรรยากาศชานเมือง (เล่นระหว่างรอลูปประจำเขตโหลด วนต่อกัน 2 รอบ)'); a = t
M = F['r_mwamb_1']; l0, l1 = int(.1 * SR), int(10.1 * SR); loop = np.concatenate([M[:l1], M[l0:l1]]); f = np.ones(len(loop)); f[-fo:] = np.linspace(1, 0, fo)
T.put(loop * f, t, 0, 1); t += len(loop) / SR; norm_seg(a, t, -6); t += 1.0
# 16 ฉากรวมแบบในเกม 32 วินาที (ความดังของช่องเสียงในเกม: บรรยากาศ .95 เสียงเท้า .85 เสียงรอบตัว 1.15)
seg('ฉากรวม: เดินจากลานประตูมิติ ข้ามทางม้าลาย มีรถผ่าน เพื่อนบ้านปิดประตู แล้วเดินลงสนามหญ้า'); a = t; D = 32.0
bed = np.concatenate([B[:L1], B[L0:L1]])[:int(D * SR)]; f = np.ones(len(bed)); f[:int(SR)] = np.linspace(0, 1, int(SR)); f[-fo:] = np.linspace(1, 0, fo)
T.put(bed * f, t, 0, .0944 * .95)
tt = t + 1.0
Lc = [k for k in sorted(F) if k.startswith('r_mwconc_')]; Lg = [k for k in sorted(F) if k.startswith('r_mwgrass_')]
for i in range(40): T.put(F[Lc[i % 8]], tt + i * .4, (.06 if i % 2 else -.06), .58 * .92 * .85)
for i in range(16): T.put(F[Lg[i % 8]], tt + 16.5 + i * .42, (.06 if i % 2 else -.06), .6 * .92 * .85)
T.put(F['r_mwgate_2'], t + 2.0, 0, .45 * .9 * .95)
for when, k, p, g in [(4.0, 'r_mwcar_1', -.5, .3), (9.5, 'r_mwcar_2', .5, .3), (12.0, 'r_mwcdoor_2', .6, .3 * .6), (13.2, 'r_mwlock_1', .6, .26 * .6), (19.0, 'r_mwmoto_1', -.4, .26 * .7), (24.5, 'r_mwscro_1', .4, .25 * .5), (26.8, 'r_mwscrc_2', .4, .25 * .5), (28.0, 'r_mwcar_3', -.2, .3 * .5)]:
    T.put(F[k], t + when, p, g * 1.15)
t += D; norm_seg(a, t, -3); t += 1.0
y = T.buf[:int(t * SR)]
pk = np.abs(y).max(); y = y / pk * 10 ** (-1 / 20) if pk > 1 else y
raw = DST + '.f32'; y.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw, '-c:a', 'libmp3lame', '-b:a', '192k', DST], check=True)
os.remove(raw)
print(json.dumps({'sec': round(t, 1), 'segs': [['%d:%02d' % (int(a // 60), int(a % 60)), n] for a, n in segs]}, ensure_ascii=False, indent=0))
