#!/usr/bin/env python3
# รอบ 252: เสียงประจำของแต่ละชนิดในโลกปัจจุบัน (เสียงเก็บเข้ากระเป๋า เสียงหยิบออกมา และเสียงเคี้ยวตามชนิดอาหาร) จากชุดเสียงที่ผู้บงการส่งมา (ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว 12 ธ.ค. 2569)
# ใช้: python3 -I build_audio252.py โฟลเดอร์ไฟล์ต้นทาง(.ogg ที่แตกจากชุดเสียง)  -> เขียน snd/ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับรอบ 241 ถึง 249) และ snd/meta.json
# วิธีฟัง: ทุกไฟล์ต้นทางผ่านโมเดลฟังเสียง PANNs CNN14 มาแล้วในบัญชี tools/sound-catalog/life-in-nature (tags.jsonl) ใช้เฉพาะไฟล์ที่โมเดลได้ยินเป็นเสียงจับของ (ขยำ บด แตกเปรี๊ยะ ครูด โลหะกระทบ เคี้ยว)
#   ตัดทิ้ง: ไฟล์ที่โมเดลได้ยินเป็นคนพูด (getwater_boddle 54%) ดนตรีหรือกระดิ่ง (getgift) แก้วแตก (getglass) ยานพาหนะหรือปืน (getlunchable) นก (drawlunchable) สูดจมูก (drawgift)
#   และไฟล์สั้นหรือเบาจนโมเดลฟังไม่ออก (getapple drawapple getnut drawnut getcan drawcan getcup getfood getmeat getpaper gettowel drawbox drawbowl drawfish drawmeat drawpaper drawnapkin)
#   ไฟล์ซ้ำทุกไบต์ใช้ครั้งเดียว (eatmeat = eatfish, eatprotein_bar = eatchocolate_bar)
import sys, os, json, subprocess, hashlib
import numpy as np
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True)
CR = 'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็น%s ในโลกปัจจุบัน ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต %s รอบ 252'
# ชื่อในเกม ไฟล์ต้นทาง หน้าที่ (ไฟล์เดียว เล่นทั้งไฟล์หลังตัดความเงียบหัวท้าย)
ONE = [
 ('r_lnipetg_1', 'getpop', 'เสียงเก็บขวดพลาสติกเข้ากระเป๋า'), ('r_lnipetd_1', 'drawwater_boddle', 'เสียงหยิบขวดพลาสติกออกมาถือ'),
 ('r_lniglsd_1', 'drawenergy_drug', 'เสียงหยิบขวดแก้วเล็กออกมาถือ น้ำกระฉอกในขวด'),
 ('r_lnicang_1', 'getpop_can', 'เสียงเก็บกระป๋องเข้ากระเป๋า'), ('r_lnicand_1', 'drawopen_pop_can', 'เสียงหยิบกระป๋องโลหะออกมาถือ'),
 ('r_lnictn_1', 'drawjuce_box', 'เสียงจับกล่องเครื่องดื่มกระดาษ'), ('r_lnicup_1', 'drawcup', 'เสียงจับแก้วเครื่องดื่ม'),
 ('r_lnibox_1', 'getpackage', 'เสียงจับกล่องหรือถ้วยอาหารพลาสติก'),
 ('r_lnisnkg_1', 'getchips', 'เสียงเก็บซองขนมกรุบกรอบเข้ากระเป๋า'), ('r_lnisnkd_1', 'drawchips', 'เสียงหยิบซองขนมกรุบกรอบออกมา'),
 ('r_lnisbg_1', 'getpopcorn', 'เสียงเก็บซองเล็กหรือถุงขนมเข้ากระเป๋า'), ('r_lnisbd_1', 'drawpopcorn', 'เสียงหยิบซองเล็กหรือถุงขนมออกมา'),
 ('r_lnibarg_1', 'getprotein_bar', 'เสียงเก็บขนมแท่งในซองเข้ากระเป๋า'), ('r_lnibard_1', 'drawprotein_bar', 'เสียงหยิบขนมแท่งในซองออกมา'),
 ('r_lnibagg_1', 'getbag', 'เสียงเก็บของห่อถุงพลาสติกเข้ากระเป๋า'), ('r_lnibagd_1', 'drawbag', 'เสียงหยิบของห่อถุงพลาสติกออกมา'),
 ('r_lnimntg_1', 'getmint', 'เสียงเก็บลูกอมและหมากฝรั่งเข้ากระเป๋า'), ('r_lnimntd_1', 'drawmint', 'เสียงหยิบลูกอมและหมากฝรั่งออกมา'),
 ('r_lnippg_1', 'getnote', 'เสียงเก็บหนังสือพิมพ์และนิตยสารเข้ากระเป๋า'), ('r_lnippd_1', 'drawmap', 'เสียงหยิบหนังสือพิมพ์และนิตยสารออกมา'),
 ('r_lnifrg_1', 'getbanana', 'เสียงเก็บผลไม้ทั้งลูกเข้ากระเป๋า'), ('r_lnifrd_1', 'drawbanana', 'เสียงหยิบผลไม้ทั้งลูกออกมา'),
]
# เสียงเคี้ยว: ตัดคำที่ดังที่สุดจากเสียงกินต้นทาง ชนิดละ 3 คำ ยาวคำละ 0.55 วินาที (ตัวเคี้ยวเดิมของเกมเล่นคำละ 0.6 วินาที)
CHEW = [('chp', ['eatchips', 'eatchip'], 'ขนมกรุบกรอบ'), ('crk', ['eatcracker2', 'eatbiscuit', 'eatpretzel'], 'แครกเกอร์ บิสกิต และคุกกี้'), ('cho', ['eatchocolate_bar'], 'ช็อกโกแลตและขนมแท่ง'),
        ('nut', ['eatnut'], 'ถั่วและเมล็ด'), ('pop', ['eatpopcorn'], 'ป๊อปคอร์น'), ('cnd', ['eatcandy', 'eatmint'], 'ลูกอมและหมากฝรั่ง'), ('frt', ['eatbanana', 'eatmelon2'], 'ผลไม้'),
        ('brd', ['eatbanana_bread'], 'ขนมปังและเบเกอรี่'), ('met', ['eatmeat'], 'เนื้อ ไก่ และไส้กรอก')]
def load(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, n + '.ogg'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def env(x, w=441): f = x[:len(x) // w * w].reshape(-1, w); return 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-9)
def fade(y, a=0.004, b=0.04):
    y = y.copy(); na, nb = int(a * SR), min(int(b * SR), len(y) // 2); y[:na] *= np.linspace(0, 1, na); y[-nb:] *= np.linspace(1, 0, nb); return y
def enc(name, y, cred, info):
    pk = float(np.abs(y).max()); g = 0.708 / pk; y = np.clip(y * g, -1, 1)
    p = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', p], input=y.astype('<f8').tobytes(), check=True)
    b = open(p, 'rb').read(); d = len(y) / SR
    info.update(dict(d=round(d, 3), gain_db=round(20 * np.log10(g), 1), md5=hashlib.md5(b).hexdigest()))
    META[name] = {'d': round(d, 3), 'l': None, 'bytes': len(b), 'info': info}; CRED[name] = cred
META = {}; CRED = {}
for name, src, role in ONE:
    x = load(src); e = env(x); act = np.nonzero(e > e.max() - 35)[0]
    a, b = max(0, act[0] * 441 - int(.01 * SR)), min(len(x), (act[-1] + 1) * 441 + int(.03 * SR))
    y = fade(x[a:b]); s0, s1 = a / SR, b / SR
    enc(name, y, CR % (src, role, 'ตัดช่วงวินาที %.2f ถึง %.2f' % (s0, s1)), dict(src=src + '.ogg', cut=[round(s0, 2), round(s1, 2)]))
for code, srcs, role in CHEW:
    cands = []
    for src in srcs:
        x = load(src); e = env(x); thr = e.max() - 12
        for i in range(1, len(e) - 1):
            if e[i] >= thr and e[i] >= e[i - 1] and e[i] >= e[i + 1]: cands.append((e[i], src, i * 441))
    cands.sort(reverse=True); pick = []
    for v, src, p in cands:
        if any(s == src and abs(p - q) < int(.7 * SR) for _, s, q in pick): continue
        pick.append((v, src, p))
        if len(pick) == 3: break
    for k, (v, src, p) in enumerate(sorted(pick, key=lambda t: (t[1], t[2]))):
        x = load(src); a = max(0, p - int(.06 * SR)); y = x[a:a + int(.55 * SR)]
        if len(y) < int(.3 * SR): raise SystemExit('หยุด: คำเคี้ยวสั้นเกิน ' + src)
        y = fade(y, .004, .12); n = 'r_lnich%s_%d' % (code, k + 1)
        enc(n, y, CR % (src, 'เสียงเคี้ยว' + role + ' คำที่ %d' % (k + 1), 'ตัดช่วงวินาที %.2f ถึง %.2f' % (a / SR, (a + len(y)) / SR)), dict(src=src + '.ogg', cut=[round(a / SR, 2), round((a + len(y)) / SR, 2)]))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ไฟล์', len(META), 'รวม', round(sum(m['d'] for m in META.values()), 1), 'วินาที', sum(m['bytes'] for m in META.values()), 'ไบต์')
