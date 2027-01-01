# สารบัญส่วนของโค้ดเกม (สร้างอัตโนมัติโดย build.js ห้ามแก้ด้วยมือ)

เรียงตามลำดับการทำงานจริงในเกม ใช้หาว่าโค้ดเรื่องไหนอยู่ไฟล์ไหน บรรทัดไหน แล้วเปิดอ่านเฉพาะช่วงนั้น

## บล็อก game (โค้ดตัวเกม)

| ลำดับ | ไฟล์ | บรรทัด | ขนาด | เรื่อง |
|---|---|---|---|---|
| 000010 | security-guard.js | 9 | 3K | รอบ 123 (20 พ.ย. 2569): พลังรวม เดิม โจมตี + ป้องกัน x2 + เลือด/10 + ลมปราณ/20 ขั้นส… / DREF162 pw162St pw162Ref POW123 window.__POW123= |
| 000020 | game-core.js | 6 | 31 | PETAPI9,ARENA79 |
| 000030 | world-system.js | 6 | 19 | PWSAFE187 |
| 000040 | audio-engine.js | 7 | 2K | รอบ 188: สถานะชุดเสียงเสริม (ไฟล์ sfx188*.bin) / EXT188 |
| 000050 | ui-manager.js | 6 | 9K | รอบ 99: ตัวเชื่อมระบบสัตว์อสูรและลานประลองเก็บไว้ในตัวเกม ไม่วางบน window คนนอกเรียก… / KEYS |
| 000060 | game-data.js | 5 | 3K | DATA: realms [dmg,hp,qi,need] / R REALM_N realmName |
| 000070 | game-core.js | 11 | 584 | รอบ 209: วันที่ของเช็กอินรายวัน วงล้อ และของประจำวัน ใช้เวลาของเซิร์ฟเวอร์ (เดิมใช้น… / dayKey |
| 000080 | combat-system.js | 5 | 218 | TB |
| 000090 | security-guard.js | 27 | 270 | noclip GMREG |
| 000100 | game-core.js | 16 | 921 | รอบที่ 68: โหมดลื่นสำหรับคอมสเปกต่ำและโทรศัพท์ (เสียงกระตุก แตก สะดุด) เลือกเองอัตโน… / window.__PERF= |
| 000110 | audio-engine.js | 14 | 2K | รอบที่ 69: เสียงแตกและกระตุกบนคอมปกติด้วย สาเหตุหลัก: ตัวเล่นเสียงของเบราว์เซอร์ใช้บ… / window.__ABUF= window.__ABUFK= window.__ACOPT= window.__ |
| 000120 | game-data.js | 23 | 8K | DATA: maps / Z W MD MRM mpw |
| 000130 | game-core.js | 24 | 192 | DX,DY DN |
| 000140 | ui-manager.js | 54 | 1K | รอบ 122: ช่องที่ 3 เป็นหมวด ผู้คน คำตอบและบทสนทนาของผู้คนในเกม แยกจากแชทโลกของผู้เล่… / CATS CATV $ window.__INLOG= |
| 000150 | game-core.js | 30 | 5K | รอบที่ 6: tribDay วันที่ล้มเหลวทัณฑ์สายฟ้าล่าสุด tribPend กำลังรับทัณฑ์ hideLv ผู้พั… / SP0 S SAVEH,BAK_MAX,BAK_GAP bakPre bakKeys |
| 000160 | world-system.js | 10 | 3K | รอบที่ 77: ดินแดนใจกลาง 62 โซนอยู่ท้ายตาราง Z ไกลจากแผนที่เดิม (x และ y ตั้งแต่ 2900… / zIn zoneAt arenaZone inArenaAt inArena |
| 000170 | combat-system.js | 10 | 6K | รอบ 164: + เลือดของวิญญาณที่ฝัง / mhp,mqi,atk |
| 000180 | game-core.js | 57 | 5K | รอบ 183 (27 พ.ย. 2569): ตัวคูณปราณตอนนั่งสมาธิคิดจากจุดเดียว เดิมแต้มนั่งสมาธิถูกเพิ… / dist CHK,HOOK MED183 medReg183 medAdd183 |
| 000183 | item-ledger.js | 8 | 11K | รอบ 284: สมุดของในกระเป๋า จดทุกครั้งที่ของเพิ่มหรือลดพร้อมเหตุ / IL ilNote ilPut ilMw itx ilSync ilMend ilSeal ilBoot |
| 000185 | money-ledger.js | 7 | 14K | รอบ 278: สมุดบัญชีเงิน mny() ทางเดียวที่เงินเปลี่ยนได้ และทะเบียนตัวกันตัวซ่อม grd() / ML MLF MLN mny mnySeal mnyGood mlBoot mlSync GDL grd |
| 000187 | realm-ledger.js | 7 | 7K | รอบ 286: สมุดความก้าวหน้า xpg() ทางเดียวที่ขั้นพลังและแต้มฝึกฝนเปลี่ยนได้ เปิดทันทีหลังอ่านเซฟ / RL RLN xpg xpgSeal xpgGood rlBoot rlSync |
| 000190 | security-guard.js | 33 | 1K | กันวาร์ป (Anti-Teleport): PG = ตำแหน่งที่ถูกต้องล่าสุด การเดินปกติบันทึกผ่าน posNote… / PG posNote posAllow mapCheck INVL |
| 000200 | audio-engine.js | 29 | 144 | เสียงปี๊บสังเคราะห์เดิมเอาออกแล้ว ระบบเสียงจริง (PATCH 13) กำหนดตัวเล่นให้ภายหลัง: ห… / beep |
| 000210 | ui-manager.js | 62 | 9K | รอบที่ 11: จัดข้อความประวัติเข้าหมวด 5 ระบบ / 6 ผู้เล่น / 7 ของที่ได้ แล้วเก็บซ้ำในห… / lastSay,lastSayT,_sayW sayCue,sayAgg monVoices,spOthers, |
| 000220 | world-system.js | 34 | 7K | ปีนเขา: Page Up ปีนขึ้น Page Down ปีนลง (ปุ่มเดียวกันกด Shift ค้างไว้ = เพิ่มลดเสียง… / PEAKS WALLH,ALT_MAX heightAt peakAt altFix |
| 000230 | ui-manager.js | 115 | 540 | render |
| 000240 | game-core.js | 87 | 961 | บันทึกเซฟ (รอบที่ 8): ตรวจผลการเขียนจริง ล้มเหลวติดกัน 3 ครั้งแจ้งผู้เล่นและบันทึกบั… / saveWarn saveWrite |
| 000250 | security-guard.js | 46 | 852 | รอบ 99: ลายเซ็นเซฟ ck คิดจากเนื้อเซฟทั้งก้อน เซฟที่ถูกแก้นอกเกม (แก้ในเครื่องหรือเขี… / sg99 sgSt99 |
| 000260 | game-core.js | 96 | 4K | รอบ 182 (27 พ.ย. 2569): ประวัติข้อความ (chat) และรายการเนื้อหาเกมที่เคยเห็น (snap ขอ… / LOC182 window.__LOC182= locSig182 loc182 CHK.push() |
| 000270 | security-guard.js | 53 | 3K | รอบ 181 (24 พ.ย. 2569 ผู้บงการสั่ง): ความคืบหน้าที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์ต้องมีที่… / ULK181 window.__ULK181= ulkKey181 ulk181 ulkClr181 |
| 000280 | game-core.js | 116 | 2K | รอบที่ 9: ให้ตัวซิงก์ออนไลน์ (อยู่นอกบล็อกเกม) สั่งบันทึกล่าสุดก่อนส่งขึ้นเซิร์ฟเวอร… / addEventListener() document.addEventListe() window.__SAV |
| 000290 | security-guard.js | 78 | 11K | รอบ 178 (24 พ.ย. 2569 ผู้บงการสั่ง ห้ามมีการเล่นแบบไม่ถูกบันทึกอีก): หยุดเกม (เตะออก… / HALTM haltShow haltGo window.__HALT= addEventListener() |
| 000300 | combat-system.js | 101 | 3K | spawn Z.forEach() PCAP |
| 000310 | security-guard.js | 134 | 275 | DA devAcct |
| 000320 | combat-system.js | 124 | 23K | lo hi = สัดส่วนเลือดสูงสุดต่อสายถ้าไม่ป้องกัน (แรงกว่ารอบที่ 6 อีก 1.5 เท่า) r = รัศ… / stepCap TRIB trLvl tribPlan tribSay |
| 000330 | game-core.js | 125 | 4K | รอบ 192: เสียงชนผนังประจำสถานที่ / lastBlockMsg,lastBlockT,moveBlocked blockSay move |
| 000340 | ui-manager.js | 120 | 3K | รอบ 193: ถามรหัสผ่าน (pw: cur รหัสตอนนี้ new รหัสใหม่ gm รหัสผู้พัฒนา) ช่องพิมพ์เป็น… / askO ask endAsk menu confT |
| 000350 | item-economy-system.js | 5 | 16K | inventory / add rem remN QTY CONS |
| 000360 | combat-system.js | 347 | 14K | nearest REACH REACH_BIG reachTier reach |
| 000370 | combat-system.js | 446 | 14K | รอบ 199 (4 ธ.ค. 2569 ผู้บงการ: "ตอนที่ตัวละครอื่นยืนอยู่ แล้วเราได้ยินเสียงเหมือนเขา… / SM199 |
| 000380 | combat-system.js | 567 | 19K | รอบ 125: ผู้พัฒนาสั่ง บอสไม่กดพลังผู้เล่น (เดิมไม่ครบตี้เหลือ 0.2% ครบตี้คูณตามจำนวน… / majorOf gapMulAt partyMulAt partyCount partyNear |
| 000390 | world-system.js | 100 | 962 | window.__MPLM= mapPlaces |
| 000400 | ui-manager.js | 130 | 18K | รอบ 223 ส่วนที่ 2: โลกปัจจุบันมีหมวดรถยนต์ในย่านอยู่บนสุด รถทุกคัน (crv) อยู่ในหมวด … / A |
| 000410 | ui-manager.js | 198 | 8K | รอบ 95: เสียงส่งข้อความ แยกตามช่อง 1 โลก 2 แผนที่ 4 ส่วนตัว ไม่ซ้ำกัน / chSend msg cat rd cyc |
| 000420 | game-core.js | 134 | 2K | setInterval() setInterval() setInterval(save) |
| 000430 | audio-engine.js | 34 | 871 | SOUND ENGINE + AUTOWALK + GATHER / ambOn,walk,lastStep,lastInputT ac later voiceUntil,lastB |
| 000435 | audio-engine.js | 47 | 1K | รอบ 318: หูของผู้เล่น ปกติอยู่ที่ตัว ตอนส่องกล้องดูเพื่อนย้ายไปอยู่ที่เพื่อน / EAR |
| 000440 | game-data.js | 79 | 1K | Object.assign(I) PR SHOP.herb.push() SHOP.smith.push() COIN |
| 000450 | item-economy-system.js | 126 | 390 | coinUse |
| 000460 | game-core.js | 148 | 144 | if(!S.v2){S.v2=1;S.gold=Math.max(S.gold,10000)}if(typeof S.c |
| 000470 | ui-manager.js | 227 | 122 | document.addEventListe() |
| 000480 | game-data.js | 88 | 434 | ND,NP Z.forEach() |
| 000490 | game-core.js | 153 | 4K | รอบ 206: โลกปัจจุบันใช้ตัวหาเส้นทางบนกริดของเขต / awT,awHist setInterval() CHK.push() |
| 000500 | security-guard.js | 141 | 4K | รอบ 143: ล็อกแล้วปลดเองเร็ว ไม่ต้องพูด (เดิมพูดทั้งตอนล็อกและตอนปลด ติดๆ ดับๆ น่ารำค… / saveLockSaid LKF window.__LKF143= window.__LOCKOFF= setI |
| 000510 | ui-manager.js | 232 | 31K | MOBILE MENU UI / isMob MAIN mobSel,mobSig,mobGrp,mobFocus,mobCtxSig,mobCt |
| 000520 | game-core.js | 172 | 2K | รอบ 179 (24 พ.ย. 2569 ผู้บงการแจ้ง เปลี่ยนชื่อแล้วชื่อหาย): เลือกชื่อตัวละครตอนเข้าเ… / NAMEOK179 pickName179 CHK.push() (window.__R5FXH=window( |
| 000530 | security-guard.js | 156 | 796 | PATCH 2 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) / GM_ALLOW S.acct= S.email= S.pname= GM_EMAILS |
| 000540 | game-core.js | 189 | 22 | PEND,PASS |
| 000550 | game-data.js | 94 | 1K | LV lvOk reqTxt Object.assign(I) SHOP.herb.push() |
| 000560 | security-guard.js | 167 | 434 | PATCH14b ซ่อนจากผู้เล่นทั่วไป / setInterval() KEYS.F8= |
| 000570 | ui-manager.js | 418 | 13 | renderMob() |
| 000580 | combat-system.js | 702 | 417 | PATCH 3 (เพิ่มต่อท้าย) บอส ของตก เงิน ช่างฝีมือ เหาะ / BOSSES,BOSS_MS,respMs S.sm= S.sh= S.sx= S.bd= |
| 000590 | game-data.js | 107 | 2K | Object.assign(I) Object.assign(LV) Object.assign() Object.assign() Object.assign() |
| 000600 | item-economy-system.js | 131 | 7K | เก็บของบนพื้น 1 ชิ้น (รอบที่ 5): เอาออกจากพื้นก่อนกันเก็บซ้ำ ตรวจชนิด จำนวน และไอเทม… / takeGround autoLoot dropRowOk dropBad dropChk |
| 000610 | sect-npc-system.js | 5 | 455 | รอบ 108: ยืนนอกเขตแล้วกด Enter เดิมพัง / npcNear _talk A.talk= A.craft= |
| 000620 | game-data.js | 122 | 239 | W.push() Object.assign() W.push() |
| 000630 | item-economy-system.js | 179 | 554 | รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว / _ci coinUse= A.equip= |
| 000640 | combat-system.js | 710 | 372 | A.skills= |
| 000650 | game-core.js | 194 | 2K | ขี่กระบี่เหาะ (คำสั่ง 31 ตุลาคม 2569 รอบที่ 5: ยกเลิกพลังเหาะ ใช้ลมปราณหลอดเดียว) ลม… / flyOwn canFly FLYMAX flyDrain flyW |
| 000660 | combat-system.js | 715 | 285 | การจัดที่เกิดอสูรให้ห่างถิ่นบอส ยุบรวมไว้ที่ระบบ AI อสูร (MAI) ส่วนรอบที่ 5 ท้ายไฟล์ / MS.forEach() |
| 000670 | ui-manager.js | 423 | 1K | PATCH 5 (เพิ่มต่อท้าย) ประกาศ คู่มือ ผู้คน เสียง เรดาร์ / MAIN.push() renderMob() NEWS TIPS |
| 000680 | item-economy-system.js | 186 | 655 | descOf |
| 000690 | sect-npc-system.js | 12 | 233 | NPCDO |
| 000700 | ui-manager.js | 435 | 8K | zn,names GUIDE A.guide= showNews A.news= |
| 000710 | sect-npc-system.js | 17 | 551 | รอบที่ 5: ตัวห่อกระเป๋าเดิมยุบเข้า invMenu/useItem ต้นฉบับแล้ว / NPOS W.forEach() npcAt npcBlk |
| 000720 | world-system.js | 107 | 4K | รอบ 206: สิ่งของหรือสถานที่ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ ไม่ใช่ของคน (ผู้บง… / OBJRX objPt objHint window.__OBJPT= mkSolid |
| 000730 | audio-engine.js | 59 | 493 | รอบ 206: โลกปัจจุบันเล่นเสียงประจำจุดเอง (เสียงใหม่ทั้งหมด) / Object.assign(VD) setInterval() |
| 000740 | ui-manager.js | 456 | 2K | รอบ 149: ราชันอสูรโลกใบเล็กนับเป็นบอส บอกทางแม้อยู่ไกล / A.radar= isBossK A.mradar= A.mradarB= |
| 000750 | item-economy-system.js | 192 | 1K | A.herbMenu= |
| 000760 | ui-manager.js | 468 | 2K | Object.assign(KEYS) renderMob() setTimeout() |
| 000770 | game-data.js | 129 | 14K | PATCH 6 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ระดับสร้างรากฐาน ขั้น 1 ถึงขั้นสูงสุด / Object.assign(I) Object.assign(SK) Object.assign(LV) SHO |
| 000780 | game-data.js | 222 | 67K | รอบที่ 77: อสูรดินแดนใจกลาง (ทะเลดาวกระจาย และทวีปจูเชว่) 50 ชนิดธรรมดา 50 บอสประจำถ… / Object.assign(GV) |
| 000790 | game-data.js | 230 | 8K | Object.assign(BOSSREQ) window.__NL77B= window.__NL77X= |
| 000800 | game-data.js | 235 | 22K | Object.assign(I) |
| 000810 | game-data.js | 239 | 1K | Object.assign(LV) |
| 000820 | game-data.js | 244 | 26K | window.__LEG84= |
| 000830 | game-data.js | 248 | 3K | window.__STO84= Object.assign(I) Object.keys(GV).forEac() |
| 000840 | game-data.js | 257 | 11K | ตารางแผนที่รอบที่ 9: ทุกโซนกว้างยาว 500 ช่อง พิกัดบวก เรียงเป็นตาราง 3 คอลัมน์ (x 50… / G9 |
| 000850 | game-data.js | 338 | 6K | รอบ 183: ตาน้ำทำให้ตัวคูณรวมอย่างน้อย +120% เดิมแผนที่ที่ตัวคูณเกิน 120% (d2 d3) นั่… / medEye183 medReg183() setInterval() MD.phx.fly= Object.a |
| 000860 | item-economy-system.js | 198 | 157 | fdB |
| 000870 | audio-engine.js | 65 | 412 | รอบ 222 ส่วนที่ 10: เสียงประกาศที่นานๆ ครั้งจะใช้ รอถอดรหัสไฟล์ได้นานถึง 2 วินาที (s… / snd18 annSnd |
| 000880 | combat-system.js | 722 | 5K | mp18 spInfo SPF18 spSkill |
| 000890 | item-economy-system.js | 203 | 2K | รอบที่ 20: ในนิยายคัมภีร์วิถีเซียน เรือเหาะ (飞舟) วางหินวิญญาณไว้ในค่ายกลขับเคลื่อน ป… / eatFood bfOf bfSet bfTime bfFill |
| 000900 | world-system.js | 128 | 3K | boatTrip boatUse |
| 000910 | item-economy-system.js | 222 | 1K | foodShop shipShop |
| 000920 | game-data.js | 396 | 1K | รอบที่ 5: หมัดลมปราณ ระยะสูงสุด 5 ก้าว / sk7() sk7() sk7() sk7() sk7() |
| 000930 | combat-system.js | 762 | 2K | skCd skInfo rngTxt teachMenu |
| 000940 | sect-npc-system.js | 27 | 907 | hfee healSvc NPC7 _talk7 A.talk= |
| 000950 | game-data.js | 418 | 488 | W.push() |
| 000960 | ui-manager.js | 477 | 1K | [รวมจากไฟล์แพตช์ 12] PATCH 8 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ลดข้อความท่วมตอนออโต้ + เม… |
| 000970 | sect-npc-system.js | 36 | 762 | รอบที่ 15: ตำแหน่งสำนักเพิ่มโบนัสเดิมอีก 10 เปอร์เซ็นต์ของโบนัสต่อขั้นตำแหน่งที่สูงก… / sectB SECT |
| 000980 | game-data.js | 425 | 1K | Z.push() sk7() sk7() sk7() sk7() |
| 000990 | sect-npc-system.js | 42 | 772 | joinSect sectElder |
| 001000 | world-system.js | 148 | 700 | tele warpTo |
| 001010 | sect-npc-system.js | 48 | 2K | Object.assign(NPC7) |
| 001020 | game-data.js | 436 | 1K | W.push() |
| 001030 | game-core.js | 214 | 328 | medHall183 medReg183() setInterval() |
| 001040 | game-core.js | 220 | 18K | [รวมจากไฟล์แพตช์ 12] PATCH 9 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ระบบตรวจสอบบักอัตโนมัติตลอ… |
| 001050 | ui-manager.js | 489 | 13K | [รวมจากไฟล์แพตช์ 12] PATCH 10 แก้ข้อความท่วมสำหรับผู้เล่นตาบอด: แยกข้อความตอบสนองปุ่… |
| 001060 | world-system.js | 154 | 7K | [รวมจากไฟล์แพตช์ 12] PATCH 11 (เพิ่มต่อท้าย) วงเวทย์เคลื่อนย้ายทุกเมืองใกล้จุดมาถึง,… / nsT,nsV npcSafe |
| 001070 | world-system.js | 204 | 9K | [รวมจากไฟล์แพตช์ 12] PATCH 12 (เพิ่มต่อท้าย) ย้ายบอสหมูป่า, ร้านค้า/สมาคมเป็นอาคารมี… |
| 001080 | game-data.js | 447 | 4K | PATCH 8 สมุนไพรระดับสูงสำหรับเทือกเขาอสูรบรรพกาล (ให้สมกับอสูรและบอสของแผนที่) / Object.assign(I) NP.m= IDESC,SKD,R12IT skDesc Object.ass |
| 001090 | item-economy-system.js | 232 | 29K | รอบที่ 22 (10 พ.ย. 2569): เครื่องประดับ 6 ช่อง อาวุธและเกราะขั้นเทพแปลงกาย ศิลาหลอมศ… / ACSL,ACSK EQSL myEq eqLines selfCard |
| 001100 | security-guard.js | 175 | 919 | GMC22 gmCat22 |
| 001110 | game-data.js | 474 | 361 | dropNames |
| 001120 | game-data.js | 482 | 8K | ขั้นหลอมรวมลมปราณ (ทำเองที่ร้านตีเหล็กและร้านช่างหนังจากของที่อสูรตก ไม่ขายในร้าน) |
| 001130 | game-data.js | 582 | 14K | คำอธิบายไอเทมทุกชิ้น (IDESC) ใช้ใน descOf ต้นฉบับ: กระเป๋า ร้านค้า ค่ายกลสร้างของ แล… / Object.assign(IDESC) |
| 001140 | game-data.js | 746 | 4K | วิชาใหม่ทุกขั้น (สร้างด้วย sk7 ต้นฉบับ) + คำอธิบายวิชาทุกวิชา (SKD) หลักสมดุล: ขั้นส… / R12SK sk12 |
| 001150 | game-data.js | 801 | 8K | คำอธิบายวิชาทุกวิชา (ตัวเลขพลัง ระยะ ปราณ คูลดาวน์ มาจาก skInfo อัตโนมัติ ที่นี่บอกล… / Object.assign(SKD) |
| 001160 | item-economy-system.js | 411 | 12K | PATCH 9 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ร้านแยกตามระดับขั้นใหญ่ + จ่ายด้วยหินวิญญาณหลาย… / MAJOR itemTier,skillTier ST9 fmt9 priceTxt |
| 001170 | ui-manager.js | 595 | 21K | PATCH 10 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ข้อความประจำวันแบบเรียลไทม์ + บันทึกการอัพเดท … / UCATS C_SYS,C_MAP,C_ITEM,C_SKILL,C_FIX _nm _nm() _nm() |
| 001180 | world-system.js | 275 | 5K | PATCH 11 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) เขตปลอดภัยหน้าประตูแผนที่ จุดมาถึงของวงเวทย์เค… / ARR9 ARR_IMM,ARR_HOME,EYE_IMM,EYE_HOME nearB9 EYC9,ARC9 |
| 001190 | ui-manager.js | 758 | 1K | TIPS.push() NEWS.push() |
| 001200 | audio-engine.js | 71 | 715K | PATCH 13 AUDIO (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) คลังเสียงกลาง + ระบบเสียงจากไฟล์จริงผ่าน… |
| 001210 | security-guard.js | 182 | 3K | PATCH 15 (เพิ่มต่อท้าย) ปลดล็อกเมนู GM ด้วยรหัสลับ (เก็บเฉพาะค่า Hash) + ปรับบาลานซ์ / MED_HOURS medBase GM_SALT,GM_HASH,GMK gmHash gmBtn |
| 001220 | ui-manager.js | 771 | 1K | TIPS.push() NEWS.push() renderMob() |
| 001230 | item-economy-system.js | 494 | 5K | PATCH 17 (เพิ่มต่อท้าย) เช็กอินรายวัน วงล้อโชคชะตา ใจยุทธ์ |
| 001240 | sect-npc-system.js | 59 | 5K | PATCH 18 (เพิ่มต่อท้าย) ตำราลับ และข่าวลือยุทธภพ |
| 001250 | combat-system.js | 772 | 6K | PATCH 19 (เพิ่มต่อท้าย) ศาสตร์ต้องห้าม และพยากรณ์ฟ้าลิขิต |
| 001260 | item-economy-system.js | 555 | 3K | PATCH 20 (เพิ่มต่อท้าย) สวนสมุนไพร (Shift+P) และปลดล็อกแอดมินอัตโนมัติสำหรับบัญชีเจ้… |
| 001270 | world-system.js | 311 | 11K | PATCH 15 เฟส 1 ส่วนหมู่บ้าน: ย้ายแผนที่เก่าออกไปไกล ลบป่าชายหมู่บ้าน ทุ่งกระต่ายสี่ท… |
| 001280 | world-system.js | 433 | 27K | PATCH 32 เมืองหลวงขยาย ขั้นที่ 1 (รอบที่ 7 วันที่ 1 พ.ย. 2569) พิกัดบวกทั้งหมด ไม่ลบ… |
| 001290 | world-system.js | 635 | 6K | PATCH 33 ป่าชายหมู่บ้านใต้ คืนสัตว์อสูรระดับต่ำให้เชื่อมกับหมู่บ้าน (รอบที่ 7 วันที่… |
| 001300 | world-system.js | 694 | 12K | PATCH 36 (รอบที่ 9, 6 พ.ย. 2569) ขยายและเปิดแผนที่ทั้งหมด + แผนที่แก่นทองคำ 6 แห่ง ป… |
| 001310 | combat-system.js | 846 | 7K | PATCH 38 (รอบที่ 10e, 6 พ.ย. 2569) ตรวจ: ความเร็วอสูร Shift O / Shift M |
| 001320 | game-core.js | 333 | 4K | PATCH 22 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ความเร็วเดินด้วยแป้นพิมพ์: กดทีละครั้งเดินทันท… |
| 001330 | ui-manager.js | 783 | 2K | PATCH 23 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ปุ่ม L ไม่อ่านหิน, กระเป๋าแยกหินกลาง สูง สุดยอ… / STN23 stnOk23 MAIN.forEach() NGM24,NBAD24 nseg24 |
| 001340 | game-core.js | 373 | 9K | PATCH 26 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ซ่อมประตูสถานพยาบาลที่ตกในทุ่งกระต่าย + ตัวตรว… |
| 001350 | security-guard.js | 215 | 295 | PATCH 27 (เพิ่มต่อท้าย) กฎเหล็ก: ของฝั่งผู้พัฒนา (ตรวจสอบระบบ ตรวจสอบเสียง เร่งแต้มท… / ['diag','spd'].forEach() |
| 001360 | game-core.js | 418 | 963 | say() render() $('app').focus() window.__GAME_OK= |
| 001370 | security-guard.js | 221 | 15K | PATCH GM FULL - เขียนจากโค้ดจริง ไม่มั่ว |
| 001380 | security-guard.js | 368 | 206K | PATCH MP1 เรดาร์ผู้เล่นอื่น (กด P) + รายชื่อคนออนไลน์ (Shift+F1) ย้ายมาใช้ Realtime … |
| 001390 | security-guard.js | 2176 | 744 | PATCH QUOTA แจ้งผู้เล่นเมื่อโควตาเซิร์ฟเวอร์ฟรีเต็ม (ตั้งโดยโค้ดล็อกอินหรือระบบเรดาร… |
| 001400 | audio-engine.js | 1990 | 2K | อัปเดต 30 ตุลาคม 2569: เสียงเดินดังทุกก้าว เปิดเมนูไม่หรี่เสียง ชุดเสียงใหม่ และแก้ต… |
| 001410 | ui-manager.js | 808 | 7K | อัปเดต 30 ตุลาคม 2569 รอบที่ 2: ตำแหน่งผู้เล่นเรียลไทม์ ดนตรีจีนโบราณทุกสถานที่ ปีนเ… |
| 001420 | audio-engine.js | 2004 | 4K | อัปเดต 31 ตุลาคม 2569 รอบที่ 4: เสียงจริงทั้งเกม เสียงเท้าตามพื้นจริง ริมน้ำเป็นโคลน… |
| 001430 | combat-system.js | 897 | 39K | รอบที่ 5 (31 ตุลาคม 2569) ระบบ AI อสูร (MAI): State Machine ของอสูรทุกตัว ตามคำสั่งผ… |
| 001440 | security-guard.js | 2189 | 11K | รอบที่ 5 (31 ตุลาคม 2569): ขั้น 2 รวมลมปราณ กันวาร์ป กันเสกของ ตัวซ่อม ตัวตรวจ (กฎหม… |
| 001450 | item-economy-system.js | 601 | 3K | รอบที่ 5 ส่วน F: ตัวตรวจ ตัวซ่อม คู่มือ ประกาศ ของระบบเลือกจำนวน (กฎหมวด 1) |
| 001460 | combat-system.js | 1191 | 10K | รอบที่ 6 (1 พ.ย. 2569): ตัวตรวจ ตัวซ่อม และข้อความของเพดานขั้นพลังกับทัณฑ์สายฟ้า (กฎ… |
| 001470 | item-economy-system.js | 629 | 4K | PATCH 39 (รอบที่ 12, 6 พ.ย. 2569) ร้านและครูระดับแก่นทองคำกับวิญญาณแรกเริ่ม + วางผู้… / R12NPC R12SHOP place12 |
| 001480 | game-core.js | 426 | 17K | ตัวตรวจเบื้องหลัง (CHK ทุก 4 วินาที, selfCheck ผ่าน __R5DGH) |
| 001490 | ui-manager.js | 846 | 7K | ประกาศอัพเดทและเคล็ดลับ (ตำแหน่งดึงจากผู้คนจริงที่วางแล้ว กันพิกัดในประกาศไม่ตรง) |
| 001500 | world-system.js | 807 | 33K | รอบที่ 14 (ชุดที่ 1) วาสนาระหว่างเดินทาง สมุดจารึก ผู้ชี้ทาง วิเคราะห์ก่อนทำ (กฎหมวด… |
| 001510 | sect-npc-system.js | 114 | 45K | รอบที่ 15 (ชุดที่ 1) ตำแหน่งสำนัก แต้มคุณูปการ ภารกิจสำนัก ออกจากสำนัก และตัวตรวจอาค… |
| 001520 | game-data.js | 891 | 24K | รอบที่ 15 ชุดที่ 4: ของใหม่ประจำเมืองและหมู่บ้าน (อาหาร ยันต์ วัตถุดิบเฉพาะถิ่น อุปก… |
| 001530 | sect-npc-system.js | 524 | 90K | รอบที่ 15 ชุดที่ 8: สำนักส่วนตัวของผู้เล่น (หมวด 4) แนวคิด: ก่อตั้งสำนักเองได้ยากมาก… |
| 001540 | ui-manager.js | 885 | 9K | PATCH 40 (รอบที่ 16, 9 พ.ย. 2569) กดตัวอักษรในกระเป๋าเพื่อเลื่อนหาของ เปิดกระเป๋า (I… |
| 001550 | audio-engine.js | 2025 | 16K | PATCH 42 (รอบที่ 16, 9 พ.ย. 2569) เสียงคุยกับคนใกล้ตัว ปุ่ม ; (รอบ 176: ย้ายไป Shift… |
| 001560 | item-economy-system.js | 673 | 4K | รอบที่ 17: ยันต์เปลี่ยนชื่อ (ราคา 10,000 หินวิญญาณต่ำ ทุกคนซื้อและใช้ได้ที่ร้านของชำท… |
| 001570 | combat-system.js | 1276 | 3K | รอบที่ 18 (10 พ.ย. 2569): อสูรทุกชนิดทุกระดับขั้นเก่งขึ้นอีก 1 เท่าตัว (MPOW = 2) ผู… |
| 001580 | item-economy-system.js | 726 | 6K | รอบที่ 19 ท้ายสคริปต์: ร้านอาหารเหรียญทอง อู่เรือเหาะ ฟื้นต่อเนื่อง ทารกวิญญาณหนีร่า… |
| 001590 | world-system.js | 1129 | 26K | รอบที่ 21 (10 พ.ย. 2569): เรือเหาะวางบนพื้น เดินเข้าไปข้างในได้ มีห้องตามระดับเรือ (… |
| 001600 | item-economy-system.js | 778 | 29K | รอบที่ 22 ท้ายสคริปต์: ช่องอุปกรณ์ ช่างหลอมศาสตรา ร้านเครื่องประดับ กระดานภารกิจค่าห… |
| 001610 | ui-manager.js | 961 | 767 | รอบที่ 28: แชทยาวรวมเป็นข้อความเดียว (ส่งเป็นท่อนเพราะเซิร์ฟเวอร์จำกัดความยาวต่อครั้… / chatSplit CJB chatJoin |
| 001620 | combat-system.js | 1299 | 287 | palN palB palTxt |
| 001630 | world-system.js | 1296 | 1K | รอบที่ 27: บอกที่อยู่และการชนขอบตามสถานที่จริง / whereTxt edgeTxt locXY locTxt |
| 001640 | world-system.js | 1306 | 11K | รอบที่ 23 (10 พ.ย. 2569): เรือหลายชั้น บอกชื่อห้องเมื่อเดินถึง บันได ป้ายแผนผัง เก็บ… |
| 001650 | audio-engine.js | 2138 | 15K | รอบที่ 25 (10 พ.ย. 2569): เสียงสตาร์ทและเร่งเครื่องเรือเหาะ ผู้ติดตามสำนักเดินไปไหนก… |
| 001660 | item-economy-system.js | 930 | 3K | รอบที่ 26 (11 พ.ย. 2569): สูตรสร้างอาวุธและเกราะขั้นวิญญาณแรกเริ่มกับเทพแปลงกาย ใช้ว… |
| 001670 | game-core.js | 580 | 2K | รอบที่ 27 (11 พ.ย. 2569): ล้างเป้าหมายที่ค้างอยู่คนละที่ |
| 001680 | world-system.js | 1376 | 7K | รอบที่ 28 (11 พ.ย. 2569): เครื่องเรือเหาะ (สตาร์ท เร่งเครื่อง คันเร่ง 3 ขั้น) พื้นเร… |
| 001690 | combat-system.js | 1306 | 2K | รอบที่ 29 (11 พ.ย. 2569): คนรอบตัวรู้ว่าใครโยนตำหนักเทพกี่หลัง วิชาใหม่ 3 วิชา ผู้ติ… |
| 001700 | audio-engine.js | 2230 | 3K | รอบที่ 30 (11 พ.ย. 2569): เสียงเครื่องเรือเหาะแบบยาวต่อเนื่อง ได้ยินทั้งในเรือ นอกเร… |
| 001710 | audio-engine.js | 2258 | 45K | รอบ 96: เรือระดับสูงสุดใช้เสียงเครื่องชุดใหม่ เรือระดับกลางใช้เสียงเดิมของระดับสูงสุ… |
| 001720 | combat-system.js | 1324 | 1K | try{(()=>{CHK.push(()=>{const o=[];if(typeof bsStep!=='funct |
| 001730 | sect-npc-system.js | 1110 | 1K | รอบที่ 34: คำสั่งผู้ติดตามอยู่ในเมนูสำนัก (Shift+U) |
| 001740 | ui-manager.js | 970 | 18K | รอบที่ 37: บันทึกเหตุการณ์ทั้งหมด (ทุกข้อความขึ้นจอ เลื่อนอ่านได้ ไม่ถูกรวมหรือตัดทิ… |
| 001750 | item-economy-system.js | 955 | 6K | รอบที่ 38: หินเคลื่อนย้ายความเข้ม ย้ายระดับหลอมจากอุปกรณ์ชิ้นเก่าไปชิ้นใหม่ที่เป็นช่… |
| 001760 | sect-npc-system.js | 1121 | 22K | รอบที่ 39: ระบบทีม (หัวหน้าเรียกและลากลูกทีมไปด้วยได้) และกุญแจเรือเหาะ (ขึ้นเรือของ… |
| 001770 | sect-npc-system.js | 1266 | 3K | รอบที่ 41: สั่งงานผู้ติดตามรายคน ส่งไปแผนที่อื่นได้ (วาร์ปไปเอง) เลือกสถานที่และงาน … |
| 001780 | game-core.js | 602 | 7K | รอบที่ 45: รีเซ็ตอัตโนมัติเมื่อมีไฟล์เกมใหม่บนเว็บ ทุกเครื่องตรวจเองทุก 45 วินาที เจ… |
| 001790 | combat-system.js | 1335 | 12K | รอบที่ 46 |
| 001800 | combat-system.js | 1416 | 4K | รอบที่ 47 |
| 001810 | audio-engine.js | 2561 | 3K | รอบที่ 48 |
| 001820 | game-core.js | 643 | 2K | รอบที่ 49 |
| 001830 | sect-npc-system.js | 1294 | 59K | รอบที่ 50: สัตว์อสูรเลี้ยง (จับ เลี้ยง ขี่ ช่วยสู้ อัปความแข็งแกร่ง) แหวนเก็บอสูร (r… |
| 001840 | ui-manager.js | 1076 | 1K | รอบที่ 50: ข่าวอัปเดตไม่พูดถึงสิทธิ์และเครื่องมือของผู้พัฒนา (คำสั่งผู้พัฒนา 11 พ.ย.… |
| 001850 | audio-engine.js | 2585 | 2K | try{CHK.push(()=>{const o=[];['r_bagop_2','r_bagcl_1'].forEa |
| 001860 | ui-manager.js | 1088 | 3K | try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-1 |
| 001870 | combat-system.js | 1445 | 4K | รอบที่ 51: วิชาหมัดพายุสิบทิศ ฟาด 10 ระลอกภายใน 1 วินาที (ห่างกัน 95 มิลลิวินาที) แต… |
| 001880 | world-system.js | 1427 | 7K | รอบที่ 53: เรือเหาะแยกลำ / Shift+P สัญญาณติดตามผู้เล่น ห้องในเรือเหาะทุกลำใช้พิกัดชุ… |
| 001890 | ui-manager.js | 1117 | 7K | /* ข่าวล่าสุดของแต่ละรอบให้ต่อท้ายตรงนี้เสมอ (ท้ายสุดของตัวเ |
| 001900 | world-system.js | 1477 | 213K | รอบที่ 54 (12 พ.ย. 2569): ถ้ำพำนักและคฤหาสน์ 5 แบบ ดินแดนลับ 5 แห่ง เส้นทางฝึกเพิ่มพ… |
| 001910 | world-system.js | 2690 | 8K | รอบที่ 56 (12 พ.ย. 2569): ห้องในเรือเหาะเป็นห้องปิดจริง (กฎหมวด 20) / เรียกอสูรจากคอ… |
| 001920 | game-core.js | 665 | 18K | รอบที่ 58 (12 พ.ย. 2569): ตัวตรวจบั๊กรายเครื่อง (รหัสเครื่อง) ปัญหา: บางเครื่องเป็นบ… |
| 001930 | game-core.js | 757 | 18K | รอบที่ 59 (12 พ.ย. 2569): ตัวตรวจค่าที่ต้องถูกเสมอ (invariant) และตัวแก้อัตโนมัติ เพ… |
| 001940 | sect-npc-system.js | 1628 | 28K | รอบที่ 63 (13 พ.ย. 2569): สงครามสำนัก (กฎหมวด 22) และโหมดสู้ผู้เล่น 3 แบบ (กฎหมวด 23… |
| 001950 | security-guard.js | 2272 | 14K | รอบที่ 68 (13 พ.ย. 2569): ผู้พัฒนาตั้งเวลากิจกรรมเปิดดินแดนลับและสงครามสำนักได้ (เวล… |
| 001960 | security-guard.js | 2352 | 40K | รอบที่ 69 (13 พ.ย. 2569): ระบบสำรองเซฟบนเซิร์ฟเวอร์ + ผู้พัฒนากู้เซฟผู้เล่นคืนได้ (F… |
| 001970 | security-guard.js | 2621 | 3K | รอบที่ 71 (13 พ.ย. 2569): ผู้พัฒนาเขียนประกาศถึงผู้เล่นทุกคนได้จาก F8 ส่งในช่อง gift… |
| 001980 | sect-npc-system.js | 1794 | 5K | รอบที่ 72 (13 พ.ย. 2569): สัตว์อสูรหายหลังรีเซ็ตเกม ตัวเฝ้าสัตว์อสูรห้ามหาย: จำสัตว์… |
| 001990 | sect-npc-system.js | 1822 | 7K | รอบที่ 75 (14 พ.ย. 2569) 1) ผู้อาวุโสและศิษย์ต้องไม่ค้างในดินแดนลับหรือสงครามสำนักตอ… |
| 002000 | world-system.js | 2753 | 2K | รอบที่ 76 (14 พ.ย. 2569) 1) แขกบนเรือกด X ลงจากเรือได้ทุกที่บนเรือ (ทุกชั้น ทุกห้อง)… |
| 002010 | world-system.js | 2766 | 395K | รอบที่ 77 (14 พ.ย. 2569): ดินแดนใจกลาง 60 สถานที่ (ทะเลดาวกระจาย 30 แห่ง ทวีปจูเชว่ … |
| 002020 | security-guard.js | 2644 | 36K | รอบ 99 (16 พฤศจิกายน 2569): ตรวจเซฟถูกแก้นอกเกม ตัวตรวจ ตัวซ่อม และล้างบันทึกการอัพเ… |
| 002030 | world-system.js | 4205 | 187K | รอบ 100 (16 พฤศจิกายน 2569): สำนักใหญ่ทวีปจูเชว่ พระราชวังศักดิ์สิทธิ์ แดนศักดิ์สิทธ… |
| 002040 | sect-npc-system.js | 1870 | 5K | รอบ 104: ผู้ติดตามล่าอสูรต่อตอนเจ้าออฟไลน์ ผู้ติดตามที่ถูกสั่งให้ล่าอสูรในแผนที่ป่า … |
| 002050 | item-economy-system.js | 995 | 8K | รอบ 121: ตัวตรวจสวมอุปกรณ์ตลอดเวลา ทุกครั้งที่สวมอาวุธ เกราะ หรือเครื่องประดับ ถ้าขอ… |
| 002060 | ui-manager.js | 1167 | 8K | รอบ 121 (19 พ.ย. 2569): ข่าวแก้บั๊ก (เครื่องมือตรวจผู้เล่นของผู้พัฒนาไม่ลงข่าว ตามกฎ… |
| 002070 | combat-system.js | 1480 | 15K | รอบ 125 ต่อ (20 พ.ย. 2569): บอส ผู้พัฒนาสั่ง บอสไม่กดพลังผู้เล่น ป้องกันหนา ตีแรง ผู… |
| 002080 | combat-system.js | 1561 | 4K | รอบ 125 (20 พ.ย. 2569): ผู้เล่นพลังใกล้กันตีกันไม่ตาย (ตัวคำนวณอยู่ที่ pvpFloor125 ใ… |
| 002090 | topup-system.js | 6 | 138K | รอบ 126 (20 พ.ย. 2569): ระบบเติมเกม หยกเซียน (จุดตาย ห้ามผิดพลาด) ความปลอดภัย: ยอดหย… |
| 002100 | security-guard.js | 2749 | 7K | รอบ 127 (20 พ.ย. 2569): ตัวจับพลังเกินจริง (เฉพาะผู้พัฒนา) คนแก้โค้ดในเครื่องตัวเองส… |
| 002110 | game-core.js | 833 | 8K | รอบ 142 (21 พ.ย. 2569): เพศตัวละคร ชาย / หญิง (ผู้พัฒนาสั่ง) S.sex = 'm' ชาย / 'f' ห… |
| 002120 | security-guard.js | 2805 | 34K | รอบ 144 (21 พ.ย. 2569): แอดมิน (ผู้พัฒนาแต่งตั้ง และกำหนดสิทธิ์ทีละคน) ข้อมูล: admin… |
| 002130 | ui-manager.js | 1205 | 14K | รอบ 159 (22 พ.ย. 2569 ผู้บงการสั่ง): เลือกเป้าผู้เล่นและศิษย์ด้วย Tab ดูข้อมูลผู้เล่… |
| 002140 | item-economy-system.js | 1049 | 8K | รอบ 160 (22 พ.ย. 2569): ระดับของอุปกรณ์ 6 ระดับ (ผู้บงการสั่ง) ของในเกม: ทั่วไป ดี ห… |
| 002150 | combat-system.js | 1583 | 9K | รอบ 161 (22 พ.ย. 2569): ตรวจและแก้การต่อสู้ทั้งหมด (ผู้บงการสั่ง โปรเจกต์ใหญ่ที่สุด)… |
| 002160 | audio-engine.js | 2604 | 5K | รอบ 162 (22 พ.ย. 2569 ค่ำ): เสียงร้องตอนตายดังและยาว / พลังรวมขึ้นตามชุด (ผู้บงการสั… |
| 002170 | sect-npc-system.js | 1907 | 4K | รอบ 163 (23 พ.ย. 2569): ผู้ติดตามในสงครามสำนักและดินแดนลับถูกตีได้เสมอ (ผู้บงการแจ้ง… |
| 002180 | item-economy-system.js | 1096 | 9K | รอบ 164 (23 พ.ย. 2569): วิญญาณอุปกรณ์ ส่วนปุ่ม ตัวตรวจ ตัวซ่อม คู่มือ ข่าว แกนกลาง (… |
| 002190 | topup-system.js | 576 | 3K | รอบ 165 (23 พ.ย. 2569): ชุดร้านหยกให้ผู้อาวุโสและศิษย์สวม และย่อยได้วิญญาณระดับสูง ส… |
| 002200 | ui-manager.js | 1288 | 2K | รอบ 166 (23 พ.ย. 2569): คู่มือละเอียด (U) มีเรื่องใหม่รอบ 161 ถึง 165 อยู่บนสุด ใช้ข… |
| 002210 | item-economy-system.js | 1153 | 6K | รอบ 167 (23 พ.ย. 2569 ผู้บงการสั่ง): สวมชุดสูงกว่าแล้วพลังรวมลด / พลังรวมพองเกินจริง… |
| 002220 | sect-npc-system.js | 1944 | 5K | รอบ 168 (23 พ.ย. 2569 ผู้บงการสั่ง): สงครามสำนักเปิด 20 นาฬิกา เวลาไทย (เดิม 12) / ต… |
| 002230 | item-economy-system.js | 1206 | 3K | รอบ 170 (23 พ.ย. 2569 ผู้บงการแจ้ง): ย่อยชุดร้านหยกค้าง กำลังย่อยชิ้นก่อนหน้า / เศษห… |
| 002240 | combat-system.js | 1640 | 2K | รอบ 171 (23 พ.ย. 2569 ผู้บงการสั่ง): อสูรธรรมดาโหดขึ้น (ตัวตั้งค่าอยู่ใน __BC125 cal… |
| 002250 | sect-npc-system.js | 1979 | 8K | รอบ 172 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อมูลศิษย์ละเอียด (__FOCARD) / ศิษย์และสัตว์อส… |
| 002260 | audio-engine.js | 2640 | 26K | รอบ 174 (23 พ.ย. 2569 ผู้บงการสั่ง): ข้อความเสียง อัดเสียงส่งในแชทโลก แชทแผนที่ และข… |
| 002270 | ui-manager.js | 1305 | 8K | รอบ 183 (27 พ.ย. 2569): ปุ่ม L บอกตัวคูณปราณจริง (ตัวคิดจุดเดียว MED183 อยู่ใต้ CHK … |
| 002280 | combat-system.js | 1661 | 18K | รอบ 184 ส่วน B (27 พ.ย. 2569 ผู้บงการสั่ง: ทำเรื่องที่ค้างไว้ต่อ ทำตามเกมระดับโลก ตร… |
| 002290 | ui-manager.js | 1371 | 2K | รอบ 184 ส่วน B: ข่าว คู่มือละเอียด และตัวตรวจข่าว (ไม่พูดถึงผู้พัฒนาหรือสิทธิ์ใดๆ) |
| 002300 | item-economy-system.js | 1234 | 7K | รอบ 185 ส่วน C (28 พ.ย. 2569): ล้างวิญญาณดวงเดียวกันไปเรื่อยๆ ได้ค่าเต็มทั้งสามค่าใน… |
| 002310 | ui-manager.js | 1393 | 2K | รอบ 185 ส่วน C: ข่าว คู่มือละเอียด และตัวตรวจข่าว (ไม่พูดถึงผู้พัฒนาหรือสิทธิ์ใดๆ ไม… |
| 002320 | world-system.js | 5186 | 2K | รอบ 186 (28 พ.ย. 2569 ผู้บงการสั่ง "ประตูก็ไม่มีเสียงปิดมีแต่เสียงเปิด ให้แต่ละที่เส… / drP drD drO |
| 002330 | modern-world.js | 6 | 15K | try{(()=>{ const MAT={wood:{T:1.05,o:[[0,[['impactMetal_ligh |
| 002340 | ui-manager.js | 1418 | 3K | รอบ 186 ส่วนข่าว: ข่าว คู่มือละเอียด หัวข้อแรกในคู่มือ U และตัวตรวจข่าว (ไม่พูดถึงผู… |
| 002350 | world-system.js | 5202 | 6K | รอบ 187 (28 พ.ย. 2569 ผู้บงการสั่ง "ตรงบ่อน้ำนั่งสมาธิในโลกใบเล็ก ไม่ให้สัตว์อสูรมาต… |
| 002360 | audio-engine.js | 2788 | 24K | รอบ 188 (28 พ.ย. 2569 ผู้บงการสั่ง "ไปหาเสียงใหม่ ดาวน์โหลดเสียงใหม่มาเยอะๆ ใส่ในสิ่… / wbHit wbCliff |
| 002370 | audio-engine.js | 2965 | 16K | รอบ 226: D.n = ป้ายของรหัสเสียงชนที่ไม่ใช่เขต |
| 002380 | security-guard.js | 2945 | 13K | รอบ 193 (29 พ.ย. 2569 ผู้บงการสั่ง "ทำให้มันเปลี่ยนรหัสได้ เพราะว่าตอนนี้มีแต่คนรหัส… |
| 002390 | security-guard.js | 3058 | 7K | รอบ 194 (30 พ.ย. 2569 ผู้บงการแจ้ง "ทำรีเซ็ตรหัสผ่านไม่ได้ เพราะเว็บที่ส่งไปไม่ได้เช… |
| 002400 | sect-npc-system.js | 2035 | 8K | รอบ 195 (30 พ.ย. 2569 ผู้บงการสั่ง "ปรับระดับการอัพแต้มสำนักเป็น 200 ห้ามมีบั๊ก ต้อง… |
| 002410 | sect-npc-system.js | 2106 | 37K | รอบ 196 (30 พ.ย. 2569 ผู้บงการถาม "ฉันควรเพิ่มอะไรเข้าไปอีก เช็คดูดีๆ ไปศึกษามาดีๆ ถ… |
| 002420 | topup-system.js | 601 | 9K | รอบ 197 (1 ธ.ค. 2569 ผู้บงการสั่ง "เปิดขายแต้มสำนัก 1 บาทต่อ 500,000 แต้ม แล้วทำเป็น… |
| 002430 | world-system.js | 5254 | 11K | รอบ 198 (4 ธ.ค. 2569 ผู้บงการสั่ง "อนุญาตให้ขับเรือ อนุญาตให้ทำอะไรในเรือ แล้วทำไม่ไ… |
| 002440 | audio-engine.js | 3077 | 9K | รอบ 199 (4 ธ.ค. 2569 ผู้บงการ: "ได้ยินเขาโดนตี ได้ยินเสียงเขาร้อง แต่ว่าไม่เจอ ไปช่ว… |
| 002450 | audio-engine.js | 3160 | 8K | ชุดแก้รอบ 199 ครั้งที่สอง (5 ธ.ค. 2569 ผู้บงการสั่ง) 1 สงครามสำนักกลับเป็นแบบเดิม ต่… |
| 002460 | audio-engine.js | 3231 | 191K | รอบ 205 (5 ธ.ค. 2569 ผู้บงการสั่ง "เสียงร้านเอาทุกอย่าง" และ "ต้องเสียงจริง เสียงของ… |
| 002470 | ui-manager.js | 1446 | 15K | รอบ 203 (5 ธ.ค. 2569 ผู้บงการสั่ง "จัดเมนูโทรศัพท์ให้เล่นง่ายๆ คุณไปทดสอบเล่นดู มันย… |
| 002480 | audio-engine.js | 4282 | 12K | รอบ 204 (5 ธ.ค. 2569 ผู้บงการสั่ง "ไปค้นเสียงในเว็บฟรี แล้วก็เสียงพื้นใหม่ด้วย เสียง… |
| 002490 | modern-world.js | 76 | 5K | หัวบล็อกโลกปัจจุบันและโลกมนุษย์ (คอมเมนต์สรุปทุกรอบ) ไฟล์ต้นฉบับอยู่ใน src/modern/ |
| 002500 | src/modern/core/engine.js | ทั้งไฟล์ | 16K | ดึงไฟล์ src/modern/core/engine.js |
| 002510 | src/modern/systems/goodsSystem.js | ทั้งไฟล์ | 69K | ดึงไฟล์ src/modern/systems/goodsSystem.js |
| 002520 | src/modern/core/stateManager.js | ทั้งไฟล์ | 24K | ดึงไฟล์ src/modern/core/stateManager.js |
| 002530 | src/modern/systems/worldSystem.js | ทั้งไฟล์ | 71K | ดึงไฟล์ src/modern/systems/worldSystem.js |
| 002540 | src/modern/systems/citySystem.js | ทั้งไฟล์ | 21K | ดึงไฟล์ src/modern/systems/citySystem.js |
| 002550 | src/modern/systems/timeWeatherSystem.js | ทั้งไฟล์ | 7K | ดึงไฟล์ src/modern/systems/timeWeatherSystem.js |
| 002560 | src/modern/systems/characterSystem.js | ทั้งไฟล์ | 3K | ดึงไฟล์ src/modern/systems/characterSystem.js |
| 002570 | src/modern/systems/housingSystem.js | ทั้งไฟล์ | 3K | ดึงไฟล์ src/modern/systems/housingSystem.js |
| 002580 | src/modern/systems/economySystem.js | ทั้งไฟล์ | 5K | ดึงไฟล์ src/modern/systems/economySystem.js |
| 002590 | src/modern/systems/interactionSystem.js | ทั้งไฟล์ | 36K | ดึงไฟล์ src/modern/systems/interactionSystem.js |
| 002600 | src/modern/systems/audioSystem.js | ทั้งไฟล์ | 136K | ดึงไฟล์ src/modern/systems/audioSystem.js |
| 002610 | src/modern/systems/databaseSystem.js | ทั้งไฟล์ | 3K | ดึงไฟล์ src/modern/systems/databaseSystem.js |
| 002620 | src/modern/systems/bodySystem.js | ทั้งไฟล์ | 43K | ดึงไฟล์ src/modern/systems/bodySystem.js |
| 002630 | src/modern/systems/lifeSystem.js | ทั้งไฟล์ | 51K | ดึงไฟล์ src/modern/systems/lifeSystem.js |
| 002640 | src/modern/systems/shopSystem.js | ทั้งไฟล์ | 25K | ดึงไฟล์ src/modern/systems/shopSystem.js |
| 002650 | src/modern/systems/jobSystem.js | ทั้งไฟล์ | 24K | ดึงไฟล์ src/modern/systems/jobSystem.js |
| 002660 | src/modern/systems/careerSystem.js | ทั้งไฟล์ | 54K | ดึงไฟล์ src/modern/systems/careerSystem.js |
| 002670 | src/modern/systems/trafficSystem.js | ทั้งไฟล์ | 74K | ดึงไฟล์ src/modern/systems/trafficSystem.js |
| 002680 | src/modern/systems/citizenSystem.js | ทั้งไฟล์ | 43K | ดึงไฟล์ src/modern/systems/citizenSystem.js |
| 002690 | src/modern/systems/homeSystem.js | ทั้งไฟล์ | 54K | ดึงไฟล์ src/modern/systems/homeSystem.js |
| 002700 | src/modern/systems/bikeSystem.js | ทั้งไฟล์ | 40K | ดึงไฟล์ src/modern/systems/bikeSystem.js |
| 002710 | src/modern/systems/phoneSystem.js | ทั้งไฟล์ | 81K | ดึงไฟล์ src/modern/systems/phoneSystem.js |
| 002720 | src/modern/systems/cafeSystem.js | ทั้งไฟล์ | 38K | ดึงไฟล์ src/modern/systems/cafeSystem.js |
| 002730 | src/modern/systems/carSystem.js | ทั้งไฟล์ | 228K | ดึงไฟล์ src/modern/systems/carSystem.js |
| 002735 | src/modern/systems/marketSystem.js | ทั้งไฟล์ | 45K | ดึงไฟล์ src/modern/systems/marketSystem.js |
| 002736 | src/modern/systems/districtSystem.js | ทั้งไฟล์ | 117K | ดึงไฟล์ src/modern/systems/districtSystem.js |
| 002737 | src/modern/systems/trainSystem.js | ทั้งไฟล์ | 39K | ดึงไฟล์ src/modern/systems/trainSystem.js |
| 002738 | src/modern/systems/railSystem.js | ทั้งไฟล์ | 42K | ดึงไฟล์ src/modern/systems/railSystem.js |
| 002739 | src/modern/systems/isleSystem.js | ทั้งไฟล์ | 35K | ดึงไฟล์ src/modern/systems/isleSystem.js |
| 002740 | modern-world.js | 169 | 59 | ท้ายบล็อกโลกปัจจุบันและโลกมนุษย์ |
| 002741 | src/modern/systems/capitalSystem.js | ทั้งไฟล์ | 18K | ดึงไฟล์ src/modern/systems/capitalSystem.js |
| 002743 | src/modern/systems/peopleSystem.js | ทั้งไฟล์ | 27K | ดึงไฟล์ src/modern/systems/peopleSystem.js |
| 002744 | src/modern/systems/tyreSystem.js | ทั้งไฟล์ | 31K | ดึงไฟล์ src/modern/systems/tyreSystem.js |
| 002745 | src/modern/systems/farmSystem.js | ทั้งไฟล์ | 40K | ดึงไฟล์ src/modern/systems/farmSystem.js |
| 002746 | src/modern/systems/weatherSystem.js | ทั้งไฟล์ | 31K | ดึงไฟล์ src/modern/systems/weatherSystem.js |
| 002747 | src/modern/systems/radioSystem.js | ทั้งไฟล์ | 110K | ดึงไฟล์ src/modern/systems/radioSystem.js |
| 002748 | src/modern/systems/clipLibSystem.js | ทั้งไฟล์ | 18K | ดึงไฟล์ src/modern/systems/clipLibSystem.js |
| 002749 | src/modern/systems/tiktokSystem.js | ทั้งไฟล์ | 25K | ดึงไฟล์ src/modern/systems/tiktokSystem.js |
| 002750 | audio-engine.js | 4374 | 59K | รอบ 222 ส่วนที่ 1 (12 ธ.ค. 2569) เสียงแชทและเสียงผู้เล่นเข้าออกชุดใหม่ 9 เสียง ผู้บง… |
| 002751 | src/modern/systems/queueSystem.js | ทั้งไฟล์ | 20K | ดึงไฟล์ src/modern/systems/queueSystem.js |
| 002752 | src/modern/systems/bankSystem.js | ทั้งไฟล์ | 18K | ดึงไฟล์ src/modern/systems/bankSystem.js |
| 002753 | src/modern/systems/hospitalSystem.js | ทั้งไฟล์ | 10K | ดึงไฟล์ src/modern/systems/hospitalSystem.js |
| 002754 | src/modern/systems/officeSystem.js | ทั้งไฟล์ | 18K | ดึงไฟล์ src/modern/systems/officeSystem.js |
| 002760 | combat-system.js | 1799 | 3K | รอบ 236 (18 ธ.ค. 2569 ผู้บงการสั่งตรวจบั๊กทั้งระบบ): ตัวกันอสูรในห้องเล็กเลือกทางเดินไม่ได้ / r236Pick CHK.push |
| 002770 | game-core.js | 908 | 2K | รอบ 236 (18 ธ.ค. 2569 ผู้บงการสั่งตรวจบั๊กทั้งระบบ): ตัวซ่อมค่าพื้นฐานของตัวละครที่ตัวซ่อมเดิมยังไม่ครอบคลุม (ทิศที่หัน สมุดภารกิจ) / r236Core CHK.push |
| 002780 | game-core.js | 930 | 2K | รอบ 237 (18 ธ.ค. 2569 ผู้บงการสั่งปิดฟังก์ชันที่เปิดไว้บนหน้าต่างเบราว์เซอร์): ตัวตรวจและตัวซ่อมของช่องส่วนตัว PV9 / r237Fix CHK.push |
| 002790 | ui-manager.js | 1561 | 6K | รอบ 262 ตอบกลับแชท: อ่านแชทด้วยปุ่มวงเล็บเหลี่ยม แล้วกด Delete เลือกตอบกลับ |
| 002800 | thai-server.js | 8 | 3K | รอบ 267 เซิร์ฟเวอร์ไทย: ตัวตรวจ CHK ตัวซ่อม และตัวตรวจตอนเริ่ม ของตัวเลือกเซิร์ฟเวอร์ / TH267 thaiState ipo_th267_skip |
| 002810 | thai-server.js | 28 | 6K | รอบ 272 ปุ่ม F1 เช็คปิงของเซิร์ฟเวอร์ ตัวตรวจ ตัวซ่อม ข่าว F5 และคู่มือ U / PG272 A.ping HOOK.pg272 |
| 002820 | inspector.js | 5 | 49K | รอบ 272 ผู้ตรวจระบบตอบคำถามผู้เล่นเอง: ค้นชื่อแบบทนคำสะกดผิด รู้เจตนาคำถาม ตอบจากข้อมูลจริง / IQ272 HOOK.insp |
| 002830 | thai-server.js | 64 | 3K | รอบ 273 เดินเรียลไทม์ทุกก้าว: ตัวตรวจและตัวซ่อมของตัวส่งก้าว ข่าว F5 และคู่มือ U / SP273 |
| 002840 | thai-server.js | 83 | 2K | รอบ 273 เซิร์ฟเวอร์เริ่มใหม่ ทุกเครื่องได้ยินเสียงกวาดเดียวกับคำสั่งเก็บกวาดทั้งเซิร์ฟเวอร์ (Shift F9) / BT273 |
| 002850 | money-ledger.js | 90 | 3K | รอบ 278: เปิดสมุดบัญชีเงินหลังเกมตั้งค่าเสร็จ และตัวกันตัวซ่อม 5 ตัวของสมุดบัญชี |
| 002860 | item-ledger.js | 63 | 2K | รอบ 284: เปิดสมุดของหลังเกมตั้งค่าเสร็จ และตัวกันตัวซ่อม 5 ตัว |
| 002870 | realm-ledger.js | 56 | 4K | รอบ 286: ตัวจับเวลาของสมุดความก้าวหน้า และตัวกันตัวซ่อม 5 ตัว |
| 002880 | money-ledger.js | 105 | 2K | รอบ 289: สำเนาล่าสุดในเครื่อง เขียนทุก 15 วินาที และตัวกันตัวซ่อม / LCP lcK lcSave lcTimer |
| 002890 | item-economy-system.js | 1302 | 16K | รอบ 288 (24 ธ.ค. 2569): ตรวจชื่อของทุกชิ้นว่าอ่านแล้วถูก ข่าว F5 และคู่มือ / NM288 |
| 002900 | game-core.js | 948 | 3K | รอบ 288 กฎเหล็กข้อ 30: ตัวกันและตัวซ่อมห้ามหายระหว่างเล่น / KP288 |
| 002930 | ui-manager.js | 1595 | 1K | รอบ 292: ตัวกันของรายการเงียบของผู้พัฒนา (กฎเหล็กข้อ 32) |
| 002960 | festival-system.js | 6 | 52K | รอบ 290 เทศกาลตามเวลาจริง: ปฏิทิน ของขวัญรายวัน ฝนกล่องของขวัญ หิมะ พลุ วงระฆัง นับถอยหลัง ร้านดาว ฉายา ตัวกันและตัวซ่อม 15 ตัว / HOOK.fest A.fest |
| 002970 | money-ledger.js | 123 | 7K | รอบ 293: ทำตามคำสั่งแก้ยอดจากเซิร์ฟเวอร์ และตัวกันตัวซ่อม / SVX svBad svFix svOn |
| 002980 | jade-shop.js | 6 | 26K | รอบ 294 ร้านหยกชุดใหม่: เคียวหยก พลั่วมังกร เกราะเพชร น้ำทิพย์ เครื่องดื่มขยัน ปุ๋ยทอง ยันต์จดตำแหน่ง ยันต์เรียกเพื่อน โทรโข่ง พลุ สิทธิ์ใช้ฟรี กระเป๋าเป้ ลูกแก้วเสียง / HOOK.jd |
| 002990 | system-keeper.js | 5 | 13K | รอบ 295 กฎเหล็กข้อ 30: ตัวซ่อมของระบบเก่าที่เดิมมีแต่ตัวตรวจ / KP295 |
| 003000 | fight-sound.js | 5 | 10K | รอบ 297: เสียงการต่อสู้ ตัวกัน ตัวซ่อม ข่าว และคู่มือ / window.__FS297 |
| 003010 | entry-watch.js | 33 | 5K | รอบ 301: จดว่าเกมปิดไปโดยไม่ได้ออก (เด้ง ถูกระบบปิด ถูกเบราว์เซอร์เก็บ) แล้วรายงานจำนวนให้เซิร์ฟเวอร์ / RUN301 |
| 003020 | combat-system.js | 1829 | 10K | รอบ 304 (25 ธ.ค. 2569 ผู้บงการสั่ง พลังห้ามมั่ว): สูตรความเสียหายผู้เล่นตีผู้เล่น สูตรเดียวทั้งเกม / PW304 |
| 003030 | combat-system.js | 1880 | 4K | รอบ 313: อสูร บอส และฟาดวิญญาณใช้สูตรกลาง ตัวกัน ตัวซ่อม ข่าว และคู่มือ / window.__MB313 |
| 003040 | jade-gear.js | 7 | 32K | รอบ 312 ของแต่งร้านหยก: เสียงเรียกเข้า แตรรถ ท่าทางพิเศษ ป้ายทะเบียน เสียงก้าว เสียงเหาะ ขลุ่ยไผ่ พิณกู่เจิง แผนที่สมบัติ / HOOK.jg |
| 003050 | combat-system.js | 1901 | 5K | รอบ 317: เลือดผู้เล่นใหญ่ขึ้นตามขั้น ตัวเลขที่โดนใหญ่เท่าพลังโจมตี ตัวกัน ตัวซ่อม ข่าว และคู่มือ / window.__HP317 |
| 003060 | friend-system.js | 8 | 19K | รอบ 318: ส่องกล้องดูเพื่อน / window.__CM318 HOOK.cam318 HOOK.camL |
| 003070 | sound-late.js | 5 | 6K | รอบ 325: ชุดเสียงที่มาหลังเกมเริ่ม ตัวกัน ตัวซ่อม ข่าว และคู่มือ / window.__SL325 |
| 003110 | drum-kit.js | 6 | 5K | รอบ 326: ช่องเสียงตอบทันทีของเครื่องดนตรี เปิดเฉพาะตอนถือเครื่องดนตรี ปรับระดับเสียงได้ทีละชนิด / HOOK.insA |
| 003120 | drum-kit.js | 38 | 28K | รอบ 326 กลองชุดของร้านหยก: ซื้อแยกชิ้นได้ นั่ง ประกอบ แล้วตีได้ทุกโลก คนรอบตัวได้ยินตามระยะ / HOOK.dk |
| 003130 | combat-system.js | 1924 | 2K | รอบ 320: เลขป้องกันหลักเดียวกับโจมตี เลือดและสูตรของศิษย์ ผู้อาวุโส สัตว์อสูร ตัวกันและตัวซ่อม / window.__DF320 |
| 003140 | jade-bag.js | 6 | 7K | รอบ 326 ของร้านหยกในกระเป๋าทุกโลก: เครื่องดนตรี กลองชุด ของแต่ง ลูกแก้ว ฉายา สิทธิ์ ของใช้ และกล่อง / HOOK.jbag |
| 003150 | sound-late.js | 40 | 3K | รอบ 328: เข้าเกมแล้วขยับได้ทันที ตัวกันและตัวซ่อมของทะเบียนเสียง ข่าว และคู่มือ / window.__EN328 |
| 003155 | server-dice.js | 6 | 7K | รอบ 342: ขอผลสุ่มของตก หลอม และจารึกจากเซิร์ฟเวอร์ ตัวกันและตัวซ่อม |
| 003160 | boot-slice.js | 45 | 5K | รอบ 341: เริ่มเกมทีละช่วง ตัวกัน ตัวซ่อม และข่าว / window.__BS341 |
| 003170 | server-panel.js | 6 | 5K | รอบ 349: เมนู F8 จัดการเซิร์ฟเวอร์ ปุ่มมาจากเซิร์ฟเวอร์ / SP349 |
| 003180 | maker.js | 7 | 35K | รอบ 350 ของที่สร้างเพิ่มในเกม: สถานที่ คน ร้าน ทางเชื่อม ไอเทม แผนที่ / window.__MK350 |
| 003190 | maker-build.js | 7 | 19K | รอบ 354 ร้านและอาคารสำเร็จรูป วางครั้งเดียวได้ครบทั้งหลัง / window.__MB354 |
| 003200 | maker-parts.js | 5 | 21K | รอบ 355 ชุดประกอบ พื้น กำแพง ประตู น้ำ และของตั้ง ประกอบเองทีละชิ้น / window.__MC355 |
| 003210 | maker-yield.js | 6 | 8K | รอบ 373 ที่นั่งสมาธิและจุดเก็บสมุนไพรที่สร้างเพิ่ม / window.__MY373 |
| 003220 | maker-road.js | 6 | 17K | รอบ 356 แผนที่ใหม่ ถนน และจุดต่อถนนของโลกปัจจุบัน / window.__MR356 |
| 003230 | src/modern/systems/capitalPlan.js | ทั้งไฟล์ | 328 | ดึงไฟล์ src/modern/systems/capitalPlan.js |
| 003240 | src/modern/systems/queueSystem.js | ทั้งไฟล์ | 319 | ดึงไฟล์ src/modern/systems/queueSystem.js |
| 003250 | src/modern/systems/bankSystem.js | ทั้งไฟล์ | 318 | ดึงไฟล์ src/modern/systems/bankSystem.js |
| 003260 | src/modern/systems/officeSystem.js | ทั้งไฟล์ | 334 | ดึงไฟล์ src/modern/systems/officeSystem.js |
| 003270 | src/modern/systems/hospitalSystem.js | ทั้งไฟล์ | 325 | ดึงไฟล์ src/modern/systems/hospitalSystem.js |
| 003275 | src/modern/systems/capPaySystem.js | ทั้งไฟล์ | 5K | ดึงไฟล์ src/modern/systems/capPaySystem.js |
| 003280 | src/modern/systems/estateSystem.js | ทั้งไฟล์ | 50K | ดึงไฟล์ src/modern/systems/estateSystem.js |
| 003290 | src/modern/systems/bizSystem.js | ทั้งไฟล์ | 314 | ดึงไฟล์ src/modern/systems/bizSystem.js |
| 003300 | src/modern/systems/capitalPeopleSystem.js | ทั้งไฟล์ | 343 | ดึงไฟล์ src/modern/systems/capitalPeopleSystem.js |

## บล็อก loader (ตัวเริ่มเกมท้าย index.html)

| ลำดับ | ไฟล์ | บรรทัด | ขนาด | เรื่อง |
|---|---|---|---|---|
| 000010 | security-guard.js | 3109 | 12 | หัวห่อของตัวเริ่มเกม (เปิดฟังก์ชัน async) ห้ามแก้ |
| 000020 | security-guard.js | 3114 | 358 | E,AK |
| 000022 | boot-slice.js | 9 | 5K | รอบ 341: ตัวเดินของการเริ่มเกมทีละช่วง / window.__BT341 |
| 000025 | entry-watch.js | 8 | 4K | รอบ 301: ตัวเฝ้าทางเข้า ดูว่าหน้านี้ไปถึงขั้นไหนของการเข้าเกม แล้วบอกเซิร์ฟเวอร์สั้นๆ / LMK301 EW301 |
| 000030 | audio-engine.js | 4841 | 8K | รอบ 188: ชุดเสียงเสริม (เสียงบันทึกจริง FilmCow ชุด Recorded) ในไฟล์ sfx188*.bin ข้า… |
| 000040 | security-guard.js | 3120 | 10K | ตั้งค่าเซิร์ฟเวอร์ออนไลน์ (Firebase) : วางค่า firebaseConfig แทน null ด้านล่าง ถ้าเป… / lastErr fatal addEventListener() FIREBASE_CONFIG CLOUD,F |
| 000050 | security-guard.js | 3186 | 52K | ซิงก์เซฟกับเซิร์ฟเวอร์ (ไม่แตะโค้ดเกม: ดักเฉพาะการเขียน localStorage ของเซฟตัวเอง) / cloudStart |
| 000060 | security-guard.js | 3416 | 8K | รอบ 188: รอชุดเสียงเสริมไม่เกิน 5 วินาที / start vals errTh E('l_new').onclick= E('l_in').onclick= |
| 000070 | security-guard.js | 3449 | 10K | รอบ 193 (29 พ.ย. 2569): เปลี่ยนรหัสผ่าน และลืมรหัสผ่าน ฟรี ไม่ต้องซื้อ หน้าเข้าสู่ระ… |
| 000080 | security-guard.js | 3533 | 14K | รอบ 194 (30 พ.ย. 2569): หน้าเกมรับลิงก์ในอีเมลเอง (ตั้งรหัสผ่านใหม่ ยืนยันอีเมล คืนอ… |
| 000090 | security-guard.js | 3635 | 1K | รอบ 194: เปิดจากลิงก์ในอีเมล หน้าตั้งรหัสผ่านใหม่ทำงานอยู่ ไม่เข้าเกมอัตโนมัติ ไม่แย… / E('l_pass').addEventLi() E('l_out').onclick= |
| 000100 | security-guard.js | 3643 | 6 | ท้ายห่อของตัวเริ่มเกม (ปิดฟังก์ชันและสั่งทำงาน) ห้ามแก้ |
