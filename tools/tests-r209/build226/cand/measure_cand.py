#!/usr/bin/env python3
"""Measure footstep subsets and wall-bump files of the owner's sound pack for the Bangkok audition pages.
Usage: python3 -I scripts/measure_cand.py <pack_files_dir> <catalog.tsv> <out.json>
Files are data only (decoded with ffmpeg)."""
import sys, os, re, json, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from au import SR, dec, env5, trim, loud, metrics
import numpy as np
from multiprocessing import Pool
D, CAT, OUT = sys.argv[1:4]
FOOT = re.compile(r'^([a-z_]+?)(\d*)(step)(\d+)$')
MATS = ['concrete','cement','wetconcrete','stone','marble','tile','linoleum','metal','rocks','gravel','debris',
        'hardwood','wood','plank','plywood','deck','smallwood','carpet','mat','synthetic',
        'grass','lawn','shortgrass','grasspacked','puddle','shallow','generic','warehouse']
def md5(p):
    return hashlib.md5(open(p,'rb').read()).hexdigest()
def one(fn):
    p = os.path.join(D, fn)
    x = dec(p)
    if len(x) == 0: return fn, {'err': 'decode'}
    raw_pk = float(np.abs(x).max())
    y = trim(x)
    m = metrics(y)
    return fn, {'md5': md5(p), 'dur': round(len(x)/SR,3), 'tdur': round(len(y)/SR,3), 'raw_pk': round(raw_pk,3),
                'loud': round(20*np.log10(max(loud(y),1e-9)),1), 'b': m['b'], 'cen': m['cen'], 'pk': m['pk']}
def main():
    files = sorted(os.listdir(D))
    steps = {}
    walls = []
    for f in files:
        st = re.sub(r'(\.(ogg|wav|mp3))+$', '', f, flags=re.I).lower()
        m = FOOT.match(st)
        if m and m.group(1) in MATS:
            steps.setdefault(m.group(1)+(m.group(2) or ''), []).append(f)
        elif st.startswith('wall'):
            walls.append(f)
    todo = [f for v in steps.values() for f in v] + walls + [f for f in files if re.sub(r'\.ogg$','',f.lower()) in ('horn1','vehicle_bmv_horn','fistshit_vehicle')]
    with Pool(2) as pool:
        R = dict(pool.map(one, todo, chunksize=8))
    # catalog duplicate notes
    dup = {}
    for line in open(CAT, encoding='utf8').read().split('\n')[1:]:
        c = line.split('\t')
        if len(c) > 9: dup[c[1]] = (c[8], c[9])
    json.dump({'steps': {k: sorted(v, key=lambda s: int(re.search(r'(\d+)\.\w+$', s).group(1))) for k, v in steps.items()},
               'walls': walls, 'm': R, 'dup': {f: dup.get(f, ('-','-')) for f in todo}}, open(OUT,'w'), ensure_ascii=False, indent=0)
    print('steps subsets', len(steps), 'step files', sum(len(v) for v in steps.values()), 'walls', len(walls))
main()
