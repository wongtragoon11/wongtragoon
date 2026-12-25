#!/usr/bin/env python3
# รอบ 312: เสียงของร้านหยกชุดที่ 2 (เสียงเรียกเข้า แตรรถ ท่าทาง ก้าวเท้า เหาะ แผนที่สมบัติ ป้ายทะเบียน) เสียงบันทึกจริงของตัวเองทุกชิ้น
# แหล่ง: ชุดข้อมูล FSD50K (คลิปของ Freesound ใบอนุญาต CC0 หรือ CC BY 3.0) ดึงทีละไฟล์จาก huggingface.co/datasets/Fhrozen/FSD50k รายการและช่วงที่ตัดอยู่ใน list312.json
# ใช้: python3 -I build_audio312.py โฟลเดอร์ไฟล์ต้นทาง(เลขเสียง.wav)  -> เขียน snd/ และ snd/meta.json ข้างไฟล์นี้
# ฟังก์ชันทั้งหมดใช้ของ build302/build_audio302.py ตัวเดิม ไม่คัดลอกซ้ำ ไม่ดัดระดับเสียง ไม่สังเคราะห์ ตัดหัวท้ายและปรับความดังเท่านั้น
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build302', 'build_audio302.py'), encoding='utf8').read().split('# [ชื่อในเกม')[0])
CR = CR.replace('รอบ 302', 'รอบ 312')
# LV = ดังสุดของช่วง 50 มิลลิวินาทีที่ตั้งใจให้เท่ากันในชุดเดียวกัน (เดซิเบล) ชุดที่ไม่มีในนี้ปรับยอดเท่ากันอย่างเดียว
LV = {'r_jgfta': -14, 'r_jgftb': -14, 'r_jgftc': -14}
for x9 in json.load(open(os.path.join(D, 'list312.json'), encoding='utf8')):
    name, n = x9['name'], x9['id']; x = dec(os.path.join(SRC, n + '.wav')); s = int(x9['a'] * SR); t = min(len(x), int(x9['b'] * SR)); y = fade(x[s:t], x9['fi'], x9['fo'])
    if len(y) < int(.26 * SR): y = np.concatenate([y, np.zeros(int(.26 * SR) - len(y))])
    p = os.path.join(OUT, name + '.mp3'); k = name.rsplit('_', 1)[0]
    if k in LV:
        for _ in range(8):  # ปรับให้ดังเท่ากันทั้งชุด ยอดไม่เกิน 0.93 ยอดแหลมสั้นๆ ลดด้วยตัวกันยอดของเดิม
            enc(np.clip(y, -1, 1), p); z = dec(p); d = LV[k] - float(r50(z).max()); y = y * 10 ** (d / 20)
            if float(np.abs(y).max()) > .93: y = limit(y / float(np.abs(y).max()) * 1.0, 3.0); y = y / float(np.abs(y).max()) * .9
            if abs(d) < .3: break
        enc(np.clip(y, -1, 1), p); g = 1.0
    else: g = norm_peak(y, p)
    z = dec(p); r = r50(z)
    put(name, p, len(y) / SR, None, CR % (n, x9['title'], x9['by'], 'CC0 สาธารณสมบัติ' if x9['lic'] == 'CC0' else x9['lic'], x9['role'], s / SR, t / SR), dict(src=n + '.wav', top50=round(float(r.max()), 1), at=round(float(r.argmax() * .05), 2)))
    print('%-11s %-7s ยาว %5.2f ดังสุด %6.1f ที่ %.2f ยอด %.2f %d ไบต์' % (name, n, len(y) / SR, r.max(), r.argmax() * .05, float(np.abs(z).max()), META[name]['bytes']))
json.dump({'meta': META, 'cred': CRED}, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('รวม', len(META), 'ไฟล์', sum(m['bytes'] for m in META.values()), 'ไบต์')
