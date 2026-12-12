# สร้างบัญชีเสียงทุกไฟล์ของชุด Life In Nature (6,883 ไฟล์) จากผลวัด (measure.jsonl) และผลโมเดลฟัง (tags.jsonl)
# วิธีใช้: python3 -I build_catalog.py โฟลเดอร์ข้อมูล โฟลเดอร์ผลลัพธ์
#   โฟลเดอร์ข้อมูลต้องมี measure.jsonl tags.jsonl fp.npy fp_names.json (ได้จาก measure.py และ tag.py)
# ผลลัพธ์: catalog.tsv (ทุกไฟล์ บรรทัดละไฟล์) และ summary.md (สรุปตามหมวดและรายชื่อไฟล์ที่ชื่อกับเสียงไม่ตรงกัน)
# หลักไม่เดา: "ได้ยินจริง" มาจากโมเดลฟัง PANNs CNN14 (AudioSet) ทุกไฟล์ "ชื่อบอกว่า" มาจากคำในชื่อไฟล์ตามพจนานุกรมใน gloss_th.py
#   ผลเทียบ: ตรงกับชื่อ = ป้ายที่ได้ยิน (5 อันดับแรก ความน่าจะเป็นอย่างน้อย 5%) อยู่ในชุดป้ายที่คาดจากชื่อ
#            ไม่ตรงกับชื่อ = ไม่มีป้ายที่คาด และป้ายหลักที่ได้ยินมั่นใจอย่างน้อย 20% (ต้องฟังด้วยหูก่อนใช้)
#            ไม่แน่ชัด = ไม่มีป้ายที่คาด และโมเดลไม่มั่นใจ / ไม่มีเกณฑ์เทียบ = ชื่อไม่บอกประเภท
import json, os, re, sys, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from labels_th import TH, GENERIC
from gloss_th import W

S = lambda s: set(x.strip() for x in s.split('|'))
FOOT = S("Walk, footsteps|Run|Shuffle|Knock|Tap|Thump, thud|Thunk|Wood|Crunch|Squish|Splash, splatter|Slosh|Scrape|Rub|Rustle|Rustling leaves|Creak|Squeak|Clip-clop|Crushing|Crumpling, crinkling|Glass|Chink, clink|Clang|Patter|Plop|Water|Liquid|Breaking|Crack|Tick|Whack, thwack|Bang|Basketball bounce|Drip|Smash, crash|Slap, smack|Clatter|Wood block|Drum|Chop|Splinter|Gravel|Boing")
HIT = S("Whack, thwack|Thump, thud|Thunk|Slap, smack|Bang|Crack|Breaking|Smash, crash|Shatter|Glass|Clang|Chink, clink|Ding|Wood|Knock|Tap|Chop|Splinter|Crunch|Crushing|Squish|Splash, splatter|Gunshot, gunfire|Cap gun|Burst, pop|Boom|Explosion|Arrow|Whip|Basketball bounce|Boing|Drum|Wood block|Plop|Grunt|Groan|Scrape|Clatter|Thump|Jingle, tinkle|Rattle|Keys jangling|Coin (dropping)")
WALL = (FOOT | HIT | S("Slam|Door|Cupboard open or close|Drawer open or close|Sliding door|Gong|Bell|Rattle")) - S("Gunshot, gunfire|Cap gun|Explosion|Boom|Artillery fire|Burst, pop")
SWING = S("Whoosh, swoosh, swish|Whip|Wind|Arrow|Wind noise (microphone)") | HIT
MECH = S("Mechanisms|Ratchet, pawl|Tick|Chink, clink|Clang|Keys jangling|Thunk|Knock|Tap|Gears|Coin (dropping)|Zipper (clothing)|Camera|Single-lens reflex camera|Typewriter|Scissors|Sliding door|Door|Cupboard open or close|Drawer open or close|Rattle|Jingle, tinkle|Thump, thud|Whoosh, swoosh, swish|Rustle|Rub|Scrape|Wood|Cash register|Tick-tock|Clock|Clatter|Pulleys|Ding|Bang|Burst, pop|Squeak|Creak|Computer keyboard|Typing|Sewing machine|Printer")
GUN = S("Gunshot, gunfire|Machine gun|Fusillade|Cap gun|Artillery fire|Explosion|Burst, pop|Boom|Bang|Firecracker|Fireworks|Whack, thwack|Thump, thud|Crack|Eruption|Thunder")
EXPLO = S("Explosion|Boom|Burst, pop|Fireworks|Firecracker|Gunshot, gunfire|Artillery fire|Eruption|Bang|Thunder|Rumble|Smash, crash|Breaking|Shatter|Crack|Cap gun|Fusillade|Machine gun|Whoosh, swoosh, swish|Hiss|Crackle|Fire")
ANIMAL = S("Animal|Domestic animals, pets|Dog|Bow-wow|Howl|Growling|Whimper|Cat|Meow|Purr|Hiss|Caterwaul|Horse|Neigh, whinny|Clip-clop|Snort|Livestock, farm animals, working animals|Cattle, bovinae|Moo|Oink|Goat|Sheep|Fowl|Chicken, rooster|Cluck|Crowing, cock-a-doodle-doo|Turkey|Gobble|Duck|Quack|Goose|Honk|Wild animals|Roaring cats (lions, tigers)|Roar|Bird|Bird vocalization, bird call, bird song|Chirp, tweet|Squawk|Pigeon, dove|Coo|Crow|Caw|Owl|Hoot|Bird flight, flapping wings|Rodents, rats, mice|Mouse|Insect|Cricket|Mosquito|Fly, housefly|Bee, wasp, etc.|Buzz|Frog|Croak|Snake|Rattle|Whale vocalization|Squeal|Bellow|Grunt|Groan|Screaming|Wail, moan|Gasp|Breathing|Wheeze|Snoring|Yip|Bark")
HUMAN = S("Speech|Male speech, man speaking|Female speech, woman speaking|Child speech, kid speaking|Conversation|Narration, monologue|Babbling|Speech synthesizer|Shout|Yell|Bellow|Whoop|Battle cry|Children shouting|Screaming|Whispering|Laughter|Baby laughter|Giggle|Snicker|Chuckle, chortle|Crying, sobbing|Baby cry, infant cry|Whimper|Wail, moan|Sigh|Groan|Grunt|Gasp|Breathing|Wheeze|Snoring|Cough|Throat clearing|Sneeze|Sniff|Burping, eructation|Fart|Humming|Whistling|Chant|Cheering|Applause|Clapping|Crowd|Chatter|Children playing|Synthetic singing|Finger snapping|Hands|Stomach rumble|Heart sounds, heartbeat|Snort|Slap, smack|Hiccup|Pant|Singing|Choir|Mantra|Whistle")
MONSTER = ANIMAL | HUMAN | S("Roar|Growling|Explosion|Fire|Thunder|Rumble|Whoosh, swoosh, swish|Boom|Hiss|Effects unit")
WATER = S("Water|Stream|Waterfall|Ocean|Waves, surf|Rain|Raindrop|Rain on surface|Drip|Pour|Trickle, dribble|Fill (with liquid)|Spray|Splash, splatter|Slosh|Boiling|Bathtub (filling or washing)|Water tap, faucet|Sink (filling or washing)|Toilet flush|Liquid|Gurgling|Steam|Hiss|Plop|Squish|Pump (liquid)|Thunderstorm|Boat, Water vehicle|Rowboat, canoe, kayak|Ship|Sailboat, sailing ship|Whale vocalization|Bubble")
WEATHER = S("Rain|Raindrop|Rain on surface|Thunderstorm|Thunder|Wind|Wind noise (microphone)|Rustling leaves|Rustle|Rumble|Boom|Water|Drip|Patter|Howl|Whoosh, swoosh, swish|Explosion|Crack|Waves, surf|Ocean|Hiss|Wind chime|Chime|Breaking|Smash, crash")
FIRE = S("Fire|Crackle|Sizzle|Frying (food)|Hiss|Steam|Whoosh, swoosh, swish|Burst, pop|Rain|Rain on surface|Wood|Crack|Crunch|Rustle|Explosion|Boom|Fireworks|Firecracker|Wind|Patter|Breaking")
AMB_OK = S("Outside, rural or natural|Outside, urban or manmade|Inside, small room|Inside, large room or hall|Environmental noise|Field recording|White noise|Pink noise|Noise")
CITY = S("Traffic noise, roadway noise|Vehicle|Car|Bus|Truck|Train|Rail transport|Railroad car, train wagon|Crowd|Chatter|Speech|Conversation|Children playing|Children shouting|Music|Cash register|Dishes, pots, and pans|Cutlery, silverware|Bell|Church bell|Siren|Bird|Wind|Hum|Mains hum|Beep, bleep|Telephone|Walk, footsteps|Engine|Idling|Car passing by|Air conditioning|Mechanical fan|Background music|Laughter|Applause|Cheering|Clapping|Male speech, man speaking|Female speech, woman speaking|Babbling|Mechanisms")
MUSIC = S("Music|Musical instrument|Synthesizer|Keyboard (musical)|Guitar|Piano|Drum|Glockenspiel|Timpani|Bell|Marimba, xylophone|Percussion|Disco|Tuning fork|Shofar|Wind instrument, woodwind instrument|Plucked string instrument|Drum kit|Singing bowl|Theremin|Organ|Brass instrument|Mallet percussion|Heavy metal|Orchestra|Violin, fiddle|Ukulele|Harp|Choir|Zither|Sitar|Drum and bass|Electric piano|Double bass|Flute|Dubstep|Techno|Progressive rock|Tambourine|Trumpet|French horn|Accordion|Didgeridoo|Harmonica|Electronic organ|Trombone|Maraca|Tubular bells|Vibraphone|Gong|Rattle (instrument)|Cowbell|Wood block|Chime|Jingle bell|Change ringing (campanology)|Church bell|Synthetic singing|Humming|Chant|Mantra|Singing|Electronic tuner|Sine wave|Steelpan")
MUSIC |= {l for l in TH if 'music' in l.lower()}
NATURE = ANIMAL | WEATHER | WATER | FIRE | S("Insect|Cricket|Frog|Bird|Rustling leaves|Wind chime")
UI = MUSIC | S("Beep, bleep|Ding|Ding-dong|Chime|Bell|Jingle bell|Jingle, tinkle|Glockenspiel|Marimba, xylophone|Vibraphone|Tubular bells|Wind chime|Synthesizer|Sine wave|Electronic tuner|Chirp tone|Ping|Boing|Whoosh, swoosh, swish|Burst, pop|Tick|Tick-tock|Clock|Camera|Single-lens reflex camera|Typewriter|Computer keyboard|Typing|Mechanisms|Coin (dropping)|Cash register|Sonar|Buzzer|Alarm|Alarm clock|Ringtone|Telephone|Telephone bell ringing|Busy signal|Dial tone|Sidetone|Telephone dialing, DTMF|Whistle|Speech synthesizer|Speech|Static|Thunk|Knock|Tap|Wood block|Drum|Percussion|Gong|Shofar|Trumpet|Steam whistle|Laughter|Applause|Cheering|Clapping|Crowd|Rustle|Crumpling, crinkling|Zipper (clothing)|Keys jangling|Chink, clink|Clang|Glass|Explosion|Fireworks|Male speech, man speaking|Female speech, woman speaking|Narration, monologue|Reversing beeps|Smoke detector, smoke alarm|Fire alarm|Doorbell|Ratchet, pawl|Pulse|Shuffling cards|Writing|Tearing|Thump, thud|Scrape|Squeak|Hiss")
FOLEY = MECH | S("Rustle|Zipper (clothing)|Crumpling, crinkling|Tearing|Chink, clink|Keys jangling|Coin (dropping)|Jingle, tinkle|Thump, thud|Thunk|Tap|Knock|Wood|Rub|Scrape|Scratch|Glass|Clang|Ding|Burst, pop|Plop|Liquid|Pour|Slosh|Squish|Whoosh, swoosh, swish|Writing|Typing|Cutlery, silverware|Dishes, pots, and pans|Breaking|Crack|Crunch|Shuffling cards|Hands|Clapping|Finger snapping|Sigh|Breathing|Grunt|Whip|Bicycle bell|Bell|Jingle bell|Chime|Hammer|Sawing|Filing (rasp)|Sanding|Tools|Spray|Fill (with liquid)|Water|Drip|Trickle, dribble|Boing|Rattle|Rattle (instrument)|Maraca|Squeak|Creak|Arrow|Whack, thwack|Slap, smack|Chop|Chopping (food)|Biting|Chewing, mastication|Gears|Pulleys|Stir|Basketball bounce|Wood block|Splash, splatter|Shatter|Smash, crash|Bang|Clatter|Walk, footsteps|Shuffle")
EAT = S("Chewing, mastication|Biting|Crunch|Crushing|Crumpling, crinkling|Squish|Slosh|Liquid|Pour|Gurgling|Burping, eructation|Breathing|Sigh|Gasp|Cutlery, silverware|Dishes, pots, and pans|Glass|Chink, clink|Burst, pop|Fill (with liquid)|Trickle, dribble|Drip|Water|Rustle|Tearing|Stomach rumble|Plop|Splash, splatter|Snort|Sniff|Hiccup|Chopping (food)|Frying (food)|Sizzle|Boiling|Speech|Groan|Grunt|Male speech, man speaking|Female speech, woman speaking")
DOOR = S("Door|Slam|Sliding door|Knock|Squeak|Creak|Cupboard open or close|Drawer open or close|Thump, thud|Thunk|Bang|Mechanisms|Ratchet, pawl|Clang|Wood|Tick|Keys jangling|Chink, clink|Rattle|Scrape|Rub|Gears|Pulleys|Doorbell|Ding|Ding-dong|Whoosh, swoosh, swish|Power windows, electric windows|Hiss|Whir|Hum|Beep, bleep|Rumble|Clatter|Smash, crash|Breaking|Splinter|Crack|Bell")
ENGINE = S("Vehicle|Car|Engine|Idling|Accelerating, revving, vroom|Engine starting|Heavy engine (low frequency)|Medium engine (mid frequency)|Light engine (high frequency)|Truck|Bus|Motorcycle|Race car, auto racing|Engine knocking|Rumble|Boat, Water vehicle|Motorboat, speedboat|Helicopter|Aircraft|Fixed-wing aircraft, airplane|Jet engine|Propeller, airscrew|Train|Rail transport|Railroad car, train wagon|Ship|Sailboat, sailing ship|Rowboat, canoe, kayak|Whir|Hum|Mechanisms|Air brake|Traffic noise, roadway noise|Car passing by|Throbbing|Lawn mower|Vacuum cleaner|Waves, surf|Water|Ocean|Splash, splatter|Wind|Thunk|Thump, thud")
SIREN = S("Siren|Police car (siren)|Ambulance (siren)|Emergency vehicle|Civil defense siren|Fire alarm|Alarm|Car alarm|Smoke detector, smoke alarm|Fire engine, fire truck (siren)|Beep, bleep|Buzzer|Alarm clock|Reversing beeps|Electronic tuner|Sine wave|Chirp tone|Pulse|Ping|Telephone bell ringing|Ringtone|Bell")
HORN = S("Vehicle horn, car horn, honking|Air horn, truck horn|Honk|Foghorn|Car alarm|Toot")
TOOLS = S("Sawing|Hammer|Tools|Power tool|Drill|Jackhammer|Chainsaw|Filing (rasp)|Sanding|Chop|Wood|Clang|Chink, clink|Scrape|Rub|Scratch|Mechanisms|Engine|Idling|Hum|Whir|Splinter|Crack|Breaking|Knock|Thunk|Whack, thwack|Ratchet, pawl|Gears|Thump, thud|Crunch|Rustle|Fire|Crackle|Burst, pop|Hiss|Sizzle|Ding|Bell|Anvil|Smash, crash|Clatter|Tap|Dental drill, dentist's drill|Sewing machine|Lawn mower|Vacuum cleaner|Blender")
DEVICE = S("Microwave oven|Beep, bleep|Hum|Mains hum|Ding|Ding-dong|Mechanisms|Door|Cupboard open or close|Whir|Buzz|Buzzer|Tick|Tick-tock|Clock|Alarm clock|Alarm|Cash register|Coin (dropping)|Thunk|Thump, thud|Clang|Printer|Typewriter|Computer keyboard|Typing|Telephone|Telephone bell ringing|Ringtone|Dial tone|Busy signal|Telephone dialing, DTMF|Sidetone|Television|Radio|Static|Speech|Music|White noise|Narration, monologue|Male speech, man speaking|Female speech, woman speaking|Electronic tuner|Sine wave|Chirp tone|Engine|Idling|Water|Spray|Hiss|Air conditioning|Mechanical fan|Blender|Hair dryer|Vacuum cleaner|Sewing machine|Camera|Single-lens reflex camera|Ratchet, pawl|Keys jangling|Chink, clink|Glass|Slam|Sliding door|Rattle|Pump (liquid)|Gears|Pulleys|Fire alarm|Smoke detector, smoke alarm|Ping|Pulse|Throbbing|Effects unit") | MUSIC
SCIFI = UI | S("Whoosh, swoosh, swish|Synthesizer|Sine wave|Electronic tuner|Hum|Static|Beep, bleep|Sonar|Theremin|Explosion|Boom|Rumble|Wind|Effects unit|Whir|Zing|Pulse|Throbbing|Mains hum|Buzz|Hiss|Steam|Fire|Crackle|Thunder|Electric shaver, electric razor|Jet engine|Aircraft|Helicopter|Mechanisms|Gears")
MEDICAL = UI | FOLEY | S("Heart sounds, heartbeat|Heart murmur|Beep, bleep|Pulse|Ping|Sine wave|Electronic tuner|Chirp tone|Spray|Breathing|Gasp|Groan|Grunt|Sigh|Crack|Breaking|Liquid|Pour")
HORNBIKE = HORN | S("Bicycle bell|Bell|Jingle bell|Ding")

def tok_raw(b):
    b = re.sub(r'\(\d+\)', ' ', b)
    return [t for t in re.split(r'[^a-z]+', b) if t]

VOC = {k for k in W if len(k) >= 3}
def seg(t):
    if t in W:
        return [t]
    n = len(t); dp = [(0, [])] + [None] * n
    for i in range(1, n + 1):
        best = None
        for j in range(max(0, i - 24), i):
            if dp[j] is None:
                continue
            w = t[j:i]
            c = dp[j][0] + (1 if w in VOC else 10 * len(w) + 1)
            if best is None or c < best[0]:
                best = (c, dp[j][1] + [w])
        dp[i] = best
    out = []
    for w in dp[n][1]:  # รวมตัวอักษรที่ไม่รู้จักที่ติดกัน
        if w not in VOC and out and out[-1] not in VOC:
            out[-1] += w
        else:
            out.append(w)
    return out

def words_of(b):
    ws = []
    for t in tok_raw(b):
        ws += seg(t)
    return ws

def gl(w):
    return W.get(w) or W.get(w[:-1] if w.endswith('s') else '') or w

FOOT_ACT = {'step', 'steps', 'stp', 'land', 'hardland', 'scuff', 'trip', 'fall', 'jump'}
SURF = set("concrete metal grass dirt carpet wood hardwood glass tile gravel snow sand mud water leaves stone rock rocks largerock ledge bridge stairs ladder marsh cement marble bare beam bleacher branch brush cavegrounds chair clay cloth corpse debris deck deepsand deepsnow deepocean diamond fence fire flint generic grasspacked grate ice lawn linoleum mat pipe plank plexi plywood puddle roof rope sewer shallow shall shelter woodshelter hshelter shortgrass smallwood soil spring swamp synthetic thickforrest tree underwater unstableplank warehouse weed wetconcrete rocky cave robot feet large small".split())
ITEMV = ('get', 'draw', 'wear', 'remove', 'give', 'put', 'use', 'open', 'close', 'drop', 'insert', 'pegando', 'pegar', 'soltando', 'soltar', 'retirar', 'abrindo', 'abrir', 'abriu', 'fechando', 'fechar', 'puxando', 'usa')
GUNW = set("pistol revolver shotgun rifle handgun beretta berettam glock colt ruger saiga sig walther derringer magnum famas awp browning tinymg mg sks ump uzi frntassaultrifle machinegun macgun admingun rockgun gun gunfire gunload gunempty gunjammed gunfixed gunfix remgun ammo ammobox bullet suppressed silenciadorligado silenciadordesligado rajadaativada rajadadesativada artillery cannon cannonball cannonfire flamethrower taser laser ultralaser pistolempty rico unload descarregar projetilsoltar mk ls weapon arma weaponping".split())
EXPW = set("grenade gronade bomb timebomb wirebomb claymore claymoreremote explode explosion fexplo fexplode firework fireworks firecrackers firecracker explosiva explosivadraw mina destruiumina defuse bomblocate".split())
MELEEW = set("sword sabre spear axe hammer warhammer knife dagger club bat baseball baseballbat knuckles shovel scalpel lance boomerang paddle towel fists fist fistshit punch kick footswing armswing feethit shield escudo escudoquebrando dart arrow bow crossbow whip snowball bottle boddle balloon ball fight crowbar paddle".split())
ANIW = set("bear polarbear boar coyote lion leopard wolf snake rabit coelho horse horses cavalo cat cats hungrycats dog dogs chicken monkey elefent shark penguin crow coruja karga pato ducks ovelha rato eagle moth flies bug bugs bugbuz bughit birds bird hog phoenix insect relincho feedingducks summerbugs fly rosnando".split())
MONW = set("dragon dragonvoice giant zombie mutated osauro robot robo mega".split())
HUMW = set("social laugh risada cough coughing sigh yawn burp whistle snore gasp grunt groan grone scream hello kid kids kidpool people cheerfulpeople partycrowd crowd applause clap fingersnap peido xixi cagando vomit breath tired hurt pain death morrendo morreu diying surprised beijo bofetada shush discuss talking nurse person soldier itch throat clearing anger clenched teath sniff afogando npc npctalk effert stretch releaved escovando dentes lavando maos sentar levantar bodymove corpo caindo handwipe kiss voice died roncar pat sleeping sleepstart feet feetdraw".split())
DOORW = set("door doorclose dooropen doorloop doorsnd doorbreak heavydoor interiordoor shelterdoor porta portao tocandoporta campainha elevator elevatorloop elevador elevadorabre elevadorfecha catraca gate entrance entrandoapartamento saindoapartamento".split())
FIREW = set("fire fireburn fireplace hearth firestart fireout firelow firesettle fireroar forestfire forestfirewarn firemisc smoke flair flare".split())
WATERW = set("water agua drip dripping waterdrip splash bubbles underwater heavywater wateroverload waterzap faucet torneira musluk sink sinkstart sinkclose shower chuveiro toilet descarga encher garrafas regar molhando ensaboando caiuagua boxsplash waterflow stream streamlet waterfall ocean deepocean lake pond fountain drinkingfountain waves beach coastal harbor sprinkle geyser wet boiling".split())
WEAW = set("thunder thunderstorm lightning rain lightrain raininterior rainontent wind windindoors windandbirds windshakeystructure windchimes storm stormstart terremoto titlewave rockslide snowmelt".split())
AMBW = set("forest rainforest cliff mountain highmountain higharea desert winter night evening summernight sun sky space mars eerie haunted calm amb ambience nbmambience city citytraffic citybackground citywithtrain cafe diner lanchonete hospital library igreja park policestation schooloutside store room computerroomloop shelteramb woodshelteramb invasionamb spacesity farm arena cassino workshop tunnel interno distant landfill marinha peak cave chasm hshelter sewer rumble".split())
EATW = set("eat eatapple drink drinkbeer drinkcup drinkenergy drinkhealth drinkjuce comendo comida bebendo bebendoagua bebendoantidoto bebendococo bebendosuco comendococo mordendo beer cerveja cervejaabrindo juce sorvete pastel torresmo morango batatafrita chocolatecozinhado cacho uvas energydrink fry applecut".split())
FISHW = set("fish fishbite fishbreak fishcast fishcasted fishkill fishlocked fishlure fishreal fishspear fishsplash fishing molinete gancho colocandogancho tirandogancho lure peixem".split())
TOOLW = set("saw largesaw smallsaw sandpaper sandpaperlarge sandpapersmall makesandpaper carv carvlarge carvsmall stonecarv stonecarvcomplete forge axesharpen knifesharpen amolar treechop treehit treecrash chop cortando loopcortando moendo cavar cavarterra cavargelo cavandomina dig build repair flintstrike flintlight lighter lighterempty rfosforo fosforo glue closeglue arvorecaiu fazendoflecha amacandopalha papelfeito drill anvil quebra quebrando geloquebra gelovaiquebrar pisovaicair rochasrolando rochanacabeca rochanochao areiamovedica varrer limpando clean cleancup motosserra glasscut pa madeira".split())
DEVW = set("microwave microwavebattory microwaveempty fridge freezer oven fan drier generator generatoroff generatorstart gerador vending register telephone telefone phone phonelock television radio radiochannel radiooff radioon radiosend clock watch watchalarm laptop pc pcliga pcdesliga computer computererror computerloop computeroff computeron printer imprimindo keycard lock lockpick lockpicksuccess extintor extinguisher esteira ventalater cassetteplay cassettestop cassette arcade gasleak bell tocarsino tamboraldeia tocartrombeta crt desktop switch vent hum gravar opener".split())
SIRW = set("siren sirene alarm alarme alarmset alarmon alarmoff breakinalarm scamalarm".split())
SCIW = set("teleport teleporter teleportfail teleportstart teleportstop spell force orb power poweron poweroff invisibility invisibilitystart invisibilitystop warp radiated magnetico crystal cristal usacristal usapapironegro mana nano pulsar meteoro loopmeteoro rise risestart boost reanimation spaceship".split())
MEDW = set("bandaid bandaids antibiotic antibiotico antidoto injection medical medkit healthscan healthscancomplete healthscanstart healthscannstart ekg hospitalbipe bipe heartbeat bonefix boneheal bonebreak bonepain bleeding extrahealth ultrapotion poison poisonhit poisonstart poisonstop syringe pill drug".split())
UIW = set(k for k in W if re.match(r'^(dlg|fame|join|gnnum|account|newbie|onposition|ping|updating|timecheck|medalbutton|chime|notify|menu|inv|item|quest|level|nivel|achievement|complete|finish|coin|moeda|money|purchase|comprou|comprarmusica|falhacompra|spend|points|auction|bid|cancelbid|team|chat|groupchat|admchat|chatadm|msgadm|admin|dev|isdev|ultradev|login|logo|loading|online|offline|onafk|offafk|update|error|erro|confirmation|warning|warn|storewarning|welcome|motd|newmotd|wp|beacon|track|loctrack|compass|bussula|map|sonar|camera|buffer|key|type|write|clipcopy|volume|toggle|pk|safezone|speedhack|reboot|dice|dado|card|carta|roleta|embaralhando|criandobaralho|event|joinevent|leaveevent|bigevent|contagem|congelarjogo|descongelarjogo|ganhou|errou|success|fail|select|navigate|tabswitch|found|lost|searching|looking|lookaround|lookon|lookoff|north|south|east|west|stat|deathstat|energystat|healthstat|hungerstat|thirststat|playerstats|hpfull|appear|attention|important|notice|alert|personalert|signbeep|signreturn|gamestart|gamestop|gamedoor|noitem|noteread|notekill|newnote|lostconnection|exitsrv|progress|refresh|record|received|receive|sent|status|mode|active|disable|toggle|favor|message|text|voicecommand|dingding|pingping|packman|startrek|bigbang|swoosh|woosh|beepup|beep|autonotify|code|ativad|desliga|liga|confirm|cancel|delete|perfecte|try|order|bitcoin|insertdollar|credit|medalha|ouro|gold|golden|spawn|unspawn|hello|teleport)', k))
UIW |= {'on', 'off', 'von', 'voff', 'gn', 'gnstart', 'gnfinished', 'gnnumtaken', 'gnpub', 'gnsubmitted', 'trumpet', 'died', 'appear', 'disappear', 'misc'} - {'misc'}
VEH_RE = re.compile(r'^(dogan_slx|police_car|ford_|bmv_|vehicle_|truck(_|\d|$)|sail_boats|sailattach|lancha|helicopt|helecopter|aircraft|armored_tank|spaceship|quad|trem(\d|_|$)|train|drone|motor|tank(fire|x)|incomingboat|outgoingboat|barcomovendo|bike|piscapisca|buzina|horn\d*$|car_|delivery|parachute)')
HITW = set("hit impact ehit hithead kill bloody slice handslice throw throwing apanhando bater rico sandbag destroy destruindo destruiu star".split())
ITEMW = set("chest chestopen pack packopen shipmentopen presente pulseiradraw roupa rope umbrella guardachuva hammock napkin skin snareset snaresnap whistleshake virandopapel rasgandopapel equipec portaarmas rbau garbage garbagecollect trash table desk stand tie flag flagpole gift giftoff gifton pacote sementes plantarsementes arrancou raiz shelter storage comp healthbox box".split())
UNNAMED = {'misc', 'trop', 'dream', 'baseext', 'baseint', 'lolmisc', 'lol'}

CATS = [  # รหัส ชื่อไทย
    ('unnamed', 'ชื่อไม่บอกว่าเป็นเสียงอะไร'), ('music', 'ดนตรี'), ('vehicle', 'ยานพาหนะ'), ('eat', 'กินและดื่ม'),
    ('foot', 'เสียงเท้า'), ('wall', 'ชนผนังหรือสิ่งกีดขวาง'), ('item', 'หยิบ ใช้ สวม ถอด เปิดปิดสิ่งของ'),
    ('gun', 'ปืนและกระสุน'), ('explosive', 'ระเบิด'), ('melee', 'อาวุธประชิด ธนู ขว้างปา ต่อยเตะ'),
    ('animal', 'สัตว์'), ('monster', 'อสูร สัตว์ประหลาด และหุ่นยนต์'), ('human', 'เสียงคน'),
    ('door', 'ประตู ประตูรั้ว และลิฟต์'), ('fire', 'ไฟ'), ('water', 'น้ำและของเหลว'), ('weather', 'ฝน ฟ้า ลม และภัยธรรมชาติ'),
    ('ambience', 'บรรยากาศสถานที่'), ('fishing', 'ตกปลา'), ('tool', 'เครื่องมือ งานช่าง ขุด ตัด'),
    ('device', 'เครื่องใช้และอุปกรณ์'), ('siren', 'ไซเรนและสัญญาณเตือน'), ('scifi', 'ไซไฟ เวทมนตร์ เคลื่อนย้าย'),
    ('medical', 'การแพทย์ ยา และสถานะร่างกาย'), ('ui', 'เสียงระบบเกม เมนู แจ้งเตือน'), ('other', 'อื่นๆ ตามชื่อ'),
    ('nonaudio', 'ไม่ใช่ไฟล์เสียง')]
CATN = dict(CATS)

def hit(ws, st):
    return any(w in st for w in ws)

def classify(b, ws):
    b0 = re.sub(r'^[\d_ ]+', '', b)
    """คืน (หมวดที่แสดง, ชุดป้ายที่คาด) ชุดป้ายที่คาด = รวมของทุกหมวดที่คำในชื่อเข้าข่าย (ชื่อผสมไม่ถูกตัดสินว่าไม่ตรงเกินจริง)"""
    letters = [w for w in ws if len(w) > 1]
    if not letters or all(w in UNNAMED for w in letters):
        return 'unnamed', None
    m = []  # (หมวด, ชุดคาด)
    if 'music' in b or hit(ws, {'musicepic', 'lolmusic', 'menumus', 'lolmenumus', 'safezonemusic', 'updatemusic', 'comprarmusica', 'marchacasar', 'tamboraldeia', 'tocartrombeta'}):
        m.append(('music', MUSIC))
    if VEH_RE.match(b):
        e = set(ENGINE)
        if hit(ws, {'siren', 'sirene'}): e = SIREN
        elif hit(ws, {'horn', 'buzina'}) or b.startswith('buzina'): e = HORNBIKE if ('bike' in b or 'buzina' in b) else HORN
        elif hit(ws, {'door', 'doorclose', 'dooropen'}): e = DOOR
        elif hit(ws, {'brake'}): e = S("Air brake|Skidding|Tire squeal|Squeal|Squeak|Hiss|Mechanisms|Thunk|Clunk") | ENGINE
        elif hit(ws, {'refuel', 'fuel', 'fill'}): e = WATER | MECH
        elif hit(ws, {'lowfuel', 'lowhealth', 'nofuel'}): e = UI | SIREN | ENGINE
        elif hit(ws, {'turn', 'piscapisca'}): e = MECH | UI | ENGINE
        elif hit(ws, {'die', 'diedist', 'kill', 'hit', 'fire', 'impact', 'crash', 'explode', 'destroy', 'shot', 'shoot', 'weapon', 'arma', 'helicopteroarma', 'power'}): e = EXPLO | HIT | GUN | ENGINE
        elif hit(ws, {'get', 'enter', 'exit', 'leave', 'attach', 'open', 'close', 'drop'}): e = DOOR | FOLEY | ENGINE | WEATHER
        elif hit(ws, {'spawn', 'unspawn', 'command'}): e = ENGINE | UI | HUMAN
        if b.startswith('bike'): e = e | FOOT | HORNBIKE | MECH | S("Skateboard|Bicycle bell|Smash, crash|Squeal")
        if b.startswith(('delivery', 'parachute', 'sailattach')): e = e | FOLEY | UI | WEATHER | SCIFI
        m.append(('vehicle', e))
    if (b.startswith(('eat', 'drink', 'comendo', 'bebendo', 'mordendo')) or hit(ws, EATW)):
        m.append(('eat', EAT))
    if hit(ws, FOOT_ACT) and (hit(ws, SURF) or ws[0] in FOOT_ACT) and not hit(ws, {'dice', 'diceland', 'waterfall', 'landfill', 'falling'}):
        m.append(('foot', FOOT | (ANIMAL if hit(ws, ANIW) else set()) | (HUMAN if not hit(ws, SURF) else set())))
    if b.startswith('wall') and not b.startswith('wallet'):
        m.append(('wall', WALL))
    if hit(ws, {'teddy'}):
        m.append(('item', FOLEY | MUSIC | HUMAN | UI))
    if b0.startswith(ITEMV) and not b0.startswith(('takeoff', 'opener', 'openwater_boddle')):
        m.append(('item', FOLEY | DOOR | EAT))
    elif b.startswith('openwater_boddle'):
        m.append(('item', FOLEY | WATER))
    gunlike = hit(ws, GUNW) or ('python' in ws and 'colt' in ws) or ('bullet' in b) or hit(ws, {'shoot', 'shot'})
    if gunlike:
        if hit(ws, {'hit', 'impact', 'rico', 'headshot', 'wall', 'body', 'bullet'}) or 'bullet' in b: e = HIT | GUN
        elif hit(ws, {'draw', 'reload', 'load', 'unload', 'empty', 'jammed', 'fix', 'fixed', 'gunfix', 'gunfixed', 'pump', 'get', 'drop', 'remgun', 'gunload', 'gunempty', 'gunjammed', 'pistolempty', 'silenciadorligado', 'silenciadordesligado', 'rajadaativada', 'rajadadesativada', 'ammobox', 'ammo'}): e = MECH | FOLEY | GUN
        else: e = GUN | HIT
        if hit(ws, {'flamethrower'}): e = e | FIRE
        if hit(ws, {'laser', 'ultralaser', 'taser'}): e = e | SCIFI
        m.append(('gun', e))
    if hit(ws, EXPW):
        m.append(('explosive', EXPLO | MECH | HIT))
    if hit(ws, MELEEW):
        if hit(ws, {'draw', 'load', 'empty', 'unload', 'sharpen', 'wield', 'unwield', 'on', 'off', 'get', 'reload', 'axesharpen', 'knifesharpen'}): e = MECH | FOLEY | SWING
        else: e = SWING | HIT | HUMAN
        m.append(('melee', e))
    if (hit(ws, ANIW) or ('python' in ws and 'snake' in ws)) and 'teddy' not in ws:
        e = set(ANIMAL)
        if 'elefent' in ws: e |= S("Trumpet|Brass instrument|Wind instrument, woodwind instrument")
        if hit(ws, {'attack', 'bater', 'apanhando', 'hit', 'bash', 'eat', 'sneak', 'swim', 'miss', 'coice', 'andando', 'step', 'kill', 'death', 'die', 'morreu', 'stun', 'neutralize', 'bughit'}): e |= HIT | SWING | FOOT | WATER
        m.append(('animal', e | NATURE))
    if hit(ws, MONW):
        m.append(('monster', MONSTER | HIT | SWING | FOOT | (MECH | SCIFI if hit(ws, {'robot', 'robo'}) else set())))
    if hit(ws, HUMW) and not hit(ws, {'dragonvoice', 'voicecommand'}):
        m.append(('human', HUMAN | (WATER | S("Toothbrush") if hit(ws, {'afogando', 'lavando', 'escovando', 'xixi', 'cagando', 'peido'}) else set()) | (FOLEY if hit(ws, {'bodymove', 'handwipe', 'stretch', 'sentar', 'levantar', 'corpo', 'caindo', 'escovando'}) else set()) | (HIT if hit(ws, {'bofetada', 'hurt', 'pain', 'death', 'died'}) else set())))
    if hit(ws, DOORW):
        m.append(('door', DOOR | (FOLEY if 'gamedoor' in ws else set())))
    if hit(ws, FIREW):
        m.append(('fire', FIRE | (HIT if 'hit' in ws else set())))
    if hit(ws, WATERW):
        m.append(('water', WATER | (FOOT if hit(ws, FOOT_ACT) else set()) | (HUMAN if hit(ws, {'molhando', 'ensaboando'}) else set())))
    if hit(ws, WEAW):
        m.append(('weather', WEATHER | (HIT | EXPLO if hit(ws, {'rockslide', 'titlewave', 'terremoto', 'lightning'}) else set()) | (SIREN | UI if 'warn' in ws else set())))
    if hit(ws, AMBW):
        m.append(('ambience', NATURE | CITY | MUSIC | AMB_OK | WATER | WEATHER | DEVICE))
    if hit(ws, FISHW):
        m.append(('fishing', FOLEY | WATER | SWING | MECH))
    if hit(ws, TOOLW):
        m.append(('tool', TOOLS | FOLEY | FIRE | WATER | HIT))
    if hit(ws, DEVW) or ('cash' in ws and 'register' in ws):
        m.append(('device', DEVICE | FOLEY | UI))
    if hit(ws, SIRW):
        m.append(('siren', SIREN | UI))
    if hit(ws, SCIW):
        m.append(('scifi', SCIFI))
    if hit(ws, MEDW):
        m.append(('medical', MEDICAL))
    if hit(ws, UIW):
        m.append(('ui', UI | HUMAN | FOLEY))
    if not m and hit(ws, HITW):
        m.append(('melee', SWING | HIT | HUMAN | EXPLO | GUN))
    if not m and (hit(ws, ITEMW) or b0.startswith(('fill', 'find', 'can_opener', 'drag'))):
        m.append(('item', FOLEY | DOOR | EAT | WEATHER))
    if 'paddle' in ws:
        m.append(('vehicle', S("Boat, Water vehicle|Rowboat, canoe, kayak|Water|Splash, splatter|Slosh|Liquid|Gurgling|Sailboat, sailing ship|Vehicle")))
    if not m:
        return 'other', None
    e = set()
    for _, x in m:
        e |= x
    return m[0][0], e

def gloss(b, ws, cat):
    letters = [w for w in ws if not w.isdigit()]
    if cat == 'foot':
        act = [w for w in ws if w in FOOT_ACT]
        sur = [w for w in ws if w not in FOOT_ACT and len(w) > 1]
        a = W.get(act[0], act[0]) if act else ''
        return 'เสียงเท้า ' + a + (' บน' + ' '.join(gl(w) for w in sur) if sur else '')
    if cat == 'wall':
        rest = [w for w in ws if w not in ('wall', 'walls') and len(w) > 1]
        return 'ชนผนังหรือสิ่งกีดขวาง' + (' ' + ' '.join(gl(w) for w in rest) if rest else '')
    out = []
    for w in letters:
        if len(w) == 1 and w not in ('m', 'f'):
            continue
        g = gl(w)
        if not out or out[-1] != g:
            out.append(g)
    return ' '.join(out)

def pct(p):
    return str(int(round(p * 100))) + '%'

def prior(top):
    """ผลแบบที่โมเดลให้เมื่อแทบไม่ได้ยินอะไร (ทดสอบแล้ว: ก้าวเท้าสั้นครึ่งวินาทีเติมเงียบถึง 1 วินาที ได้ดนตรี 13 ถึง 14% คนพูด 4% ยานพาหนะ 2% ทุกไฟล์)"""
    d = dict(top)
    return top[0][0] == 'Music' and top[0][1] < 0.17 and d.get('Speech', 0) < 0.06 and len(top) > 1 and top[1][0] in ('Speech', 'Vehicle', 'Inside, small room', 'Silence')

def heard(top, cat):
    if prior(top):
        return 'ฟังไม่ออก (เสียงสั้นเกินกว่าที่โมเดลจำแนกได้ ผลเท่ากับตอนไม่มีเสียง)', -1.0
    ok_generic = (cat == 'ambience')
    info = [(l, p) for l, p in top if l not in GENERIC or ok_generic]
    sel = [(l, p) for l, p in info if p >= 0.1][:3] or info[:1]
    if not sel:
        l, p = top[0]
        return 'ไม่ชัด: ' + TH.get(l, l) + ' ' + pct(p), 0.0
    return ', '.join(TH.get(l, l) + ' ' + pct(p) for l, p in sel), sel[0][1]

def main(src, dst):
    M = [json.loads(l) for l in open(os.path.join(src, 'measure.jsonl'), encoding='utf8')]
    T = {}
    for l in open(os.path.join(src, 'tags.jsonl'), encoding='utf8'):
        r = json.loads(l); T[r['f']] = r
    # ไฟล์ซ้ำทุกไบต์
    G = collections.defaultdict(list)
    for r in M:
        G[r['md5']].append(r['f'])
    # เสียงเหมือนกัน (ลายเสียงตรงกันเกือบสมบูรณ์ ยาวเท่ากัน แต่ไบต์ต่างกัน)
    MI = {r['f']: r for r in M}
    if not os.path.exists(os.path.join(src, 'fp.npy')):
        fp = np.zeros((0, 1), np.float32); fn = []  # ไม่มีลายเสียง (ไฟล์ใหญ่ 10 MB ไม่เก็บในคลังโค้ด) ข้ามการหาเสียงเหมือนกัน
    else:
        fp = np.load(os.path.join(src, 'fp.npy')); fn = json.load(open(os.path.join(src, 'fp_names.json'), encoding='utf8'))
    keep = [i for i, n in enumerate(fn) if MI[n].get('rms_db', -99) > -60]
    F = fp[keep]; NM = [fn[i] for i in keep]
    SIM = collections.defaultdict(list)
    for s0 in range(0, len(F) if len(F) else 0, 1024):
        blk = F[s0:s0 + 1024] @ F.T
        ii, jj = np.where(blk >= 0.995)
        for i, j in zip(ii, jj):
            a, c = NM[s0 + i], NM[j]
            if a == c or MI[a]['md5'] == MI[c]['md5']:
                continue
            da, dc = MI[a]['dur'], MI[c]['dur']
            if abs(da - dc) <= 0.05 * max(da, dc, 0.1):
                SIM[a].append(c)
    rows = []; summ = collections.defaultdict(collections.Counter); mism = collections.defaultdict(list)
    for k, r in enumerate(sorted(M, key=lambda r: r['f'].lower()), 1):
        f = r['f']; b = re.sub(r'(\.(ogg|wav|mp3|txt|ini))+$', '', f.lower())
        ws = words_of(b)
        if r.get('ext') in ('txt', 'ini'):
            cat, E = 'nonaudio', None
        else:
            cat, E = classify(b, ws)
        g = gloss(b, ws, cat) if cat not in ('nonaudio',) else 'ไฟล์ข้อความของชุด ไม่ใช่เสียง'
        t = T.get(f)
        note = []; ok = []; v = ''
        dur = r.get('dur') or 0.0
        if cat == 'nonaudio':
            hd, v = '-', 'ไม่ใช่ไฟล์เสียง'
        elif not t or 'top' not in t:
            pk = r.get('peak') or 0
            hd = 'ไม่ได้ฟัง (สั้นหรือเงียบเกินกว่าที่โมเดลฟังได้)'
            v = 'สั้นหรือเงียบเกินฟัง'
            note.append('เงียบสนิท' if pk < 1e-4 else ('สั้น ' + str(round(dur, 3)) + ' วินาที'))
        else:
            top = [(l, p) for l, p in t['top']]
            hd, p0 = heard(top, cat)
            if p0 < 0:
                v = 'โมเดลฟังไม่ออก'
            elif E is None:
                v = 'ไม่มีเกณฑ์เทียบ (ชื่อไม่บอกประเภท)' if cat in ('unnamed', 'other') else 'ไม่มีเกณฑ์เทียบ'
            else:
                ok = sorted([(p, l) for l, p in top if p >= 0.05 and l in E and (l not in GENERIC or cat == 'ambience')], reverse=True)
                if ok and (ok[0][0] >= 0.2 or (ok[0][0] >= 0.1 and ok[0][0] >= 0.5 * p0)):
                    v = 'ตรงกับชื่อ'
                elif ok:
                    v = 'ตรงบางส่วน (มั่นใจต่ำ)'
                elif p0 >= 0.2:
                    v = 'ไม่ตรงกับชื่อ'
                else:
                    v = 'ไม่แน่ชัด'
        if t and 'top' in t and v.startswith('ตรง') and E is not None:
            q = ok[0]
            if not hd.startswith(TH.get(q[1], q[1])):
                note.append('ป้ายที่ตรงกับชื่อ: ' + TH.get(q[1], q[1]) + ' ' + pct(q[0]))
        if (r.get('peak') or 0) > 1.05:
            note.append('ยอดคลื่นเกินเต็มสเกล (ค่าสูงสุด %.2f)' % r['peak'])
        if (r.get('rms_db') or 0) < -50 and cat != 'nonaudio' and t and 'top' in t:
            note.append('เบามาก')
        if t and 'top' in t and prior(t['top']) and r.get('hits'):
            note.append('เป็นเสียงสั้น กระทบ ' + str(r['hits']) + ' ครั้ง ความถี่กลางราว ' + str(int(r.get('cent') or 0)) + ' เฮิรตซ์')
        elif cat in ('foot', 'wall') and r.get('hits'):
            note.append('กระทบ ' + str(r['hits']) + ' ครั้ง')
        if dur > 60:
            note.append('ยาว ' + str(round(dur / 60, 1)) + ' นาที')
        dup = [x for x in G[r['md5']] if x != f]
        sim = sorted(set(SIM.get(f, [])))
        cell = lambda L: (', '.join(L[:3]) + (' และอีก ' + str(len(L) - 3) + ' ไฟล์' if len(L) > 3 else '')) if L else '-'
        rows.append([str(k), f, ('%.2f' % dur) if cat != 'nonaudio' else '-', str(r.get('ch') or '-'), CATN[cat], g or '-', hd, v, cell(dup), cell(sim), '; '.join(note) or '-'])
        summ[cat][v] += 1
        if v == 'ไม่ตรงกับชื่อ':
            mism[cat].append((f, g, hd))
    os.makedirs(dst, exist_ok=True)
    hdr = ['ลำดับ', 'ชื่อไฟล์', 'ยาว (วินาที)', 'ช่องเสียง', 'หมวดตามชื่อ', 'ชื่อบอกว่า', 'ได้ยินจริง (โมเดลฟัง ความมั่นใจ)', 'ผลเทียบชื่อกับเสียง', 'ไฟล์ซ้ำทุกไบต์', 'เสียงเหมือนกัน (ไบต์ต่าง)', 'หมายเหตุ']
    with open(os.path.join(dst, 'catalog.tsv'), 'w', encoding='utf8') as o:
        o.write('\t'.join(hdr) + '\n')
        for x in rows:
            o.write('\t'.join(c.replace('\t', ' ') for c in x) + '\n')
    tot = collections.Counter()
    for c in summ:
        tot.update(summ[c])
    V = ['ตรงกับชื่อ', 'ตรงบางส่วน (มั่นใจต่ำ)', 'ไม่ตรงกับชื่อ', 'ไม่แน่ชัด', 'โมเดลฟังไม่ออก', 'ไม่มีเกณฑ์เทียบ (ชื่อไม่บอกประเภท)', 'ไม่มีเกณฑ์เทียบ', 'สั้นหรือเงียบเกินฟัง', 'ไม่ใช่ไฟล์เสียง']
    L = ['# บัญชีเสียงชุด Life In Nature ทุกไฟล์ (%d ไฟล์)' % len(rows), '',
         'ไฟล์เต็ม: catalog.tsv (บรรทัดละไฟล์ คั่นด้วยแท็บ) สร้างด้วย build_catalog.py จาก measure.jsonl และ tags.jsonl', '',
         '## วิธีตรวจ', '',
         '- ได้ยินจริง: ฟังทุกไฟล์ด้วยโมเดลจำแนกเสียง PANNs CNN14 (ฝึกจากคลิปเสียง AudioSet 527 ป้าย) เก็บป้าย 5 อันดับแรกพร้อมความมั่นใจ ไม่ใช่หูคน',
         '- ชื่อบอกว่า: แปลคำในชื่อไฟล์ตามพจนานุกรม gloss_th.py คำที่กำกวมเขียนกำกับว่ากำกวม ไม่เดา',
         '- ตรงบางส่วน = ได้ยินเสียงประเภทที่ชื่อบอก แต่ความมั่นใจต่ำ (ต่ำกว่า 10% หรือต่ำกว่าครึ่งของเสียงหลักที่ได้ยิน)',
         '- ผลเทียบ: ตรงกับชื่อ = เสียงที่ได้ยินอยู่ในประเภทที่ชื่อบอก / ไม่ตรงกับชื่อ = ได้ยินชัดเป็นอย่างอื่น ต้องฟังด้วยหูก่อนใช้ / ไม่แน่ชัด = โมเดลไม่มั่นใจ / โมเดลฟังไม่ออก = เสียงสั้นเกิน (ส่วนใหญ่เป็นก้าวเท้าครึ่งวินาที) ผลเท่ากับตอนไม่มีเสียง ต้องใช้หูฟัง',
         '- เสียงเท้าและชนผนังบอกจำนวนครั้งที่กระทบในหมายเหตุ (กฎเกม: เสียงเท้าหนึ่งไฟล์ต้องเป็นก้าวเดียว)',
         '- ไฟล์ซ้ำทุกไบต์ใช้รหัส md5 ส่วนเสียงเหมือนกันใช้ลายเสียง (ความคล้ายอย่างน้อย 0.995 ยาวต่างกันไม่เกิน 5%)', '',
         '## ผลรวม', '']
    for v in V:
        if tot[v]:
            L.append('- %s: %d ไฟล์' % (v, tot[v]))
    L += ['', '## แยกตามหมวดตามชื่อ', '', '| หมวด | ไฟล์ | ตรง | ตรงบางส่วน | ไม่ตรง | ไม่แน่ชัด | ฟังไม่ออก | อื่น |', '|---|---|---|---|---|---|---|---|']
    for c, n in CATS:
        if summ[c]:
            s = summ[c]; a = sum(s.values())
            k5 = ['ตรงกับชื่อ', 'ตรงบางส่วน (มั่นใจต่ำ)', 'ไม่ตรงกับชื่อ', 'ไม่แน่ชัด', 'โมเดลฟังไม่ออก']
            L.append('| %s | %d | %s | %d |' % (n, a, ' | '.join(str(s[x]) for x in k5), a - sum(s[x] for x in k5)))
    L += ['', '## ไฟล์ที่ชื่อกับเสียงไม่ตรงกัน (ต้องฟังด้วยหูก่อนใช้)', '']
    for c, n in CATS:
        if mism[c]:
            L += ['### %s (%d ไฟล์)' % (n, len(mism[c])), '']
            for f, g, hd in mism[c]:
                L.append('- %s ชื่อบอกว่า %s ได้ยินเป็น %s' % (f, g, hd))
            L.append('')
    dd = [x for x in G.values() if len(x) > 1]
    L += ['## ไฟล์ซ้ำทุกไบต์', '', 'มี %d กลุ่ม รวม %d ไฟล์ (ใช้ไฟล์ใดไฟล์หนึ่งของกลุ่มก็ได้เสียงเดียวกัน)' % (len(dd), sum(len(x) for x in dd)), '']
    with open(os.path.join(dst, 'summary.md'), 'w', encoding='utf8') as o:
        o.write('\n'.join(L) + '\n')
    print(json.dumps({'rows': len(rows), 'tot': tot, 'mism': {c: len(v) for c, v in mism.items()}, 'dupgroups': len(dd), 'simfiles': len(SIM)}, ensure_ascii=False))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
