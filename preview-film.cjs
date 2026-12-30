const {createCanvas,loadImage}=require('@napi-rs/canvas');
const sharp=require('sharp');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const path=require('node:path');
const fs=require('node:fs');
const Art=require('./src/art');
const Workshop=global.Workshop=require('./src/schedule');
const levels=require('./src/levels');
const Coach=require('./src/coach');
const first=levels[0],deadline=Workshop.run(first,['fox','duck','penguin']),parallel=Workshop.run(first,['duck','fox','penguin']);
const width=1280,height=720,rate=24,seconds=24;
const paper='#fff9e7',ink='#153e45',sun='#ffce52',coral='#ff8d61',green='#06735d',mint='#75dbb9',red='#a53222';
const output=path.join(__dirname,'投稿资料');
const canvas=createCanvas(width,height),ctx=canvas.getContext('2d');
const images=new Map();
const clamp=value=>Math.min(1,Math.max(0,value));
const ease=value=>1-(1-clamp(value))**3;
async function vector(key,fragment){
  const markup=`<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 100 100">${fragment}</svg>`;
  const data=await sharp(Buffer.from(markup)).png().toBuffer();images.set(key,await loadImage(data));
}
function text(message,left,top,size,color=ink,align='left',weight=800,maxWidth=1200){
  ctx.font=weight+' '+size+'px "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(message,left,top,maxWidth);
}
function rect(left,top,wide,high,radius,fill,line=0,stroke=ink){
  ctx.beginPath();ctx.roundRect(left,top,wide,high,radius);ctx.fillStyle=fill;ctx.fill();
  if(line){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();}
}
function card(left,top,wide,high,fill=paper,radius=23){
  rect(left,top+7,wide,high,radius,ink);rect(left,top,wide,high,radius,fill,4);
}
function image(key,center,mid,size,rotation=0){
  ctx.save();ctx.translate(center,mid);ctx.rotate(rotation);ctx.drawImage(images.get(key),-size/2,-size/2,size,size);ctx.restore();
}
function dash(left,top,right,bottom,color){
  ctx.save();ctx.setLineDash([6,9]);ctx.lineWidth=2;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(right,bottom);ctx.stroke();ctx.restore();
}
function spark(left,top,radius){
  ctx.save();ctx.translate(left,top);ctx.beginPath();ctx.moveTo(0,-radius);
  const corner=radius*.17;
  ctx.quadraticCurveTo(corner,-corner,radius,0);ctx.quadraticCurveTo(corner,corner,0,radius);
  ctx.quadraticCurveTo(-corner,corner,-radius,0);ctx.quadraticCurveTo(-corner,-corner,0,-radius);ctx.closePath();
  ctx.fillStyle=paper;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();ctx.restore();
}
function background(time,label){
  ctx.fillStyle='#ffe5a4';ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#dfab512f';for(let top=0;top<height;top+=21)for(let left=0;left<width;left+=21)ctx.fillRect(left,top,3,3);
  ctx.beginPath();ctx.moveTo(1150,0);ctx.lineTo(1280,0);ctx.lineTo(1280,720);ctx.lineTo(844,720);ctx.closePath();ctx.fillStyle='#79d2b5';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.stroke();
  rect(49,33,304,70,35,ink);image('cat',92,71,68,.06*Math.sin(time*4));text('猫爪玩具厂',141,67,35,paper);
  rect(944,42,283,50,24,paper,3);text(label,1086,66,22,ink,'center');
  rect(-8,676,width+16,53,6,'#477b76',5);
  for(let index=0;index<30;index++){
    const center=index*50+(time*45)%50-50;rect(center-18,685,36,36,18,'#cbe1c5',4);
    rect(center-5,698,10,10,5,ink);
  }
}
function intro(time){
  background(time,'第 01 关　·　临时插单');
  text('急单就该排第一？',61,170,72,ink);spark(715,171,27+Math.sin(time*5)*4);
  text('15:00 开工。小狐狸要赶 15:40 的车，另外两箱也不能晚。',62,251,32,ink);
  first.jobs.forEach((job,index)=>{
    const entry=ease((time-.1-index*.13)/.55);const left=61+index*391,top=305+86*(1-entry);
    ctx.save();ctx.globalAlpha=entry;card(left,top,365,267);rect(left+20,top+21,137,133,20,job.light);
    image(job.id,left+89,top+86,124,-.05+.05*Math.sin(time*3+index));text(job.name,left+178,top+58,35);
    rect(left+179,top+95,162,42,10,index?ink:red);text(Workshop.clock(job.due)+' 发车',left+260,top+115,25,paper,'center');
    dash(left+20,top+174,left+345,top+174,'#91a39a');text('组装 '+job.build+' 分',left+30,top+217,25);text('打包 '+job.pack+' 分',left+335,top+217,25,green,'right');ctx.restore();
  });
  text('两台机器，三张订单。你会先做哪一箱？',640,625,33,ink,'center');
}
function production(time,plan,local,second){
  const elapsed=clamp((local-.32)/4.4)*plan.finish;
  const minute=Math.floor(elapsed),state=Coach.stage(first,plan,minute);
  const complete=minute===plan.finish;
  background(time,second?'第二轮　·　换个顺序':'第一轮　·　按交期排序');
  text(second?'把小黄鸭往前挪一位':'先做最急的小狐狸',59,170,56);
  const banner=second?mint:coral;rect(957,124,264,89,20,banner,4);text(Workshop.clock(minute),1089,166,47,ink,'center');
  card(60,242,1160,277);
  const left=196,unit=13;
  for(let offset=0;offset<=70;offset+=10){const start=left+offset*unit;text(Workshop.clock(offset),start,277,21,'#506862','center');dash(start,298,start,492,'#91a39a');}
  for(const [lane,name] of ['组装','打包'].entries()){
    const top=310+lane*99;
    text(name,89,top+37,31);rect(left,top,70*unit,75,9,'#e9e8d8');
    for(const job of plan.rows){
      const start=lane?job.packStart:job.start,end=lane?job.end:job.built;
      const wide=(end-start)*unit,position=left+start*unit;
      ctx.save();ctx.globalAlpha=elapsed>=start?1:.36;
      rect(position,top,wide,75,10,job.color,3);
      image(job.id,position+(wide>175?46:wide/2),top+36,Math.min(65,wide-4),elapsed>=start&&elapsed<end?.06*Math.sin(time*7):0);
      if(wide>175)text(job.name,position+wide/2+34,top+36,26,ink,'center');
      ctx.restore();
      if(lane&&elapsed>=end&&job.late)rect(position+4,top+65,wide-8,7,3,red);
    }
  }
  const cursor=left+elapsed*unit;rect(cursor-2,301,5,193,2,red);rect(cursor-7,296,15,15,7,red);
  let message=second?'小黄鸭 10 分钟就能组装好。':'打包机得等 25 分钟，才能拿到第一箱。';
  if(complete)message=second?'16:00 收工。三箱全准时，狐狸压线赶上车！':'小黄鸭 16:00 才发出，晚了 10 分钟。';
  else if(second&&state.a&&state.b&&state.a.id==='fox')message='这 25 分钟，黄鸭在打包，狐狸在组装。';
  else if(minute>=(second?35:25))message=second?'小狐狸只需打包 5 分钟，正好赶上 15:40 的车。':'小狐狸打包只要 5 分钟。那小黄鸭呢？';
  rect(62,548,1156,99,29,ink);image(complete&&!second?'oops':'happy',129,603,88);text(message,200,598,34,complete?sun:paper,'left',800,977);
}
function ending(time){
  background(time,'番外　·　改签来电');text('如果车再提前 5 分钟呢？',60,166,61);
  text('小狐狸改乘 15:35 的车。六种顺序，至少有一箱会迟到。',62,247,33);
  for(const [index,animal] of ['fox','duck'].entries()){
    const left=65+index*590,top=307;
    card(left,top,558,209);rect(left+21,top+21,166,166,22,Workshop.toys[animal].light);
    image(animal,left+103,top+103,154,.04*Math.sin(time*3+index));
    text(index?'总迟到最少':'保住急单',left+215,top+64,41,ink);text(index?'三箱合计，尽量少晚。':'小狐狸必须准时出发。',left+215,top+134,25,'#3b595b');
  }
  rect(239,566,803,72,35,ink);text('来当一次厂长，看看你会收到哪封回信。',640,602,32,sun,'center');
}
function paint(time){
  if(time<5)intro(time);
  else if(time<11.5)production(time,deadline,time-5,false);
  else if(time<18)production(time,parallel,time-11.5,true);
  else ending(time);
  for(const change of [5,11.5,18])if(Math.abs(change-time)<.22){
    const fraction=(time-change+.22)/.44;const position=fraction*(width*2+500)-(width+250);
    ctx.save();ctx.transform(1,0,-.27,1,0,0);ctx.fillStyle=ink;ctx.fillRect(position,0,width+250,height);ctx.fillStyle=sun;ctx.fillRect(position+60,0,width+125,height);ctx.restore();
  }
}
async function render(){
  await Promise.all([vector('cat',Art.cat()),vector('happy',Art.cat('yay')),vector('oops',Art.cat('oops')),...first.jobs.map(job=>vector(job.id,Art.toy(job.id)))]);
  const samples=[[2.9,'01-订单挑战'],[9.92,'02-急单优先'],[13.42,'03-两机并行'],[16.6,'04-准时出厂'],[21.2,'05-改签来电']];
  const directory=path.join(output,'玩法图解');fs.mkdirSync(directory,{recursive:true});
  for(const [stamp,name] of samples){paint(stamp);fs.writeFileSync(path.join(directory,name+'.png'),canvas.toBuffer('image/png'));}
  if(process.argv.includes('--stills'))return;
  const encoder=spawn(process.env.FFMPEG_BIN||'ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-framerate',String(rate),'-i','pipe:0','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-an','-movflags','+faststart',path.join(output,'猫爪玩具厂-24秒玩法演示.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const ended=once(encoder,'close');
  for(let index=0;index<seconds*rate;index++){
    paint(index/rate);
    const data=Buffer.from(ctx.getImageData(0,0,width,height).data);
    if(!encoder.stdin.write(data))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();const [code]=await ended;if(code!==0)throw Error('编码失败 '+code);
  console.log('已生成 5 张玩法图解与 24 秒无声演示。');
}
render().catch(error=>{console.error(error);process.exitCode=1;});
