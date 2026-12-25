# กลองชุดของร้านหยก (รอบ 326) เครื่องมือทำเสียงและหน้าฟังเลือกชุดที่ 18

ยังไม่ได้ใส่ในเกม เกมไม่โหลดโฟลเดอร์นี้ ผู้บงการต้องฟังแล้วเลือกก่อน

- snd/: เสียงที่ทำเสร็จแล้ว 90 ไฟล์ (77 เสียง ที่ลงท้าย .2 คือแบบที่สองของชิ้นเดียวกัน) สเตอริโอ 160 กิโลบิต ตัดความเงียบหน้าเสียงแล้ว วางซ้ายขวาตามที่นั่งคนตีแล้ว
- ชื่อไฟล์ขึ้นต้น y ชุดที่ 1 / b ชุดที่ 2 / v ชุดที่ 3 / n เก้าอี้และกระเดื่อง / p ของเสริม
- fin.json: ชื่อไทย ตำแหน่ง ความยาว ผลต่างซ้ายขวา และไฟล์ต้นทางของทุกเสียง
- pos.py: ตำแหน่งของแต่ละชิ้นรอบตัวคนตี ใช้ชุดเดียวกันในเกม
- ลำดับการทำใหม่ (โฟลเดอร์งาน /home/claude/work โคลนคลังเสียงไว้ที่ /home/claude/kits แบบ --filter=blob:none --no-checkout): build.py, kickfix.py, master.py, noisefix.py, page18.py แล้วทดสอบหน้าด้วย t18.cjs
- gitget.py ดึงหลายไฟล์ในคำขอเดียว ห้ามใช้ git ls-tree -l หรือ checkout ทีละไฟล์กับโคลนแบบ blob:none เพราะจะดึงทีละไฟล์จนค้างหลายนาที

## ที่มาและใบอนุญาต (ใช้ในเกมที่ขายของได้ทั้งหมด)

- ชุดที่ 1: Naked Drums โดย Wilkinson Audio ฉบับ SFZ โดย kinwie ใบอนุญาต CC BY 4.0 ต้องลงเครดิต github.com/studiorack/naked-drums ddf16ef (หน้าใบอนุญาต sfzinstruments.github.io/drums/naked_drums) กลอง Yamaha Recording Custom ทอม 10 12 13 14 16 นิ้ว กลองใหญ่ 22 นิ้ว สแนร์ Ayotte 14 กับ Pearl 13 นิ้ว ฉาบ Sabian กับ Zildjian
- ชุดที่ 2: Big Rusty Drums โดย Karoryfer Samples ใบอนุญาต CC0 github.com/sfzinstruments/karoryfer.big-rusty-drums f07ce00 กลอง Szpaderski (โปแลนด์) ฟลอร์ทอม 22 นิ้วเป็นกลองใหญ่ RMIF (เอสโตเนีย) ตั้งนอน ฉาบ Sabian
- ชุดที่ 3 และของเสริม: Virtuosity Drums โดย Versilian Studios กับ Karoryfer ใบอนุญาต CC0 github.com/sfzinstruments/virtuosity_drums 9f04cf9
- เก้าอี้และกระเดื่อง: Unruly Drums โดย Karoryfer ใบอนุญาต CC0 github.com/sfzinstruments/karoryfer.unruly-drums 9bf75c2
- เคาะไม้: Freesound 110549 โดย Noisehag ใบอนุญาต CC0
- ไม่ใช้ Salamander Drumkit เพราะใบอนุญาตในคลัง (CC BY-SA) กับคำพูดของผู้ทำไม่ตรงกัน
