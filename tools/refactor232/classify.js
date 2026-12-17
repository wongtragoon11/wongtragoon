// จัดหมวดคำสั่งระดับบนสุดของโค้ดเกม (บล็อก game) และตัวเริ่มเกม (บล็อก loader) ไม่แก้ข้อความใดๆ
const fs=require("fs");const acorn=require("/opt/npm-tools/node_modules/acorn");
const OPT={ecmaVersion:"latest",allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true,sourceType:"script"};
const REPO=process.argv[2];const html=fs.readFileSync(require("path").join(REPO,"index.html"));
const GT=Buffer.from('<script type="text/plain" id="game">'),ET=Buffer.from("</script>");
const gs=html.indexOf(GT)+GT.length,ge=html.indexOf(ET,gs),ls=html.lastIndexOf(Buffer.from("<script>"))+8,le=html.indexOf(ET,ls);
const game=html.slice(gs,ge).toString("utf8");
const G=acorn.parse(game,OPT).body;
if(G.length!==1073)throw new Error("จำนวนคำสั่งไม่ตรงกับที่วิเคราะห์ไว้ "+G.length);
const cat=new Array(G.length).fill(null);
const R=(a,b,c)=>{for(let i=a;i<=b;i++)cat[i]=c};
// ---- แกนเดิม 0 ถึง 832 ----
R(0,4,"SEC");R(5,5,"CORE");R(6,6,"WLD");R(7,8,"AUD");R(9,9,"UI");R(10,15,"DAT");R(16,16,"CORE");R(17,17,"CMB");R(18,19,"SEC");R(20,20,"CORE");R(21,24,"AUD");
R(25,32,"DAT");R(33,34,"CORE");R(35,38,"UI");R(39,54,"CORE");R(55,59,"WLD");R(60,60,"CMB");R(61,73,"CORE");R(74,74,"CMB");R(75,79,"CORE");R(80,85,"SEC");R(86,86,"AUD");
R(87,106,"UI");R(107,117,"WLD");R(118,118,"UI");R(119,120,"CORE");R(121,122,"SEC");R(123,129,"CORE");R(130,138,"SEC");R(139,145,"CORE");R(146,161,"SEC");
R(162,164,"CMB");R(165,166,"SEC");R(167,196,"CMB");R(197,199,"CORE");R(200,205,"UI");R(206,229,"ITM");R(230,293,"CMB");R(294,295,"WLD");R(296,308,"UI");R(309,311,"CORE");
R(312,320,"AUD");R(321,326,"DAT");R(327,327,"ITM");R(328,329,"CORE");R(330,330,"UI");R(331,332,"DAT");R(333,335,"CORE");R(336,349,"SEC");R(350,386,"UI");R(387,390,"CORE");
R(391,398,"SEC");R(399,399,"CORE");R(400,400,"DAT");R(401,402,"ITM");R(403,407,"DAT");R(408,411,"SEC");R(412,412,"UI");R(413,413,"CMB");R(414,417,"CORE");R(418,418,"CMB");
R(419,429,"DAT");R(430,443,"ITM");R(444,447,"SCT");R(448,450,"DAT");R(451,453,"ITM");R(454,454,"CMB");R(455,462,"CORE");R(463,463,"CMB");R(464,467,"UI");R(468,468,"ITM");
R(469,469,"SCT");R(470,477,"UI");R(478,481,"SCT");R(482,492,"WLD");R(493,494,"AUD");R(495,495,"UI");R(496,496,"CMB");R(497,498,"UI");R(499,499,"ITM");R(500,503,"UI");
R(504,519,"DAT");R(520,520,"AUD");R(521,534,"DAT");R(535,537,"CORE");R(538,571,"DAT");R(572,572,"ITM");R(573,574,"AUD");R(575,578,"CMB");R(579,583,"ITM");R(584,585,"WLD");
R(586,587,"ITM");R(588,604,"DAT");R(605,608,"CMB");R(609,613,"SCT");R(614,614,"DAT");R(615,615,"UI");R(616,617,"SCT");R(618,628,"DAT");R(629,630,"SCT");R(631,632,"WLD");
R(633,633,"SCT");R(634,634,"DAT");R(635,638,"CORE");R(639,639,"UI");R(640,643,"WLD");R(644,650,"DAT");R(651,723,"ITM");R(724,725,"SEC");R(726,732,"DAT");R(733,782,"ITM");
R(783,811,"UI");R(812,830,"WLD");R(831,832,"UI");
// ---- บล็อกแพตช์และรอบ 833 ถึง 1072 ----
R(833,833,"AUD");R(834,846,"SEC");R(847,849,"UI");R(850,850,"ITM");R(851,851,"SCT");R(852,852,"CMB");R(853,853,"ITM");R(854,859,"WLD");R(860,861,"CMB");R(862,862,"CORE");
R(863,875,"UI");R(876,876,"CORE");R(877,877,"SEC");R(878,883,"CORE");R(884,886,"SEC");R(887,887,"AUD");R(888,889,"UI");R(890,890,"AUD");R(891,891,"CMB");R(892,892,"SEC");
R(893,893,"ITM");R(894,894,"CMB");R(895,898,"ITM");R(899,899,"CORE");R(900,901,"UI");R(902,902,"WLD");R(903,903,"SCT");R(904,904,"DAT");R(905,905,"SCT");R(906,907,"UI");
R(908,908,"AUD");R(909,909,"ITM");R(910,910,"CMB");R(911,911,"ITM");R(912,912,"WLD");R(913,913,"ITM");R(914,916,"UI");R(917,919,"CMB");R(920,924,"WLD");R(925,925,"AUD");
R(926,926,"ITM");R(927,927,"CORE");R(928,928,"WLD");R(929,929,"CMB");R(930,931,"AUD");R(932,932,"CMB");R(933,933,"SCT");R(934,934,"UI");R(935,935,"ITM");R(936,937,"SCT");
R(938,938,"CORE");R(939,940,"CMB");R(941,941,"AUD");R(942,942,"CORE");R(943,943,"SCT");R(944,944,"UI");R(945,945,"AUD");R(946,950,"UI");R(951,952,"CMB");R(953,953,"WLD");
R(954,963,"UI");R(964,965,"WLD");R(966,967,"CORE");R(968,968,"SCT");R(969,971,"SEC");R(972,973,"SCT");R(974,975,"WLD");R(976,976,"SEC");R(977,977,"WLD");R(978,978,"SCT");
R(979,980,"ITM");R(981,985,"UI");R(986,987,"CMB");R(988,988,"PREM");R(989,990,"SEC");R(991,991,"CORE");R(992,992,"SEC");R(993,993,"UI");R(994,994,"ITM");R(995,995,"CMB");
R(996,996,"AUD");R(997,997,"SCT");R(998,998,"ITM");R(999,999,"PREM");R(1000,1000,"UI");R(1001,1001,"ITM");R(1002,1002,"SCT");R(1003,1003,"ITM");R(1004,1004,"CMB");
R(1005,1006,"SCT");R(1007,1007,"AUD");R(1008,1008,"UI");R(1009,1009,"CMB");R(1010,1010,"UI");R(1011,1011,"ITM");R(1012,1012,"UI");R(1013,1017,"WLD");R(1018,1018,"MW");
R(1019,1019,"UI");R(1020,1020,"WLD");R(1021,1027,"AUD");R(1028,1029,"SEC");R(1030,1031,"SCT");R(1032,1032,"PREM");R(1033,1033,"WLD");R(1034,1036,"AUD");R(1037,1037,"UI");
R(1038,1038,"AUD");R(1039,1062,"MW");R(1063,1072,"AUD");
if(cat.some(c=>!c))throw new Error("ยังมีคำสั่งที่ไม่ได้จัดหมวด "+cat.findIndex(c=>!c));
// ---- เกลาเศษเล็ก: ช่วงสั้นกว่า 400 ตัวอักษรที่ถูกขนาบด้วยหมวดเดียวกัน ให้ไปอยู่หมวดนั้น (ไม่แตะหมวดหวงห้าม) ----
let runs=[];for(let i=0;i<G.length;i++){const last=runs[runs.length-1];if(last&&last.c===cat[i])last.b=i;else runs.push({a:i,b:i,c:cat[i]})}
let moved=0;for(let k=1;k<runs.length-1;k++){const r=runs[k],p=runs[k-1],n=runs[k+1];const size=G[r.b].end-G[r.a].start;
  if(size<400&&p.c===n.c&&r.c!=="SEC"&&p.c!=="SEC"&&r.c!=="MW"&&r.b<833){for(let i=r.a;i<=r.b;i++)cat[i]=p.c;moved+=r.b-r.a+1}}
// ---- ตัวเริ่มเกม ----
const loader=html.slice(ls,le).toString("utf8");
const Lw=acorn.parse(loader,OPT).body;if(Lw.length!==1)throw new Error("ตัวเริ่มเกมไม่ใช่ก้อนเดียว");
const fn=Lw[0].expression.callee;const Ls=fn.body.body;if(Ls.length!==43)throw new Error("จำนวนคำสั่งตัวเริ่มเกมไม่ตรง "+Ls.length);
const lcat=new Array(43).fill("SEC");lcat[0]="SEC";lcat[1]="AUD";lcat[2]="AUD";
fs.writeFileSync(require("path").join(__dirname,"plan.json"),JSON.stringify({cat,lcat}));
const sum={};cat.forEach((c,i)=>{sum[c]=sum[c]||[0,0];sum[c][0]++;sum[c][1]+=G[i].end-G[i].start});
runs=[];for(let i=0;i<G.length;i++){const last=runs[runs.length-1];if(last&&last.c===cat[i])last.b=i;else runs.push({a:i,b:i,c:cat[i]})}
console.log("ย้ายเศษเล็ก",moved,"คำสั่ง | ช่วงทั้งหมด",runs.length);
for(const c in sum)console.log(c.padEnd(5),String(sum[c][0]).padStart(4),"คำสั่ง",String(Math.round(sum[c][1]/1000)).padStart(5)+"K","ช่วง",runs.filter(r=>r.c===c).length);
console.log("SEC runs:",runs.filter(r=>r.c==="SEC").map(r=>r.a+"-"+r.b+"("+Math.round((G[r.b].end-G[r.a].start)/1000)+"K)").join(" "));
