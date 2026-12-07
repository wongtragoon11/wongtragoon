#!/usr/bin/env python3
# รอบ 214 (ผู้บงการสั่ง 7 ธ.ค. 2569 15:06 15:07 "รถจริงมีเสียงเดียว เร่งเครื่องแล้วเสียงไต่ระดับขึ้น"): เสียงเครื่องรถสี่จังหวะไฟล์เดียว r_mwbkid_1
# ต้นฉบับ: Freesound 361407 Single Cylinder Motorcycle โดย richwise ใบอนุญาต CC0 ผ่านคลัง github.com/LuminaBench/lumina-sfx (ไฟล์ recipes/_recordings/isolated-motorcycle-under-load.ts take แรก PCM 24000 Hz)
# วัดแล้ว: ช่วงวินาที 0.8 ถึง 3.9 เดินเบานิ่ง จังหวะจุดระเบิด 12.6 ถึง 12.8 ครั้งต่อวินาที (สูบเดียวสี่จังหวะ = ราว 1,520 รอบต่อนาที) ความดังนิ่ง ±0.5 dB
# กฎเดียวกับรอบ 209 ถึง 213: ตัดช่วง เฟดไขว้ภายในไฟล์เดียวกันเพื่อทำลูป ปรับความดังตัวคูณเดียว ไม่ดัดเสียงในไฟล์ (ระดับเสียงเปลี่ยนตอนเล่นในเกมตามรอบเครื่อง เหมือนเกมแข่งรถ)
# ใช้: python3 -I build_audio214.py ไฟล์.ts คอมมิตคลัง โฟลเดอร์ออก
import sys, os, re, json, base64, subprocess, wave
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(T, 'build207'))
from au import SR, dec
import numpy as np
TS, COMMIT, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
src210 = open(os.path.join(T, 'build210', 'build_audio210.py'), encoding='utf8').read()
i0 = src210.index('def enc('); i1 = src210.index('E = {}; CRED')
exec(src210[i0:i1])  # enc norm_peak fade seg trim_rng loud_peak_t loop_xf PAD padded loop_check (ตัวเดียวกับรอบ 210 ถึง 213)
s = open(TS, encoding='utf8').read()
cr = json.loads(re.search(r'"credit":\s*(\{.*?\})', s, re.S).group(1))
if cr.get('license') != 'CC0-1.0' or '361407' not in cr.get('url', ''): raise SystemExit('หยุด: ใบอนุญาตหรือที่มาไม่ตรง')
sr0 = int(re.search(r'"sampleRate":\s*(\d+)', s).group(1))
t0 = re.search(r'"takes":\s*\[\s*"([A-Za-z0-9+/=]+)"', s).group(1)
pcm = np.frombuffer(base64.b64decode(t0), dtype='<i2')
tmp = os.path.join(OUT, 'take0.wav')
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr0); w.writeframes(pcm.tobytes())
x = dec(tmp).astype(np.float64); os.remove(tmp)
if abs(len(x) / SR - len(pcm) / sr0) > 0.05: raise SystemExit('หยุด: ถอดเสียงไม่ครบ')
A, LO, HI, CF = 0.9, 2.0, 2.8, 0.25
y, n, rho = loop_xf(x, A, LO, HI, CF)
if A + n / SR + CF > 3.95: raise SystemExit('หยุด: ลูปเลยช่วงเดินเบานิ่ง')
name = 'r_mwbkid_1'; out = os.path.join(OUT, name + '.mp3')
g = norm_peak(padded(y), out, tgt=0.88)
z = dec(out); d = round(len(z) / SR, 3); pk = float(np.abs(z).max())
p = int(PAD * SR); L = z[p:p + n]; rms = 20 * np.log10(np.sqrt(np.mean(L ** 2)))
chk = loop_check(out, n)
# เครื่องสูบเดียวเดินเบาจุดระเบิดทุก 79 มิลลิวินาที หน้าต่าง 50 มิลลิวินาทีของ loop_check จึงแกว่งทั้งไฟล์ วัดซ้ำด้วยหน้าต่าง 2 จังหวะจุดระเบิด (158 มิลลิวินาที)
two = np.concatenate([L, L]); w = int(0.158 * SR); m = len(two) // w
r = 20 * np.log10(np.sqrt(np.mean(two[:m * w].reshape(m, w) ** 2, axis=1)) + 1e-12); md = float(np.median(r)); k = n // w
chk['rms158_dev_at_seam_db'] = round(float(np.abs(r[max(0, k - 2):k + 2] - md).max()), 1); chk['rms158_dev_all_db'] = round(float(np.abs(r - md).max()), 1)
if pk >= 0.95 or chk['seam_step'] > chk['step_p99_9'] or chk['rms158_dev_at_seam_db'] > 2.5: raise SystemExit('หยุด: ยอดหรือรอยต่อลูปผิด %r' % chk)
note = 'ลูปจากวินาที %.2f ยาว %.3f วินาที เฟดไขว้ %.2f วินาทีภายในไฟล์เดียวกัน' % (A, n / SR, CF)
cred = ('คลิปเสียงบันทึกที่ฝังในคลัง github.com/LuminaBench/lumina-sfx (PCM %d Hz) คอมมิต %s ไฟล์ recipes/_recordings/isolated-motorcycle-under-load.ts ช่วงแรก '
        'ต้นฉบับ Freesound 361407 %s โดย %s ใบอนุญาต CC0 (คลังตรวจใบอนุญาต %s) เดินเบาราว 1,520 รอบต่อนาที %s ปรับระดับ %+.1f dB รอบ 214') % (
        sr0, COMMIT[:12], cr['title'], cr['author'], cr.get('verifiedOn', ''), note, 20 * np.log10(g))
if re.search(r'undefined|NaN|null|"|บัตร', cred): raise SystemExit('หยุด: ข้อความต้องห้าม')
E = {name: {'b': base64.b64encode(open(out, 'rb').read()).decode('ascii'), 'd': '%.3f' % d, 'l': [PAD, round(PAD + n / SR, 5)]}}
json.dump(E, open(os.path.join(OUT, 'entries214.json'), 'w', encoding='utf8'))
json.dump({name: cred}, open(os.path.join(OUT, 'credit214.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump({name: 'github.com/LuminaBench/lumina-sfx:recipes/_recordings/isolated-motorcycle-under-load.ts#take0'}, open(os.path.join(OUT, 'src214.json'), 'w', encoding='utf8'), ensure_ascii=False)
info = {'d': d, 'pk': round(pk, 3), 'loop_rms_db': round(float(rms), 1), 'rho': round(rho, 3), 'kb': round(os.path.getsize(out) / 1024, 1)}; info.update(chk)
json.dump({name: info}, open(os.path.join(OUT, 'info214.json'), 'w', encoding='utf8'), ensure_ascii=False)
print(name, info); print(cred)
