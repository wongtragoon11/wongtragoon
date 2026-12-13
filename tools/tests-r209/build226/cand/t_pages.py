import sys, json, re, subprocess, time, os
from playwright.sync_api import sync_playwright
OD = sys.argv[1]
BAD = re.compile(r'life\s*in\s*nature|blood_?killer|survive\s*the\s*wild|undefined|NaN', re.I)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1'], cwd=OD, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); fails = []
def chk(c, m):
    if not c: fails.append(m)
INIT = "window.__played=[];const _p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__played.push(this.getAttribute('src')||this.src);return _p.call(this)}"
try:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        for pg, nt in (('p11', 30), ('p12', 44)):
            ctx = br.new_context(); ctx.add_init_script(INIT); page = ctx.new_page(); errs = []
            page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errs.append(str(e))); bad404 = []; page.on('response', lambda r: bad404.append(r.url) if r.status >= 400 else None)
            page.goto('http://127.0.0.1:8765/%s/index.html' % pg); page.wait_for_load_state('load')
            info = page.evaluate('''()=>{const F=[...document.querySelectorAll("fieldset[data-k]")];return{n:F.length,
              bad:F.filter(f=>{const R=[...f.querySelectorAll("input[type=radio]")];const ids=R.map(r=>r.dataset.f);return R.length<2||R.some(r=>r.name!==f.dataset.k)||R[0].value!=="0"||new Set(ids).size!==ids.length||R.some((r,i)=>+r.value!==i)}).map(f=>f.dataset.k),
              h2:document.querySelectorAll("h2").length,srcs:[...new Set([...document.querySelectorAll("input[type=radio]")].map(r=>r.dataset.a))],text:document.body.innerText}}''')
            chk(info['n'] == nt, '%s จำนวนหัวข้อ %d' % (pg, info['n'])); chk(not info['bad'], '%s หัวข้อผิดรูป %s' % (pg, info['bad']))
            chk(info['h2'] == nt + 1, '%s หัวข้อ h2 %d' % (pg, info['h2'])); chk(not BAD.search(info['text']), '%s มีคำต้องห้าม' % pg)
            res = page.evaluate('''async S=>{const out=[];for(const s of S){out.push(await new Promise(ok=>{const a=new Audio();const t=setTimeout(()=>ok([s,"timeout"]),8000);a.addEventListener("canplaythrough",()=>{clearTimeout(t);ok([s,a.duration>0.05?"ok":"short"])},{once:true});a.addEventListener("error",()=>{clearTimeout(t);ok([s,"error"])},{once:true});a.preload="auto";a.src=s;a.load()}))}return out}''', info['srcs'])
            badA = [r for r in res if r[1] != 'ok']; chk(not badA, '%s เสียงเล่นไม่ได้ %s' % (pg, badA[:5]))
            # click option 3 of first topic, then arrow key to next option, then option 0 of the last topic
            first = page.locator('fieldset[data-k]').first; k1 = first.get_attribute('data-k')
            first.locator('input[value="3"]').click(); page.wait_for_timeout(150)
            page.keyboard.press('ArrowRight'); page.wait_for_timeout(150)
            last = page.locator('fieldset[data-k]').last; kl = last.get_attribute('data-k'); last.locator('input[value="0"]').click(); page.wait_for_timeout(150)
            st = page.evaluate('''([k1,kl])=>({ls:JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x=>x.startsWith("ipo_choose_snd_")))||"{}"),
              played:window.__played,s1:document.querySelector('.st[data-k="'+k1+'"]').textContent,sum:document.getElementById("sum").textContent,
              a4:document.querySelector('fieldset[data-k="'+k1+'"] input[value="4"]').dataset.a,a3:document.querySelector('fieldset[data-k="'+k1+'"] input[value="3"]').dataset.a}),''' and '''([k1,kl])=>({ls:JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x=>x.startsWith("ipo_choose_snd_")))||"{}"),
              played:window.__played,s1:document.querySelector('.st[data-k="'+k1+'"]').textContent,sum:document.getElementById("sum").textContent,
              a4:document.querySelector('fieldset[data-k="'+k1+'"] input[value="4"]').dataset.a,a3:document.querySelector('fieldset[data-k="'+k1+'"] input[value="3"]').dataset.a})''', [k1, kl])
            chk(st['ls'].get(k1) == 4 and st['ls'].get(kl) == 0, '%s จำคำตอบผิด %s' % (pg, st['ls']))
            chk(len(st['played']) == 3 and st['played'][0] == st['a3'] and st['played'][1] == st['a4'], '%s เสียงที่เล่นไม่ตรง %s' % (pg, st['played']))
            chk('เลือกแล้ว ตัวเลือก 4' in st['s1'], '%s สถานะหัวข้อ %s' % (pg, st['s1'])); chk(st['sum'].startswith('เลือกแล้ว 2 จาก %d' % nt), '%s สรุป %s' % (pg, st['sum'][:60]))
            page.reload(); page.wait_for_load_state('load'); page.wait_for_timeout(200)
            rs = page.evaluate('([k1,kl])=>[document.querySelector(\'fieldset[data-k="\'+k1+\'"] input:checked\')?.value,document.querySelector(\'fieldset[data-k="\'+kl+\'"] input:checked\')?.value]', [k1, kl])
            chk(rs == ['4', '0'], '%s โหลดใหม่แล้วคำตอบหาย %s' % (pg, rs))
            page.locator('#stop').click(); page.locator('#copy').click(); page.wait_for_timeout(100)
            real404 = [u for u in bad404 if not u.endswith('/favicon.ico')]; chk(not real404, '%s ไฟล์หาย %s' % (pg, real404)); errs2 = [e for e in errs if not ('404' in e and len(real404) == 0)]; chk(not errs2, '%s คอนโซลมีข้อผิดพลาด %s' % (pg, errs2[:3])); print(pg, '404 urls', bad404)
            print(pg, 'topics', info['n'], 'audio', len(res), 'played', st['played'][:2])
            ctx.close()
        br.close()
finally:
    srv.terminate()
print('FAIL' if fails else 'PASS', fails)
