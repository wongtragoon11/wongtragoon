#!/usr/bin/env python3
# รอบ 261: เสียงนั่งพื้น ลุก และขยับตัวตอนนั่ง จากชุดเสียงที่ผู้บงการส่งมา (ผู้บงการสั่ง 21 ธ.ค. 2569 15:29 ถึง 15:31 ให้ใช้เสียงของเกมต้นแบบรอบ 222 ห้ามมั่ว)
# เสียงนั่ง = เสียงตัวละครทรุดลงกับพื้นของพื้นชนิดนั้น (ไฟล์ <พื้น>fall ในชุดเสียง ผู้บงการบอกว่าคือเสียงตัวละครล้มตอนพลังงานหมด ไฟล์ shortgrassfall เป็นเสียงเดียวกับ corpo_caindo ที่แปลว่าร่างล้มลง)
#   พื้นที่ไม่มีไฟล์ fall ของตัวเองใช้ไฟล์ fall ของพื้นวัสดุเดียวกัน (concrete1 concrete13 ใช้ concrete / cement2 ใช้ cement / hardwood1 ใช้ hardwood / metal1 ใช้ metal / wood1 ใช้ wood)
#   กระเบื้อง (tile tile1 tile2) ไม่มีไฟล์ fall ในชุดเลย ใช้ marble (พื้นแข็งเรียบผิวหิน ใกล้กระเบื้องที่สุด) / เสื่อ (mat) ไม่มี fall ใช้ carpet (พื้นนุ่มปูพื้น)
# เสียงลุก = levantar (ภาษาโปรตุเกส แปลว่าลุกขึ้น คู่กับ sentar ที่แปลว่านั่ง) / เสียงขยับตัว = bodymove1 ถึง 5
# ความดัง: เสียงทรุดลงใช้ตัวคูณเดียวกับที่ทำให้เสียงก้าวของพื้นต้นทางเป็น -22.5 dB (วิธีวัดของรอบ 226 ค่าสูงสุดของ RMS ช่วง 50 มิลลิวินาที เฉลี่ยทุกก้าว)
#   จึงดังเทียบกับเสียงก้าวเท่ากับในชุดเสียง ถ้ายอดเกิน 0.89 ลดลงให้ยอด 0.89 (กันเสียงแตก) / เสียงลุก -22.5 dB เท่าเสียงก้าว / เสียงขยับตัว -28 dB เบากว่าก้าว
# ตัดเฉพาะช่วงเงียบหัวท้าย ค่อยๆ ดัง 3 มิลลิวินาที ค่อยๆ เบา 60 มิลลิวินาที ไม่ดัดระดับเสียง ไม่ยืดเวลา เข้ารหัส MP3 64 กิโลบิต โมโน 44.1 kHz (เหมือนรอบ 226 และ 260)
# ใช้: python3 -I build_audio261.py ไฟล์ZIPชุดเสียง   (ไฟล์ในชุดเป็นข้อมูลที่ไม่น่าเชื่อถือ อ่านด้วย zipfile และ ffmpeg อย่างเดียว ไม่รันอะไรจากในชุด)
import sys, os, re, io, json, zipfile, subprocess, hashlib
import numpy as np
ZIP = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'snd'); SR = 44100
os.makedirs(OUT, exist_ok=True)
Z = zipfile.ZipFile(ZIP); NM = {n.rsplit('/', 1)[-1]: n for n in Z.namelist() if n.lower().endswith('.ogg')}
def dec(name):
    b = Z.read(NM[name + '.ogg'])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=b, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64), hashlib.md5(b).hexdigest()
def loud(x, win=0.05):
    w = int(SR * win)
    if len(x) < w: return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2])); return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))
db = lambda v: 20 * np.log10(max(v, 1e-12))
def env(x, w=220): n = len(x) // w; return np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1))
def trim(x):
    e = env(x); thr = e.max() * 10 ** (-40 / 20); act = np.nonzero(e > thr)[0]
    a = max(0, act[0] * 220 - int(.010 * SR)); b = min(len(x), (act[-1] + 1) * 220 + int(.060 * SR)); y = x[a:b].copy()
    fi, fo = int(.003 * SR), min(len(y) // 2, int(.060 * SR)); y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo)
    return y, a / SR, b / SR
def enc(y, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', path], input=np.clip(y, -1, 1).astype('<f8').tobytes(), check=True)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def stepGain(ground):  # ตัวคูณที่ทำให้เสียงก้าวของพื้นนี้ในชุดเสียงเป็น -22.5 dB (เฉลี่ยทุกก้าว)
    L = sorted(k[:-4] for k in NM if re.fullmatch(re.escape(ground) + r'step\d+\.ogg', k))
    if len(L) < 3: raise SystemExit('หยุด: พื้น %s มีไฟล์ก้าวไม่ถึง 3 ไฟล์' % ground)
    g = [(-22.5 - db(loud(dec(n)[0]))) for n in L]; return float(np.mean(g)), len(L)
# [ชื่อในเกม, ไฟล์ต้นทาง, พื้นที่ใช้วัดเสียงก้าว, หน้าที่, ชุดเสียงเท้าในเกมที่ใช้ไฟล์นี้]
SIT = [('r_mwzsit_1', 'concretefall', 'concrete', 'คอนกรีต', 'm5con1 m5con2 m5con10'),
       ('r_mwzsit_2', 'concrete3fall', 'concrete3', 'คอนกรีต แบบ 4', 'm5con4'),
       ('r_mwzsit_3', 'concrete4fall', 'concrete4', 'คอนกรีต แบบ 5', 'm5con5'),
       ('r_mwzsit_4', 'concrete5fall', 'concrete5', 'คอนกรีต แบบ 6', 'm5con6'),
       ('r_mwzsit_5', 'cementfall', 'cement', 'ปูนซีเมนต์', 'm5cem'),
       ('r_mwzsit_6', 'shortgrassfall', 'shortgrass', 'หญ้าสั้น', 'm5sgr'),
       ('r_mwzsit_7', 'gravelfall', 'gravel', 'กรวด', 'm5grv'),
       ('r_mwzsit_8', 'marblefall', 'marble', 'กระเบื้องและพื้นหินเรียบ', 'm5til1 m5til2 m5til3'),
       ('r_mwzsit_9', 'hardwoodfall', 'hardwood', 'ไม้เนื้อแข็ง', 'm5hwd'),
       ('r_mwzsit_10', 'metalfall', 'metal', 'โลหะ', 'm5met'),
       ('r_mwzsit_11', 'carpet2fall', 'carpet2', 'พรม', 'm5crp'),
       ('r_mwzsit_12', 'woodfall', 'wood', 'ไม้', 'm5wod'),
       ('r_mwzsit_13', 'deckfall', 'deck', 'ไม้ระเบียง', 'm5dek'),
       ('r_mwzsit_14', 'carpetfall', 'carpet', 'เสื่อและพื้นนุ่ม', 'm5mat')]
OTH = [('r_mwzup_1', 'levantar', -22.5, 'เสียงลุกขึ้นยืนจากการนั่งกับพื้น')] + [('r_mwzbm_%d' % i, 'bodymove%d' % i, -28.0, 'เสียงขยับตัวตอนนั่งอยู่กับพื้นแล้วกดลูกศร (ยังไม่ลุก)') for i in range(1, 6)]
META = {}; CRED = {}; TOT = 0.0; seen = {}
OK = 'ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต'
def put(name, src, y, s0, s1, gain_db, note, cred_mid, h):
    global TOT
    if h in seen: raise SystemExit('หยุด: ไฟล์ต้นทางซ้ำ ' + src + ' กับ ' + seen[h])
    seen[h] = src; p = os.path.join(OUT, name + '.mp3'); z = enc(y, p)
    for _ in range(6):  # MP3 ทำให้ยอดของเสียงกระทบแรงสูงขึ้นหลังถอดรหัส ลดตัวคูณจนยอดหลังถอดรหัสไม่เกิน 0.89
        pz = float(np.abs(z).max())
        if pz <= 0.89: break
        k = 0.87 / pz; y = y * k; gain_db += db(k); note = note or ' (ยอดหลังเข้ารหัสเกิน ลดลงให้ยอดไม่เกิน 0.89)'; z = enc(y, p)
    b = open(p, 'rb').read(); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
    if pk > 0.9 or d <= 0.05 or not (1000 < len(b) < 130000): raise SystemExit('หยุด: ไฟล์ออกผิด %s ยอด %.2f ยาว %.2f ไบต์ %d' % (name, pk, d, len(b)))
    TOT += d
    cred = 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s %s %s ตัดช่วงเงียบหัวท้าย (วินาทีที่ %.2f ถึง %.2f) ยาว %.3f วินาที ปรับความดัง %+.1f dB%s ไม่ดัดระดับเสียง รอบ 261' % (src, cred_mid, OK, s0, s1, d, gain_db, note)
    if '"' in cred or re.search(r'undefined|NaN|null|บัตร', cred): raise SystemExit('หยุด: ที่มาผิดรูป ' + name)
    META[name] = {'d': d, 'l': None, 'bytes': len(b), 'info': {'src': src, 'md5': h, 'cut': [round(s0, 2), round(s1, 2)], 'gain_db': round(gain_db, 1), 'peak': round(pk, 3), 'loud': round(db(loud(z)), 1)}}; CRED[name] = cred
for name, src, ground, mat, sets in SIT:
    x, h = dec(src); y, s0, s1 = trim(x); g, n = stepGain(ground); note = ''
    if float(np.abs(y).max()) * 10 ** (g / 20) > 0.89: g2 = db(0.89 / float(np.abs(y).max())); note = ' (ตัวคูณของเสียงก้าว %+.1f dB ทำให้ยอดเกิน ลดลงให้ยอด 0.89)' % g; g = g2
    put(name, src, y * 10 ** (g / 20), s0, s1, g, note, 'ใช้เป็นเสียงตัวละครทรุดลงนั่งกับพื้น%s ตอนกดปุ่ม Z ในโลกปัจจุบัน (ชุดเสียงเท้า %s ความดังเทียบกับเสียงก้าวบน%s %d ไฟล์ของชุดเดียวกันเท่ากับในชุดเสียง)' % (mat, sets, ground, n), h)
for name, src, tgt, role in OTH:
    x, h = dec(src); y, s0, s1 = trim(x); g = tgt - db(loud(y)); note = ''
    if float(np.abs(y).max()) * 10 ** (g / 20) > 0.89: g = db(0.89 / float(np.abs(y).max())); note = ' (ยอดเกิน ลดลงให้ยอด 0.89)'
    put(name, src, y * 10 ** (g / 20), s0, s1, g, note, 'ใช้เป็น%s ในโลกปัจจุบัน (ความดัง %.1f dB)' % (role, tgt), h)
# ---------- เมนูท่าทาง X (ผู้บงการสั่ง 15:50 ให้ใช้เสียงในชุดเสียงที่ส่งมาทั้งหมด ตดดังและได้ยินไกลเท่าท่าอื่น) ----------
# ท่าทางของคนชุด social 1 ถึง 25 แยกผู้ชายผู้หญิง ชื่อจริงของแต่ละท่าดูจากไฟล์ที่ซ้ำทุกไบต์ในบัญชี tools/sound-catalog/pack-r222/catalog.tsv (เช่น social9_m = yawn_m)
# ไม่ใช้ social14 (cough_in_discuss) เพราะโมเดลฟังเสียงผู้ชายได้ เรอ 91% ไม่ตรงชื่อ (กฎ 222.13 ตัวเลือกต้องตรงประเภทตามชื่อไฟล์)
# risada2 risada5 (หัวเราะ ภาษาโปรตุเกส) ความถี่เสียงกลาง 444 และ 471 Hz เป็นเสียงผู้หญิง ใช้เฉพาะตัวละครผู้หญิง / ท่าที่ไฟล์ผู้ชายกับผู้หญิงซ้ำทุกไบต์ใช้ไฟล์เดียว (n)
# ความดังทุกไฟล์เท่ากัน -14 dB (ค่าสูงสุดของ RMS ช่วง 50 มิลลิวินาที) ยอดไม่เกิน 0.89 ไม่ตัดเนื้อเสียง
SOC = [('01', 'บิดขี้เกียจ', 'ruscle_and_stretch_m', 'ruscle_and_stretch_f'), ('02', 'เรอ', 'burp_m', 'burp_f'), ('03', 'ครางออกแรง', 'grone_with_effert_m', 'grone_with_effert__f'),
       ('04', 'กระแอม', 'clearing_throat_m', 'clearing_throat_f'), ('05', 'สูดหายใจเฮือก', 'gasp_m', 'gasp_f'), ('06', 'เกาหัว', 'itch_hair_m', 'itch_hair_f'),
       ('07', 'ตบเบาๆ', 'pat_m', 'pat_f'), ('08', 'จุ๊ๆ ให้เงียบ', 'shush_m', 'shush_f'), ('09', 'หาว', 'yawn_m', 'yawn_f'), ('10', 'ถอนหายใจ', 'sigh_m', 'sigh_f'),
       ('11', 'ไอติดๆ กัน', 'coughing_fit_m', 'coughing_fit_f'), ('12', 'ทำเสียงขยะแขยง', 'gag_in_discuss_m', 'gag_in_discuss_f'), ('13', 'ผิวปาก', 'whistle_m', 'whistle_f'),
       ('15', 'ตกใจ', 'surprised_m', 'surprised_f'), ('16', 'ตบตัว', 'hit_body_m', 'hit_body_f'), ('17', 'หัวเราะ แบบ 1', 'laugh1_m', 'laugh1_f'),
       ('18', 'หัวเราะ แบบ 2', 'laugh2_m', 'laugh2_f'), ('19', 'หัวเราะ แบบ 3', 'laugh3_m', 'laugh3_f'), ('20', 'ฮึดฮัด', 'grunt_m', 'grunt_f'),
       ('21', 'หอบเหนื่อย', 'tired_breath_m', 'tired_breath_f'), ('22', 'กัดฟันโกรธ', 'clenched_teath_anger_m', 'clenched_teath_anger_f'),
       ('23', 'ครางเจ็บปวด', 'grone_in_pain_m', 'grone_in_pain_f'), ('24', 'ถอนหายใจโล่งอก', 'releaved_sigh_m', 'releaved_sigh_f'), ('25', 'หัวเราะชั่วร้าย', 'eavil_laugh_m', 'eavil_laugh_f')]
EXT = [('26', 'หัวเราะ แบบ 4', 'f', ['risada2']), ('27', 'หัวเราะ แบบ 5', 'f', ['risada5']), ('28', 'ตด', 'n', ['peido1', 'peido2', 'peido3']), ('29', 'ดีดนิ้ว', 'n', ['fingersnap']),
       ('30', 'จูบ', 'n', ['beijo1', 'beijo2']), ('31', 'ตบหน้า', 'n', ['bofetada']), ('32', 'กรน', 'n', ['snore', 'roncar2', 'roncar3', 'roncar4', 'roncar6', 'roncar7', 'roncar8'])]
SEX = {'m': 'ผู้ชาย', 'f': 'ผู้หญิง', 'n': 'เสียงเดียวทั้งสองเพศ'}
EMO = []  # [รหัสท่า, ชื่อ, เพศ, จำนวนไฟล์]
def socPut(code, nm, g, srcs):
    for i, src in enumerate(srcs, 1):
        x, h = dec(src); y, s0, s1 = trim(x); gg = -14.0 - db(loud(y)); note = ''
        if float(np.abs(y).max()) * 10 ** (gg / 20) > 0.89: gg = db(0.89 / float(np.abs(y).max())); note = ' (ยอดเกิน ลดลงให้ยอด 0.89)'
        put('r_mwso%s%s_%d' % (code, g, i), src, y * 10 ** (gg / 20), s0, s1, gg, note, 'ใช้เป็นเสียงท่า%s %s ในเมนูท่าทางและเสียงของโลกปัจจุบัน (ความดังทุกท่าเท่ากัน -14 dB)' % (nm, SEX[g]), h)
    EMO.append([code, nm, g, len(srcs)])
for code, nm, sm, sf in SOC:
    hm = hashlib.md5(Z.read(NM[sm + '.ogg'])).hexdigest(); hf = hashlib.md5(Z.read(NM[sf + '.ogg'])).hexdigest()
    if hm == hf: socPut(code, nm, 'n', [sm])
    else: socPut(code, nm, 'm', [sm]); socPut(code, nm, 'f', [sf])
for code, nm, g, srcs in EXT: socPut(code, nm, g, srcs)
# ---------- เสียงแป้นพิมพ์จริง (ผู้บงการสั่ง 15:46) key1 ถึง key10 = กดแป้นตัวอักษร keyspace = แป้นเว้นวรรค keydelete = แป้นลบ keyreturn = แป้น Enter ----------
for i in range(1, 11):
    x, h = dec('key%d' % i); y, s0, s1 = trim(x); gg = -20.0 - db(loud(y))
    if float(np.abs(y).max()) * 10 ** (gg / 20) > 0.89: gg = db(0.89 / float(np.abs(y).max()))
    put('r_kbkey_%d' % i, 'key%d' % i, y * 10 ** (gg / 20), s0, s1, gg, '', 'ใช้เป็นเสียงกดแป้นพิมพ์ตอนพิมพ์ในช่องพิมพ์ทุกช่อง และเสียงพิมพ์ที่คนรอบตัวได้ยินในโลกปัจจุบัน (ความดัง -20 dB)', h)
for nm, src, role in (('r_kbspc_1', 'keyspace', 'แป้นเว้นวรรค'), ('r_kbdel_1', 'keydelete', 'แป้นลบ'), ('r_kbret_1', 'keyreturn', 'แป้น Enter')):
    x, h = dec(src); y, s0, s1 = trim(x); gg = -20.0 - db(loud(y))
    if float(np.abs(y).max()) * 10 ** (gg / 20) > 0.89: gg = db(0.89 / float(np.abs(y).max()))
    put(nm, src, y * 10 ** (gg / 20), s0, s1, gg, '', 'ใช้เป็นเสียงกด%sตอนพิมพ์ในช่องพิมพ์ (ความดัง -20 dB)' % role, h)
json.dump(EMO, open(os.path.join(OUT, 'emo.json'), 'w', encoding='utf8'), ensure_ascii=False)
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for k in sorted(META, key=lambda s: (s.split('_')[1], int(s.split('_')[2]))): i = META[k]['info']; print(k, i['src'], META[k]['d'], 'วินาที', META[k]['bytes'], 'ไบต์ ยอด', i['peak'], 'ดัง', i['loud'], 'dB คูณ', i['gain_db'])
print('รวม', len(META), 'ไฟล์ ยาว %.1f วินาที ขนาด %d ไบต์' % (TOT, sum(m['bytes'] for m in META.values())))
