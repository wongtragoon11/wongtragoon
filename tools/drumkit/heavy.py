# เสียงหนักแน่นสำหรับใส่ในเกม (ผู้บงการสั่ง 25 ธ.ค. 2569 20:50 "เสียงต้องหนักแน่น กระเดื่องต้องแน่นๆ ทอมอะไรทุกอย่างต้องทำดีๆ" พิมพ์ด้วยเสียง)
# รับไฟล์ที่ master.py ทำแล้ว (fin) เพิ่มน้ำหนักโดยไม่ย้ายหัวเสียง: อัดเนื้อเสียงหลังหัวไม้ เติมคู่เสียงของย่านทุ้มให้ลำโพงโทรศัพท์ได้ยินความหนัก แล้วกดยอดแหลมแบบนุ่มจนเนื้อเสียงดังเต็มไฟล์
# ใช้: python3 heavy.py   ได้โฟลเดอร์ hv กับตารางเทียบก่อนหลัง
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter
sys.path.insert(0, '/home/claude/work'); from master import eq, SR
W = '/home/claude/work/'; F = json.load(open(W + 'fin.json')); os.makedirs(W + 'hv', exist_ok=True)
def bp(y, lo, hi, n=2):
    s = butter(n, [lo, hi], 'bandpass', fs=SR, output='sos') if lo and hi else butter(n, hi or lo, 'lowpass' if hi else 'highpass', fs=SR, output='sos'); return sosfilt(s, y, axis=0)
def comp(y, thr, ratio, att, rel, mix):  # ตัวอัดแบบขนาน ปล่อยหัวไม้ผ่านก่อน (att มิลลิวินาที) แล้วดึงเนื้อเสียงขึ้น
    h = 44; a = np.abs(y).max(1); n = len(a) // h + 1; e = np.array([a[i * h:(i + 1) * h].max() if i * h < len(a) else 0 for i in range(n)]); L = 20 * np.log10(e + 1e-6); G = np.minimum(0, (thr - L) * (1 - 1 / ratio)); o = np.empty(n); g = 0.
    ka, kr = np.exp(-1 / max(att, .1)), np.exp(-1 / rel)
    for i in range(n): k = ka if G[i] < g else kr; g = G[i] + (g - G[i]) * k; o[i] = g
    v = 10 ** (np.interp(np.arange(len(a)), np.arange(n) * h + h / 2, o) / 20)[:, None]; w = y * v; w = w * (np.abs(y).max() / max(1e-9, np.abs(w).max())); return y * (1 - mix) + w * mix
def soft(y, db, k=.7, top=.975):  # ดันเข้าเพดานแบบโค้ง ต่ำกว่า k เส้นตรงทุกอย่าง
    z = y / np.abs(y).max() * 10 ** (db / 20); a = np.abs(z); return np.sign(z) * np.where(a < k, a, k + (top - k) * np.tanh((a - k) / (top - k)))
def harm(y, cut, lo, hi, db):  # คู่เสียงของย่านทุ้ม: หูได้ยินความหนักแม้ลำโพงเล่นย่านทุ้มไม่ได้
    b = bp(y, 0, cut); p = np.abs(b).max() + 1e-9; h = np.tanh(b / p * 3.2) + .35 * (b / p) * np.abs(b / p); h = bp(h, lo, hi); return y + h / (np.abs(h).max() + 1e-9) * np.abs(y).max() * 10 ** (db / 20)
def fund(y):  # โน้ตหลักของหนังกลอง
    m = y.mean(1)[int(.01 * SR):int(.3 * SR)]; X = np.abs(np.fft.rfft(m * np.hanning(len(m)), 131072)); f = np.fft.rfftfreq(131072, 1 / SR); i = (f > 38) & (f < 260); return float(f[i][np.argmax(X[i])])
def work(n, y):
    k, c = n.split('_', 1); c = c.split('.')[0]; i = F[n]; g = i['gr']
    if n in ('v_kick', 'b_tom5'): y = eq(y, [('p', 3300, 11, .55), ('p', 1300, 7, .8)])  # สองใบนี้ทุ้มล้วน ลำโพงโทรศัพท์ไม่ได้ยินหัวไม้
    if c == 'kick' and k in 'yb':  # สองชุดนี้กลองใหญ่ลึกมาก ลำโพงโทรศัพท์แทบไม่ได้ยิน เพิ่มเสียงหัวไม้และคู่เสียงย่านกลางให้หนักแน่นบนโทรศัพท์ด้วย
        f0 = fund(y); y = eq(y, [('p', 3300, 9, .6), ('p', 1300, 6, .8), ('p', max(52, min(75, f0)), 3.5, 1.1), ('p', 310, -2, 1.2)]); y = harm(y, 130, 95, 900, -2); y = comp(y, -20, 4, 9, 90, .6); return soft(y, 7.5)
    if c == 'kick':
        f0 = fund(y); y = eq(y, [('p', max(52, min(75, f0)), 3.5, 1.1), ('p', 310, -3, 1.2), ('p', 1100, 3, .9)]); y = harm(y, 130, 95, 700, -8); y = comp(y, -20, 4, 9, 90, .6); return soft(y, 6.5)
    TM = {'b_tom4': (8, 6, -4, 6.5), 'y_tom5': (6, 4, -6, 6), 'b_tom2': (5, 3, -7, 6)}.get(n)  # สามใบนี้ลึก ลำโพงโทรศัพท์ได้ยินเบากว่าใบอื่น เพิ่มหัวไม้และคู่เสียงย่านกลาง
    if TM:
        f0 = fund(y); y = eq(y, [('p', 2800, TM[0], .6), ('p', 1200, TM[1], .8), ('p', f0, 3.5, 1.3), ('p', 520, -1.5, 1.1)]); y = harm(y, max(140, f0 * 1.35), f0 * 1.4, 1100, TM[2]); y = comp(y, -22, 4, 8, 110, .6); return soft(y, TM[3])
    if c.startswith('tom'):
        f0 = fund(y); y = eq(y, [('p', f0, 3.5, 1.3), ('p', 520, -2.5, 1.1)]); y = harm(y, max(140, f0 * 1.35), f0 * 1.4, 900, -10); y = comp(y, -22, 4, 8, 110, .6); return soft(y, 6)
    if c in ('snare', 'snare2', 'rim', 'flam'): y = eq(y, [('p', 205, 3, 1.1), ('p', 620, -1.5, 1.2)]); y = comp(y, -22, 3.5, 5, 80, .55); return soft(y, 5.5)
    if c == 'roll': y = eq(y, [('p', 205, 2.5, 1.1)]); y = comp(y, -20, 3, 12, 150, .5); return soft(y, 4)
    if c == 'side': y = eq(y, [('p', 480, 2.5, 1.)]); return soft(comp(y, -20, 3, 3, 60, .5), 4)
    if g == 'ฉาบ' or c in ('hhped', 'hhspl'): hat = c.startswith('hh'); y = eq(y, [('p', 420 if hat else 300, 2, .9), ('h', 9500, -1.5, .7)]); y = comp(y, -20, 2.5, 4, 120, .45); return soft(y, 4 if hat or c.startswith(('ride', 'bell', 'flat')) else 2.5)
    if k == 'p': return soft(comp(y, -20, 3, 4, 90, .45), 4)
    return soft(y, 2)  # เก้าอี้และกระเดื่อง ไม่แต่ง
# ความดังของแต่ละชิ้นในวงเดียวกัน (ช่วง 100 มิลลิวินาทีที่ดังที่สุด) กระเดื่องนำ ตามด้วยสแนร์และทอม ฉาบไม่กลบ
WANT = dict(kick=-7, snare=-9, snare2=-9.3, rim=-8.6, flam=-9, roll=-11, side=-13.5, tom1=-9, tom2=-9, tom3=-9, tom4=-9, tom5=-9, hhclosed=-14.5, hhtight=-15.5, hhhalf=-12.3, hhopen=-11.3, hhped=-15.5, hhspl=-13, crash1=-9.3, crash2=-9.3, crash1b=-12.5, crash2b=-12.5, ride=-14.5, bell=-13, rides=-14, flat=-15.5,
            splash1=-10.8, splash2=-10.8, china1=-10, china2=-10, stack=-11.5, cow=-12.5, wbh=-13.5, wbl=-13.5, tamb=-12.5, tree=-12.5, tri=-13.5, vib=-12.5, stk=-14.5, sit=-15, turn=-15, kpd=-17, kpu=-17, hpd=-17, hpu=-17)
if __name__ == '__main__':
    import pyloudnorm as pl; m0 = pl.Meter(SR)
    def kw(y):
        z = y
        for s in m0._filters.values(): z = np.column_stack([lfilter(s.b, s.a, z[:, c]) for c in range(z.shape[1])])
        return z
    def loud(y): z = (kw(y) ** 2).sum(1); w = int(.1 * SR); z = np.pad(z, (0, max(0, w - len(z) + 1))); return -.691 + 10 * np.log10(np.convolve(z, np.ones(w) / w, 'valid').max() + 1e-12)
    def bnd(y, a, b): m = y.mean(1)[:int(.4 * SR)]; X = np.abs(np.fft.rfft(m, 65536)) ** 2; f = np.fft.rfftfreq(65536, 1 / SR); return 10 * np.log10(X[(f >= a) & (f < b)].sum() + 1e-12)
    def on(y): a = np.abs(y).max(1); return np.argmax(a > .3 * a.max()) / SR * 1000
    R = {}
    for n in F:
        y, _ = sf.read(W + 'fin/' + n + '.wav', always_2d=True); z = work(n, y); r0 = np.sqrt((y[:int(.3 * SR)] ** 2).mean(0)) + 1e-9; r1 = np.sqrt((z[:int(.3 * SR)] ** 2).mean(0)) + 1e-9
        d = 20 * np.log10((r0[1] / r0[0]) / (r1[1] / r1[0]))  # อัดแล้วซ้ายขวาเพี้ยน ปรับกลับให้เท่าเดิม
        for _ in range(4):  # ชิ้นที่ยังเบากว่าเป้าของวง ดันเพิ่มทีละนิดจนถึงเป้า
            q = WANT.get(n[2:].split('.')[0], -99) - loud(z / np.abs(z).max() * .88)
            if q <= .5: break
            z = soft(z, min(4, q * 1.4))
        z = z * ([10 ** (-d / 20), 1] if d > 0 else [1, 10 ** (d / 20)]); z = z / np.abs(z).max() * (.68 if 'kick' in n else .88); t = min(len(z) // 4, int(.05 * SR)); z[-t:] *= np.linspace(1, 0, t)[:, None] ** 1.5; sf.write(W + 'hv/' + n + '.wav', z.astype('f4'), SR)
        R[n] = [round(x, 1) for x in (loud(y), loud(z), bnd(y, 20, 120), bnd(z, 20, 120), bnd(y, 120, 300), bnd(z, 120, 300), bnd(y, 300, 16000), bnd(z, 300, 16000), on(y), on(z))]
    json.dump(R, open(W + 'hv.json', 'w')); GA = {n: round(min(1.5, 10 ** ((WANT[n[2:].split('.')[0]] - r[1]) / 20)), 2) for n, r in R.items()}; json.dump(GA, open(W + 'gains.json', 'w'))  # ความดังตอนเล่นของแต่ละเสียง ใส่ในตารางของ drum-kit.js
    print('เบากว่าเป้าเกิน 1 เดซิเบล', [(n, round(r[1] - WANT[n[2:].split('.')[0]], 1)) for n, r in R.items() if r[1] < WANT[n[2:].split('.')[0]] - 1])
    print('ชื่อ ดัง100ms ก่อน>หลัง | ทุ้มใต้120 | 120-300 | เกิน300 | หัวเสียงมิลลิวินาที')
    for n, r in R.items():
        if '.2' not in n: print('%-11s %5.1f > %5.1f | %+5.1f | %+5.1f | %+5.1f | %.1f > %.1f' % (n, r[0], r[1], r[3] - r[2], r[5] - r[4], r[7] - r[6], r[8], r[9]))
