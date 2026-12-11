#!/usr/bin/env python3
# คลังเสียงโลกปัจจุบัน (รอบ 219): สแกนไฟล์เสียงของคลังต้นทางที่ดึงมาด้วย git วัดค่าจริงทุกไฟล์ แล้วเขียนบัญชี catalog.csv
# ใช้: nice -n 10 python3 -I scan.py โฟลเดอร์ต้นทาง index.html-ของเกม ไฟล์ออก.csv [บัญชีเดิม.csv]
#  โฟลเดอร์ต้นทางมีโฟลเดอร์ย่อยตามรหัสใน SRC (ดึงด้วย git ที่คอมมิตที่จดไว้ใน SOURCES.md)
# ค่าที่วัดจริงจากเสียงที่ถอดรหัสแล้ว (ffmpeg เป็นโมโน 22050 เฮิรตซ์): ความยาว ยอดสูงสุด ความดังเฉลี่ย ช่วงที่มีเสียง (ตัดความเงียบหัวท้ายที่ต่ำกว่ายอด 40 เดซิเบล)
# หมวดจัดจากชื่อไฟล์และชื่อโฟลเดอร์ (ไม่ได้ฟังทีละไฟล์) ช่อง real: 1 = ต้นทางระบุว่าเป็นเสียงบันทึกจริง 2 = เสียงระบบของโทรศัพท์จริง (เสียงที่เครื่องจริงเล่น) 0 = สังเคราะห์หรือดนตรี ห้ามใช้เป็นเสียงของในโลก ? = ไม่มีหลักฐาน
import sys, os, re, csv, subprocess, json
from multiprocessing import Pool
import numpy as np
ROOT, GAME, OUT = sys.argv[1:4]
OLD = sys.argv[4] if len(sys.argv) > 4 else ''  # บัญชีเดิม: ใช้ค่าที่วัดไว้แล้วของไฟล์ที่ตรงกัน วัดใหม่เฉพาะไฟล์ที่ยังไม่มี (จัดหมวดใหม่ทุกแถว)
SR = 22050
# รหัส: (โฟลเดอร์, โฟลเดอร์ย่อยที่สแกน, ใบอนุญาต)
SRC = {
 'FC': ('mcdoolz_filmcow-recorded-sounds', '', 'FilmCow Royalty Free SFX ชุด Recorded ใช้เชิงพาณิชย์ได้ ไม่บังคับเครดิต'),
 'CC': ('lavenderdotpet_CC0-Public-Domain-Sounds', '', 'CC0 1.0'),
 'AO': ('aosp_fb', 'data/sounds', 'Apache License 2.0 (Android Open Source Project) ต้องแนบประกาศลิขสิทธิ์'),
 'ES': ('karolpiczak_ESC-50', 'audio', 'เฉพาะชุด ESC-10 CC BY 3.0 ต้องให้เครดิต (แถวอื่น CC BY-NC ห้ามใช้ ไม่ลงบัญชี)'),
 'MO': ('remvze_moodist', 'public/sounds', 'Pixabay Content License หรือ CC0 (README ไม่แยกรายไฟล์)'),
 'AD': ('adafruit_Adafruit-Sound-Samples', '', 'CC0 / Public Domain (README)'),
}
AUD = re.compile(r'\.(wav|ogg|mp3|flac|m4a|aif|aiff)$', re.I)
# แพ็กของ CC ที่ต้นทางระบุว่าบันทึกจริง (รายงาน R21 ส่วน A2) แพ็กที่เป็นดนตรีหรือสังเคราะห์ = 0 ที่เหลือ = ?
CC_REAL = re.compile(r'^(BB_Retail Therapy Sample Pack|bb - |Micro Pack - |MissLavs Sounds|kenney_impactsounds|kenney_rpgaudio|angerdog)', re.I)
CC_SYN = re.compile(r'(2HTC|retro|synth|sci-?fi|8-?bit|arcade|chiptune|music|jingle|loop|digital|interface|ui[-_ ]|casino|voiceover|warfork-cc0/sounds/music)', re.I)
# หมวด: เรียงตามลำดับที่ตรวจ คำแรกที่ตรงชนะ (คำทั้งคำ ไม่ตรงกลางคำ)
CATS = [
 ('โทรศัพท์และอุปกรณ์พกพา', r'phone|ringtone|ringtones|notification|notifications|alarm|alarms|keypress\w*|camera\w*|shutter|dock|undock|lock|unlock|lowbattery|charging\w*|nfc\w*|trusted|videorecord\w*|videostop\w*|effect_tick\w*|volume\w*|incall\w*'),
 ('การต่อสู้ หมัด เตะ และอาวุธ', r'punch|punches|slap|slaps|kick|kicks|stab|stabs|gore|gun|guns|dagger|harpoon|sword|fight|fighting|oof|grunt|pain|hurt|bat|whip'),
 ('ยานพาหนะและถนน', r'car|cars|engine|motor|motorcycle|motorbike|bike|bicycle|bus|truck|van|horn|brake|brakes|tire|tires|traffic|train|helmet|garage|seatbelt|vehicle|scooter|siren|helicopter|airplane|chainsaw'),
 ('ประตู หน้าต่าง กุญแจ ลิ้นชัก', r'door|doors|gate|key|keys|latch|hinge|knock|knocking|window|drawer|cabinet|cupboard|doorbell|bell|lid|locker|elevator'),
 ('ครัว อาหาร และเครื่องดื่ม', r'cleaver|teapot|silverware|spatula|spatulas|sipping|capri|sugar|tray|fish|ranch|banana|kitchen|pan|pot|pots|pans|plate|plates|dish|dishes|glass|glasses|cup|mug|bottle|bottles|can|cans|pour|pouring|liquid|boil|boiling|fry|frying|cook|cooking|knife|knives|cut|cutting|chop|spoon|fork|eat|eating|chew|chewing|drink|drinking|gulp|sip|fridge|microwave|oven|toaster|kettle|blender|melon|apple|carrot|celery|crunch|bite|soda|fizz|ice|straw|cork|food|bowl|whisk|grater|peel|egg'),
 ('ห้องน้ำ น้ำ และการทำความสะอาด', r'toilet|flush|shower|faucet|tap|sink|bath|bathtub|soap|toothbrush|brushing|splash|drip|dripping|water|bucket|mop|sponge|scrub|spray|wash|washing|bubbles|plunger|towel'),
 ('เครื่องใช้ไฟฟ้าและเครื่องจักร', r'button|buttons|knob|knobs|beep|beeps|ding|poweron|feedback|airpods|vape|duster|projector|vacuum|fan|fans|drone|drones|dryer|tv|television|switch|light|lamp|plug|hum|buzz|machine|printer|scanner|radiator|compressor|generator|electric|electromagnetic|clock|timer|radio|static|pnp\w*|steam'),
 ('สำนักงาน กระดาษ และเครื่องเขียน', r'paper|papers|book|books|page|pages|pen|pencil|marker|keyboard|mouse|stapler|tape|scissors|typing|typewriter|envelope|notebook|eraser|cardboard|binder|clipboard|stamp|calculator|newspaper|magazine'),
 ('เครื่องมือและงานช่าง', r'hammer|saw|sawing|drill|screw|screwdriver|nail|nails|wrench|tool|toolbox|tools|measuring|sand|sanding|ladder|ratchet|pliers|chisel|bolt|chain|chains|rope|wire|spring|mechanism|mechanisms|crank|lever|pump'),
 ('ร่างกาย เสื้อผ้า และการเคลื่อนไหว', r'footstep|footsteps|walk|walking|run|running|step|steps|jump|clothes|cloth|clothing|fabric|zipper|zip|shoe|shoes|boot|boots|breath|breathing|cough|coughing|sneeze|sneezing|clap|clapping|snap|laugh|laughing|scream|yell|grunt|body|punch|punches|slap|kick|hit|hits|fall|falling|thud|whoosh|swing|swish|sigh|snore|snoring|crying|baby|heartbeat|kiss|whistle|hum|voice|gasp|pain|hurt|sneezing'),
 ('ของใช้ทั่วไปและบรรจุภัณฑ์', r'tube|tubes|canister|matchbox|shelves|shelf|crate|crates|velcro|strap|straps|foam|fiber|picture|chute|leather|belt|bag|bags|box|boxes|plastic|wrapper|package|packaging|coin|coins|money|wallet|card|cards|lighter|match|matches|umbrella|ball|toy|toys|rubik|pill|pills|bottle|jar|cap|container|basket|cart|trolley|retail|shopping|backpack|suitcase|luggage|chair|chairmat|table|bed|pillow|blanket|couch|sofa|furniture|broom|trash|garbage|bin|candle|balloon|dice|bubble|tape'),
 ('ของเล่น กีฬา และงานเลี้ยง', r'ping|pong|paddle|party|blower|novelty|balloon|balloons|flag|toy|toys|ball|rubik|dice|gym|weights|swim|swimming|bounce|skate|skateboard|frisbee|cello|record|guitar|piano|drum'),
 ('สัตว์', r'dog|dogs|cat|cats|bird|birds|rooster|chicken|cow|pig|horse|sheep|goat|insect|insects|cricket|crickets|frog|frogs|bee|bees|fly|mosquito|duck|goose|owl|crow|meow|bark|barking|purr|purring|animal|hen|pigeon|seagull'),
 ('ธรรมชาติและอากาศ', r'bushes|bush|fronds|rain|raining|thunder|thunderstorm|storm|wind|windy|river|stream|sea|waves|wave|ocean|fire|crackling|campfire|leaves|leaf|forest|jungle|waterfall|snow|beach|night|nature|grass|tree|branch|rock|rocks|stone|stones|dirt|mud|gravel|sand'),
 ('บรรยากาศสถานที่และผู้คน', r'ambience|ambiance|ambient|room|crowd|cafe|restaurant|street|city|park|market|office|airport|station|subway|laundromat|library|church|construction|playground|supermarket|mall|warehouse|shipping|factory|people|walla|chatter|applause|cheer|coffee-shop|laboratory|temple'),
 ('เสียงกระทบวัสดุ แตก หัก', r'woosh|wooshes|swoosh|twirl|thunk|rumbling|rumble|crashing|debris|squishy|wet|scraping|plank|tin|soft|mining|wood|wooden|metal|metallic|glass|ceramic|impact|impacts|crash|break|breaking|smash|shatter|crack|bang|clang|clank|clink|rattle|scrape|squeak|creak|thump|bump|drop|dropping|rip|tear|crumple|crinkle|rustle|pop|click|clicks|tick|tap|tapping|slam|slide|sliding|roll|rolling|bounce|snap|stretch|rubber|texture|foil'),
]
CATS = [(n, re.compile(r'(?<![a-z])(?:' + p + r')(?![a-z])', re.I)) for n, p in CATS]
def cat_of(src, rel):
    if src == 'AO': return CATS[0][0]
    t = re.sub(r'([a-z])([A-Z])', r'\1 \2', rel)  # แยกคำที่เขียนติดกันแบบ handleCoins impactGlass
    t = re.sub(r'[_\-\.\d]+', ' ', t.replace('/', ' ')).lower()
    for n, rx in CATS:
        if rx.search(t): return n
    return 'อื่นๆ ยังไม่จัดหมวด'
def meas(a):
    src, rel, full = a
    try:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', full, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, timeout=120)
        x = np.frombuffer(r.stdout, dtype=np.float32)
        if len(x) < 32: return (src, rel, None)
        pk = float(np.abs(x).max()); rms = float(np.sqrt(np.mean(x.astype(np.float64) ** 2)))
        if pk <= 0: return (src, rel, (len(x) / SR, 0, -120.0, -120.0, 0.0, 0.0))
        thr = pk * 0.01; idx = np.nonzero(np.abs(x) >= thr)[0]
        a0 = idx[0] / SR; a1 = (idx[-1] + 1) / SR
        p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels', '-of', 'csv=p=0', full], capture_output=True, text=True, timeout=60).stdout.strip().split(',')
        sr = int(p[0]) if p and p[0].isdigit() else 0; ch = int(p[1]) if len(p) > 1 and p[1].isdigit() else 0
        return (src, rel, (len(x) / SR, sr * 10 + ch, 20 * np.log10(pk), 20 * np.log10(max(rms, 1e-6)), a0, a1))
    except Exception as e:
        return (src, rel, None)
def main():
    cred = open(GAME, encoding='utf8', errors='ignore').read().lower()  # ข้อความทั้งไฟล์เกม (ที่มาของทุกไฟล์เสียงอยู่ในนี้) ตรวจแบบเดียวกับตัวสร้างเสียงของแต่ละรอบ
    esc10 = None
    jobs = []
    for src, (d, sub, lic) in SRC.items():
        base = os.path.join(ROOT, d, sub)
        if not os.path.isdir(base): print('ข้าม ไม่มีโฟลเดอร์', base); continue
        if src == 'ES':
            import csv as _c
            esc10 = {r['filename']: r for r in _c.DictReader(open(os.path.join(ROOT, d, 'meta', 'esc50.csv'), encoding='utf8')) if r['esc10'] == 'True'}
        for dp, dn, fn in os.walk(base):
            if '/.git' in dp: continue
            for f in sorted(fn):
                if not AUD.search(f): continue
                rel = os.path.relpath(os.path.join(dp, f), os.path.join(ROOT, d))
                if src == 'ES' and f not in esc10: continue
                if src == 'AD' and rel.startswith('sonic-pi/'): continue  # ตัวอย่างเสียงดนตรี ไม่ใช่เสียงของในโลก
                jobs.append((src, rel, os.path.join(dp, f)))
    old = {}
    if OLD and os.path.exists(OLD):
        for r in csv.DictReader(open(OLD, encoding='utf8')):
            if r['ยาว_วินาที']: old[(r['src'], r['path'])] = (float(r['ยาว_วินาที']), int(r['sample_rate']) * 10 + int(r['ช่อง']), float(r['ยอด_dB']), float(r['เฉลี่ย_dB']), 0.0, float(r['ช่วงมีเสียง_วินาที']))
    todo = [j for j in jobs if (j[0], j[1]) not in old]
    print('ไฟล์ทั้งหมด', len(jobs), 'ต้องวัดใหม่', len(todo)); sys.stdout.flush()
    rows = []; got = {}
    with Pool(2) as P:
        for src, rel, m in P.imap(meas, todo, chunksize=16): got[(src, rel)] = m
    if True:
        for k, (src, rel, full) in enumerate(jobs):
            m = old.get((src, rel)) or got.get((src, rel))
            if m is None: rows.append([src, rel, '', '', '', '', '', '', '', '', 'ถอดรหัสไม่ได้']); continue
            dur, srch, pk, rms, a0, a1 = m
            if src == 'FC': real = '1'
            elif src == 'AO': real = '2'
            elif src in ('ES', 'AD'): real = '1'
            elif src == 'MO': real = '0' if re.search(r'binaural|noise/', rel, re.I) else '1'
            else: real = '1' if CC_REAL.search(rel) else ('0' if CC_SYN.search(rel) else '?')
            cat = cat_of(src, rel)
            if src == 'ES': cat = cat_of(src, esc10[os.path.basename(rel)]['category'].replace('_', ' '))
            base = os.path.basename(rel)
            used = '1' if ((base.lower() if src == 'FC' else rel.lower()) in cred) else '0'  # ชื่อไฟล์ของ FilmCow ไม่ซ้ำกันทั้งคลัง คลังอื่นตรวจทั้งที่อยู่
            note = ('ESC-10 ' + esc10[base]['category'] + ' จากไฟล์ Freesound ' + esc10[base]['src_file']) if src == 'ES' else ''
            rows.append([src, rel, cat, real, '%.3f' % dur, srch // 10, srch % 10, '%.1f' % pk, '%.1f' % rms, '%.3f' % (a1 - a0), used + (' ' + note if note else '')])
            if k % 1000 == 999: print('วัดแล้ว', k + 1); sys.stdout.flush()
    rows.sort(key=lambda r: (r[0], r[1].lower()))
    with open(OUT, 'w', encoding='utf8', newline='') as f:
        w = csv.writer(f); w.writerow(['src', 'path', 'หมวด', 'real', 'ยาว_วินาที', 'sample_rate', 'ช่อง', 'ยอด_dB', 'เฉลี่ย_dB', 'ช่วงมีเสียง_วินาที', 'ใช้ในเกมแล้ว_และหมายเหตุ']); w.writerows(rows)
    print('เขียน', len(rows), 'แถว ->', OUT)
if __name__ == '__main__': main()
