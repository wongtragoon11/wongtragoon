#!/usr/bin/env python3
# คลังเสียงโลกปัจจุบัน (รอบ 220): บัญชีเสียงจากชุดข้อมูล FSD50K (คลิปจาก Freesound 51,197 คลิป มีใบอนุญาตรายคลิป ผู้บันทึก ชื่อ คำอธิบาย และป้ายชนิดเสียงที่คนตรวจแล้ว)
# ใช้: python3 -I fsd50k_catalog.py โฟลเดอร์metadata index.html-ของเกม ไฟล์ออก.csv
#  โฟลเดอร์ metadata ต้องมี dev_clips_info_FSD50K.json eval_clips_info_FSD50K.json dev.csv eval.csv (จาก huggingface.co/datasets/Fhrozen/FSD50k โฟลเดอร์ metadata และ labels)
#  และ sizes.json (ขนาดไฟล์ของทุกคลิป จากรายการไฟล์ของชุดข้อมูล ใช้คิดความยาว: wav โมโน 44100 เฮิรตซ์ 16 บิต)
# ลงบัญชีเฉพาะคลิปที่ใบอนุญาตเป็น CC0 หรือ CC BY 3.0 (ใช้ในเกมได้ CC BY ต้องให้เครดิตรายไฟล์) ไม่ลงคลิป CC BY-NC และ Sampling+ ไม่ลงเสียงดนตรีและเครื่องดนตรี
# ช่อง real: 1 = ชื่อ คำอธิบาย หรือป้ายของผู้บันทึกบอกว่าบันทึกจริง (เครื่องบันทึก ไมโครโฟน field-recording) / 0 = บอกว่าสังเคราะห์หรือดัดแปลงหนัก ห้ามใช้ / ? = ไม่มีหลักฐาน ต้องอ่านหน้าเสียงก่อนใช้
# ช่องยอดและความดังเว้นว่าง (ยังไม่ได้ถอดรหัสวัด ชุดข้อมูลรวมราว 30 กิกะไบต์) ต้องวัดตอนหยิบใช้ด้วยตัวสร้างเสียงของรอบนั้น
import sys, os, re, json, csv
MD, GAME, OUT = sys.argv[1:4]
d = json.load(open(os.path.join(MD, 'dev_clips_info_FSD50K.json'), encoding='utf8')); d.update(json.load(open(os.path.join(MD, 'eval_clips_info_FSD50K.json'), encoding='utf8')))
lab = {}
for f in ('dev.csv', 'eval.csv'):
    for r in csv.DictReader(open(os.path.join(MD, f), encoding='utf8')): lab[r['fname']] = r['labels'].split(',')
SZ = json.load(open(os.path.join(MD, 'sizes.json')))
LIC = {'http://creativecommons.org/licenses/by/3.0/': 'CC BY 3.0', 'http://creativecommons.org/publicdomain/zero/1.0/': 'CC0'}
GAMET = open(GAME, encoding='utf8').read().lower()
USED = set(re.findall(r'(?:เลขเสียง |freesound |/sounds/)(\d{3,7})', GAMET))  # เลขเสียงของ Freesound ที่มีอยู่ในที่มาของเสียงในไฟล์เกม (หาครั้งเดียว)
MUSIC = {'Music', 'Musical_instrument', 'Singing', 'Male_singing', 'Female_singing', 'Speech_synthesizer', 'Scratching_(performance_technique)'}
CAT = [  # (หมวดของบัญชี, ป้ายของ FSD50K) เรียงตามลำดับที่ตรวจ ป้ายแรกที่ตรงเป็นหมวดของคลิป
 ('โทรศัพท์และอุปกรณ์พกพา', 'Telephone Ringtone'),
 ('ยานพาหนะและถนน', 'Bus Truck Car Car_passing_by Motorcycle Vehicle_horn_and_car_horn_and_honking Traffic_noise_and_roadway_noise Engine_starting Idling Accelerating_and_revving_and_vroom Race_car_and_auto_racing Subway_and_metro_and_underground Train Rail_transport Aircraft Fixed-wing_aircraft_and_airplane Boat_and_Water_vehicle Bicycle Bicycle_bell Skateboard Siren Motor_vehicle_(road) Engine Vehicle'),
 ('ประตู หน้าต่าง กุญแจ ลิ้นชัก', 'Sliding_door Drawer_open_or_close Cupboard_open_or_close Keys_jangling Doorbell Knock Slam Door Squeak'),
 ('ครัว อาหาร และเครื่องดื่ม', 'Microwave_oven Dishes_and_pots_and_pans Cutlery_and_silverware Chopping_(food) Frying_(food) Boiling Chewing_and_mastication Burping_and_eructation Pour Fill_(with_liquid)'),
 ('ห้องน้ำ น้ำ และการทำความสะอาด', 'Toilet_flush Water_tap_and_faucet Sink_(filling_or_washing) Bathtub_(filling_or_washing) Drip Trickle_and_dribble Gurgling Splash_and_splatter'),
 ('สำนักงาน กระดาษ และเครื่องเขียน', 'Typing Computer_keyboard Typewriter Writing Printer Scissors Tearing Crumpling_and_crinkling Packing_tape_and_duct_tape Camera'),
 ('ของใช้ทั่วไปและบรรจุภัณฑ์', 'Coin_(dropping) Cash_register Zipper_(clothing)'),
 ('เครื่องมือและงานช่าง', 'Hammer Sawing Drill Power_tool Ratchet_and_pawl Tools'),
 ('ของเล่น กีฬา และงานเลี้ยง', 'Fireworks Applause Cheering'),
 ('การต่อสู้ หมัด เตะ และอาวุธ', 'Gunshot_and_gunfire Explosion Boom'),
 ('สัตว์', 'Bark Dog Meow Purr Cat Crow Chicken_and_rooster Fowl Gull_and_seagull Bird_vocalization_and_bird_call_and_bird_song Chirp_and_tweet Bird Cricket Insect Frog Growling Livestock_and_farm_animals_and_working_animals Domestic_animals_and_pets Wild_animals Animal'),
 ('ธรรมชาติและอากาศ', 'Thunder Thunderstorm Raindrop Rain Wind Waves_and_surf Ocean Stream Fire Crackle'),
 ('เครื่องใช้ไฟฟ้าและเครื่องจักร', 'Mechanical_fan Tick-tock Tick Clock Alarm Church_bell Bell Chime Wind_chime Buzz Mechanisms'),
 ('เสียงกระทบวัสดุ แตก หัก', 'Shatter Glass Crack Crushing Wood Thump_and_thud Chink_and_clink Rattle Tap Hiss Whoosh_and_swoosh_and_swish Screech'),
 ('ร่างกาย เสื้อผ้า และการเคลื่อนไหว', 'Walk_and_footsteps Run Finger_snapping Clapping Hands Cough Sneeze Sigh Gasp Breathing Respiratory_sounds Fart'),
 ('บรรยากาศสถานที่และผู้คน', 'Crowd Chatter Conversation Child_speech_and_kid_speaking Laughter Giggle Chuckle_and_chortle Shout Yell Screaming Crying_and_sobbing Whispering Male_speech_and_man_speaking Female_speech_and_woman_speaking Speech Human_group_actions Human_voice'),
 ('ห้องน้ำ น้ำ และการทำความสะอาด', 'Liquid Water'),
 ('ของใช้ทั่วไปและบรรจุภัณฑ์', 'Domestic_sounds_and_home_sounds'),
]
CAT = [(c, l.split()) for c, l in CAT]
REAL = re.compile(r'field.?record|recorded|recording|\bzoom\b|tascam|\brode\b|r[øo]de|sennheiser|microphone|\bmic\b|\bh4n?\b|\bh2n?\b|\bh1\b|\bh6\b|olympus|sony pcm|pcm-?[dm]\d|marantz|fostex|edirol|iphone|binaural|\bdr-?\d\d|ambien[ct]e|soundscape', re.I)
SYN = re.compile(r'synth|generat|8.?bit|chiptune|sfxr|bfxr|fl studio|ableton|logic pro|reason|massive|serum|vst|processed|pitch.?shift|time.?stretch|layered|remix|reverb added|designed|sound design|created (in|with|using)|made (in|with|using)', re.I)
def strip(t): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t or '')).strip()
rows = []; skip = {'lic': 0, 'music': 0, 'nocat': 0}
for fid, v in d.items():
    lic = LIC.get(v['license'])
    if not lic: skip['lic'] += 1; continue
    L = lab.get(fid, [])
    if MUSIC & set(L): skip['music'] += 1; continue
    cat = next((c for c, ls in CAT if any(x in L for x in ls)), None)
    if not cat: skip['nocat'] += 1; continue
    text = v['title'] + ' ' + strip(v.get('description', '')) + ' ' + ' '.join(v.get('tags', []))
    real = '0' if SYN.search(text) else ('1' if REAL.search(text) else '?')
    sp, size = SZ.get(fid, ['', 0]); dur = max(0.0, (size - 44) / 88200.0) if size else 0.0
    used = '1' if fid in USED else '0'
    note = used + ' ป้าย ' + '+'.join(L[:4]) + ' ชื่อ ' + v['title'][:80]
    rows.append(['FS', 'clips/%s/%s.wav' % (sp or '?', fid), cat, real, '%.3f' % dur, '44100', '1', '', '', '', note, lic, v['uploader'], fid])
rows.sort(key=lambda r: (r[2], r[11], int(r[13])))
with open(OUT, 'w', encoding='utf8', newline='') as f:
    w = csv.writer(f); w.writerow(['src', 'path', 'หมวด', 'real', 'ยาว_วินาที', 'sample_rate', 'ช่อง', 'ยอด_dB', 'เฉลี่ย_dB', 'ช่วงมีเสียง_วินาที', 'ใช้ในเกมแล้ว_และหมายเหตุ', 'ใบอนุญาต', 'ผู้บันทึก', 'เลขเสียง_Freesound']); w.writerows(rows)
import collections
print('ลงบัญชี', len(rows), 'คลิป ข้าม', skip)
for key, idx in (('ใบอนุญาต', 11), ('real', 3)):
    print(key, dict(collections.Counter(r[idx] for r in rows)))
by = collections.defaultdict(lambda: [0, 0, 0, 0.0])
for r in rows:
    b = by[r[2]]; b[0] += 1; b[1] += r[3] == '1'; b[2] += (r[3] == '1' and r[10][0] == '0'); b[3] += float(r[4]) if r[3] == '1' else 0
for c, b in sorted(by.items(), key=lambda kv: -kv[1][1]): print('| %s | %d | %d | %d | %.1f |' % (c, b[0], b[1], b[2], b[3] / 3600))
print('บันทึกจริงรวม', sum(b[1] for b in by.values()), 'คลิป', round(sum(b[3] for b in by.values()) / 3600, 2), 'ชั่วโมง ใช้ในเกมแล้ว', sum(r[10][0] == '1' for r in rows))
