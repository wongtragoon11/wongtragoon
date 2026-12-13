#!/usr/bin/env python3
# รอบ 226: คำตอบจริงจากตัวพิสูจน์ความครบ (topics_cover.py) ให้ชุดทดสอบ r226/t_snd226.js เทียบกับตัวแยกพื้นที่และสิ่งที่ชนในเกม ทุกช่องและทุกคู่ชน
# ใช้: python3 -I truth226.py ไฟล์ออก.json
import sys, os, json, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'topics_cover.py'), encoding='utf8').read(); src = src[:src.rindex('\nmain()')]
g = {'__name__': 'truth', '__file__': os.path.join(HERE, 'topics_cover.py')}; exec(compile(src, 'topics_cover.py', 'exec'), g)
import topics as TP
WT = [w[0] for w in TP.WALK]; G = g['G']; N = g['N']; WK = g['WK']
A = bytearray(N * N); P = []
for t in range(N):
    for l in range(N):
        k = int(G[t, l])
        if k not in WK: continue
        a = g['walk_topic'](l, t)
        if not a: raise SystemExit('หยุด: ช่องไม่มีพื้นที่ %d %d' % (l, t))
        A[t * N + l] = WT.index(a[2:]) + 1
        for dl in (-1, 0, 1):
            for dt in (-1, 0, 1):
                x, y = l + dl, t + dt
                if (not dl and not dt) or not (0 <= x < N and 0 <= y < N) or int(G[y, x]) in WK: continue
                b = g['bump_topic'](l, t, x, y)
                if not b or 'UNREACH' in b: raise SystemExit('หยุด: คู่ชนไม่มีสิ่งที่ชน')
                P.append([l, t, x, y, b[2:]])
json.dump({'WT': WT, 'wti': base64.b64encode(bytes(A)).decode(), 'pairs': P}, open(sys.argv[1], 'w'))
print('ช่อง', sum(1 for v in A if v), 'คู่ชน', len(P))
