<!-- โน้ตศึกษาเกมต้นแบบรอบ 222 ส่วน A (รอบ 266 22 ธ.ค. 2569) เขียนด้วยคำของผู้ช่วยเอง ไม่ใช่ข้อความคัดลอก เลขในวงเล็บเหลี่ยม [L123] คือเลขบรรทัดของบันทึกการอัปเดตของเกมนั้น ฉบับสรุปภาษาไทยอยู่ที่ docs/reports/study-r266.md -->
# Part A: system spec, changelog lines 1-1140 (04.10.2026 to 29.10.2026)

Key: smaller line number = newer; [L123] = line in changes.txt; n/s = not stated here; points = normal money, credits = bought money, VT = travel tokens; spouse = husband or wife; S+E = Shift+Enter on or beside a thing; PK = player fights; M = item tracker list, K = place list; combine = key joining the items in both hands. Not in this range: in-game mobile phone, wage sums, fine sums, prices of homes, cars and furniture. Place and character names are left out.

|System|Tag|Summary|Lines|
|---|---|---|---|
|Today hub|[CITY]|one menu for the day|L44,L65-76|
|Newcomer path|[CITY]|guided first two weeks|L43,L77-81,L726-733|
|Return, break, loyalty|[CITY]|care for absent players|L83-88,L765-767|
|AFK mode|[CITY]|safe absence, strict limits|L22,L215,L244|
|Careers, courier, help board|[CITY]|21 careers, players hire players|L170-173,L750|
|Own business|[CITY]|staff, shifts, investors|L168-169,L1001|
|Airline pilot and cabin|[CITY]|a player flies real passengers|L998|
|Public transport, taxi, helicopter|[CITY]|rides are places, real time|L5,L102,L871,L1031|
|Cars and motorcycles|[CITY]|engine sound, slopes, upkeep|L8-13,L1051,L1111|
|Traffic rules and fines|[CITY]|lights, belt, plate|L701,L1113-1117|
|Home car park, car alarm|[CITY]|car safe at the door|L869,L1010|
|Homes, moving, extensions|[CITY]|kinds, moving, annex|L57,L129-131,L458|
|Door locks, keys, visitors|[CITY]|knock, admit, friend keys|L555,L866,L932|
|Rental Market|[CITY]|rent a player's home|L635,L643-644|
|Furniture and home objects|[CITY]|who may use, move, hear|L53,L710,L927|
|Manor house, household staff|[CITY]|butler, chef, windows|L849,L858-860|
|Music boxes, home hub, radio|[CITY]|home music control|L179,L709,L983|
|Cooking and kitchen machines|[CITY]|combine, recipes, dryers|L255,L258,L1015|
|Needs, feeding a spouse|[CITY]|hunger, thirst, rest|L165,L926|
|Illness and doctor|[CITY]|audible cough, cures|L559,L633,L751|
|Shops and purchase flow|[CITY]|search, sort, confirm|L180,L723,L835|
|Selling, markets, money tools|[CITY]|limits, auctions, ledger|L174,L655,L746|
|Gifts, offers, bound items|[CITY]|who may give what|L8,L716,L931|
|Luxury and prestige|[CITY]|optional spending|L837-853|
|Town government, joint work|[CITY]|treasury, votes, drives|L114,L174,L658|
|Friends and social actions|[CITY]|profile, thanks, mute|L71,L762,L1083|
|Letters and postcards|[CITY]|letter list, voice card|L105,L468|
|Invite a friend|[CITY]|reward after real play|L187,L1067|
|Marriage and family|[CITY]|couple tasks, shared rights|L126-127,L1125|
|Neighbourhoods|[CITY]|12 groups, shared square|L124-125|
|Pets and companions|[CITY]|cat, budgie, parrot, guard|L47,L466,L999,L1049|
|Police, jail, jail visits|[CITY]|booth phone visit|L277,L1103|
|Sports, races, leagues|[CITY]|futsal, brackets, records|L116-118,L744|
|Games, bingo, casino, lottery|[CITY]|tickets, sound games|L136-141,L844|
|Instruments, studio, piano|[CITY]|play, record, perform|L145-146,L1055|
|Clothes, photos, writing|[CITY]|make, wear, publish|L108,L554,L722|
|Titles, collections, season pass|[CITY]|long-term progress|L112,L132,L770|
|Event calendar and festivals|[CITY]|weekly nights, daily event|L110,L739,L1093|
|Tourism|[CITY]|guides, tour, passport|L98-107|
|Audio stories, detective cases|[CITY]|weekly chapters by ear|L89-97|
|Weather and ambience|[CITY]|indoors kept apart|L523,L759|
|Finding your way|[CITY]|lists, tracking, compass|L36,L239,L793,L1063|
|Help and discovery|[CITY]|every command in a menu|L734,L836|
|Announcement switches|[CITY]|mute any broadcast|L9,L35,L790|
|Comfort and easy play|[CITY]|speech, one hand, braille|L62,L149-150,L773|
|Street life|[CITY]|bins, vending, alcohol|L287,L467,L553|
|Field farming|[NATURE]|crops, machines|L152,L625-632|
|Barn animals|[NATURE]|feed, loyalty|L660,L897|
|Horses|[NATURE]|ridden like a car|L1047,L1071|
|Fishing, mining, hunting|[NATURE]|gathering, boosters|L49,L159,L1099,L1123|
|Survival gear, death card, PK|[NATURE]|camp gear, fight rules|L165,L1091,L1107|
|Atlas, trails, great beasts|[NATURE]|landmarks by ear|L111,L1035|
|Private island|[NATURE]|one copy per owner|L508,L649|
|Menus, keys, text boxes|[TECH]|nothing chosen at first|L223,L349,L440|
|Touch control|[TECH]|walk and tap together|L319,L326,L330|
|Message buffers, speech|[TECH]|history by type|L61,L248,L622|
|Sound engine rules|[TECH]|sound sits at its cause|L36,L38,L413|
|Voice chat, spoken messages|[TECH]|near voices, typed speech|L252,L479,L482|
|Disconnect, restart, saving|[TECH]|what waits, how long|L537,L609-610|
|Server load, network|[TECH]|bundles, pages|L213,L916,L969|
|Translation|[TECH]|fixed sentence IDs|L993,L1019|
|Accounts, abuse, support|[TECH]|rename, bans, help calls|L55,L791,L1027|
|Browser version, map tools|[TECH]|same game, no download|L447,L563,L597|

# [CITY] systems

## Today hub
- /day opens it; short summary read at login[L65]. 3 tasks follow your favourite activities and today's mood: calm, adventure, social, earning[L65,L66]; all other dailies share one line[L44].
- 28-day calendar: small gift daily, big on day 7/14/21/28 if that whole week is stamped; a ticket repairs 1 missed day a week[L67]. 15 tasks a week = chest: VT, wearable or rare seed[L68]. Daily chain of 3 small steps, weekly VT challenge[L69].
- Radio question, sound of the day, puzzle, weekly ranking[L70]; step counter, weekly home task, monthly goal for all[L73]; one small world rule a day[L72]; recipe of the day, rotating weekend double reward[L75]; dish of the day, couples cook half each[L279].
- World moment: a flock, lost goat or old bell sounds somewhere; walk to it, S+E[L74].
- Older layer: 3 routine tasks a day, 5 days played a week = box, 1 missed day a week keeps the streak, titles at 3/14/21/60/200 days[L768]; ground gifts need movement that day[L769].
- Rules: work on your own land must count[L18]; never ask for a protected or closed-season animal[L808]; one mission never counted: test every counter[L528].

## Newcomer path
- Start in a small safe village: courier desk, shop, pond, kitchen, cottages[L727]. /newcomer: choose a play style, a guide leads 10 steps, Citizen title[L726]. Welcome box, 7 daily boxes, cheap /starter shop[L728].
- Week 1: a guide tells a short story daily and names one thing to try; day 7 = ceremony, title, clothes[L77]. From day 7 five goals (home, animal, vehicle, 3 friends, 10 crops), 300 points each, once; all five = title + 2 VT[L43].
- Soft start in week 1: hunger and thirst at half speed[L81]; /square to the town square as often as needed, help after repeated wall hits at one spot[L729]; bag kept if you faint, first 5 courier jobs short and guided[L733]; starter cottage for a month[L80].
- Learning: /keys (10 keys), /soundquiz, /soundlibrary[L731]; 5 keyboard lessons[L188]; audio guide, newcomer night on Wednesday[L79]; new-place tip only 5 times, max every 10 min[L31].
- People: /meet finds a speaker of your language[L732]; language chat joined automatically[L764]; mentor and newcomer both earn marks for a mentor shop[L78].
- Rule: the guide waited forever for a box never delivered[L694]; detect and repair[L674].

## Return, break, loyalty
- Away 3+ days: bills stop, pets are fed, crops wait, no car fines or towing[L766]. /break, /recall: break mode, letters to friends who stopped[L765]. /freezeme parks the account[L88].
- Back after 7+ days: gifts for 7 days, spoken summary, 3 days of lighter tasks at double pay[L83]. After 14 days (older): title, half-price trains and flights for a week[L767]. A friend you called back returns = gift for both[L84].
- Yearly trophy, medallion for 20 days in a month[L85]; e-mails only if chosen[L87].

## AFK mode
- /afk or menu, free once an hour: no hunger, thirst, animals or storms; no walking or using things; private messages work[L244,L215]. Automatic after 10 idle min costs a few points an hour[L244]; /autoafk on, off[L22].
- Survives disconnect and restart[L22]; no quitting while AFK[L7]; not with PK on[L21]. Players menu shows who is AFK[L150]. A chasing animal gives up[L48]. At work you are asked if you are still there, max every 20 min[L724].
- Rule: close every source of harm; heat, illness and storms were missed at first[L215].

## Careers, courier, help board
- Translator, curator, tour guide, photographer, referee, voice actor, podcast producer, ferry captain, mountain guide, zoo keeper, librarian, estate agent, train driver, tow driver, detective, doctor, radio host, teacher, architect, cook, waiter; ranks, promotion ceremony, work clothes[L170].
- By ear: detective weighs sound clues; emergency call = follow a heartbeat; radio show takes callers; teacher needs certificates; restaurant passes orders along a chain[L171]. After serving, the customer list reopens at once[L876].
- Courier: destination read first like an address: post, place, region[L1002]; each parcel type has its own sound, the receiver reacts[L751]; plane-only places pay more[L1021].
- Help board: call a player doctor, roadside help, translator, photographer, referee, teacher, architect, guide or helicopter; the helper earns[L172]. Freelancers set their own price: recording, styling, tailoring, gardening, repairs, legal work[L748].
- /workdesk: pay and requirements per trade, seniority titles, orders by time of day, crews, cab badges; weekly /jobreport[L750]. Worker of the week, employee of the month[L173].
- Fair: cashier game has a daily cap and says so[L792]; job items cannot be given, traded or sold[L940]. Rule: applications typed on several lines got lost[L877].

## Own business
- /biz: restaurant, cafe, bakery, spa, dance school, small zoo, car or boat rental, petrol station, haulage, general store; staff, shifts, shop window; townsfolk and players buy[L168]. Hire players for a wage, sell stakes, second branch, chain of 3 stores[L169]. Sums n/s.
- Small version: the cap is 2 shifts a day, not income; trade differs per shift, the whole till is yours, restocking loses nothing[L1001]. Own venues: guest parties, film nights, ticketed concerts[L181].

## Airline pilot and cabin
- Licence 10,000 credits once; /pilot, go on duty at the airport; when it is your turn and a flight with players leaves, you sit in the cockpit. First officer speaks each step: checklist, taxi, take-off, climb, cruise, approach, flare, braking. Hold Up (phone: swipe up and hold) = power; let go = slow, sink, may stall; Shift+PageUp/Down = nose. 20,000 points per passenger landed, crash costs 100,000; passengers hear take-off and landing, are never hurt. The plane waits if you drop out[L998].
- Cabin: boarding open during final calls[L301]; safety tape silent if a player attendant demonstrates[L981]; meals eaten only if hungry, rest to the bag[L677]; seat numbers spoken in the aisle[L107]; partners sit together on every leg[L662].
- First class: upgrade a ticket (price n/s): suite, meal, land rested and full[L841].

## Public transport, taxi, helicopter
- Ferry every few minutes: cafe, fishing rail, cabins, music, captain[L102]. The crossing is its own place: no shore sounds, player list = people aboard, location key says boat[L871]. Refund if it cannot finish[L1031].
- Weekly train card, /routeplan, luggage insurance[L104]; sleeper train = arrive rested[L107].
- Taxi: cabs drive round walls, stop at red; player drivers take town fares[L1021]; ratings, tips, ride sharing[L175].
- Aboard: seated until it stops, always freed at the end[L1031]; no building[L1053], fights or weapons[L1107].
- Own helicopter: real flight time in the cabin, rotors throughout; others see you as inside it until it lands on your pad; a help-board passenger sits along[L5]. No indoor pads; a flight that cannot land is given back[L908].
- Travel to spouse 2000 points; refused before paying if you watch someone[L1077] or the spouse flies[L696]; no landing spot, no charge[L196].
- Rules: a trip timer ran out and dropped riders in the sea[L805]; stop ride sounds at login[L806].

## Cars and motorcycles
- Get one: points shop, best ones in the credit shop[L10]; hire 1 or 7 days[L804], extendable by a week[L659]. Hire and key are bound: no drop, gift, trade; kept on death[L8].
- Engine: revs rise and fall, other sound with gas lifted, limiter at the red line, turbo, own gear, tyre, drift, crash, nitro sounds; wind and road grow with speed[L11]. Choose recorded or classic[L3]; engine demo in the menu[L12]; horn and engine packs[L176].
- Others hear pitch change and whoosh as you pass[L36]. Windows down: starter sounds from outside[L893]; up: world muffled, rain on the roof[L1029].
- Keys: R status[L1029]; G inspects belts, gear lever, dials, glove box, boot; outside view needs a camera item[L1051]; Shift+Up/Down turns round, Ctrl+Left/Right steers, Shift+T shifts up[L426]. Drag race: shift at the top of the revs = a little extra speed[L13].
- Slopes: Shift+PageUp up, Shift+PageDown down; a big drop without it = crash: all aboard lose much health, car damaged, driver may break a bone; warning first[L1111], later made earlier[L1023]. Gaps up to 5 squares are jumped at speed[L1008]. You hear the road rise or fall[L178].
- Upkeep: notice when fuel is under half[L756]; full service saves fuel for a day, toll express lane, /carcosts[L702]; brakes, suspension, gearbox parts fitted at home too[L556]. 8 special paints[L840]; plates of 4-8 characters free, 1-3 unique and licensed[L839].
- /carchat[L178]; carpool and safe-driving rewards[L24]; no picking up or dropping from the seat[L1051]; lessons and exams for motorcycle, car, truck, bus[L177]; no speed limit any more[L699].
- Rules: engine sound outlived a packed car[L971]; a menu that moves the car must stop the engine[L16]; hire time must run on inside arenas[L804].

## Traffic rules and fines
- North-south green = east-west red; warning ahead, countdown, green direction spoken[L1117]; only the light for your own direction counts[L1051]; in a car it ticks well ahead[L886]; ticking can be muted on foot[L1079] and in the car[L1051].
- Every red light run is fined, only the first ever is a warning[L701]. No plate: warning in week 1[L756]. Driver without belt: warned, then fined[L1113], max once in 30 min[L1075].
- Parking meter[L609], numbered bays, barrier[L803], guidance to the nearest free bay, plate lookup[L755].
- /carnotify mutes moving off, gears, people in and out, light colours, dashboard[L1115]; or always, only while I drive, never[L1051].
- Rule: dearer fines and service, weekly plate renewal and licence suspension were withdrawn the same day and refunded[L692].

## Home car park, car alarm
- 2000 credits, tradable until used. Used inside the villa it stands by the front door for good. Car menu sends the car there from anywhere, spouse too; indoors pick a car and leave behind the wheel[L1010]. Manors too; whoever brings the car locks it[L903]. Only owner and family see the cars[L637]; never fined or hit[L998].
- Alarm: fit at your own car; an intruder is thrown back and frozen for seconds[L869]; hurts, never kills; touching on throws far[L720].

## Homes, moving, extensions
- Kinds: shelter, bungalow, villa, manor (max 3[L245]), private field (max 2[L513]), tree house, lake house, mountain cabin, caravan parked anywhere, city flat if you have no home[L130].
- Move: stand at the new spot, home menu, choose the home[L818]; 500 credits[L955]; contents come along[L276]. Refused in mines, caves, arenas[L1021], in vehicles[L1053], while rented out[L263]; a spot that blocks a door is told before you build[L883].
- Extend a field: home menu or /expandfield, asked first, builders need 12 h, double size and plants, once[L458]; another player may pay as a gift[L288]. Price n/s.
- Annex up to 15 rooms (bedroom, studio, cinema, library, gym, pool, workshop, guest, pet...), themes, seasonal decor, sets with bonuses[L129]; decor raises comfort[L785].
- Showing: tours with stars, party invitations, home of the week, market board, property index, door camera[L131]. Premium estates: set their front door on your own land; S+E takes you and guests in[L57].
- No land claim around another player's barn, hive or stall[L54]. One list shows all your placed things[L262].
- Rules: leaving an interior returns you to where you came from[L15,L648]; an extension must be known to walking, planting and login at once[L243,L250]; use the real house type in every text[L944].

## Door locks, keys, visitors
- Locks: villa[L932], manor[L870], bungalow[L645], single room (/roomlock)[L868], field gate (/fieldgate)[L460]. Used inside; while locked only owner and spouse walk in, others knock and you admit or refuse (/villadoor, home menu)[L932].
- S+E on a locked door: told so, lock sound; a knock reaches the owner max once a minute[L555].
- Friend key: home menu or /homekey, 2000 points, delivered even offline, named after you, only that friend, only your home, works when locked, revocable[L866], at every entrance[L826]. A replaced lock comes back to you[L786].

## Rental Market
- Owner picks the home (no wood or stone shelters); price range per type (sums n/s); told even when away; may end early and repay unused time[L635]; cannot move it meanwhile[L263].
- Tenant: sees where it stands before renting[L263]; /myrental gives map, door, time left and guides you[L643]; if locked, a personal key until the end[L644]; may enter, stay, plant, place things[L1015].
- Rule: rights came one fix at a time: door[L1015], key[L644], alarm[L615], sowing[L197]; give tenants one full set.

## Furniture and home objects
- Chair: home or field[L514]; carries your name, anyone may sit[L933] with the sit key; walking over it says whose; home owner or spouse picks it up with S+E[L927]. Table: sitting is in its S+E menu[L710]; knocks like wood or glass[L668].
- Clock ticks softly, tells game time on S+E; fireplace crackles[L781]; swing: swing or invite[L646]; pantry for owner and spouse only[L512]. Stove, grill: M shows lit or cold[L52]; placing or removing is known to all on the map at once[L34].
- Stepping on an object says S+E has options[L710,L290], also the bathroom square[L784]. Guest bathroom: open to anyone inside, visitors are told where[L783]. Shower leaves you wet, a towel dries[L782].
- Rules: fire burned on after the stove was packed[L51]; a chair dropped with the drop key seemed lost, so dropping must place it[L921]; one object per square or list all in the S+E choice[L53]; public desks and gates win over objects[L1031].

## Manor house, household staff
- Build it where you stand from /wonders[L997]; spouse uses the same staff menus[L193,L898].
- Butler: free meal every 8 h, extra tray 100 points, max 3 a day; hunger and thirst gone, energy up, you hear eating; a feast feeds host and each guest once[L859]. Serve a guest: 100 points, each guest once an hour[L860].
- Windows: found with K; S+E opens: wind, birds, night, rain[L858], soft and only near it[L831]; closed = silent[L666].
- Any home, weekly contract (price n/s): gardener waters all crops every few hours, chef sends a full meal wherever you are[L849].
- Rules: the whole room answers S+E, not 1-2 squares[L899,L900]; each room announces its door from inside[L872].

## Music boxes, home hub, radio
- Hub: pick the track, control all boxes in your homes; stops when switched off, when you leave home, at logout[L709]. No song limit for owner and spouse[L647].
- After a stream drop the song resumes in seconds[L297]; after a skip all hear the same point[L983]; fades while you sleep[L925].
- Radio tower product plays your playlist day and night[L179]; dancing at a DJ booth gives energy and says so[L959].

## Cooking and kitchen machines
- One item in each hand, combine. Several results: choose once, kept for every batch until you put both down[L1015]; told when holding more would make something else[L1023].
- Examples: tea = pot of boiling water + 5 of one dried herb[L510]; 10 blueberries in the juicer, then juicer + empty cup[L465]; cough drink = 2 lemons + honey jar[L633]; cake batter = dough + butter + sugar, baked in a skillet at a fire[L934], the fruit in the bag decides the cake[L863]; kettle boils in seconds without fire[L26].
- Recipe cooker starts with vegetable soup; cooks in other places teach more[L634].
- Dryer, mill, oil press, popcorn, sugar press: 100 pieces 45 min, 10 about 5[L258]; dried goods land in your bag even when away[L631]; heard nearby while running[L290]. Cellar 24 shelves, one kind at a time[L632].
- /cookguide: pick an ingredient, hear every dish it makes[L255]. Food stall buys dishes, daily limit[L654].

## Needs, feeding a spouse
- Tone when hunger or thirst is critical[L165]; /nap, easy-needs option[L754]; sit holding a wool blanket, Space = warm sleep[L554]; food spoilage is optional, then the fridge matters[L167].
- Side by side, /lv, then eat or drink normally for 20 s: the spouse gets it, until hunger is 0; again after 3 h[L926,L930]; the spouse hears what arrived[L920].

## Illness and doctor
- Cold, flu, hay fever, food poisoning[L165], chill, fever, toothache, upset stomach, bad back, infected wound[L651]. A cough is heard by you and people near[L633], in your character's voice[L1005]. Scanner names illness, time left, cure[L559].
- Cures: lemon honey drink[L633], herbal teas and salves[L651]; some infusions also protect[L281]. /calldoctor, village nurse when no doctor is online[L751]; dentist[L166], health insurance[L174]. Prices n/s.

## Shops and purchase flow
- Points shop, credit shop: Search on top, pages[L1095]; order by cheapest, dearest, name, classic, remembered[L1006]; 20 newest, next, previous 20[L56]; names in your language[L25].
- Every purchase asks first: price and what remains[L835]; then back to the same item[L230]. Hear each premium product, try sounds 5 min free, bundles, gift[L180]. Mystery boxes show odds[L742]. Saturday discount, average prices, price alerts[L746]. Loyalty stamp from 300 points per purchase[L882].
- Rules: a confirm box left open let a second Enter buy twice[L723]; a stall took the points, then deleted what exceeded 200 per item (free account): check space first[L977]; prices rising during the day were scrapped and refunded[L692,L693].

## Selling, markets, money tools
- Pawn shop: full price per piece, daily limit (newest[L655]; before, it fell with each sale[L719]). Exchange, blacksmith, traders: daily limit, you hear when they reopen[L299]. Futures for wood and iron: 1 a day, outside that limit[L657].
- Exchange prices heard rising and falling, funds, scarce goods of the week, weekend stalls, evening auction (/auctionnight), trader ratings[L174].
- Player sales: only very large ones carry a small seller fee, told before confirming, /marketfee[L704]; safe deal desk, supply contracts[L1039].
- /money: ledger, monthly bank statement, gift wrap[L746]; direct debit for own and spouse's bills[L935]; budget book, will[L166]. Rule: every fee and prize belongs in the ledger[L955].

## Gifts, offers, bound items
- /offers repeats the newest, /accept, /decline; /quietoffers stops windows opening[L931]. /itemprivacy: everyone, trusted, spouse, nobody[L716]. One small gift to a friend a day[L71]. Your spouse hears the item's own sound when you send it[L1004].
- Bound: hired car and key[L8], job items[L940], harvester[L827], premium compass[L793]; a drunk player must not drop them[L664].

## Luxury and prestige
- /luxury; nothing here is needed to play[L837]. Weekly numbered collectible, 50 made, 1 per player, never again, tradable[L838]. Top 10 givers get a statue, passers-by hear their words[L842]. City building: 250,000+ points = name on the monument, title[L843]. Own title 30 days, staff may remove it[L847]. Fireworks with your message[L846]. Five-course dinner, alone or with a guest: full, rested, warm[L848]. Newspaper ad to all, 1 an hour each, can be muted[L851]. Yacht 45 min, 8 guests[L852]. 4 penthouses by the week, guest list[L853]. Other prices n/s.

## Town government, joint work
- Mayor may give own points to the treasury, publicly recorded[L658]; open village budget, road building together[L174]; planning votes, citizen badges[L166]; weekly town goal, hall meetings[L763]; town standing opens better work and gifts[L1033].
- Daily drive: defence, forest fire, flood rescue, feast dishes, footbridge, monument[L114].

## Friends and social actions
- /social: friends with last seen and place, profile card (status, language, interests), hugs, handshakes, missed mentions[L762]. /karma: thank 1 player a day, weekly trophy[L71]. Chat tables, club houses, shared safes[L763].
- Friends hear your login by default[L1021]; own chat tone per friend[L491]; N = players on your map[L642].
- Rule: a mute must cover groups[L1083] and typed speech[L570].

## Letters and postcards
- Letters are a list: Up/Down, Enter reads one, then answer[L468]; postmarks[L128]; monthly letter from the town[L86]; /voicecard: the friend hears your place, then your words[L105]. Remove outdated system letters[L304].

## Invite a friend
- /invite gives a code; the friend types it with /invitecode within 7 days of joining; after 5 h played in the first 14 days you get 2000 points + premium gift, the friend 1000 + gift; max 10 a month; titles at 3, 10, 25; different people and devices only[L1067]. Newer: friend plays on 3 days = look and badge[L764]; a link starts the friend beside you after the tutorial, rewards at 1, 3, 5, 10 friends[L187].

## Marriage and family
- /couple, top level: 3 daily tasks with streak, ranks, date night, album, gifts with notes[L1125]; monthly chain, duets, in-laws' visit, honeymoon, proposal with audience[L127]. Each date has a sound both hear: tune, footsteps, birds, waves, restaurant[L1000,L946].
- Family: name, crest sound, chest, book, level by weekly work[L126].
- Spouse shares doors[L932], parking[L1010], music boxes[L647], manor staff[L898], budgie[L1049], bills[L935]. Rule: added one by one, it kept breaking[L193,L548,L945]; use one household check everywhere.

## Neighbourhoods
- Join 1 of 12; visit a neighbour's home daily; weekly goal together; grow well, clock tower, fountain or garden on the square; /hood chat[L124]; weekly vote[L763]. Square: gardens, campfire, kitchen for 2-4 cooks, audiobook club, notice board with lost and found and calendar, talk rooms[L125].

## Pets and companions
- Cat: sit down at home, it comes to your lap; /petcat says what is missing: cat, home or sitting[L47].
- Budgie (/budgie): buy at home, train 1-2 days in the cage, let out, snap fingers (Alt+T, empty hands): lands on your shoulder; only you and spouse[L1049]; random side, chirps from there[L789]; wings heard along its way. Daily seed 200, water 100 points; neglected = quiet, after 2 days refuses to come[L999]. Words 50 points each, 5 places, +5 for 100, max 30, can forget[L861]; phrase max 20 characters[L715].
- Parrot: food 300 points, quiet mode, other shoulder[L254]; 10 own words said at your ear[L246].
- Companion (bear, wolf, coyote, dog): up to 4, 1 walks along[L466]; feed twice a day[L251]; send home or quiet for an hour[L828]; heard about every minute[L909]. Others can mute it for themselves[L291].
- Training, agility, errands, Sunday adoption, vet calls[L163]. A key = where are my pets[L714]. Rule: pets circled endlessly; let them stand by you[L951].

## Police, jail, jail visits
- One officer per town, 3 patrol cars[L958]; patrols[L751]; cops-and-robbers game[L175].
- Jail time earns no playtime rewards, prizes wait[L1103]; your pet goes home[L471].
- /visitjail in visiting hours: the prisoner is asked, visiting room, booth phone 3 min by voice and text, nothing changes hands, costs some points; 1 visit a day per prisoner and per visitor[L277].

## Sports, races, leagues
- Futsal: weekly league[L744], monthly table, cup ceremony, kit colours, chants[L143]. Leagues bronze to diamond, club league, town against town[L116]. Automatic brackets, live commentary[L117]. Track, marathon, swimming, boats, sound orienteering, ghost races, records with referee[L118].
- Wheels park: drift, parking, ice rink, skate park, jet ski[L175]. Racing league: best time of the week, Sunday evening top 3 share the pot[L845]. Bought parts give only a small edge[L176].

## Games, bingo, casino, lottery
- /tbl opens all[L135]; room with 6 tables, prize booth, bingo stage, dance floor[L136]. Backgammon, reflex duel, song guess, riddles, taboo, murder mystery; table for home[L137]; quiz, word chain, 25-floor puzzle tower[L747]. By ear: memory chain, sound maze, direction, rhythm[L138].
- Tickets from every game, weekly league, beat a friend's score[L139]. Bingo free[L140]. Raffle nightly[L743], exactly 1 ticket each[L987]. Sound vault: 1 free run a week[L183].
- Betting: casino tournaments with own chips, play reminders[L141]; self-set limit[L744]. Grand lottery: 10,000 points a ticket, max 50 a week, Sunday 21:00, winner 70%[L844].
- Rule: answer boxes of 5 party games were dead from late September to 10 October[L980].

## Instruments, studio, piano
- Guitar, violin, drums, flute and more echo in caves, churches, halls[L145]; hold in one hand, other empty, combine opens the notes[L46]. Songs up to 3 tracks, studio radio, DJ sets, bands, lessons, choir, karaoke league, street artists[L146].
- Piano: S+E while seated = stand up, take along, record, lessons, keys; Escape keeps playing[L1055].

## Clothes, photos, writing
- Knit: main and side colour first[L516]; real scarf, hat, mittens, socks, cardigan, blanket; warms a little; a gift goes to the friend's bag and keepsake shelf[L554]; colours in the item name[L470]. Own text on a T-shirt[L278].
- Photo tells where each person stands, clothes, style; describe yourself with /mylooks[L722].
- Weekly newspaper writes itself: winners, weddings, new places[L745]. Own quest, guided tour, radio play: staff choose, authors rewarded when liked[L108]. Poetry night, podcasts, audiobooks[L148]. Contests: cooking, spoken fashion show, garden[L119].

## Titles, collections, season pass
- One progress menu[L132]; 70 achievements, 12 hidden[L1043]; arrival sound, horn, doorbell, outfits, showcase[L771]. Pass: 6 weeks, premium doubles rewards[L770], next rewards audible[L185]. Season: shop, set, ranking, festival in week 4, vote[L112].

## Event calendar and festivals
- Mon fishing, Tue quiz, Wed run, Thu tales, Fri party, Sat talent, Sun radio and market; announced 10 min before, subscribe[L739]. Daily evening hour in 3 sessions (Asia, Europe, America), reminders 30 and 10 min before, winners read out[L110]. Monthly fair[L120]; music festival first Sunday[L741]; holidays of many cultures[L115].
- Server event: Tue credit purchases doubled; Sat gift per 45 min played; Sun same, premium gift per 4 h; other days 1 of 7 without repeats; timer survives a restart, not leaving[L1093]. Top 3 by playtime (4+ h): 100/75/50 credits, max 200 a month[L1101].
- 4 map pieces start a hunt for all[L740]; lost cat: follow the meow, bring it home[L741].
- Halloween 21 Oct-2 Nov[L582]: candy for playing and visiting; shop open 1 week longer[L584]. Knock on a near player on your level, some seconds between knocks[L573]; both get candy[L585]; lantern doubles 15 to 30[L561]; say when the daily cap is reached[L530].
- Rule: a festival start played a long crowd sound to everybody; now a short bell[L296].

## Tourism
- Guide at arrival: greeting, local dish, guided walk, small jobs for VT, souvenir for home[L100]. Weekly tour: 5 stops with tasks = stamp, VT, keepsake[L98]. Place of the week 1.5x VT[L99]. Passport levels, sound passport, cookbook[L106]. 25 regions[L101].

## Audio stories, detective cases
- Voiced chapters, 1 new a week[L89]: follow sounds, repeat chimes, beat the clock, sneak past audible guards, choose, up to 3 friends[L90]; 3 difficulties, choose the reward, replay[L91]; most chosen ending changes the world[L92]; /scene tells place and direction, optional beacon[L94]. Weekly detective case, first 10 get a title[L96]. Townsfolk with routines and gossip[L749].
- Rule: a search spot must win over other menus on its square[L195].

## Weather and ambience
- Rain wets garden and pool, not the house[L523]; others hear your wet steps too[L880]. Storm warnings, rain types, wind direction, crowds, tower chimes: each has a switch[L759]; radio forecast[L166].
- Rules: outdoor birds and crickets leaked indoors[L695,L810]; water and fire must fade over some steps, not cut[L249].

## Finding your way
- K: outside only a building's door; inside its rooms, counter, exit; search finds all[L239]; same distance as tracking[L1059]. Tracking ends on the target, beside it (says the side) or inside the place[L1063]; tells other level[L613], unreachable, too far[L380]; auto-walk[L989].
- /compass favourites[L717]; bound compass speaks direction at every turn, Alt+B place on map[L793]; Alt+R posture[L794]. /here what can I do here[L734]; /whatisthis nearest things[L82]; /hear what am I hearing[L758].
- Wall bump from the wall's side[L38]; a drop of 3+ levels beside you = gust of air from that side[L36].
- Rule: tracking demanded the exact square and height and never ended at furniture[L1063].

## Help and discovery
- /commands: every command in a searchable grouped menu[L836]; a wrong command suggests the right one[L732]. /ideas, /askdesk[L82]; /howto, /jobs, /getthere, /bagfind[L734]; /whatis item[L730]; feature of the week with bonus[L735]; mission messages say where to claim[L1085]. Login: today's events, 3 newest changes, where you stopped, reset times[L736]. /known, /suggest with votes, /rules10, /appeal[L737].

## Announcement switches
- Own switch for business news, titled arrivals[L9], driving rewards[L24], own daily goals (points still come)[L35], party news from all, trusted, none[L790], adverts[L851], others' animals[L291], car lines[L1115].
- Rule: a setting must hold on every path[L974,L978] and from the first second after a restart[L807].

## Comfort and easy play
- /comfort: short messages, clock-face directions, simple mode, sound levels, mono, cue packs, braille split, key conflict check, first-start questions, touch practice[L773].
- Take me there, calm, quiet and slow modes, alarms, own shortcuts, left-right test[L149]; auto-walk, one-hand mode, vibration patterns, switch screen reader / game voice[L150]; separate speech speed for menus, chat, notices; volume profiles for night, crowds, travel[L62].

## Street life
- Bin: S+E throws something away or explains searching with a shovel[L467]. Vending: choose number of coins[L1021]; goods come when it finishes if you still stand there[L553]. Drunk speech goes to the radio, not the language channels[L287]; beer snacks may cause a loud fart heard nearby[L469]. Guest house: the room door says where reception is[L885].

# [NATURE] systems
- Field farming: harvest stars 1-5, 4-5 sell for more[L152]; storms only delay crops[L155]; harvester every 5 min[L865], sprayer 24 h (was 12)[L625], self-watering every 3/6/12 h[L628]; outside own field 12 plants, 8 flowers[L825]. Rule: one line per ripe crop and place, not per plant[L200].
- Barn animals: feed 200 points[L253], next meal after 1 h, loyalty +10 up to 100[L897]; 6 animals unlock room for 10, max 3 wild[L660]; a neglected animal runs off, can be tracked[L761].
- Horses: hold Up for walk, trot, canter, gallop; others hear the hooves[L1071]; treat every 30 min or grumpy, warned first; spouse as rider 12,000 points once[L1047].
- Fishing, mining, hunting: fish by time and weather[L159]; warning before air runs out[L1023]; moving a claim must not refill the vein[L49]; wear belongs to the tool, not the owner[L531]; gathering doubler 30 min 100 credits, 60 min 150[L1099], stacks to 6 h[L1073]; snare holds 20-30 min[L1123], only owner or spouse may take the animal[L522].
- Survival gear, death card, PK: tent, warm clothes, lantern[L165]; premium death card 100 credits, used only at the moment of death[L1091]; no fights on any transport[L1107]; arena ladder, duels, commentary, training without PK[L121].
- Atlas, trails, great beasts: 136 landmarks on 37 maps found by ear[L1035]; seasonal beast with hunter, healer, tracker, crafter[L111].
- Private island: a copy per owner, no queue[L508]; spouse equal, guest list[L649].

# [TECH] ideas and instructive bugs
- Menus, keys, text boxes: title spoken, nothing chosen; first Down goes to line 1, Enter does nothing before[L440]. Letters find lines by the name heard in your language[L238]. Escape: sub-list, main list, closed[L32]; you return to the line you left[L429]. Typed text survives any menu that opens over it[L223,L225]. Shift+F1 explains a line[L451]; searchable key list[L273]. Bugs: keys pressed in a popup reached the bag below and dropped items[L349]; a held key must act once[L350].
- Touch control: hold a swipe to walk while another finger jumps or uses[L326]; multi-finger swipe counts when one finger went far enough, a short one must not start voice chat[L330]; bind swipes to actions[L493]; every key-only function also in a menu[L319]; Next field and Paste buttons, phones have no Tab[L217,L274]; locking the screen is not Back[L390].
- Message buffers, speech: own buffers for events and farming[L248]; a muted buffer mutes its sound[L267]; Ctrl+F searches[L61]; braille lines 40-400 characters[L456]; built-in voice even with a screen reader, so phone notices do not cut it[L622].
- Sound engine rules: sound sits at its cause: bump[L38], bite[L14], cave-in[L604]; neigh follows the horse[L952]. Behind a wall muffled, right beside you fully from that side[L36]. Alerts: no echo, not dimmed by sleep, newest replaces older[L413]. Tracker and beacons pause while a list is open[L410]. Every item needs take, hold, drop sounds; many were silent[L596,L293]. Nearby players must hear splashes[L680], signs being read[L369], sitting down[L1015].
- Voice chat, spoken messages: skip lost pieces, never stall the game[L252]; hear everyone, only near or a private list[L479]; talkers within 30 squares listed[L352]; mute one voice, a staff chat ban covers voice[L1127]; off while asleep[L442]. Y: typed text is spoken to people around in 5 languages[L482]; must not wake sleepers on other maps[L571].
- Disconnect, restart, saving: restart about 15 s[L537]; game waits quietly and reconnects[L1059], 4 tries, then a maintenance note[L428]; confirmed exit never reconnects[L857]; old connection silent 20 s = replaced[L914]; protected until loaded, max 90 s[L979]. Kept: driving 30 min, else car goes to the owner's bag[L609]; riding 10 min[L558]; pilot[L998]; island owner, guests 3 min[L610]; AFK[L22]; walking time[L698].
- Server load, network: messages in bundles, smooth with 900 test players[L916]; long lists froze everyone up to 2 s, so use pages[L969,L1095]; smaller packets for 5G[L213]; performance modes[L819].
- Translation: fixed ID per sentence keeps translations after rewording[L1019]; human line beats automatic; chat, names, numbers untouched[L993]. Two ingredients with one name broke a recipe[L888].
- Accounts, abuse, support: rename keeps everything, old name held 14 days[L1027]; a deleted account's property never goes to a same-named newcomer[L55]; no ban by shared internet address alone[L1053]; refunds take back only that purchase's rewards[L577]. Staff bell sends your place and who is near[L134]; helped calls need your confirmation, no answer = next call after 24 h[L791].
- Browser version, map tools: no download[L597]; saved login = one Play button[L563]; builders make maps there[L447].
