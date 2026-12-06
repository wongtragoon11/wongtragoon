// ตรวจไวยากรณ์ของตัวเกม ตัวโหลด และ JSON ชุดเสียง (ทดสอบเท่านั้น) ใช้: node chk.js ไฟล์เกม
const fs=require('fs');const h=fs.readFileSync(process.argv[2],'utf8');let bad=0;
const re=/<script([^>]*)>/g;let m,last=null;const scripts=[];while((m=re.exec(h))){const a=m.index+m[0].length,b=h.indexOf('</script>',a);scripts.push([m[1],h.slice(a,b)])}
for(const [attr,src] of scripts){const id=(/id="([a-z0-9]+)"/.exec(attr)||[])[1]||'';
  if(/application\/json/.test(attr)){try{JSON.parse(src);console.log(id,'json ok')}catch(e){bad++;console.log(id,'JSON ERR',e.message)}}
  else if(id==='game'){try{new Function('"use strict";return async function(){'+src+'\n}');console.log('game parse ok',src.length)}catch(e){bad++;console.log('GAME PARSE ERR',e.message)}}
  else if(src.length>5000){try{new Function('return async function(){'+src+'\n}');console.log('loader parse ok',src.length)}catch(e){bad++;console.log('LOADER PARSE ERR',e.message)}}}
process.exit(bad?1:0);
