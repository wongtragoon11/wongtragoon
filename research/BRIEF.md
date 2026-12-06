# Research department brief (read fully before starting your work order)

## The product
"มรรคาเซียนออนไลน์" (Immortal Path Online) is a browser MMO in one index.html (vanilla JavaScript, Web Audio, Firebase Realtime Database + Firestore, hosted on GitHub Pages). It is built so that blind players can play completely with a screen reader (NVDA on PC, TalkBack on Android). Nothing is conveyed by graphics: everything is spoken text (ARIA live regions) and real recorded sound positioned in stereo by distance and direction. The map is a grid of steps; the player walks with arrow keys or touch buttons.

The game has a cultivation (xianxia) world and two "human worlds". The one being built now is "โลกปัจจุบัน" (the modern world): a present-day Thai housing estate ("หมู่บ้านรื่นรมย์") where the player lives in the body of an ordinary human. Time there is real Thai time (1 hour = 1 real hour).

## Phase 2 (being built now)
1. Player-owned houses: choose a house, front gate, door, doorbell; other players may enter only when the owner allows.
2. Seven body stats, 0-100, changing with real time while the player is in that world: satiety, hydration, energy (sleepiness), hygiene, excretion (bladder ml and bowel), physical health, mental wellbeing.
3. Real human illnesses only (cold, flu, food poisoning, dehydration, heat exhaustion, muscle soreness, strain, constipation, sleep deprivation). No magic, no instant cures.
4. Exercise: grip strength (kg) and VO2max per player, random starting body and trainability, gains slow down near a personal ceiling, detraining after weeks without exercise. Nobody exceeds real human records.
5. Many real recorded sounds (household, street, body). No synthesized sounds. Every file needs a known source and a licence that allows commercial use.
6. Hard rules of the owner: no bugs; every system needs a guard, a background checker and an auto-repair; old saves must keep working; no cards of any kind in the game (no ID card, credit card, member card); do not punish players for being offline.

## How to work
- Use WebSearch and WebFetch for articles, wikis, developer talks and documentation.
- For open-source code, the shell can reach github.com through git only:
  `git clone --depth 1 https://github.com/<owner>/<repo> /home/claude/research/src/<repo>`
  (curl to raw.githubusercontent.com, api.github.com and every other site is blocked from the shell; use WebFetch for those.)
  For big repositories list files without downloading blobs:
  `git clone --depth 1 --filter=blob:none --no-checkout <url> <dir> && git -C <dir> ls-tree -r --name-only HEAD`
  Read the real source files and cite path and line numbers.
- Do not touch anything under /home/claude/wongtragoon. Do not spawn other agents. Do not install packages.
- Budget: about 30 tool calls. When you reach it, stop researching and finish the report with what you have. Say plainly what you could not verify.

## The report
- Write it in Thai, in your own words, to the file named in your work order under /home/claude/research/.
- Create the file with its title immediately, then append each section as soon as you have the facts for it. If you are cut off, what is on disk is what survives.
- Length 150 to 350 lines. Numbers, formulas, constants, state machines and short code are what the engineers need. Never copy long passages of prose from a source; give the link instead.
- For every code snippet give repository, file path and licence, and mark it "คัดลอกได้" (MIT, BSD, ISC, Apache-2.0, zlib, CC0, Unlicense) or "ศึกษาได้อย่างเดียว ห้ามคัดลอก" (GPL, LGPL, AGPL, MPL, CC-BY-SA, CC-BY-NC, no licence, proprietary).
- Do not invent numbers. If a number comes from a community wiki rather than the developer, say so.

Sections (Thai headings):
1. สรุป 10 ข้อที่นำไปใช้ได้ทันที
2. เกมและโครงการที่ศึกษา (ชื่อ ลิงก์ ใบอนุญาต)
3. วิธีที่เขาทำ (ตัวเลข สูตร ลำดับขั้น) แยกตามเกม
4. โค้ดจริงที่อ่าน (ไฟล์ บรรทัด ใบอนุญาต คัดลอกได้หรือไม่)
5. ข้อเสนอสำหรับเกมเรา (ตัวเลขและลำดับขั้นที่แนะนำ)
6. กับดักและบั๊กที่เขาเคยเจอ พร้อมวิธีกัน
7. แหล่งอ้างอิง (ลิงก์)

Your final reply to the lead engineer: the path of the report file and the 10-point summary, nothing else.
