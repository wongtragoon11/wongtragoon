#!/usr/bin/env python3
# รอบ 260: เสียงท่าทางของคนในโลกปัจจุบัน 14 ไฟล์ (หัวเราะ หาว ไอ จาม ถอนหายใจ แยกเสียงผู้ชายและผู้หญิง ปรบมือ ตด เรอ ดีดนิ้ว ใช้เสียงเดียว)
# ตกใจ กรีดร้อง กระแอม ร้องไห้ หัวเราะคิกคัก สะอึก กรน ผิวปาก ไม่มี เพราะโมเดลฟังแล้วป้ายไม่ตรง แยกเพศไม่ได้ หรือคลังไม่มีเสียงคนจริง (ผลอยู่ใน docs/rules/modern-world-add-r260.md) เสียงบันทึกจริงจากชุดข้อมูล FSD50K
# คัดลอกวิธีตัดจาก build252/build_audio252.py (หาช่วงที่มีเสียงจากความดังทีละ 10 มิลลิวินาที ตัดหัวท้าย ค่อยๆ ดังและค่อยๆ เบา ยอด 0.708 mp3 64k เสียงเดียว)
# ผลฟังของโมเดลฟังเสียง PANNs Cnn14 (tools/tests-r209/build260/listen260.py) อยู่ในหัวตาราง LIST และในรายงานรอบ 260
# ใช้: python3 -I build_audio260.py โฟลเดอร์ต้นทาง (มีไฟล์ FS/เลขเสียง.wav ดึงจาก huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/dev หรือ clips/eval)
import sys, os, json, subprocess, hashlib
import numpy as np
SRC = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'snd'); SR = 44100
FSD = 'ชุดข้อมูล FSD50K (Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f'
# [ชื่อในเกม, เลขเสียง, ที่เก็บ dev/eval, ชื่อไฟล์ต้นฉบับ, ผู้บันทึก, ใบอนุญาต, หน้าที่, ยาวไม่เกิน (วินาที), ผลฟังของโมเดล (ป้ายที่ได้คะแนนสูงสุด)]
LIST = [
 ('r_mwemlm_1', '119459', 'dev', 'Male Laughter.wav', 'Eneasz', 'CC0', 'ผู้ชายหัวเราะ', 3.0, 'Snicker 0.57 Laughter 0.42 Chuckle 0.26'),
 ('r_mwemlf_1', '93775', 'dev', 'Female Laugh.wav', 'rdneubauer', 'CC0', 'ผู้หญิงหัวเราะ', 3.0, 'Laughter 0.39 Chuckle 0.25 Speech 0.21'),
 ('r_mwemym_1', '240139', 'dev', 'Yawn (Male).wav', 'Fortyseven203', 'CC0', 'ผู้ชายหาว', 2.6, 'Gasp 0.64 Groan 0.14 Sigh 0.12 (คลังป้ายของโมเดลไม่มีป้ายหาว)'),
 ('r_mwemyf_1', '371301', 'dev', 'B9_yawning.mp3', 'Iamgiorgio', 'CC0', 'ผู้หญิงหาว', 2.6, 'Gasp 0.39 Sigh 0.31 Speech 0.12 (คลังป้ายของโมเดลไม่มีป้ายหาว)'),
 ('r_mwemcm_1', '399624', 'dev', 'Man Coughing #2.MP3', 'SoundsForHim', 'CC0', 'ผู้ชายไอ', 1.6, 'Cough 0.64 Throat clearing 0.17 (เลขเสียง 393733 และ 87411 ตัดแล้วป้าย Throat clearing นำ คัดออก)'),
 ('r_mwemcf_1', '87412', 'dev', 'woman cough.wav', 'bowlingballout', 'CC0', 'ผู้หญิงไอ', 1.6, 'Cough 0.61 Throat clearing 0.16'),
 ('r_mwemsm_1', '254884', 'dev', 'Man sneezing', 'jmayoff', 'CC0', 'ผู้ชายจาม', 1.6, 'Sneeze 0.89 Speech 0.13 (เลขเสียง 413715 ตัดแล้วป้าย Speech นำ คัดออก)'),
 ('r_mwemsf_1', '150231', 'eval', 'Female Sneeze', 'domvoice', 'CC0', 'ผู้หญิงจาม', 1.4, 'Sneeze 0.96 Speech 0.24'),
 ('r_mwemhm_1', '417750', 'dev', 'Sad male sigh :(', 'pfranzen', 'CC BY 3.0', 'ผู้ชายถอนหายใจ', 2.2, 'Sigh 0.50 Male speech 0.08'),
 ('r_mwemhf_1', '318089', 'dev', 'Sigh_3_Female', 'Drkvixn91', 'CC0', 'ผู้หญิงถอนหายใจ', 2.0, 'Sigh 0.77 Breathing 0.09'),
 ('r_mwempn_1', '347231', 'dev', 'clap.wav', 'BraveFrog', 'CC0', 'ปรบมือ (ตัดเสียงปรบมือจริงครั้งเดียว เรียงเป็น 4 ครั้งห่างกันราว 0.29 วินาที)', 1.5, 'Clapping 0.63 หลังเรียง 4 ครั้ง'),
 ('r_mwemfn_1', '177050', 'dev', 'Fart.wav', 'smokenweewALT', 'CC0', 'ตด', 2.0, 'Fart 0.88 (เลขเสียง 83093 ป้าย Fart เท่ากับ Vehicle และ 435267 ป้าย Animal นำ คัดออก)'),
 ('r_mwembn_1', '114585', 'eval', 'Burp.aif', 'soundclown', 'CC0', 'เรอ', 2.0, 'Burping 0.91 (เลขเสียง 218048 ป้าย Grunt นำ คัดออก)'),
 ('r_mwemnn_1', '272174', 'eval', 'Clear Finger Snap', 'Unicornaphobist', 'CC0', 'ดีดนิ้ว (ตัดเสียงดีดนิ้วจริงครั้งเดียว เรียงเป็น 3 ครั้งห่างกัน 0.42 วินาที)', 1.2, 'Finger snapping 0.89 หลังเรียง 3 ครั้ง (ครั้งเดียว 0.08 ไม่ชัด ไฟล์ดีดนิ้วอื่น 6 ไฟล์ ป้าย Tick หรือ Slap นำ คัดออก)'),
]
def load(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, 'FS', n + '.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def env(x, w=441): f = x[:len(x) // w * w].reshape(-1, w); return 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-9)
def fade(y, a=0.004, b=0.04):
    y = y.copy(); na, nb = int(a * SR), min(int(b * SR), len(y) // 2); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
META = {}; CRED = {}
def enc(name, y, cred, info):
    pk = float(np.abs(y).max()); g = 0.708 / pk; y = np.clip(y * g, -1, 1)
    p = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', p], input=y.astype('<f8').tobytes(), check=True)
    b = open(p, 'rb').read(); d = len(y) / SR
    info.update(dict(d=round(d, 3), gain_db=round(20 * np.log10(g), 1), md5=hashlib.md5(b).hexdigest()))
    META[name] = {'d': round(d, 3), 'l': None, 'bytes': len(b), 'info': info}; CRED[name] = cred
for name, fid, part, fn, who, lic, role, mx, heard in LIST:
    x = load(fid); e = env(x); act = np.nonzero(e > e.max() - 35)[0]
    a, b = max(0, act[0] * 441 - int(.01 * SR)), min(len(x), (act[-1] + 1) * 441 + int(.03 * SR))
    if name == 'r_mwempn_1':  # ปรบมือครั้งเดียวในต้นฉบับ ตัดช่วงตบมือแล้ววางซ้ำ 4 ครั้ง ความดังต่างกันเล็กน้อยแบบมือคนจริง
        pk = int(np.argmax(np.abs(x))); c0, c1 = max(0, pk - int(.01 * SR)), min(len(x), pk + int(.22 * SR)); one = fade(x[c0:c1], .002, .06)
        T = [0, .29, .57, .87]; G = [1, .9, .96, .88]; y = np.zeros(int((T[-1] + .25) * SR))
        for t, gg in zip(T, G): s = int(t * SR); y[s:s + len(one)] += one[:len(y) - s] * gg
        y = fade(y); s0, s1 = c0 / SR, c1 / SR
    elif name == 'r_mwemnn_1':  # ดีดนิ้วครั้งเดียวในต้นฉบับ ตัดช่วงดีดแล้ววางซ้ำ 3 ครั้ง (วิธีเดียวกับปรบมือ)
        pk = int(np.argmax(np.abs(x))); c0, c1 = max(0, pk - int(.01 * SR)), min(len(x), pk + int(.18 * SR)); one = fade(x[c0:c1], .002, .05)
        T = [0, .42, .84]; G = [1, .92, .97]; y = np.zeros(int((T[-1] + .22) * SR))
        for t, gg in zip(T, G): s = int(t * SR); y[s:s + len(one)] += one[:len(y) - s] * gg
        y = fade(y); s0, s1 = c0 / SR, c1 / SR
    else:
        if (b - a) / SR > mx:  # ยาวเกิน เลือกช่วงที่ดังรวมมากที่สุดยาวเท่าที่กำหนด แล้วเลื่อนจุดตัดท้ายไปตรงที่เบาที่สุดในช่วงท้าย
            n = int(mx * SR); w = x[a:b] ** 2; cs = np.concatenate([[0], np.cumsum(w)]); k = int(np.argmax(cs[n:] - cs[:-n])); a, b = a + k, a + k + n
            tail = env(x[b - int(.4 * SR):b]); b = b - int(.4 * SR) + int(np.argmin(tail)) * 441 + 441
        y = fade(x[a:b], .004, .12 if (b - a) / SR >= mx - .05 else .04); s0, s1 = a / SR, b / SR
    lt = 'ใบอนุญาต CC0 สาธารณสมบัติ' if lic == 'CC0' else 'ใบอนุญาต CC BY 3.0 (ให้เครดิตผู้บันทึก %s)' % who
    cred = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s %s เสียงบันทึกจริง ใช้เป็นเสียง%s ในเมนูท่าทางและเสียงของโลกปัจจุบัน ดึงจาก%s ไฟล์ clips/%s/%s.wav ตัดช่วงวินาที %.2f ถึง %.2f รอบ 260' % (fid, fn.replace('"', ''), who, lt, role, FSD, part, fid, s0, s1)
    enc(name, y, cred, dict(src='clips/%s/%s.wav' % (part, fid), cut=[round(s0, 2), round(s1, 2)], heard=heard))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for k in sorted(META): print(k, META[k]['d'], 'วินาที', META[k]['bytes'], 'ไบต์', META[k]['info']['cut'])
