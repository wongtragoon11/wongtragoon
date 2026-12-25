# แผนของแต่ละชุด: ชื่อชิ้น -> (ปุ่มในแผนที่เสียง, คำที่ต้องมีในที่อยู่ไฟล์, ความแรง)
import sys; sys.path.insert(0,'/home/claude/work'); import sfz, os, re, numpy as np
K='/home/claude/kits/'
def pick(k, sub, vel=127, rr=1, keys=None, non=None):
    """เลือกไฟล์ทุกไมค์ของชิ้นนั้น ที่ความแรงนั้น โดยดูจากที่อยู่ไฟล์"""
    C=[d for d in k.R if re.search(sub, k.path(d)) and not (non and re.search(non, k.path(d))) and d.get('trigger','attack') in ('attack','first') and (not keys or k.key(d)[0] in keys)]
    if not C: return []
    V=sorted({(int(d.get('lovel',0)),int(d.get('hivel',127))) for d in C}); ok=[v for v in V if v[0]<=vel<=v[1]] or [V[-1]]
    C=[d for d in C if (int(d.get('lovel',0)),int(d.get('hivel',127)))==ok[-1]]
    def rrk(d):
        m=re.search(r'rr(\d+)',k.path(d)); return int(m.group(1)) if m else int(d.get('seq_position',1))
    L=sorted({rrk(d) for d in C}); want=L[(rr-1)%len(L)]; o=[]; seen=set()
    for d in C:
        if rrk(d)!=want or k.path(d) in seen: continue
        seen.add(k.path(d)); o.append(d)
    ks={k.key(d) for d in o}
    if len(ks)>1: # ไฟล์ชุดเดียวกันผูกหลายปุ่ม เอาปุ่มเดียว
        k0=sorted(ks)[0]; o=[d for d in o if k.key(d)==k0]
    return o
