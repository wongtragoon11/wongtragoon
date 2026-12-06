# R21 บัญชีคลังเสียงบันทึกจริงบน GitHub (บ้าน ถนน ร่างกาย)

วิธีตรวจ: `git clone --depth 1 --filter=blob:none --no-checkout` แล้ว `git ls-tree -r --name-only HEAD` และ `git show HEAD:<ไฟล์ใบอนุญาต>` ทุก repo ที่ลงรายการ (โคลนไว้ที่ /home/claude/research/src/R21-*)
ไม่ได้ดาวน์โหลดไฟล์เสียงจริงเลย จึง "ไม่ได้ฟัง" ไม่ได้วัดความยาว และไม่ได้ยืนยันคุณภาพ ความยาวในตารางมาจาก CATALOG.csv ของ repo Robj1925 เท่านั้น (ช่องว่าง = ไม่ทราบ)

## ส่วน A. รายการ repository

### A1. mcdoolz/filmcow-recorded-sounds  (ใช้อยู่แล้ว) ใช้ได้
- URL: https://github.com/mcdoolz/filmcow-recorded-sounds
- ใบอนุญาต: **ใน repo ไม่มีไฟล์ใบอนุญาต** มีแต่ README.md ซึ่งชี้ไปที่ https://filmcow.itch.io/filmcow-sfx ("Here is the entirety of the recorded sounds collection"). เงื่อนไขอ่านจากหน้า itch.io (WebFetch ไม่ใช่จาก repo): "completely royalty-free basis", ใช้ "personal or commercial" ได้, "You are not required to credit me"
- ข้อห้ามที่หน้า itch ระบุ 3 ข้อ: โครงการรัฐบาลแห่งชาติ, งานบังคับใช้กฎหมาย, กลุ่มที่ SPLC/CAHN จัดเป็นกลุ่มเกลียดชัง (เกมเราไม่เข้าข่าย)
- ต้องให้เครดิต: ไม่ (ใส่ให้ก็ได้) เครดิตที่แนะนำ: "Sound effects: FilmCow Royalty Free Sound Effects Library (filmcow.itch.io/filmcow-sfx)"
- ความเสี่ยง: repo นี้เป็นกระจกของผู้อื่น (mcdoolz) ไม่ใช่ของ FilmCow เอง และไม่มีไฟล์ใบอนุญาตในตัว ให้เก็บภาพหน้า itch.io ไว้เป็นหลักฐาน
- ไฟล์: 3,816 ไฟล์ .wav ทั้งหมด (เสร็จแล้วยังมี path ชื่อ pack.json อยู่ 1 รายการ ไม่ใช่เสียง) ขนาดรวมไม่ทราบ
- เป็นเสียงบันทึกจริง (ชื่อ "recorded sounds collection") โครงสร้าง `<ตัวอักษรแรก>/<ชื่อ> <เลขลำดับ>.wav` เช่น `D/door open 1.wav` ถึง `12`

### A2. lavenderdotpet/CC0-Public-Domain-Sounds  (ใช้อยู่แล้ว) ใช้ได้เป็นบางแพ็ก
- URL: https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds
- ใบอนุญาต: ไฟล์ `LICENSE` บรรทัดแรก "CC0 1.0 Universal" (Creative Commons Legal Code) และแต่ละแพ็กมี `_README.txt` ของ Ben Burnes (BB_, bb -, Micro Pack) ที่เขียนว่า "These sounds are public domain (Creative Commons 0)" และ "linking back ... is encouraged, but not required"; แพ็ก Kenney มี `License.txt` (CC0)
- ต้องให้เครดิต: ไม่ ใส่ให้ก็ได้: "Sounds: Ben Burnes (abstractionmusic.com), Kenney (kenney.nl), CC0"
- ไฟล์เสียง 4,374 ไฟล์: ogg 2,358 / wav 1,662 / m4a 341 / mp3 5 / flac 8 ขนาดรวมประมาณ 1.47 GB (ตัวเลขจาก README ของ Robj1925 ที่รวบรวม repo นี้ ไม่ได้วัดเอง)
- จริงหรือสังเคราะห์: **ปนกัน ต้องเลือกเป็นแพ็ก**
  - บันทึกจริง (ใช้ได้): `BB_Retail Therapy Sample Pack` (186), `bb - ...` (Books/Paper 52, Keyboard 26, Fans and Drones 12, Pill Bottles 31, Toolbox 29, Smol Mechanisms 38, Bottle Plops 20, Rubik 39), `Micro Pack - ...` (Kitchen Knives 34, Melon 28, Paper Cutter 26, Small Can 21, Chairmat 17, NazdyNate Electromagnetic), `MissLavs Sounds`, `kenney_impactsounds` (133), `kenney_rpgaudio` (55)
  - ไม่ยืนยัน (ผมไม่ได้เห็นหลักฐานว่าบันทึกจริง): `100-CC0-SFX`, `100-cc0-sfx-2`, `100-CC0-wood-metal-SFX`, `75-cc0-breaking...`, `30-cc0-sfx-loops`, `40-cc0-water...`, `80-CC0-*` (ชื่อไฟล์แนวเกม น่าจะบันทึกจริงบางส่วน ผู้ทำต้องไปเช็คที่ OpenGameArt ก่อน)
  - ห้ามใช้ (สังเคราะห์/เสียงเกม/ดนตรี): `MMRetroArcade*`, `50-CC0-retro-synth`, `sci-fi*`, `60-sci-fi`, `kenney_digitalaudio`, `kenney_uiaudio`, `kenney_interfacesounds`, `kenney_casinoaudio`, `kenney_voiceover*`, `warfork-cc0`, `BB_2HTC Samples Vol 4*` (ตัวอย่างดนตรี/กลอง), `LQ_interface`
- ข้อควรระวัง: `80-CC0-creature-SFX/` มี cough_01-03, snore.ogg, snore_02.ogg, breath.ogg, burp, eat_01-04 แต่เป็นเสียง "สัตว์ประหลาดในเกม" ที่ทำโดยการแสดงด้วยปาก ไม่ใช่เสียงมนุษย์จริงที่บันทึกใน foley ห้ามนับเป็นเสียงร่างกายจริงจนกว่าจะฟัง

### A3. remvze/moodist (public/sounds)  (ใช้อยู่แล้ว) ใช้ได้แบบมีเงื่อนไข
- URL: https://github.com/remvze/moodist
- ใบอนุญาตโค้ด: ไฟล์ `LICENSE` "MIT License / Copyright (c) 2023 MAZE" ส่วนเสียง README.md หัวข้อ "Third-Party Assets" ว่า "Some sounds ... are subject to different licenses": Pixabay Content License หรือ CC0 **ไม่มีตารางว่าไฟล์ไหนใบอนุญาตไหน** ใน repo (ตรวจ src/data/sounds/*.tsx ไม่ได้ทำ)
- เครดิต: Pixabay ไม่บังคับ; CC0 ไม่บังคับ; MIT ต้องคงประกาศลิขสิทธิ์สำหรับโค้ดเท่านั้น
- ไฟล์: 91 ไฟล์ใน public/sounds (mp3 82, wav 9) ขนาดไม่ทราบ; wav 9 ไฟล์คือ binaural/noise = สังเคราะห์ ห้ามใช้
- บันทึกจริง (ตามชื่อ) ที่ใช้กับเรา: `animals/{birds,chickens,crickets,dog-barking,frog}.mp3`, `nature/{wind-in-trees,walk-on-gravel,walk-on-leaves,jungle}.mp3`, `rain/*.mp3` (heavy-rain, light-rain, rain-on-car-roof, rain-on-leaves, rain-on-window, thunder), `places/{temple,night-village,laundry-room,church,construction-site}.mp3`, `things/{ceiling-fan,keyboard,washing-machine,dryer,boiling-water,clock,paper,windshield-wipers}.mp3`, `urban/{busy-street,traffic,road,crowd,highway,ambulance-siren}.mp3`, `alarm.mp3`

### A4. cxong/cdogs-sdl (sounds/footsteps)  (ใช้อยู่แล้ว) ใช้ได้เฉพาะบางโฟลเดอร์
- URL: https://github.com/cxong/cdogs-sdl
- ไฟล์ `COPYING` = GPL-2 (**ใช้กับโค้ดเท่านั้น** ห้ามเอาโค้ดมา) ส่วนเสียงแต่ละโฟลเดอร์มี `license.txt` ของตัวเอง
- `sounds/footsteps/gravel/license.txt`: CC0 1.0 (freesound Ali_6868 pack 21608) ใช้ได้ ไม่ต้องเครดิต
- `sounds/footsteps/{tile,wood,boots,grass}/license.txt`: "http://creativecommons.org/licenses/by/3.0/" ดัดแปลงจาก freesound swuing (38873 concrete, 38876 wood, 38874 grass) และ ceberation 235524 (tile) ต้องให้เครดิต: `Footsteps by swuing (freesound.org/people/swuing), CC BY 3.0` และ `ceberation (freesound.org/people/ceberation/sounds/235524), CC BY 3.0`
- `sounds/footsteps/metal/license.txt`: CC BY 4.0, Eelke (freesound 462598) ต้องให้เครดิต
- โฟลเดอร์ `tile` ไม่ใช่กระเบื้องจริง แต่ดัดแปลงจากเสียงเดินบนคอนกรีต + เสียงรองเท้าเอี๊ยด เลยเหมาะกับ "พื้นในร่ม" ได้ปานกลาง
- `bones`, `mech`, `dog`, `water` ไม่ได้ตรวจ license.txt ตัวต่อตัว และไม่ตรงกับที่ต้องการ ข้ามไป
- ไฟล์เดินทั้งหมดในโฟลเดอร์ footsteps ประมาณ 100 ไฟล์ .ogg (นับจากรายการ; กลุ่มที่ใช้ได้: gravel 10, tile 9, wood 9, boots 9, metal 8, grass 9) ทั้ง repo มี ogg 407, wav 22, mp3 1 (ส่วนใหญ่เป็นเสียงปืน/ระเบิดของเกม ไม่เกี่ยวข้อง)
- ทั้งหมดดัดแปลงจากการบันทึกจริงบน Freesound แต่ผมไม่ได้ฟัง

### A5. minetest/minetest_game (mods/*/sounds)  (ใช้อยู่แล้ว) **ไม่แนะนำ**
- URL: https://github.com/minetest/minetest_game
- `LICENSE.txt`: โค้ดเป็น MIT แต่ "Licenses of media (textures, models and sounds)" แต่ละ mod มี `license.txt` ที่ระบุหลายใบอนุญาตปนกัน: **CC BY-SA 3.0 / CC BY-SA 4.0** (ห้ามตามกฎของเรา), CC BY 3.0, CC0 โดยไม่ได้จับคู่ชื่อไฟล์เสียงกับใบอนุญาตใน license.txt (mods/default, mods/doors)
- ไฟล์: 108 ogg ใน mods/*/sounds เสียงที่เกี่ยวข้อง: `mods/doors/sounds/doors_door_open.ogg`, `doors_door_close.ogg`, `doors_fencegate_open/close.ogg`, `doors_steel_door_*.ogg`, `mods/default/sounds/default_{dirt,grass,gravel,hard,metal,sand,snow,wood}_footstep.*.ogg`
- สรุป: ใช้ไม่ได้จนกว่าจะแมปไฟล์ต่อไฟล์ว่าเป็น CC0/CC BY (ไม่ได้ทำ) เสียงสไตล์เกมก้อน ไม่ใช่ foley จริงแน่นอน จัดเป็น "ไม่ใช้"

### A6. karolpiczak/ESC-50  (พบใหม่) ใช้ได้เฉพาะ ESC-10
- URL: https://github.com/karolpiczak/ESC-50
- ไฟล์ `LICENSE`: "The dataset as a whole is available under ... Attribution-NonCommercial" และ "The ESC-10 subset is licensed as a Creative Commons Attribution 3.0 Unported". README ย้ำ: "A smaller subset (clips tagged as ESC-10) is distributed under CC BY"; ผู้บันทึกแต่ละคลิปอยู่ใน LICENSE ต้องใส่เครดิตรายคลิป
- ต้องเครดิต: ใช่ (CC BY 3.0) รูปแบบ: `<ชื่อผู้บันทึก>, freesound.org, CC BY 3.0 (ESC-10 / Piczak 2015)` ดึงชื่อผู้บันทึกจาก LICENSE ตามชื่อไฟล์
- ไฟล์ 2,000 ไฟล์ wav (audio/) คลิปละ 5 วินาที ใช้ได้เฉพาะแถวที่ `esc10=True` ใน `meta/esc50.csv` (ทีละ 40 คลิป x 10 คลาส = 400 คลิป) **อย่าใช้อีก 1,600 คลิป (CC BY-NC)**
- คลาสที่ใช้กับเรา (ตรวจรายชื่อจาก esc50.csv แล้ว): dog, rooster, rain, sneezing; คลาสอื่นใน ESC-10 ที่ไม่ตรงงาน: crying_baby, clock_tick, sea_waves, crackling_fire, helicopter, chainsaw
- เป็นบันทึกจริง (คลิปจาก Freesound) ข้อจำกัด: เสียง dog ใน ESC-10 บางคลิปมีเสียงรบกวนพื้นหลัง และต้องตัดจาก 5 วินาที

### A7. Robj1925/free-sfx-library  (พบใหม่) ใช้เป็น "ดัชนี" ไม่ใช่แหล่งหลัก
- URL: https://github.com/Robj1925/free-sfx-library
- ไฟล์ `LICENSE` = CC0 1.0; `LICENSE-NOTES.md` เขียนว่า "Every audio file in `sounds/` is released under ... CC0 1.0 ... Public domain ... The Unlicense" และ "no credit" (ผู้รวบรวมอ้างว่าอ่านใบอนุญาตต้นทางเมื่อ 2026-11-29 ผมไม่ได้ตรวจต้นทางซ้ำ)
- ไฟล์ 7,864 แถวใน `CATALOG.csv` (มีคอลัมน์ duration_s, sample_rate, channels, sha256) ~2.07 GB; 4,348 ไฟล์เป็นสำเนา lavender ที่ตัดซ้ำ จึงใช้ **CATALOG.csv** หาความยาวของไฟล์ lavender ได้ทันที (ผมใช้ตัวนี้เติมคอลัมน์ความยาว)
- เนื้อหาใหม่ที่ไม่ซ้ำ: `sounds/jinglescript-sfx/` 29 ไฟล์ (Kenney + **5 ไฟล์สร้างด้วย AI Stable Audio 3** ห้ามใช้ ไม่ได้ระบุว่าไฟล์ไหน ดู licenses/jinglescript-sfx/SOURCES.md) -> ไม่แนะนำ, `redeclipse-ambience` 11 ไฟล์ (garsipal, CC0; city_15/city_16 เป็นเสียงเมืองจริงหรือไม่ไม่ยืนยัน), `plinkfx` 2,192 ไฟล์ (UI/เกม สังเคราะห์ ห้ามใช้ มีโฟลเดอร์ footstep 96 ไฟล์ ไม่ยืนยันว่าบันทึกจริง), `sfx-kit`/`soundkit`/`stargate`/`barty` เป็นเสียงตัดต่อวิดีโอ/ดนตรี ไม่ใช่ foley
- ข้อควรระวัง: เป็นการรวบรวมโดยบุคคลที่สาม ให้โคลนต้นทางของแต่ละแพ็กแทน

### A8. repo ที่พบแล้วปฏิเสธหรือเก็บสำรอง
- localhostnick/-open-sleep-sounds (https://github.com/localhostnick/-open-sleep-sounds): `LICENSE` CC0 1.0, README อ้าง "100% CC0" 54 ไฟล์ (mp3 46, wav 8) มีฝน/ฟ้าร้อง/จิ้งหรีด/กบ/ลมในต้นไม้/พัดลมเพดาน แต่ **ไม่บอกต้นทางของแต่ละคลิป** ชื่อไฟล์ตรงกับ moodist เกือบหมดจึงน่าจะคัดลอกมา สถานะ "ยืนยันที่มาไม่ได้" ใช้เป็นตัวสำรองเท่านั้น (เช่น `sounds/03-crickets-and-night-wildlife/night-crickets.mp3`, `pond-frogs.mp3`, `sounds/05-wind-and-breeze/wind-in-trees.mp3`, `sounds/01-rain-and-storms/thunderstorm.mp3`, `sounds/06-white-pink-brown-noise/ceiling-fan.mp3`)
- Tafazzolian/still-sounds (https://github.com/Tafazzolian/still-sounds): 25 ogg ไม่มีไฟล์ LICENSE ใบอนุญาตอยู่ในตารางใน README (CC0/CC-BY รายไฟล์) ไม่ได้ตรวจรายไฟล์ -> ไม่ใช้จนกว่าจะตรวจ ไฟล์น่าสนใจ: `files/noise-fridge.ogg`, `noise-fan.ogg`, `noise-large-fan.ogg`, `noise-old-clock.ogg`, `rain-rooftop-simonspiers.ogg`, `night-crickets.ogg`
- wyzowl/sfx-kit (CC0, 320 wav) เป็นเสียงตัดต่อวิดีโอ ไม่ใช่ foley -> ไม่ใช้
- code4fukui/sound-cc0 (LICENSE = Unlicense, README CC0, 9 wav): ระฆัง/สวิตช์ `bell1.wav` (20.4 วินาที, Membeth, Wikimedia), `switch1.wav` (0.385 วินาที) ใช้ได้เล็กน้อย ไม่ยืนยันว่าบันทึกจริงทุกไฟล์
- ตรวจแล้วไม่ใช่ GitHub หรือไม่ผ่านใบอนุญาต (ไม่ได้ใช้): BBC (ห้าม), rawambience/itch, kenney.nl ตรง, OpenGameArt, Hugging Face freesound-commercial-50k (ไม่ใช่ GitHub, ไม่ได้ตรวจ)
- ไม่ได้ตรวจ (หมดงบ): FSD50K (ไม่พบกระจกบน GitHub ที่มีไฟล์เสียง; ตัว dataset อยู่ Zenodo), UrbanSound8K (CC-BY-NC ทั้งชุด -> ห้ามอยู่แล้ว)

## ส่วน B. ตาราง path ที่ใช้ได้จริง
คำย่อ: FC = mcdoolz/filmcow-recorded-sounds, L = lavenderdotpet/CC0-Public-Domain-Sounds, M = remvze/moodist (public/sounds/), E = ESC-50 (เฉพาะ esc10=True), CD = cxong/cdogs-sdl. ตัวเลข "(n)" = จำนวนไฟล์ในชุดเดียวกัน เช่น `door open 1..12` คือ `D/door open 1.wav` ถึง `D/door open 12.wav` (ลำดับ 10,11,12 มีจริงตามรายการ) ความยาวใน [ ] เป็นวินาที

### บ้าน
| เสียง | path (รายการสำรองอย่างน้อย 3 ถ้ามี) |
|---|---|
| ประตูไม้เปิด | FC `D/door open 1..12.wav` (12); FC `C/closet door open 1..4.wav`; L `100-CC0-SFX/door_open.ogg` [0.452]; L `100-CC0-wood-metal-SFX/door_open_01.ogg` [0.433]; L `kenney_rpgaudio/Audio/doorOpen_1.ogg` [0.919], `doorOpen_2.ogg` [1.413] |
| ประตูไม้ปิด | FC `D/door close 1..17.wav` (17); FC `C/closet door close 1..4.wav`; L `100-CC0-SFX/door_close_01..04.ogg` [0.497, 0.859, 0.424, 0.537]; L `kenney_rpgaudio/Audio/doorClose_1..4.ogg` [0.675, 0.612, 0.714, 0.603] |
| เคาะประตู | FC `D/door knock 1..3.wav` และ `D/door knock office.wav`; L `Micro Pack - CaptSubtle - Melon/Knock the Melon 1..3.wav` (เคาะแตงโม ไม่ใช่ประตู ใช้เป็นสำรองต่ำสุด) -> **หาประตูไม้จริงเพิ่มไม่ได้นอก FC** |
| กริ่งประตู ดิงด่อง | FC `D/ding 1..3.wav`; FC `O/oven ding 1..2.wav` (ไม่ใช่กริ่ง); L `100-CC0-SFX/bell_01..03.ogg` [1.3, 0.531, 1.783]; L `kenney_impactsounds/Audio/impactBell_heavy_000..004.ogg` [1.48, 1.741, 0.697, 0.654, 0.301]; ดิงด่องสองจังหวะ: **ไม่พบไฟล์สำเร็จ** ต้องต่อสอง ding เอง |
| กริ่งบัซเซอร์ | FC `B/beep 1..3.wav`; FC `P/poweron 1..3.wav`; FC `B/button pressed 1..15.wav` (บัซเซอร์จริงไม่พบ) |
| ประตูเหล็ก/รั้วเปิด-ปิด | FC `M/metal latch 1..8.wav` + `M/metal latches 1..13.wav`; FC `M/metal hatch 1..7.wav`; FC `M/metal clang 1..5.wav`; L `kenney_rpgaudio/Audio/metalLatch.ogg` [0.261]; L `100-CC0-wood-metal-SFX/metal_sheet_01..06.ogg` |
| ประตูรั้วเลื่อน | FC `S/sliding door 1..12.wav`; FC `S/sliding door large open 1..3.wav` / `large close 1..3.wav`; FC `S/small sliding door opens 1..5.wav`; FC `M/metal panel slide open.wav`, `metal panel slide closed.wav`; FC `M/metal sliding 1..7.wav` (เสียงมอเตอร์รั้วไฟฟ้า: ไม่พบ) |
| ไขกุญแจ/กุญแจใส่ช่อง | L `100-CC0-wood-metal-SFX/keys_01..07.ogg` [0.41, 0.459, 0.482, 0.379, 0.57, 0.637, 0.569]; L `100-CC0-wood-metal-SFX/lock_open_01.ogg` [0.737]; L `100-CC0-SFX/key_open_01.ogg`, `key_open_02.ogg`; L `100-cc0-sfx-2/sfx100v2_lock_open_01.ogg`; FC `S/security system latch 1..4.wav`; L `80-CC0-RPG-SFX/lock_01..03.ogg` (ไม่ยืนยันว่าจริง) |
| สวิตช์ไฟ | FC `L/light switch on.wav`, `L/light switch off.wav`; FC `S/switch 1..10.wav`, `S/switch press 1..9.wav`; L `100-CC0-SFX/switch_01.ogg` [0.231], `switch_02.ogg` [0.457]; code4fukui `switch1.wav` (ผ่าน Robj1925 `sounds/sound-cc0/switch1.wav` [0.385]) |
| หน้าต่างเปิด-ปิด | FC `S/screen door open 1..4.wav` / `close 1..3.wav` (ประตูมุ้งลวด ใกล้สุด); FC `P/plastic panel open 1..4.wav` / `close 1..4.wav`; FC `C/car sedan window rolled down/up` (หน้าต่างรถ ไม่ใช่บ้าน) -> **หน้าต่างบ้านจริง: ไม่พบ** |
| ม่าน | FC `C/clothing movement 1..20.wav`; FC `C/clothes ruffle 1..3.wav`; L `kenney_rpgaudio/Audio/cloth1..4.ogg` [0.661, 0.415, 0.477, 0.384]; ม่านจริง: ไม่พบ |

### ห้องน้ำ
| เสียง | path |
|---|---|
| ก๊อกน้ำไหล | FC `S/sink faucet running 1..3.wav`; FC `F/filling up a cup at the sink 1..4.wav`; FC `P/pouring water down sink 1..4.wav`; L `bb - Fans and Drones (Jul 2021)/Sink and Faucet.wav` [61.0] |
| ล้างมือ | FC `W/washing hands 1..3.wav`; FC `S/sink faucet running 1..3.wav`; L `Sink and Faucet.wav` (ข้างบน) |
| ฝักบัว | FC `S/shower.wav` และ `S/shower 2.wav`; FC `B/bath sounds.wav`; FC `B/bath filled.wav`, `B/bath getting into.wav` |
| โถชักโครกกดน้ำ | FC `T/toilet flushing lid up 1..3.wav` และ `T/toilet flushing lid down 1..2.wav`; L `100-CC0-SFX/toilet_01.ogg` [7.016], `toilet_02.ogg` [4.125] (ไม่ยืนยันว่าจริง) |
| ฝาชักโครก | FC `T/toilet lid closed 1..4.wav`; FC `T/toilet brush placed back in stand 1..3.wav` |
| แปรงสีฟัน | **ไม่พบ** (ใกล้สุด: FC `S/spray bottle 1..9.wav` ไม่ใช่) |
| ผ้าเช็ดตัว | FC `C/clothes ruffle 1..3.wav`, `C/clothing movement 1..20.wav`; L `Retail Therapy/Course Fabric 1..5.wav`, `Scratchy Fabric 1..3.wav` (ผ้าหยาบ ใกล้เคียง) |
| ตู้ยาในห้องน้ำ | FC `M/medicine cabinet opening 1..2.wav` / `closing 1..2.wav` |

### ครัว
| เสียง | path |
|---|---|
| ประตูตู้เย็น เปิด/ปิด | FC `P/plastic panel open/close`, `W/wood and metal cabinet opened 1..4.wav` / `closed 1..4.wav` (ใกล้เคียง) -> **ประตูตู้เย็นจริงไม่พบ** |
| เสียงตู้เย็นฮัม | L `bb - Fans and Drones (Jul 2021)/Refridgerator.wav` [65.438] (สะกดตามไฟล์); Tafazzolian `files/noise-fridge.ogg` (ใบอนุญาตไม่ตรวจ); FC `V/ventilation hum.wav` |
| ไมโครเวฟ ทำงาน | L `bb - Fans and Drones (Jul 2021)/Microwave.wav` [53.742]; ประตู: L `100-CC0-SFX/microwave_door_open.ogg` [0.747], `microwave_door_close.ogg` [0.725]; FC `O/oven ding 1..2.wav` (ตี๊ด); บี๊บไมโครเวฟ: FC `B/beep 1..3.wav` |
| หม้อหุงข้าวกด/ดีด | FC `P/plastic switch 1..4.wav`, `M/metal switch 1..7.wav`, `M/clicky button 1..14.wav`, `L/lever 1..6.wav`; หม้อหุงข้าวจริงไม่พบ |
| กาต้มน้ำไฟฟ้า เดือด/คลิก | L `30-cc0-sfx-loops/water_boiling.ogg` [4.492]; M `things/boiling-water.mp3`; FC `T/teapot handled 1..37.wav`, `T/teapot on table 1..20.wav`; คลิกสวิตช์กา: FC `S/switch press 1..9.wav` |
| จุดเตาแก๊ส | FC `M/match 1..10.wav`, `M/matchbox 1..6.wav`, `G/gas leak.wav`, `L/liquid ...` ไม่ใช่; เสียงจุดเตาแก๊ส (ติ๊กๆ ฟู่): **ไม่พบ** |
| ผัด/ทอด | **ไม่พบ** (ใกล้สุด: FC `S/splash small 1..9.wav` ไม่ใช่) |
| หั่น/สับ | FC `C/cleaver 1..57.wav`; FC `K/knife 1..33.wav`; FC `C/cutting.wav`; L `kenney_rpgaudio/Audio/chop.ogg` [0.24]; L `Micro Pack - Kitchen Knives/Big Knife - Tap 1..3.wav` [2.564, 1.35, 0.798] |
| จาน/ช้อนส้อม | FC `S/silverware chaos 1..28.wav`, `S/silverware dropped 1..4.wav`; FC `P/plate placed on shelf 1..5.wav`, `P/plate take off shelf 1..5.wav`; L `BB_Retail Therapy Sample Pack/Silverware 1..6.wav` [1.365, 1.289, 3.35, 0.294, 0.568, 2.149], `Silverware Ting 1..4.wav` [0.669, 1.034, 0.633, 0.58], `Ceramic Bowl 1..7.wav`; L `kenney_impactsounds/Audio/impactPlate_light_000..004.ogg` [0.542, 0.655, 0.489, 0.528, 0.657] |
| รินน้ำใส่แก้ว | FC `W/water pouring into glass 1..11.wav`; FC `L/liquid pouring 1..7.wav`; FC `F/filling up a cup at the sink 1..4.wav` |
| ดื่ม | FC `D/drinking and swallowing 1..4.wav`; FC `G/gulp 1..5.wav`; FC `S/sipping 1..8.wav` (+ `sipping through empty straw`) |
| กิน/เคี้ยว | **ไม่พบเสียงมนุษย์** (FC `C/cat eating.wav` เป็นแมว; L `80-CC0-creature-SFX/eat_01..04.ogg` เป็นเสียงสัตว์ประหลาดในเกม ห้าม) ใกล้เคียง: FC `B/bag of tortilla chips 1..8.wav`, `G/granola bar wrapper 1..5.wav` |
| ล้างจาน | FC `W/water sounds 1..39.wav`, `S/sink faucet running`, FC `S/silverware chaos`; L `MissLavs Sounds/potsandpansclean.*` (ไฟล์มีจริง ไม่ทราบความยาว) |

### ห้องนั่งเล่น
| เสียง | path |
|---|---|
| พัดลมทำงาน | L `bb - Fans and Drones (Jul 2021)/Small Fan.wav` [43.181], `Large Fan.wav` [67.2], `Computer Fan.wav` [58.128]; M `things/ceiling-fan.mp3`; FC `F/fan friction 1..6.wav` |
| แอร์ ฮัม | L `Fans and Drones/Outdoor AC Unit.wav` [56.356], `Air Vent.wav` [56.039], `Bathroom Fan.wav` [64.914]; FC `A/ambience - air conditioner.wav` |
| แอร์ บี๊บ | FC `B/beep 1..3.wav`, `O/old cell phone button press 1..2.wav`; รีโมทแอร์จริง ไม่พบ |
| ทีวีพึมพำ | FC `T/tube tv turn on 1..2.wav`, `T/tube tv turn off 1..4.wav`; เสียงทีวีพูดไทย ไม่พบ (ไม่ควรมีอยู่ตามลิขสิทธิ์) |
| พิมพ์คีย์บอร์ด | L `bb - Keyboard Sounds (Mar 2021)/Keyboard - Typing 1.wav` [2.13], `Typing 2.wav` [5.819], `Typing Slower.wav` [1.944], `Keyboard - Key 1..4.wav` [0.28-0.48]; FC `T/typing on old keyboard 1..14.wav`; M `things/keyboard.mp3` |
| คลิกเมาส์ | FC `M/mouse click 1..4.wav` และ `M/mouse click double 1..4.wav`; L `bb - Smol Mechanisms (May 2021)/Click Button 1..4.wav`; L `bb - Keyboard Sounds/Model D - Switch 1..7.wav` |
| แจ้งเตือนมือถือ | **เสียงแจ้งเตือนจริงไม่พบ** (ใกล้สุด: FC `D/ding 1..3.wav`, L `NazdyNate - Cell Phone 1..3.wav` เป็นสัญญาณรบกวนแม่เหล็กไฟฟ้า ไม่ใช่แจ้งเตือน) |
| โทรศัพท์ดัง | FC `P/phone ring.wav`, FC `O/old phone ring 1..2.wav`, FC `L/landline phone pick up 1..5.wav`, `hang up 1..8.wav`; ริงโทนมือถือสมัยใหม่ ไม่พบ |
| นั่งโซฟา | FC `S/sit down on squeaky couch 1..8.wav`, `S/sitting on couch 1..4.wav`, FC `O/office chair movement 1..9.wav` |

### ห้องนอน/ร่างกาย
| เสียง | path |
|---|---|
| เตียงลั่น | FC `S/sit down on squeaky couch 1..8.wav` (แทน), `C/chair squeak 1..20.wav`; เตียงจริง ไม่พบ |
| ผ้าห่มขยับ | FC `S/sheets rustling.wav`, FC `C/clothing movement 1..20.wav`, `C/clothes ruffle 1..3.wav`; L `kenney_rpgaudio/Audio/cloth1..4.ogg` |
| นาฬิกาปลุก | M `alarm.mp3`; L `30-cc0-sfx-loops/alarm_01..03.ogg` [1.979, 0.683, 1.054] (ไม่ยืนยันจริง); FC `O/old phone ring 1..2.wav` (แทน) |
| หาว | **ไม่พบ** |
| กรน | L `80-CC0-creature-SFX/snore.ogg`, `80-CC0-creature-sfx-2/snore_02.ogg` (เสียงสัตว์ประหลาด/ไม่ยืนยันว่ามนุษย์ ห้ามใช้จนกว่าจะฟัง) -> ถือว่า **ไม่พบ** |
| ไอ | FC `C/cough 1..2.wav`; L `80-CC0-creature-SFX/cough_01..03.ogg` (ไม่ยืนยัน) |
| จาม | E ESC-10 คลาส sneezing 40 คลิป เช่น `audio/1-26143-A-21.wav`, `1-29680-A-21.wav`, `1-31748-A-21.wav`, `1-47273-A-21.wav`, `2-109505-A-21.wav` (5 วินาที ต้องดูผู้บันทึกใน LICENSE) |
| สูดจมูก | **ไม่พบ** (L `80-CC0-creature-SFX/nose.ogg` ไม่ยืนยัน) |
| ท้องร้อง | **ไม่พบ** |
| อาเจียน | **ไม่พบ** (FC `G/gore into sink.wav` เป็นเสียงเกมสยองขวัญ ไม่แนะนำ) |
| หอบหลังออกกำลัง | **ไม่พบ** (L `80-CC0-creature-SFX/breath.ogg`, `breath_02.ogg` ไม่ยืนยัน) |
| หัวใจเต้น | **ไม่พบ** |
| ร้อง/กรีด (ใช้เป็นเสียงมนุษย์อื่น) | FC `O/oof 1..24.wav`, `B/body hit with grunt 1..3.wav`, `S/scream 1..22.wav` (เสียงแสดงสำหรับหนัง ไม่ใช่เสียงร่างกายธรรมชาติ) |

### ซักผ้า/ทำความสะอาด
| เสียง | path |
|---|---|
| เครื่องซักผ้า | M `things/washing-machine.mp3`, `things/dryer.mp3`, `places/laundry-room.mp3`; FC `C/clothes dryer.wav` |
| กวาดพื้น | **ไม่พบ** (ใกล้: FC `S/scraping across floor 1..4.wav`, `B/bushes 1..21.wav`) |
| ถูพื้น | **ไม่พบ** (ใกล้: FC `T/toilet scrubbing 1..6.wav`) |

### ออกกำลังกาย
| เสียง | path |
|---|---|
| กระโดดเชือก | **ไม่พบ** (FC `S/swoosh 1..9.wav` เฉพาะเสียงตวัด) |
| วางดัมเบล | FC `M/metal hit floor small 1..4.wav`, `medium 1..5.wav`, `large 1..5.wav`; FC `M/metal cup set down 1..6.wav` |
| เสื่อโยคะ | FC `F/foam friction 1..7.wav`, `F/foam bits handled 1..5.wav`, L `Retail Therapy/Smooth Texture 1..9.wav` (ใกล้เคียง) |
| หายใจออกแรงวิดพื้น | **ไม่พบ** (FC `B/body hit with grunt 1..3.wav` เป็นเสียงถูกชก) |
| วิ่งเหยาะบนคอนกรีต | L `kenney_impactsounds/Audio/footstep_concrete_000..004.ogg` ทีละก้าว ต่อเองเป็นจังหวะ; FC `F/footsteps dirt running.wav` (ดิน) |

### เสียงก้าวเดินทีละก้าว
| พื้น | path |
|---|---|
| คอนกรีต/ทางเท้า | L `kenney_impactsounds/Audio/footstep_concrete_000..004.ogg` [0.106, 0.108, 0.113, 0.110, 0.114]; CD `sounds/footsteps/tile/0..8.ogg` (ดัดแปลงจากคอนกรีต CC BY 3.0); CD `sounds/footsteps/boots/0..8.ogg` (CC BY 3.0); CD `sounds/footsteps/gravel/0..9.ogg` (CC0, ลานกรวด); Robj1925 `jinglescript-sfx/footstep-concrete.wav` [0.089] (ไม่แนะนำ ดู A7) |
| กระเบื้องในอาคาร | CD `sounds/footsteps/tile/0..8.ogg` (CC BY 3.0 เครดิต swuing + ceberation); กระเบื้องเซรามิกจริง: **ไม่พบ** |
| พื้นไม้ | L `kenney_impactsounds/Audio/footstep_wood_000..004.ogg` [0.25, 0.252, 0.251, 0.252, 0.248]; CD `sounds/footsteps/wood/0..8.ogg` (CC BY 3.0 เครดิต swuing); L `100-cc0-sfx-2/sfx100v2_footstep_wood_01..04.ogg` [0.265, 0.247, 0.256, 0.373] (ไม่ยืนยันจริง); L `kenney_rpgaudio/Audio/footstep00..09.ogg` (เสียงเดินในเกม RPG รองเท้าหนังบนไม้ [0.2-0.32]) |
| พรม | L `kenney_impactsounds/Audio/footstep_carpet_000..004.ogg` [0.145] (ไฟล์ 002 และ 004 ดูไม่มีใน CATALOG ทุกไฟล์ ตามรายการ git มีครบ 5) |
| พื้นเปียก | L `100-cc0-sfx-2/sfx100v2_footstep_wet_01..03.ogg` [0.283, 0.402, 0.385] (ไม่ยืนยันจริง); CD `sounds/footsteps/water/0..4.ogg` (ไม่ได้ตรวจ license.txt) |
| หญ้า/ดิน/ใบไม้ (ถนนในหมู่บ้าน) | FC `F/footstep grass 1..34.wav`, `F/footstep dirt 1..28.wav`, `F/footstep leaves 1..50.wav`, `F/footsteps grass running.wav`; L `kenney_impactsounds/Audio/footstep_grass_000..004.ogg` [0.59-0.78]; M `nature/walk-on-gravel.mp3`, `nature/walk-on-leaves.mp3` |

### ถนนหมู่บ้านไทย
| เสียง | path |
|---|---|
| มอเตอร์ไซค์ผ่าน | FC `A/ambience - motorcycle speeding off.wav`; M `urban/traffic.mp3`, `urban/road.mp3`; มอเตอร์ไซค์ไทยแท้ ไม่พบ |
| รถยนต์ผ่าน | M `urban/traffic.mp3`, `urban/road.mp3`, `urban/busy-street.mp3`, `urban/highway.mp3`; FC `A/ambience - car sedan idling.wav`, `car sedan inside.wav`; FC `C/car mazda door close 1..5.wav`, `door open 1..5.wav`, `unlocked/locked` (ปิดประตูรถ) |
| รถกระบะ | **ไม่พบ** |
| รถตุ๊กตุ๊ก/เครื่องยนต์เล็ก | FC `A/ambience - small motor and water dripping 1..2.wav` (เครื่องสูบน้ำ ไม่ใช่ตุ๊กตุ๊ก); ตุ๊กตุ๊ก: **ไม่พบ** |
| หมาเห่าไกล | E dog 40 คลิป เช่น `audio/1-100032-A-0.wav`, `1-110389-A-0.wav`, `1-30226-A-0.wav`, `1-30344-A-0.wav`, `2-114280-A-0.wav`; M `animals/dog-barking.mp3`; (ปรับเสียงให้เบาและตัดให้ไกลในเกม) |
| ไก่ขัน | E rooster 40 คลิป เช่น `audio/1-26806-A-1.wav`, `1-27724-A-1.wav`, `1-34119-A-1.wav`, `1-39923-A-1.wav`, `1-40730-A-1.wav`; M `animals/chickens.mp3` (มี chickens ไม่ใช่ rooster ล้วน) |
| นก (ไมนา/นกกระจอก/นกเขา/นกกาเหว่า) | M `animals/birds.mp3`; FC `D/distand bird.wav`; M `animals/woodpecker.mp3`; ระบุสายพันธุ์ไม่ได้ ชนิดตรงตัว: **ไม่พบ** |
| จักจั่น | M `nature/jungle.mp3` (ฟังก่อน ไม่ยืนยันว่ามีจักจั่น); ไม่พบไฟล์จักจั่นโดยตรง |
| จิ้งหรีดกลางคืน | M `animals/crickets.mp3`, `places/night-village.mp3`; สำรอง localhostnick `sounds/03-crickets-and-night-wildlife/night-crickets.mp3` (ที่มาไม่ยืนยัน) |
| ตุ๊กแก | **ไม่พบ** |
| กบหลังฝน | M `animals/frog.mp3`; FC `A/ambience - swamp.wav`; สำรอง localhostnick `pond-frogs.mp3` |
| ลมในต้นไม้ | M `nature/wind-in-trees.mp3`, `nature/wind.mp3`; FC `A/ambience - woods near suburbs.wav`, `L/leaves rustle 1..5.wav`; FC `B/bushes 1..21.wav` |
| ระฆังวัดไกลๆ | M `places/temple.mp3` (ฟังก่อน อาจเป็นบรรยากาศวัดจีน/ญี่ปุ่น); L `kenney_impactsounds/Audio/impactBell_heavy_000..004.ogg`; L `100-CC0-SFX/bell_01..03.ogg`; Robj1925 `sounds/sound-cc0/bell1.wav` [20.409] |
| กระดิ่งรถไอศกรีม/พ่อค้าแม่ค้า | **ไม่พบ** (FC `D/ding`, `G/glass ding 1..11.wav` เป็นแค่เสียงกระทบ ไม่ใช่) |
| เด็กเล่นไกลๆ | **ไม่พบ** (M `places/carousel.mp3` เป็นเสียงม้าหมุน ไม่ใช่) |
| เครื่องตัดหญ้า | **ไม่พบ** |
| ฝนตกบนหลังคา | M `rain/rain-on-car-roof.mp3`, `rain/heavy-rain.mp3`, `rain/light-rain.mp3`, `rain/rain-on-leaves.mp3`; E rain 40 คลิป เช่น `audio/1-17367-A-10.wav`, `1-21189-A-10.wav`, `1-26222-A-10.wav`; L `30-cc0-sfx-loops/rain.ogg` [3.991]; Tafazzolian `rain-rooftop-simonspiers.ogg` |
| ฟ้าร้อง | M `rain/thunder.mp3`; L `100-cc0-sfx-2/sfx100v2_thunder_01.ogg` [5.265] (ไม่ยืนยันจริง); L `Micro Pack - Chairmat/Fake Thunder 1..2.wav` ("fake" = ทำเสียง ห้ามใช้) |

## ส่วน C. สรุปจำนวนและช่องว่าง

จำนวนไฟล์เสียงที่ยืนยันว่า "ใบอนุญาตผ่าน + น่าจะบันทึกจริง" (ตามชื่อแพ็กและ README ไม่ได้ฟัง):
- FC 3,816
- L: Kenney impact 133 + Kenney RPG 55 + แพ็ก BB/bb/Micro/MissLavs ที่นับแล้วประมาณ 560 (Retail 186, Books 52, Rubik 39, Smol 38, Pill 31, Toolbox 29, Keyboard 26, Bottle Plops 20, Fans 12, Kitchen Knives 34, Melon 28, Paper Cutter 26, Small Can 21, Chairmat 17 ... รวม 559; ไม่นับ Micro Pack อื่นที่ไม่ได้นับ) ≈ 750
- E ESC-10: 400 คลิป (เฉพาะ 4 คลาสที่ใช้ได้ = 160)
- CD: ประมาณ 54 ไฟล์ใน gravel/tile/wood/boots/metal/grass ที่ใบอนุญาตผ่าน (ต้องเครดิตทุกโฟลเดอร์ ยกเว้น gravel)
- M: ประมาณ 70 mp3 (ไม่รวม wav สังเคราะห์ 9) แต่ใบอนุญาตรายไฟล์ไม่ยืนยัน
- **รวมที่นับได้ ≈ 3,816 + 750 + 160 + 54 + 70 ≈ 4,850 ไฟล์** (ประมาณการ ไม่ใช่ตัวเลขตรวจรายไฟล์) ไฟล์ที่ไม่ยืนยันอีก ≈ 2,700 ไฟล์ใน lavender (แพ็ก 100-CC0-*, 80-CC0-*, 75-*, 30-*, 40-*) ไม่ได้นับ

เสียงที่ต้องใช้แต่ **ไม่พบบน GitHub เลย** (หรือพบแต่ไม่ใช่เสียงจริง):
เคาะประตู(ใช้ FC ได้ แต่มีน้อย), กริ่งดิงด่อง/บัซเซอร์, หน้าต่างบ้าน, ม่าน, แปรงสีฟัน, ประตูตู้เย็น, หม้อหุงข้าว, จุดเตาแก๊ส, ผัด/ทอด, กิน/เคี้ยว, แจ้งเตือนมือถือ, เตียงลั่น, หาว, กรน, สูดจมูก, ท้องร้อง, อาเจียน, หอบหายใจ, หัวใจเต้น, กวาดพื้น, ถูพื้น, กระโดดเชือก, หายใจวิดพื้น, กระเบื้องเซรามิกจริง, รถกระบะ, ตุ๊กตุ๊ก, มอเตอร์ไซค์ไทยผ่านถนน, นกไทยเฉพาะชนิด (ไมนา/นกกระจอก/นกเขา/นกกาเหว่า), จักจั่น, ตุ๊กแก, กระดิ่งไอศกรีม, เด็กเล่นไกลๆ, เครื่องตัดหญ้า
-> เสียงร่างกาย (หาว กรน สูดจมูก ท้องร้อง อาเจียน หอบ หัวใจ) ต้องบันทึกเองหรือซื้อ ไม่มีบน GitHub ที่ใบอนุญาตผ่านที่ผมหาได้

ข้อจำกัดของงานนี้: ใช้ประมาณ 25 คำสั่ง ไม่ได้ดาวน์โหลด/ฟังไฟล์ ไม่ได้ตรวจใบอนุญาตต้นทางรายไฟล์ของ moodist และ Minetest ไม่ได้ตรวจชื่อผู้บันทึกรายคลิปใน ESC-50 LICENSE ไม่ได้ตรวจ plinkfx, redeclipse, still-sounds ละเอียด และไม่ได้ค้นหา repo ที่รวบรวมเสียงจาก Freesound CC0 เพิ่มเติม (เช่นที่ชื่อ freesound-cc0) ผลค้นหาเว็บให้ repo จำกัด
