# หน้าฟังเลือกเสียงแชทและเสียงผู้เล่นเข้าออก (ไฟล์ฟังตัวอย่างของผู้บงการ ไม่ได้ใส่ในเกม)
import sys, os, re, json, base64, hashlib, subprocess, html
sys.path.insert(0, '/home/claude/wongtragoon/tools/tests-r209/build207')
from au import SR, dec, env5
import numpy as np
T = '/home/claude/wongtragoon/tools/tests-r209'
src210 = open(T + '/build210/build_audio210.py', encoding='utf8').read()
exec(src210[src210.index('def enc('):src210.index('E = {}; CRED')])
PK_DIR, BASEF, OUT = sys.argv[1:4]
base = open(BASEF, encoding='utf8').read()
def jtag(t):
    i = base.find('<script type="application/json" id="%s">' % t); j = base.find('</script>', i)
    return json.loads(base[i + len('<script type="application/json" id="%s">' % t):j])
M189 = jtag('sfx189'); EXT = jtag('sfxext'); PK = jtag('sfxpack'); BD = os.path.dirname(BASEF)
def bytes_of(n):
    if n in PK: return base64.b64decode(PK[n]['b'])
    for man in (M189, EXT):
        for e in man['e']:
            if e[0] == n:
                with open(os.path.join(BD, man['packs'][e[1]]['f']), 'rb') as fh: fh.seek(e[2]); return fh.read(e[3])
    a = M189['al'].get(n); return bytes_of(a) if a else None
def cur_file(g):  # เสียงที่เกมใช้อยู่ตอนนี้ของชุดนั้น (ไฟล์แรกของชุด)
    for n in [g, 'r_' + g + '_1'] + sorted(k for k in list(PK) + [e[0] for e in M189['e']] + [e[0] for e in EXT['e']] if re.match(r'^r_' + re.escape(g) + r'_\d+$', k)):
        b = bytes_of(n)
        if b: return n, b
    return None, None
SEC = [
 ('on', 'ผู้เล่นคนอื่นเข้าเกม (ออนไลน์)', 'bellnote', ['online', 'join', 'teamjoin', 'hello', 'appear', 'wpappear', 'gamestart', 'pcliga', 'notify_up', 'onafk']),
 ('off', 'ผู้เล่นคนอื่นออกจากเกม (ออฟไลน์)', 'tp_out', ['offline', 'teamleave', 'leaveevent', 'offafk', 'lostconnection', 'itemdisappear', 'pcdesliga', 'gamestop', 'exitsrv']),
 ('sw', 'ส่งข้อความแชทโลก (เราเป็นคนส่ง)', 'chs_w', ['notify_swoosh', 'gnsubmitted', 'keyreturn', 'write1', 'write4', 'signreturn', 'select', 'notify_voicecommand', 'confirmation']),
 ('rw', 'ได้รับข้อความแชทโลก (คนอื่นส่งมา)', 'chi_w', ['chat', 'groupchat', 'received', 'notify_text', 'notify_text3', 'notify1', 'notify3', 'bell', 'autonotify', 'notify_alert']),
 ('sm', 'ส่งข้อความแชทแผนที่ (เราเป็นคนส่ง)', 'chs_m', ['write2', 'write3', 'write5', 'gnpub', 'notify_text4', 'dlgalert2', 'signbeep', 'notify2']),
 ('rm', 'ได้รับข้อความแชทแผนที่ (คนอื่นส่งมา)', 'chi_m', ['groupchat2', 'teammessage', 'notify_text2', 'notifyalert', 'notify_beepup', 'notify6', 'notify7', 'notifybleeps']),
 ('sp', 'ส่งข้อความส่วนตัว (เราเป็นคนส่ง)', 'chs_p', ['teammessage2', 'dlgalert1', 'dlgalert4', 'whistle', 'notify_bigbang', 'teamask']),
 ('rp', 'ได้รับข้อความส่วนตัว (มีคนส่งถึงเรา)', 'chi_p', ['pm', 'pm2', 'pm3', 'newnote', 'notify_startrek_message', 'notify_pingping', 'notify_packman', 'notifitictic']),
 ('st', 'ส่งข้อความติดต่อทีมงาน (ปัจจุบันใช้เสียงเดียวกับส่งข้อความส่วนตัว)', 'chs_p', ['admchat', 'chatadm', 'msgadm', 'admintell', 'public_warning', 'isdev', 'attention']),
]
def src(n):
    for ext in ('.ogg', '.wav', '.mp3'):
        p = os.path.join(PK_DIR, n + ext)
        if os.path.exists(p): return p
    raise SystemExit('ไม่พบ ' + n)
seen = {}; out = []
for key, title, curg, L in SEC:
    items = []
    cn, cb = cur_file(curg)
    if cb: items.append((0, 'เสียงที่ใช้อยู่ตอนนี้', base64.b64encode(cb).decode(), cn))
    i = 1
    for n in L:
        p = src(n); h = hashlib.md5(open(p, 'rb').read()).hexdigest()
        if h in seen and seen[h] != n: continue
        seen[h] = n
        x = dec(p).astype(np.float64)
        a, b = trim_rng(x, thr=0.02, pre_ms=4, post_ms=120)
        y = fade(seg(x, a, b), 2, 40)
        if len(y) > SR * 4.5: y = fade(y[:int(SR * 4.5)], 0, 400)
        fp = os.path.join(OUT, key + '_' + str(i) + '.mp3')
        try: norm_peak(y, fp)
        except SystemExit:
            try: norm_peak(y, fp, 0.84, 0.91, 0.875)
            except SystemExit: enc(y * (0.88 / max(float(np.abs(y).max()), 1e-9)), fp)  # ไฟล์ฟังตัวอย่าง ยอมให้ยอดคลาดเล็กน้อย
        items.append((i, 'ตัวเลือก ' + str(i), base64.b64encode(open(fp, 'rb').read()).decode(), n)); i += 1
    out.append((key, title, items))
json.dump({k: [[it[0], it[3]] for it in items] for k, t, items in out}, open(os.path.join(OUT, 'map.json'), 'w'), ensure_ascii=False)
H = ['<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
 '<title>เลือกเสียงแชทและเสียงผู้เล่นเข้าออก</title>',
 '<meta name="claude:search" content="หน้าฟังและเลือกเสียงแจ้งเตือนของเกม แบ่งเป็นหัวข้อ เช่น ผู้เล่นเข้าเกม ออกจากเกม ส่งและรับข้อความแชทแต่ละช่อง แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดแล้วได้ยินเสียงและหน้าจำตัวที่เลือกไว้ มีสรุปที่เลือกท้ายหน้า ใช้กับตัวอ่านหน้าจอได้">',
 '<style>:root{color-scheme:light dark;--bg:light-dark(#fbf8f1,#14110d);--ink:light-dark(#1d1a16,#f1ebdf);--line:light-dark(#d9d0bd,#3a3227);--acc:light-dark(#9a3b12,#ffa36b);--box:light-dark(#ffffff,#221d17)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0 auto;max-width:820px;padding:16px;background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,sans-serif;overflow-x:clip}h1{font-size:clamp(26px,5vw,38px);line-height:1.1;margin:.3em 0 .4em}h2{font-size:20px;margin:1.6em 0 .4em;padding-top:.8em;border-top:1px solid var(--line)}.st{font-weight:400;color:var(--acc)}fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}label{display:flex;align-items:center;gap:8px;min-height:44px;padding:.35em .9em;border:2px solid var(--line);border-radius:10px;background:var(--box);cursor:pointer}label:has(input:checked){border-color:var(--acc);font-weight:600}input[type=radio]{width:22px;height:22px;accent-color:var(--acc)}button{font:inherit;min-height:44px;padding:.55em 1em;margin:.25em .35em .25em 0;border:2px solid var(--acc);border-radius:10px;background:var(--box);color:var(--ink);cursor:pointer}:focus-visible{outline:3px solid var(--acc);outline-offset:2px}#warn{color:var(--acc);font-weight:600}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}</style></head><body>',
 '<h1>เลือกเสียงแชทและเสียงผู้เล่นเข้าออก</h1>',
 '<p>มี 9 หัวข้อ แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดเลือกตัวไหน เสียงนั้นดังทันที และหน้านี้จำไว้ว่าหัวข้อนั้นเลือกตัวนั้น อยากฟังตัวอื่นก็กดเลือกตัวอื่น ตัวที่เลือกไว้ล่าสุดคือคำตอบของหัวข้อนั้น ตัวเลือก 0 คือเสียงที่เกมใช้อยู่ตอนนี้</p>',
 '<p>ชื่อหัวข้อบอกด้วยว่าเลือกตัวไหนไว้แล้ว หรือยังไม่ได้เลือก หัวข้อสุดท้ายของหน้าคือสรุปที่เลือกไว้ทั้งหมด ผมอ่านคำตอบจากหน้านี้ได้เอง เลือกครบแล้วบอกผมว่าเลือกเสร็จแล้ว</p>',
 '<p><button id="stop" type="button">หยุดเสียง</button></p>']
for key, title, items in out:
    H.append('<section><h2>%s <span class="st" data-k="%s">ยังไม่ได้เลือก</span></h2><fieldset data-k="%s" data-t="%s"><legend class="sr">%s</legend>' % (html.escape(title), key, key, html.escape(title.split(' (')[0]), html.escape(title)))
    for no, lab, b64, n in items:
        H.append('<label><input type="radio" name="%s" value="%d" data-f="%s" data-a="%s">%s</label>' % (key, no, html.escape(n), 'data:audio/mpeg;base64,' + b64, html.escape(lab if no else 'ตัวเลือก 0 เสียงเดิม')))
    H.append('</fieldset></section>')
H.append('<section><h2>สรุปที่เลือกไว้</h2><p id="sum"></p><p id="warn"></p><p><button id="copy" type="button">คัดลอกสรุปที่เลือก</button></p><p id="save"></p></section>')
H.append('<script>{const LS="ipo_choose_snd_v1",FS=[...document.querySelectorAll("fieldset[data-k]")];let a=null,C={},doc=null,busy=false,again=false;'
 'const stop=()=>{if(a){try{a.pause()}catch(e){}a=null}};const st=t=>{document.getElementById("save").textContent=t};'
 'const lab=(k,v)=>v===0?"ตัวเลือก 0 เสียงเดิม":"ตัวเลือก "+v;'
 'const sumText=()=>FS.map(f=>f.dataset.t+": "+(C[f.dataset.k]!=null?lab(f.dataset.k,C[f.dataset.k]):"ยังไม่ได้เลือก")).join(" / ");'
 'const render=()=>{let n=0;FS.forEach(f=>{const k=f.dataset.k,v=C[k],s=document.querySelector(".st[data-k=\\""+k+"\\"]");if(v!=null)n++;if(s)s.textContent=v!=null?"(เลือกแล้ว "+lab(k,v)+")":"(ยังไม่ได้เลือก)"});'
 'document.getElementById("sum").textContent="เลือกแล้ว "+n+" จาก "+FS.length+" หัวข้อ: "+sumText();'
 'const own={};FS.forEach(f=>{const v=C[f.dataset.k];if(v==null)return;const i=f.querySelector("input[value=\\""+v+"\\"]");if(i)(own[i.dataset.f]=own[i.dataset.f]||[]).push(f.dataset.t)});'
 'const d=Object.values(own).filter(x=>x.length>1).map(x=>x.join(" กับ ")+" เลือกเสียงเดียวกัน ให้เปลี่ยนหัวข้อใดหัวข้อหนึ่ง");document.getElementById("warn").textContent=d.join(" / ")};'
 'const apply=()=>FS.forEach(f=>{const v=C[f.dataset.k];f.querySelectorAll("input").forEach(i=>{i.checked=v!=null&&+i.value===v})});'
 'const dbSave=async()=>{if(!doc)return;if(busy){again=true;return}busy=true;try{await doc.set(Object.assign({},C,{t:Date.now()}));st("บันทึกคำตอบไว้ให้ผมอ่านแล้ว")}catch(e){st("บันทึกให้ผมอ่านไม่สำเร็จ หน้านี้ยังจำไว้ในเครื่องนี้ กดคัดลอกสรุปแล้ววางส่งให้ผมแทนได้")}busy=false;if(again){again=false;dbSave()}};'
 'const save=()=>{try{localStorage.setItem(LS,JSON.stringify(C))}catch(e){}dbSave()};'
 'document.getElementById("stop").addEventListener("click",stop);document.addEventListener("keydown",e=>{if(e.key==="Escape")stop()});'
 'document.querySelectorAll("input[type=radio]").forEach(r=>r.addEventListener("click",()=>{stop();try{a=new Audio(r.dataset.a);const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}const v=+r.value;if(C[r.name]!==v){C[r.name]=v;render();save()}}));'
 'document.getElementById("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(sumText());st("คัดลอกสรุปแล้ว")}catch(e){st("คัดลอกไม่ได้ อ่านสรุปจากหัวข้อนี้แทนได้")}});'
 'try{const x=JSON.parse(localStorage.getItem(LS)||"{}");if(x&&typeof x==="object")C=x}catch(e){}apply();render();'
 '(async()=>{try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use("db");if(!db)return;const d0=db.doc("choices/main");let done=false;const tm=setTimeout(()=>{if(!done)st("ยังเชื่อมที่เก็บคำตอบไม่ได้ หน้านี้จำไว้ในเครื่องนี้ไปก่อน")},10000);'
 'const s=await d0.get();done=true;clearTimeout(tm);doc=d0;if(s.exists){const d=Object.assign({},s.data());delete d.t;FS.forEach(f=>{const k=f.dataset.k;if(C[k]==null&&typeof d[k]==="number")C[k]=d[k]});apply();render()}'
 'if(Object.keys(C).length)dbSave()}catch(e){}})()}</script></body></html>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(''.join(H))
print('ok', sum(len(it) for _, _, it in out), 'buttons', os.path.getsize(os.path.join(OUT, 'index.html')) // 1024, 'KB')
print(json.dumps({k: len(it) for k, t, it in out}))
