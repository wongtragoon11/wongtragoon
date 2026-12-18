#!/usr/bin/env python3
# รอบ 238: เสียงของรถไฟฟ้าสายสีคราม จากชุดเสียงที่ผู้บงการส่งมา (12 ธ.ค. 2569) สร้างจาก build234/build_audio234.py วิธีตัดและกฎเดิมทุกข้อ
# เลือกตามชื่อไฟล์ (กฎ 222.13) ส่งให้ผู้บงการฟังในแชต 18 ธ.ค. 2569 15:01 และ 15:06 (ไฟล์ฟังเลข 1 ถึง 16) ตาราง LIST คือที่เดียวที่ต้องแก้เมื่อผู้บงการเลือกเสียงเพิ่มหรือเปลี่ยน
# ใช้: nice -n 10 python3 -I build_audio238.py โฟลเดอร์ไฟล์ต้นทาง โฟลเดอร์ออก   แล้ว python3 -I inject238.py โฟลเดอร์คลัง   แล้ว node build.js
# กฎเดิม: เสียงบันทึกจริงเท่านั้น ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ไม่ดัดความสูงต่ำหรือความเร็ว ทำได้เฉพาะตัดช่วง เฟดหัวท้าย ทำลูปเฟดไขว้ภายในไฟล์เดียวกัน และปรับความดัง ไฟล์ต้นทางหนึ่งไฟล์ใช้ครั้งเดียว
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
# [ชื่อในเกม, ไฟล์ต้นทาง, ชนิด, ใช้เป็น, ความยาวลูป (วินาที เฉพาะลูป)]   ชื่อชุดต้องตรงกับ SND ใน src/modern/systems/trainSystem.js และ GRP9 ใน audioSystem.js
LIST = [
 # ผลฟังด้วยโมเดลฟังเสียงทีละวินาทีและผลวัดคลื่นเสียง 18 ธ.ค. 2569 (docs/rules/modern-world-add-r238.md หัวข้อเสียง): trem1 trem6 trem4 เป็นรถไฟวิ่งบนรางตลอดไฟล์ ไม่มีหวูด ไม่มีเสียงเครื่องยนต์
 # คัดออก: trem7 (เครื่องยนต์เดินเบาและไอน้ำ) trem2 (ไม่สม่ำเสมอ มีเสียงเครื่องยนต์) trem3 (ช่วงกลางเป็นฟ้าร้องและฝน ย่านเสียงแคบ) trem5 (หวูดรถไฟ ยอดคลื่นเกินเต็มสเกล 1.49%) trem8 (เสียงหายก่อนจบ สั้นเกินทำลูป) door7 (ฟังไม่ออกว่าเป็นประตู)
 ('r_mwrtrn_1', 'trem6', 'loop', 'ลูปกลางขบวนรถไฟฟ้าสายสีคราม ล้อกระทบรางตอนตัวขบวนผ่านข้างตัวหรือเหนือหัว', 4.5),
 ('r_mwrhd_1', 'trem1', 'loop', 'ลูปหัวขบวนรถไฟฟ้าสายสีครามวิ่งเข้ามา และเสียงในตู้ตอนนั่ง (เล่นแบบทึบ)', 10.0),
 ('r_mwrtl_1', 'trem4', 'loop', 'ลูปท้ายขบวนรถไฟฟ้าสายสีครามวิ่งห่างออกไป', 3.8),
 ('r_mwrdop_1', 'door8', 'one', 'ประตูเลื่อนของรถไฟฟ้าเปิด', 0),
 ('r_mwrdcl_1', 'door8close', 'one', 'ประตูเลื่อนของรถไฟฟ้าปิด', 0),
 ('r_mwrgate_1', 'catraca', 'one', 'ประตูกั้นแขนหมุนของสถานีรถไฟฟ้าหมุนตอนคนเดินผ่าน', 0),
 ('r_mwrtap_1', 'keycardbeeps', 'one', 'เครื่องอ่านที่ประตูกั้นขาเข้าส่งเสียงตอนแตะเหรียญโดยสาร', 0),
 ('r_mwrslot_1', 'coininsert', 'one', 'หยอดเหรียญโดยสารคืนลงช่องของประตูกั้นขาออก', 0),
 # ลูปบรรยากาศประจำเขต (กฎรอบ 189 ทุกสถานที่มีลูปของตัวเอง ไม่ซ้ำกัน) องค์ประกอบที่ 6 = ช่วงของไฟล์ต้นทางที่ใช้ได้ (วินาที) จากผลฟังทีละวินาที
 # city: วินาที 0 ถึง 14 เป็นเสียงเมืองเงียบ มีนกและสัตว์ วินาที 15 ถึง 18 มียานพาหนะวิ่งผ่านจึงไม่ใช้ / citytraffic: วินาที 0 ถึง 14 เป็นเสียงรถบนถนนต่อเนื่อง วินาที 15 ถึง 17 มีเสียงคล้ายเครื่องบินจึงไม่ใช้
 # คัดออก: city_distant และ citybackground2 (พลังงานเสียงร้อยละ 95 อยู่ต่ำกว่า 210 เฮิรตซ์ เสียงทึบ) city_with_train (มีรถไฟวิ่งในไฟล์ จะดังตอนไม่มีขบวนจริง)
 ('r_mwrsun_1', 'city', 'loop', 'ลูปบรรยากาศประจำย่านแสงตะวัน เมืองเงียบ มีเสียงนกและเสียงเมืองไกลๆ', 12.0, (0.0, 14.8)),
 ('r_mwrsta_1', 'citytraffic', 'loop', 'ลูปบรรยากาศประจำชั้นสถานีรถไฟฟ้าสายสีคราม เสียงรถบนถนนข้างล่าง', 12.0, (0.0, 14.5)),
]
def best_window(x, L, cf, skip=8):
    # หาช่วงยาว L+cf วินาทีที่ความดังนิ่งที่สุด (ซองความดังทุก 0.25 วินาทีแกว่งน้อยสุด) ข้าม 2 วินาทีแรกและ 2 วินาทีท้ายของไฟล์
    w = int(0.25 * SR); n = len(x) // w; r = 20 * np.log10(np.sqrt(np.mean(x[:n * w].reshape(n, w) ** 2, axis=1)) + 1e-12)
    k = int((L + cf) / 0.25) + 1; best = None
    for s in range(skip, n - k - skip):
        seg_ = r[s:s + k]; sc = float(seg_.max() - seg_.min())
        if best is None or sc < best[0]: best = (sc, s * 0.25)
    return best
META = {}; CRED = {}; SEEN = {}
for row in LIST:
    name, f, kind, use, LL = row[:5]; RNG = row[5] if len(row) > 5 else None; off = RNG[0] if RNG else 0.0
    if not re.fullmatch(r'r_mwr[a-z]+_1', name) or name in META: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    p = os.path.join(SRCD, f + '.ogg'); raw = open(p, 'rb').read(); h = hashlib.md5(raw).hexdigest()
    if h in SEEN: raise SystemExit('หยุด: ไฟล์ต้นทางซ้ำทุกไบต์ %s กับ %s' % (f, SEEN[h]))
    SEEN[h] = f
    x = dec(p).astype(np.float64)
    if RNG: x = x[int(RNG[0] * SR):int(RNG[1] * SR)]
    if len(x) < SR // 25: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + f)
    out = os.path.join(OUT, name + '.mp3'); info = {'src': f + '.ogg', 'md5': h}
    if kind == 'loop':
        L, cf = float(LL), 1.0; dur = len(x) / SR
        if not (3.5 <= L <= 14.0) or dur < L + cf + 1.0: raise SystemExit('หยุด: ไฟล์สั้นเกินสำหรับลูป %s %.2f' % (f, dur))
        bw = best_window(x, L, cf, 8 if dur >= L + cf + 4.5 else 1)  # ไฟล์สั้น ข้ามหัวท้าย 0.25 วินาที
        if bw is None: raise SystemExit('หยุด: หาช่วงลูปไม่ได้ ' + f)
        sc, a = bw
        y, n, rho = loop_xf(x, a, L - 0.6, L, cf)
        g = norm_peak(padded(y), out); chk = loop_check(out, n)
        if chk['seam_step'] > chk['step_p99_9'] * 1.5 or chk['rms50_dev_at_seam_db'] > max(3.0, chk['rms50_dev_all_db'] + 0.5): raise SystemExit('หยุด: รอยต่อลูปไม่ผ่าน %r' % chk)
        z = dec(out); d = round(len(z) / SR, 3); info.update(chk); info['win_dev_db'] = round(sc, 1); info['xf'] = round(float(rho), 3)
        META[name] = {'d': d, 'l': [PAD, round(PAD + n / SR, 5)]}
        note = 'ตัดช่วงวินาที %.2f ถึง %.2f (ช่วงที่ความดังนิ่งที่สุดของไฟล์) ทำลูปเฟดไขว้ภายในไฟล์ %.1f วินาที ลูปยาว %.3f วินาที' % (a + off, a + off + n / SR + cf, cf, n / SR)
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
    cr = 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ' + f + ' ใช้เป็น' + use + ' (เลือกตามชื่อไฟล์ ฟังด้วยโมเดลฟังเสียงทีละวินาทีแล้ว และส่งให้ผู้บงการฟังในแชต 18 ธ.ค. 2569) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ' + note + ' ปรับยอดเป็น 0.85 ถึง 0.90 (%+.1f dB) ไม่ดัดระดับเสียง รอบ 238' % info['gain_db']
    if re.search(r'undefined|NaN|null|"|บัตร|นิยาย', cr): raise SystemExit('หยุด: ข้อความต้องห้าม ' + name)
    CRED[name] = cr
    print(name, f, info)
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ครบ', len(META), 'ไฟล์ รวม', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม', round(sum(m['d'] for m in META.values()), 2), 'วินาที')
