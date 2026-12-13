// Run the real build() of worldSystem.js in node (no game) and print walkable count + fnv, to check the Python port.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const a = src.indexOf(' const X0='), b = src.indexOf('const G=build();');
if (a < 0 || b < 0) throw new Error('markers not found');
const body = src.slice(a, b) + `const G=build();const fnv=a=>{let h=2166136261>>>0;for(let i=0;i<a.length;i+=3){h^=a[i];h=Math.imul(h,16777619)>>>0}return h};
let wn=0;for(let i=0;i<G.length;i++)if(WK[G[i]])wn++;
const out={walk:wn,fnv:fnv(G)};const cnt={};for(let i=0;i<G.length;i++){cnt[G[i]]=(cnt[G[i]]||0)+1}out.cnt=cnt;return out;`;
const f = new Function('window', body);
console.log(JSON.stringify(f({})));
