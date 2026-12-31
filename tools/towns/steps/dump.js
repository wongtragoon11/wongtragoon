// พิมพ์ผังย่อของสองแผนที่ (ช่องละ 8 ก้าว) และรายการจุดทั้งหมด ลง /tmp/town-ชื่อ.txt
const fs = require('fs');
module.exports = async X => {
  for (const [nm, M] of [['T', X.T], ['W', X.W]]) {
    const r = await X.ev(`(()=>{const RES=4,MW=window.__MW,WT=(window.__AUDIO.WATERS||[]),X0=${M.X},Y0=${M.Y},o=[],names={};for(let y=0;y<800;y+=RES){let row=[];for(let x=0;x<800;x+=RES){let s='?';try{const f=mkFl(X0+x,Y0+y);s=f?String(f.sf):'';if(!s){for(const w of WT){const B=w.bb;if(X0+x<B[0]||X0+x>B[2]||Y0+y<B[1]||Y0+y>B[3])continue;let d;if(w.c)d=Math.hypot(X0+x-w.x,Y0+y-w.y)-w.r;else{const ax=w.x1,ay=w.y1,bx=w.x2,by=w.y2,L=(bx-ax)**2+(by-ay)**2||1,t=Math.max(0,Math.min(1,((X0+x-ax)*(bx-ax)+(Y0+y-ay)*(by-ay))/L));d=Math.hypot(X0+x-ax-t*(bx-ax),Y0+y-ay-t*(by-ay))-w.w}if(d<=0){s='WATER';break}else if(d<=(w.mud||0)){s='MUD'}}}if(!s)s=String(MW.surf(X0+x,Y0+y)||'')}catch(e){s='!'+e.message}let b=0;try{b=solidAt(X0+x,Y0+y)?1:0}catch(e){b=2}row.push(b?'#':s)}o.push(row)}
      const P=W.filter(w=>w&&w.z==='${M.id}'&&Number.isFinite(w.x)).map(w=>[w.x-X0,w.y-Y0,w.n||'',w.npc?'npc':w.go?'go':w.mk?'mk'+(w.mk[2]||''):w.mw?'mw':'?',w.lm?1:0]);
      return {o,P,wt:WT.filter(w=>/^mk/.test(String(w.id))).slice(0,4).map(w=>JSON.stringify(w).slice(0,300)),outs:MW.sys.world.outs('${M.id}').map(w=>[w.x-X0,w.y-Y0,w.n])}})()`);
    const key = {}, ch = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; let n = 0;
    const lines = r.o.map(row => row.map(s => { if (!(s in key)) key[s] = s[0] === '#' ? '#' : ch[n++] || '~'; return key[s] }).join(''));
    fs.writeFileSync('/tmp/town-' + nm + '.txt', lines.join('\n') + '\n\nKEY ' + JSON.stringify(key) + '\n\nOUTS ' + r.outs.length + '\n' + r.outs.map(p => p.join(' ')).join('\n') + '\n\nPOINTS ' + r.P.length + '\n' + r.P.map(p => p.join(' ')).join('\n') + '\n');
    console.log(r.wt.join('\n'));console.log(nm, M.id, 'จุด', r.P.length, 'ที่หมาย', r.outs.length, 'พื้น', JSON.stringify(key));
  }
};
