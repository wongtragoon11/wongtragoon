# R19 ระบบบ้านผู้เล่น: การจองบ้าน ประตู กริ่ง สิทธิ์เข้า และบ้านของผู้ที่ไม่ได้เล่น

สถานะ: ใช้ tool ประมาณ 28 ครั้ง อ่านโค้ดจริง 3 โครงการ (FreeSO, GriefPrevention, GriefDefender) ส่วนเกมอื่นอ่านจากเว็บ
ข้อที่ยืนยันไม่ได้ระบุไว้ในหัวข้อ "ที่ยืนยันไม่ได้" ท้ายไฟล์

## 1. สรุป 10 ข้อที่นำไปใช้ได้ทันที

1. บ้านต้องมีเจ้าของเพียงคนเดียวเป็นผู้เขียนรายการสิทธิ์ ทุกเกมที่ศึกษา (UO, FreeSO, GriefPrevention) แยก "เจ้าของ" ออกจาก "ผู้ที่ได้รับสิทธิ์" และสิทธิ์สูงสุดที่แก้รายการได้มีเฉพาะเจ้าของ (FreeSO `CanManageAdmitList` = Owner ขึ้นไปเท่านั้น)
2. โหมดเข้าบ้านของ FreeSO เป็นเลขตัวเดียว: 0 เปิด, 1 เฉพาะรายชื่ออนุญาต, 2 เปิดยกเว้นรายชื่อแบน, 3 ปิดทั้งหมด (อ่านจาก `LotAllocations.cs` บรรทัด 305-306) เราควรมีโหมด `open | bell | locked` และรายการ `allow`, `ban` แยกกัน
3. ลำดับตรวจสิทธิ์ของ GriefPrevention ที่ควรเลียน: เจ้าของ > สิทธิ์รายคน > สิทธิ์สาธารณะ > ปฏิเสธพร้อมข้อความบอกชื่อเจ้าของ (`Claim.java` บรรทัด 367-420) ข้อความปฏิเสธควรบอกชื่อเจ้าของเพราะผู้เล่นตาบอดจะได้รู้ว่าต้องไปกดกริ่งเรียกใคร
4. สิทธิ์เป็นขั้นบันไดเปรียบเทียบด้วยลำดับ enum (GriefPrevention `isGrantedBy` ใช้ `ordinal`) เราไม่ต้องการหลายขั้น ใช้ 3 ระดับพอ: เจ้าของ, แขกถาวร (allow), แขกชั่วคราว (ผ่านกริ่ง)
5. กริ่งที่ตอบรับแล้วควรเป็น "บัตรผ่านชั่วคราว" ที่หมดอายุเอง ไม่เก็บถาวร และห้ามให้ฝั่งผู้มาเยือนเขียนบัตรผ่านเอง
6. การจองบ้านต้องทำด้วย transaction บนโหนดบ้านเดียวกัน (`owner` ว่างจึงเขียนได้) และมีดัชนีผกผัน `playerHouse/{uid}` เพื่อกันถือหลายหลัง
7. บ้านที่ไม่มีคนเล่นไม่ควรถูกยึดเร็ว FFXIV ใช้ 45 วันก่อนเริ่มนับถอยหลัง แล้วเตือนทางอีเมลและมีเวลาอีก 15 วัน (รวม 60 วัน) UO ใช้ราว 4 สัปดาห์จนบ้านถล่ม เหมาะกับเกมที่ผู้เล่นต้องล็อกอินบ่อย เกมเราไม่ลงโทษการออฟไลน์ จึงควรใช้ตัวเลขแบบ FFXIV หรือนานกว่า
8. ผู้อยู่ข้างในตอนสิทธิ์ถูกถอน ต้องมีการส่งออกที่ปลอดภัย: ย้ายไปยืนหน้าประตูบ้านด้านนอก (ไม่ใช่ฆ่า ไม่ใช่ค้าง) มีข้อความพูดชัดเจนและมีเวลาผ่อนผันสั้นๆ (Second Life ใช้เวลาเตะออกของ orb ตั้งได้ ประมาณ 5-10 วินาที จากเวิลด์วิกิ ไม่ใช่ตัวเลขทางการ)
9. ของในบ้านที่ถูกรื้อต้องไม่หายทันที FFXIV ผู้เล่นรายงานว่าของถูกเก็บไว้ราว 35 วันแล้วทำลาย (จากกระทู้ผู้เล่น ไม่ใช่นโยบายทางการ) เรากำหนดให้ย้ายของเข้า "คลังรับคืน" ของเจ้าของเดิมแทนการทำลาย
10. ฝั่ง client ตรวจเพียงเพื่อพูดข้อความ ฝั่งกฎ Firebase เป็นผู้บังคับจริง: ผู้มาเยือนเขียนได้เฉพาะ `doorbell/{house}/{uid}` ของตัวเอง, เจ้าของเขียน `allow/ban/mode` ได้คนเดียว, ผู้มาเยือนอ่านโหนดสิทธิ์ของบ้านได้แต่เขียนไม่ได้

## 2. เกมและโครงการที่ศึกษา

| ชื่อ | ลิงก์ | ใบอนุญาต/สถานะ | อ่านจากอะไร |
|---|---|---|---|
| Ultima Online | https://uo.com/wiki/ultima-online-wiki/gameplay/houses-placing-a-house/house-ownership-4-managing-your-home/ , https://uoforever.com/wiki/index.php/House_Decay | เกมเชิงพาณิชย์ ศึกษาจากเอกสาร | เว็บ |
| Final Fantasy XIV | https://dotesports.com/ff/news/how-to-check-the-automatic-demolition-timer-in-ffxiv , https://forum.square-enix.com/ffxiv/threads/416047-Housing-Demolition-Item-Destruction | เกมเชิงพาณิชย์ | เว็บและกระทู้ผู้เล่น |
| FreeSO (The Sims Online) | https://github.com/riperiperi/FreeSO | MPL-2.0 ศึกษาได้อย่างเดียว ห้ามคัดลอก | อ่านโค้ดจริง |
| GriefPrevention | https://github.com/GriefPrevention/GriefPrevention | GPL-3.0 ศึกษาได้อย่างเดียว ห้ามคัดลอก | อ่านโค้ดจริง |
| GriefDefender | https://github.com/bloodmc/GriefDefender | MIT (ไฟล์ LICENSE ระบุ "The MIT License") คัดลอกได้ | อ่านโครงสร้างไฟล์ ยังไม่ได้อ่านลึก |
| Second Life | https://wiki.secondlife.com/wiki/Land_With_Restricted_Access | เกมเชิงพาณิชย์ | เว็บ |
| Habbo (Pixel protocol เอกสารชุมชน) | https://momlesstomato.github.io/pixel-protocol/docs/protocol/room/s2c/room-doorbell-ringing , https://habbox.com/guides/basics/habbo-room-settings | เอกสารชุมชน | เว็บ |
| Star Wars Galaxies | https://swg.fandom.com/wiki/House_management_terminal | วิกิชุมชน | เว็บ (ได้ข้อมูลน้อย) |
| MUME | https://mume.org/help/knock | MUD | เว็บ |
| Firebase Rules | https://firebase.google.com/docs/database/security/rules-conditions | เอกสารผู้ผลิต | เว็บ |

## 3. วิธีที่เขาทำ แยกตามเกม

### 3.1 Ultima Online (จากเอกสารทางการ uo.com และวิกิชุมชน uoforever)
- บทบาท 3 ระดับ: Friend, Co-owner, Owner (uo.com "House Ownership")
  - Friend: แบน/ปลดแบนคนได้, lock down ของตัวเอง, เปิดประตู, ใช้ที่เก็บของที่ตั้งเป็น "friends"
  - Co-owner: ทำได้ทุกอย่างของ Friend และเพิ่ม/ลบ Friend, วาง secure container, เปลี่ยนชื่อบ้าน; ผูกกับบัญชี สูงสุด 10 บัญชีต่อบ้าน
  - Owner: ทำได้ทุกอย่าง และเพิ่ม/ลบ Co-owner, ตั้งความปลอดภัยของประตู/ตู้, ขายหรือรื้อบ้าน, สลับบ้านสาธารณะ/ส่วนตัว
- ส่งออก: พูดว่า "Remove thyself" เป็นการไล่ออก ส่วน "I ban thee" เป็นการแบน (ทั้งคู่เป็นคำสั่งเสียงพูด เหมาะกับโลกที่ใช้ข้อความ)
- บ้านเสื่อมสภาพเป็นขั้น (วิกิชุมชน uoforever ไม่ใช่ตัวเลขทางการ): Like New ~1 ชั่วโมง, Slightly Worn ~1 สัปดาห์, Somewhat Worn ~1 สัปดาห์, Fairly Worn ~1 สัปดาห์, Greatly Worn ~1 สัปดาห์, In Danger of Collapsing (IDOC) 6-7 ชั่วโมงสุ่ม รวมราว 4 สัปดาห์จากรีเฟรชจนถล่ม ผู้เล่นรีเฟรชได้โดยเข้าบ้านและใช้ป้ายบ้าน
- เมื่อถล่ม: ของแต่ละชิ้นมีโอกาส 50% กลายเป็นของตกในโลก และ 50% ตกที่มอนสเตอร์ ettin ที่เกิดตอนบ้านถล่ม (ตามวิกิชุมชน) นี่คือตัวอย่างของการ "ทำให้ของหายแบบรุนแรง" ที่เราไม่ควรเลียน

### 3.2 Final Fantasy XIV
- ตัวเลข (dotesports อ้างข้อมูลผู้พัฒนา): เจ้าของมี 45 วันให้เข้าบ้าน หากไม่เข้า ระบบรื้ออัตโนมัติเริ่มนับ ส่งอีเมลเตือน แล้วมีเวลาอีก 15 วัน อีเมลต่อมามีบางฉบับหัวเรื่อง "URGENT"
- สิ่งที่นับว่ามีกิจกรรม: บ้านส่วนตัวนับเฉพาะ "เจ้าของ" เข้าบ้าน ผู้เช่าไม่นับ; บ้านฟรีคัมพานีนับสมาชิกคนใดก็ได้ (ยืนยันจากผู้ดูแลกระทู้ Square Enix ด้วย)
- เวลานับถอยหลังหยุดระหว่างปิดปรับปรุงหรือเซิร์ฟเวอร์ล่ม; เมื่อ Square Enix พักการรื้อในบางภูมิภาคก็ทำได้ (ข่าว sportskeeda)
- ผู้เล่นเปิดดูเวลาได้ในเมนูตัวจับเวลา (CTRL+U) คือผู้เล่นตรวจสอบเองได้ในเกม ไม่ต้องรอเมล
- เมื่อรื้อ: จ่ายคืนบางส่วนของเงินที่ลงทุน (บทความระบุ 80%); ของและเงินที่ค้างถูกเก็บราว 35 วันแล้วทำลาย (กระทู้ผู้เล่น ยังไม่มีข้อความทางการยืนยัน)
- ปัญหาที่ผู้เล่นร้องเรียน: อีเมลเตือนหลุดไปใน inbox แล้วบ้านถูกรื้อ ข้อเรียนรู้ของเรา: คำเตือนต้องอยู่ในเกมเอง (พูดตอนล็อกอิน) ไม่พึ่งช่องทางภายนอก
- การเข้าบ้าน (access settings เจ้าของตั้งเปิด/ปิดประตู/จำกัดผู้เช่า) ยังไม่ได้ยืนยันจากแหล่งที่อ่าน

### 3.3 The Sims Online / FreeSO (อ่านโค้ด MPL ศึกษาอย่างเดียว)
- ระดับสิทธิ์ใน `TSOClient/tso.simantics/Model/TSOPlatform/VMTSOAvatarState.cs` บรรทัด 96-103: `Visitor=0, Roommate=1, BuildBuyRoommate=2, Owner=3, Admin=4` เป็น byte เปรียบเทียบด้วย `>=`
- การจัดการรายชื่อ: `VMFSOCommunityValidator.cs` บรรทัด 75-78 `CanManageAdmitList` คืนค่า `Permissions >= Owner` (ส่วน validator ปกติ `VMDefaultValidator.cs` บรรทัด 32 มีของตัวเอง) แปลว่าเจ้าของเท่านั้นแก้ได้
- ตัวบังคับเข้าอยู่ที่ฝั่งเซิร์ฟเวอร์ `FSO.Server/Servers/City/Domain/LotAllocations.cs` บรรทัด 296-312: ผู้ที่ไม่ใช่เพื่อนร่วมบ้านต้องผ่านการตรวจ admit_mode:
  - mode 1 และ avatar ไม่อยู่ใน admit list → `NO_ADMIT`
  - mode 2 และ avatar อยู่ใน ban list → `NO_ADMIT`
  - mode 3 → `NO_ADMIT` ทุกคน
  คือฝั่ง client ไม่ได้เป็นผู้ตัดสิน
- การเปลี่ยนเจ้าของ `VMChangePermissionsCmd.cs`: เจ้าของเดิมถูกลดเป็น Visitor แล้วตั้งเจ้าของใหม่ในคำสั่งเดียว (`ChangeUserLevel(vm, OwnerID, Visitor)` ตามด้วยตั้งเป้าหมาย) และมีโหมดโอนของของเจ้าของเดิมไปให้เจ้าของใหม่หรือไม่ ของที่ไม่ใช่ของเพื่อนร่วมบ้านถูกตั้งธง `PendingRoommateDeletion` คือถูกทำเครื่องหมายแล้วค่อยส่งกลับคลัง ไม่ลบทันที
- ชุดคำสั่งฐานข้อมูลมีแยก: AddAdmittedID, AddBannedID, RemoveAdmittedID, RemoveBannedID, SetAdmitMode (`FSO.Common.DatabaseService/Model/DBRequestType.cs`) ซึ่งแสดงว่า allow/ban เป็นแถวแยกต่อคน ไม่ใช่ก้อนเดียว

### 3.4 Minecraft claim: GriefPrevention (GPL) และ GriefDefender (MIT)
- GriefPrevention `ClaimPermission.java` บรรทัด 24-60: enum เรียงจากสูงไปต่ำ `Edit` (เจ้าของ ให้ไม่ได้), `Manage` (ให้สิทธิ์ต่อได้), `Build`, `Container`, `Access` แต่ละระดับครอบคลุมระดับล่าง `isGrantedBy` เทียบ `other.ordinal() <= this.ordinal()`
- ข้อมูลของ claim ใน `Claim.java`: `UUID ownerID` (บรรทัด 66) และ `HashMap<String, ClaimPermission> playerIDToClaimPermissionMap` (บรรทัด 69) คีย์เป็น UUID สตริง หรือคำว่า `"public"` สำหรับสิทธิ์สาธารณะ
- ลำดับตรวจ `getDefaultDenial` (บรรทัด ~360-420): เจ้าของ/แอดมินที่ข้ามได้ ผ่าน → สิทธิ์รายคน → สิทธิ์ `public` → กติกาพิเศษ → สืบทอดจาก claim แม่ → ปฏิเสธพร้อมข้อความที่ใส่ชื่อเจ้าของ
- ค่าตั้ง: `MaximumNumberOfClaimsPerPlayer` ค่าเริ่มต้น 0 (ไม่จำกัด) (`GriefPrevention.java` บรรทัด 499); `Claims.Expiration.ChestClaimDays` ค่าเริ่มต้น 7 วัน (บรรทัด 493) ใช้กับ claim อัตโนมัติขนาดเล็กที่ผู้เล่นเดียวมี 1 อัน คือเป็นกลไกกันการจองทิ้งไว้
- GriefDefender (MIT) แยกโมดูลเป็น `bukkit`, `sponge`, `GriefDefenderAPI`; มี `TrustTypeRegistryModule.java` สำหรับประเภทความไว้ใจ ผมยังไม่ได้อ่านเนื้อใน จึงยังไม่ยืนยันรายชื่อระดับ

### 3.5 Second Life
- หน้า Land With Restricted Access: ตั้งที่ World > About Land > Access: เลือกให้เฉพาะรายชื่ออนุญาต หรือเฉพาะกลุ่ม หรือแบนรายคน คนที่อยู่ในรายชื่อแบนถูกกันที่ทุกความสูง ส่วน "ban line" ของกลุ่มทำงานสูงประมาณ 40 เมตร (วิกิ)
- หน้าที่อ่านไม่ได้ระบุว่าคนที่อยู่ข้างในแล้วถูกทำอย่างไรเมื่อสิทธิ์เปลี่ยน; มีเพียงเรื่องอุปกรณ์ orb ที่ตั้งเวลาเตะออกได้ (มากกว่า 10 วินาทีให้เวลาเดินออก บางตัวตั้งต่ำกว่า 5 วินาที) ไม่ใช่ตัวเลขของระบบ

### 3.6 Habbo
- โหมดห้องในไคลเอนต์ใหม่ (habbox): Anyone, Friends, Owner (invisible), Anyone with password; ห้องแบบกริ่งเก่าถูกแปลงเป็น Friends (ในเอกสารที่อ่าน) แต่โปรโตคอลชุมชนยังมี packet `room.doorbell_ringing` (ID 2309, server to client) ที่เซิร์ฟเวอร์ส่งหาเจ้าของห้องพร้อม `username` ของผู้กด
- เอกสารชุดนั้นไม่ได้อธิบาย packet ตอบรับ/ปฏิเสธ หรือ timeout จึงยังไม่มีตัวเลข timeout ของ Habbo

### 3.7 SWG, MUD
- SWG house management terminal: ตัวเลขไม่ปรากฏบนหน้าที่อ่านได้ (มีแค่ "Delete All Items" และ "Pack Up The Building" ที่ยกของทั้งหมดเข้า data pad ของเจ้าของ) การแพ็กของกลับให้เจ้าของเป็นแนวทางที่ดีสำหรับการรื้อ
- MUME: คำสั่ง `knock <door> [direction]` มีอยู่ แต่หน้า help ไม่บอกว่าเจ้าของเห็นข้อความอะไร

## 4. โค้ดจริงที่อ่าน

| ที่มา | ไฟล์:บรรทัด | ใบอนุญาต | ใช้ทำอะไร | คัดลอกได้ |
|---|---|---|---|---|
| FreeSO | `TSOClient/FSO.Server/Servers/City/Domain/LotAllocations.cs` 296-312 | MPL-2.0 | เซิร์ฟเวอร์ตรวจ admit_mode 1/2/3 ก่อนให้เข้าล็อต | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| FreeSO | `TSOClient/tso.simantics/Model/TSOPlatform/VMTSOAvatarState.cs` 96-103 | MPL-2.0 | enum ระดับสิทธิ์ | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| FreeSO | `TSOClient/tso.simantics/Model/Platform/VMFSOCommunityValidator.cs` 75-78 | MPL-2.0 | ใครแก้ admit list ได้ | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| FreeSO | `TSOClient/tso.simantics/NetPlay/Model/Commands/VMChangePermissionsCmd.cs` | MPL-2.0 | โอนเจ้าของ ลดเจ้าของเดิมเป็นผู้มาเยือน | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| GriefPrevention | `src/main/java/me/ryanhamshire/GriefPrevention/ClaimPermission.java` 24-60 | GPL-3.0 | ลำดับสิทธิ์ | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| GriefPrevention | `.../Claim.java` 66-69, 271-421 | GPL-3.0 | ตรวจสิทธิ์ตามลำดับ | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| GriefPrevention | `.../GriefPrevention.java` 493, 499 | GPL-3.0 | ค่าเริ่มต้น expiration และ max claims | ศึกษาได้อย่างเดียว ห้ามคัดลอก |
| GriefDefender | โครงสร้าง `bukkit/src/main/java/com/griefdefender/registry/TrustTypeRegistryModule.java` | MIT | (ยังไม่ได้อ่านเนื้อ) | คัดลอกได้ แต่เราเขียน JavaScript คนละภาษา จึงไม่มีโค้ดให้ใช้ต่อ |

แนวคิดเทียบ (เขียนใหม่ด้วยคำของเราเอง ไม่ใช่โค้ดต้นฉบับ):

```js
// ลำดับตรวจเข้าบ้าน (แนวคิดเดียวกับ Claim.getDefaultDenial และ LotAllocations)
function canEnter(house, uid, now){
  if (house.owner === uid) return {ok:true};
  if (house.ban && house.ban[uid]) return {ok:false, why:'banned'};
  if (house.mode === 'open') return {ok:true};
  if (house.allow && house.allow[uid]) return {ok:true};
  const p = house.pass && house.pass[uid];            // บัตรผ่านจากกริ่ง
  if (p && p > now) return {ok:true};
  return {ok:false, why: house.mode === 'locked' ? 'locked' : 'ring'};
}
```
(โค้ดนี้เราเขียนเอง ไม่ใช่การคัดลอก)

## 5. ข้อเสนอสำหรับเกมเรา (60 หลัง แต่ละหลังมีรั้วและประตูหน้าบ้าน)

### 5.1 โครงข้อมูล (Realtime Database)
```
houses/{h01..h60}:            // ทั้งหมดมีอยู่ล่วงหน้า สร้างโดยแอดมิน
  owner:      null | uid
  ownerName:  string          // ชื่อที่ตั้ง ไว้พูด
  claimedAt:  ServerValue.TIMESTAMP
  lastSeen:   ms              // เจ้าของเข้าบ้านหรือเข้าโลกนี้ล่าสุด
  mode:       'bell' | 'open' | 'locked'    // เริ่มต้น 'bell' ตามที่เจ้าของเกมสั่ง
  gate:       { open:bool }   // รั้ว
  door:       { open:bool }   // ประตูหน้า
  allow/{uid}: true           // แขกถาวร
  ban/{uid}:   true
  pass/{uid}:  expireMs       // บัตรผ่านจากกริ่ง (ผู้ตอบรับเขียน)
  inside/{uid}: ms            // ใครอยู่ข้างใน (ให้ส่งออกได้)
playerHouse/{uid}: 'h07'      // ดัชนีผกผัน 1 บัญชี 1 หลัง
doorbell/{h}/{visitorUid}:    // คำขอ
  { name, t: ServerValue.TIMESTAMP, state: 'ring', answer: null }
```
ตัวตนผู้เล่นใช้ `auth.uid` เสมอ ไม่ใช้ชื่อที่ผู้เล่นตั้งเอง ประตูแยกจากรั้ว: รั้วผ่านแล้วถึงหน้าบ้าน (ยืนกดกริ่งได้) ประตูหน้าผ่านแล้วถึงข้างใน ใช้โหมดและบัตรผ่านชุดเดียวกัน

### 5.2 Transaction การจองบ้าน (เลือกเอง)
```js
// 1) จองบ้าน h ให้ uid (เขียนใหม่เอง)
await db.ref('houses/'+h).transaction(cur => {
  if (cur === null) return cur;                // ยังไม่โหลด ให้ลองใหม่ ไม่ใช่ abort
  if (cur.owner) return;                       // abort: มีเจ้าของแล้ว
  cur.owner = uid; cur.ownerName = name;
  cur.claimedAt = Date.now(); cur.lastSeen = Date.now();
  cur.mode = 'bell';
  return cur;
});
// 2) ผูกดัชนีผู้เล่น ด้วย transaction แยก
await db.ref('playerHouse/'+uid).transaction(c => c ? undefined : h);
// ถ้า 2) ล้มเหลว (มีบ้านแล้ว) ต้องคืน owner ของ 1) กลับเป็น null
```
ข้อควรระวัง: transaction สองก้อนไม่ใช่อะตอมเดียว ลำดับที่ปลอดภัยคือ "จองดัชนีผู้เล่นก่อน แล้วจึงจองบ้าน" ถ้าบ้านถูกคนอื่นชิงไป ให้ลบดัชนีกลับ และให้ `selfCheck()` สแกนหาดัชนีที่ชี้ไปบ้านที่ owner ไม่ตรง แล้วซ่อม (เพิ่มเข้า CHK ตามกฎเหล็ก)
ทางเลือกที่ง่ายกว่า: เขียนทั้งสองโหนดด้วย multi-path update พร้อมกฎฐานข้อมูลที่ตรวจว่า `playerHouse/$uid` ยังไม่มี และ `houses/$h/owner` ยังว่าง เพื่อให้เป็นอะตอมเดียว (ไม่ได้ทดลองในไฟล์นี้ ต้องทดสอบกับกฎจริงก่อนใช้)

### 5.3 กริ่ง: สถานะเครื่อง
```
IDLE --ผู้มาเยือนกด--> RINGING   (เขียน doorbell/{h}/{me}, state='ring')
RINGING --เจ้าของตอบรับ--> ACCEPTED (เจ้าของเขียน pass/{visitor}=now+T_PASS, answer='yes')
RINGING --เจ้าของปฏิเสธ--> DENIED   (answer='no')
RINGING --ครบ T_RING--> NOANSWER   (client ผู้มาเยือนลบคำขอเอง + พูดว่าไม่มีคนตอบ)
RINGING --ผู้มาเยือนเดินออก/ออกนอกระยะ--> CANCELLED (ลบคำขอ)
ACCEPTED --เข้าภายใน T_PASS--> INSIDE (เขียน inside/{me}); ไม่เข้าทัน → หมดอายุ
DENIED/NOANSWER --รอ T_COOL--> IDLE
```
ค่าที่แนะนำ (เป็นข้อเสนอของเรา ไม่ใช่ตัวเลขของเกมใด เพราะไม่พบ timeout จริงของ Habbo หรือเกมอื่น):
- T_RING = 60 วินาที (ผู้เล่นตาบอดต้องใช้เวลาฟังและตอบ ไม่ควรสั้นกว่า 30 วินาที)
- T_PASS = 60 วินาทีให้เดินเข้า แล้วบัตรผ่านหมดอายุ ส่วนคนที่เข้าไปแล้วอยู่ได้จนเจ้าของเชิญออก/เจ้าของออกจากบ้านตามข้อ 5.5
- T_COOL = 20 วินาทีหลังปฏิเสธหรือไม่มีคนตอบ และจำกัดกริ่งที่ยังค้างต่อผู้มาเยือน 1 คำขอต่อบ้าน (เพราะคีย์คือ uid ของเขา จึงเขียนซ้ำทับได้ ไม่เกิดหลายใบ)
- หลายคนกดพร้อมกัน: เจ้าของได้ยินเสียงกริ่งของคนที่ 1 ทันที คนถัดไปอยู่ในคิว โหนด `doorbell/{h}` เรียงตาม `t` ถ้ามีเกิน 5 คำขอ ให้ผู้มาเยือนคนที่เกินได้ข้อความว่า "มีคนรอหน้าบ้านหลายคน" แทนการกริ่งเพิ่ม
- เจ้าของออฟไลน์: ตรวจ `presence` ของเจ้าของก่อนส่งกริ่ง ถ้าออฟไลน์ ผู้มาเยือนได้ข้อความทันทีว่าเจ้าของไม่อยู่ ไม่ต้องรอ 60 วินาที ตรงกับกฎ "ไม่ลงโทษการออฟไลน์" เพราะไม่มีใครเสียอะไร
- เจ้าของฟังเสียง: เสียงกริ่งดังตามระยะ (กฎเสียงเชิงพื้นที่) และ RA พูดสั้นว่า "มีคนกดกริ่ง ชื่อ ..." เจ้าของตอบด้วยปุ่มเดียว (รับ/ปฏิเสธ) ผูก KEYS, #pad, #mob ตามกฎ
- ผู้ที่ได้บัตรผ่านแล้วให้ client ตรวจ `pass/{me}` ก่อนเดินผ่านประตู และกฎฐานข้อมูลก็ตรวจอีกชั้น

### 5.4 กฎ Firebase (Realtime Database) แนวทาง
```json
{
 "rules": {
  "houses": { "$h": {
    ".read": "auth != null",
    "owner":  { ".write": "auth != null && ((!data.exists() && newData.val() === auth.uid) || (data.val() === auth.uid && !newData.exists()))" },
    "mode":   { ".write": "auth != null && data.parent().child('owner').val() === auth.uid",
                ".validate": "newData.val() === 'open' || newData.val() === 'bell' || newData.val() === 'locked'" },
    "allow":  { ".write": "auth != null && data.parent().child('owner').val() === auth.uid" },
    "ban":    { ".write": "auth != null && data.parent().child('owner').val() === auth.uid" },
    "pass":   { "$v": { ".write": "auth != null && data.parent().parent().child('owner').val() === auth.uid",
                        ".validate": "newData.isNumber() && newData.val() <= now + 120000" } },
    "inside": { "$v": { ".write": "auth != null && $v === auth.uid" } }
  }},
  "doorbell": { "$h": { "$v": {
    ".read": "auth != null && ($v === auth.uid || root.child('houses').child($h).child('owner').val() === auth.uid)",
    "state":  { ".write": "auth != null && $v === auth.uid" },
    "answer": { ".write": "auth != null && root.child('houses').child($h).child('owner').val() === auth.uid" }
  }}}
 }
}
```
นี่เป็นร่างตามแนวทางในเอกสาร Firebase (`$user_id === auth.uid`, `data`/`newData`, `.validate`) ส่วนตัวแปร `now`, `root` ฉันไม่ได้อ่านจากหน้าเอกสารที่ดึงมาได้ แต่เป็นตัวแปรมาตรฐานของ Rules ต้องทดสอบด้วย Rules Playground หรือ emulator ก่อนใช้จริง และต้องแก้ให้ `pass` เขียนได้เฉพาะเมื่อมีคำขอกริ่งจริงจากผู้มาเยือนคนนั้น (เพิ่มเงื่อนไข `root.child('doorbell/'+$h+'/'+$v).exists()`) กันเจ้าของโดนเขียนบัตรผ่านมั่ว
ข้อจำกัดของ Realtime Database: กฎสิทธิ์เข้าบ้านบังคับ "การเขียน/อ่านข้อมูลของบ้าน" ได้ แต่การเดินในแผนที่เป็นแค่ตำแหน่งที่ client เขียน ถ้าตำแหน่งผู้เล่นเขียนเองได้ client ที่ถูกแก้ก็เขียนตำแหน่งเข้าไปในบ้านได้ ดังนั้นต้องทำให้ "สิ่งที่อยู่ข้างใน" (ของ ตู้ เตียง สถานะร่างกายที่ทำในบ้าน) ตรวจกฎด้วย `houses/$h/inside/$uid` และ `pass/allow` ทุกครั้ง และให้ผู้เล่นอื่นที่เห็นคนแปลกหน้าในบ้านรายงาน/เจ้าของกดไล่ได้ นี่คือขอบเขตที่เกมเบราว์เซอร์ล้วนบังคับได้ไม่เต็ม ต้องบอกเจ้าของเกมตรงๆ

### 5.5 ผู้อยู่ข้างในเมื่อสิทธิ์เปลี่ยน
- เจ้าของถอน allow/ban หรือเปลี่ยนเป็น locked: client ของคนข้างในได้ข้อความ "เจ้าของขอให้ออกจากบ้าน" ผ่าน listener ที่ `houses/{h}/allow/{me}` และ `ban/{me}`; รอ 10 วินาที แล้วย้ายตำแหน่งไปหน้าประตูนอกรั้ว (ค่านี้เป็นข้อเสนอ) และลบ `inside/{me}`
- เจ้าของล็อกเอาท์: ไม่ไล่ผู้อยู่ข้างใน ให้ผู้ที่ถือ `pass` อยู่ได้ต่อจนบัตรผ่านหมดอายุ แล้วใช้ข้อความเตือนก่อนหมด 15 วินาที (ถ้าเจ้าของออฟไลน์ไม่ควรให้คนอื่นอยู่ในบ้านนานเกิน 5 นาที: ข้อเสนอ ไม่ใช่ตัวเลขของเกมอื่น)
- เปลี่ยนเจ้าของ/ปล่อยบ้าน: ล้าง `allow`, `pass`, `ban`, `inside` พร้อมกับการตั้ง owner ในการเขียนครั้งเดียว (แนวเดียวกับ FreeSO ที่ลดเจ้าของเดิมเป็น Visitor)
- ต้องมีคำสั่งหนีเสมอ (เช่นปุ่ม "ออกจากบ้าน") ที่ไม่ขึ้นกับสิทธิ์ เพื่อกันติดอยู่ข้างใน

### 5.6 การจองบ้านและกันกวาดซื้อ
- 1 บัญชี 1 หลัง (ดัชนี `playerHouse/{uid}`) ไม่ใช่ 1 ตัวละคร เพราะเจ้าของเกมให้ "ผู้เล่นเลือกบ้านเอง" และโลกนี้มีร่างมนุษย์ธรรมดาเท่านั้น
- ไม่พบเกมที่ระบุเวลาเล่นขั้นต่ำก่อนจอง (ยืนยันไม่ได้) ข้อเสนอ: ให้ใช้เงื่อนไขขั้นต่ำเดียวที่ตรวจได้ง่าย คือบัญชีต้องเข้าโลกนี้มาแล้วอย่างน้อย 1 ครั้งและตั้งชื่อตัวละครแล้ว ไม่ต้องเก็บค่าเงินเพราะเกมไม่มีบัตร และ 60 หลังพอสำหรับผู้เล่นปัจจุบัน
- กันบัญชีสำรองกวาดบ้าน: เนื่องจากมี 60 หลังเท่านั้น ให้ใช้บัญชีต่อ uid ที่ล็อกอินจริง (Firebase Auth) และกฎ "ปล่อยบ้านเก่าก่อนเลือกใหม่" ย้ายบ้านได้ไม่เกิน 1 ครั้งใน 24 ชั่วโมง (ข้อเสนอ) ส่วน GriefPrevention ใช้ `ChestClaimDays=7` เพื่อเก็บ claim ที่ถูกทิ้ง ซึ่งสะท้อนว่าการจองทิ้งไว้เป็นปัญหาจริง

### 5.7 บ้านผู้ไม่ได้เล่น (ไม่ลงโทษการออฟไลน์)
- เราเสนอ: ไม่มีการยึดตามวันที่เจ้าของเข้าบ้านอย่างเดียว เพราะเจ้าของเกมห้ามลงโทษการออฟไลน์ ให้ใช้เส้นเวลายาวแบบ FFXIV: 45 วันไม่เข้าโลกเลย → ส่งสถานะ "ใกล้ถูกเรียกคืน" และพูดตอนล็อกอินทันทีที่กลับมา; เมื่อครบอีก 15 วัน (รวม 60 วัน) → บ้านกลับเป็นว่าง
- ใช้ `lastSeen` ที่เจ้าของเข้าโลกนี้ (ไม่ใช่แค่เข้าบ้าน) เพราะผู้เล่นตาบอดบางคนเล่นเพียงในแผนที่ถนน; FFXIV นับเฉพาะ "เข้าบ้าน" แต่โลกของเรามีกิจกรรมหลายอย่าง
- ของในบ้าน: ย้ายเข้า `houseVault/{uid}` ให้เจ้าของรับคืนเมื่อกลับมา ไม่ทำลายเอง (แนว SWG pack up; ต่างจาก UO ที่ของหาย)
- ตัวเรียกคืนต้องทำด้วย transaction ที่ตรวจ `lastSeen` ซ้ำอีกครั้งตอนทำ เพื่อกันเจ้าของล็อกอินพอดี และต้องเป็นฝั่งผู้ที่มีสิทธิ์ (แอดมิน/สคริปต์) ไม่ใช่ client ใดก็ได้
- เวลานับหยุดตอนเกมปิดปรับปรุง (FFXIV ทำเช่นนี้ด้วย)

### 5.8 การพูดถึงประตูให้ผู้เล่นตาบอด (ข้อเสนอ ไม่ได้พบตัวอย่างเกมเสียงที่เทียบได้)
- ผู้มาเยือนเดินถึงรั้ว: "รั้วบ้านเลขที่ 7 ของคุณสมชาย ปิดอยู่ กด G เพื่อกดกริ่ง"
- กดกริ่ง: "กดกริ่งแล้ว รอเจ้าของตอบ" พร้อมเสียงกริ่งจริง
- ผล: "เจ้าของเปิดให้แล้ว เดินเข้าได้" / "เจ้าของไม่สะดวก" / "ไม่มีคนตอบ" / "เจ้าของไม่อยู่"
- เจ้าของ: "คุณมีคนกดกริ่ง ชื่อ ... กด Y รับ N ปฏิเสธ"
- ผูกกับ KEYS, ปุ่ม #pad ที่มี aria-label, เมนู #mob ตามกฎหมวด 6

### 5.9 สิ่งที่ต้องเพิ่มใน CHK / selfCheck / watchdog
1. `playerHouse/{uid}` ชี้ไปบ้านที่ `owner` ตรงกันหรือไม่ (ถ้าไม่ตรง ซ่อมให้ตามฝั่งบ้าน)
2. บ้านที่ `owner` มีค่าแต่ไม่มีดัชนีผู้เล่น
3. `doorbell` ที่ค้างเกิน T_RING * 2 ให้ลบ
4. `pass` ที่หมดอายุให้ลบ
5. ผู้เล่นอยู่ข้างในบ้านแต่ไม่มีสิทธิ์ ให้ส่งออกไปหน้าประตู
6. ผู้เล่นติดอยู่ในพิกัดที่เดินออกไม่ได้ ให้ย้ายไปหน้าประตู
7. บ้านที่ใกล้ครบ 60 วันแต่เจ้าของเพิ่งล็อกอิน ต้องรีเซ็ต `lastSeen`
ค่าที่เพิ่มใน S ต้องมีค่าเริ่มต้นสำหรับเซฟเก่า (เช่น `S.houseId = S.houseId || null`)

## 6. กับดักและบั๊กที่เจอ พร้อมวิธีกัน

| ปัญหา | ที่มา | วิธีกัน |
|---|---|---|
| สองคนจองบ้านหลังเดียวพร้อมกัน | หลักการทั่วไป (ไม่ได้เจอรายงานของเกมใดในรอบนี้) | transaction บนโหนดบ้าน ตรวจ `owner` ว่างในฟังก์ชัน และกฎ `!data.exists()` |
| ถือหลายบ้านด้วยการคลิกรัว | หลักการทั่วไป | ดัชนี `playerHouse/{uid}` จองก่อน และปุ่มจองปิดระหว่างรอ |
| ผู้เล่นถูกทิ้งไว้ข้างในหลังถูกแบน | FreeSO ตรวจสิทธิ์ตอนเข้าล็อต ไม่ได้ตรวจซ้ำ (ที่อ่านจากโค้ดส่วนเข้า); SL ใช้ orb เตะ | listener ฝั่ง client + CHK ฝั่งเกมตรวจ `inside` ทุก 4 วินาทีแล้วส่งออก |
| อีเมลเตือนไม่ถึงแล้วบ้านถูกรื้อ | กระทู้ผู้เล่น FFXIV | คำเตือนในเกม ไม่ใช้ช่องทางภายนอกอย่างเดียว |
| ของหายตอนรื้อ | กระทู้ FFXIV (ของถูกทำลายหลังเก็บ ~35 วัน), UO (50% ของตกในโลก) | ย้ายเข้าคลังรับคืน ไม่ทำลาย |
| ถูกรื้อขณะเซิร์ฟเวอร์ล่ม | FFXIV หยุดเวลานับในช่วงปิดปรับปรุง | ไม่นับช่วงที่เกมปิด |
| ผู้เช่า/แขกต่ออายุบ้านให้เจ้าของเอง | FFXIV แยกว่าเจ้าของเท่านั้นที่ต่อได้ | `lastSeen` เขียนได้เฉพาะเจ้าของ |
| ติดอยู่ในบ้านที่ล็อก | หลักการทั่วไป | คำสั่ง "ออกจากบ้าน" ที่ไม่ตรวจสิทธิ์ และ CHK ย้ายออก |
| กฎฐานข้อมูลเก่าเกินแคช | หลักการทั่วไปของ Firebase client | อ่านสิทธิ์จากโหนดสดตอนเดินผ่านประตูทุกครั้ง ห้ามเก็บสิทธิ์ใน S |
| กริ่งสแปม | (ไม่พบเกมที่ระบุ cooldown) | คีย์ `doorbell/{h}/{uid}` ทำให้ 1 คนมี 1 คำขอ + T_COOL ฝั่ง client + กฎ `.validate` ตรวจ `newData.child('t')` ห่างจากคำขอเดิมไม่น้อยกว่า T_COOL (ต้องทดสอบก่อนใช้) |

## 7. แหล่งอ้างอิง
- https://uo.com/wiki/ultima-online-wiki/gameplay/houses-placing-a-house/house-ownership-4-managing-your-home/
- https://uoforever.com/wiki/index.php/House_Decay
- https://dotesports.com/ff/news/how-to-check-the-automatic-demolition-timer-in-ffxiv
- https://forum.square-enix.com/ffxiv/threads/416047-Housing-Demolition-Item-Destruction
- https://github.com/riperiperi/FreeSO (MPL-2.0)
- https://github.com/GriefPrevention/GriefPrevention (GPL-3.0)
- https://github.com/bloodmc/GriefDefender (MIT)
- https://wiki.secondlife.com/wiki/Land_With_Restricted_Access
- https://momlesstomato.github.io/pixel-protocol/docs/protocol/room/s2c/room-doorbell-ringing
- https://habbox.com/guides/basics/habbo-room-settings
- https://swg.fandom.com/wiki/House_management_terminal
- https://mume.org/help/knock
- https://firebase.google.com/docs/database/security/rules-conditions

## ที่ยืนยันไม่ได้ (ตรงไปตรงมา)
- Animal Crossing: ค้นแล้วแต่หน้าที่ดึงได้ไม่อธิบายประตูรั้ว/เพื่อนสนิท/รหัส Dodo จึงไม่มีรายละเอียดในรายงานนี้
- Wurm และสิทธิ์รายประตูของ SWG: ไม่ได้ข้อมูลจริง
- timeout ของกริ่ง Habbo และเกมใดๆ: ไม่พบตัวเลขจริง ตัวเลข 60/20 วินาทีในรายงานเป็นข้อเสนอของเรา
- GriefDefender: ยืนยันใบอนุญาต MIT แต่ยังไม่ได้อ่านโค้ดแบบ data model/trust type ลึก
- UO: ไม่พบตัวเลขวันของ "อัตราเสื่อมต่อวัน" จากเอกสารทางการ มีเฉพาะวิกิชุมชน; กติกา 1 บ้านต่อบัญชีไม่ปรากฏในหน้าที่อ่าน
- FFXIV: รายละเอียดการตั้งค่าเข้าบ้านของ estate (access settings) ไม่ได้อ่าน
- กฎ Firebase `now`/`root` ไม่ได้ยืนยันจากหน้าเอกสารที่ดึงมาได้ ต้องทดสอบก่อน
- ไม่พบเกมเสียง/MUD ที่ทำประตูบ้านเทียบเท่ากริ่งเต็มรูปแบบ (MUME มีคำสั่ง knock เท่านั้น)
