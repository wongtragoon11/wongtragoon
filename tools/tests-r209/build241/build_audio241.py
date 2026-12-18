#!/usr/bin/env python3
# รอบ 241: เสียงของรถไฟทางไกล สถานีรถไฟกลาง และย่านสถานีรถไฟอยุธยา สร้างจาก build238/build_audio238.py วิธีตัดและกฎเดิมทุกข้อ
# แหล่ง: ชุดข้อมูล FSD50K (คลิปของ Freesound ใบอนุญาต CC0 หรือ CC BY 3.0) ดึงทีละไฟล์จาก huggingface.co/datasets/Fhrozen/FSD50k ตามช่อง path ของ tools/soundlib/catalog_fsd50k.csv
#   ชุดเสียงที่ผู้บงการส่งมา (ไฟล์ trem ที่แผนรอบ 241 จะฟังใหม่) ไม่อยู่ในคลังและไม่อยู่ในเครื่องที่ทำรอบนี้ จึงยังไม่ได้ฟัง บอกไว้ในรายงาน
# ใช้: nice -n 10 python3 -I build_audio241.py โฟลเดอร์ไฟล์ต้นทาง โฟลเดอร์ออก   แล้ว python3 -I inject241.py โฟลเดอร์คลัง   แล้ว node build.js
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
# เลขเสียงของ Freesound: (ผู้บันทึก, ชื่อไฟล์ต้นฉบับ, ใบอนุญาต) จากช่องของ tools/soundlib/catalog_fsd50k.csv
FS = {'393780': ('_CAZAPROD_', 'TRAIN PASSING SLOWLY', 'CC0'), '103025': ('DjangoAltona', 'Train Pass By.wav', 'CC0'), '330660': ('drlids', 'train-engine_fade_hipass.wav', 'CC0'),
      '193732': ('Zabuhailo', 'night_passenger_wagon_3.flac', 'CC BY 3.0'), '141273': ('OroborosNZ', 'Train horn, Departs', 'CC0'), 
      '353233': ('Sojan', 'Ship Bell Single Ring', 'CC0'), '178460': ('vinjatovix', '130217 - AMB_INT - Victoria Station Underground.wav', 'CC0'), '237686': ('rivernile7', 'Bird Morning.wav', 'CC BY 3.0'), '38388': ('volivieri', 'small_eddy_on_a_river.wav', 'CC BY 3.0')}
# [ชื่อในเกม, เลขเสียง, ชนิด, ใช้เป็น, ความยาวลูป (วินาที), ช่วงของไฟล์ต้นทางที่ใช้ (วินาที) หรือ None]   ชื่อต้องตรงกับตาราง SND ใน src/modern/systems/railSystem.js และลูปประจำเขตใน districtSystem.js
# ผลฟังด้วยโมเดลฟังเสียง PANNs Cnn14 (ทั้งไฟล์ และทีละช่วง 2 วินาที เลื่อนทีละ 1 วินาที) และผลวัดคลื่นเสียง 18 ธ.ค. 2569 จดครบทุกไฟล์ทั้งที่ใช้และที่คัดออกใน docs/rules/modern-world-add-r241.md หัวข้อเสียง
LIST = [
 ('r_mwlclk_1', '393780', 'click', 'ล้อรถไฟกระทบรอยต่อราง 1 ครั้ง เล่นทีละเพลาตามตำแหน่งจริงของล้อทุกล้อในขบวนรถไฟทางไกล', 0, (6.425, 6.80)),
 ('r_mwlrol_1', '103025', 'loop', 'ลูปตัวขบวนรถไฟทางไกลวิ่งผ่าน เสียงล้อหมุนบนราง', 5.0, (4.0, 12.2)),
 ('r_mwlloc_1', '330660', 'loop', 'ลูปเครื่องยนต์หัวรถจักรของรถไฟทางไกล', 8.0, (0.3, 12.4)),
 ('r_mwlin_1', '193732', 'loop', 'ลูปเสียงในตู้โดยสารรถไฟตอนขบวนวิ่ง และลูปประจำเขตของตู้โดยสาร', 10.0, None),
 ('r_mwlhorn_1', '141273', 'one', 'หวูดรถไฟตอนขบวนออกจากสถานี', 0, (0.0, 2.3)),
 # คัดออกหลังตัด: 388568 Train Air Brake 01 (ลมห้ามล้อ) โมเดลฟังไฟล์ที่ตัดแล้วได้ป้ายหลักเป็นเครื่องดูดฝุ่น 0.16 ไม่ตรงชื่อ จึงยังไม่มีเสียงลมห้ามล้อ / 35058 TrainStation2 มีเสียงล้อกระทบรางตลอดไฟล์ (ป้าย Clickety-clack 0.43) จะดังตอนไม่มีขบวนผ่านจริง จึงไม่ใช้เป็นลูปประจำสถานี
 # คัดออก: 200318 Hand Bell (กระดิ่งมือเขย่า มีเสียงดัง 3 ครั้งติดกันที่วินาที 1.16 2.35 3.06 ใช้ตีตามรหัสระฆังทีละครั้งไม่ได้) / 353232 Ship Bell Two Chimes (โมเดลฟังได้ป้ายดนตรี 0.32 ไม่ตรงชื่อ) / 339809 Hand Bells Single (ระฆังมือเครื่องดนตรี เสียงใสแบบส้อมเสียง ไม่ใช่ระฆังแขวนของสถานี)
 ('r_mwlbell_1', '353233', 'one', 'ระฆังสถานีรถไฟ ตีหนึ่งครั้ง เกมตีซ้ำตามรหัสระฆังของรถไฟไทย (ขบวนใกล้ถึงและขบวนจะออก)', 0, (0.0, 2.6)),
 ('r_mwlsta_1', '178460', 'loop', 'ลูปบรรยากาศประจำสถานีรถไฟกลาง เสียงผู้คนในโถงสถานี', 12.0, None),
 ('r_mwlayu_1', '237686', 'loop', 'ลูปบรรยากาศประจำย่านสถานีรถไฟอยุธยา เมืองยามเช้า มีเสียงนกและรถไกลๆ', 12.0, None),
 ('r_mwlriv_1', '38388', 'loop', 'ลูปน้ำไหลริมแม่น้ำป่าสัก ดังตามระยะจากริมน้ำ', 10.0, None),
]
def best_window(x, L, cf, skip=8):
    w = int(0.25 * SR); n = len(x) // w; r = 20 * np.log10(np.sqrt(np.mean(x[:n * w].reshape(n, w) ** 2, axis=1)) + 1e-12)
    k = int((L + cf) / 0.25) + 1; best = None
    for s in range(skip, n - k - skip):
        seg_ = r[s:s + k]; sc = float(seg_.max() - seg_.min())
        if best is None or sc < best[0]: best = (sc, s * 0.25)
    return best
META = {}; CRED = {}; SEEN = {}
for name, f, kind, use, LL, RNG in LIST:
    off = RNG[0] if RNG else 0.0
    if not re.fullmatch(r'r_mwl[a-z]+_1', name) or name in META: raise SystemExit('หยุด: ชื่อผิดหรือซ้ำ ' + name)
    p = os.path.join(SRCD, f + '.wav'); raw = open(p, 'rb').read(); h = hashlib.md5(raw).hexdigest()
    if h in SEEN: raise SystemExit('หยุด: ไฟล์ต้นทางซ้ำทุกไบต์ %s กับ %s' % (f, SEEN[h]))
    SEEN[h] = f
    x = dec(p).astype(np.float64); full = len(x) / SR
    over = float(np.mean(np.abs(x) > 1.0)) * 100
    if over > 1.0: raise SystemExit('หยุด: ยอดคลื่นเกินเต็มสเกลเกินร้อยละ 1 ' + f)
    if RNG: x = x[int(RNG[0] * SR):int(RNG[1] * SR)]
    if len(x) < SR // 25: raise SystemExit('หยุด: อ่านไฟล์ไม่ได้ ' + f)
    out = os.path.join(OUT, name + '.mp3'); info = {'src': f + '.wav', 'md5': h, 'src_dur': round(full, 2), 'over_pct': round(over, 3)}
    if kind == 'loop':
        L, cf = float(LL), 1.0; dur = len(x) / SR
        if not (3.5 <= L <= 14.0) or dur < L + cf + 1.0: raise SystemExit('หยุด: ไฟล์สั้นเกินสำหรับลูป %s %.2f' % (f, dur))
        bw = best_window(x, L, cf, 8 if dur >= L + cf + 4.5 else 1)
        if bw is None: raise SystemExit('หยุด: หาช่วงลูปไม่ได้ ' + f)
        sc, a = bw
        y, n, rho = loop_xf(x, a, L - 0.6, L, cf)
        g = norm_peak(padded(y), out); chk = loop_check(out, n)
        if chk['seam_step'] > chk['step_p99_9'] * 1.5 or chk['rms50_dev_at_seam_db'] > max(3.0, chk['rms50_dev_all_db'] + 0.5): raise SystemExit('หยุด: รอยต่อลูปไม่ผ่าน %s %r' % (name, chk))
        z = dec(out); d = round(len(z) / SR, 3); info.update(chk); info['win_dev_db'] = round(sc, 1); info['xf'] = round(float(rho), 3)
        META[name] = {'d': d, 'l': [PAD, round(PAD + n / SR, 5)]}
        note = 'ตัดช่วงวินาที %.2f ถึง %.2f (ช่วงที่ความดังนิ่งที่สุด) ทำลูปเฟดไขว้ภายในไฟล์ %.1f วินาที ลูปยาว %.3f วินาที' % (a + off, a + off + n / SR + cf, cf, n / SR)
    elif kind == 'click':
        # เสียงล้อกระทบรอยต่อราง 1 ครั้ง: ตัดตรงยอดเสียงกระทบที่อยู่เดี่ยว (ก่อนหน้า 2.08 วินาทีและหลัง 0.74 วินาทีไม่มีเสียงกระทบอื่น) เฟดเข้า 4 มิลลิวินาที เฟดออก 150 มิลลิวินาที
        y = fade(x, 4, 150); g = norm_peak(y, out); z = dec(out); d = round(len(z) / SR, 3)
        if not (0.2 <= d <= 0.6): raise SystemExit('หยุด: ความยาวผิด %s %.3f' % (name, d))
        pk_i = int(np.argmax(np.abs(y))); info['peak_at_ms'] = round(pk_i / SR * 1000, 1)
        if not (5 <= info['peak_at_ms'] <= 90): raise SystemExit('หยุด: ยอดเสียงกระทบไม่อยู่ต้นไฟล์ %r' % info)
        META[name] = {'d': d, 'l': None}
        note = 'ตัดช่วงวินาที %.3f ถึง %.3f (เสียงกระทบเดี่ยว 1 ครั้ง) ยาว %.3f วินาที' % (RNG[0], RNG[1], d)
    else:
        a, b = trim_rng(x, thr=0.02, pre_ms=10, post_ms=120); y = fade(seg(x, a, b), 5, 250 if RNG and RNG[1] < full - 0.05 else 60)
        g = norm_peak(y, out); z = dec(out); d = round(len(z) / SR, 3)
        if not (0.3 <= d <= 3.6): raise SystemExit('หยุด: ความยาวผิด %s %.3f' % (name, d))
        META[name] = {'d': d, 'l': None}
        note = 'ตัดช่วงวินาที %.2f ถึง %.2f ของไฟล์ ยาว %.3f วินาที' % (off + a, off + b, d)
    pk = float(np.abs(dec(out)).max())
    if not (0.84 <= pk <= 0.91): raise SystemExit('หยุด: ยอดเสียงไม่อยู่ในช่วง %s %.3f' % (f, pk))
    sz = os.path.getsize(out); META[name]['bytes'] = sz
    info.update({'d': d, 'pk': round(pk, 3), 'gain_db': round(float(20 * np.log10(g)), 1), 'kb': round(sz / 1024, 1), 'rms': round(float(20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-12)), 1)})
    META[name]['info'] = info
    m = FS[f]
    cr = 'Freesound เลขเสียง ' + f + ' ชื่อ ' + m[1] + ' ผู้บันทึก ' + m[0] + ' ใบอนุญาต ' + ('CC0 สาธารณสมบัติ' if m[2] == 'CC0' else 'CC BY 3.0 ให้เครดิตผู้บันทึก ' + m[0]) + ' เสียงบันทึกจริง จากชุดข้อมูล FSD50K ใช้เป็น' + use + ' (เลือกตามชื่อไฟล์ แล้วให้โมเดลฟังเสียงฟังทีละวินาทีและวัดคลื่นเสียง 18 ธ.ค. 2569) ' + note + ' ปรับระดับ %+.1f dB ไม่ดัดระดับเสียง รอบ 241' % info['gain_db']
    if re.search(r'undefined|NaN|null|"|บัตร|นิยาย', cr): raise SystemExit('หยุด: ข้อความต้องห้าม ' + name)
    CRED[name] = cr
    print(name, f, {k: info[k] for k in ('d', 'pk', 'gain_db', 'kb', 'rms')}, info.get('peak_at_ms', ''))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ครบ', len(META), 'ไฟล์ รวม', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม', round(sum(m['d'] for m in META.values()), 2), 'วินาที')
