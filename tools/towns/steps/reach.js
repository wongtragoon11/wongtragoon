// ไล่ทางเดินเท้าจากจุดมาถึงของแต่ละแผนที่ด้วยกติกาชนเดียวกับตัวเดินของเกม แล้วบอกจุดและห้องที่เดินไม่ถึง จุดที่ชิดกัน ชื่อซ้ำ และจุดที่ตั้งบนพื้นผิดที่
module.exports = async X => {
  for (const [nm, M, sx, sy] of [['เมือง', X.T, 215, 390], ['ทางหลวง', X.W, 210, 375]]) {
    const r = await X.ev(`(()=>{const MW=window.__MW,X0=${M.X},Y0=${M.Y},N=800,seen=new Uint8Array(N*N),q=[${sx},${sy}],blk=(x,y,fx,fy)=>!zoneAt(X0+x,Y0+y)||zoneAt(X0+x,Y0+y).id!=='${M.id}'||!!solidAt(X0+x,Y0+y)||!!MW.blk(X0+x,Y0+y,X0+fx,Y0+fy);seen[${sy}*N+${sx}]=1;
      for(let i=0;i<q.length;i+=2){const x=q[i],y=q[i+1];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=N||ny>=N||seen[ny*N+nx])continue;if(blk(nx,ny,x,y))continue;seen[ny*N+nx]=1;q.push(nx,ny)}}
      const ok=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&seen[y*N+x],near=(x,y)=>{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(ok(x+dx,y+dy))return 1;return 0};
      const P=W.filter(w=>w&&w.z==='${M.id}'&&Number.isFinite(w.x)&&w.n),lost=P.filter(w=>!near(w.x-X0,w.y-Y0)).map(w=>[w.x-X0,w.y-Y0,w.n]);
      const SU=window.__SURF,cnt={},un={};for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s='';try{s=String(SU.at(X0+x,Y0+y))}catch(e){s='!'}const so=!!solidAt(X0+x,Y0+y);if(so)continue;cnt[s]=(cnt[s]||0)+1;if(!seen[y*N+x]&&s!=='m5grass'){const k=s+' '+(x>>4<<4)+','+(y>>4<<4);un[k]=(un[k]||0)+1}}
      const nmC={};P.forEach(w=>{const k=w.n.replace(/ \\(.*/,'');nmC[k]=(nmC[k]||0)+1});const dup=Object.entries(nmC).filter(e=>e[1]>1).map(e=>e[0]+' x'+e[1]);
      const close=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(a.x===b.x&&a.y===b.y)close.push(a.n+' = '+b.n+' @'+(a.x-X0)+','+(a.y-Y0))}
      const onRoad=P.filter(w=>{let s='';try{s=String(SU.at(w.x,w.y))}catch(e){}return /road|cross/.test(s)}).map(w=>[w.x-X0,w.y-Y0,w.n]);
      return {n:q.length/2,lost,cnt,un,dup,close,onRoad,all:P.length}})()`);
    console.log('##', nm, 'เดินถึง', r.n, 'ช่อง จุด', r.all);
    console.log('พื้น', JSON.stringify(r.cnt));
    console.log('จุดที่เดินไม่ถึง', r.lost.length, JSON.stringify(r.lost).slice(0, 3000));
    console.log('พื้นที่เดินไม่ถึง', JSON.stringify(r.un).slice(0, 2500));
    console.log('ชื่อซ้ำ', JSON.stringify(r.dup).slice(0, 2500));
    console.log('จุดทับกัน', JSON.stringify(r.close).slice(0, 1500));
    console.log('จุดบนผิวถนน', JSON.stringify(r.onRoad).slice(0, 1500));
  }
};
