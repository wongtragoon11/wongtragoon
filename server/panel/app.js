'use strict';
// หน้าเว็บของแผงปุ่ม (รอบ 349) สร้างปุ่มจากรายการที่เซิร์ฟเวอร์ส่งมา ใส่ข้อความด้วย textContent ทั้งหมด
// รหัสผ่านเกมส่งให้ระบบบัญชีของ Google โดยตรง ไม่ผ่านเซิร์ฟเวอร์ของเรา ล้างจากช่องทันทีหลังส่ง
(() => {
  const $ = i => document.getElementById(i), el = (t, x) => { const e = document.createElement(t); if (x) e.textContent = x; return e; }, nap = ms => new Promise(r => setTimeout(r, ms));
  let tok = '', cur = null, watch = '', back = null, busy = 0;
  const say = t => { const l = $('live'); if (l.textContent === t) l.textContent = ''; setTimeout(() => { l.textContent = t; }, 60); };
  const api = async (a, b) => { let r; try { r = await fetch('/panel/api/' + a, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-panel': '1' }, body: JSON.stringify(b || {}), credentials: 'same-origin', signal: AbortSignal.timeout(20000) }); } catch (e) { return { w: 'ติดต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง', net: 1 }; } let j = null; try { j = await r.json(); } catch (e) { } if (!j) return { w: 'เซิร์ฟเวอร์ยังไม่ตอบ ลองใหม่อีกครั้ง', net: 1 }; if (j.out) view('login'); return j; };
  const view = v => { $('login').hidden = v !== 'login'; $('pinf').hidden = v !== 'pin'; $('app').hidden = v !== 'app'; };
  const show = (nm, L, focus) => { $('resh').textContent = 'ผลล่าสุด ' + nm; const u = $('res'); u.replaceChildren(...L.map(x => el('li', x))); if (focus) $('resh').focus(); };
  // ---------- เข้าใช้งาน ----------
  $('login').addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; busy = 1; say('กำลังเข้าใช้งาน'); const mail = $('mail').value.trim(), pw = $('pw').value; $('pw').value = '';
    try {
      const k = document.querySelector('meta[name=ipo-key]').content, r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + k, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: mail, password: pw, returnSecureToken: true }) }), j = await r.json();
      if (!j.idToken) { const c = String((j.error && j.error.message) || ''); say(/TOO_MANY/.test(c) ? 'ลองหลายครั้งเกินไป รอสักครู่' : /INVALID|NOT_FOUND|MISSING/.test(c) ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : 'เข้าใช้งานไม่ได้ ลองใหม่อีกครั้ง'); $('pw').focus(); return; } tok = j.idToken; const a = await api('in', { tok }); pin(a);
    } catch (x) { say('ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง'); } finally { busy = 0; }
  });
  const pin = a => { if (a.ok) { tok = ''; return enter(); } if (!a.need) { say(a.w || 'เข้าใช้งานไม่ได้'); view('login'); $('mail').focus(); return; } const n = a.need === 'new'; $('pinh').textContent = n ? 'ตั้งรหัสชั้นที่สอง' : 'รหัสชั้นที่สอง'; $('pind').textContent = n ? 'ตั้งครั้งแรก อย่างน้อย 6 ตัว ห้ามเหมือนรหัสผ่านเกม ใช้ทุกครั้งที่เข้าหน้านี้และเมนูในเกม' : ''; $('pinl').textContent = n ? 'รหัสใหม่' : 'รหัสชั้นที่สอง'; $('pin2p').hidden = !n; $('pinf').dataset.n = n ? 1 : ''; view('pin'); $('pin').focus(); if (a.w) say(a.w); else say(n ? 'ตั้งรหัสชั้นที่สอง' : 'ใส่รหัสชั้นที่สอง'); };
  $('pinf').addEventListener('submit', async e => { e.preventDefault(); if (busy) return; const p = $('pin').value; if ($('pinf').dataset.n && p !== $('pin2').value) { say('รหัสสองช่องไม่ตรงกัน'); $('pin2').value = ''; $('pin2').focus(); return; } busy = 1; $('pin').value = ''; $('pin2').value = ''; const a = await api('in', { tok, pin: p }); busy = 0; pin(a); });
  const enter = async () => { const m = await api('menu'); if (!m.M) { if (!m.out) say(m.w || 'เปิดรายการไม่ได้'); return false; } build(m.M); view('app'); say('เข้าใช้งานแล้ว'); $('top').focus(); const n = await api('now'); if (n.id) follow(n.id, n.t); return true; };
  // ---------- ปุ่ม ----------
  const build = M => { $('cats').replaceChildren(...M.map(c => { const s = el('section'), h = el('h2', c.t), u = el('ul'); h.id = 'c-' + c.k; s.setAttribute('aria-labelledby', h.id); u.className = 'b'; for (const x of c.L) { const li = el('li'), b = el('button', x.t); b.type = 'button'; b.dataset.do = x.do; b.append(el('small', x.d)); b.addEventListener('click', () => press(x, b)); li.append(b); u.append(li); } s.append(h, u); return s; })); };
  const press = async (x, b) => {
    if (busy) return; back = b; if (x.k === 'c') return speed(x); if (!x.ask && !x.hit && !x.sure2) return go(x, {});
    cur = x; $('dt').textContent = x.t; $('dd').textContent = x.d; $('de').textContent = ''; $('dq').replaceChildren(...(x.ask || []).map(q => { const p = el('p'), l = el('label', q.t), i = el(q.ty === 'pick' ? 'select' : 'input'); i.id = 'q-' + q.k; l.htmlFor = i.id; if (q.ty === 'pick') for (const [v, t] of q.o) { const o = el('option', t); o.value = v; i.append(o); } else { i.type = q.ty === 'pw' ? 'password' : 'text'; i.autocomplete = 'off'; if (q.ty === 'num' || q.ty === 'time') i.inputMode = 'numeric'; if (q.max) i.maxLength = q.max; i.value = q.def || ''; } p.append(l, i); return p; }));
    if (x.hit || x.sure2) { busy = 1; const s = await api('sure', { do: x.do, a: fill(x, 1) }); busy = 0; if (s.t) $('dd').textContent = x.d + ' ' + s.t; else if (s.out) return; else if (x.sure || x.sure2) $('dd').textContent = x.d + ' ผู้เล่น' + (x.sure || x.sure2); } $('dlg').showModal(); (($('dq').querySelector('input,select')) || $('dy')).focus();
  };
  const fill = (x, d) => { const a = {}; for (const q of x.ask || []) a[q.k] = d ? (q.def || (q.o ? q.o[0][0] : q.ty === 'text' ? 'ทดสอบ' : '')) : $('q-' + q.k).value; return a; };
  $('df').addEventListener('submit', async e => { e.preventDefault(); if (busy || !cur) return; const x = cur, r = await go(x, fill(x), 1); if (r) { $('dlg').close(); } });
  $('dn').addEventListener('click', () => { $('dlg').close(); say('ไม่ได้ทำอะไร'); }); $('dlg').addEventListener('close', () => { cur = null; $('dq').replaceChildren(); if (back && document.activeElement === document.body) back.focus(); });
  const go = async (x, a, dlg) => {
    busy = 1; say('กำลังทำ ' + x.t); const r = await api('go', { do: x.do, a }); busy = 0; if (r.out) { if (dlg) $('dlg').close(); return false; }
    if (r.w) { if (dlg) { $('de').textContent = r.w; return false; } show(x.t, [r.w], 1); say(r.w); return false; }
    if (r.L) { if (x.copy) return copy(x, r.L); if (dlg) setTimeout(() => show(x.t, r.L, 1), 50); else show(x.t, r.L, 1); say(x.t + ' ' + r.L.length + ' รายการ'); if (x.do === 'outall') view('login'); return true; }
    if (r.id) follow(r.id, x.t, 1); return true;
  };
  const copy = async (x, L) => { const t = L.join('\n'); let ok = 0; try { await navigator.clipboard.writeText(t); ok = 1; } catch (e) { try { const a = el('textarea', t); document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (z) { } } show(x.t, [ok ? 'คัดลอกแล้ว วางในแชตได้เลย' : 'เบราว์เซอร์ไม่ยอมให้คัดลอก'], 1); say(ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้'); return true; };
  // ตามผลจนจบ เซิร์ฟเวอร์ไม่ตอบระหว่างเริ่มใหม่เป็นเรื่องปกติ รอต่อได้ถึง 35 นาที
  const follow = async (id, nm, mine) => {
    watch = id; const t0 = Date.now(); let last = '', half = 0, off = 0; while (watch === id && Date.now() - t0 < 2100000) {
      const j = await api('job', { id }); if (j.out) return; if (j.net) { if (++off === 5) say('กำลังรอเซิร์ฟเวอร์กลับมา'); await nap(2000); continue; } if (!j.st) { show(nm, [j.w || 'ไม่พบงานนี้']); return; } off = 0;
      $('halt').hidden = !(j.st === 'run' && j.left > 3); const k = j.L.join('\n'); if (k !== last) { last = k; show(nm, j.L); if (j.st === 'run') say(j.L[j.L.length - 1]); } if (j.st === 'run' && j.left > 0 && j.left <= 30 && !half) { half = 1; say('เหลือ 30 วินาที'); }
      if (j.st !== 'run') { $('halt').hidden = true; show(nm + (j.st === 'ok' ? ' สำเร็จ' : j.st === 'stop' ? ' ยกเลิกแล้ว' : ' ไม่สำเร็จ'), j.L, mine && Date.now() - t0 < 6000 && !$('dlg').open); say((j.st === 'ok' ? 'เสร็จแล้ว ' : j.st === 'stop' ? '' : 'ไม่สำเร็จ ') + (j.L[j.L.length - 1] || nm)); watch = ''; return; } await nap(j.left ? 1500 : Date.now() - t0 < 8000 ? 400 : 1500);
    }
  };
  $('halt').addEventListener('click', async () => { const r = await api('go', { do: 'stop', a: {} }); say(r.w || (r.L && r.L[0]) || ''); });
  const speed = async x => { busy = 1; say('กำลังวัด'); const L = []; for (let i = 0; i < 6; i++) { const t = performance.now(); try { await fetch('/panel/ping', { cache: 'no-store', signal: AbortSignal.timeout(5000) }); if (i) L.push(performance.now() - t); } catch (e) { } } busy = 0; L.sort((a, b) => a - b); const m = L.length ? Math.round(L[L.length >> 1]) : -1; show(x.t, m < 0 ? ['วัดไม่ได้ เซิร์ฟเวอร์ไม่ตอบ'] : ['ไปกลับ ' + m + ' มิลลิวินาที', m < 80 ? 'เร็วดี' : m < 250 ? 'พอใช้' : 'ช้า อาจเป็นที่อินเทอร์เน็ตของเครื่องนี้'], 1); say(m < 0 ? 'วัดไม่ได้' : 'ไปกลับ ' + m + ' มิลลิวินาที'); };
  $('bye').addEventListener('click', async () => { watch = ''; await api('bye'); view('login'); say('ออกแล้ว'); $('mail').focus(); });
  (async () => { const n = await api('now'); if (n.out || n.w) { view('login'); say(n.net ? n.w : 'ใส่อีเมลและรหัสผ่านเกม'); $('mail').focus(); } else await enter(); })();
})();
