# รอบ 376: โรงงานเสียงพูด สร้างเสียงของคนทั้งหมดใน lines376.json แล้วฟังทุกประโยคด้วยเครื่องก่อนรับ (กฎเหล็กข้อ 35)
#   python tools/voice/farm376.py cast                สร้างเสียงประจำตัวของคนใหม่ (คนละเสียง ห้ามซ้ำกัน) เขียน refs376.npz กับ cast376.tsv
#   python tools/voice/farm376.py run c01,c02 | bin:3/12   สร้างทุกประโยคของคนที่ระบุ ฟัง ทำซ้ำประโยคที่ไม่ผ่านไม่เกิน 4 รอบ แล้วทำชุดเสียงของคนนั้น
#   python tools/voice/farm376.py gen|ear ...          ขั้นย่อยที่ run เรียกเอง (แยกโปรแกรมกัน เพราะตัวสร้างใช้หน่วยความจำเกือบเต็มเครื่อง 7 กิกะไบต์)
# โฟลเดอร์งาน VOICE_DIR/f376 ผลของแต่ละคน VOICE_DIR/f376/out/รหัสคน.bin .json .rows.jsonl   ตั้ง VOX_FP32=1 บนเครื่องที่ซีพียูไม่มีชุดคำสั่ง bf16
import os, sys, json, time, subprocess, gc
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from base import W
F = W + '/f376'; OUT = F + '/out'; PY = sys.executable; ME = os.path.abspath(__file__)
C = json.load(open(HERE + '/lines376.json', encoding='utf-8')); PP = {p['id']: p for p in C['people']}
KCAND = 6; TAKES = 4; BATCH = 20
def fnv(s):
    h = 0x811c9dc5
    for c in s.encode('utf-8'): h = ((h ^ c) * 16777619) & 0xffffffff
    return h
def refkey(p): return p['ref'] or p['id']
def allrefs():
    import numpy as np
    Z = dict(np.load(HERE + '/ref319.npz')); f = HERE + '/refs376.npz'
    if os.path.exists(f): Z.update(dict(np.load(f)))
    return Z
def bins(n):
    """แบ่งคนเป็น n กอง ให้จำนวนประโยคใกล้กัน (เรียงจากคนที่ประโยคมากสุด ใส่กองที่เบาสุด) ทุกเครื่องได้ผลแบ่งเดียวกัน"""
    B = [[0, []] for _ in range(n)]
    for p in sorted(C['people'], key=lambda p: (-len(p['lines']), p['id'])):
        b = min(B, key=lambda b: b[0]); b[0] += len(p['lines']); b[1].append(p['id'])
    return [b[1] for b in B]
def todo(n):
    """รอบ 379: แบ่งเฉพาะคนที่ยังไม่มีชุดเสียงในสารบัญ voice/index.json เป็น n กอง"""
    f = HERE + '/../../voice/index.json'; have = json.load(open(f, encoding='utf-8'))['people'] if os.path.exists(f) else {}
    B = [[0, []] for _ in range(n)]
    for p in sorted([p for p in C['people'] if p['id'] not in have], key=lambda p: (-len(p['lines']), p['id'])):
        b = min(B, key=lambda b: b[0]); b[0] += len(p['lines']); b[1].append(p['id'])
    return [b[1] for b in B]
# ---------- ตัวสร้าง ----------
def gen(src, dst):
    import torch, types, ctypes, numpy as np, vb, pack
    IT = json.load(open(src, encoding='utf-8')); D = torch.load(dst) if os.path.exists(dst) else {}
    IT = [i for i in IT if i['id'] not in D]
    if not IT: print('ครบแล้ว', flush=True); return
    Z = allrefs(); m = vb.load(); ld = m.audio_vae.latent_dim; del m.audio_vae; m.audio_vae = types.SimpleNamespace(latent_dim=ld)
    if os.environ.get('VOX_FP32'): m = m.float(); vb.BF = torch.float32; torch.set_num_threads(os.cpu_count() or 2)
    else:
        pack.pack(m.feat_decoder, 2 * BATCH * 11); pack.pack(m.feat_encoder, BATCH * 5)
        for q in (m.base_lm, m.residual_lm, m.fusion_concat_proj, m.stop_proj, m.fsq_layer, m.enc_to_lm_proj, m.lm_to_dit_proj, m.res_to_dit_proj, m.stop_head, m.feat_encoder, m.feat_decoder):
            for p in q.parameters(): p.data = p.data.clone()
    gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0); t0 = time.time(); IT.sort(key=lambda i: len(i['text'])); print('พร้อม', len(IT), 'ประโยค', flush=True)
    for a in range(0, len(IT), BATCH):
        Bt = IT[a:a + BATCH]; R = [torch.from_numpy(Z[b['ref']].astype('float32')) if b.get('ref') else None for b in Bt]
        ml = int(min(110, 14 + .9 * max(len(b['text']) for b in Bt)))  # ราว 6.5 ก้าวต่อวินาที คนพูดราว 14 ตัวอักษรต่อวินาที เผื่อสองเท่า
        L, ok = vb.gen(m, [b['text'] for b in Bt], [b['seed'] for b in Bt], refs=R if any(r is not None for r in R) else None, max_len=ml)
        for b, x, o in zip(Bt, L, ok):
            D[b['id']] = x.half() if o else None
        torch.save(D, dst + '.tmp'); os.replace(dst + '.tmp', dst); print(min(a + BATCH, len(IT)), 'จาก', len(IT), round(time.time() - t0), 's', flush=True)
    print('DONE', flush=True)
# ---------- ตัวฟัง ----------
def refemb(E, dec, a):
    """ลายเสียงของเสียงประจำตัวทุกคน (ถอดจากลายเสียงอ้างอิง) เก็บไว้ใช้ซ้ำ"""
    import numpy as np, torch
    f = F + '/refemb.npz'; R = dict(np.load(f)) if os.path.exists(f) else {}; Z = allrefs(); new = 0
    for k, z in Z.items():
        if k in R: continue
        y = dec.dec(a, torch.from_numpy(z.astype('float32'))); zz, _ = E.trim(y.astype('float32'), 48000); R[k] = E.spk(E.resample_poly(zz, 1, 3).astype('float32')); new += 1
    if new: np.savez(f, **R)
    return R
def ear(src, lat, outdir, mode):
    import torch, numpy as np, soundfile as sf, dec, ear376 as E
    IT = json.load(open(src, encoding='utf-8')); D = torch.load(lat); a = dec.vae(); os.makedirs(outdir + '/wav', exist_ok=True)
    R = refemb(E, dec, a) if mode == 'line' else {}; RK = list(R.keys()); RM = np.stack([R[k] for k in RK]) if RK else None
    rows = open(outdir + '/rows.jsonl', 'a', encoding='utf-8'); t0 = time.time(); npass = 0
    for i in IT:
        x = D.get(i['id']); g = i['g']
        if x is None: r = dict(why='ตัวสร้างไม่จบประโยค')
        else:
            y = dec.dec(a, x.float()).astype('float32'); r = E.listen(i['say'], y, 48000)
        why = E.sound_ok(r, g) if 'ed' in r or r.get('why') else 'ฟังไม่ได้'; emb = r.pop('emb', None)
        if mode == 'line' and not why:
            s = R[i['ref']] @ emb; sims = RM @ emb; o = max(((float(v), k) for v, k in zip(sims, RK) if k != i['ref']), default=(0., '-')); r['sim'] = round(float(s), 3); r['osim'] = round(o[0], 3); r['okey'] = o[1]
            if s < .45: why = 'ไม่เหมือนเสียงประจำตัว'
            elif s < o[0] - .02: why = 'ไปเหมือนเสียงคนอื่น'
        r.update(id=i['id'], pid=i['pid'], take=i['take'], seed=i['seed'], why=why, text=i['say']); rows.write(json.dumps(r, ensure_ascii=False) + '\n'); rows.flush()
        if not why or mode == 'cast':
            if x is not None and 'sec' in r: sf.write('%s/wav/%s.wav' % (outdir, i['id']), y, 48000, subtype='PCM_16')
            if emb is not None and mode == 'cast': np.save('%s/wav/%s.npy' % (outdir, i['id']), emb)
        npass += not why
    print('ฟัง', len(IT), 'ผ่าน', npass, round(time.time() - t0), 's', flush=True)
def sh(*a):
    r = subprocess.run([PY, ME] + list(a));
    if r.returncode: raise SystemExit('ขั้น %s ล้ม รหัส %s' % (a[0], r.returncode))
def rows_of(d):
    f = d + '/rows.jsonl'; return [json.loads(l) for l in open(f, encoding='utf-8')] if os.path.exists(f) else []
# ---------- เสียงประจำตัวของคนใหม่ ----------
def cast():
    import numpy as np, torch
    d = F + '/cast'; os.makedirs(d, exist_ok=True); NEW = [p for p in C['people'] if p['cal'] and not p['ref']]; f = HERE + '/refs376.npz'; have = dict(np.load(f)) if os.path.exists(f) else {}
    NEW = [p for p in NEW if p['id'] not in have]; rnd = 0
    while NEW and rnd < 4:
        tried = {}
        for r in rows_of(d): tried.setdefault(r['pid'], []).append(r)
        IT = [dict(id='%s_k%d' % (p['id'], k), pid=p['id'], g=p['g'], take=rnd, text='(' + p['desc'] + ')' + p['cal'], say=p['cal'], seed=(fnv(p['id']) + 7919 * k) & 0x7fffffff, ref=None) for p in NEW for k in range(rnd * KCAND, (rnd + 1) * KCAND)]
        IT = [i for i in IT if not any(r['id'] == i['id'] for r in tried.get(i['pid'], []))]
        if IT:
            src = '%s/t%d.json' % (d, rnd); json.dump(IT, open(src, 'w', encoding='utf-8'), ensure_ascii=False); sh('gen', src, '%s/t%d.pt' % (d, rnd)); sh('ear', src, '%s/t%d.pt' % (d, rnd), d, 'cast')
        # เลือก: ทีละคนตามลำดับในรายชื่อ เอาเสียงที่ผ่านการฟังและห่างจากทุกเสียงที่เลือกไปแล้วมากที่สุด (รวม 26 เสียงที่ผู้บงการเลือกไว้รอบ 319)
        import dec, ear376 as E
        a = dec.vae(); R = refemb(E, dec, a); L = {}
        for t in range(rnd + 1):
            pt = '%s/t%d.pt' % (d, t)
            if os.path.exists(pt): L.update(torch.load(pt))
        RW = {}
        for r in rows_of(d): RW.setdefault(r['pid'], []).append(r)
        left = []
        for p in NEW:
            best = None
            for r in RW.get(p['id'], []):
                e = '%s/wav/%s.npy' % (d, r['id'])
                if r['why'] or not os.path.exists(e) or r.get('sec', 0) < 1.8: continue
                em = np.load(e); mx = max(float(em @ v) for v in R.values());
                if best is None or mx < best[0]: best = (mx, r, em)
            if best and best[0] < .62:
                have[p['id']] = L[best[1]['id']].numpy().astype('float16'); R[p['id']] = best[2]
                open(HERE + '/cast376.tsv', 'a', encoding='utf-8').write('\t'.join([p['id'], best[1]['id'], str(best[1]['f0']), str(best[1]['sec']), '%.3f' % best[0], p['desc']]) + '\n')
            else: left.append(p)
        np.savez(f, **have); np.savez(F + '/refemb.npz', **R); print('รอบ', rnd, 'ได้เสียงแล้ว', len(have), 'เหลือ', [p['id'] for p in left], flush=True); NEW = left; rnd += 1
    if NEW: raise SystemExit('หยุด: ยังหาเสียงที่ไม่ซ้ำให้ไม่ได้ ' + ','.join(p['id'] for p in NEW))
# ---------- ทุกประโยคของคนหนึ่งคน ----------
def cut(y, sr):
    import numpy as np
    w = int(sr * .01); e = np.sqrt(np.convolve(y * y, np.ones(w) / w, 'same')) + 1e-9; m = e.max(); a = np.nonzero(e > m * 10 ** (-30 / 20))[0]; b = np.nonzero(e > m * 10 ** (-36 / 20))[0]
    s, t = max(0, a[0] - int(.06 * sr)), min(len(y), b[-1] + int(.14 * sr)); z = y[s:t].copy(); n = int(.025 * sr); z[:n] *= np.linspace(0, 1, n); n = min(int(.09 * sr), len(z) // 4); z[-n:] *= np.linspace(1, 0, n) ** 1.5; return z
def mp3(y, sr, lufs=-17.5, peak=.93):
    """ตัดหัวท้าย ทำให้ดังเท่ากันทุกประโยค (วิธีเดียวกับ ship319.py ของรอบ 319) แล้วเข้ารหัส mp3 โมโน 32 กิโลเฮิรตซ์ 48 กิโลบิต"""
    import numpy as np, pyloudnorm as pyln, lameenc
    from scipy.signal import resample_poly
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    z = cut(y, sr); x = z if len(z) > .45 * sr else np.pad(z, (0, int(.45 * sr))); z = z * 10 ** ((lufs - pyln.Meter(sr).integrated_loudness(x)) / 20)
    if np.abs(z).max() > peak:
        n = int(.004 * sr); v = np.minimum(1, peak / np.maximum(maximum_filter1d(np.abs(z), 2 * n + 1), 1e-9)); k = np.exp(-1 / (.05 * sr)); o = np.empty_like(v); c = 1.
        for i, q in enumerate(v): c = q if q < c else min(q, 1 - (1 - c) * k); o[i] = c
        z = np.clip(z * uniform_filter1d(o, n), -peak, peak)
    w = resample_poly(z, 2, 3); en = lameenc.Encoder(); en.set_bit_rate(48); en.set_in_sample_rate(32000); en.set_channels(1); en.set_quality(2); en.silence()
    b = bytes(en.encode((np.clip(w, -1, 1) * 32767).astype('<i2').tobytes())) + bytes(en.flush()); return b, round(len(z) / sr, 3)
def person(pid):
    import soundfile as sf
    p = PP[pid]; d = '%s/p/%s' % (F, pid); os.makedirs(d, exist_ok=True); os.makedirs(OUT, exist_ok=True); done = OUT + '/' + pid + '.json'
    if os.path.exists(done): print(pid, 'เสร็จอยู่แล้ว', flush=True); return
    rk = refkey(p)
    if rk not in allrefs(): raise SystemExit('หยุด: ยังไม่มีเสียงประจำตัวของ ' + pid)
    for take in range(TAKES):
        ok = {r['id'] for r in rows_of(d) if not r['why']}; seen = {(r['id'], r['take']) for r in rows_of(d)}
        IT = [dict(id=l[0], pid=pid, g=p['g'], take=take, text=l[2], say=l[2], seed=(fnv(l[0]) + 104729 * take) & 0x7fffffff, ref=rk) for l in p['lines'] if l[0] not in ok and (l[0], take) not in seen]
        if not IT: continue
        src = '%s/t%d.json' % (d, take); json.dump(IT, open(src, 'w', encoding='utf-8'), ensure_ascii=False); print(pid, 'รอบ', take, 'ทำ', len(IT), flush=True)
        sh('gen', src, '%s/t%d.pt' % (d, take)); sh('ear', src, '%s/t%d.pt' % (d, take), d, 'line')
    RW = {}
    for r in rows_of(d):
        if not r['why']: RW[r['id']] = r
    buf = bytearray(); L = []; lost = []
    for l in p['lines']:
        r = RW.get(l[0])
        if not r: lost.append(l); continue
        y, sr = sf.read('%s/wav/%s.wav' % (d, l[0]), dtype='float32'); b, du = mp3(y, sr); L.append([l[0], l[1], l[2], len(buf), len(b), du]); buf += b
    open(OUT + '/' + pid + '.bin', 'wb').write(buf)
    with open(OUT + '/' + pid + '.rows.jsonl', 'w', encoding='utf-8') as o:
        for l in p['lines']:
            r = RW.get(l[0])
            if r: o.write(json.dumps(dict(id=r['id'], take=r['take'], sec=r['sec'], f0=r['f0'], ed=r['ed'], n=r['n'], sim=r.get('sim'), osim=r.get('osim'), okey=r.get('okey'), asr=r['asr']), ensure_ascii=False) + '\n')
        for l in lost: o.write(json.dumps(dict(id=l[0], lost=1, tag=l[1], text=l[2], tries=[r['why'] for r in rows_of(d) if r['id'] == l[0]]), ensure_ascii=False) + '\n')
    json.dump(dict(v=1, id=pid, kind=p['kind'], g=p['g'], name=p['name'], n=len(L), sec=round(sum(x[5] for x in L), 1), lines=L), open(done + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); os.replace(done + '.tmp', done)
    print(pid, 'ได้', len(L), 'จาก', len(p['lines']), 'ไม่ผ่าน', len(lost), len(buf), 'ไบต์', flush=True)
if __name__ == '__main__':
    k = sys.argv[1]
    if k == 'gen': gen(sys.argv[2], sys.argv[3])
    elif k == 'ear': ear(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
    elif k == 'cast': cast()
    elif k == 'bins': print(json.dumps(bins(int(sys.argv[2]))))
    elif k == 'run':
        a = sys.argv[2]
        if a.startswith('bin:'): i, n = a[4:].split('/'); ids = bins(int(n))[int(i)]
        elif a.startswith('todo:'): i, n = a[5:].split('/'); ids = todo(int(n))[int(i)]
        else: ids = a.split(',')
        for pid in ids: person(pid)
        print('ALLDONE', flush=True)
