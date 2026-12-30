/* 将游戏内同一套矢量形象排版为独立的封面、图标和角色表。渲染 PNG 使用 sharp。 */
const fs=require('node:fs'),path=require('node:path');
const sharp=require('sharp'),A=require('./src/art.js'),W=require('./src/schedule.js');
const out=path.join(__dirname,'投稿资料'),ink=A.ink,ivory='#fff8e3';
fs.mkdirSync(out,{recursive:true});
const rect=(x,y,w,h,r,fill,stroke='none',sw=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const circle=(x,y,r,fill,stroke='none',sw=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const text=(x,y,s,pt,fill=ink,weight=900,anchor='start',stroke='none',sw=0)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${pt}" font-weight="${weight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">${s}</text>`;
const stamp=(x,y,scale,content,deg=0)=>`<g transform="translate(${x} ${y}) scale(${scale}) rotate(${deg} 50 50)">${content}</g>`;
const paw=(x,y,s,c,deg=-14)=>stamp(x,y,s,`<g fill="${c}"><ellipse cx="16" cy="40" rx="11" ry="15" transform="rotate(-23 16 40)"/><ellipse cx="38" cy="23" rx="11" ry="16"/><ellipse cx="63" cy="23" rx="11" ry="16"/><ellipse cx="85" cy="40" rx="11" ry="15" transform="rotate(23 85 40)"/><path d="M24 65Q49 23 76 65Q97 99 53 89Q48 88 44 89Q4 99 24 65Z"/></g>`,deg);
const spark=(x,y,s,c=ivory)=>stamp(x,y,s,`<path d="M0-25Q4-5 22 0Q4 5 0 25Q-4 5-22 0Q-4-5 0-25Z" fill="${c}" stroke="${ink}" stroke-width="4.4" stroke-linejoin="round"/>`);
function page(w,h,art,bg='#ffdd83'){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Microsoft YaHei,Noto Sans SC,sans-serif"><defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.1" fill="#bb6c35" opacity=".22"/></pattern><pattern id="lines" patternUnits="userSpaceOnUse" width="42" height="32" patternTransform="rotate(36)"><rect width="21" height="32" fill="${ink}"/></pattern></defs>${rect(0,0,w,h,0,bg)}${rect(0,0,w,h,0,'url(#dots)')}${art}</svg>`;
}
function title(x,y,scale){
 return `<g transform="translate(${x} ${y}) rotate(-3) scale(${scale}) skewX(-6)">${[...'猫爪玩具厂'].map((c,i)=>{
  const letter=(dy,fill,stroke,sw)=>text(139*i,dy,c,134,fill,900,'start',stroke,sw);
  const fill=i<2?'#ff8853':ivory;
  return letter(10,ink,ink,18)+letter(0,fill,ink,16)+letter(0,fill,fill,2);
 }).join('')}</g>`;
}
const sign=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})">${rect(0,0,340,75,37,ink)}${paw(19,11,.51,'#ffdb65')}${text(88,53,'先做哪一单？',41,ivory)}</g>`;
const belt=(w,y)=>`<g transform="translate(-10 ${y})">${rect(0,0,w+20,64,9,'#3f7877',ink,7)}${Array.from({length:Math.ceil((w+20)/52)},(_,i)=>circle(25+52*i,32,20,'#c9ddcb',ink,5)+circle(25+52*i,32,6,ink)).join('')}<path d="M0 0H${w+20}" stroke="${ink}" stroke-width="9"/></g>`;
const badge=(x,y,r)=>circle(x,y,r,'#ace6cb',ink,10)+`<circle cx="${x}" cy="${y}" r="${r-25}" fill="none" stroke="${ivory}" stroke-dasharray="12 12" stroke-width="6"/>`;
const animal=(id,x,floor,s,deg=0)=>stamp(x,floor-s*({fox:92,duck:86,penguin:93,whale:86,bunny:90,pig:90}[id]),s,A.toy(id),deg);
const icon=page(768,768,`${circle(384,384,319,ivory,ink,15)}${stamp(65,99,6.4,A.cat('yay'),-5)}${stamp(437,459,2.80,A.toy('fox'),7)}${spark(625,78,.94)}${spark(106,497,.88)}${spark(139,122,.73)}${belt(768,715)}`,'#65ccb1');
const banner=page(1440,810,`<path d="M1004 -30L1491 -30V840H767Z" fill="#65ceb2" stroke="${ink}" stroke-width="9"/>
${badge(1105,337,273)}${stamp(837,80,5.4,A.cat(),-6)}${spark(1375,140,1.1)}${spark(835,76,1.05)}${spark(690,403,.84)}
${sign(78,81,1.1)}${title(66,365,1.07)}${text(81,464,'六种动物玩具，六道排单谜题',42,ink,800)}
${animal('fox',41,704,2.32)}${animal('duck',280,704,2.19)}${animal('penguin',513,704,2.13)}${animal('whale',745,704,2.13)}${animal('bunny',973,704,2.04)}${animal('pig',1181,704,2.18)}
${belt(1440,703)}${spark(545,99,1.26)}${spark(720,546,.72)}${spark(278,526,.68)}`);
const square=page(1080,1080,`<path d="M-10 615Q525 180 1090 620V1090H-10Z" fill="#64c9ad" stroke="${ink}" stroke-width="9"/>
${title(95,230,1.285)}${stamp(207,281,6.68,A.cat('yay'),-4)}${spark(118,431,1.45)}${spark(935,332,1.37)}${spark(910,500,.85)}
${animal('fox',12,924,4.06)}${animal('penguin',670,924,3.95)}${belt(1080,921)}${rect(0,987,1080,93,0,ink)}${paw(331,1004,.58,'#ffda64')}${text(579,1054,'先做哪一单？',54,ivory,900,'middle')}`);
const lineup=page(1260,675,`${rect(30,30,1200,609,34,ink)}${rect(30,22,1200,608,34,ivory,ink,6)}${stamp(81,56,1.35,A.cat('yay'),-5)}${text(237,149,'猫爪玩具厂',76,ink,900)}${text(1160,140,'先做哪一单？',44,'#985030',800,'end')}<path d="M82 204H1178" fill="none" stroke="#778e82" stroke-width="3" stroke-dasharray="10 10"/>
${Object.entries(W.toys).map(([id,j],i)=>{
 const x=78+i*188;return rect(x,253,165,171,26,j.light,ink,4)+stamp(x+8,260,1.48,A.toy(id))+text(x+82,490,j.name,36,ink,900,'middle')+rect(x+34,521,96,15,7,j.color,ink,2)
}).join('')}${rect(80,576,1097,17,8,'#ffcd41')}${rect(80,576,1097,17,8,'url(#lines)')}`,'#75d4b6');
(async()=>{
 for(const [name,data,w] of [['项目图标-768',icon,768],['横版封面-1440x810',banner,1440],['方形封面-1080',square,1080],['动物角色一览',lineup,1260]]){
   const outFile=path.join(out,name+'.png'); const saved=await sharp(Buffer.from(data),{density:144}).resize({width:w}).png().toFile(outFile);console.log(name,saved.width,saved.height,saved.size);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
