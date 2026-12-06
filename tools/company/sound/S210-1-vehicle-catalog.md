# S210-1 บัญชีเสียงบันทึกจริงสำหรับการจราจรและชีวิตบนถนนเมืองใหญ่ (รอบ 210)

ฝ่ายเสียง ใบสั่งงาน S210-1 วันที่ 6 ธ.ค. 2569
สถานะ: เขียนครบทุกกลุ่มแล้ว (A ถึง F และสรุปท้าย)

**คำเตือนสำคัญ: ยังไม่มีใครฟังไฟล์เหล่านี้เลย** ผู้จัดทำฟังเสียงไม่ได้ ตัดสินจากชื่อไฟล์ คำอธิบายของคลัง และค่าที่วัดด้วย ffprobe/ffmpeg เท่านั้น ก่อนนำเข้าเกมต้องมีคนฟังทุกไฟล์

## 0. วิธีทำงานและข้อจำกัด

- ค้นจาก GitHub ด้วย `git clone --depth 1 --filter=blob:none --no-checkout` แล้ว `git ls-tree` รวม 15 คลัง (โคลนไว้ที่ `/home/claude/research/src/S210-*` รายชื่อไฟล์อยู่ที่ `/home/claude/sound/S210/lists/`)
- ดาวน์โหลดไฟล์ตัวอย่างมาวัด 41 ไฟล์ รวม 45 MB (เพดาน 60 ไฟล์ 150 MB) เก็บที่ `/home/claude/sound/S210/cand/<คลัง>/<path เดิม>` วัดด้วย ffprobe (ความยาว อัตราสุ่ม ช่องเสียง) และ ffmpeg volumedetect (ค่าเฉลี่ยและค่ายอด หน่วย dB)
- **ไม่มีใครฟังไฟล์ใดเลย** คำว่า "จริง" ในบัญชีนี้หมายถึง "ชื่อไฟล์และคำอธิบายของคลังบอกว่าเป็นการบันทึกของสิ่งนั้น" เท่านั้น
- แหล่งบนเว็บ (BigSoundBank, Freesound, Zenodo, Wikimedia) เข้าจาก shell ไม่ได้ จึง **ยังไม่ได้ดาวน์โหลดและยังไม่ได้วัด** ตัวเลขที่ให้เป็นตัวเลขที่หน้าเว็บนั้นแสดงเอง ต้องมีคนดาวน์โหลดด้วยมือ
- ตรวจ "เคยใช้แล้ว" โดยค้นชื่อ path ตัวพิมพ์เล็กใน `used209.json` (ช่อง text 3,640 รายการ) และ `src209.json` ข้อควรระวัง: บัญชีมีรายการระดับแพ็กที่ไม่ระบุไฟล์ เช่น `kenney_impactsounds (cc0, via github ...)` และ `100-cc0-sfx-2 (cc0, via github ...)` ไฟล์จากสองแพ็กนี้จึงยืนยันว่า "ไม่เคยใช้" ได้ไม่เต็มร้อย
- หน้าเว็บที่เปิดไม่ได้ (ระบบไม่อนุมัติทันเวลา ไม่ได้ลองซ้ำ): `https://api.github.com/search/repositories?...`, `https://bigsoundbank.com/scooter-passage-s0533.html`, `https://freesound.org/people/gezortenplotz/sounds/44796/`
- ใช้คำสั่งเครื่องมือไปประมาณ 40 ครั้ง

## 1. แหล่งเสียง ใบอนุญาต และบรรทัดเครดิต

### 1.1 แหล่งบน GitHub (ดึงด้วย git ได้ทันที วัดแล้ว)

| รหัส | คลัง | ใบอนุญาต และไฟล์ที่อ่านยืนยัน | ต้องให้เครดิต / บรรทัดเครดิต |
|---|---|---|---|
| FC | https://github.com/mcdoolz/filmcow-recorded-sounds (กระจกของผู้อื่น ไม่ใช่ของ FilmCow เอง) | เงื่อนไข FilmCow royalty-free ตามที่ R21 บันทึก (ในคลังไม่มีไฟล์ใบอนุญาต README ชี้ไป filmcow.itch.io/filmcow-sfx) **รอบนี้ไม่ได้อ่านซ้ำ อ้างตาม R21** | ไม่บังคับ แนะนำ: `Sound effects: FilmCow Royalty Free Sound Effects Library (filmcow.itch.io/filmcow-sfx)` |
| L | https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds (รวมแพ็กของ Ben Burnes, Kenney และอื่นๆ) | CC0 ตามไฟล์ `LICENSE` ที่ R21 บันทึก **รอบนี้ไม่ได้อ่านซ้ำ** | ไม่บังคับ |
| BL | https://github.com/rafaelmardojai/blanket (แอปเสียงบรรยากาศ เสียงมาจาก Freesound/SoundBible) | อ่าน `SOUNDS_LICENSING.md`: City = gezortenplotz, แก้ไขโดย Porrumentzio, "CC BY" (ไม่ระบุรุ่น); Train = SDLx "CC BY 3.0"; Coffee Shop = stephan "Public Domain"; Pink noise และ White noise เป็น CC BY-SA ห้ามใช้ ไฟล์ `COPYING` ของตัวแอปไม่ได้เปิดอ่าน ห้ามนำโค้ดมา | ต้องให้เครดิต: `City by gezortenplotz (https://freesound.org/people/gezortenplotz/sounds/44796/), edited by Porrumentzio for Blanket, CC BY` **ต้องเปิดหน้า Freesound เติมเลขรุ่น (3.0 หรือ 4.0) ก่อนใช้ หน้านั้นเปิดไม่ได้ในรอบนี้** |
| E | https://github.com/karolpiczak/ESC-50 (คลิปตัดจาก Freesound) | อ่าน `LICENSE` บรรทัด 8 (ทั้งชุด = CC BY-NC ห้ามใช้) บรรทัด 10 (ชุดย่อย ESC-10 = CC BY 3.0) และ `meta/esc50.csv` (sneezing 40 คลิป มี esc10=True ครบ) | ต้องให้เครดิตรายคลิป ตาม `LICENSE` บรรทัด 899 ถึง 901 (ดูตาราง F) |
| OR | https://github.com/OpenRCT2/OpenSoundEffects | อ่าน `README.md` บรรทัด 6 (เสียง = CC BY 4.0 เว้นแต่ระบุอื่น), `Credits.txt` บรรทัด 1 ถึง 21 ("recorded for OpenRCT2 ... CC BY 4.0"), `LICENSE.ASSETS` (Attribution 4.0 International) | ต้องให้เครดิต: `crowd by Ted John (IntelOrca), OpenRCT2 OpenSoundEffects (github.com/OpenRCT2/OpenSoundEffects), CC BY 4.0` และ `hydrolics_tow_truck by Karst van Galen Last (AuraSpecs), OpenRCT2 OpenSoundEffects, CC BY 4.0` |
| KR | https://github.com/KenneyNL/Starter-Kit-Racing | อ่าน `LICENSE` (MIT, Copyright (c) 2023 Kenney) และ `README.md` บรรทัด 10, 64, 66 (โมเดลและเสียง CC0; skid ทำโดย Landeplage, CC0) | ไม่บังคับ |
| PR | https://github.com/pmndrs/racing-game | อ่าน `LICENSE.md` (MIT, "Copyright 2021 pmdrs, contributors") และ `README.md` บรรทัด 9 ("CC0 assets only") **ไม่มีที่ใดบอกต้นทางของเสียงแต่ละไฟล์** | ถ้าถือตาม MIT ต้องคงประกาศ `Copyright 2021 pmdrs, contributors` ไว้ในเครดิต |
| M | https://github.com/remvze/moodist | อ่าน `README.md` บรรทัด 75 ถึง 80: เสียงบางส่วนเป็น Pixabay Content License บางส่วน CC0 **ไม่มีตารางรายไฟล์** และ `src/data/sounds/urban.tsx` ไม่มีข้อมูลเครดิต Pixabay Content License ไม่อยู่ในรายการใบอนุญาตที่เจ้าของอนุญาตในใบสั่งงานนี้ | ไม่บังคับ แต่สถานะใบอนุญาตรายไฟล์ "ยืนยันไม่ได้" ให้หัวหน้าตัดสิน |
| MS | https://github.com/microsoft/MS-SNSD | อ่าน `README.md` บรรทัด 53 ถึง 64: เสียงรบกวนมาจาก Freesound (เลือกเฉพาะ CC0) และ DEMAND (CC BY-SA 3.0 ห้ามใช้) **ไม่มีตารางรายไฟล์** `LICENSE` = MIT ใช้กับโค้ด | ไม่บังคับสำหรับส่วน CC0 |
| RJ | https://github.com/Robj1925/free-sfx-library (กระจกของผู้อื่น) | อ่าน `licenses/redeclipse-ambience/SOURCE.md`: ผู้ทำ garsipal, CC0, ต้นทางคือไฟล์ zip ในกระทู้ redeclipse/base discussions 1347 | ไม่บังคับ |

### 1.2 แหล่งบนเว็บ (ต้องดาวน์โหลดด้วยมือ ยังไม่ได้วัด)

| รหัส | แหล่ง | ใบอนุญาต และหน้าที่อ่านยืนยัน | ต้องให้เครดิต / บรรทัดเครดิต |
|---|---|---|---|
| BSB | https://bigsoundbank.com (ผู้บันทึกหลัก Joseph SARDIN) หมวดยานพาหนะ `https://bigsoundbank.com/search?CatID=VEH` มี 212 เสียง 6 หน้า (เห็นแค่หน้าแรก 40 รายการ) | เปิดอ่าน 2 หน้าเสียง: `truck-passage-4-s1258.html` และ `bus-stop-in-japan-s0909.html` ทั้งสองเขียนว่า "CC0 (public domain): Free and royalty-free" หน้าหมวดเขียนว่าไฟล์ที่หน้าดาวน์โหลดระบุ Free and Royalty Free ใช้เชิงพาณิชย์ได้ **หน้าเสียงอื่นยังไม่ได้เปิดทีละหน้า ต้องดูคำว่า CC0 ในหน้านั้นก่อนกดดาวน์โหลด** | ไม่บังคับ แนะนำ: `Sound: Joseph SARDIN, BigSoundBank.com (CC0)` |
| FS | Freesound ผู้ใช้ kevp888 (Kevin Luce) ต้องมีบัญชี Freesound จึงดาวน์โหลดได้ | เปิดอ่านหน้าเสียง 3 หน้า (833829, 465658, 464722) ทุกหน้าแสดง "Attribution 4.0" | ต้องให้เครดิต เช่น `"250806_201202_PH_Heavy_traffic_in_Manila" by kevp888 (Kevin Luce), https://freesound.org/people/kevp888/sounds/833829/, CC BY 4.0` |
| MAVD | MAVD-traffic dataset https://zenodo.org/record/3338727 | หน้า Zenodo ระบุ "Creative Commons Attribution 4.0 International" | ต้องให้เครดิต: `MAVD-traffic dataset by Pablo Zinemanas, Pablo Cancela, Martín Rocamora (Universidad de la República), https://zenodo.org/record/3338727, CC BY 4.0` |
| WWS | Work With Sounds (workwithsounds.eu พิพิธภัณฑ์ยุโรปหลายแห่ง มีสำเนาใน Wikimedia Commons ชื่อไฟล์ขึ้นต้น `WWS_`) | อ่านหน้าไฟล์ `WWS_MotorcycleTOMOSD7.ogg` ผ่านเว็บกระจก `download.osmand.net/wiki/File:WWS_MotorcycleTOMOSD7.ogg` ระบุ CC BY 4.0 **ไม่ได้เปิดหน้า Commons ต้นทางโดยตรง** | ต้องให้เครดิต: `WWS_MotorcycleTOMOSD7.ogg by Work With Sounds / Technical Museum of Slovenia (recordist Dušan Oblak), CC BY 4.0` |

## 2. กลุ่ม A เครื่องยนต์แยกตามชนิดรถ

คอลัมน์ "ค่าที่วัด" = ความยาววินาที / อัตราสุ่ม Hz / ช่องเสียง / ค่ายอด dB (ค่าเฉลี่ย dB) "ยังไม่วัด" = ตัวเลขจากหน้าเว็บ

| เสียงที่ต้องการ | ผู้สมัคร (รหัสแหล่ง + path หรือ URL) | ใบอนุญาต | ค่าที่วัด | จริงหรือของใกล้เคียง | เคยใช้แล้ว |
|---|---|---|---|---|---|
| A1 มอเตอร์ไซค์เล็ก/สกูตเตอร์ | BSB `https://bigsoundbank.com/scooter-passage-s0533.html` "Scooter Passage" | CC0 ตามประกาศทั้งเว็บ (หน้านี้เปิดไม่ได้) | ยังไม่วัด 0:06 | จริง (ขับผ่าน) ตามชื่อ | ไม่ |
| | BSB `https://bigsoundbank.com/75-cm3-motorcycle-acceleration-s0603.html` "75 cm3 Motorcycle Acceleration" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:08 | จริง (เร่งเครื่อง) ตามชื่อ | ไม่ |
| | WWS `WWS_MotorcycleTOMOSD7.ogg` (Tomos D7 50 ซีซี รถแข่งปี 1962) | CC BY 4.0 | ยังไม่วัด 1:15 Ogg 99 kbps | จริง แต่เป็นรถแข่งโบราณสองจังหวะ ไม่ใช่สกูตเตอร์ปัจจุบัน | ไม่ |
| | KR `audio/engine-motorcycle.ogg` | CC0 | 8.011 / 44100 / 2 / -1.0 (-13.5) | **ยังไม่ยืนยันว่าบันทึกจริง** ความยาวลงตัว 8 วินาทีแบบลูปที่ทำขึ้น ต้องฟังและถามต้นทางก่อน ห้ามนับเป็นของจริง | ไม่ |
| A2 มอเตอร์ไซค์ใหญ่ | BSB `https://bigsoundbank.com/motorcycle-s0281.html` "Motorcycle" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:14 | จริง ตามชื่อ (ไม่ทราบขนาดเครื่อง) | ไม่ |
| | BSB `https://bigsoundbank.com/2-motorcycle-passing-s0906.html` และ `https://bigsoundbank.com/gendarmerie-motorcycle-crossing-s2760.html` (เห็นจากผลค้นหา ยังไม่ได้เปิดหน้า) | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด | จริง (ขับผ่าน) ตามชื่อ | ไม่ |
| | MAVD (มีคลาส motorcycle ในงานวิจัยเท่าที่ทราบ **รายชื่อคลาสเต็มยังไม่ได้ตรวจจากหน้าเว็บ**) | CC BY 4.0 | ยังไม่วัด ไฟล์ยาวราว 15 นาที 48 kHz 24 บิต | จริง แต่ปนอยู่ในเสียงถนน ต้องตัดตามไฟล์ annotation | ไม่ |
| A3 ตุ๊กตุ๊ก/สามล้อเครื่อง | FS `https://freesound.org/people/kevp888/sounds/464722/` "LS_34218_PH_Tricycle.mp3" (นั่งในสามล้อพ่วงข้างที่มะนิลา บันทึกแบบ binaural) | CC BY 4.0 | ยังไม่วัด 3:08 MP3 320 kbps สเตอริโอ 44.1 kHz | **ของใกล้เคียง** (มอเตอร์ไซค์พ่วงข้างฟิลิปปินส์ เสียงจากบนรถ ไม่ใช่ตุ๊กตุ๊กไทย) | ไม่ |
| | BSB `https://bigsoundbank.com/small-gasoline-engine-s0966.html` "Small gasoline engine" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:52 | **ของใกล้เคียง** (เครื่องเบนซินเล็ก ไม่ทราบว่าเป็นเครื่องอะไร) | ไม่ |
| A4 รถเก๋งเบนซิน | FC `A/ambience - car sedan idling.wav` | FilmCow | 61.054 / 48000 / 1 / -20.6 (-34.4) เบามาก ต้องขยายราว 18 dB | จริง (เดินเบา) | ไม่ |
| | BSB `https://bigsoundbank.com/car-passing-50km-h-3-s2987.html`, `...-12-s2996.html`, `...-5-s2989.html` "Car Passing 50km/h" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:17, 0:16, ไม่ทราบ | จริง (ขับผ่าน 50 กม./ชม.) | ไม่ |
| | BSB `https://bigsoundbank.com/car-arrival-stop-departure-s0187.html` "Car (Arrival, Stop, Departure)" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:42 | จริง (เข้ามา จอด ออกตัว ตรงกับโจทย์ชะลอจอดและออกจากซอย) | ไม่ |
| A5 กระบะดีเซล | BSB `https://bigsoundbank.com/big-diesel-engine-s0967.html` "Big diesel engine" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:50 | **ของใกล้เคียง** (ดีเซลใหญ่ ไม่ทราบว่ารถอะไร ไม่ใช่กระบะ) | ไม่ |
| A6 รถตู้ | ไม่พบ | | | | |
| A7 รถเมล์ | BSB `https://bigsoundbank.com/bus-stop-in-japan-s0909.html` "Bus stop in Japan" (คำอธิบาย: Engines, ads, doors, avenue ผู้บันทึก Olivier du Japon) | CC0 (อ่านหน้านี้แล้ว) | ยังไม่วัด 2:41 / 96000 / 2 / 16 บิต WAV 60.4 MB | จริง แต่ปนในบรรยากาศป้ายรถเมล์ญี่ปุ่น มีเสียงโฆษณา (ads) ปนซึ่งอาจมีลิขสิทธิ์ ต้องตัดออก | ไม่ |
| | MAVD (หน้า Zenodo ยกตัวอย่างชนิดรถ car, bus) | CC BY 4.0 | ยังไม่วัด | จริง ปนในเสียงถนน ต้องตัดตาม annotation | ไม่ |
| A8 รถทัวร์ | ไม่พบ | | | | |
| A9 รถบรรทุกกลาง | BSB `https://bigsoundbank.com/truck-engine-s1145.html` "Truck engine" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:36 | จริง (เครื่องรถบรรทุก **ไม่ทราบขนาดรถ**) | ไม่ |
| | BSB `https://bigsoundbank.com/truck-engine-2-s1443.html` "Truck Engine #2" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 1:04 | จริง ไม่ทราบขนาดรถ | ไม่ |
| | BSB `https://bigsoundbank.com/truck-engine-big-accelerations-s1147.html` "Truck engine, big accelerations" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:23 | จริง (เร่งเครื่อง) | ไม่ |
| A10 รถบรรทุกหนัก/รถพ่วง | BSB `https://bigsoundbank.com/truck-passage-4-s1258.html` "Truck, passage 90km/h #4" (หัวลากพร้อมพ่วงขับผ่านราว 90 กม./ชม. มีเสียงนกปน) | CC0 (อ่านหน้านี้แล้ว) | ยังไม่วัด 0:16 / 48000 / 1 / 24 บิต | จริง (ขับผ่าน) | ไม่ |
| A11 รถขยะ | OR `openrct2.sound/samples/hydrolics_tow_truck.flac` | CC BY 4.0 | 0.537 / 44100 / 2 / -15.1 (-30.4) | **ของใกล้เคียง** (ไฮดรอลิกรถลาก ใช้แทนได้แค่จังหวะยกถัง ไม่มีเสียงเครื่องรถขยะ) | ไม่ |
| A12 จักรยาน | BSB `https://bigsoundbank.com/bicycle-rear-wheel-s0140.html` "Bicycle Rear Wheel" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 1:00 | จริง (ล้อหลังหมุนฟรี ไม่ใช่เสียงขี่ผ่าน) | ไม่ |

หมายเหตุกลุ่ม A: FC `A/ambience - motorcycle speeding off.wav` ถูกใช้ไปแล้ว (ช่วง 6.5 ถึง 18.0 วินาที) ห้ามใช้ซ้ำ; M `urban/road.mp3` และ `urban/highway.mp3` ถูกใช้ไปแล้ว; ในบัญชีที่ใช้แล้วมี "mixkit truck start engine หมายเลข 1623" อยู่แล้วด้วย

## 3. กลุ่ม B เหตุการณ์ของรถ

| เสียงที่ต้องการ | ผู้สมัคร | ใบอนุญาต | ค่าที่วัด | จริงหรือของใกล้เคียง | เคยใช้แล้ว |
|---|---|---|---|---|---|
| B1 แตรรถยนต์ | BSB `https://bigsoundbank.com/recent-car-horn-2-s0258.html` "Recent Car Horn #2" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:02 | จริง | ไม่ |
| | BSB `https://bigsoundbank.com/car-honking-at-90-km-h-3-s3438.html` "Car Honking at 90 km/h #3" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:08 | จริง (บีบแตรขณะขับผ่าน) | ไม่ |
| | PR `public/sounds/honk.mp3` | MIT + README ว่า CC0 | 6.348 / 44100 / 2 / -6.6 (-16.2) | **ยังไม่ยืนยัน** ต้นทางไม่ระบุ ไม่รู้ว่าบันทึกจริงหรือไม่ | ไม่ |
| B2 แตรมอเตอร์ไซค์ | ไม่พบ (ใกล้สุด BSB `https://bigsoundbank.com/horn-3-s3506.html` "Horn #3" 0:01 ไม่ทราบว่าแตรรถอะไร) | | | | |
| B3 แตรรถเมล์/รถบรรทุก | BSB `https://bigsoundbank.com/truck-horn-s2721.html` "Truck Horn" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:03 | จริง (ไม่ทราบว่าเป็นแตรลมหรือแตรไฟฟ้า) | ไม่ |
| | BSB `https://bigsoundbank.com/bus-horn-s3594.html` "Bus horn" และ `https://bigsoundbank.com/bus-horns-s3593.html` "Bus horns" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:02 และ 0:03 | จริง | ไม่ |
| B4 เบรกเอี๊ยด | MAVD (หน้า Zenodo ยกตัวอย่างส่วนประกอบ engine, brakes) | CC BY 4.0 | ยังไม่วัด | จริง แต่ต้องตัดออกจากไฟล์ถนนยาว 15 นาทีตาม annotation และอาจมีรถคันอื่นซ้อน | ไม่ |
| B5 ยางลากสั้น | BSB `https://bigsoundbank.com/screeching-tires-1-s2368.html` ถึง `-4-s2371.html` (s2368, s2369, s2370, s2371) "Screeching Tires #1 ถึง #4" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:03, 0:03, 0:03, 0:07 | จริง | ไม่ |
| | KR `audio/skid.ogg` (ผู้ทำ Landeplage) | CC0 | 3.507 / 48000 / 1 / -7.6 (-22.5) | **ยังไม่ยืนยันว่าบันทึกจริง** | ไม่ |
| | PR `public/sounds/tire-brake.mp3` | MIT + README ว่า CC0 | 3.030 / 44100 / 2 / -5.1 (-16.8) | **ยังไม่ยืนยัน** ต้นทางไม่ระบุ | ไม่ |
| B6 เสียงลมเบรก (ฟู่) | FC `A/air duster 1.wav` ถึง `9.wav` | FilmCow | ไฟล์ 1: 0.443 / 48000 / 1 / -3.2 (-20.1) | **ของใกล้เคียง** (กระป๋องลมเป่าฝุ่น ไม่ใช่เบรกลม) | ไม่ |
| B7 ประตูรถเมล์ | BSB "Bus stop in Japan" (ดู A7 คำอธิบายมีคำว่า doors) | CC0 | ยังไม่วัด | จริง แต่ปนในบรรยากาศ ต้องหาช่วงและตัดเอง | ไม่ |
| | FC `S/sliding door large close 1.wav` ถึง `3.wav` | FilmCow | ไม่ได้วัด | **ของใกล้เคียง** (ประตูบานเลื่อนใหญ่) ชุด sliding door large มีรายการในบัญชีที่ใช้แล้ว 6 รายการ ต้องเช็กเลขไฟล์ก่อน | บางไฟล์ใช่ |
| B8 ปิดประตูรถยนต์ | FC `C/car mazda door close 1.wav` ถึง `5.wav` | FilmCow | ไฟล์ 1: 0.591 / 48000 / 1 / -1.1 (-22.6) | จริง | ไม่ |
| | FC `C/car sedan door shut 2.wav`, `4.wav`, `6.wav`, `7.wav` | FilmCow | ไฟล์ 2: 0.463 / 48000 / 1 / -5.3 (-22.3); ไฟล์ 4: 0.541 / 48000 / 1 / -6.9 (-28.2) | จริง | ไฟล์ 1, 3, 5 ใช้แล้ว ห้ามใช้; 2, 4, 6, 7 ยังไม่ใช้ |
| | BSB `https://bigsoundbank.com/car-door-4-s1526.html`, `car-door-3-s1524.html`, `car-door-s0655.html` | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:04, 0:03, 0:22 | จริง | ไม่ |
| B9 สตาร์ตรถยนต์ | BSB `https://bigsoundbank.com/car-starting-and-departure-s0189.html` "Car, Starting and Departure" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:25 | จริง | ไม่ |
| | BSB `https://bigsoundbank.com/car-difficult-start-s0872.html` "Car: Difficult Start" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:46 | จริง (สตาร์ตติดยาก) | ไม่ |
| B10 สตาร์ตมอเตอร์ไซค์ | ไม่พบ | | | | |
| B11 เสียงเตือนถอยหลัง | FC `B/beep 3.wav` | FilmCow | 0.199 / 48000 / 1 / -5.3 (-15.7) | **ของใกล้เคียง** (บี๊บทั่วไป ไม่ใช่สัญญาณถอยของรถ) | ไฟล์ 1, 2 ใช้แล้ว; ไฟล์ 3 ยังไม่ใช้ |
| B12 ไฟเลี้ยวติ๊กๆ | FC `C/clicky button 1.wav` ถึง `14.wav` หรือ `S/switch 1.wav` ถึง `10.wav` | FilmCow | ไม่ได้วัด | **ของใกล้เคียงอย่างอ่อน** (เสียงคลิกปุ่ม ต้องเรียงจังหวะเอง ไม่ใช่รีเลย์ไฟเลี้ยว) | ไม่พบในบัญชี |

ของแถมกลุ่ม B (จริง ยังไม่เคยใช้): FC `C/car sedan door open 1.wav` ถึง `5.wav` (ไฟล์ 1: 0.503 วินาที 48000 Hz โมโน ยอด -10.3), FC `C/car mazda door open 1.wav` ถึง `5.wav`, FC `C/car sedan window rolled down 1.wav` (2.835 วินาที ยอด -6.9) และ `rolled up`, FC `A/ambience - car sedan inside.wav` (56.296 วินาที ยอด -22.8 เสียงในห้องโดยสาร)

## 4. กลุ่ม C รถฉุกเฉิน

| เสียงที่ต้องการ | ผู้สมัคร | ใบอนุญาต | ค่าที่วัด | จริงหรือของใกล้เคียง | เคยใช้แล้ว |
|---|---|---|---|---|---|
| C1 ไซเรนรถพยาบาล | BSB `https://bigsoundbank.com/ambulance-siren-1-s1463.html` "Ambulance, 3 Ton Siren" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:21 | จริง แต่เป็นไซเรนฝรั่งเศสแบบหลายโทน รูปแบบเสียงน่าจะต่างจากรถพยาบาลไทย ต้องให้เจ้าของตัดสิน | ไม่ |
| | BSB `https://bigsoundbank.com/ambulance-siren-2-s1464.html` "2 Ton Siren" และ `https://bigsoundbank.com/2-tons-siren-passage-s2030.html` "2 Tons Siren, Passage" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:09 และ 0:20 | จริง (แบบฝรั่งเศสสองโทน มีทั้งอยู่กับที่และขับผ่าน) | ไม่ |
| | M `public/sounds/urban/ambulance-siren.mp3` | Pixabay หรือ CC0 ไม่ระบุรายไฟล์ | 22.656 / 24000 / 2 / -6.9 (-26.1) | จริงตามชื่อ แต่ **ใบอนุญาตรายไฟล์ยืนยันไม่ได้** และอัตราสุ่มแค่ 24 kHz | ไม่พบในบัญชี |
| C2 ไซเรนรถตำรวจ | BSB `https://bigsoundbank.com/siren-french-gendarmerie-s0886.html` "Gendarmerie, Outdoor Siren" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:21 | จริง (ตำรวจฝรั่งเศส รูปแบบเสียงน่าจะต่างจากไทย) | ไม่ |
| | BSB `https://bigsoundbank.com/gendarmerie-siren-passage-s2029.html` "Gendarmerie, Siren, Passage" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 0:21 | จริง (ขับผ่าน) | ไม่ |
| C3 ไซเรน/แตรรถดับเพลิง | BSB `https://bigsoundbank.com/vehicle-siren-s2731.html` "Vehicle Siren" | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด 1:38 | **ของใกล้เคียง** (ไซเรนรถ ไม่ทราบว่ารถอะไร ไม่มีหลักฐานว่าเป็นรถดับเพลิง) | ไม่ |

## 5. กลุ่ม D เสียงพื้นของเมือง

| เสียงที่ต้องการ | ผู้สมัคร | ใบอนุญาต | ค่าที่วัด | จริงหรือของใกล้เคียง | เคยใช้แล้ว |
|---|---|---|---|---|---|
| D1 จราจรหนาแน่นระยะไกล | BL `data/resources/sounds/city.ogg` (City ของ gezortenplotz) | CC BY (ต้องเติมเลขรุ่น) | 24.650 / 44100 / 2 / -8.0 (-29.5) | จริง (เสียงเมือง) **ยังไม่รู้ว่าเป็นระยะไกลหรือใกล้จนกว่าจะฟัง** | ไม่ |
| | L `100-cc0-sfx-2/sfx100v2_loop_highway.ogg` | CC0 | 16.669 / 48000 / 2 / -5.4 (-28.9) | **ยังไม่ยืนยันว่าบันทึกจริง** (R21 จัดแพ็กนี้เป็น "ไม่ยืนยัน") | ไม่พบชื่อไฟล์ แต่มีรายการระดับแพ็ก 100-cc0-sfx-2 ในบัญชี |
| | BSB `https://bigsoundbank.com/street-and-roads-s0608.html` (เห็นจากผลค้นหา ยังไม่ได้เปิดหน้า) | CC0 ตามประกาศทั้งเว็บ | ยังไม่วัด | จริงตามชื่อ | ไม่ |
| D2 สี่แยกพลุกพล่าน | FS `https://freesound.org/people/kevp888/sounds/465658/` "VOC_190213-1342_HK_Stoplight.wav" (ถนน Nathan ฮ่องกง มีสัญญาณข้ามถนน รถ และคนเดินผ่าน) | CC BY 4.0 | ยังไม่วัด 3:34.7 / 44100 / 2 / 16 บิต | จริง (ทางข้ามที่แยกในเมืองใหญ่เอเชีย) | ไม่ |
| | MAVD (บันทึกที่มอนเตวิเดโอ 4 จุดที่การจราจรต่างกัน) | CC BY 4.0 | ยังไม่วัด ไฟล์ละราว 15 นาที 48 kHz 24 บิต; `audio_validate.zip` 152.3 MB, `audio_test.zip` 402.2 MB, `audio_train.zip` 525.5 MB | จริง (ไม่ได้ยืนยันว่าจุดไหนเป็นสี่แยก) | ไม่ |
| | M `public/sounds/urban/traffic.mp3` | Pixabay หรือ CC0 ไม่ระบุรายไฟล์ | 39.941 / 44100 / 1 / -12.0 (-32.4) | จริงตามชื่อ ใบอนุญาตรายไฟล์ยืนยันไม่ได้ | ไม่พบในบัญชี |
| D3 ถนนชั่วโมงเร่งด่วน | FS `https://freesound.org/people/kevp888/sounds/833829/` "250806_201202_PH_Heavy_traffic_in_Manila" (บนสะพานลอยข้ามถนน EDSA มะนิลา รถเก๋ง มอเตอร์ไซค์ รถบรรทุก รถจี๊ปนีย์ แตร และคนเรียกผู้โดยสาร) | CC BY 4.0 | ยังไม่วัด 4:44.1 / 48000 / 2 / 24 บิต WAV | จริง และใกล้ลักษณะกรุงเทพที่สุดเท่าที่พบ (มีเสียงพูดภาษาฟิลิปปินส์ปน ต้องเลือกช่วง) | ไม่ |
| | M `public/sounds/urban/busy-street.mp3` | Pixabay หรือ CC0 ไม่ระบุรายไฟล์ | 175.416 / 24000 / 2 / -10.6 (-29.6) | จริงตามชื่อ ใบอนุญาตรายไฟล์ยืนยันไม่ได้ | ไม่พบในบัญชี |
| D4 ฝูงชนบนถนนกลางแจ้ง | OR `openrct2.sound/samples/crowd.flac` | CC BY 4.0 | 45.428 / 22050 / 1 / -18.2 (-34.7) | **ของใกล้เคียง** (ฝูงชนจริงที่อัดให้เกมสวนสนุก ไม่ทราบสถานที่ อัตราสุ่มแค่ 22 kHz) | ไม่ |
| | MS `noise_train/Babble_1.wav`, `Babble_2.wav` (มีถึง `Babble_12.wav` และ `noise_test/Babble_1..8.wav`) | CC0 โดยอนุมาน (README ว่าส่วน Freesound เลือกแต่ CC0 และ DEMAND ไม่มีฉากชื่อ babble แต่ **ไม่มีตารางรายไฟล์**) | 81.233 / 16000 / 1 / 0.0 (-25.5) และ 121.059 / 16000 / 1 / 0.0 (-20.9) | **ของใกล้เคียง** (เสียงคนคุยรวม ไม่ทราบว่ากลางแจ้ง อัตราสุ่มแค่ 16 kHz ยอดแตะ 0 dB อาจแตก) | ไม่ |
| | M `public/sounds/urban/crowd.mp3` | | 72.624 / 24000 / 2 / -19.5 (-36.7) | | **ใช้แล้ว** (รายการ "moodist crowd") ห้ามใช้ซ้ำ |
| D5 ตลาดสด | M `public/sounds/places/supermarket.mp3` | Pixabay หรือ CC0 ไม่ระบุรายไฟล์ | 175.152 / 24000 / 2 / -1.2 (-23.4) | **ของใกล้เคียง** (ซูเปอร์มาร์เก็ต ไม่ใช่ตลาดสด) ใบอนุญาตรายไฟล์ยืนยันไม่ได้ | ไม่พบในบัญชี |

หมายเหตุกลุ่ม D: บัญชีที่ใช้แล้วมี "street market in xi'an china" (Pixabay) และ "mixkit walking crowd at subway station loop 358" อยู่แล้ว ห้ามใช้ซ้ำ ของแถม: M `public/sounds/places/subway-station.mp3` (171.096 วินาที 24000 Hz สเตอริโอ ยอด -7.4 ใบอนุญาตรายไฟล์ยืนยันไม่ได้), BL `data/resources/sounds/train.ogg` (SDLx, CC BY 3.0 ไม่ได้วัด), RJ `sounds/redeclipse-ambience/city_15.ogg` (65.520 วินาที 44100 Hz สเตอริโอ ยอด -1.2 เฉลี่ย -16.9) และ `city_16.ogg` (30.000 วินาที ยอด -1.0) เป็น CC0 แต่ผู้ทำเขียนว่าเป็นเสียงที่ "ทำขึ้น" จึง **ยังไม่ยืนยันว่าบันทึกจริง**

## 6. กลุ่ม E ทางข้ามถนน

| เสียงที่ต้องการ | ผู้สมัคร | ใบอนุญาต | ค่าที่วัด | จริงหรือของใกล้เคียง | เคยใช้แล้ว |
|---|---|---|---|---|---|
| E1 เสียงติ๊กบอกตำแหน่งปุ่ม (locator) | FS kevp888 465658 (ไฟล์เดียวกับ E2 ช่วงรอสัญญาณ) | CC BY 4.0 | ยังไม่วัด | **ของใกล้เคียง** (เสียงช่วงรอของสัญญาณฮ่องกง ไม่ใช่ locator tone ตามแบบ ต้องฟังก่อนว่ามีช่วงนี้ชัดหรือไม่) | ไม่ |
| | Freesound jaskfla 470753 "New Zealand Pedestrian Traffic Signal" (มี locator tick ทุก 1.8 วินาทีจริง) | **CC BY-NC 4.0 ห้ามใช้** | | ลงไว้เพื่อกันคนหยิบผิด | |
| E2 สัญญาณให้เดิน | FS `https://freesound.org/people/kevp888/sounds/465658/` "VOC_190213-1342_HK_Stoplight.wav" (เสียงสัญญาณช่วยคนตาบอดข้ามถนนที่ฮ่องกง) | CC BY 4.0 เครดิต: `"VOC_190213-1342_HK_Stoplight.wav" by kevp888 (Kevin Luce), https://freesound.org/people/kevp888/sounds/465658/, CC BY 4.0` | ยังไม่วัด 3:34.7 / 44100 / 2 / 16 บิต | จริง (สัญญาณของฮ่องกง ไม่ใช่ของไทย มีเสียงรถและคนเป็นพื้นหลัง) | ไม่ |
| | Freesound Mxsmanic 139321 (สัญญาณปารีส พูดว่า rouge piéton แล้วมีเสียงรัวและระฆังตอนเขียว 1:07 / 96000 / 2 / 24 บิต) | **หน้าเว็บที่ได้มาไม่แสดงใบอนุญาต ยังยืนยันไม่ได้** | ยังไม่วัด | จริง แต่มีเสียงพูดฝรั่งเศส | ไม่ |
| E3 นกหวีดตำรวจจราจร | L `Micro Pack - Organic Wooshes/Whistle 1.wav` | CC0 | 0.785 / 44100 / 2 / -11.5 (-33.4) | **ของใกล้เคียง** (เสียงหวีดในชุด "วูชจากธรรมชาติ" ไม่ทราบว่าเป็นนกหวีดหรือผิวปาก ไม่ใช่นกหวีดจราจร) | ไฟล์ 1 ยังไม่ใช้; Whistle 2 ถึง 6 มี 5 รายการในบัญชีที่ใช้แล้ว |

FC `S/slide whistle 1.wav` ถึง `16.wav` เป็นนกหวีดเลื่อนของเล่น ไม่เหมาะ ไม่นับ

## 7. กลุ่ม F คนเดินผ่าน

| เสียงที่ต้องการ | ผู้สมัคร | ใบอนุญาต | ค่าที่วัด | จริงหรือของใกล้เคียง | เคยใช้แล้ว |
|---|---|---|---|---|---|
| F1 ฝีเท้าคนอื่นบนคอนกรีต | L `kenney_impactsounds/Audio/footstep_concrete_000.ogg` ถึง `004.ogg` | CC0 | ไฟล์ 000: 0.106 / 44100 / 2 / -0.9 (-20.9) | จริงตามที่ R21 จัด (ก้าวเดี่ยว รองเท้าแบบเดียว) | ไม่พบชื่อไฟล์ แต่มีรายการระดับแพ็ก kenney_impactsounds ในบัญชี ต้องให้ฝ่ายสร้างยืนยัน |
| | FC `W/walking foley.wav` | FilmCow | 38.326 / 48000 / 1 / -10.8 (-25.2) | จริง (เดินต่อเนื่อง **ไม่ทราบพื้นและรองเท้า**) | ไม่ |
| | L `100-cc0-sfx-2/sfx100v2_footstep_01.ogg`, `_02.ogg` | CC0 | ไฟล์ 01: 0.417 / 48000 / 2 / -13.8 (-34.1) | ยังไม่ยืนยันว่าบันทึกจริง ไม่ทราบพื้น | ไม่พบชื่อไฟล์ มีรายการระดับแพ็ก |
| F1ข รองเท้าต่างชนิด (ส้นสูง รองเท้าแตะ ผ้าใบ) | ไม่พบ (cdogs-sdl `boots` และ `tile` ใช้ไปแล้ว) | | | | |
| F2 ไอ | ไม่พบของใหม่ (FC `C/cough 1.wav`, `2.wav` และ "mixkit sick man coughing 2221" ใช้ไปแล้ว; คลาส coughing ของ ESC-50 เป็น CC BY-NC ห้ามใช้) | | | | |
| F3 จาม | E `audio/1-26143-A-21.wav` | CC BY 3.0 เครดิต: `hatsjoe.wav by WIM (http://www.freesound.org/people/WIM/sounds/26143/), CC BY 3.0, clip from ESC-10 (K. J. Piczak)` | 5.000 / 44100 / 1 / -0.5 (-27.7) | จริง | ไม่ |
| | E `audio/1-29680-A-21.wav` | CC BY 3.0 เครดิต: `Sneeze_.wav by HerbertBoland (http://www.freesound.org/people/HerbertBoland/sounds/29680/), CC BY 3.0, clip from ESC-10 (K. J. Piczak)` | 5.000 / 44100 / 1 / -1.0 (-29.3) | จริง | ไม่ |
| | E `audio/1-31748-A-21.wav` | CC BY 3.0 เครดิต: `Sneezing.wav by digifishmusic (http://www.freesound.org/people/digifishmusic/sounds/31748/), CC BY 3.0, clip from ESC-10 (K. J. Piczak)` | 5.000 / 44100 / 1 / -5.6 (-33.9) | จริง (ยังมีอีก 37 คลิปในคลาส sneezing ที่ esc10=True) | ไม่ |
| F4 หัวเราะ | L `BB_Retail Therapy Sample Pack/Laughing on Company Time.wav` | CC0 | 3.558 / 44100 / 2 / -5.0 (-23.9) | จริงตามชื่อ | ไม่ |
| | L `Micro Pack - MadameBerry - Stream Noises/Madameberry - Laugh.wav` | CC0 | 0.987 / 44100 / 2 / -15.4 (-29.4) | จริงตามชื่อ | ไม่ |
| | L `BB_Retail Therapy Sample Pack/B Emoji Followed By Forced Laughter.wav` | CC0 | ไม่ได้วัด | จริงตามชื่อ แต่เป็นหัวเราะแบบแกล้งทำ และอาจมีเสียงพูดนำหน้า | ไม่ |

## 8. แหล่งที่ตรวจแล้วใช้ไม่ได้ (อย่าหยิบผิด)

- ESC-50 นอกชุดย่อย ESC-10: คลาสที่ไม่มี esc10=True อยู่ใต้ CC BY-NC (`LICENSE` บรรทัด 8) ห้ามใช้ทั้งหมด R21 ระบุว่า ESC-10 มีแค่ dog, rooster, rain, sneezing, crying_baby, clock_tick, sea_waves, crackling_fire, helicopter, chainsaw จึงไม่มีคลาสรถ แตร ไซเรน ฝีเท้า ไอ หัวเราะ ที่ใช้ได้
- stuntrally/stuntrally3 (https://github.com/stuntrally/stuntrally3): `data/sounds/_sounds.txt` เขียนว่าเสียงเครื่องยนต์ "recorded in engine-sim" คือเสียงจากโปรแกรมจำลอง = สังเคราะห์ ผิดกฎข้อ 1; `surface/tire_squeal_*` เป็น "old sounds from VDrift" ไม่ระบุใบอนุญาต; ตัวเกมเป็น GPL
- TheDIYGuy999/Rc_Engine_Sound_ESP32: มีไฟล์ 802 ไฟล์ เสียงรถเก็บเป็นไฟล์ .h แบบ 8 บิต 22 kHz ไม่พบไฟล์ใบอนุญาตในรายการไฟล์ (มีแต่ README) = ไม่มีใบอนุญาต ห้ามใช้
- juzzlin/DustRacing2D: `COPYING` เป็น GPL และ `AUTHORS` ไม่มีข้อมูลใบอนุญาตของเสียง แม้ชื่อไฟล์จะมีเลข Freesound (เช่น `src/game/sounds/147242__qubodup__car-engine-loop.wav`) ก็ยังใช้ไม่ได้จนกว่าจะเปิดหน้า Freesound ของแต่ละไฟล์
- microsoft/MS-SNSD ไฟล์ `noise_train/Bus_1.wav`, `Car_1.wav`, `Traffic_1.wav`, `Metro_1.wav`, `Square_1.wav`, `Station_1.wav`: ชื่อตรงกับฉากของชุด DEMAND ซึ่ง README ระบุว่าเป็น CC BY-SA 3.0 ห้ามใช้ (การจับคู่ชื่อกับ DEMAND เป็นการอนุมานของผม README ไม่มีตารางรายไฟล์) และทั้งชุดเป็น 16 kHz โมโน
- Freesound jaskfla 470753 (สัญญาณข้ามถนนนิวซีแลนด์): CC BY-NC 4.0 ห้ามใช้
- Freesound Calcuttan 245287 (CC BY 4.0): เป็นกระดิ่งรถลากคนลากที่กัลกัตตา ไม่ใช่สามล้อเครื่อง ไม่ตรงงาน
- CytopiaTeam/Cytopia: เกมสร้างเมือง แต่มีแค่เพลงและเสียงเมนู ไม่มีเสียงรถ; supertuxkart/stk-code: ไม่มีโฟลเดอร์ `data/sfx` ในคลังนี้
- BL `pink-noise.ogg`, `white-noise.ogg`: CC BY-SA และเป็นเสียงสังเคราะห์ ห้ามใช้

## 9. สรุปท้าย

### (1) เสียงที่ยังหาไม่ได้ (5 ชนิด)
รถตู้ (A6), รถทัวร์ (A8), แตรมอเตอร์ไซค์ (B2), สตาร์ตมอเตอร์ไซค์ (B10), เสียงไอที่ยังไม่เคยใช้ (F2)
ช่องว่างย่อยที่ไม่ได้นับเป็นชนิด: ฝีเท้ารองเท้าต่างชนิด (ส้นสูง แตะ ผ้าใบ), เสียงของไทยแท้ทุกรายการ (ไม่พบการบันทึกในไทยแม้แต่ไฟล์เดียว)

### (2) เสียงที่มีแต่ของใกล้เคียง (11 ชนิด ต้องประกาศว่าเป็นของแทนทุกครั้ง)
ตุ๊กตุ๊ก (A3), กระบะดีเซล (A5), รถขยะ (A11), เสียงลมเบรก (B6), เสียงเตือนถอยหลัง (B11), ไฟเลี้ยวติ๊กๆ (B12), ไซเรนรถดับเพลิง (C3), ฝูงชนบนถนน (D4), ตลาดสด (D5), ติ๊กบอกตำแหน่งปุ่มทางข้าม (E1), นกหวีดตำรวจจราจร (E3)

### (3) ตัวเลขรวม
- ชนิดเสียงที่ต้องการทั้งหมด 39 ชนิด (A 12, B 12, C 3, D 5, E 3, F 4)
- พบการบันทึกจริง 23 ชนิด แบ่งเป็น
  - 6 ชนิดดึงจาก GitHub ได้ทันทีและวัดแล้ว: รถเก๋งเดินเบา (A4), ปิดประตูรถ (B8), เสียงเมือง (D1), ฝีเท้าคอนกรีต (F1), จาม (F3), หัวเราะ (F4)
  - 17 ชนิดมีเฉพาะบนเว็บ ต้องดาวน์โหลดด้วยมือและยังไม่ได้วัด: A1, A2, A7, A9, A10, A12, B1, B3, B4, B5, B7, B9, C1, C2, D2, D3, E2 (ในจำนวนนี้ A7, B4, B7 ฝังอยู่ในไฟล์บรรยากาศยาว ต้องตัดเอง)
- มีแต่ของใกล้เคียง 11 ชนิด, ไม่พบเลย 5 ชนิด
- คลัง GitHub ที่เปิดดู 15 คลัง ใบอนุญาตผ่านและมีไฟล์ตรงงาน 6 คลัง (FC, L, BL, E, OR, KR โดย KR ยังไม่ยืนยันว่าเป็นการบันทึกจริง) มีเงื่อนไขค้าง 4 คลัง (PR, M, MS, RJ) ใช้ไม่ได้หรือไม่มีของ 5 คลัง
- ไฟล์ที่ดาวน์โหลดมาวัด 41 ไฟล์ 45 MB; ในนั้นเป็นไฟล์ที่บัญชีบอกว่าใช้ไปแล้ว 3 ไฟล์ (M highway, road, crowd วัดไว้เพื่อยืนยันเท่านั้น)
- ไม่มีไฟล์ใดถูกตัด แปลง หรือฝังเข้าเกม และไม่มีการแก้ไขอะไรใน `/home/claude/wongtragoon`

### (4) สิ่งที่เจ้าของทำได้เพื่อปิดช่องว่างเร็วที่สุด
1. **ดาวน์โหลดด้วยมือจาก BigSoundBank (CC0 ไม่ต้องเครดิต) ราว 30 ไฟล์** ตาม URL ในตาราง A, B, C เลือกรูปแบบ WAV เก็บชื่อไฟล์เดิม และจดหรือถ่ายภาพบรรทัด "CC0 (public domain)" ของแต่ละหน้าไว้เป็นหลักฐาน วิธีนี้ปิดได้ทันที 13 ชนิด (A1, A2, A7, A9, A10, A12, B1, B3, B5, B7, B9, C1, C2) และได้เสียงรถเก๋งขับผ่านมาเติม A4 ด้วย หมวดยานพาหนะยังมีอีก 5 หน้า (รวม 212 เสียง) ที่ยังไม่ได้ดู อาจมีรถตู้ รถทัวร์ รถขยะ ประตูรถเมล์
2. **สมัครบัญชี Freesound แล้วโหลด 3 ไฟล์ของ kevp888 (CC BY 4.0)**: จราจรหนักมะนิลา (D3), สัญญาณข้ามถนนฮ่องกง (D2, E2), สามล้อพ่วงมะนิลา (ของแทนตุ๊กตุ๊ก) และเปิดหน้า gezortenplotz 44796 เพื่อดูเลขรุ่น CC BY ของ `city.ogg`
3. **โหลด `audio_validate.zip` ของ MAVD-traffic (152.3 MB, CC BY 4.0) พร้อม `annotations_validate.zip`** เพื่อตัดเสียงรถเมล์ รถบรรทุก มอเตอร์ไซค์ และเบรก ตามเวลาที่ annotation บอก
4. **อัดเองในกรุงเทพด้วยโทรศัพท์ (เจ้าของถือสิทธิ์เต็ม และได้เสียงไทยแท้ซึ่งหาไม่ได้จากที่ใด)** ตั้งค่าอัดเป็น WAV 48 kHz ถ้าทำได้ ถือเครื่องนิ่ง บังลม อัดคลิปละ 30 ถึง 60 วินาที เลี่ยงช่วงที่มีเพลงหรือโฆษณาดังและเลี่ยงบทสนทนาที่ฟังรู้ว่าใครพูด รายการที่ควรอัดก่อน เรียงตามความสำคัญ:
   - ตุ๊กตุ๊ก: จอดเดินเบา ออกตัว ขับผ่าน
   - มอเตอร์ไซค์รับจ้าง: สตาร์ต เดินเบา ออกตัว บีบแตร
   - รถเมล์: เข้าป้าย เสียงลมเบรก ประตูเปิดปิด ออกตัว
   - กระบะดีเซลและรถตู้: เดินเบาและขับผ่าน
   - ในรถยนต์: ไฟเลี้ยวติ๊กๆ และเสียงเตือนถอยหลังของรถบรรทุกหรือรถขยะ
   - ทางข้ามที่มีสัญญาณเสียง และนกหวีดตำรวจจราจรหรือ รปภ. โบกรถ
   - ตลาดสดตอนเช้า และทางเท้าที่คนเดินเยอะ (ฝีเท้ารองเท้าแตะ ส้นสูง ผ้าใบ)
   - ไซเรนรถพยาบาล รถตำรวจ รถดับเพลิงของไทย เมื่อมีโอกาส (อัดจากระยะปลอดภัย)
5. **ให้หัวหน้าตัดสิน 3 เรื่องที่ค้าง**: (ก) จะยอมรับไฟล์ moodist ที่ใบอนุญาตเป็น "Pixabay หรือ CC0 ไม่ระบุรายไฟล์" ต่อไปหรือไม่ ทั้งที่ Pixabay ไม่อยู่ในรายการใบอนุญาตของใบสั่งงานนี้ (ข) ไฟล์ของ Kenney Starter Kit Racing และ pmndrs/racing-game ต้องมีคนฟังและหาต้นทางก่อน เพราะไม่มีหลักฐานว่าเป็นการบันทึกจริง (ค) ไซเรนแบบฝรั่งเศสใช้แทนไซเรนไทยได้หรือต้องรออัดเอง

### ข้อสังเกตด้านคุณภาพจากการวัด
- เจ้าของสั่งให้เสียงรถดังขึ้น: FC `car sedan idling` ยอดแค่ -20.6 dB และ `car sedan inside` -22.8 dB ต้องขยายระดับเสียง (การขยายระดับไม่ใช่การเปลี่ยนระดับเสียงสูงต่ำหรือความเร็ว จึงไม่ขัดกฎข้อ 1)
- ไฟล์ moodist ส่วนใหญ่เป็น 24 kHz, OpenRCT2 crowd 22 kHz, MS-SNSD 16 kHz ความคมชัดย่านแหลมต่ำกว่าไฟล์ 44.1 ถึง 48 kHz ของ FC, BL, E, BSB
- MS-SNSD Babble ยอดแตะ 0.0 dB อาจมีเสียงแตก ต้องฟัง
