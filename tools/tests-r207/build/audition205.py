#!/usr/bin/env python3
# รอบ 205: ไฟล์ตัวอย่างให้ผู้บงการฟัง เสียงร้านเดิม (รอบ 204) เทียบกับเสียงใหม่ (รอบ 205) ไม่ได้อยู่ในตัวเกม
# ใช้ไฟล์เดียวกับที่เกมเล่นจริง (ดึงด้วย extract205.js) ความดัง เวลาเริ่ม และตำแหน่งซ้ายขวาตามตารางเสียงของแต่ละรุ่น
# แต่ละช่วง: กริ๊งหนึ่งครั้งแล้วเสียงเดิม เว้น กริ๊งสองครั้งแล้วเสียงใหม่ (ช่วงที่เดิมไม่มีเสียง มีแต่กริ๊งสองครั้งกับเสียงใหม่) เสียงสเตอริโอ ประตูอยู่ทางซ้าย
# ใช้: python3 audition205.py โฟลเดอร์เสียงเดิม โฟลเดอร์เสียงใหม่ ไฟล์ปลายทาง.mp3
import sys, os, json, math, subprocess
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from au import dec, SR
OLD, NEW, DST = sys.argv[1:4]
IO = json.load(open(os.path.join(OLD, 'index.json'))); IN = json.load(open(os.path.join(NEW, 'index.json')))
CACHE = {}
def snd(D, I, nm, i=0):
    L = I[nm]; n = L[i % len(L)][0]; k = (D, n)
    if k not in CACHE: CACHE[k] = dec(os.path.join(D, n + '.bin'))
    return CACHE[k]
O = lambda nm, i=0: snd(OLD, IO, nm, i)
N = lambda nm, i=0: snd(NEW, IN, nm, i)
def pan_g(p):  # StereoPannerNode กับเสียงโมโน (สูตรเดียวกับเบราว์เซอร์) ค่าตำแหน่งถูกจำกัดที่ 0.95 เหมือน clampP ในเกม
    p = max(-.95, min(.95, p)); x = (p + 1) / 2
    return math.cos(x * math.pi / 2), math.sin(x * math.pi / 2)
class Seg:
    def __init__(s): s.y = np.zeros((2, int(12 * SR)), dtype=np.float32)
    def put(s, x, t, g, pan=0.0, dur=None, rel=0.06):
        x = x.copy()
        if dur is not None and len(x) > int(dur * SR): x = x[:int(dur * SR)]
        a = min(len(x), int(.005 * SR)); x[:a] *= np.linspace(0, 1, a)
        r = min(len(x), int(rel * SR)); x[-r:] *= np.linspace(1, 0, r)
        gl, gr = pan_g(pan); i = int(t * SR)
        if i + len(x) > s.y.shape[1]: s.y = np.concatenate([s.y, np.zeros((2, i + len(x) - s.y.shape[1] + SR), dtype=np.float32)], axis=1)
        s.y[0, i:i + len(x)] += x * g * gl; s.y[1, i:i + len(x)] += x * g * gr
    def out(s):
        e = np.nonzero(np.abs(s.y).max(axis=0) > 1e-4)[0]
        return s.y[:, :(e[-1] if len(e) else 0) + int(.05 * SR)]
def seg(items):
    """items: [(เสียง, ความดัง, เริ่ม, ตำแหน่ง, ยาว)]"""
    S = Seg()
    for it in items:
        x, g, t = it[0], it[1], it[2]; p = it[3] if len(it) > 3 and it[3] is not None else 0.0; d = it[4] if len(it) > 4 else None
        S.put(x, t, g, p, d, .35 if d else .06)
    return S.out()
def old_seg(items):  # รุ่นเดิมเล่นผ่าน snd18: ตรงกลาง ปล่อยท้าย 0.3 วินาที
    S = Seg()
    for x, g, t in items: S.put(x, t, g, 0.0, None, .3)
    return S.out()
DOOR = -.9
def pos(sp, k): return DOOR + (sp - DOOR) * k
def boil_new(sec=8.0):
    x = N('r_s5boil_1'); lp = (0.3, 4.6718); a, e = int(lp[0] * SR), int(lp[1] * SR); body = x[a:e]
    n = int(sec * SR); y = np.tile(body, n // len(body) + 1)[:n].copy()
    t = np.arange(n) / SR; g = .5 * (1 - np.exp(-t / .15)); g = np.where(t >= 4, .5 + (.8 - .5) * (1 - np.exp(-(t - 4) / .5)), g)
    end = int(.4 * SR); g[-end:] *= np.exp(-np.arange(end) / SR / .07)
    gl, gr = pan_g(0); return np.vstack([y * g * gl, y * g * gr]).astype(np.float32)
SEAT = .23  # ที่นั่งที่ 3 จาก 4 (ประตูอยู่ทางซ้ายสุด)
W = lambda i: N('r_st_wood_%d' % i)
SEC = [
 ('เปิดแผง', old_seg([(O('coins'), .5, 0)]), seg([(N('s5open'), .5, 0), (N('coins'), .45, 1.1)])),
 ('ลูกค้าเข้าร้าน นั่งโต๊ะที่ 3 จาก 4 (ใหม่: กระดิ่งที่ประตูทางซ้าย เดินเข้ามา แล้วนั่ง)', old_seg([(O('tbell'), .6, 0)]), seg([(N('s5bell'), .5, 0, pos(SEAT, 0)), (W(1), .26, .45, pos(SEAT, .15)), (W(2), .26, .8, pos(SEAT, .5)), (W(3), .26, 1.15, pos(SEAT, .85)), (N('s5sit'), .42, 1.55, SEAT)])),
 ('จดคำสั่ง', old_seg([(O('pageturn'), .5, 0)]), seg([(N('quill'), .5, 0)])),
 ('ตั้งกาบนเตา', old_seg([(O('crackle'), .55, 0)]), seg([(N('s5kettle'), .5, 0), (N('crackle'), .5, .3)])),
 ('น้ำเดือด (เดิม: เสียงสั้นทุก 2.6 วินาที ใหม่: ดังต่อเนื่อง เดือดเกิน 4 วินาทีดังขึ้นเตือน)', old_seg([(O('boil'), .6, 0), (O('boil'), .6, 2.6), (O('boil'), .6, 5.2)]), boil_new()),
 ('ยกกาลงจากเตา', None, seg([(N('s5kettle', 1), .5, 0)])),
 ('ลวกกาและถ้วย', old_seg([(O('pourw'), .6, 0)]), seg([(N('s5rinse'), .55, 0)])),
 ('ตักใบชาใส่กา', old_seg([(O('rustle'), .5, 0)]), seg([(N('r_leaves_41'), .7, 0)])),
 ('รินน้ำร้อนลงกา', old_seg([(O('pourw'), .6, 0)]), seg([(N('s5pour'), .6, 0)])),
 ('ปิดฝากา', old_seg([(O('clink'), .4, 0)]), seg([(N('s5lid'), .55, 0)])),
 ('รินชาใส่ถ้วย', old_seg([(O('pourw'), .6, 0)]), seg([(N('s5fill'), .6, 0)])),
 ('เติมของแต่งรส', old_seg([(O('plop'), .45, 0)]), seg([(N('s5drop'), .5, 0)])),
 ('จัดของว่างใส่จาน', old_seg([(O('cutlery'), .5, 0)]), seg([(N('s5plate'), .5, 0)])),
 ('ชงเสร็จ วางกาลงถาด', old_seg([(O('clink'), .55, 0)]), seg([(N('s5pot'), .55, 0)])),
 ('เสิร์ฟ ได้ทิป ลูกค้าจิบชา (ใหม่: ดังจากที่นั่งของลูกค้า)', old_seg([(O('clink'), .55, 0), (O('coins'), .5, 0)]), seg([(N('s5serve'), .55, 0, SEAT), (N('coins'), .45, .3, SEAT), (N('s5tip'), .5, .55, SEAT), (N('r_sipw_3'), .5, 1.5, SEAT)])),
 ('ลูกค้าเริ่มรอนาน เคาะถ้วยกับโต๊ะ', None, seg([(N('s5tap'), .5, 0, SEAT), (N('s5tap', 1), .45, .2, SEAT)])),
 ('ลูกค้าเดินออก (ดันม้านั่ง แล้วเดินไปทางประตูซ้าย)', None, seg([(N('s5scrape'), .4, 0, SEAT), (W(4), .26, .5, pos(SEAT, .8)), (W(5), .24, .85, pos(SEAT, .45)), (W(6), .2, 1.2, pos(SEAT, .1))])),
 ('ชาเสีย เททิ้ง', None, seg([(N('s5dump'), .5, 0)])),
 ('นักเล่านิทานเริ่มเล่าเรื่อง', old_seg([(O('talk'), .45, 0)]), seg([(N('s5clap'), .6, 0), (N('s5clap', 1), .55, .28)])),
 ('ของที่สั่งมาส่งถึงแผง', old_seg([(O('coins'), .5, 0)]), seg([(N('s5crate'), .5, 0), (N('coins'), .45, .9)])),
 ('ขยายแผง ช่างไม้ต่อโต๊ะ', old_seg([(O('thud_s'), .55, 0), (O('coins'), .5, 0)]), seg([(N('s5wood'), .55, 0), (N('s5wood', 1), .5, .3), (N('s5wood', 2), .55, .6), (N('coins'), .45, 1.1)])),
 ('เติมฟืนจากไผ่ในตะกร้า', old_seg([(O('thud_s'), .55, 0)]), seg([(N('s5wood'), .5, 0), (N('s5wood', 1), .45, .22)])),
 ('ปิดแผง', None, seg([(N('s5close'), .5, 0)])),
 ('อาบน้ำสมุนไพร', old_seg([(O('splash'), .55, 0), (O('pourw'), .6, 0)]), seg([(N('s5bath'), .55, 0), (N('s5bathw'), .45, 2.6)])),
 ('ขุดดินเหนียว และปั้นถ้วย', old_seg([(O('thud_s'), .55, 0)]), seg([(N('s5clay'), .5, 0)])),
 ('สานตะกร้าไผ่', old_seg([(O('rustle'), .5, 0)]), seg([(N('s5weave'), .5, 0)])),
 ('แบกลังที่ท่าเรือ และจัดของขึ้นชั้น', old_seg([(O('thud_s'), .55, 0)]), seg([(N('s5crate'), .5, 0)])),
 ('เคี่ยวท้อเชื่อม', old_seg([(O('boil'), .6, 0)]), seg([(N('r_s5boil_1'), .5, 0, 0, 2.4)])),
]
bell = dec(os.path.join(NEW, IN['bellnote'][0][0] + '.bin')); on = int(np.argmax(np.abs(bell) > np.abs(bell).max() * .06))
bell = bell[max(0, on - int(.003 * SR)):][:int(.3 * SR)].copy(); bell[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR)); bell *= .3 / max(1e-6, float(np.abs(bell).max()))
st = lambda m: np.vstack([m, m]).astype(np.float32)
sil = lambda t: np.zeros((2, int(t * SR)), dtype=np.float32)
def chime(n): return np.concatenate([np.concatenate([st(bell), sil(.08)], axis=1) for _ in range(n)] + [sil(.45)], axis=1)
parts, marks, t = [sil(.4)], [], .4
for nm, old, new in SEC:
    marks.append((t, nm, old is not None)); P = []
    if old is not None: P += [chime(1), old, sil(.9)]
    P += [chime(2), new, sil(1.6)]
    for p in P: parts.append(p); t += p.shape[1] / SR
y = np.concatenate(parts, axis=1); pk = float(np.abs(y).max()); g = min(3.0, .95 / pk); y = y * g
print('ยาว %.1f วินาที ยอดคลื่น %.2f ตัวคูณรวม %.2f' % (y.shape[1] / SR, pk, g))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '160k', DST], input=y.T.astype('<f4').tobytes(), check=True)
for i, (t, nm, ho) in enumerate(marks): print('ช่วง %d นาที %d:%04.1f %s%s' % (i + 1, int(t // 60), t % 60, nm, '' if ho else ' (เดิมไม่มีเสียง)'))
