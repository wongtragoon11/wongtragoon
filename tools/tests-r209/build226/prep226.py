#!/usr/bin/env python3
# รอบ 226: เตรียมเสียงและตารางของเสียงเดิน 30 พื้นที่ และเสียงชน 44 สิ่งในย่านรื่นรมย์ ตามที่ผู้บงการเลือก (13 ธ.ค. 2569 หน้าเลือกเสียงชุดที่ 11 และ 12 คำตอบใน cand/choices.json)
# ไฟล์เสียงมาจากตัวเลือกที่ทำไว้แล้ว (cand/build_cand.py ทำจากชุดเสียงที่ผู้บงการส่งมา: ก้าวละไฟล์ ความดัง -22.5 dB / เสียงชนยอด 0.85 ถึง 0.90 / MP3 64 กิโลบิต โมโน)
# ใช้: python3 -I prep226.py โฟลเดอร์ตัวเลือก(out/cand) โฟลเดอร์ออก
# ออก: entries226.json {ชื่อในเกม: {b, d}} credit226.json {ชื่อในเกม: ที่มา} data226.json (ตารางให้ patch_src226.py และ build226.py)
import sys, os, json, base64, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'cand')); sys.path.insert(0, os.path.join(HERE, '..', 'build207'))
from au import dec, SR
import topics as TP
CD, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
C = json.load(open(os.path.join(CD, 'cand.json'), encoding='utf8'))
CH = json.load(open(os.path.join(HERE, 'cand', 'choices.json'), encoding='utf8'))
M11 = json.load(open(os.path.join(HERE, 'cand', 'map11.json'), encoding='utf8')); M12 = json.load(open(os.path.join(HERE, 'cand', 'map12.json'), encoding='utf8'))
pick = lambda M, ch: {t['id']: t['options'][ch[t['id']]] for t in M['topics']}
P11, P12 = pick(M11, CH['b11']), pick(M12, CH['b12'])
if len(P11) != 30 or len(P12) != 44 or any(o['no'] == 0 for o in list(P11.values()) + list(P12.values())): raise SystemExit('หยุด: คำตอบไม่ครบหรือมีตัวเลือก 0')
# ชุดเสียงเท้า (ตัวเลือกบนหน้า -> กลุ่มไฟล์ในเกม)
GW = {'concrete': 'm5con1', 'concrete1': 'm5con2', 'concrete3': 'm5con4', 'concrete4': 'm5con5', 'concrete5': 'm5con6', 'concrete13': 'm5con10', 'cement2': 'm5cem',
      'shortgrass': 'm5sgr', 'gravel': 'm5grv', 'tile': 'm5til1', 'tile1': 'm5til2', 'tile2': 'm5til3', 'hardwood1': 'm5hwd', 'metal1': 'm5met', 'carpet2': 'm5crp',
      'wood1': 'm5wod', 'deck': 'm5dek', 'mat': 'm5mat'}
GB = {'wallconcrete': 'm5kcon', 'wallbrick': 'm5kbrk', 'wallbigmetal1': 'm5kbig2', 'concrete4trip': 'm5ktrip', 'wallbrush1': 'm5kbsh', 'walltree': 'm5ktre', 'wallfence': 'm5kfen1',
      'wallfence1': 'm5kfen2', 'wallgate1': 'm5kgat', 'wall3': 'm5kwal4', 'wallrail': 'm5krai', 'wallglass5': 'm5kgls6', 'wallgeneric': 'm5kgen', 'wallglass': 'm5kgls1', 'wall2': 'm5kwal3',
      'wallglass6': 'm5kgls7', 'wallmetal5': 'm5kmet6', 'wallmetal': 'm5kmet1', 'wallcounter': 'm5kcnt', 'walltable': 'm5ktab', 'wallbigmetal': 'm5kbig1', 'wallsheetrock': 'm5kgyp',
      'wallmetal4': 'm5kmet5', 'walldoor': 'm5kdor', 'wallmetal3': 'm5kmet4', 'wallwood2': 'm5kwod', 'wallsofa': 'm5ksof', 'walltile': 'm5ktil', 'wallpole': 'm5kpol', 'wallcar': 'm5kcar',
      'vehicle_bmv_horn': 'm5khrn'}
# ชื่อพื้นที่เกมบอกตอนเหยียบ (ชื่อตรงกับวัสดุของเสียงที่เลือก กฎ PATCH 34)
SN = {'road_main': 'ถนนคอนกรีตเลียบเมือง', 'road_vil': 'ถนนคอนกรีตในหมู่บ้าน', 'cross': 'ทางม้าลายพื้นปูน', 'side_main': 'ทางเท้าพื้นปูนริมถนนเลียบเมือง',
      'side_vil': 'ทางเท้าคอนกรีตในหมู่บ้าน', 'plaza_portal': 'ลานคอนกรีตหน้าประตูมิติ', 'grass': 'สนามหญ้าสั้นในสวน', 'path': 'ทางเดินคอนกรีตในสวน',
      'plaza_park': 'ลานพื้นปูนกลางสวน', 'fit': 'ลานกระเบื้องออกกำลังกายในสวน', 'gravel': 'ลานกรวด', 'plaza_store': 'ลานคอนกรีตหน้าร้านสะดวกซื้อ',
      'floor_store': 'พื้นคอนกรีตในร้านสะดวกซื้อ', 'staff_store': 'พื้นกระเบื้องหลังเคาน์เตอร์ร้านสะดวกซื้อ', 'door_shop': 'พื้นกระเบื้องตรงประตูกระจก',
      'plaza_cafe': 'ลานคอนกรีตหน้าร้านกาแฟ', 'floor_cafe': 'พื้นคอนกรีตในร้านกาแฟ', 'staff_cafe': 'พื้นไม้หลังบาร์ร้านกาแฟ', 'yard_rental': 'ลานคอนกรีตร้านเช่ารถ',
      'plaza_condo': 'ลานกระเบื้องหน้าคอนโด', 'lobby': 'พื้นกระเบื้องล็อบบี้คอนโด', 'cab': 'พื้นโลหะในลิฟต์', 'hall': 'พรมทางเดินชั้นห้องพัก',
      'room_wood': 'พื้นไม้ในห้องพัก', 'room_tile': 'พื้นกระเบื้องในห้องพัก', 'room_bath': 'พื้นกระเบื้องห้องน้ำ', 'room_balc': 'พื้นไม้ระเบียงห้องพัก',
      'fac_land': 'พื้นกระเบื้องโถงหน้าลิฟต์ชั้น 8', 'fac_deck': 'พื้นกระเบื้องริมสระว่ายน้ำ', 'fac_gym': 'พื้นเสื่อในห้องฟิตเนส'}
WT = [w[0] for w in TP.WALK]; BT = [b[0] for b in TP.BUMP]; WTT = {w[0]: w[1] for w in TP.WALK}; BTT = {b[0]: b[1] for b in TP.BUMP}
if WT != list(P11) or BT != list(P12) or set(SN) != set(WT): raise SystemExit('หยุด: ลำดับหัวข้อไม่ตรง')
ENT, CRED, G26 = {}, {}, {}
def put(name, path, cred):
    y = dec(path); d = round(len(y) / SR, 3); b = base64.b64encode(open(path, 'rb').read()).decode()
    if d <= 0 or not b or re.search(r'undefined|NaN|null|บัตร|"', cred): raise SystemExit('หยุด: ไฟล์หรือที่มาผิด ' + name)
    ENT[name] = {'b': b, 'd': d}; CRED[name] = cred
# เสียงเท้า
for sid, g in GW.items():
    areas = [t for t in WT if P11[t]['id'] == sid]
    if not areas: raise SystemExit('หยุด: ชุด %s ไม่มีพื้นที่ใช้' % sid)
    lab = next(o['label'] for o in P11.values() if o['id'] == sid)
    F = C['sets'][sid]['files']; G26[g] = [len(F), 'เสียงเท้าบน%s (%s)' % (lab, ' '.join(SN[t] for t in areas))]
    for i, f in enumerate(F, 1):
        src = re.sub(r'\.(ogg|wav|mp3)$', '', f['src'])
        put('r_%s_%d' % (g, i), os.path.join(CD, 'steps', f['file']),
            'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็นเสียงเท้าบน%s ของ%s ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 11) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว %.3f วินาที ปรับความดังเป็น -22.5 dB (%+.1f dB) ไม่ดัดระดับเสียง รอบ 226'
            % (src, lab, ' '.join(SN[t] for t in areas), f['d'], f['gain_db']))
# เสียงชน
for bid, g in GB.items():
    things = [t for t in BT if P12[t]['id'] == bid]
    if not things: raise SystemExit('หยุด: เสียงชน %s ไม่มีสิ่งใช้' % bid)
    lab = next(o['label'] for o in P12.values() if o['id'] == bid); b = C['bumps'][bid]
    G26[g] = [1, 'เสียง%s (%s)' % (lab, ' / '.join(BTT[t] for t in things))]
    put('r_%s_1' % g, os.path.join(CD, 'bumps', b['file']),
        'ชุดเสียงที่ผู้บงการส่งมา ไฟล์ %s ใช้เป็นเสียง%s เมื่อเดินชน%s ในย่านรื่นรมย์ (ผู้บงการเลือกในหน้าเลือกเสียงชุดที่ 12) ผู้บงการแจ้งว่าเจ้าของอนุญาตแล้ว ไม่ต้องแสดงเครดิต ตัดช่วงเงียบหัวท้าย ยาว %.3f วินาที ปรับยอดเป็น 0.85 ถึง 0.90 (%+.1f dB) ไม่ดัดระดับเสียง รอบ 226'
        % (re.sub(r'\.(ogg|wav|mp3)$', '', b['src']), lab, ' / '.join(BTT[t] for t in things), b['d'], b['gain_db']))
if len(ENT) != 113 or len({e['b'] for e in ENT.values()}) != 113: raise SystemExit('หยุด: ไฟล์เสียงต้องมี 113 ไฟล์ไม่ซ้ำกัน พบ %d' % len(ENT))
D = {'WT': WT, 'BT': BT, 'SN': SN, 'WTT': WTT, 'BTT': BTT, 'G26': G26, 'FS': {t: GW[P11[t]['id']] for t in WT}, 'BK': {t: GB[P12[t]['id']] for t in BT},
     'FSETS': list(GW.values()), 'pick11': {t: [P11[t]['no'], P11[t]['label']] for t in WT}, 'pick12': {t: [P12[t]['no'], P12[t]['label']] for t in BT}}
for n, x in (('entries226.json', ENT), ('credit226.json', CRED), ('data226.json', D)): json.dump(x, open(os.path.join(OUT, n), 'w', encoding='utf8'), ensure_ascii=False, indent=0 if n == 'data226.json' else None)
print('ไฟล์เสียง', len(ENT), 'ชุดเสียงเท้า', len(GW), 'เสียงชน', len(GB), 'ยาวรวม %.1f วินาที' % sum(e['d'] for e in ENT.values()), 'ขนาด base64 %d KB' % (sum(len(e['b']) for e in ENT.values()) // 1024))
