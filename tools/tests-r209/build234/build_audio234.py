#!/usr/bin/env python3
# รอบ 234: เสียงของตลาดนัดรื่นรมย์ จากชุดเสียงที่ผู้บงการส่งมา (12 ธ.ค. 2569) ผู้บงการสั่ง 18 ธ.ค. 2569 06:08 ว่าเสียงมีอยู่แล้วในชุดนี้ และ 06:16 "ทำต่อเลย"
# เลือกตามชื่อไฟล์ (กฎ 222.13) เฉพาะไฟล์ที่ผลฟังของบัญชีเสียง tools/sound-catalog ไม่ขัดกับชื่อ และค่าวัดคลื่นเสียงเข้ากับประเภท (ดู docs/rules/modern-world-add-r234.md)
# ใช้: nice -n 10 python3 -I build_audio234.py โฟลเดอร์ไฟล์ต้นทาง โฟลเดอร์ออก
# กฎเดิม: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว ทำได้เฉพาะตัดช่วง เฟดหัวท้าย ทำลูปเฟดไขว้ภายในไฟล์เดียว และปรับความดังทั้งไฟล์ด้วยตัวคูณเดียว
import sys, os, re, json, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec, env5
import numpy as np
SRCD, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
i0 = src210.index('def enc('); i1 = src210.index('E = {}; CRED')
exec(src210[i0:i1])  # enc norm_peak fade seg trim_rng loud_peak_t loop_xf PAD padded loop_check
def norm_peak(y, path, lo=0.85, hi=0.90, tgt=0.88):  # แบบรอบ 223 (กฎ 222.2 ข้อ 7)
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for i in range(16):
        enc(y, path); z = dec(path); pz = float(np.abs(z).max())
        if lo <= pz <= hi or (i >= 6 and 0.84 <= pz <= 0.91): return gt
        k = (tgt / max(pz, 1e-9)) ** (0.7 if i > 4 else 1); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
# [ชื่อในเกม, ไฟล์ต้นทาง, ชนิด, ใช้เป็น]
LIST = [
 ('r_mwmkamb_1', 'people', 'loop', 'ลูปบรรยากาศผู้คนในตลาดนัดรื่นรมย์ คนคุยกันจอแจ มีเสียงรถจากถนนปน'),
 ('r_mwmkfry_1', 'fry1', 'one', 'เสียงทอดในกระทะของแผงที่ทอดหรือผัดในตลาดนัดรื่นรมย์ แบบ 1'),
 ('r_mwmkfry_2', 'fry2', 'one', 'เสียงทอดในกระทะของแผงที่ทอดหรือผัดในตลาดนัดรื่นรมย์ แบบ 2'),
 ('r_mwmkfry_3', 'fry3', 'one', 'เสียงทอดในกระทะของแผงที่ทอดหรือผัดในตลาดนัดรื่นรมย์ แบบ 3'),
 ('r_mwmkboil_1', 'boiling1', 'one', 'เสียงน้ำเดือดในหม้อของแผงที่ต้มหรือลวกในตลาดนัดรื่นรมย์ แบบ 1'),
 ('r_mwmkboil_2', 'boiling2', 'one', 'เสียงน้ำเดือดในหม้อของแผงที่ต้มหรือลวกในตลาดนัดรื่นรมย์ แบบ 2'),
 ('r_mwmkboil_3', 'boiling3', 'one', 'เสียงน้ำเดือดในหม้อของแผงที่ต้มหรือลวกในตลาดนัดรื่นรมย์ แบบ 3'),
 ('r_mwmkboil_4', 'boiling5', 'one', 'เสียงน้ำเดือดในหม้อของแผงที่ต้มหรือลวกในตลาดนัดรื่นรมย์ แบบ 4'),  # boiling4 ใช้แล้วในรอบ 222 (r_lnbw_1 ผู้บงการฟังแล้วเลือกเป็นเสียงปรุงโอสถ) ไฟล์ต้นทางใช้ครั้งเดียว จึงข้าม
 ('r_mwmkcut_1', 'applecut1', 'one', 'เสียงมีดหั่นผลไม้ของรถเข็นผลไม้สดในตลาดนัดรื่นรมย์ แบบ 1'),
 ('r_mwmkcut_2', 'applecut2', 'one', 'เสียงมีดหั่นผลไม้ของรถเข็นผลไม้สดในตลาดนัดรื่นรมย์ แบบ 2'),
 ('r_mwmkcut_3', 'applecut3', 'one', 'เสียงมีดหั่นผลไม้ของรถเข็นผลไม้สดในตลาดนัดรื่นรมย์ แบบ 3'),
 ('r_mwmkpour_1', 'fill_cup', 'one', 'เสียงเทน้ำลงแก้วของแผงน้ำชงและแผงน้ำเต้าหู้ในตลาดนัดรื่นรมย์'),
]
def best_window(x, L, cf):
    # หาช่วงยาว L+cf วินาทีที่ความดังนิ่งที่สุด (ซองความดังทุก 0.25 วินาทีแกว่งน้อยสุด) ข้าม 2 วินาทีแรกและ 2 วินาทีท้ายของไฟล์
    w = int(0.25 * SR); n = len(x) // w; r = 20 * np.log10(np.sqrt(np.mean(x[:n * w].reshape(n, w) ** 2, axis=1)) + 1e-12)
    k = int((L + cf) / 0.25) + 1; best = None
    for s in range(8, n - k - 8):
        seg_ = r[s:s + k]; sc = float(seg_.max() - seg_.min())
        if best is None or sc < best[0]: best = (sc, s * 0.25)
    return best
META = {}; CRED = {}; SEEN = {}
for name, f, kind, use in LIST:
    if not re.fullmatch(r'r_mwmk[a-z]+_[1-9]', name) or name in META: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    p = os.path.join(SRCD, f + '.ogg'); raw = open(p, 'rb').read(); h = hashlib.md5(raw).hexdigest()
    if h in SEEN: raise SystemExit('หยุด: ไฟล์ต้นทางซ้ำทุกไบต์ %s กับ %s' % (f, SEEN[h]))
    SEEN[h] = f
    x = dec(p).astype(np.float64)
    if len(x) < SR // 25: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + f)
    out = os.path.join(OUT, name + '.mp3'); info = {'src': f + '.ogg', 'md5': h}
    if kind == 'loop':
        L, cf = 14.0, 1.0; sc, a = best_window(x, L, cf)
        y, n, rho = loop_xf(x, a, L - 0.6, L, cf)
        g = norm_peak(padded(y), out); chk = loop_check(out, n)
        if chk['seam_step'] > chk['step_p99_9'] * 1.5 or chk['rms50_dev_at_seam_db'] > max(3.0, chk['rms50_dev_all_db'] + 0.5): raise SystemExit('หยุด: รอยต่อลูปไม่ผ่าน %r' % chk)
        z = dec(out); d = round(len(z) / SR, 3); info.update(chk); info['win_dev_db'] = round(sc, 1); info['xf'] = round(float(rho), 3)
        META[name] = {'d': d, 'l': [PAD, round(PAD + n / SR, 5)]}
        note = 'ตัดช่วงวินาที %.2f ถึง %.2f (ช่วงที่ความดังนิ่งที่สุดของไฟล์) ทำลูปเฟดไขว้ภายในไฟล์ %.1f วินาที ลูปยาว %.3f วินาที' % (a, a + n / SR + cf, cf, n / SR)
    else:
        a, b = trim_rng(x, thr=0.02, pre_ms=10, post_ms=120); y = fade(seg(x, a, b), 5, 60)
        g = norm_peak(y, out); z = dec(out); d = round(len(z) / SR, 3)
        if not (0.3 <= d <= 3.6): raise SystemExit('หยุด: ความยาวผิด %s %.3f' % (name, d))
        META[name] = {'d': d, 'l': None}
        note = 'ตัดช่วงเงียบหัวท้าย (วินาที %.2f ถึง %.2f) ยาว %.3f วินาที' % (a, b, d)
    pk = float(np.abs(dec(out)).max())
    if not (0.84 <= pk <= 0.91): raise SystemExit('หยุด: ยอดเสียงไม่อยู่ในช่วง %s %.3f' % (f, pk))
    sz = os.path.getsize(out); META[name]['bytes'] = sz
    info.update({'d': d, 'pk': round(pk, 3), 'gain_db': round(float(20 * np.log10(g)), 1), 'kb': round(sz / 1024, 1), 'rms': round(float(20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-12)), 1)})
    META[name]['info'] = info
    cr = 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ' + f + ' ใช้เป็น' + use + ' (เลือกตามชื่อไฟล์ ผู้บงการมอบให้หัวหน้าวิศวกรเลือก 18 ธ.ค. 2569) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ' + note + ' ปรับยอดเป็น 0.85 ถึง 0.90 (%+.1f dB) ไม่ดัดระดับเสียง รอบ 234' % info['gain_db']
    if re.search(r'undefined|NaN|null|"|บัตร|นิยาย', cr): raise SystemExit('หยุด: ข้อความต้องห้าม ' + name)
    CRED[name] = cr
    print(name, f, info)
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ครบ', len(META), 'ไฟล์ รวม', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม', round(sum(m['d'] for m in META.values()), 2), 'วินาที')
