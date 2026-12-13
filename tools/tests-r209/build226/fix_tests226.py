#!/usr/bin/env python3
# รอบ 226: ปรับชุดทดสอบของรอบก่อน (r204 r207 r217) ให้ตรงกับเสียงเดินและพื้นชุดใหม่ของย่านรื่นรมย์ (ผู้บงการเลือก หน้าเลือกเสียงชุดที่ 11 และ 12)
# ข้อที่ตรวจชุดเสียงเท้า 5 ชุดเดิม (mwconc mwstone mwtile mwgrass mwgravel) และพื้น 10 แบบเดิม (mwr ถึง mww) เปลี่ยนไปตรวจชุดใหม่ 18 ชุดและพื้น 30 พื้นที่ ความหมายของข้อเดิมคงอยู่
# ใช้: python3 -I fix_tests226.py โฟลเดอร์tests-r209 data226.json
import sys, os, json
T9, DATA = sys.argv[1:3]; D = json.load(open(DATA, encoding='utf8'))
J = lambda o: json.dumps(o, ensure_ascii=False)
F = {k: os.path.join(T9, k) for k in ('r204/t_foot.js', 'r207/t_hw.js', 'r217/t_condo.js', 'r222/t222c.js', 'r206/t_mwphone.js', 'r206/t_mw.js', 'r209/t_life.js', 'r225/t_bag225.js')}
S = {k: open(p, encoding='utf8').read() for k, p in F.items()}
def rep(f, o, n, cnt=1):
    c = S[f].count(o)
    if c != cnt: raise SystemExit('หยุด: %s พบ %d ที่ (ต้อง %d): %r' % (f, c, cnt, o[:90]))
    S[f] = S[f].replace(o, n)
HARD = ', '.join('%s: 1' % g for g in D['FSETS'])
# ---------- r204 ----------
f = 'r204/t_foot.js'
rep(f, "const HARD = { street77: 1, carpet77: 1, mwconc: 1, mwtile: 1, mwgravel: 1, mwstone: 1 }", "const HARD = { street77: 1, carpet77: 1, %s }/* รอบ 226: ชุดเสียงเท้าของโลกปัจจุบัน 18 ชุด ก้าวเดี่ยวสั้นตามธรรมชาติ (เหมือนในตัวเกม) */" % HARD)
rep(f, "T('ก4 จำนวนชุดเสียงเท้าทั้งหมด 24 ชุด (รอบ 206 เพิ่ม 3 ชุด รอบ 207 เพิ่ม 2 ชุดของโลกปัจจุบัน) ไม่มีชุดว่าง ชุดแผ่นหินมี 3 ไฟล์ ชุดอื่นอย่างน้อย 4 ไฟล์', Object.keys(FT).length === 24 && Object.keys(FT).every(k => FT[k].length >= (k === 'mwstone' ? 3 : 4)),",
    "T('ก4 จำนวนชุดเสียงเท้าทั้งหมด 37 ชุด (รอบ 226: ชุดของโลกปัจจุบัน 5 ชุดเดิมออก ชุดใหม่ 18 ชุด) ไม่มีชุดว่าง ชุดของโลกปัจจุบันอย่างน้อย 3 ไฟล์ (ก้าวเดี่ยวที่ไม่ซ้ำกัน) ชุดอื่นอย่างน้อย 4 ไฟล์', Object.keys(FT).length === 37 && Object.keys(FT).every(k => FT[k].length >= (/^m5/.test(k) ? 3 : 4)),")
rep(f, "short.length === 0 && usedWalk.length === 20,", "short.length === 0 && usedWalk.length === 33/* รอบ 226: 20 - 5 + 18 */,")
rep(f, "eout.length === 0 && Object.keys(eff).length === 66", "eout.length === 0 && Object.keys(eff).length === 86/* รอบ 226: พื้นของโลกปัจจุบัน 10 แบบเดิมเป็น 30 พื้นที่ */")
rep(f, "lv.bad.length === 0 && lv.eff === 66, lv);", "lv.bad.length === 0 && lv.eff === 86/* รอบ 226 */, lv);")
# ---------- r217 ----------
f = 'r217/t_condo.js'
rep(f, "h.sf === 'mwc' &&", "h.sf === 'm5lobby'/* รอบ 226: พื้นล็อบบี้แยกพื้นที่ */ &&")
rep(f, "h.sf === 'mww' &&", "h.sf === 'm5room_wood'/* รอบ 226 */ &&")
# ---------- r207 ----------
f = 'r207/t_hw.js'
rep(f, "au.n === 58 && au.url === 58 && au.c6 === 23 && au.c220 === 8 && au.c7 === 27 /* รอบ 220: เสียงเท้าคอนกรีต 8 ไฟล์แทนเป็นเสียงบันทึกจริง */ && au.prob.length === 0 && au.own.length === 0 && au.used.length === 0 && J(au.lp) === J([0.1, 16.1]) && au.grav === 8, au);",
    "au.n === 21 && au.url === 21 && au.c6 === 13 && au.c220 === 0 && au.c7 === 8 /* รอบ 226: เสียงเท้า 5 ชุด 35 ไฟล์และเสียงชน 2 ไฟล์ออกจากเกม (รอบ 206 เหลือ 13 รอบ 207 เหลือ 8) เสียงใหม่ตรวจใน r226 */ && au.prob.length === 0 && au.own.length === 0 && au.used.length === 0 && J(au.lp) === J([0.1, 16.1]) && au.grav === 0, au);")
rep(f, "await Q(\"(window.__AUDIO.knWant(window.__MW.sys.audio.FILES,1),1)\");", "await Q(\"(window.__AUDIO.knWant(window.__MW.sys.audio.FILES.concat(window.__MW.sys.audio.FILES26),1),1)\");/* รอบ 226 */", 2)
rep(f, "F=A.FILES.filter(n=>/^r_mw(gravel|stone|tile|conc|grass|car)_/.test(n));", "F=A.FILES.concat(A.FILES26).filter(n=>/^r_(m5(?!k)[a-z0-9]+|mwcar)_/.test(n));/* รอบ 226: เสียงเท้าชุดใหม่ 82 ไฟล์ */")
rep(f, "const g = (ms || []).filter(x => /gravel/.test(x[0]))", "const g = (ms || []).filter(x => /m5grv/.test(x[0]))")
rep(f, "T('ก9 วัดจากเสียงที่ถอดรหัสจริง: เสียงเท้าบนกรวด 8 ไฟล์ ทุกไฟล์มีก้าวเดียว ยาวไม่เกิน 0.26 วินาที (เดิม 0.49 วินาทีและมีเสียงก้าวถัดไปติดท้าย)', g.length === 8 && g.every(x => x[2] === 1 && x[1] <= 260 && x[1] >= 100), g);",
    "T('ก9 วัดจากเสียงที่ถอดรหัสจริง: เสียงเท้าบนกรวดชุดใหม่ (รอบ 226) 5 ไฟล์ ทุกไฟล์มีก้าวเดียว ยาว 0.1 ถึง 0.5 วินาที', g.length === 5 && g.every(x => x[2] === 1 && x[1] <= 500 && x[1] >= 100), g);")
rep(f, "T('ก10 เสียงเท้าทุกไฟล์ของโลกปัจจุบัน (35 ไฟล์ 5 ชุด) มีก้าวเดียวต่อไฟล์', foot.length === 35 &&", "T('ก10 เสียงเท้าทุกไฟล์ของโลกปัจจุบัน (รอบ 226: 82 ไฟล์ 18 ชุด) มีก้าวเดียวต่อไฟล์', foot.length === 82 &&")
WANT = {'m5' + t: [D['FS'][t], D['SN'][t], D['G26'][D['FS'][t]][0]] for t in D['WT']}
i = S[f].index("    const want = { mwr: ['mwconc', 'ถนนคอนกรีต', 8],"); j = S[f].index('\n', i)
if S[f].count("    const want = { mwr: ['mwconc', 'ถนนคอนกรีต', 8],") != 1: raise SystemExit('หยุด: want')
S[f] = S[f][:i] + "    const want = %s;/* รอบ 226: พื้น 30 พื้นที่ [ชุดเสียงเท้า ชื่อพื้น จำนวนไฟล์] ตามที่ผู้บงการเลือก */" % J(WANT) + S[f][j:]
rep(f, "fsu.length === 8 && fsu.every(x => want[x[0]] && x[1] === want[x[0]][0] && x[2] === want[x[0]][1] && x[3] === want[x[0]][2] && x[4] > 0) && new Set(fsu.map(x => x[1])).size === 5, fsu);",
    "fsu.length === 30 && fsu.every(x => want[x[0]] && x[1] === want[x[0]][0] && x[2] === want[x[0]][1] && x[3] === want[x[0]][2] && x[4] > 0) && new Set(fsu.map(x => x[1])).size === 18/* รอบ 226 */, fsu);")
SPOT = [[D['SN']['road_main'], 200, 293, 2, D['FS']['road_main']], [D['SN']['side_main'], 200, 288, 2, D['FS']['side_main']], [D['SN']['cross'], 299, 303, 0, D['FS']['cross']],
        [D['SN']['plaza_portal'], 296, 330, 2, D['FS']['plaza_portal']], [D['SN']['grass'], 100, 400, 2, D['FS']['grass']], [D['SN']['gravel'], 455, 420, 2, D['FS']['gravel']], [D['SN']['path'], 149, 330, 4, D['FS']['path']]]
i = S[f].index("    const SPOT = [['ถนนคอนกรีต', 200, 293, 2, 'conc'],"); j = S[f].index('\n', i)
S[f] = S[f][:i] + "    const SPOT = %s;/* รอบ 226: ที่เดิม 7 จุด ชื่อพื้นและชุดเสียงเท้าใหม่ */" % J(SPOT) + S[f][j:]
rep(f, "seq.every(n => new RegExp('^r_mw' + set + '_\\\\d$').test(n || ''))", "seq.every(n => new RegExp('^r_' + set + '_\\\\d$').test(n || ''))")
rep(f, "T('ค3 เดินจากถนนขึ้นทางเท้า เกมบอก เหยียบทางเท้าปูแผ่นหิน และเสียงเท้าเปลี่ยนจากชุดคอนกรีตเป็นชุดแผ่นหินทันที', J(sy) === J(['เหยียบทางเท้าปูแผ่นหิน']) && /^r_mwconc_/.test(ft0) && /^r_mwstone_/.test(ft), [sy, ft0, ft]);",
    "T('ค3 เดินจากถนนขึ้นทางเท้า เกมบอก เหยียบ%s และเสียงเท้าเปลี่ยนจากชุดคอนกรีตเป็นชุดพื้นปูนทันที (รอบ 226)', J(sy) === J(['เหยียบ%s']) && /^r_%s_/.test(ft0) && /^r_%s_/.test(ft), [sy, ft0, ft]);" % (D['SN']['side_main'], D['SN']['side_main'], D['FS']['road_main'], D['FS']['side_main']))
rep(f, "const s0=U.FSURF.mws.set;U.FSURF.mws={set:'mwconc',r:1,g:.58};U.FT.mwstone=['r_mwconc_1'];out.c2=M.chk().filter(t=>/ชี้ไปชุดเสียงเท้าที่ถูกต้อง|ครบ 5 ชุด/.test(t)).length;fx=[];window.__R5FXH.forEach(g=>{try{g(fx)}catch(e){}});out.f2=U.FSURF.mws.set==='mwstone'&&U.FT.mwstone.length===3;",
    "const s0=U.FSURF.m5side_main.set;U.FSURF.m5side_main={set:'%s',r:1,g:.58};U.FT.%s=['r_%s_1'];out.c2=M.chk().filter(t=>/ชี้ไปชุดเสียงเท้าที่ผู้บงการเลือก|ครบ 18 ชุด/.test(t)).length;fx=[];window.__R5FXH.forEach(g=>{try{g(fx)}catch(e){}});out.f2=U.FSURF.m5side_main.set==='%s'&&U.FT.%s.length===%d;/* รอบ 226: ทางเท้าริมถนนเลียบเมืองถูกชี้ไปชุดคอนกรีต ชุดพื้นปูนถูกแทนไฟล์ */"
    % (D['FS']['road_main'], D['FS']['side_main'], D['FS']['road_main'], D['FS']['side_main'], D['FS']['side_main'], D['G26'][D['FS']['side_main']][0]))
rep(f, "const A=window.__MW.sys.audio,U=window.__AUDIO,W2=A.wantL(),set=n=>(/^r_(mw[a-z]+)_/.exec(n)||[])[1],cur=A.curSet();", "const A=window.__MW.sys.audio,U=window.__AUDIO,W2=A.wantL(),set=n=>(/^r_(m5[a-z0-9]+)_/.exec(n)||[])[1],cur=A.curSet();")
rep(f, "firstFoot=P1.find(n=>/^r_mw(conc|grass|gravel|stone|tile)_/.test(n));", "firstFoot=P1.find(n=>/^r_m5(?!k)/.test(n));/* รอบ 226 */")
C6 = D['FS']['plaza_portal']
rep(f, "['r_mwtile_1','r_mwtile_2','r_mwcar_1','r_mwroad_1','r_mwgate_1'].forEach(n=>{sv[n]=U.KN.buf[n];delete U.KN.buf[n]});", "['r_%s_1','r_%s_2','r_mwcar_1','r_mwroad_1','r_mwgate_1'].forEach(n=>{sv[n]=U.KN.buf[n];delete U.KN.buf[n]});" % (C6, C6))
rep(f, "wl.cur === 'mwtile' && wl.firstFoot === 'mwtile' && wl.p1Long === 0 && wl.p2 >= 10 && wl.p2Foot === 0 && J(wl.q) === J(['r_mwgate_1', 'r_mwtile_1', 'r_mwtile_2', 'r_mwroad_1', 'r_mwcar_1'])",
    "wl.cur === '%s' && wl.firstFoot === '%s' && wl.p1Long === 0 && wl.p2 >= 10 && wl.p2Foot === 0 && J(wl.q.slice(0, 3)) === J(['r_mwgate_1', 'r_%s_1', 'r_%s_2']) && wl.q.indexOf('r_mwroad_1') > 2 && wl.q.indexOf('r_mwcar_1') > 2 && !wl.q.slice(3).some(n => /^r_m5(?!k)/.test(n))/* รอบ 226: ลานหน้าประตูมิติ = คอนกรีต แบบ 6 หัวคิวเป็นประตูมิติแล้วเสียงเท้า ไฟล์ยาวตามหลัง (ไฟล์อื่นที่ตัวคืนหน่วยความจำเพิ่งคืนอาจอยู่ในคิวด้วย ไม่ล็อกความยาวคิว) */" % (C6, C6, C6, C6))
# ---------- r222c: เสียงเดิมไม่เปลี่ยน ยกเว้นเสียงที่รอบ 226 เอาออกโดยตั้งใจ ----------
f = 'r222/t222c.js'
rep(f, "Object.keys(P0).every(n => JSON.stringify(P1[n]) === JSON.stringify(P0[n])));",
    "Object.keys(P0).filter(n => !/^r_mw(conc|stone|tile|grass|gravel|wall|fence)_\\d+$/.test(n)).every(n => JSON.stringify(P1[n]) === JSON.stringify(P0[n])) && Object.keys(P0).filter(n => /^r_mw(conc|stone|tile|grass|gravel|wall|fence)_\\d+$/.test(n)).every(n => !P1[n])/* รอบ 226: เสียงเท้า 5 ชุดและเสียงชน 2 ไฟล์ของโลกปัจจุบันออกจากเกมโดยตั้งใจ (ผู้บงการเลือกเสียงใหม่ทุกพื้นที่และทุกสิ่งที่ชน) */);")
# ---------- r206 โทรศัพท์: ชื่อพื้นใหม่ตามพื้นที่ ----------
f = 'r206/t_mwphone.js'
rep(f, "sy.indexOf('เหยียบทางเท้าปูแผ่นหิน') >= 0 && sy.indexOf('เหยียบทางม้าลาย') > sy.indexOf('เหยียบทางเท้าปูแผ่นหิน')",
    "sy.indexOf('เหยียบ%s') >= 0 && sy.indexOf('เหยียบ%s') > sy.indexOf('เหยียบ%s')/* รอบ 226: ชื่อพื้นตามพื้นที่และวัสดุที่เลือก */" % (D['SN']['side_main'], D['SN']['cross'], D['SN']['side_main']))
# ---------- r206 โลกปัจจุบัน: ไฟล์ พื้น ชื่อพื้น และเสียงชนของรอบ 226 ----------
f = 'r206/t_mw.js'; SN = D['SN']; FS = D['FS']
rep(f, "au.url === 58 && au.cred === 23 && au.c220 === 8", "au.url === 21 && au.cred === 13 && au.c220 === 0/* รอบ 226: เสียงเท้า 5 ชุดและเสียงชน 2 ไฟล์ออก */")
rep(f, "J(bed.wb.map(e => e[0])) === J(['r_mwwall_1', 'r_mwfence_1'])", "J(bed.wb.map(e => e[0])) === J(['r_m5kcon_1'])/* รอบ 226 */")
rep(f, "fsu.length === 8 && fsu.every(x => /^mw(conc|grass|gravel|stone|tile)$/.test(x[1]) && typeof x[2] === 'string' && x[2].length > 2 && x[3] === (x[1] === 'mwstone' ? 3 : 8))",
    "fsu.length === 30 && fsu.every(x => /^m5[a-z0-9]+$/.test(x[1]) && typeof x[2] === 'string' && x[2].length > 2 && x[3] >= 3)/* รอบ 226: พื้น 30 พื้นที่ ชุดละ 3 ถึง 6 ก้าว */")
rep(f, "โลกปัจจุบัน ยืนบน ลานปูกระเบื้อง/.test(t)", "โลกปัจจุบัน ยืนบน %s/.test(t)" % SN['plaza_portal'])
rep(f, "['เหยียบทางเท้าปูแผ่นหิน', 'เหยียบทางม้าลาย', 'เหยียบถนนคอนกรีต'].every(w => sy.indexOf(w) >= 0) && sy.indexOf('เหยียบทางเท้าปูแผ่นหิน') < sy.indexOf('เหยียบทางม้าลาย') && sy.indexOf('เหยียบทางม้าลาย') < sy.lastIndexOf('เหยียบถนนคอนกรีต')",
    "['เหยียบ{a}', 'เหยียบ{b}', 'เหยียบ{c}'].every(w => sy.indexOf(w) >= 0) && sy.indexOf('เหยียบ{a}') < sy.indexOf('เหยียบ{b}') && sy.indexOf('เหยียบ{b}') < sy.lastIndexOf('เหยียบ{c}')/* รอบ 226: ข้ามทางม้าลายแล้วถึงถนนในหมู่บ้าน */".format(a=SN['side_main'], b=SN['cross'], c=SN['road_vil']))
rep(f, "ft.n === 1 && ft.surf === 'mwr' && ft.set === 'mwconc' && /^r_mwconc_\\d$/.test(String(ft.last))", "ft.n === 1 && ft.surf === 'm5road_vil' && ft.set === '%s' && /^r_%s_\\d$/.test(String(ft.last))/* รอบ 226: ถนนในหมู่บ้าน = คอนกรีต แบบ 4 */" % (FS['road_vil'], FS['road_vil']))
rep(f, "wb[0] > wb0 && wb[1] === 'mw1', [sy, p, wb]", "wb[0] > wb0 && wb[1] === 'mw1_median'/* รอบ 226: เสียงชนตามสิ่งที่ชน */, [sy, p, wb]")
rep(f, "J(sg) === J(['mwg', 'mwgrass'])", "J(sg) === J(['m5grass', '%s'])" % FS['grass'])
rep(f, "J(sv) === J(['mwv', 'mwgravel'])", "J(sv) === J(['m5gravel', '%s'])" % FS['gravel'])
rep(f, "โลกปัจจุบัน ยืนบน ทางเท้าปูแผ่นหิน') >= 0)", "โลกปัจจุบัน ยืนบน %s') >= 0)" % SN['side_vil'])
rep(f, "J(sp) === J(['mwq', 'mwg', 'mwv'])", "J(sp) === J(['m5plaza_portal', 'm5grass', 'm5gravel'])/* รอบ 226 */")
rep(f, "T('ฎ1 ถอดรหัสได้ครบ 58 ไฟล์', dec.length === 58,", "T('ฎ1 ถอดรหัสได้ครบ 21 ไฟล์ (รอบ 226: เสียงเท้าและเสียงชนชุดเดิม 37 ไฟล์ออก ไฟล์ใหม่ตรวจใน r226)', dec.length === 21,")
rep(f, "const sets = ['mwconc', 'mwgrass', 'mwgravel', 'mwstone', 'mwtile', 'mwcar', 'mwcdoor'].map(", "const sets = ['mwcar', 'mwcdoor'].map(/* รอบ 226 */")
rep(f, "mw:['mwr','mws','mwx','mwp','mwq','mwg','mwv'].map(k=>[k,e[k],Math.round((e[k]-c)*10)/10])", "mw:%s.map(k=>[k,e[k],Math.round((e[k]-c)*10)/10])/* รอบ 226: พื้น 30 พื้นที่ */" % J(['m5' + t for t in D['WT']]))
rep(f, "ความดังที่ได้ยินจริงของพื้นโลกปัจจุบันทั้ง 7 แบบ", "ความดังที่ได้ยินจริงของพื้นโลกปัจจุบันทั้ง 30 พื้นที่")
rep(f, "['พื้นของโลกปัจจุบันหาย', \"delete window.__AUDIO.FSURF.mwr\", '/พื้น 8 แบบ/'],", "['พื้นของโลกปัจจุบันหาย', \"delete window.__AUDIO.FSURF.m5road_main\", '/พื้น 30 พื้นที่/'],/* รอบ 226 */")
rep(f, "['ชื่อพื้นหาย', \"delete window.__SURF.SURFN.mwg\", '/ชื่อพื้นที่เกมบอก/'],", "['ชื่อพื้นหาย', \"delete window.__SURF.SURFN.m5grass\", '/ชื่อพื้นที่เกมบอก/'],/* รอบ 226 */")
rep(f, "['ความดังของพื้นถูกแก้', \"window.__AUDIO.FSURF.mwg.g=1.6\", '/พื้น 8 แบบ/'],", "['ความดังของพื้นถูกแก้', \"window.__AUDIO.FSURF.m5grass.g=1.6\", '/พื้น 30 พื้นที่/'],/* รอบ 226 */")
rep(f, "['พื้นในร้านสะดวกซื้อหาย (รอบ 209)', \"delete window.__AUDIO.FSURF.mwf\", '/พื้น 8 แบบ/'],", "['พื้นในร้านสะดวกซื้อหาย (รอบ 209)', \"delete window.__AUDIO.FSURF.m5floor_store\", '/พื้น 30 พื้นที่/'],/* รอบ 226 */")
rep(f, "k=Object.keys(U.FT).find(k=>!/^mw/.test(k)&&U.FT[k].length);U.FT.mwconc=U.FT[k].slice()", "k=Object.keys(U.FT).find(k=>!/^m[w5]/.test(k)&&U.FT[k].length);U.FT.m5con2=U.FT[k].slice()/* รอบ 226: ชุดคอนกรีตของถนนเลียบเมือง */")
# ---------- r209 ชีวิตประจำวัน: พื้นร้านสะดวกซื้อ ชื่อพื้น และคิวเสียงเท้าชุดใหม่ ----------
f = 'r209/t_life.js'; SN = D['SN']
rep(f, "J(w.surf) === J(['mwf', 'mwq'])", "J(w.surf) === J(['m5floor_store', 'm5plaza_store'])/* รอบ 226: พื้นตามพื้นที่ */")
rep(f, "/ยืนบน ลานปูกระเบื้อง/.test(t)", "/ยืนบน %s/.test(t)" % SN['plaza_store'])
rep(f, "w.sy.some(t => t === 'เหยียบพื้นกระเบื้องในร้านสะดวกซื้อ')", "w.sy.some(t => t === 'เหยียบ%s')/* รอบ 226 */" % SN['floor_store'])
rep(f, "ยืนบน พื้นกระเบื้องในร้านสะดวกซื้อ", "ยืนบน %s" % SN['floor_store'])
rep(f, "ev.p1 === 39 && ev.n0 === 39 && ev.n1 === 39 && ev.n2 === 39", "ev.p1 === 84 && ev.n0 === 84 && ev.n1 === 84 && ev.n2 === 84/* รอบ 226: คิวด่วน = ประตูมิติ 2 ไฟล์ + เสียงเท้า 18 ชุด 82 ไฟล์ (เสียงชนย้ายไปคิวไม่ด่วน) */")
# ---------- r225 กระเป๋า: ข่าวรอบ 225 อยู่เหนือข่าวรอบก่อน ข่าวของรอบที่ใหม่กว่า (226 ขึ้นไป) อยู่เหนือได้ ----------
f = 'r225/t_bag225.js'
rep(f, "top:!!n&&!NEWS.some(x=>x&&x!==n&&x.id>=n.id),", "top:!!n&&!NEWS.some(x=>x&&x!==n&&x.id>=n.id&&!/^r2(2[6-9]|[3-9]\\d)/.test(String(x.gd||''))),/* รอบ 226: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */")
for k, p in F.items(): open(p, 'w', encoding='utf8').write(S[k])
print('ปรับชุดทดสอบ r204 r207 r217 ครบ')
