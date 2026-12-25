#!/usr/bin/env python3
# รอบ 322: เสียงรถไฟฟ้า ประตูร้านสะดวกซื้อ และไฟเลี้ยว ที่ผู้บงการเลือกเองจากหน้าฟัง 25 ธ.ค. 2569 18:30 (รถไฟฟ้าออกเลือก 2 เสียง ข้างในกับข้างนอก)
# ใช้: python3 -I build_audio322.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.ogg หรือ .wav)  -> เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps แบบเดียวกับเสียงอื่นในเกม)
# ฟังก์ชันคัดลอกจาก build318/build_audio318.py ไม่ดัดระดับเสียง ไม่ดัดความเร็ว ไม่สังเคราะห์ ไม่ผสมเสียงต่างไฟล์ ทำได้แค่ตัดช่วง ตัดเสียงทุ้มต่ำที่ลำโพงเล่นไม่ได้ เฟดหัวท้าย ทำลูปเฟดไขว้ในไฟล์เดียวกัน และปรับความดัง
import sys, os, json, subprocess, hashlib, glob
import numpy as np
SR = 44100; D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, 'snd'); os.makedirs(OUT, exist_ok=True); PAD = .1
# ยอดคลื่นที่ตั้งเองให้ดังใกล้เสียงเดิมของหน้าที่เดียวกัน (กริ่งเดิมดังสุด -22 dB ประตูเดิม -20.8 dB จากทะเบียนเสียง) ที่เหลือยอด .88
TGT = {'r_mwchime_1': .34, 'r_mwsdoor_1': .54}
LIC = {'CC0': 'CC0 สาธารณสมบัติ', 'BY4': 'CC BY 4.0'}
CR = 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง ดึงไฟล์ฟังตัวอย่างคุณภาพสูงจาก cdn.freesound.org ใช้เป็น%s ผู้บงการฟังแล้วเลือกเอง 25 ธ.ค. 2569 ตัดช่วงวินาที %.2f ถึง %.2f%s ปรับระดับ %+.1f dB รอบ 322'
def run(a, inp=None): return subprocess.run(a, input=inp, capture_output=True, check=True).stdout
def dec(p, a=None, d=None, hp=0):
    c = ['ffmpeg', '-v', 'error'] + (['-ss', '%.4f' % a] if a else []) + (['-t', '%.4f' % d] if d else []) + ['-i', p] + (['-af', 'highpass=f=%d' % hp] if hp else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(run(c), np.float32).astype(np.float64)
def enc(y, p): run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', p], np.clip(y, -1, 1).astype('<f8').tobytes())
def fade(y, a, b):
    y = y.copy(); na, nb = max(1, int(a * SR)), max(1, min(int(b * SR), len(y) - 1)); y[:na] *= np.sin(np.linspace(0, np.pi / 2, na)) ** 2; y[-nb:] *= np.cos(np.linspace(0, np.pi / 2, nb)) ** 2; return y
def norm_peak(y, path, lo=0.80, hi=0.93, tgt=0.88):
    g = tgt / max(float(np.abs(y).max()), 1e-9); gt = g; y = y * g
    for i in range(16):
        enc(y, path); pz = float(np.abs(dec(path)).max())
        if lo <= pz <= hi: return gt
        k = (tgt / max(pz, 1e-9)) ** (.7 if i > 4 else 1); y = y * k; gt *= k
    raise SystemExit('หยุด: ปรับยอดไม่เข้าช่วง ' + path)
# ลูปในไฟล์เดียวกัน: ท้ายช่วงลูปเฟดไขว้เข้ากับเสียงก่อนจุดเริ่มลูป วนแล้วต่อกันสนิท
def loop_in(y, a, b, cf):
    y = y.copy(); ia, ib, n = int(a * SR), int(b * SR), int(cf * SR); t = np.linspace(0, np.pi / 2, n); y[ib - n:ib] = y[ib - n:ib] * np.cos(t) + y[ia - n:ia] * np.sin(t); return y
# [ชื่อในเกม, เลขเสียง, ชื่อเสียง, ผู้บันทึก, ใบอนุญาต, หน้าที่, เริ่ม, ยาว, ตัดทุ้ม, เฟดหน้า, เฟดหลัง, ลูป (เริ่ม จบ เฟดไขว้) หรือ None]
LIST = [
 ('r_mwrarr_1', '341204', 'train arrive fast 1', 'Yoyodaman234', 'CC0', 'เสียงรถไฟฟ้าเข้าสถานี คนที่สถานีได้ยิน รถหยุดสนิทที่วินาที 15.2 ของไฟล์', 16.0, 16.0, 70, 2.5, .5, None),
 ('r_mwrlvo_1', '87317', 'Skytrain Acceleration FS.wav', 'Sailor55', 'BY4', 'เสียงรถไฟฟ้าออกจากสถานี คนข้างนอกได้ยิน', 7.0, 15.6, 60, .06, .02, (12.0, 15.1, .6)),
 ('r_mwrlvi_1', '38732', 'bart departure.wav', 'shimsewn (ชื่อเดิม metamorphmuses)', 'BY4', 'เสียงรถไฟฟ้าออกจากสถานี คนที่นั่งข้างในได้ยิน', 4.6, 14.0, 60, .3, 2.0, None),
 ('r_mwrdcl_1', '221268', 'Bangkok Skytrain BTS', 'tonant', 'BY4', 'เสียงเตือนแล้วประตูรถไฟฟ้าปิด ประตูปิดสนิทที่วินาที 4.8 ของไฟล์', 120.6, 5.15, 160, .15, .3, None),
 ('r_mwrin_1', '221268', 'Bangkok Skytrain BTS', 'tonant', 'BY4', 'ลูปเสียงในตู้รถไฟฟ้าตอนวิ่ง', 252.0, 11.2, 110, .02, .02, (1.1, 11.1, 1.0)),
 ('r_mwchime_1', '212114', 'Shop Door Chime', 'Taira Komori', 'BY4', 'กริ่งประตูร้านสะดวกซื้อตอนมีคนเดินเข้า', .04, 2.95, 200, .004, .5, None),
 ('r_mwsdoor_1', '419466', 'Automatic sliding door', '14G_Panska_Vagnerova_Adela', 'CC0', 'ประตูกระจกอัตโนมัติของร้านสะดวกซื้อเลื่อนเปิด', .72, 2.95, 120, .01, .6, None),
 ('r_lncbl_1', '195994', 'Turn signal, Toyota Corolla', 'ProductionNow', 'CC0', 'ไฟเลี้ยวตอนเลี้ยวรถและเปลี่ยนเลน', .315, 2.28, 120, .004, .08, None),
]
J = json.load(open(os.path.join(SRC, '..', 'info.json'), encoding='utf8')) if os.path.exists(os.path.join(SRC, '..', 'info.json')) else {}
META = {}; CRED = {}
for name, sid, title, by, lic, use, a, d, hp, f0, f1, lp in LIST:
    p = sorted(glob.glob(os.path.join(SRC, sid + '.*')))[0]; nm = (J.get(sid) or {}).get('title', '').replace('Freesound - ', '').rsplit(' by ', 1)[0].strip() or title
    x = dec(p, a, d, hp); l9 = None; note = ''
    if lp:
        A, B, cf = lp; x = loop_in(x, A, B, cf); x = x[:int((B + (.06 if name == 'r_mwrlvo_1' else PAD)) * SR)]; l9 = [round(A, 5), round(B, 5)]; note = ' ทำลูปเฟดไขว้ในไฟล์เดียวกัน %.1f วินาที' % cf
        x = np.concatenate([fade(x[:int(B * SR)], f0, .0001)[:-1], x[int(B * SR) - 1:]]) if name == 'r_mwrlvo_1' else x
    elif name == 'r_mwrarr_1': n9 = int(f0 * SR); x = fade(x, .03, f1); x[:n9] *= .3 + .7 * np.sin(np.linspace(0, np.pi / 2, n9)) ** 2  # ขบวนวิ่งเข้ามาจากไกล เริ่มเบาแล้วดังขึ้น ไม่เงียบหน้าไฟล์
    else: x = fade(x, f0, f1)
    out = os.path.join(OUT, name + '.mp3'); tg = TGT.get(name, .88); g = norm_peak(x, out, tg * .91, tg * 1.06, tg); z = dec(out); b = open(out, 'rb').read()
    if not 2000 < len(b) < 135000: raise SystemExit('หยุด: ขนาดไฟล์นอกช่วง %s %d' % (name, len(b)))
    # ช่องว่างหน้าไฟล์ที่ตัวเข้ารหัสใส่เพิ่ม: เบราว์เซอร์ตัดออกให้ตามหัวไฟล์ ตำแหน่งในไฟล์จึงตรงกับที่ตัดไว้
    r = 20 * np.log10(np.sqrt((z ** 2).mean()) + 1e-12); META[name] = {'d': round(len(z) / SR, 3), 'l': l9, 'bytes': len(b), 'info': {'src': os.path.basename(p), 'url': (J.get(sid) or {}).get('url', 'https://freesound.org/s/%s/' % sid), 'gain_db': round(20 * np.log10(g), 1), 'rms_db': round(float(r), 1), 'md5': hashlib.md5(b).hexdigest()}}
    if l9:
        i, j = int(l9[0] * SR), int(l9[1] * SR); w = int(.05 * SR); e = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-12); META[name]['info']['seam_db'] = round(float(e(z[j - w:j]) - e(z[i:i + w])), 1); META[name]['info']['seam_step'] = round(float(abs(z[j - 1] - z[i])), 4)
    CRED[name] = CR % (sid, nm, by, LIC[lic], use, a, a + d, note, 20 * np.log10(g))
    print('%-12s %-7s ยาว %6.2f ขนาด %6d เฉลี่ย %6.1f เพิ่ม %+5.1f %s' % (name, sid, len(z) / SR, len(b), r, 20 * np.log10(g), META[name]['info'].get('seam_db', '')))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์ ยาวรวม %.1f วินาที' % sum(m['d'] for m in META.values()))
