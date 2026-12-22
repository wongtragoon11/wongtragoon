<!-- โน้ตศึกษาเกมต้นแบบรอบ 222 ส่วน D (รอบ 266 22 ธ.ค. 2569) เขียนด้วยคำของผู้ช่วยเอง ไม่ใช่ข้อความคัดลอก เลขในวงเล็บเหลี่ยม [L123] คือเลขบรรทัดของบันทึกการอัปเดตของเกมนั้น ฉบับสรุปภาษาไทยอยู่ที่ docs/reports/study-r266.md -->
# Part D: system spec from changes.txt, L3010-4300

Updates of 6 Jul 2025 (L4280) to 13 Aug 2026 (L3010), all 1,291 lines read; smaller line number = newer. Newest value first, replaced ones marked "was".
pts = points earned in play; cr = credits bought with money; sq = map square = one step; S+E = Shift+Enter, "use what is on my square"; M = look-around key; VL = Village life menu; PvP = opt-in fighting flag; Fix = a mistake they repaired and its rule. Car names belong to that game: invent your own.

|System|Tag|Summary|Lines|
|---|---|---|---|
|Car hire|CITY|timed hire, key = remote menu|3129,3279-3283,3291-3312|
|Driving|CITY|hold arrows, manual gears|3294-3298,3347-3366|
|Car sound, radio|CITY|rider mix and street mix|3155-3168,3257,3299-3305|
|Fuel, damage, garage|CITY|litres, body strength, mechanic|3208-3210,3222,3263,3321|
|Crashes, fair roads|CITY|warnings, no border traps|3044-3046,3126-3128|
|Traffic lights|CITY|light = map row, 1-in-4 fine|3057-3068,3088|
|Taxi rides|CITY|meter, rating, debt|3147-3148,3186,3212,3216,3233,3254-3262|
|Taxi stand firm|CITY|player company, 10% till|3134-3143,3176-3179|
|Patrol cars, siren|CITY|town cars, 300-step siren|3157-3161,3168,3184-3185,3198-3202|
|Bicycle|CITY|push per key press|3556,4260-4265|
|Courier boards|CITY|timed parcels, player post|3284,3437,3516|
|Trades, wages|CITY|21 trades, quota, 10 levels|3050-3056,3103-3104,3420-3424|
|Town posts|CITY|officer, teacher, guide|3114-3115,3264,3425-3428|
|Apprentices, institutions|CITY|master bonus, library|3269,3451|
|Street cleaning|CITY|rubbish paid per piece|3411,4050|
|Market, trade|CITY|offline selling with caps|3109-3110,3124-3125,3429-3436|
|Safe, vault, gifts|CITY|safe storage|3096,3431-3435|
|Auctions, number game|CITY|held bids, any payment|3485,3576-3578|
|Shops, machines, gift shop|CITY|coin machines, free gifts|3668,3875,4091,4100|
|Mayor, elections|CITY|vote, 7-day term|3047-3048,3271,3502-3511|
|Governor|CITY|judge over mayors|3082-3093|
|Police, reports, courts|CITY|two reports, arrest, trial|3426,3436,3448-3453|
|Polls, ideas, records|CITY|player ideas, staff votes|3116-3118,3449,3649|
|Townspeople|CITY|ten voices that answer|3027-3029,3035-3039|
|Newcomer errands|CITY|six one-time steps|3030-3034|
|Guidance, help bot|CITY|"what now", help pages|3142,3266,3275|
|Injuries, casts, doctor|CITY|players heal players|3053,3105-3106,3769|
|Toilets, needs|CITY|restrooms that remember|3011-3012,3493-3497|
|Drink, smoke, sleep|CITY|drunkenness, over-eating|3541,3586,4010,4018,4027|
|Kitchen|CITY|two-hand recipes, effects|3101-3102,3141,3219|
|Home, furniture|CITY|built bathroom, villa|3069-3076,3439-3442,3464|
|Marriage, family|CITY|wedding, shared rights|3013,3073,3461,3537|
|Garden, flowers|CITY|crop limits, bouquets|3145,3211,3394-3401|
|Pets|CITY|tame, name, at your heel|3040,3278,3413|
|Weather, clock|CITY|useful rain, 24-min day|3249,3270,4291-4294|
|Music box, piano|CITY|public song box|3389,3489-3492,3546|
|Camera, photos|CITY|photo = spoken record|3190,3463-3467,3517|
|Casino|CITY|chips, duels, safety limits|3512-3513|
|Football, ball games|CITY|ball lies on a square|3041,3173,3930|
|Fishing|CITY|bite sound, 3 s to strike|3214,3226-3227,3391-3393|
|Contests, races, drill|CITY|nightly, weekly, called|3130,3268,3446,3458|
|Clubs|CITY|shared purse and store|3107-3108|
|Group chat, messages|CITY|9 groups by consent|3763,3837,3849-3851,3862|
|Hand radio, notebook|CITY|channels, saved places|3098,3119,4053|
|Voice chat|CITY|volume per person|3715,3749,3834|
|Friends, trust, privacy|CITY|trust = consent|3459-3460,3525,3635|
|Clothes, barber, tailor|CITY|player services|3441,3445,3807|
|Daily tasks, goals|CITY|tasks, care list|3229,3456,3462|
|Look-around, tracking|TECH|grouped scan|3019-3026,3247,3784|
|Square rules|TECH|one thing per square|3225,3470-3472|
|Message history|TECH|panned buffers|3379-3380,3801|
|Inventory, item info|TECH|own categories, state key|3695,3814,3818,3838|
|Keys, menus, speech|TECH|key file, input leaks|3162-3165,3886,3989|
|Room acoustics|TECH|echo indoors only|3123|
|Watching a player|TECH|hear as they hear|3020,3313,3569|
|Safety nets|TECH|wall rescue, rename|3133,3138-3139,3149,3259|
|Server cost|TECH|cache, cheap checks first|3016-3018,3181,3272|
|Languages|TECH|made by players|3524-3525|
|Accounts, support|TECH|codes, tickets, mutes|3043,3594,3605-3612|
|PvP, arenas|NATURE|flag lock, tokens|3204-3206,3761|
|Bees, barn, compost, logs|NATURE|slow producers|3404-3406,3412-3414|
|Hunting, wild animals|NATURE|snares, attacks|3407,3757,3790|
|Mining, crafting|NATURE|ore, tools, workshop|3273,3408-3410,3438|
|Fire, water, shelters|NATURE|wood, diving, tiles|3937-3940,4241,4269|
|Fetch quests|NATURE|live item count|3942,3957,4022|

# [CITY] systems

## Car hire
|Car|1-day hire|Speed|Seats with driver|Other|
|---|---|---|---|---|
|model A (estate)|5,000 pts|1x|2|body strength 5,000; tank 100 l|
|model B (saloon)|10,000|1.2x|2|bigger tank|
|model C (GT)|15,000|1.5x|3||
|model D|20,000|nearly 2x|4|body strength 24,000|
|Patrol car|not for hire|fastest|6|6 gears|

Credit shop: 3 days, 200 cr (cheapest) to 800 (dearest)[L3129,3199,3209,3292-3293,3321,3367-3368].
- Put down: use it on a clear outdoor sq, pick 1 of 20 free colours (spoken on look-around and boarding); key goes to the bag[L3113,3291].
- Key used from the bag = whole car menu at any distance: direction and steps, lock, start, pack away[L3231]; also in VL[L3234]. M lists the car by model[L3308].
- Pack away from anywhere if empty[L3279]; fuel, damage, odometer stay (once a free refill and repair)[L3280]. Hire time runs on in the bag[L3309].
- Hire ends: car is taken from map or bag, even if you are offline, riders put out first[L3310,3369].
- Car and key cannot be dropped, traded, gifted, stored, mailed[L3311].
- Lock + list of allowed drivers[L3307], spouse always allowed[L3073]. When stopped, owner or driver can hear who is aboard, put people out, hand over the wheel[L3282].
- Restart keeps place, fuel, damage, lock, list[L3330]; cut-off riders return to their seat[L3312].
- Health key reads engine, gear, sq per minute, fuel, body, odometer, fare[L3308,3370].
- Barred: card-door maps, quest maps without exit, public restrooms[L3215,3255,3366].
- Fix: a new model unknown to lookups drove like the cheapest[L3192].

## Driving
- S+E on the car = get in; first person drives, others ride[L3294]. Inside: Enter = out, S+E = car menu[L3340].
- Engine on/off only in the menu[L3358]; catches 0.9 s after the key (was 2, 1.2)[L3245,3256-3257]; runs on when you leave; owner can stop it from outside[L3359].
- Hold Up = accelerate, Down = brake; Left/Right = turn 45 degrees, heading spoken; no walking, no footsteps[L3295].
- T = gear up, Alt+T = down; neutral, 5 forward, reverse; a gear must be revved out before the next goes in[L3296]. Alt+T in neutral at rest = reverse, beep on entering and leaving[L3349]. Starting in 3rd or higher is refused with a hint[L3232]; accelerating in neutral repeats the key hint[L3385].
- Let go = roll on, longer in high gears, 5th about 10 s (was a stop in 3 s)[L3221]. Shifting down at speed drags hard[L3297]; higher gears gain speed slower[L3362].
- Walls and water never block[L3301]. Travel points take car and riders; each passed sq is tested so speed cannot skip one; a few seconds' lock stops bouncing[L3324,3363-3364].
- Horn Q: driver, engine on, max 3 per second[L3281,3336,3356]. No "look" for the driver[L3218]. Gear changes are spoken to the driver only[L3120].
- Fix: each action stacked a new menu (5 cans = 5 Back presses); keep one level, Esc closes it[L3121,3165].

## Car sound, radio
- Riders, at the ear: engine by revs (from the gear, so each gear has a voice), radio, tyres; ambience, rain, night muted[L3300,3338,3360]. Others: a pass-by at the car's place, pitch rising with speed[L3353].
- Brake tone falls with speed[L3299]. Starter, then engine; second engine layer above a fair speed; crossing sound for all aboard; menu clicks audible outside; lock chirp 2 s after the key, key cooldown 10 s; low-fuel alarm every 3 s from 10 l[L3257]. Each model has own start, stop, run sounds, in and out[L3150,3159].
- Radio: 12 stations[L3305] or song search by name (pasted links failed)[L3167]; all aboard hear it, the street hears it pass; plays on with engine off, over map changes, and after you leave[L3146,3156,3166].
- Fix: horn, gear, siren, music stayed where they began; tie them to riders' ears, for others to the moving car[L3160,3166,3174,3217]; never send riders both copies[L3194].
- Fix: keep engine pitch in a narrow band and limit repeated tyre sounds[L3344-3345].

## Fuel, damage, garage
- 150 sq per litre, so 100 l = about 15,000 sq[L3321,3335]; idling = 1/5 of the driving rate[L3222]. Bad damage raises use; warning at 20, 10, 5 l; empty = stops on the spot[L3321].
- Can = 40 l; can and kit cost pts, price not stated[L3302]. Engine off, at the pump too[L3232]; one can at a time[L3346].
- Village forecourt: drive on, car menu: pump 3 pts per unit, mechanic 300 pts + 1 bronze or iron bar; on foot it sells cans and kits[L3263].
- Kit or mechanic restores everything (was 40 points)[L3210,3263,3322]; refused on an undamaged car[L3346].
- Damage: hard driving in top gears[L3357], crashes, animals (they hit the body, never riders; state is told; nothing left = dead until repaired)[L3208-3209]. Above 70 it may break down[L3322].

## Crashes, fair roads
- Standing car within 100 sq ahead: message, horn, lasting alarm, countdown inside 20. Contact at walking pace only stops you[L3128].
- Crash: the moving car is wrecked, engine dead, all aboard frozen 10 s; the standing one gets a knock, nobody in it is hurt[L3127]. Cost 100-200 health; broken bones rare, only for the uninjured[L3126].
- Travel points: no crash for 5 s after crossing (car stops short); a car within 15 steps is told on arrival; no getting out within 4 steps of the point, except out of fuel or wrecked[L3045]. Reason: cars were parked there as traps; never punish the unavoidable[L3044].
- Hitting a person works only if driver and victim both have PvP on; harm by speed, once per 3 s each[L3206].
- Fix: crash injuries had a name no cast matched and never healed; use one list[L3126].

## Traffic lights
- A light is a whole map row; a side step does not avoid it[L3059]. Only where cars can go: none at sea, in marsh, indoors[L3063].
- Quiet tick several times a second from the crossing straight beside you; single bell = red, short beep = amber, bright chime = green[L3060]. (One day older text: heard only within 100 steps, never indoors[L3088].)
- Warnings only in a vehicle, from 100 steps before, for a light you face, not once passed; on foot: tick or tracking (direction, distance, colour)[L3059,3061-3062].
- On red: 1 in 4 = fine of 50-200 pts, else a spoken let-off; never grows, ignores wealth[L3064]; only if warned in the last 3 s, at most one per 3 min[L3065]. Police on the map are told[L3066]. Money goes to the governor's treasury and returns as town aid[L3067].
- Fix: an early version took 24,950 pts from 7 unwarned players; repaid at login[L3068].

## Taxi rides
- Driver sets a fare in the car menu[L3306], plus a distance charge per chosen number of sq[L3187,3233].
- Wave for a taxi: drivers who answer have you in their scan until boarding or 5 min[L3212]. Away from the spot after 2 min, in no car: -150 pts[L3148].
- Taxi list and boarding screen give the average rating, the list also experience[L3186,3261]. On boarding you name a destination; the fare is frozen while anyone is aboard[L3254]. A locked car still admits customers while its driver works[L3262].
- Meter every 8 s (was every 20 sq); rides under 50 sq free[L3233,3260].
- Paid on getting out, straight to the driver, offline too[L3306]. Too little money: all you have, the rest is a debt cleared first at the next fare; both told[L3216]. You rate out of 5 when paying[L3186].
- Leaving the wheel reads today's rides and pts, lifetime rides[L3261].
- Only stand drivers and stand owners may charge; else free, reason told[L3147]; patrol cars never[L3184].
- Fix: forged packets changed fares; check roles on the server[L3196].

## Taxi stand firm
- Deed 25,000 pts, used outdoors: the stand opens on that sq[L3176]. Owner: S+E on it or a few steps off; menu and M tell direction and steps[L3134-3135,3140].
- Up to 8 drivers; 10% of each fare they earn on that map goes to the till, out of the driver's share, so riders pay no more; owner empties it on the spot[L3177]. Nothing from own driving; one stand per driver[L3179].
- Hiring: the candidate sees the terms and must agree, silence cancels[L3136]. One button ends it from either side; taking the stand up returns the deed[L3179].
- Rating = average of its drivers, shown before choosing[L3178].
- Fix: it answered on one exact sq only, which a blind owner can lose for good[L3140].

## Patrol cars, siren
- A map whose mayor appointed police keeps 3 beside the mayor's board: no packing, hire, sale; empty ones go if the police go[L3198].
- Wheel: any officer, any patrol car (was: own map), or that map's mayor; never passed to others; anyone may ride; all maps open[L3161,3200]. Officer or mayor calls one over from the mayor entry; only that map's cars come[L3202].
- At the wheel an officer can put a person a few steps away in the back; they leave with Enter once it stops[L3185].
- Q = siren[L3201], several types, can be cut mid-sound[L3168]. Riders: at the ear; near people: from the moving car; 30-300 steps: a short burst near the listener on the car's side, never text[L3189,3193]. Goes on when the driver steps out[L3157] (was: stopped, L3195).
- Voice chat from a patrol car: all within 30 steps hear a radio open and close around it[L3122].

## Bicycle
- Per key press 5 sq at 750-1000 energy, 4 from 500, 3 from 250, 2 below; under 100 you fall, under 20 you sleep[L4260-4265]. Racing bike (cr, price not stated): up to 10[L3550,3556]. Walls, trees = crash; water stalls it[L3556]; a helmet saves bones[L4028].

## Courier boards
- Boards beep and enter the scan from 30 steps; S+E opens. Carry the sealed parcel to the named board; another map pays far more. On time = full, late = half; on-time runs in a row build a bonus. Urgent = far more pay, half the time. Fragile = more pay, lost if you lose any health. Courier bag = several parcels. Weekly league: top 5 share a prize (amount not stated)[L3516].
- Player post: goods and fee are held safely, fee = courier's wage[L3516]; the receiver cannot take that job[L3284].
- Later express parcels: fee by time limit; fragile breaks after too much damage[L3437].

## Trades, wages
- Choose one in VL; first free, a change costs 500 pts + one day[L3423]. Normal actions count to a daily quota: part = that part of the wage, beyond = half rate[L3421]. Seniority adds up to 20%, kept if you leave[L3422].
- Fisherman, miner, farmer, beekeeper, cook, street cleaner, forager, police officer, barber, tailor, restaurant cook, barman, musician, night watchman, teacher, guide[L3420] (quotas and wages not stated), plus[L3051,3054-3055]:

|Trade|Full shift|Wage|
|---|---|---|
|Taxi driver|6 rides|1,000 pts|
|Courier|5 deliveries|1,100|
|Doctor|5 breaks set on others, not own|1,300|
|Blacksmith|8 bars or tools|1,100|
|Hunter|6 animals from snares, offline too|1,000|

- 10 levels per trade; any finished job counts, outside your trade too[L3103]. Level raises quality (heavier fish, finer food), not amount, so the market is not flooded[L3104].
- Board: how each trade does, total paid, own place[L3424].
- Fix: reset by date, not at the first action; yesterday's wage showed as taken[L3151].

## Town posts
- Officer, teacher, guide: limited seats (number not stated). Apply in own words; the map's mayor decides; no answer in 2 days + free seat = granted[L3425]. Each has a page: duties, seats, holders[L3277]. Valid only on the map where you applied[L3042]; an application can be withdrawn[L3114].
- Teacher: lesson in mining, fishing or hunting = 30 min of better results; one per 10 min, per pupil one in 2 h; counts as a shift[L3264]. For first-week players: first day, food and water, cold and clothes, animals, safe trading, finding the way; real pay if the pupil still plays 3 days later[L3427].
- Guide: writes a route of stops with own texts; on tour each stop is read to all walking along; sets and keeps the fee[L3428]; tours are listed[L3457].
- Fix: applications made inside a shop were filed under the shop, unseen by any mayor; use the district outside[L3115].

## Apprentices, institutions
- Apprentice keeps all earnings; the master gets 10% on top from the town purse; after the apprentice's 20th wage both receive 1,500 pts and part[L3269].
- School, guilds, animal shelter, charity box, library (6 subjects, reading is recorded)[L3451].

## Street cleaning
- Rubbish gathers and smells where people meet; a trash bag clears it, paid per piece (amount not stated)[L3411]. Binned items can be dug out by others[L4050].

## Market, trade
- Stall where people pass, sells while you are offline[L3433]. Owner sees sales, best sellers, last 12 sales[L3109]. VL board: every stall's goods, price, map, no announcements[L3110]; another shows real selling prices[L3434].
- Price cap 3x the item's worth (was 100,000 flat, used to pass money to friends)[L3124]. A stall takes 50,000 pts a day at most, then stops till tomorrow; both sides told[L3125]. Half of each stall fee (amount not stated) goes to the town treasury[L3271].
- Face to face: one screen with both sides, both accept[L3429]. Finished trades form a public record[L3430]; cheating can be reported and stays with the person[L3436].
- Trade card (cr): pass 100 items to online players, not if either has PvP on[L3760].
- People within 5 steps hear what is handed over, not how many[L4063]. New players cannot drop or give[L4030].

## Safe, vault, gifts
- Nobody can take things from your safe[L3431]; in a group vault the keeper decides who may take[L3432]. Gifts to people near you, log of given and received[L3435]; daily gift limit, number not stated[L3125].
- Fix: taking out deleted first, gave second; a bag already holding 200 of the item refused, the item was lost. Remove only what arrived, tell what stayed[L3096]; same for crafting[L3480].

## Auctions, number game
- Every message names the payment (cr, pts or an item). "/bid" alone tells item, payment, highest bid, smallest leading bid; "/bid N" + confirm places it. Bids are held, returned at once when outbid, never withdrawn. Started by developers or the server[L3485]. A bid in the last minute resets the clock to 1 min[L3576].
- Number game: "/n N", closest to the secret number wins[L3577]. Notices of both can be switched off[L3578].

## Shops, machines, gift shop
- Vending machines take coins, bought with pts[L3999,4189]; they ask how many[L3668]. Shop menus read descriptions and how many you can afford[L3946,3993].
- Gift shop: up to 20 gifts, paid accounts 25 (period not stated)[L3875]. Paid users also fetch a key in the restaurant for a premium gift[L4100], every 3 days[L4091].

## Mayor, elections
- Whole server is told; 10 min to sign up as candidate at the map's mayor board (5,000 pts, never returned); 10 min voting; most votes = mayor for 7 days. One candidate wins unopposed, none = no mayor. One vote, one candidacy per device, account 7+ days old[L3503].
- Income: 1,000 pts + 5 cr a day, offline too[L3504]; a toll (amount not stated) from people entering the map; free for new players, staff, guests, and where there is no mayor[L3511].
- Powers: one map announcement a day, welcome text at the office, 5 free guests[L3506]; posts, court cases, races, drills (see there); pays the treasury out equally to officers, teachers, guides, open for all to see[L3271].
- Office board, for everybody: term left, tolls, past mayors; locked without a mayor[L3505]; promises, report card, posts, local rules, petition, complaints[L3276]. Title spoken on look-around[L3507]. A menu from anywhere shows all maps, phases, votes, tolls, hall of fame[L3508].
- Removal: signing needs a written reason[L3047]; pointless, false or spam reasons = no signing for a day, week or month, published[L3048]. Enough names (number not stated) make a case; the mayor stays until it is decided[L3090].

## Governor
- Named by the developer for some days or open-ended; the deputy gets half the allowance and rules only if the governor was not seen for 7 days[L3091].
- Upholds (mayor out, new election) or dismisses; a written reason is announced and stays in a public book[L3090]. No place loses its mayor twice in a day[L3093].
- Draws 2,000 pts + 5 cr a day, standing in the office. Visitors may give up to 5,000 pts and 20 items a day each; name and gift go into the book[L3092].
- Public mansion, 3 floors, stairs and lift[L3089]; board beeps every few seconds[L3084]; each room has own ambience[L3086].
- Fix: the board was solid, heard but unreachable[L3077]; lift buttons shared a door's sq, so Enter opened the door[L3086].

## Police, reports, courts
- An officer may arrest only someone reported by two different people; each arrest opens a case[L3426]. People near hear the handcuffs[L3258].
- The mayor judges; witnesses, evidence, lawyers; prisoners can work off part of the sentence[L3452]. A photo that caught somebody can be filed, never decides alone[L3467].
- Offers to office holders are public record[L3453]. Local rules hang on a notice board, breaches can be reported[L3448].

## Polls, ideas, records
- Player idea (courts and contests menu): question, 2-5 choices, comments yes/no; one vote each, changeable; closes after a day, stays readable[L3116]; every screen says it decides nothing[L3117]. One open idea per player, no links, chat ban applies, no sound for others[L3118].
- Staff vote: yes/no, optional deadline, comments with replies; all online are told[L3649]. A standing vote on what to build next[L3455].
- Town office: past mayors, winners, crime record, polls, own identity card, prices by region[L3449].
- Fix: two parts of the game wrote one file, so ideas vanished[L3074].

## Townspeople
- Ten named people at fixed places (market, petrol station, tavern, hospital, mayor's office...)[L3036].
- Each shuffles every few seconds and talks for longer about every 90 s, at normal range, so you find them by ear[L3027].
- M and tracking list them with direction, distance, place. On their sq S+E: greeting, 4 topics, answer, next topic or leave[L3037]. They know the present rules: first steps, light fines, posts, treating others, petitions[L3038]. They hand out nothing, so no farming[L3039].

## Newcomer errands
- 6 steps, 6 people, fixed order[L3030]: 5 wood; find a person; something cooked; a hide, skin or fish taken by yourself; your name on a trade; show cooked food and water (looked at, not taken)[L3031].
- A few hundred pts per step + 1,000 at the end = 3,100; once per character; needs nobody else[L3033]. Any of the ten tells your step and whom to see[L3034].

## Guidance, help bot
- First VL entry "what should I do now" reads bag, trade, home, tasks and names one concrete thing[L3266]. Each section opens with a page: where, which map, which key, what you gain[L3275]. No commands; sections: land, kitchen and health, work and money, home, town and law, people, family[L3390].
- The bot answers from the game's own 235 places and 214 recipes, in any language; answering from memory it had misled a player[L3142].

## Injuries, casts, doctor
- 33 body parts. One cast treats one bone, slowly, faster asleep, and returns to the bag when healed; the scanner describes bones in words[L3769]. 9 kinds, 150 pts (thumb) to 650 (large brace)[L3105]. A wrong item names the broken bone and the casts that fit[L3106].
- 5 min untreated = infection, health drains; antibiotics, perhaps several[L3587]. Necklace against breaks: 700 cr, 7 days[L3636].
- Doctor: within 5 steps, VL > Kitchen and health > treat somebody near: their breaks and the fitting casts in YOUR bag; the cast leaves your bag, healing starts, both hear it; the fee is agreed privately[L3053].
- Fix: 6 of 9 casts could not be got anywhere[L3105]; every needed item needs a source.

## Toilets, needs
- Drink fills the bladder, food the bowels: a visit each 1-2 h of play, saved at logout; hunger and thirst keys also tell the need in words[L3493].
- Restrooms on almost every map; M finds them, S+E at the door; hall, then the side of your character's gender: 3 cubicles, basins, soap[L3494].
- S+E on a cubicle = sit, if the lid is open, it is free, leg clothes are off; no walking; press Enter until relief; S+E = stand[L3495]. Space = flush; wash hands standing still; Enter = lid and flush menu[L3496].
- The next visitor hears who was last, flushed or not, hands washed or not, clean or filthy[L3496].
- Ignored: warnings, strained sounds, then a fall every few steps[L3497].
- 1 of 5 daily-care items; never ticked at first, so nobody got the reward[L3229]. Cleaning a public bowl gives manure up to a daily limit, number not stated[L3011]. Dirt draws flies[L3700]; water lowers dirt, raises wetness[L3725].

## Drink, smoke, sleep
- Beer adds up in the blood, felt a minute later: slurred chat, stagger, bad aim, vomiting, blackout, even death. It fades; water, coffee, food, sleep speed it up; the scanner reads the level[L3541].
- Over-eating: vomiting every 10-30 s for about 2 min, hungrier and thirstier each time[L3586]; only when truly full; medicine must not count as food[L3566].
- Cigarettes in a row give energy faster but addict[L4018]; above 100 energy drops, thirst rises; it falls every 2 min[L4010].
- Energy under 300 while sitting = asleep after 1 min[L4027]. A dream sound each minute, switchable[L3856]. Inn room (price not stated): better sleep for 90 min (was 8 h)[L3443,3481].

## Kitchen
- Hold one thing in each hand, press T till done[L3141]. A fire takes 25 items (was 10)[L3632].
- Wheat + hammer = flour; + water = dough; skillet on fire = 2 loaves or 3 simit. Milk + pot = cheese, butter or yoghurt. Berries = jam, apple slices = dried fruit, watermelon in brine = pickles[L3101]. 2 eggs + skillet = fried eggs; 3 eggs + 2 milk = custard; 2 eggs + 3 wheat = 2 pasta[L3141]. 2 coffee beans + pot of boiling water = 3 cups[L3080]. Chicken: knife, spit = roast; roast in a pot = soup[L3219]. Juicer (battery): fruit + empty cup = juice, +30 health[L3534].
- Bread and cheese fill, yoghurt also quenches, jam and dried fruit give energy, coffee wakes[L3102]. Self-cooked food gives a bonus[L3153]; skill = less burning, better meals[L3418]; the last meals are listed[L3419].
- Cook or barman at work puts food or drink from the bag before a customer at a table[L3152]. A booked table is on record for both[L3444].
- Fix: people put beans into hot water, but only another way was built; accept the natural action[L3085].

## Home, furniture
- Bathroom set: use it on the chosen sq in your home and it stands there; S+E goes in; packed up from inside[L3069]. Same steps as a town toilet, plus shower (1 container of water), bath (2); tap and soap need none[L3070]. Bowl state is told on entry, only flushing cleans it[L3011]; you hear if an allowed person is on it[L3012].
- Aquarium: set down, S+E looks in[L3072]; visitors can hear it[L3442]. All fittings are in tracking[L3075].
- S+E anywhere at home = home menu, but never on the doorway: for a night people were locked in[L3076].
- House parties, visitors' book[L3439], up to 6 photos on the wall[L3464]. Moving house: 500 cr with confirm, contents stay[L3440].
- Villa (cr, price not stated): indestructible, fire never ends[L3971]; only those the owner trusts may enter[L3956]; PvP players are put out after 5 s[L3806].
- Own microwave: owner only, in own villa, any number, kept over restarts, usable by anyone standing on it[L3575]; 5 batteries cook 10 raw pieces[L4102].
- Fix: as a menu entry the bathroom seemed broken (no door); a placed object is clear[L3069,3087].

## Marriage, family
- Hotel chapel: buy a ring, propose, bring partner, ring, guests to the altar. Then: shared chest, private channel, travel to and track each other, told if the spouse dies, weekly couple challenge, anniversaries, loan; divorce is expensive. All in one menu; prices not stated here[L3537]. Sound when the spouse comes or goes[L3523]. Family tree, village newspaper[L3461].
- Spouse may use: home, bathroom, aquarium, car, plants, hives[L3073], nets, compost[L3013].

## Garden, flowers
- 12 crops or trees + 8 flowers per player[L3145]; outdoors only, a villa garden counts[L3252]. Water often: 6 h dry stops growth until watered[L3394]. Manure speeds a crop or enriches soil; harvests tire it; soil sets yield[L3395-3396]. Pests stop growth until a remedy is poured[L3399]. Only planter or spouse harvests[L3397].
- Flower seeds: knife on wild flowers (roses in 3 colours, tulip, sunflower, lavender), 2-5 h; 3 alike + string = bouquet to give or sell[L3211].

## Pets
- Tame with feed; dog or coyote growls before you can hear a predator[L3413]. Chickens are the easiest[L3278], with a step-by-step page[L3235].
- A pet stays at your heel, never alone on the map. Its page: loyalty, how settled, use, name of 2-16 letters[L3040]. Sound guide to all animals[L3417].
- Fix: chickens made too much noise, now half[L3236].

## Weather, clock
- 24 real min = 24 game hours[L4291]; night 18:00-5:00 with own sounds[L4293].
- Rain comes and goes audibly, weakens open fires, fish bite better[L3270] (was every 3rd game day, L4294); mud until 1 min after it[L4266]. An umbrella in hand keeps you dry and sounds of rain on cloth[L3249]. Under a roof: no rain or rain sound[L3223].

## Music box, piano
- Box (cr, price not stated): place it, S+E: search a song by name, stop, repeat; all nearby hear it[L3489-3490]. Lock = owner only, kept over restarts; open = anyone[L3491]. M tells owner, lock, song[L3492]. Each listener has one volume for all boxes[L3315].
- Within 10 steps you slowly get less tired[L3468]. Owner may take it back: 10,000 pts, confirm[L3389].
- Piano (cr): placed anywhere, cannot be moved[L3546]; transpose and mute[L3540].

## Camera, photos
- A photo stores area, ground, things around, who was in the frame. 60 in memory; titles, favourites, delete, send to other camera owners; normal, selfie, panorama, zoom, flash, timer 3, 5 or 10 s, burst of 3; one battery = 3 photos[L3517]. The same photo goes to the same person once[L3513].
- Print: 150 pts, a real item to give, trade or sell, readable without a camera[L3190]. Albums[L3463].
- Studio backdrop (pts): 8 poses, 6 backgrounds[L3465]. Exhibition: 1 picture a month, 500 pts; one vote for someone else's; winner takes the pot; hall of fame[L3466].

## Casino
- Dice table, coin flip, blackjack, 4 slot machines with growing jackpot, roulette, live rabbit races. S+E at a table, M lists tables. Chip = 1 pt, sold back at the same price; gold chip = 1 cr. Three sevens are told to all[L3513].
- Dice duel: other player must agree, equal stakes, highest roll takes the pot minus a small house cut[L3512].
- Safety: account 7+ days, daily loss and win limits (not stated), heavily drunk refused, self-ban at the cashier, own totals in the account menu, bet returned after a crash[L3513].

## Football, ball games
- Ball 400 pts; used outdoors it lies on your sq. Scan finds it; stand on it, S+E: hard kick 12 sq where you face, tap a few; walls stop it. Staff set two goals by standing there with the ball. Goal: whole map hears it, score up, ball to the centre; 250 pts, 10 paid goals a day each[L3173].
- Baseball mitts let you catch before the ball lands[L3930].
- Fix: used in a jump, the ball hung in the air out of reach; make dropped things fall[L3041].

## Fishing
- Use rod at water = cast; use again at the bite sound[L3248,3391]; 3 s to strike (was 1.5)[L3227]. 20 species: some only at night or in rain, each with a favourite bait; better rod = shorter wait, fewer breaks, more rare fish[L3391]. Bait menu: prepared, meat, worm, dough or automatic; kept over restart[L3226]. Each fish is weighed, a server book keeps records[L3392].
- Net: tries every 3 min (was 10), full in 10-12 min[L3214]; emptied within 3 steps[L3415]. No gear works indoors[L3246].

## Contests, races, drill
- Fishing tournament daily at 20:00, 30 min, 5+ people about; first catch enters you for 500 pts; heaviest fish takes the pot, nothing added; survives restart[L3130].
- Weekly contest: mining, fishing, farming, foraging in turn; your work counts by itself; Sunday 500, 300, 150 pts[L3268].
- Race: called by mayor or staff, 200 pts, pot to whoever covers most ground; winners' book[L3446]. Bike race: 2-8 riders, up to 16 watchers, bike and compass given, health key tells the standings[L3661].
- Rescue drill: mayor or staff, once a week per map; 10 min to reach the point; weekly pts, a little more for 4+ people[L3458].

## Clubs
- VL menu. Founding costs 20,000 pts, destroyed. Own radio channel, shared store, purse[L3107].
- Founder names officers; officers add and remove people and take from the purse. Per member and day: 50,000 pts in, 25,000 out, 100 things out. Withdrawals are told to all; a club earns nothing itself and cannot close while anything is inside[L3108].

## Group chat, messages
- Up to 9 groups, Ctrl+number writes to one. A person can be added only after allowing it, once per permission[L3862]; it resets at logout[L3850]. Name is automatic[L3849], owner may rename weekly[L3837], each message carries it[L3843]. Muted groups arrive unspoken[L3719].
- Ctrl+number also answers recent private senders[L3763]; max 5,000 characters[L3726].
- Fix: shortcut keys ignored jail and mutes[L3650,3652].

## Hand radio, notebook
- Radio 3,000 pts: switch on, channel 1-9, heard world-wide by all on it with a radio in the bag; open and close sounds; chat ban applies[L3119]. Older radio: letters drop out from 50 steps, nothing from 150[L3985,4053].
- Notebook also saves the place where you stand[L3098].

## Voice chat
- V, or Shift+V to push to talk; Alt+V lists who talks near you, Enter sets that person's volume; hear yourself, choose input[L3834]; can be switched off[L3749].
- Fix: equal coordinates on two maps leaked voices; compare maps too[L3715].

## Friends, trust, privacy
- Friend list with online notice; profiles start private[L3459]; village message board[L3460]; sound emotes such as laughing[L3547].
- Trust = one-sided consent: language teams[L3525], villa entry[L3956], optionally messages and online notices[L3635,3910]. Someone you mute cannot trust you[L3675]. Location and watching can be refused[L3687,3714].

## Clothes, barber, tailor
- Shift+C lists what you wear, Enter takes it off[L3807]. Barber cuts, tailor mends and lines against cold, price between the two[L3441]; changes are logged[L3445].

## Daily tasks, goals
- Short daily list, weekly reward, record[L3462]; personal weekly goal[L3456]; daily care of 5 items[L3229]; achievements are announced[L3450].

# [TECH] systems

- **Look-around, tracking:** one flat list passed 100 entries[L3023]. Now groups with counts (ground, plants and fire, homes, shops and doors, vehicles, people, own animals, work, town), group of the nearest thing first, old flat list last[L3024-3026]; quest target apart[L3022]. Keys: Shift with - or = changes category, - or = item, Backspace tracks, Shift+Backspace stops, Shift+1 gives an item type its own beacon sound[L3784]. "Right in front" cue plays at the ear[L3703]. No coordinates, only steps and direction or map name[L3247]. Compass item reads all zones with direction and steps[L3558]; radar sounds near walls[L4045]. Bug: a group sent back by its name opened empty; send a number[L3021].
- **Square rules:** nothing on an occupied sq, told what is there[L3470]; nothing beside doors, travel points, stairs[L3225]; two things on one sq = short chooser[L3471]. Bug: menu entries without a handler just closed the menu[L3078].
- **Message history:** age of each message[L3789]; moving between buffers pans right to left, inside a buffer left to right, pitch rising[L3801]; optional saving over restarts, off = wiped at once[L3379]. Bug: file appended instead of rewritten, 2 messages became 26[L3380].
- **Inventory, item info:** own categories, search, sort[L3814,3818,3838]; one key tells an item's state (ammo, water left of 50, seconds until a pot cools, count)[L3695]; F12 copies the last speech[L3979].
- **Keys, menus, speech:** key file with "+" and "|"[L3989]; option to speak list position[L3830]; quiet when the window is not active[L3861]. Bugs: the key that opened the bag leaked into letter search[L3886]; last typed letter + Enter fired a game action[L4071]; accident guard re-read the exit question[L3164]; an interrupted jump blocked quitting[L3162].
- **Room acoustics:** echo in caves, ring in halls, short sound in rooms; outdoors and arenas stay dry, as reverb blurs distance[L3123].
- **Watching a player:** you hear what they hear, inside a car too[L3313]; you cannot act through them[L3569]; needs their permission[L3714]; you can list who watches you[L4060].
- **Safety nets:** wall rescue runs during play[L3149], checks its result, else calls staff[L3139]. Teleport journey: released after 2 min[L3138], resumed free after a cut[L3314]. No changes after the final save (a car got lost)[L3259]; an empty file read must not overwrite an account[L3163]. Rename must move cars, plants, stalls, stands, records[L3133].
- **Server cost:** reading the map text per driven sq, now cached[L3016-3017]; roll the chance before searching bags[L3181]; one gift pickup wrote all data to disk[L3272].
- **Languages:** made by players; one new per week, 3 owned at most, contributors must trust you first[L3525].
- **Accounts, support:** codes ignore case and stray spaces[L3043]; tickets tell when staff has read them[L3606]; mutes cover the computer, not one account[L3612]; leaving in a fight keeps you in the game 3 min[L3624]; newcomer shield 2 h[L4088], can be ended with a warning[L3594].

# [NATURE] systems

- **PvP, arenas:** losing health with the flag on locks it for an hour, also over restarts[L3205]; an arena costs 1 token, 1 token per hour online[L3761].
- **Bees, barn, compost, logs:** hive fills faster near flowers[L3405]; barn gives eggs and milk daily[L3414]; compost 4 h[L3412]; mushroom log in the dark 3 h[L3404].
- **Hunting, wild animals:** baited snares work offline[L3055,3407]; a hit breaks bones in 10%[L3757]; walls protect[L3790].
- **Mining, crafting:** iron pickaxe 400 swings, 7 in 10 ore; bronze about 700, 6 in 7[L3273]; glass, leather, gems, pots, ammunition[L3409-3410,3438].
- **Fire, water, shelters:** axe, wood, fire[L4269]; grown tree = 12 wood[L3401]; dive with Page Down[L4241]; 25 dropped wood = ground tile for 2 min[L3937,3940].
- **Fetch quests:** page tells item, amount, map, reward, collected[L3942,3957,4022].
