<!-- โน้ตศึกษาเกมต้นแบบรอบ 222 ส่วน B (รอบ 266 22 ธ.ค. 2569) เขียนด้วยคำของผู้ช่วยเอง ไม่ใช่ข้อความคัดลอก เลขในวงเล็บเหลี่ยม [L123] คือเลขบรรทัดของบันทึกการอัปเดตของเกมนั้น ฉบับสรุปภาษาไทยอยู่ที่ docs/reports/study-r266.md -->
# Part B: changelog lines 1141-2264 (11.09.2026 to 04.10.2026)

|System|Tag|Summary|Lines|
|---|---|---|---|
|Car parks, fines, towing|[CITY]|Marked bays, hourly fine|L1239,L1487-1491|
|Car hire and access|[CITY]|Real-time hire, plates|L1776,L2203|
|Driving model and sounds|[CITY]|Grip, slides, belts|L2013,L2080-2082|
|Motorcycles and gear|[CITY]|Falls, skill, protection|L2050-2052,L2223-2224|
|Traffic law|[CITY]|Red lights, plates, licence|L1674,L1732-1736|
|Garage and road life|[CITY]|Tuning, insurance, navigator|L1369,L1943|
|Player taxis|[CITY]|Players drive players|L1351,L2207-2209|
|City cabs|[CITY]|Computer driver|L1516-1517,L1527|
|Coach, shuttle, metro, rail|[CITY]|Seated rides, stops called|L1367,L2264|
|Airport, flights, crew|[CITY]|Shared timed flights|L1506-1509,L1635-1639|
|Courier|[CITY]|Parcels with deadlines|L1319,L1507|
|Job and career frame|[CITY]|31 new jobs, ranks|L1377,L1431-1432|
|Emergency, medical jobs|[CITY]|Fire, ambulance, vet, clinic|L1271,L1323|
|Town gigs, litter|[CITY]|Nine short part-time jobs|L1940,L2240|
|My little business|[CITY]|Kiosk with 4-hour shifts|L1241,L1854|
|Stalls, work board, auction|[CITY]|Player trade, paid notices|L1912,L2019|
|Commerce, companies|[CITY]|Exchange, futures, shares|L1329,L1373-1375|
|Pawn shop, blacksmith|[CITY]|Fixed-price buyers|L2046,L2097|
|Money rules|[CITY]|Price shock, bank|L1729-1735,L2028|
|Power, water, bills|[CITY]|Daily cost, cut-off|L1568,L2196-2199|
|Home life|[CITY]|Rights, alarm, upgrades|L1371,L2099|
|Body needs|[CITY]|Food, energy, dirt, toilets|L1391,L1583|
|Injury, illness, doctors|[CITY]|Bones, back, doctor queue|L1223,L2053|
|Weather, heat, wet ground|[CITY]|Drying time, shelter|L1510,L2094|
|Garden|[CITY]|Light, pests, sprinkler|L2044-2045,L2118|
|Kitchen and bar|[CITY]|Recipes, stars, cocktails|L1753,L1906|
|Pets|[CITY]|Adoption, care, orders|L1389,L2189|
|Chat and mail|[CITY]|Conversation keys, mail|L1379,L2084-2085|
|Friends, family, marriage|[CITY]|Trees, couple goal, divorce|L1379,L1762|
|Clubs, neighbours, goodwill|[CITY]|Shared goals, goodwill|L1445,L1903|
|Town hall, court, police|[CITY]|Votes, verdicts, citations|L1381,L1756|
|Stadium football|[CITY]|Match by ear, club league|L2129-2155|
|Arena with stakes|[CITY]|Pot with anti-gift rules|L2117|
|Board and word games|[CITY]|Chess, word board, anagrams|L1383,L1937|
|Arcade, stage, contests|[CITY]|Ear games, votes|L1383,L1387|
|Theme park|[CITY]|Eleven ridden rides|L1480|
|Radio and music|[CITY]|Live stations, piano|L1357,L1753|
|Press, library, hobbies|[CITY]|Daily paper, stories|L1750,L1974|
|Events and seasons|[CITY]|Festivals, disasters, clock|L1385,L2237|
|Daily tasks, streaks, passes|[CITY]|Reset, streaks, seasons|L1470,L1903|
|Luck, lottery, casino|[CITY]|Daily luck, draws, loss limit|L1744,L1980|
|Titles, collections, ladders|[CITY]|Rewards that are not money|L1524,L1848|
|City district, story jobs|[CITY]|Voiced jobs, step guidance|L2243-2263|
|Shops and item texts|[CITY]|Pages, descriptions, prices|L1551,L1860|
|Premium items|[CITY]|Bound items, cool-downs|L1863,L1915,L1946|
|Privacy, announcements|[CITY]|Each kind of news can be off|L1968,L2126-2128|
|Accessibility, orientation|[CITY]|Where am I, trackers, replay|L1393,L2193|
|New-player help|[CITY]|Self-advancing tutorial|L1301,L1313|
|Mining, crafts|[NATURE]|One vein per person|L1484,L2095|
|Fishing, hunting, danger|[NATURE]|Wild food, raids, predators|L1747,L1909|
|Far places, exploring|[NATURE]|Travel maps, secrets|L1530,L2001|
|Accounts and codes|[TECH]|Reset, rename, delete|L1143-1149,L1331|
|Menus and messages|[TECH]|Result first, one Escape|L1253,L2214|
|Sound rules|[TECH]|Item, ground, moving sounds|L1669,L2089|
|State, position, load|[TECH]|Restart, safe arrival, lag|L1219,L2249|
|Translation, staff tools|[TECH]|Variables, watching|L2186,L2219|

Smaller line number = newer. pts = points, everyday money; cr = credits of the separate credit shop (source not stated). SE = Shift+Enter, the one key for "use what I stand on". K = list of places on the map; the picked one gets a tracking sound[L1305,L1393]. P = spoken list of what is near, Shift+P = player tracker[L1831,L2249]. Commands are shortcuts, all is in menus[L1891,L1971]. Left out for size: one-off fixes, place and item lists.

# [CITY] details
## Car parks, fines, towing
- Rule: car or motorcycle outside a car park, engine off, nobody in it: 5000 pts an hour after 15 free min, also offline. Packing it into the bag (car menu) is free[L1489]. Exempt: own land, taxis on duty, police cars, server restarts[L1491].
- Every town and most outdoor places have a yard with 176 marked bays, gate near the middle. K near the centre finds it; K inside reads free and taken bays. Stop on a bay > engine off > get out = parked free. Getting out in the entrance lane is refused[L1490].
- Warnings: engine start, engine off outside a bay, getting out, meter start. Each fine is spoken and kept in car menu > Parking > My parking fines and the money book; offline ones are read at login[L1491]. It names the reason (in the yard but off a bay; bay rented by someone); a car set down from the bag says at once "free bay" or "will be fined"[L1239]. The quit question warns too[L1351].
- Cannot pay: balance never below zero; what is there is taken, car towed into the owner's bag, nothing lost[L1491]. A day's notice was given[L1489].
- Rented bay: 3000 pts a month, any car park, renter and spouse only; K reads the name; others can be fined and towed[L1351].
- Tow driver: take a job (illegal, broken down, abandoned) > follow beacon > hook up > share of the tow fee (not stated)[L1351]. Empty police cars are towed home after 10 min; people near hear it[L1311].
## Car hire and access
- Per day: model A (estate) 5000 pts, model B (saloon) 10000, model C (GT) 15000, model D 20000, the motorcycle 30000[L1516,L1714]; the last also 3000 cr a week[L2223]. Manual or automatic[L1516]; automatic +50% in the 21.09 list[L1731].
- Extend, newest: only in the money it was hired with; pts add 1 day, cr 3 days; a stale menu is refused, nothing taken[L1776]. Payment and new end are saved together or refunded with the reason; exact end is read and logged[L1814].
- Real time, also offline; warnings 1 h and 10 min before the end with model and time left[L2203].
- Hired cars can be sold at a second-hand dealership; mileage, damage, dirt set the price (formula not stated)[L1369].
- Plate: free[L1718]; one per car, in a register, free again when removed or the car is gone[L2210].
- Sharing: permitted housemates use the locked car[L1351]; any permitted driver frees a stuck one: stand near, SE, "pull it clear"[L2169]. Car in a wall or on a door: enter from the next square[L2074,L2250]; on a stall: SE offers both[L2231].
- Name your car, who is aboard, exact directions to it[L2013]; the key says "still in your bag", not "no car"[L1777].
## Driving model and sounds
- Slide = speed and sharpness of turn against grip: best on tarmac, stone, concrete, wood; less on dirt, grass, sand, gravel, mud; snow and ice slide on almost any quick turn; rain and wet ground lower all[L2081]. Light: short chirp, little speed lost. Proper: longer skid, about a fifth lost. Hard: long screech, about a third lost (half after a right angle), at times a spoken "too fast". Two quick turns = one sharp one; one slide = one sound, never longer than the slide; inside from the cabin, outside from the car[L2082].
- Sounds: hard braking screeches on tarmac, scrabbles on loose ground; steering wheel inside; window motor; metal when vehicles meet[L2225]; skid ends when the car stops[L2201]; an idling car reaches listeners within a second (was up to 18)[L2108].
- While moving: no engine-off[L2107], no neutral in an automatic[L2200]; belt reminder and softer crashes, cruise control, parking brake, trip computer, wash at any pump[L2013]; unfasten before getting out[L1963]; belt survives a restart[L1880].
- Spoken: seconds until green[L2013]; car or motorcycle stopped ahead, again for a new one[L2071]; crash report: what, whose car, speed[L1293]; low fuel: soft beep at 20%, sharp at 5[L1369].
- Stops at doors of shops, restrooms, homes and says what is there[L2238]; no zoo[L1400] or stadium[L2145], also right after a restart[L2170]. In the seat: eating and drinking yes; fishing, digging, planting, filling bottles[L1962], fire[L1722] no.
- Lessons: walk-over travel points off for vehicles[L2110]; solid rock for cars closed caves and lake houses, so cars pass walls again and you step out on open ground[L1309].
## Motorcycles and gear
- Rider plus one passenger, a touch quicker than the model D car; no cabin: you hear everything, all near hear engine, horn, radio[L2223]. Rider hears the engine at the ear (a world sound trailed behind), others from the bike[L2217].
- Fall after a sharp turn or hard brake at speed, or hitting tree or vehicle: health loss, dazed a few seconds, sometimes a broken bone, bike damaged and stalled. Skill 0-100 grows by riding, spoken every 10, allows faster turns; a master can still fall[L2224]. Near top speed a head injury can kill[L2051].
- Gear (cr) for falls, crashes, animal attacks, not weapons: trousers = tailbone, leg, knee; jacket = ribs, arms, shoulders, elbows, half back-injury time; boots = ankle, foot, toe; gloves = hand, finger, grip; helmet = jaw, half the knock-out, mostly saves life; goggles = nose, lights noticed further off[L2050]. Newer: helmet halves crash damage, riding without doubles it[L1369]. Fast riding is cold, gear keeps wind out[L2052].
- Stunts, riding school with licence tests[L1943]. Lesson: messages must name the real vehicle (12 said "car"), no door sound on a bike[L2106,L2192].
## Traffic law
- Red light: 500-2000 pts every time, only if warned of that light in the last 3 s, never twice within 3 min[L1732].
- No plate: border checkpoint, 6000 pts[L1733]; newest: ~2 crossings in 5, then half an hour free after a fine[L1718].
- Licence: learner to master driver, clean driving moves up and pays (not stated)[L1706]. Red light, crash, tree = 1 penalty point, animal 0; suspension 6 h (was a day), then back to 0; speed limit and camera removed[L1674].
- Half of each fine goes to the treasury, half is destroyed to protect money value[L1735]; rules repeated at engine start[L1736]; breath tests[L1391].
- Lesson: a check at every border drained drivers in one evening; an automatic fine needs chance, cool-down and a free way to comply[L1718].
## Garage and road life
- Garage (car menu): engine tuning 3 levels, road/sport/off-road tyres, nitro, turn signals, horn melodies, glovebox for 30 things, weekly insurance with one full repair, roadside help, time trial to own finish line, drag race with a driver near, weekly car show rated by people[L1943]. Mechanic: brakes, suspension, gearbox, 3 levels each; road trips, drive-through, carpooling, dashcam, hazard lights, car meet[L1706].
- Newer: monthly insurance cheaper per claim-free month; navigator talks you to any town's car park; race your ghost pace; 4 exhaust notes all hear at engine start; bike loan at any car park for a refunded deposit; camper van to rest in; cargo hauling; every pump has snack machine and washroom[L1369]. Prices not stated.
## Player taxis
- Passenger: the call reaches every working driver on any map, own map listed first; call one by name or wave to all[L2207]. On accept you hear who, car, plate, distance, fare; also if they back out[L2208].
- Driver: accepts in the vehicle menu; beacon from the passenger's direction plus spoken bear right, turn left, slow down, arrived; other map is named; passenger is told[L2209].
- No-show 1500 pts[L1734]. Taxi stand: place in queue and expected wait, again at each move. Tip after the ride; well-tipped drivers wear a badge heard on entering; generous tippers' calls come first[L1351].
## City cabs
- /cab or More to do > City cabs; choose one of 5 hire models and gearbox[L1516]. You hear it approach, brake, door, greeting; SE to get in[L1527].
- Destination: list, typed text (typos fine, "nearest shop" works) or live orders: straight on, next left or right, turn around, faster, slower, stop[L1527]; or an area name. Crosses borders, takes the car ferry, tries another way if blocked; plane-only place: driver says so, offers the nearest point[L1517].
- Running meter (rate not stated), tips, cheaper shared cabs, limousines[L1527]; speed and engine of the model, gear changes heard, slows for corners; calm, normal or sporty[L1516]. Animals leave you alone; friends watching you hear the cab[L1517].
## Coach, shuttle, metro, rail
- Coach: SE at the stop > board, seat > doors close > ~2 min, places outside called one by one, horn, stop bell, brakes > seated until it halts > step down. SE = time left. People at the stop hear it arrive, open, leave. After quit or restart you are back in the seat. No teleporter, no bikes[L2264]; ride gone when you return = you get off where you boarded[L1167].
- Every 2 min each way; the stop tells next departure, delay, last call; wait in the seat or step off[L1351]. By own car about a minute of motorway[L2190].
- Airport shuttle: a minute and a half with driver, engine, road; express 300 pts[L1444].
- Underground: 5 stations, each stop announced, 12 pts a ride or 350 for a 30-day pass. Night sleeper: private berth, hear the coast, dinner brought, or sleep and wake rested there (price not stated)[L1367]. Train: board anywhere on the platform; announcements say where the doors are[L1508].
- Hitchhike free[L1369]; you land beside the town's car park[L1336]; not to or from plane-only places[L1153].
- No cars in plane, train, coach; pets wait at the station and run back to you[L1506].
## Airport, flights, crew
- Check-in: region > destination > class > window or aisle[L1635] > security > duty free, cafe > gate. Economy 2500, business 6000 pts (hot meal, lounge, priority)[L1686]. Weekly route 20% off[L1636]; group ticket for guide and up to 4 friends (discount not stated)[L1365].
- Departure every 5 min, all in one shared cabin[L1686]; flight 6-12 min[L1635]; 48 cabins (16 meant refusals); full = wait at the gate, board automatically, wait added to parcel deadlines; direct links to 3-5 other places[L1506]. Reminders at 60, 30, 10 s; boarding until take-off starts[L1416].
- On board: seat neighbour, sit with friends[L1533]; radio, guide, quiz[L1636]; water, toilet while the belt sign is off, sleep, crew wakes you[L1588]; read checklists with the crew for a landing score[L1365].
- Sound order: boarding bustle, heavy door, welcome, safety talk, engines one by one, runway rumble until wheels lift, gear up, cruise note, captain, trolley or turbulence, descent, flaps, gear, touchdown, reverse thrust, wind-down; people near an airport hear planes too[L1639]. Stereo: engines left and right, trolley passes along the aisle, voice from cabin speakers[L1630]; all moves with you[L1629]. Late announcements are dropped[L1590]. Noise-cancelling headphones cut the engines at once[L1257].
- Refused aboard: weapons[L1427], fishing, fire, digging, traps, building[L1591], watching others, arena, stadium, with the reason. Taken off by anything else = ticket back; leaving early = departure airport[L1159]. Smoking: detector, crew put it out, fine (not stated); twice = lighter kept until landing[L1587].
- Missing suitcase: follow its beeps[L1636], heard only by the owner[L1211], or it comes on the next flight[L1365].
- Real weather and delays, long ones compensated, insurance, flyer levels to Diamond, miles shop[L1533] with 7-day lounge card and priority tag; delay = free drink or snack; arrival tells how many players are there[L1365].
- Cabin crew: sign on in the crew room or at a departure desk; on a real flight do safety demo, trolley, call buttons, belt check; paid per shift (not stated), ranks; same on trains[L1509]. After the shift you stand where you signed on[L1415].
## Courier
- Each board: 4 ground and 4 air parcels; carry 3, or 5 with a courier bag; own deadline each, in the courier menu; air deadline counts the real next departure and flight[L1507]; air jobs also pay the ticket[L1576]. All boards are in K[L1485].
- Early bonus; you hear a fragile parcel break[L1373]; only a real hit breaks it[L1886]. Directions per parcel[L2022]. Daily limit exists (not stated)[L2254].
- Give up: asks first, says it pays nothing, offers to deliver on the spot if you stand at its board[L1319].
## Job and career frame
- New Jobs menu > hired free > tool or uniform given > go on duty > find work. Most customers are players: they post a request, or you go to them. Rank titles, small daily wage (not stated). Open to all without a job: SOS, ambulance, library book, list a property, radio, gallery[L1377].
- Jobs: rescue volunteer, fish farmer, jeweller, carpenter, clock repairer, mountain guide, archaeologist, photographer, club DJ, fashion designer, gardener, cleaner, security guard, marine biologist, meteorologist, radio host, referee, translator, estate agent, sculptor, ambulance driver, librarian, toy maker, perfumer[L1377]; firefighter, vet, interior designer, locksmith, personal trainer, event planner, insurance agent[L1431].
- Career: 6 ranks per trade[L1542]; journeyman picks a specialisation, senior gets a signature tool; daily trade order with streak, weekly league per trade[L1432]. Badges at 100, 1000, 10000 jobs; newcomer as intern[L1373]. Trade of the day pays a quarter more[L1912]. Society menu: theatre troupe, patents, crew works, hospital shifts, notary escrow, ladder to a gala[L1539].
- Lessons: speak the result, one Escape closes[L1273]; hiring must hand over the tools[L1425].
## Emergency, medical jobs
- Firefighter: radio tells direction and steps; player-reported fires can be taken; a call must not vanish when a tool is used[L1323]. Axe (Enter) forces a jammed door or says why not and where the call is[L1404]. Big fires call the whole crew[L1373].
- Ambulance: drivers hear each new call and the patient's place; calls of players who left are dropped, they had blocked the queue[L1271].
- Vet: "find the next job" brings a walk-in patient if the board is empty and opens diagnosis[L1323]; each answer tells its result[L1409]; appointments[L1373].
- Clinic: daily shift, diagnose 5 patients, 7 medical ranks[L1753]. Lost child: follow the voice[L1391].
## Town gigs, litter
- More to do > Town gigs: newspaper round, dog walking, street sweeping, window cleaning, flower delivery, waiter, barista, library clerk, post sorting. Easy, normal, hard; practice mode; 5 skill ranks; uniform, badge, work card, streaks, employee of the week, rush hours. Pay not stated. Also museum tours you can guide, licensed street musicians, lost and found, town hall with numbered tickets, cafe[L1940].
- Litter: told which bag a piece went into; full = says bags, pieces, and the pay at a trashcan (not stated); never appears indoors[L2240].
## My little business
- One-time licence (price not stated): lemonade stand, flower cart, bait shop, bakery kiosk, tea house. Restock > open a 4-hour shift > earns while open; customers bring short scenes, your answers give reputation and small bonuses. Upgrades: capacity, assistant (longer shifts), decoration; up to 5 stars; daily ledger; best business of the week; name it; sell it back[L1854]. Newer: night manager[L1373].
- Till: 400 pts a day can be taken. Over 400 and already paid today: wait, or "Restock anyway", which says how much is lost[L1241]. No new shift before the till is emptied[L1411].
- Visitors are told before paying that the treat is eaten at the counter; it eases thirst or hunger[L1812].
## Stalls, work board, auction
- Stall: sells while you are away and reports it; suggested price, favourites, one-step restock[L2019]; buyers rate, regulars return, stall of the week[L1912]; haggling[L1373]. Menu lists every stall on the map with the way[L2123]. World search by a word or two, cheapest first, the pick is tracked at any distance[L2047].
- Work board: wanted item, reward in escrow[L1373]; kind first, plus search[L2034]; filters, pay per piece, told if filled while away, repost in one step[L2019]; filling asks to confirm with price per piece[L1870].
- Auction: current lot, watch list, past sales[L2019]. Hand items to a player within 5 steps[L2249].
## Commerce, companies
- Commodity Exchange: wood, iron ore, raw fish, honey, prices shift hourly[L1375]. Result is read first, then selling pts left today (limit not stated); limit survives restarts[L1329]; says how many you still hold[L1277]. Produce market: price follows day, season and how much everyone sells[L1373].
- Also: early-morning wholesale lots; weekly produce fair; futures (promised delivery at a locked price); bids for public works; company with up to 4 friends, profit split by share; change-giving cashier game; short pawn loans; rental of land or home; loyalty card; weekly economy report. Rates not stated[L1375].
## Pawn shop, blacksmith
- Pawnbroker, fixed price each: gems cut or rough, gem dust, pearls, coins, rings, gold[L2097].
- Blacksmith sells and buys bars (iron, copper, tin, bronze, gold), never ore; at most 60 bars per person a day[L2046]; daily special, repairs bikes and fishing poles[L2022]; engraves a name, read in the item's description[L1281].
## Money rules
- Price shock: a doubling was withdrawn after messages the same day, then +30% in the points shop[L1729,L1731], undone next day; fines stayed[L1714].
- Bank: no new deposits, no interest, withdraw any time[L2028].
- Several pieces for 1000 cr or more: summary, yes or no[L2241]. A free account carries at most 200 of anything, so no job may need more[L2262].
- Prizes earned with a borrowed arena bag wait for you[L1597]; nothing is paid twice after a restart[L1768]; silent payouts got a sound[L1452].
## Power, water, bills
- Home menu > bills, power and water. Electricity 120 pts a day plus 40 per fridge; water 80 plus 60 with a bathroom. Pay one or several days ahead. The counter moves only on days you are home, at most 7 at a time[L2196].
- Three days unpaid = cut off; reconnection 250 plus the debt. No power: fridge does not cool, nothing new goes in, contents can always come out. No water: washing cleans less, no rest[L2197]. A cut line stops adding debt[L1568].
- Generator 30000 pts: 6 h per fuel can, works with unpaid bills. Tank 12000: 60 litres from bottles, or rain at 10 an hour; used when mains is off[L2198].
- No fridge, bathroom or sprinkler = no bill[L1816]. Bills name the home, pay all homes from any menu[L1568]; solar panel and battery[L1371].
## Home life
- Rights: only owner, spouse and trusted people place or drop things in a home or on land[L2099]. Separate keys for closet, fridge, car, front door[L1371]. A stranger's leftover is removed when you sweep and goes back to them[L1472]. Player-killing mode on = no entry to villa or private field[L2212].
- Security: alarm tells the moment someone enters uninvited, you send them out or call police; guard dog; insurance[L1371].
- Seven upgrades: hobby room, library, cinema, tree house, pool with jacuzzi, greenhouse, elevator. Fireplace, rain or aquarium ambience every visitor hears; fridge warns of milk about to spoil; microwave remembers 5 dishes; movers; heir. Party: guest list, invitations, music, keepsake for each guest, barbecue for all near[L1371].
- Comfort level bare to luxurious, daily rest, furniture sets, visitor-book milestones[L1912]. Find an item in cabinets and fridges[L2025]; "where are my things" lists what you left outside[L2202].
## Body needs
- Food and drink from any menu (cafe, trolley, stall) fills like bag food; alcohol goes to your head[L1583]; ask when you are sober[L2010]. Overeating makes ill; a tonic protects ~4 h, more bottles up to 8, cures nothing[L2119]; covers bad water too[L1419].
- Better bed = more energy; balanced week = better rest; many sweets = toothache; gym, haircut, mending; yearly birthday gift[L1391]. Top-ups must never lower energy (some cut all above 1000)[L1183].
- Dirt: people next to you may notice[L1391]; shower or bath stops that[L1303].
- Restrooms: in the tracker list[L2259], at all airports[L1512]; SE leaves from every square of the exit area[L1213].
## Injury, illness, doctors
- Back injury after a long fall or fast crash: spasms stop you; heals alone or at once by a doctor[L2053]; newest: at most 20 min, rarer spasms[L1956]. Broken arm: no digging or training until a cast[L1391].
- Doctor: Village life > Kitchen and health > Ask a doctor[L1187]; you hear your place[L1980]; one notice when a doctor comes online; the healed leave the list by themselves[L1223]. /health = whole body, doctors about, one screen[L2010].
- Coughing is heard near you, not from an invisible watcher[L1820].
## Weather, heat, wet ground
- Ground dries ~3 min after rain at sunny midday, 5 in morning or late afternoon, 10 at night, and you are told[L2094]. Earth, sand, gravel turn to mud, grass not[L1161].
- Umbrella sound stops under any roof or in a car[L1821]; poncho keeps dry, rain is heard on its hood[L1315].
- Heat: ice stops build-up 2 min, cold drinks a minute or more, hand fan halves it[L1510]. Warm dry clothes slowly warm you[L1459].
## Garden
- Plants grow a quarter faster in dry daylight, not at all indoors except in a greenhouse; SE tells the light[L2044]. Walking over a square names the crop[L2167]. Warning an hour before drying out; quality plain, good, choice; seed saving[L2016].
- Pests: told which plant and where, all listed under "waiting for you"[L2045]; untreated = two thirds speed, warning names the cure[L2092]; treatment protects 12 h, also over a restart[L1237]; a scarecrow halves pests[L1235].
- Sprinkler (price not stated): waters all within 6 squares, adds to the water bill, stops if water is cut[L2118].
- Monthly prettiest garden[L1371]; show plot others visit[L1434]. No compost in vehicles, houses, shops[L1235]; no planting on desks[L1249].
## Kitchen and bar
- Missing ingredients are named with the number short[L1822]. Ice cream mix sets at once with 2 handfuls of snow, in a home fridge in ~5 min[L1327].
- Stars per dish, villagers' orders, cooking streak[L1906]; 12 cocktail recipes, cocktail of the day, bar shift, toasts with friends[L1753].
## Pets
- Free adoption from the shelter; kennel dog walks pay; animals age, get vaccinated, learn sit, come, fetch, wear clothes; a dog leads you home[L1389]. Daily grooming, one-line status[L2016]; training levels 1 to 10, tricks, animal show[L1906].
- It follows and obeys whoever took it out; each spouse can have one out[L2189]. Not a weapon: may lose its nerve, loyalty makes it braver, can be killed[L2048]. Waits outside stadium and others' houses[L2145].
- Sound: stands still until its call ends, else it sounds like two animals[L2076]; tracking ends and says so after 6 s without position[L2112].
## Chat and mail
- Conversation history (Alt+H): 1-9 jump, Delete removes one, Shift+Delete all private ones; says count and position; a removed one returns when used[L2084]. Holds 12, oldest private one drops, fixed channels never[L2085].
- Map chat; cargo letter with items, note, receipt on pick-up[L1379]; pigeon post to offline players[L1389]. Group commands forgive capitals, @, comma[L1251]; mentions obey mute and chat-off[L1572].
- Own sounds for sent and received out-of-character chat, played while choosing[L2226]. Walkie-talkies: call sign, channel scan, roger beep[L1756].
## Friends, family, marriage
- Friends: notes, whose login pings you; online list tells titles, jobs, clubs[L1379]; friendship grows with time together[L1912]. Waves, claps, laughs are heard near; hug, high five[L2004]. Four villagers greet you in own voices and after enough talks tell a private story[L1391].
- Family tree, 6 kinds of relatives[L1337], family fund[L1379].
- Marriage: rings only for engaged or married[L2101]; anniversary reminders[L2019]. Weekly couple goal counts only while both are in the game, both online to collect[L2066]; says why work did not count[L1799].
- Divorce: filing and accepting ask to confirm[L1574]; both hear it at login, reminder an hour before it is final[L1762]. Spouse deletes account: free to remarry, their fittings become yours with contents[L1800].
## Clubs, neighbours, goodwill
- Clubs: levels 1 to 10, weekly goal rewarding everyone who helped, ranking[L1903]; meeting place, events, weekly league; neighbourhood with elected headman, knocking on doors[L1379].
- Weekly world project: give materials or pts, hear each stage, donor titles, plaque with the 10 biggest donors, then a weekend festival[L1857].
- Goodwill marks cannot be bought: kindness board, mentoring, 6 worn spots to restore, lost keepsakes, weekly donation; spent on 15 exclusive things[L1445]. Group-finder board, wrapped gifts[L1545].
- Lesson: a server-wide line per gift was abused with one-point gifts; now names stay on the box, no broadcast[L2114].
## Town hall, court, police
- Timed debate hall, full count read at close; treasury spending by public vote, nothing spent without a yes[L1381]. Petition box, approval rating, town project per map (give, vote), jury duty, citizen of the week[L1756].
- Court: public hearings, announced verdicts; jail work in yard, laundry, kitchen; record sealed after 30 clean days; own warnings readable; staff warnings have their own sound and wait offline. Police: daily patrol, small citations without arrest[L1381].
- One complaint a day per person about a mayor (was spammed to sink the score)[L2176].
- Together: community garden, memory wall, wishlist friends buy from[L1381]; lost and found shelves[L1780].
## Stadium football
- Game menu > stadium: join, watch, or set up a match; whoever sets it up runs it[L2148]. Two halves of 7 min, 30 s rest with changes, up to 5 a side; full = bench, you come on by yourself. Clock spoken each minute, last minute, 30 s. Level = 3 min extra, first goal wins. Off the pitch 15 s = replaced. One keeper a side[L2152].
- Pitch now 80x80 turf, running costs no energy[L2130]; boards on touchlines, open goal lines: corner or goal kick; each set piece says what, whose, taker, ball place, nobody else may touch it[L2131]. Ends never change, areas are named as you walk[L2149].
- Keys: hold F longer = harder shot, G pass, B ball, goal to attack, score, time, C call[L2151]. Header: stand the ball up, then F; it drops after 5 s[L2132]. Walk into the ball carrier: won about one in three, not against keepers[L2122].
- Sound: ball loop rises with speed; each goal has its own quiet tone; kicks, posts, net, whistle at their place[L2150]; ball heard on the whole pitch (30 steps was too short)[L2031]. Ticks every couple of seconds: mates high, opponents low, only you hear yours[L2133]. Wind-up first, strike a moment later[L2135]. Shout always sounds, its text once per 6 s[L2137]. Goal and save calls name player and side[L2136].
- Fair: a person, not the game, gives fouls[L2153]. Bag shut[L2155]; pets and vehicles kept out[L2145]. Organiser gone 2 min = another takes over, empty = called off[L2036]. You return where you came from[L2067].
- Records per player, player of the match, report, tables[L2154]. Clubs: squad up to 12[L2141]; invite must be accepted, one club each[L2142]. Only the 2 chosen clubs play, others watch[L2143]. Win 3, draw 1, then goal difference, goals[L2144]. Club card costs pts (not stated)[L2120]. Transfer: captain names a fee, player agrees, fee goes to the other captain[L2121].
- Lessons: 2 functions on one key silently killed keys[L2146]; dead menu entries now fail a check[L2138]; diagonal steps are longer, the ball fell behind[L2139].
## Arena with stakes
- Choose a stake in arena settings; all pay at the bell, last one standing takes the pot. You agree first; who cannot pay watches. Called off or draw = refund. Against gifting: at least 3 paying fighters, same computer or connection cancels it, ceiling (not stated), every pot recorded[L2117]. Real bag is kept safe outside[L2157].
## Board and word games
- Chess for fun or up to 100 pts; pick from lists or type e2 e4, Nf3, O-O; full rules; read board by rank, move list. Word board: 15x15, 100 tiles, 7 each, 2 to 4 players; type square, direction, word; over 100,000 words, others can vote a word in. Anagrams: 8 categories, 3 levels, same 5 words for all each day, up to 200 pts a day[L1937].
- Rated chess, weekly tournament; watch any board move by move[L1383]; games survive restarts[L1424].
## Arcade, stage, contests
- Arcade, 20 ear games, at most 600 pts a day together: bowling, 9-hole golf with wind, table tennis, billiards, archery, darts 501, sprint; backgammon, card games; social deduction, radio quiz anyone hosts, rock-paper-scissors cup; escape room, riddles, drum rhythm; 8 hidden puzzle boxes found by a music-box hum[L1387].
- Party games, debate night, comedy, karaoke, story circle[L1448]; moves are told only to those playing[L1440]. Karaoke live, audience votes the Voice of the Week. Each game has a weekly table: title, trophy, pts. Hourly quiz, 3 hidden chests a week by ear; seekers may hear a twig snap near a hider[L1383].
- Reaction games subtract connection delay[L1185]; trivia ties all win[L1519]. 3 bike trails with weekly boards[L1759]; town rivalry, bake-off, obstacle course, car circuit race[L1436].
## Theme park
- the park train from a street stop, or /park. Eleven rides: coaster, log flume, big wheel, dark ride, carousel, bumper cars and go-karts you drive, drop tower, teacups, haunted house, water slide. Each has operator voice, sounds, music; you move with the car. Queue with others, /scream, /handsup. Tokens, day pass, season pass (prices not stated); food, photos, prizes[L1480].
## Radio and music
- Fun > Music > radio: pick a live station > Listen here: it follows you until stopped; or put it on the music box beside you (all near hear) or the car radio; volume = music box setting. A real station can be linked by code to an in-game licence, then going on air reaches everyone tuned in[L1357].
- Car radio plays only in the car you drive, never starts alone[L1811]; low volume or failed stream is told once, with where the setting is[L1824]. Piano: 12 tunes note by note, stars, recitals[L1753].
## Press, library, hobbies
- Paper every morning from real events: weddings, sport, weather, classified ads, letters, puzzle, back issues, your day yesterday[L1750].
- Players' library: write, read, rate; 14 hobbies with levels, 21 badges: birds by ear, stargazing, knitting, jigsaw, painting; weekly garden, pet, home shows[L1974]. Story series: 3 tales of 10 episodes, one per real day, missed ones wait, choices matter[L1851]. Reading club, pen pals, language exchange[L1381].
## Events and seasons
- Halloween visits, New Year countdown and gift, winter games, weekly flower show, food contest, home design vote, own birthday. Disasters (quake, drought, flood, epidemic): everyone helps once a minute, hardest workers get a trophy. At most 150 pts a day over all; offline prizes wait[L1385].
- One calendar with reminders[L1379]; big weekly events have a fixed weekday[L1499]; travelling merchant in a random town for 2 h[L2007].
- Clock: a game day lasts 24 min and night events follow it, so every time zone gets them[L2237].
## Daily tasks, streaks, passes
- All daily things reset at midnight server time (some were 2 h later)[L1470]. Swap one task a day[L1980]; chest for all 3[L1903]; text shows your own difficulty number[L2215].
- Login streak: free freeze every 7 days; titles at 7, 30, 100, 365; 28-day calendar, gifts on 7, 14, 21, 28, missed days never set back; after 15 days away a week of doubled reward[L1903].
- Passes: 30 days, 50 tiers[L2007]; 28 days, 60 tiers, bigger gift each tenth[L1700]. Travel tokens: 3 tasks a day at 5 to 15, all 3 adds up to 15, cap 120 a day, buy up to 10 a day at 500 pts; cannot be given or lost[L1682].
- "What next", "collect everything ready"[L1980]; "what you are closest to"[L1903].
## Luck, lottery, casino
- Daily fortune that partly comes true; gift box once a day after 10 min of play; draw tickets earned by playing; one golden day a week for all[L1744]. Weekly lottery drawn live, poker cup[L1383]; odds shown, own daily casino loss limit[L1980].
## Titles, collections, ladders
- Kept for good; title heard after your name in chat; home cabinet visitors listen to; swap spares face to face; region standing Stranger to Legend opens goods[L1524].
- Life level from moving and work, daily cap; one point per level, 4 branches of 6 talents, 3 ranks each; titles at 10, 25, 50[L1845]. Journal: 100 goals, letter to yourself after 7 or 30 days; mentor and apprentice both rewarded[L1894].
- Cards: 120 in 8 sets, 4 rarities; one free a day, pack 300 or 400 pts, odds read out; spares become dust; both confirm trades[L1848]. Monthly ladder Bronze to Legend, weekly cup, chosen rival[L1900].
## City district, story jobs
- Three givers at their houses, all voiced; passengers talk in your car, all aboard hear it; givers chat when someone is near[L2256]. After each step: what, where, steps away, beacon from there; for an inside place the door first; "tell me again"; SE skips a scene[L2257].
- 14 jobs[L2243], e.g. drive a man to his first shift, cooler before the ice melts, photo from a viewpoint[L2258]. 5 finished a day at most, failed ones do not count, giver tells when work returns[L2254]. Kept over quit and restart; the time limit runs while away but stops during a restart[L2244].
- Lessons: test a fast car's whole path, not its spot every few seconds[L2261]; checkpoints as wide as the road[L2245]; equal piles need different names or the tracker lists one[L2263]; a parked car must not block a counter[L2054].
## Shops and item texts
- 40 items a page with next and previous; the long list cut off slow connections[L1189]. Each description says uses, duration, bound or not, where and how; over 330 rewritten from real numbers[L1551]. Phone vending: double-tap menu, not a key-only box[L1259].
- pts: umbrella 600, towel 250, hammock 1500, health scanner 900, sleeping pill 60, protein bar 150, juice 60, fireworks 200, compass 400, shovel 1500[L1860].
## Premium items
- Bound to the account at first use: never lost, dropped, traded[L1946]. cr: doorbell with visitors' book 350, 60-moment album 450, pocket jukebox (30 soundscapes, sleep timer) 550, butler reading what waits 650[L1915]; atlas with 25 waypoints 1200, fireworks 800 (every 30 min), arrival fanfare 700 (every 3 h), watch with 5 reminders 600[L1946]; hot tub 1200, chef 1000 (daily meal, fills 3 h), feather bed 450 (energy twice as fast)[L1614-1618].
- Aids: guide dog 750 (only you hear it: animals, walls, doors, water), trail thread 600, weather station 500, echo cane 450 (distance to walls, doors, water, drops), friends' chimes 400 (15 friends)[L1863].
- Travel: jet 300 one way with up to 3 friends[L1603]; yacht 2500 for 7 friends[L1613]; airship 3000 for 6, balloon 1800 for 3[L1500]. Home hub by short spoken-style commands, weekly assistant that briefs you and takes messages offline, hotel others visit while you are away[L1395].
## Privacy, announcements
- Privacy options > Announcements: each kind on or off, plus all on/off; a storm on your own map is always told[L1968]. New systems add their switch at launch[L1866,L1921].
- Others' whistles off, own still heard, saved per character[L2126-2128], all whistle types[L1155]; arrival fanfares too[L1620]. Quiet hours[L1379]. Danger on other maps: text only[L1325].
## Accessibility, orientation
- Tools menu: map outline, where am I with nearest exit (F7), who is near, find a friend by clock direction, record a route and replay it, notebook, reminders with chime, call staff. Shift+F7 = what I am working on; F11 copies the last 10 messages. K tracking pitch rises for targets above, falls below; Shift+3 clock compass; Ctrl+Backspace walks you there until you press a movement key. Bag: Alt+F filter, Alt+U most used. Settings: menu speed, voice volume, short messages (Shift+F11 = rest), private tone per friend, wall ticks louder when close, controller vibration. Menus reopen where you left; Shift+F1 explains an item; private messages and reminders always get through[L1393].
- Walking over a usable thing names it and says SE opens it[L2193]; passages speak on their exact square[L1421]; stairs have own names[L1225]; rooms tell the way out[L1461]; a hint can be reread and is not cut by warmer/colder[L1205]; unreachable places leave the list[L1227].
## New-player help
- Seven steps that advance when done, with a sound and the real keys[L1313]; end = title and 50 pts[L1301]. Gifts on the first 3 days[L2007]; buddies, helpers channel[L2004]; help page per menu[L1547]; "I am stuck"[L1872]; 15 s of peace from animals after login[L1871].
# [NATURE] short
- Mining, crafts: one vein per person, freed when empty, miner over 5 steps away, 90 s idle or gone; detector says who works it and when it frees (fits any shared work spot)[L1484]. Wear per tool, told at half, three quarters, ~50 swings left[L2095]. Workshops: loom, candles, soap, fix-it bench, daily order board[L1447].
- Fishing, hunting, danger: fish of the week, bounty animal[L1909]; rare animal ~every 3 h for 25 min[L1355]. Raid daily at 19:00, weekends also 17:00, 4 roles, every beast move has a warning sound[L1747]. Radar warns when a predator picks you[L2248].
- Far places, exploring: each has voiced people, ~10 quests, a unique activity, shop, weekly event[L1530]; e.g. ski gates that beep[L1649]. First finder remembered, 3 secrets a map with warmer/colder[L2001]; discovery chime at most every 30 s[L1924].
# [TECH] ideas and bugs
- Accounts: a repeat request returns the same code, typos can be corrected[L1145]; codes survive a changed mobile address[L1147] and reconnects, 30 min[L1331]; the 6 digits are found in any pasted text, tries left told, no digits = no try used[L1317].
- Menus: short result spoken, menu closes[L1253]; Escape cancels, never picks (it had started flights)[L1193]; the key that sends a text must not reach the menu behind[L2214]; buttons that cannot act say why[L1597]; AltGr types letters, is not Alt[L1333].
- Sound: ~250 silent items got a get and a draw sound[L1669]; one line per item, double entries hid repairs[L2089]; 31 recipes asked for missing files[L2090]; sitting falls back to a sound of the same material[L1287]; ear sounds follow the player[L1629].
- State, load: 7 s without data is announced, also the return[L2041]; login and arrival on solid open ground[L1823,L1336]; positions refresh when you come near, not only when others step[L2249]; watchers hear but cannot act[L2111]; rules must test the ground, not the map's name[L2204]. Lag: voice cost 8 times too much[L1219], whole-file rewrites froze all for over a second[L1806]; many small sound downloads looked like an attack and locked players out[L2235].
- Translation, staff: whole-word match only[L1771]; names, items, numbers inserted after translating[L2186]. Staff watching is announced, silent watch is separate[L2219].
