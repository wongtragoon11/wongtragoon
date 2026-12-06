# Core contract of round 210 (สัญญาแกนกลาง) version 1, by the lead engineer

Every design and every source file of round 210 must follow this contract. It fixes who owns what and how the departments talk to each other, so that work done in parallel fits together. If you believe a clause is wrong, do not deviate silently: follow it and write your objection in section 14 of your design or in your report. Only the lead engineer changes this file.

## 1. Goal and staging

Owner's order (6 Dec 2026): the modern world becomes the big city กรุงเทพมหานคร; every kind of vehicle with real driving behaviour; louder vehicle sound; tens of thousands of citizens with orderly daily lives.

- Release 1 (what round 210 must be able to ship): the city identity and core data; the city as a lattice of districts in which the existing district mw1 keeps its place, layout and house numbers; at least the three districts of the middle row walkable (west of mw1, mw1, east of mw1) joined by the continuing main road, with junctions, signals, sois, crossings, bus stops and places; the traffic simulation on the road graph; the citizen registry for the whole city with citizens present wherever the walkable map is; the vehicle and street sound sets.
- Stretch (only if reviews and tests are clean): the remaining districts of the 3 by 3 lattice.
- Later rounds: 5 by 5 lattice, riding vehicles, houses and condominiums, remaining body needs.
Everything must be designed so that adding a district later is adding data, not rewriting code.

## 2. File ownership

- City department (ฝ่ายผังเมือง, the core): src/modern/systems/citySystem.js (new) and the necessary edits inside src/modern/systems/worldSystem.js.
- Traffic department (ฝ่ายจราจร): src/modern/systems/trafficSystem.js (new).
- Population department (ฝ่ายประชากร): src/modern/systems/citizenSystem.js (new).
- Sound department (ฝ่ายเสียง): src/modern/systems/audioSystem.js and the sound build scripts and outputs under tools/tests-r209/build210/ (build_audio210.py, audition210.py, out/).
- Test department (ฝ่ายทดสอบ): tools/tests-r209/r210/ (new suites). Older suites are edited only where the owner's order changed an expectation; every such edit is listed.
- Lead engineer: core/engine.js, core/stateManager.js, systems/interactionSystem.js, systems/bodySystem.js, every other existing system file, the bundle and build scripts, README files, the final merge. A department that needs a change in these files writes the exact request (old text, new text, reason) in section 14 of its design.

## 3. Names

- System names for MW.reg: city (Thai label ผังเมือง), traffic (จราจร), citizen (ชาวเมือง).
- Bundle and tick order: engine, state, world, city, time, char, house, econ, act, audio, db, body, life, shop, job, traffic, citizen.
- Guard rule id prefixes: city cy_ , traffic tf_ , citizen cz_ , new sound rules au_ with a name ending in 10.
- Background-check messages start with "โลกปัจจุบัน: " as the engine already does.
- Sound file names keep the existing pattern r_<set>_<number>; new sets start with mwt (traffic and vehicles) or mwz (citizens and street life). The sound department assigns set names and publishes the table in its design.
- District ids: mw1 stays. New districts are named by lattice position mwRC where R is the row 1 to 5 from north and C the column 1 to 5 from west of the future 5 by 5 lattice; mw1 is the centre cell (row 3, column 3) and keeps the id mw1. Lattice origin: world (10798, 38798); each cell 601 by 601; so the district at row r, column c has its north-west corner at x = 10798 + 601*(c-1), y = 38798 + 601*(r-1). The city department must verify against the base game's zone table that none of these rectangles overlaps a zone of another world, and report it.

## 4. Shared clock and shared randomness (owned by the city system)

- Time: use the existing time system (MW.sys.time) and the server clock source used by the state manager. Thai time is server time plus 7 hours, fixed. Never read the device time zone. Never use Date.now() for anything that must agree between players.
- MW.sys.city.h32(a, b, c): stateless 32-bit integer hash. MW.sys.city.rng(seed): seeded stream. Implementation copied from bryc/code (public domain) as recommended in research report R24; integer arithmetic only so every device agrees.
- Anything that should be the same for every online player (who a citizen is, where a citizen is at a given time, which vehicle enters which lane at which second, signal phases) must be a function of (generator version, stable ids, server time). Math.random is allowed only for purely local cosmetic choices such as which of several equivalent sound files to play.
- MW.sys.city.GEN: integer generator version. Bumped only when a generated identity or schedule would change; stored differences carry it.

## 5. Road graph: MW.sys.city.RG (city gives; traffic, citizens and sound use)

All coordinates are world coordinates in metres (1 cell = 1 metre). Lane centre lines may be fractional. Roads are axis-aligned.

RG.lane[id] = {
 id (string, never changes once published), road (road id), name (Thai road name for speech),
 cls: 'main' | 'sec' | 'soi',
 ax, ay, bx, by (vehicles drive from a to b), len (metres),
 lat (0 = the lane next to the kerb on the left side in the direction of travel; Thailand drives on the left; higher = nearer the median),
 L, R (id of the adjacent lane in the same direction to the left / right, or ''),
 vmax (metres per second),
 src (true when vehicles enter the map at a: a city-edge gate),
 end: { kind: 'exit' (leaves the map) | 'signal' | 'yield' | 'through', jn (junction id or ''), to: [lane ids a vehicle may continue on] },
 xw: [ { id (crossing id), s (metres from a to the stop line before that crossing) } ],
 stops: [ { id (bus-stop id), s } ]  (kerb lane only)
}
RG.jn[id] = { id, kind: 'signal' | 'priority', x, y, cyc (seconds), off (seconds), phases: [ { green: [lane ids], g (seconds of green), y (seconds of amber) } ], walk: { crossing id: [phase indexes during which pedestrians may walk] } }
RG.xw[id] = { id, name, kind: 'zebra' | 'signal', rect: [x0, y0, x1, y1], jn (junction id or ''), wait: [[x, y], [x, y]] (the two kerb cells where a pedestrian waits) }
RG.stop[id] = { id, name, x, y (waiting cell on the footpath), lane, s }
RG.laneAt(x, y) returns the lane id of a road cell or ''.
RG.sig(jnId, serverMs) returns { lane id: 'g' | 'y' | 'r' } and RG.walkOk(xwId, serverMs) returns true while pedestrians have the walk signal. Both are pure functions of server time, so every player sees the same lights.
Priority junctions (a soi or a secondary road meeting a bigger road without a signal): the vehicle on the smaller road yields.
The old table world.LANES is superseded by RG. It stays until the sound department has removed the old car scheduler; then the city department removes it and the test department updates the tests that read it.

## 6. Places and walking: MW.sys.city.PL (city gives; citizens use)

PL.get(id) = { id (never changes), kind, name (Thai), d (district id or '' when outside the walkable map), x, y (door or standing cell on a walkable cell; absent when outside the map), gate (id of the city-edge gate used to reach it when outside the map), cap (how many people it holds: residents for homes, jobs for workplaces, visitors for others) }
Kinds (extend in the city design): home, condo, shophouse, shop, office, school, market, food, park, temple, clinic, stop, stand (motorcycle-taxi stand), gate (city edge), plus 'far' for the rest of Bangkok outside the walkable map, reached through a gate.
PL.kind(kind) returns ids. PL.near(x, y, R) returns ids.
MW.sys.city.route(fromPlaceId, toPlaceId) returns { len (metres), pts: [[x, y], ...] } along footpaths and crossings, cached; computing routes must never block the game loop (precompute at start in time slices or on first use with a budget). A citizen's position on a trip is then a pure function of time.
MW.sys.city.where(x, y) returns the spoken location for any walkable district; MW.sys.city.dist(x, y) returns the district record or null.

## 7. Traffic: MW.sys.traffic (traffic gives; sound, citizens and the interaction layer use)

- VT: table of vehicle types: key -> { th (Thai name), len, wid, vmax, a, b, T, s0 (car-following parameters), w: { main, sec, soi } (spawn weights), snd (sound class key agreed with the sound department), yieldP (probability of stopping for a waiting pedestrian) }.
- near(x, y, R): array of views of live vehicles within R metres: { id, type, x, y, hx, hy (unit heading), v (m/s), a (m/s2), st: 'cruise' | 'follow' | 'brake' | 'stopped' | 'pull' | 'yield' | 'change', lane }. Views are reused objects: copy what you keep.
- ev: queue of sound-relevant events { t, kind: 'horn' | 'brake' | 'skid' | 'start' | 'siren' | 'door', id, type, x, y }, drained by the sound system with traffic.take().
- ped(key, x, y, want): pedestrians (the player and near citizens) report their cell and whether they are waiting to cross or crossing; vehicles use it to yield. The player is always protected: a vehicle must stop before the player's cell and then emits a 'horn' event; no injury, no loss.
- cross(x, y): for speech: { onRoad, xw (crossing id or ''), sig ('walk' | 'wait' | ''), near: [ { side: 'ซ้าย' | 'ขวา', dist, v, type } ] }.
- Buses stop at RG stops; taxis and motorcycle taxis may stop at the kerb; vehicles leave sois slowly and yield; some vehicles stop for waiting pedestrians (probabilities from research report R23).
- Synchronisation between players: the schedule of which vehicle type enters which source lane at which second, and all signal phases, are functions of server time. Micro-positions may differ slightly between devices; the design must state exactly what is and is not identical.

## 8. Citizens: MW.sys.citizen (population gives; sound and the interaction layer use)

- N: number of citizens in the registry (tens of thousands). Each is a pure function of (GEN, id, server time): identity, home, work, timetable, position now.
- near(x, y, R): array of views { id, x, y, moving, act (activity key), tier }. who(id): { name, nick, sex, age, job (Thai), doing (Thai sentence of what the person is doing now) }.
- Tiers and radii follow research report R24 (registry, crowd, voiced, full) with enter and exit radii that differ, so nobody pops or duplicates.
- Citizens walk on footpaths, cross at crossings (reporting to traffic.ped), wait at bus stops, enter places; people whose home or work is outside the walkable map appear and disappear at gates or bus stops.
- Stored differences only: one save field (see section 10) with a hard cap; the design defines it.
- Money and belongings of each citizen follow the owner's NPC rules (own cash in baht and own items, income and spending by behaviour), computed lazily when observed.

## 9. Sound: MW.sys.audio (sound department)

- The sound system is the only code that plays vehicle and citizen sounds. It reads traffic.near, traffic.take and citizen.near.
- Real recordings only, never pitch-shifted or time-stretched. Vehicle sound is therefore state-based: pass-by, idle, pull-away and brake-to-stop recordings chosen by the vehicle state, with volume and left-right position from distance and direction.
- Voice budget: the design fixes how many vehicle voices and citizen voices may sound at once and how the rest merge into a bed whose level follows traffic density, so dense traffic never becomes noise and the 48-voice and 240-second limits are respected.
- Vehicle sound must be clearly louder than in round 209 (owner's order), still without clipping (peak below 0.95).
- The old car scheduler inside audioSystem.js is deleted when the traffic system takes over; two schedulers must never coexist.
- New files go into a sound pack that loads when the player enters the modern world, not into the main pack that every player downloads.

## 10. Keys, menus and save fields

- Only the lead engineer assigns keys and adds save fields. Departments propose commands (name, what it speaks) and fields (name, type, range, default, what an old save gets) in their designs.
- Commands expected: traffic "ฟังรถและทางข้าม" (what is coming, may I cross), citizens "ใครอยู่ใกล้" and Enter on a person, city "อยู่ที่ไหน" through the existing where-am-I key and menu M destinations per district.

## 11. Budgets (measured on the test machine; a design must show how it stays inside)

- Engine tick every 250 ms: city at most 0.1 ms; traffic at most 1.5 ms on average and 4 ms worst; citizen the same.
- One extra shared 100 ms timer is allowed, owned by traffic, for vehicle motion; it must not run outside the modern world or while the tab is hidden, and after a pause it re-derives state from server time instead of looping to catch up.
- Background checker (every 4 seconds): each new system at most 1 ms.
- Start-up work: at most 150 ms per system in one go; more must be sliced.
- Memory: at most 3 MB of typed arrays per system; district grids at most 5 loaded (R26).
- Outside the modern world every new system does nothing and holds no sound.

## 12. Things that must not change

- Zone mw1: origin 12000,40000, size 601, layout, house numbers 88/1 upward, existing destinations, the store, the park, the jobs. Allowed edits in mw1: the two ends of the main road become connections to the neighbouring districts; crossing and bus-stop markings needed by the road graph; texts that called the world a village.
- Everything outside the modern block of the game, unless the lead engineer adds a build patch.
- All existing test suites must keep passing, except expectations the owner's order changed.

## 13. Decisions of the lead engineer that designs must honour

- City name กรุงเทพมหานคร. No real brand or company names. Road and district names are invented Thai names in Bangkok style.
- Vehicles never injure the player.
- Signalised pedestrian crossings in the game give an audible walk signal, because blind players need it (marked as a decision for the owner to confirm; research R23 could not confirm such signals in the real city).
- Layout data is hand-authored or tool-generated and then frozen in tables with a checksum per district; nothing is generated from a seed at load time (R26).
