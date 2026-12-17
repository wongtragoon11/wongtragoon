// ตัวหั่นไฟล์เกมครั้งแรก (รอบ 232): อ่าน index.html แล้วสร้างไฟล์ย่อยใน src/game/ ตามแผนใน plan.json
// ข้อความทุกตัวอักษรถูกคัดลอกตรงตัว ไม่มีการแก้ ย้ายลำดับ หรือจัดรูปใหม่ ลำดับการทำงานเดิมเก็บไว้ในเลขลำดับของ //#region
const fs=require("fs"),path=require("path"),crypto=require("crypto");
const acorn=require("/opt/npm-tools/node_modules/acorn");
const OPT={ecmaVersion:"latest",allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true,sourceType:"script"};
const REPO=process.argv[2],OUT=path.join(REPO,"src/game");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const html=fs.readFileSync(path.join(REPO,"index.html"));
const GT=Buffer.from('<script type="text/plain" id="game">'),ET=Buffer.from("</script>");
const gs=html.indexOf(GT)+GT.length,ge=html.indexOf(ET,gs);
const ls=html.lastIndexOf(Buffer.from("<script>"))+8,le=html.indexOf(ET,ls);
const game=html.slice(gs,ge).toString("utf8"),loader=html.slice(ls,le).toString("utf8");
if(!Buffer.from(game,"utf8").equals(html.slice(gs,ge))||!Buffer.from(loader,"utf8").equals(html.slice(ls,le)))throw new Error("ถอดรหัส UTF-8 ไม่ตรงไบต์เดิม");
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,"plan.json")));
const FILES={SEC:"security-guard.js",AUD:"audio-engine.js",CMB:"combat-system.js",DAT:"game-data.js",UI:"ui-manager.js",CORE:"game-core.js",WLD:"world-system.js",SCT:"sect-npc-system.js",ITM:"item-economy-system.js",PREM:"topup-system.js",MW:"modern-world.js"};
// แบ่งช่องว่างและคอมเมนต์ระหว่างสองคำสั่ง: คืนจำนวนตัวอักษรที่ยังเป็นของคำสั่งก่อนหน้า (คอมเมนต์ท้ายบรรทัดเดียวกัน) ที่เหลือเป็นหัวของคำสั่งถัดไป
function splitLead(lead){let p=0;for(;;){while(p<lead.length&&(lead[p]===" "||lead[p]==="\t"||lead[p]==="\r"))p++;
  if(p>=lead.length)return lead.length;
  if(lead[p]==="\n")return p+1;
  if(lead.startsWith("/*",p)){const e=lead.indexOf("*/",p+2);if(e<0)return lead.length;const c=lead.slice(p,e+2);
    if(/=====|^\/\*\s*-{4,}/.test(c))return p;p=e+2;continue}
  if(lead.startsWith("//",p)){const e=lead.indexOf("\n",p);return e<0?lead.length:e+1}
  return p}}
function nameOf(src,n){try{
  if(n.type==="FunctionDeclaration")return n.id.name;
  if(n.type==="VariableDeclaration")return n.declarations.map(d=>d.id.type==="Identifier"?d.id.name:"{..}").join(",");
  if(n.type==="ExpressionStatement"){const e=n.expression;
    if(e.type==="AssignmentExpression")return src.slice(e.left.start,e.left.end).slice(0,28)+"=";
    if(e.type==="CallExpression")return src.slice(e.callee.start,e.callee.end).slice(0,22)+(e.arguments[0]&&e.arguments[0].type==="Identifier"?"("+e.arguments[0].name+")":"()")}}catch(e){}
  return ""}
function labelOf(text,names){const cs=text.match(/\/\*[\s\S]*?\*\//g)||[];let t="";
  for(const c of cs.slice(0,6)){if(/=====|PATCH ?\d|PATCH [A-Z]|^\/\*+\s*(รอบ|อัปเดต|-{4})|รอบ(ที่)? ?\d/.test(c)){t=c;break}}
  if(t){t=t.replace(/^\/\*+/,"").replace(/\*+\/$/,"").replace(/[=\-]{3,}/g," ").replace(/\s+/g," ").trim()}
  const nm=names.filter(Boolean).slice(0,5).join(" ");
  let out=t?(t.length>84?t.slice(0,84)+"…":t):"";if(!out||out.length<8)out=nm.slice(0,110)||text.replace(/\s+/g," ").trim().slice(0,60);
  else if(nm)out+=" | "+nm.slice(0,56);
  return out.replace(/[\r\n]/g," ").replace(/\*\//g,"").trim()}
function chunksOf(src,stmts,cats,from0){ // คืนรายการ {a,b,cat,start,end} โดย start..end ครอบคลุมต่อเนื่องไม่มีช่องว่าง
  const cut=[from0];for(let i=1;i<stmts.length;i++){const lead=src.slice(stmts[i-1].end,stmts[i].start);cut.push(stmts[i-1].end+splitLead(lead))}
  return cut}
// ================= บล็อกเกม =================
const GB=acorn.parse(game,OPT).body;if(GB.length!==plan.cat.length)throw new Error("แผนไม่ตรงกับไฟล์");
const cutG=chunksOf(game,GB,plan.cat,0);
const ORDER=['core/engine.js','systems/goodsSystem.js','core/stateManager.js','systems/worldSystem.js','systems/citySystem.js','systems/timeWeatherSystem.js','systems/characterSystem.js','systems/housingSystem.js','systems/economySystem.js','systems/interactionSystem.js','systems/audioSystem.js','systems/databaseSystem.js','systems/bodySystem.js','systems/lifeSystem.js','systems/shopSystem.js','systems/jobSystem.js','systems/careerSystem.js','systems/trafficSystem.js','systems/citizenSystem.js','systems/homeSystem.js','systems/bikeSystem.js','systems/phoneSystem.js','systems/cafeSystem.js','systems/carSystem.js'];
const mwFirst=plan.cat.indexOf("MW",1019),mwA=1039,mwB=1062;
if(plan.cat[mwA]!=="MW"||plan.cat[mwB]!=="MW"||plan.cat[mwB+1]==="MW")throw new Error("ช่วงโลกปัจจุบันไม่ตรง");
const segs=ORDER.map(f=>{let t=fs.readFileSync(path.join(REPO,"src/modern",f),"utf8");if(!t.endsWith("\n"))t+="\n";return {f,seg:"/* ---- src/modern/"+f+" ---- */\n"+t}});
const p0=game.indexOf(segs[0].seg);if(p0<0)throw new Error("ไม่พบไฟล์แรกของโลกปัจจุบันในไฟล์เกม");
let p=p0;for(const s of segs){if(!game.startsWith(s.seg,p))throw new Error("ไฟล์ "+s.f+" ไม่ตรงกับไฟล์เกม");s.pos=p;p+=s.seg.length}
const pEnd=p,TAIL="/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 230) ===== */\n";
if(!game.startsWith(TAIL,pEnd))throw new Error("ไม่พบท้ายบล็อกโลกปัจจุบัน");
if(!(cutG[mwA]<p0&&p0<GB[mwA].start&&pEnd<=GB[mwB+1].start&&GB[mwB].end<=pEnd))throw new Error("ขอบเขตโลกปัจจุบันไม่ตรงกับคำสั่ง");
const items=[]; // ลำดับการประกอบของบล็อกเกม
let i=0;while(i<GB.length){
  if(i===mwA){
    items.push({kind:"region",cat:"MW",text:game.slice(cutG[mwA],p0),names:[],fix:"หัวบล็อกโลกปัจจุบันและโลกมนุษย์ (คอมเมนต์สรุปทุกรอบ) ไฟล์ต้นฉบับอยู่ใน src/modern/"});
    for(const s of segs)items.push({kind:"include",cat:"MW",path:"src/modern/"+s.f,len:s.seg.length});
    items.push({kind:"region",cat:"MW",text:TAIL,names:[],fix:"ท้ายบล็อกโลกปัจจุบันและโลกมนุษย์"});
    i=mwB+1;const st=pEnd+TAIL.length;let j=i;const big=k=>GB[k].end-GB[k].start>=8000;while(j+1<GB.length&&plan.cat[j+1]===plan.cat[i]&&!big(j)&&!big(j+1))j++;
    const end=j+1<GB.length?cutG[j+1]:game.length;items.push({kind:"region",cat:plan.cat[i],text:game.slice(st,end),names:GB.slice(i,j+1).map(n=>nameOf(game,n)),a:i,b:j});i=j+1;continue}
  let j=i;const big=k=>GB[k].end-GB[k].start>=8000;while(j+1<GB.length&&plan.cat[j+1]===plan.cat[i]&&j+1!==mwA&&!big(j)&&!big(j+1))j++;
  const end=j+1<GB.length?cutG[j+1]:game.length;
  items.push({kind:"region",cat:plan.cat[i],text:game.slice(cutG[i],end),names:GB.slice(i,j+1).map(n=>nameOf(game,n)),a:i,b:j});i=j+1}
// ตรวจ: ต่อกลับต้องได้ข้อความเดิมทุกตัวอักษร
const back=items.map(it=>it.kind==="include"?segs.find(s=>"src/modern/"+s.f===it.path).seg:it.text).join("");
if(back!==game)throw new Error("ต่อกลับไม่ตรงกับไฟล์เกมเดิม");
// ================= บล็อกตัวเริ่มเกม =================
const LW=acorn.parse(loader,OPT).body[0].expression.callee.body;const LS=LW.body;
const lhead=loader.slice(0,LS[0].start),ltail=loader.slice(LW.end-1);
if(lhead!=="\n(async()=>{"||ltail!=="})();\n")throw new Error("หัวท้ายตัวเริ่มเกมไม่ตรงที่คาด "+JSON.stringify([lhead,ltail]));
const cutL=chunksOf(loader,LS,plan.lcat,LS[0].start);
const litems=[{kind:"region",raw:1,cat:"SEC",text:lhead,names:[],fix:"หัวห่อของตัวเริ่มเกม (เปิดฟังก์ชัน async) ห้ามแก้"}];
i=0;while(i<LS.length){let j=i;const big=k=>LS[k].end-LS[k].start>=8000;while(j+1<LS.length&&plan.lcat[j+1]===plan.lcat[i]&&!big(j)&&!big(j+1))j++;
  const end=j+1<LS.length?cutL[j+1]:LW.end-1;litems.push({kind:"region",cat:plan.lcat[i],text:loader.slice(cutL[i],end),names:LS.slice(i,j+1).map(n=>nameOf(loader,n)),a:i,b:j});i=j+1}
litems.push({kind:"region",raw:1,cat:"SEC",text:ltail,names:[],fix:"ท้ายห่อของตัวเริ่มเกม (ปิดฟังก์ชันและสั่งทำงาน) ห้ามแก้"});
if(litems.map(x=>x.text).join("")!==loader)throw new Error("ต่อกลับตัวเริ่มเกมไม่ตรง");
// ================= เขียนไฟล์ =================
const HEAD=JSON.parse(fs.readFileSync(path.join(__dirname,"headers.json"),"utf8"));
const out={};for(const k in FILES)out[k]=[];
const pad=n=>String(n).padStart(6,"0");
const bad=/^\/\/#(region|endregion|include) \[/m;
function emit(list,block){list.forEach((it,k)=>{const seq=pad((k+1)*10);
  if(it.kind==="include"){out[it.cat].push("//#include ["+block+" "+seq+"] "+it.path);return}
  if(bad.test(it.text))throw new Error("ข้อความเกมมีบรรทัดที่เหมือนเครื่องหมายแบ่งส่วน");
  const lab=it.fix||labelOf(it.text,it.names);
  out[it.cat].push("//#region ["+block+" "+seq+(it.raw?" raw":"")+"] "+lab+"\n"+it.text+"\n//#endregion ["+block+" "+seq+"]")})}
emit(items,"game");emit(litems,"loader");
fs.mkdirSync(OUT,{recursive:true});
const rep=[];for(const k in FILES){const body=HEAD[k].map(l=>"// "+l).join("\n")+"\n\n"+out[k].join("\n\n")+"\n";fs.writeFileSync(path.join(OUT,FILES[k]),body);rep.push(FILES[k].padEnd(26)+String(out[k].length).padStart(4)+" ส่วน "+String(body.length).padStart(8)+" ตัวอักษร "+String(body.split("\n").length).padStart(6)+" บรรทัด")}
console.log(rep.join("\n"));
console.log("บล็อกเกม",items.length,"ชิ้น (รวม include",items.filter(x=>x.kind==="include").length+")","ตัวเริ่มเกม",litems.length,"ชิ้น");
console.log("game sha256",sha(html.slice(gs,ge)),"chars",game.length,"| loader sha256",sha(html.slice(ls,le)),"chars",loader.length);
