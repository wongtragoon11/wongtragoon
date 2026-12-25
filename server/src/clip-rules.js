'use strict';
// กติกากลางของคลังเพลงและคลิปในรถ (รอบ 323) ใช้ร่วมกันทั้งเซิร์ฟเวอร์ (clips.js) และเครื่องมือทำรายการตั้งต้น (tools/cliplib.js) ที่เดียว ห้ามเขียนซ้ำที่อื่น
// คลิปหนึ่งตัว: k ชนิด ('y' YouTube 't' TikTok)  v รหัส  t ชื่อที่พูด  c ช่อง  d วินาที (0 ไม่รู้)  g หมวด  w น้ำหนัก (ยอดดู)  p วันที่ลง (เลขวัน)
const ID = { y: /^[A-Za-z0-9_-]{11}$/, t: /^\d{15,22}$/ }, KEY = /^(?:y[A-Za-z0-9_-]{11}|t\d{15,22})$/, DAY = 86400000;
// หมวดทั้งหมด เรียงตามลำดับที่ขึ้นเมนู รหัสห้ามเปลี่ยน (เครื่องผู้เล่นจำตำแหน่งที่ฟังค้างไว้ด้วยรหัส)
const CATS = [['hit', 'ฮิตตอนนี้'], ['fresh', 'เพิ่งเข้าคลัง'], ['new', 'ที่ผู้เล่นเพิ่งเจอ'], ['top', 'เปิดบ่อยในเกม'], ['lt', 'ลูกทุ่ง หมอลำ'], ['str', 'เพลงไทยสตริง'], ['rock', 'ร็อกไทย'], ['tho', 'เพลงไทยเก่า'], ['life', 'เพื่อชีวิต'], ['dance', 'แดนซ์ รถแห่'], ['rap', 'แรปไทย'], ['inter', 'เพลงสากล'], ['olds', 'สากลยุคเก่า'], ['kpop', 'เพลงเกาหลี'], ['jp', 'เพลงญี่ปุ่น'], ['cn', 'เพลงจีน'], ['mix', 'รวมเพลงยาว'], ['fun', 'ตลก'], ['gh', 'เรื่องผี'], ['talk', 'เล่าเรื่อง'], ['sh', 'คลิปสั้น'], ['tt', 'TikTok']];
const CNAME = Object.assign(Object.create(null), Object.fromEntries(CATS)), LIVE = new Set(['hit', 'fresh', 'new', 'top']); // LIVE หมวดที่เซิร์ฟเวอร์จัดเอง ไม่มีในรายการตั้งต้น
const sec = d => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
// ข้อความจากนอกเกม ทำให้พูดและเก็บได้ปลอดภัยก่อนเสมอ (กติกาเดียวกับ clean ของ radioSystem.js)
const safe = (t, n) => String(t === null || t === undefined ? '' : t).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/undefined/g, 'Undefined').replace(/NaN/g, 'Nan').replace(/\[object/g, '(object').replace(/\bnull\b/g, 'Null').replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 90).trim();
const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{E0000}-\u{E007F}\u{20E3}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]/gu;
const JUNKB = /[\[(【「『（［][^\])】」』）］]{0,60}(?:official|m\/?v\b|music video|lyrics?\b|audio|video|visuali[sz]er|เนื้อเพลง|\bhd\b|\b4k\b|\b8k\b|1080p|remaster|full ver|คอร์ด)[^\])】」』）］]{0,60}[\])】」』）］]/gi;
// ชื่อที่พูดให้ผู้เล่นฟัง: ตัดป้าย Official MV ป้ายแท็ก และอิโมจิ ที่ตัวอ่านหน้าจอต้องอ่านซ้ำทุกคลิป ตัดแล้วไม่เหลือชื่อก็ใช้ของเดิม
const title = t => {
  const a = safe(t, 300).replace(EMO, ' '); let s = a.replace(JUNKB, ' ').replace(/\b(?:official\s*)?(?:music video|lyric video|lyrics video|official m\/?v|official audio|official video|official lyric|official visualizer|officialmv)\b/gi, ' ').replace(/#[^\s#]+/g, ' ');
  s = s.replace(/[【】「」『』［］\[\]]/g, ' ').replace(/[|:~*_=+•·♪♫★☆]+/g, ' ').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-–—,./]+|[\s\-–—,/]+$/g, '').trim();
  if ((s.match(/[\p{L}\p{N}]/gu) || []).length < 2) s = a.replace(/[#|_【】「」『』\[\]]+/g, ' ').replace(/\s+/g, ' ').trim(); return safe(s, 90);
};
// รูปสำหรับค้น: ตัวเล็ก ไม่มีวรรค ไม่มีเครื่องหมาย และไม่มีวรรณยุกต์กับการันต์ พิมพ์ผิดวรรณยุกต์ก็ยังเจอ  สระอำที่พิมพ์เป็นสองตัว สระแอที่พิมพ์เป็นเอสองตัว และไม้ม้วนกับไม้มลาย ถือว่าตัวเดียวกัน
const bare = t => String(t || '').normalize('NFC').toLowerCase().replace(/[\u0E47-\u0E4C\u0E4E]/g, '').replace(/\u0E4D\u0E32/g, '\u0E33').replace(/\u0E4D/g, '').replace(/\u0E40\u0E40/g, '\u0E41').replace(/\u0E43/g, '\u0E44').replace(/[^\p{L}\p{N}\p{M}]+/gu, '');
const words = q => { const L = [], S = new Set(); for (const w of safe(q, 80).split(/[\s,./|\-–—()\[\]"'“”]+/)) { const b = bare(w); if (b.length >= 1 && !S.has(b)) { S.add(b); L.push(b); } } return L.slice(0, 8); };
// คลิปที่เปิดในเกมได้จริง คืนเหตุที่ใช้ไม่ได้ ว่าง = ใช้ได้ (x คือรายละเอียดจากบริการข้อมูลของ YouTube)
const unusable = x => {
  const s = x.status || {}, c = x.contentDetails || {}, r = c.regionRestriction || {}, n = x.snippet || {};
  if (s.embeddable === false) return 'noembed'; if ((s.privacyStatus && s.privacyStatus !== 'public') || (s.uploadStatus && s.uploadStatus !== 'processed')) return 'gone';
  if (c.contentRating && c.contentRating.ytRating === 'ytAgeRestricted') return 'age'; if ((Array.isArray(r.blocked) && r.blocked.includes('TH')) || (Array.isArray(r.allowed) && !r.allowed.includes('TH'))) return 'region';
  if (n.liveBroadcastContent && n.liveBroadcastContent !== 'none') return 'live'; return '';
};
// เกมนี้มีเด็กเล่น: ชื่อที่ชวนพนันหรือลามกไม่รับเข้าคลัง
const NASTY = /บาคาร่า|สล็อต\s*(?:เว็บ|แตก|เครดิต|ออนไลน์)|คาสิโน|เว็บพนัน|เว็บตรง|แทงบอล|เครดิตฟรี|คลิปหลุด|หลุดนักเรียน|หนังโป๊|หนังเอ็กซ์|เย็ด|เสียวหี|โชว์หี|ควยใหญ่|18\s*\+|20\s*\+|เซ็กซ์|เซ็กส์|onlyfans|only\s?fans|\bporn|\bxxx\b|\bnsfw\b|\bhentai\b|\bsex\s?(?:tape|video|scene)/i;
const nasty = t => NASTY.test(String(t || ''));
// ไม่ใช่เพลงเต็ม: ตัวอย่าง เบื้องหลัง ซ้อมเต้น สัมภาษณ์
const NOTSONG = /teaser|trailer|ตัวอย่าง|เบื้องหลัง|behind|making|\bbts\b(?!\s*\(방)|reaction|dance practice|choreography|performance video|relay dance|interview|สัมภาษณ์|ไฮไลท์|ไฮไลต์|highlight|vlog|unbox|แถลงข่าว|งานเปิดตัว|preview|spoiler|สปอย|coming soon|mood film|concept (?:film|photo|trailer)|jacket|documentary|สารคดี|ep\.?\s*\d|episode|คอมเมนต์|comment|challenge|fancam|karaoke|คาราโอเกะ|instrumental|ดนตรีเปล่า|backing track|สอนเต้น|tutorial|รายการ|ข่าว|news|live chat|audition/i;
const MIXT = /รวมเพลง|รวมฮิต|เพลงเพราะ|ต่อเนื่อง|ฟังเพลิน|ฟังยาว|เพลย์ลิสต์|playlist|nonstop|non-stop|long\s?play|longplay|medley|เมดเล่ย์|full album|อัลบั้ม|album|best of|greatest hits|\d+\s*เพลง|hits?\b|ที่สุดของ|บันทึกการแสดงสด|full concert|คอนเสิร์ต|concert/i;
const KIND = { str: 'str', rock: 'rock', lt: 'lt', isan: 'lt', life: 'life', rap: 'rap', inter: 'inter', old: 'olds', kpop: 'kpop', jp: 'jp', cn: 'cn', tho: 'tho', dance: 'dance' };
// หมวดของคลิปจากชนิดช่อง ความยาว ชื่อ และหมวดของ YouTube  คืนรายการว่าง = ไม่เอา
const cats = (kind, d, t, yc) => {
  const g = KIND[kind]; if (d <= 0) return [];
  if (g) { if (d <= 75) return /teaser|trailer|ตัวอย่าง|เบื้องหลัง|preview|coming soon|spoiler/i.test(t) ? [] : ['sh']; if (yc && yc !== 10 && yc !== 24 && yc !== 22 && yc !== 1) return []; if (d >= 100 && d <= 660) return NOTSONG.test(t) ? [] : [g]; if (d >= 1200 && d <= 5 * 3600) return MIXT.test(t) && !NOTSONG.test(t.replace(/ep\.?\s*\d+|รายการ/gi, '')) ? ['mix'] : []; return []; }
  if (kind === 'ghost') return d >= 300 ? ['gh'] : ['sh']; if (kind === 'talk') return d >= 240 ? ['talk'] : ['sh']; if (kind === 'fun') return d <= 180 ? ['sh'] : ['fun']; return [];
};
// ยอดดูต่ำสุดของเพลงเก่าที่เซิร์ฟเวอร์เดินย้อนไปเก็บเองจากช่องทางการ (รอบ 327 walk ใน clips.js) ต่ำกว่าเกณฑ์ของรายการตั้งต้น เพราะเพลงพวกนี้ต่อท้ายหมวด เพลงดังยังขึ้นก่อนเสมอ
const MINB = { lt: 5000, str: 10000, rock: 10000, tho: 5000, dance: 5000, life: 5000, rap: 10000, inter: 300000, olds: 300000, kpop: 300000, jp: 100000, cn: 100000, mix: 10000, gh: 30000, talk: 20000, fun: 100000 };
// เดินทั้งช่องเจอคลิปที่ไม่ใช่เพลงมากกว่าหน้ายอดนิยม: ตัดตอนไฮไลต์ บทสัมภาษณ์ รีวิว ทดสอบเครื่อง และตลก ออกจากหมวดเพลง (คำพวกนี้มาจากการอ่านชื่อคลิปที่ได้จริงจากการลองเดิน 51 หน้า)
const NOTDEEP = /digest|ダイジェスト|promotion video|short ver|メイキング|ティザー|予告|コメント|メッセージ|インタビュー|配信|密着|花絮|預告|幕後|訪問|專訪|宣傳|รีวิว|พาชม|ทดสอบ(?:เครื่อง|ระบบ)|เปิดตัวรถ|หน้างาน|พูดคุย|บรรยากาศ|ตลก/i;
// หมวดที่ช่องชนิดนี้เติมให้ (ใช้เลือกว่าหมวดไหนมีน้อย)
const catOf = k => KIND[k] || { ghost: 'gh', talk: 'talk', fun: 'fun' }[k] || '';
module.exports = { MINB, NOTDEEP, catOf, ID, KEY, DAY, CATS, CNAME, LIVE, KIND, sec, safe, title, bare, words, unusable, nasty, cats, NOTSONG, MIXT };
