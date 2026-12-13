#!/usr/bin/env python3
"""Map every walkable cell of district mw1 to one walking topic and every bump (walkable cell -> 8-neighbour obstacle cell)
to one bump topic. Stops if any cell or bump has no topic, or any topic is empty. Prints counts."""
import sys, os, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grid_mw1 import *
G = build()
FIT = [165, 470, 175, 480]   # proposed exercise-yard sub-area inside the park's central plaza (fit point at 170,475)
def zone_of(l, t):
    if not inR(l, t, CONDO['b']): return None
    for z in CZ:
        if inR(l, t, z['r']): return z
    return None
def ar_of(z, l, t):
    for a in z['ar']:
        if inR(l, t, a[1:5]): return a[0]
    return ''
def walk_topic(l, t):
    k = G[t, l]
    if k == T['ROAD']: return 'w_road_main' if RD['w0'] <= t <= RD['e1'] else 'w_road_vil'
    if k == T['CROSS']: return 'w_cross'
    if k == T['SIDE']: return 'w_side_main' if (RD['sn0'] <= t <= RD['sn1'] or RD['ss0'] <= t <= RD['ss1']) else 'w_side_vil'
    if k == T['GRASS']: return 'w_grass'
    if k == T['PATH']: return 'w_path'
    if k == T['GRAVEL']: return 'w_gravel'
    if k == T['PLAZA']:
        if inR(l, t, PZ): return 'w_plaza_portal'
        if inR(l, t, PARK['pl']): return 'w_fit' if inR(l, t, FIT) else 'w_plaza_park'
        if inR(l, t, STO['fc']): return 'w_plaza_store'
        if inR(l, t, CAF['fc']): return 'w_plaza_cafe'
        if inR(l, t, RC['plot']): return 'w_yard_rental'
        if inR(l, t, CONDO['p']): return 'w_plaza_condo'
        return None
    if k == T['FLOOR']:
        if inR(l, t, STO['inn']): return 'w_staff_store' if inR(l, t, STO['staff']) else 'w_floor_store'
        if inR(l, t, CAF['inn']): return 'w_staff_cafe' if inR(l, t, CAF['staff']) else 'w_floor_cafe'
        return None
    if k == T['SDOOR']: return 'w_door_shop'
    if k in (T['CTILE'], T['CWOOD']):
        z = zone_of(l, t)
        if not z: return None
        if z['id'] == 'lobby': return 'w_lobby'
        if z['id'] == 'cab': return 'w_cab'
        if z['id'] == 'hall': return 'w_hall'
        if z['id'] in ('r1', 'r2'):
            if k == T['CWOOD']: return 'w_room_wood'
            a = ar_of(z, l, t)
            return {'bath': 'w_room_bath', 'balc': 'w_room_balc'}.get(a, 'w_room_tile')
        if z['id'] == 'fac':
            a = ar_of(z, l, t)
            return {'land': 'w_fac_land', 'gym': 'w_fac_gym', 'deck': 'w_fac_deck'}.get(a)
    return None
def fx_name(l, t):
    z = zone_of(l, t)
    if not z: return None
    for a in z['fx']:
        if inR(l, t, a[:4]): return a[4]
    return None
def plot_house(l, t):
    for r in ROWS:
        if r['x0'] <= l <= r['x1'] and r['y0'] <= t <= r['y1']:
            i = (l - r['x0']) // r['w']
            return i < r['n']
    return False
def bump_topic(fl, ft, l, t):
    k = G[t, l]; fz = zone_of(fl, ft)
    if k == T['BARR']: return 'b_barrier'
    if k == T['WALL']: return 'b_wall_edge' if (l <= 1 or l >= 599 or t <= 1 or t >= 599) else 'b_wall_vil'
    if k == T['MEDIAN']: return 'b_median'
    if k == T['HEDGE']: return 'b_hedge'
    if k == T['TREE']: return 'b_tree'
    if k == T['GATE']: return 'b_gate_house'
    if k == T['LOT']: return 'b_lot_UNREACHABLE'
    if k == T['FENCE']:
        if inR(l, t, CAF['plot']) or inR(l, t, RC['plot']) or inR(l, t, STO['plot']): return 'b_fence_shop'
        if plot_house(l, t): return 'b_fence_house'
        if t >= 310 and l <= 287: return 'b_fence_park'
        if t >= 310 and l >= 312: return 'b_fence_lot'
        return None
    if k == T['SHELF']: return 'b_shelf'
    if k == T['COOLER']: return 'b_cooler'
    if k == T['COUNTER']:
        if inR(l, t, CAF['plot']): return 'b_counter_cafe'
        if inR(l, t, RC['plot']): return 'b_counter_rental'
        if inR(l, t, STO['hot']): return 'b_counter_hot'
        return 'b_counter_store'
    if k == T['DOOR']: return 'b_door_condo'
    if k == T['POOLW']: return 'b_pool'
    if k == T['FIXT']:
        if inR(l, t, CAF['plot']): return 'b_cafe_table'
        if inR(l, t, RC['plot']): return 'b_fuel_island'
        n = fx_name(l, t)
        return {'เคาน์เตอร์นิติบุคคล': 'b_desk_condo', 'ตู้จดหมาย': 'b_mailbox', 'ประตูลิฟต์': 'b_lift_door', 'แผงปุ่มลิฟต์': 'b_cab_wall',
                'ประตูห้องพัก': 'b_room_door', 'ประตูห้อง': 'b_room_door', 'เตียง': 'b_bed', 'โซฟา': 'b_sofa', 'เคาน์เตอร์ครัว': 'b_kitchen',
                'อ่างล้างหน้าและชักโครก': 'b_sink', 'ราวระเบียง': 'b_balcony_rail', 'ฝักบัวข้างสระ': 'b_shower', 'เครื่องออกกำลังกาย': 'b_gym'}.get(n)
    if k == T['BLDG']:
        if inR(l, t, STO['b']): return 'b_store_glass' if t == STO['b'][1] else 'b_store_wall'
        if inR(l, t, CAF['b']): return 'b_cafe_glass' if t == CAF['b'][1] else 'b_cafe_wall'
        if inR(l, t, RC['off']): return 'b_rental_office'
        if inR(l, t, GUARD): return 'b_guard'
        if inR(l, t, CONDO['b']):
            if not fz: return 'b_condo_glass'
            if fz['id'] == 'cab': return 'b_cab_wall'
            if fz['id'] in ('r1', 'r2') and ar_of(fz, fl, ft) == 'bath': return 'b_bath_wall'
            return 'b_condo_wall'
        if plot_house(l, t): return 'b_house_UNREACHABLE'
        return None
    return None
def main():
    W = collections.Counter(); B = collections.Counter(); miss = []; bmiss = []; bad_un = []
    Wd = {k for k in WK}
    for t in range(N):
        for l in range(N):
            k = G[t, l]
            if k not in Wd: continue
            a = walk_topic(l, t)
            if not a: miss.append((l, t, TN[k])); continue
            W[a] += 1
            for dl in (-1, 0, 1):
                for dt in (-1, 0, 1):
                    if not dl and not dt: continue
                    x, y = l + dl, t + dt
                    if not (0 <= x < N and 0 <= y < N): continue
                    kk = G[y, x]
                    if kk in Wd: continue
                    b = bump_topic(l, t, x, y)
                    if not b: bmiss.append((l, t, x, y, TN[kk])); continue
                    if 'UNREACHABLE' in b: bad_un.append((l, t, x, y, TN[kk]))
                    B[b] += 1
    print(json.dumps({'walk': W, 'bump': B}, ensure_ascii=False, indent=0))
    print('walk miss', len(miss), miss[:10]); print('bump miss', len(bmiss), bmiss[:10]); print('unreachable touched', len(bad_un), bad_un[:5])
    if miss or bmiss or bad_un: raise SystemExit('หยุด: มีพื้นที่หรือสิ่งที่ชนที่ไม่มีหัวข้อ')
    json.dump({'walk': W, 'bump': B}, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
main()
