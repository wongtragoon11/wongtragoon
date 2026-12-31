// จำลองเดินอัตโนมัติแบบเร็ว (กติกาเดียวกับวงเดินของเกม: MW.next ก่อน แล้วก้าวตรง แล้วก้าวอ้อม กันวน) จากจุดเริ่มไปทุกจุดที่มีชื่อ บอกจุดที่ไปไม่ถึง
module.exports = async X => {
  for (const [nm, M, starts] of [['เมือง', X.T, [[215, 391], [10, 780], [400, 402], [600, 300]]], ['ทางหลวง', X.W, [[210, 376], [400, 402]]]]) {
    for (const s of starts) {
      const r = await X.ev(`(()=>{const MW=window.__MW,X0=${M.X},Y0=${M.Y},P=W.filter(w=>w&&w.z==='${M.id}'&&Number.isFinite(w.x)&&w.n&&!w.lm),bad=[],why={};let ok=0,steps=0;
       const free=(ax,ay)=>{const q=zoneAt(S.x+ax,S.y+ay);return !!q&&q.id==='${M.id}'&&!npcBlk(S.x+ax,S.y+ay,q)&&(!!solidAt(S.x,S.y)||!solidAt(S.x+ax,S.y+ay))&&!MW.blk(S.x+ax,S.y+ay,S.x,S.y)};
       const sx0=S.x,sy0=S.y;posAllow();
       for(const w of P){S.x=X0+${s[0]};S.y=Y0+${s[1]};const g={n:w.n,x:w.x,y:w.y,z:w.z,npc:w.npc},H=[];let res='';
        for(let i=0;i<6000;i++){const dx=g.x-S.x,dy=g.y-S.y,dd=Math.hypot(dx,dy);if(dd<1){res='ok';break}if(g.npc&&dd<=2){res='ok';break}
         const sx=Math.sign(dx),sy=Math.sign(dy);let ch=MW.next(g);const bk=H[H.length-1];
         for(const q of [0,1])for(const a of [[sx,sy],[sx,0],[0,sy]]){if(!ch&&(a[0]||a[1])&&(q||(S.x+a[0])+','+(S.y+a[1])!==bk)&&free(a[0],a[1]))ch=a}
         if(!ch){const sd=sx&&!sy?[[0,1],[0,-1]]:sy&&!sx?[[1,0],[-1,0]]:[];for(const a of sd){if(free(a[0],a[1])){ch=a;break}}}
         const key=S.x+','+S.y;if(H.filter(k=>k===key).length>=3){res='วน';break}H.push(key);if(H.length>12)H.shift();
         if(!ch){res='ไม่มีทาง';break}if(!free(ch[0],ch[1])){res='ก้าวไม่ได้';break}S.x+=ch[0];S.y+=ch[1];steps++}
        if(res==='ok')ok++;else{res=res||'เกิน 6000 ก้าว';why[res]=(why[res]||0)+1;bad.push([w.x-X0,w.y-Y0,w.n.slice(0,44),res,S.x-X0,S.y-Y0])}}
       S.x=sx0;S.y=sy0;posNote();return {ok,all:P.length,bad,why,steps}})()`);
      console.log('##', nm, 'เริ่ม', s.join(','), 'ถึง', r.ok, 'จาก', r.all, 'ก้าวรวม', r.steps, JSON.stringify(r.why));
      console.log(r.bad.slice(0, 40).map(b => '   ' + b.join(' ')).join('\n'));
    }
  }
};
