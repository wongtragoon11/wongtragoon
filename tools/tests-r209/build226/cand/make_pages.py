#!/usr/bin/env python3
"""Make audition pages 11 (walking) and 12 (bumping) as folders: index.html + a/*.mp3, and a map for the team.
Usage: python3 -I scripts/make_pages.py <cand_dir> <out_dir>"""
import sys, os, re, json, html, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import topics as TP
CD, OD = sys.argv[1:3]
C = json.load(open(os.path.join(CD, 'cand.json'), encoding='utf8')); SETS, BUMPS = C['sets'], C['bumps']
E = html.escape
BAD = re.compile(r'life\s*in\s*nature|blood_?killer|survive\s*the\s*wild|cafe\s*tycoon|นิยาย|undefined|NaN', re.I)
def glob_ids(pat, pool):
    rx = re.compile('^' + re.escape(pat).replace(r'\*', r'\d*') + '$')
    return [i for i in pool if rx.match(i)]
# ---------- walking ----------
FAMW = {}
for k, s in SETS.items():
    if s['mat'] != 'cur': FAMW.setdefault(s['mat'], []).append(k)
for m in FAMW: FAMW[m].sort(key=lambda k: SETS[k]['var'])
def wlab(k):
    s = SETS[k]; fam = FAMW[s['mat']]
    return TP.FAM_W[s['mat']] + (' แบบ %d' % (fam.index(k) + 1) if len(fam) > 1 else '')
# ---------- bumping ----------
BORDER = []; BTH = {}
for th, ids in TP.FAM_B:
    av = [i for i in ids if i in BUMPS]
    for n, i in enumerate(av): BTH[i] = th + (' แบบ %d' % (n + 1) if len(av) > 1 else ''); BORDER.append(i)
missing = [i for th, ids in TP.FAM_B for i in ids if i not in BUMPS]
def page(kind):
    if kind == 'w':
        no, key, title_s = 11, 'b11', 'เลือกเสียงชุดที่ 11 เสียงเดินทุกพื้นที่ในกรุงเทพฯ'
        T = []
        for tid, title, cur, mats in TP.WALK:
            opts = [(0, 'cur_' + cur, 'เสียงเดิมที่ใช้อยู่ตอนนี้ (' + TP.CUR_W[cur] + ')', 'a/w_cur_%s.mp3' % cur)]
            for m in mats:
                for k in FAMW.get(m, []):
                    opts.append((len(opts), k, wlab(k), 'a/w_%s.mp3' % k))
            T.append((tid, title, opts))
    else:
        no, key, title_s = 12, 'b12', 'เลือกเสียงชุดที่ 12 เสียงชนทุกสิ่งในกรุงเทพฯ'
        T = []
        for tid, title, pats in TP.BUMP:
            opts = [(0, 'cur_mwbump', 'เสียงเดิมที่ใช้อยู่ตอนนี้ (เสียงชนเดียวกันทุกอย่าง)', 'a/cur_mwbump.mp3')]; seen = set()
            for p in pats:
                for i in glob_ids(p, BORDER):
                    if i in seen: continue
                    seen.add(i); opts.append((len(opts), i, BTH[i], 'a/%s.mp3' % i))
            T.append((tid, title, opts))
    return no, key, title_s, T
CSS = (":root{color-scheme:light dark;--bg:light-dark(#fbf8f1,#14110d);--ink:light-dark(#1d1a16,#f1ebdf);--line:light-dark(#d9d0bd,#3a3227);--acc:light-dark(#9a3b12,#ffa36b);--box:light-dark(#ffffff,#221d17)}"
       ":root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}"
       "body{margin:0 auto;max-width:820px;padding:16px;background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,sans-serif;overflow-x:clip}"
       "h1{font-size:clamp(26px,5vw,38px);line-height:1.1;margin:.3em 0 .4em}h2{font-size:20px;margin:1.6em 0 .4em;padding-top:.8em;border-top:1px solid var(--line)}"
       ".st{font-weight:400;color:var(--acc)}fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}"
       ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}"
       "label{display:flex;align-items:center;gap:8px;min-height:44px;padding:.35em .9em;border:2px solid var(--line);border-radius:10px;background:var(--box);cursor:pointer}"
       "label:has(input:checked){border-color:var(--acc);font-weight:600}input[type=radio]{width:22px;height:22px;accent-color:var(--acc)}"
       "button{font:inherit;min-height:44px;padding:.55em 1em;margin:.25em .35em .25em 0;border:2px solid var(--acc);border-radius:10px;background:var(--box);color:var(--ink);cursor:pointer}"
       ":focus-visible{outline:3px solid var(--acc);outline-offset:2px}#warn{color:var(--acc);font-weight:600}"
       "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}")
JS = r'''{const LS="__LS__",DOC="__DOC__",FS=[...document.querySelectorAll("fieldset[data-k]")];let a=null,C={},doc=null,busy=false,again=false;
const stop=()=>{if(a){try{a.pause()}catch(e){}a=null}};const st=t=>{document.getElementById("save").textContent=t};
const lab=(f,v)=>{const i=f.querySelector('input[value="'+v+'"]');return i&&i.parentElement?i.parentElement.textContent.trim():"ตัวเลือก "+v};
const sumText=()=>FS.map(f=>f.dataset.t+": "+(C[f.dataset.k]!=null?lab(f,C[f.dataset.k]):"ยังไม่ได้เลือก")).join(" / ");
const render=()=>{let n=0;FS.forEach(f=>{const k=f.dataset.k,v=C[k],s=document.querySelector('.st[data-k="'+k+'"]');if(v!=null)n++;if(s)s.textContent=v!=null?"(เลือกแล้ว "+lab(f,v)+")":"(ยังไม่ได้เลือก)"});
document.getElementById("sum").textContent="เลือกแล้ว "+n+" จาก "+FS.length+" หัวข้อ: "+sumText();
const own={};FS.forEach(f=>{const v=C[f.dataset.k];if(v==null||v===0)return;const i=f.querySelector('input[value="'+v+'"]');if(i)(own[i.dataset.f]=own[i.dataset.f]||[]).push(f.dataset.t)});
const d=Object.values(own).filter(x=>x.length>1).map(x=>x.join(" กับ "));
document.getElementById("warn").textContent=d.length?"หัวข้อที่เลือกเสียงเดียวกัน ใช้ร่วมกันได้ถ้าเป็นวัสดุเดียวกัน ถ้าไม่ได้ตั้งใจให้เปลี่ยนหัวข้อใดหัวข้อหนึ่ง: "+d.join(" / "):""};
const apply=()=>FS.forEach(f=>{const v=C[f.dataset.k];f.querySelectorAll("input").forEach(i=>{i.checked=v!=null&&+i.value===v})});
const dbSave=async()=>{if(!doc)return;if(busy){again=true;return}busy=true;try{await doc.set(Object.assign({},C,{t:Date.now()}));st("บันทึกคำตอบไว้ให้ผมอ่านแล้ว")}catch(e){st("บันทึกให้ผมอ่านไม่สำเร็จ หน้านี้ยังจำไว้ในเครื่องนี้ กดคัดลอกสรุปแล้ววางส่งให้ผมแทนได้")}busy=false;if(again){again=false;dbSave()}};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(C))}catch(e){}dbSave()};
document.getElementById("stop").addEventListener("click",stop);document.addEventListener("keydown",e=>{if(e.key==="Escape")stop()});
document.querySelectorAll("input[type=radio]").forEach(r=>r.addEventListener("click",()=>{stop();try{a=new Audio(r.dataset.a);const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}const v=+r.value;if(C[r.name]!==v){C[r.name]=v;render();save()}}));
document.getElementById("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(sumText());st("คัดลอกสรุปแล้ว")}catch(e){st("คัดลอกไม่ได้ อ่านสรุปจากหัวข้อนี้แทนได้")}});
try{const x=JSON.parse(localStorage.getItem(LS)||"{}");if(x&&typeof x==="object")Object.keys(x).forEach(k=>{if(typeof x[k]==="number"&&FS.some(f=>f.dataset.k===k))C[k]=x[k]})}catch(e){}apply();render();
(async()=>{try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use("db");if(!db)return;const d0=db.doc(DOC);let done=false;const tm=setTimeout(()=>{if(!done)st("ยังเชื่อมที่เก็บคำตอบไม่ได้ หน้านี้จำไว้ในเครื่องนี้ไปก่อน")},10000);const s=await d0.get();done=true;clearTimeout(tm);doc=d0;if(s.exists){const d=Object.assign({},s.data());delete d.t;FS.forEach(f=>{const k=f.dataset.k;if(C[k]==null&&typeof d[k]==="number")C[k]=d[k]});apply();render()}if(Object.keys(C).length)dbSave()}catch(e){}})()}'''
def build(kind):
    no, key, title_s, T = page(kind)
    out = os.path.join(OD, 'p%d' % no); shutil.rmtree(out, ignore_errors=True); os.makedirs(out + '/a')
    nopt = sum(len(o) for _, _, o in T)
    if kind == 'w':
        intro = ['มี %d หัวข้อ หนึ่งหัวข้อคือพื้นหนึ่งพื้นที่ในย่านรื่นรมย์ กรุงเทพมหานคร ครบทุกช่องที่เดินได้ในแผนที่ ผมตรวจด้วยโปรแกรมแล้วว่าทุกช่องที่เดินได้อยู่ในหัวข้อใดหัวข้อหนึ่ง แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก รวมทั้งหมด %d ตัวเลือก กดเลือกตัวไหน จะได้ยินเสียงเดิน 8 ก้าวด้วยจังหวะเดินปกติ ดังเท่ากับในเกม และหน้านี้จำไว้ว่าเลือกตัวนั้น' % (len(T), nopt),
                 'ตัวเลือก 0 คือเสียงที่เกมใช้อยู่ตอนนี้ ชื่อตัวเลือกบอกพื้นตามชื่อไฟล์เสียง เช่น คอนกรีต แบบ 3 ชื่อเดียวกันในหัวข้ออื่นคือเสียงชุดเดียวกัน พื้นที่เป็นวัสดุเดียวกันเลือกเสียงชุดเดียวกันได้ เสียงทุกตัวเป็นเสียงบันทึกจริงจากชุดเสียงที่ผู้บงการส่งมา ไฟล์หนึ่งเป็นก้าวเดียว ชุดละ 3 ถึง 8 ก้าวที่ไม่ซ้ำกัน ชุดเสียงไม่มีไฟล์พื้นยางมะตอย และไฟล์พื้นหินอ่อนทุกไฟล์มีเสียงกระทบสองจังหวะในไฟล์เดียว จึงไม่มีสองแบบนี้ให้เลือก',
                 'ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ทั้งหมด ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกเสร็จแล้วบอกผมว่าเลือกเสร็จแล้ว']
        search = 'หน้าฟังและเลือกเสียงของเกม ชุดที่ 11 เสียงเดินบนพื้นแต่ละพื้นที่ของย่านกรุงเทพมหานครในเกม เช่น ถนน ทางเท้า ทางม้าลาย สวนสาธารณะ ร้านค้า และคอนโด แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดแล้วได้ยินเสียงเดิน 8 ก้าว และหน้าจำคำตอบไว้'
    else:
        intro = ['มี %d หัวข้อ หนึ่งหัวข้อคือสิ่งที่เดินชนได้หนึ่งอย่างในย่านรื่นรมย์ กรุงเทพมหานคร ครบทุกสิ่งในแผนที่ ผมตรวจด้วยโปรแกรมแล้วว่าการชนทุกจุดในแผนที่อยู่ในหัวข้อใดหัวข้อหนึ่ง รวมรถที่จอดอยู่และรถที่วิ่งผ่าน ตอนนี้เกมใช้เสียงชนเสียงเดียวกันกับทุกอย่าง แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก รวมทั้งหมด %d ตัวเลือก กดเลือกตัวไหน เสียงนั้นดังทันที และหน้านี้จำไว้ว่าเลือกตัวนั้น' % (len(T), nopt),
                 'ตัวเลือก 0 คือเสียงที่เกมใช้อยู่ตอนนี้ ตัวเลือกอื่นมาจากไฟล์ที่ชื่อบอกว่าชนวัสดุนั้นในชุดเสียงที่ผู้บงการส่งมา เช่น ชนกระจก ชนโลหะ ชนพุ่มไม้ ชื่อเดียวกันในหัวข้ออื่นคือเสียงเดียวกัน ขอบเกาะกลางถนนมีเสียงสะดุดขอบพื้นให้เลือกด้วย ขอบสระมีเสียงเท้าแตะน้ำ รถที่วิ่งผ่านมีเสียงแตรรถ ไม่มีหัวข้อชนคน เพราะในกรุงเทพฯ เดินผ่านคนได้ไม่ชนกัน และไม่มีหัวข้อรถชน เพราะรถยนต์และรถมอเตอร์ไซค์ที่เจ้าขับเบรกเองก่อนถึงทุกครั้ง',
                 'ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ทั้งหมด ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกเสร็จแล้วบอกผมว่าเลือกเสร็จแล้ว']
        search = 'หน้าฟังและเลือกเสียงของเกม ชุดที่ 12 เสียงเดินชนสิ่งต่างๆ ในย่านกรุงเทพมหานครของเกม เช่น กำแพง รั้ว ประตูรั้ว กระจก ต้นไม้ พุ่มไม้ ชั้นวางสินค้า ของในคอนโด และรถ แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดแล้วได้ยินเสียง และหน้าจำคำตอบไว้'
    H = ['<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title>' % E(title_s),
         '<meta name="claude:search" content="%s"><style>%s</style></head><body>' % (E(search), CSS),
         '<h1>%s</h1>' % E(title_s)] + ['<p>%s</p>' % E(t) for t in intro] + ['<p><button id="stop" type="button">หยุดเสียง</button></p>']
    used_audio = {}
    for n, (tid, title, opts) in enumerate(T, 1):
        full = 'หัวข้อที่ %d %s' % (n, title)
        H.append('<section><h2>%s <span class="st" data-k="%s">(ยังไม่ได้เลือก)</span></h2><fieldset data-k="%s" data-t="%s"><legend class="sr">%s</legend>' % (E(full), tid, tid, E(full), E(full)))
        for o, oid, lab, src in opts:
            H.append('<label><input type="radio" name="%s" value="%d" data-f="%s" data-a="%s">ตัวเลือก %d %s</label>' % (tid, o, E(oid), E(src), o, E(lab)))
            used_audio[src] = oid
        H.append('</fieldset></section>')
    H.append('<section><h2>สรุปที่เลือกไว้</h2><p id="sum"></p><p id="warn"></p><p><button id="copy" type="button">คัดลอกสรุปที่เลือก</button></p><p id="save"></p></section>')
    H.append('<script>' + JS.replace('__LS__', 'ipo_choose_snd_' + key).replace('__DOC__', 'choices/' + key) + '</script></body></html>')
    doc = ''.join(H)
    if BAD.search(doc): raise SystemExit('หยุด: หน้ามีคำต้องห้าม ' + BAD.search(doc).group(0))
    open(os.path.join(out, 'index.html'), 'w', encoding='utf8').write(doc)
    for src, oid in used_audio.items():
        s = os.path.join(CD, 'prev', os.path.basename(src)) if kind == 'w' else os.path.join(CD, 'bumps', os.path.basename(src))
        if not os.path.exists(s): raise SystemExit('หยุด: ไม่มีไฟล์เสียง ' + s)
        shutil.copyfile(s, os.path.join(out, src))
    mp = {'page': no, 'db': 'choices/' + key, 'topics': []}
    for tid, title, opts in T:
        L = []
        for o, oid, lab, src in opts:
            if kind == 'w':
                s = SETS[oid]; L.append({'no': o, 'id': oid, 'label': lab, 'files': [f.get('src') for f in s['files']], 'game_files': [f['file'] for f in s['files']]})
            else:
                b = BUMPS[oid]; L.append({'no': o, 'id': oid, 'label': lab, 'src': b['src'], 'file': b['file']})
        mp['topics'].append({'id': tid, 'title': title, 'options': L})
    json.dump(mp, open(os.path.join(OD, 'map%d.json' % no), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print('page', no, 'topics', len(T), 'options', nopt, 'audio files', len(used_audio), 'html KB', round(len(doc.encode()) / 1024))
    return T
build('w'); build('b')
if missing: print('ไฟล์ในตารางที่ไม่ผ่านการคัด (ไม่มีให้เลือก):', missing)
