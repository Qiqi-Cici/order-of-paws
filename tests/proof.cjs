const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const port=Number(process.argv[2]||18383);
const origin='http://127.0.0.1:'+port;
const root=path.resolve(__dirname,'..');
const shots=path.join(root,'投稿资料','游戏实拍');
const labels=['01-首关排单','02-两台机器同时开工','03-双线回放','04-改签来电','05-末班货车','06-分钟加试','07-玩具街全亮'];
const pages={desktop:[1280,864,2],standard:[1280,864,1],embedded:[751,562,2],mobile:[390,1220,2],review:[820,830,2]};
const html=(name,contents)=>'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name+'</title>'+contents+'</html>';
function viewport(key){
  const [width,height,density]=pages[key];
  return html('猫爪玩具厂 · '+key,`<style>*{box-sizing:border-box}body{margin:0;background:#f7efd9}main{width:${width*density}px;height:${height*density}px;overflow:hidden}iframe{display:block;border:0;width:${width}px;height:${height}px;zoom:${density}}</style><main><iframe title="完整游戏画面" src="/index.html"></iframe></main>`);
}
function collector(){
  return html('猫爪玩具厂 · 本机截图归档',`<style>body{max-width:620px;margin:8vh auto;font:18px system-ui;background:#fff9e9;color:#163f46}button,input,textarea,select{font:inherit;padding:10px;width:100%;box-sizing:border-box;margin:6px 0 15px}button{background:#75dbb9;border-radius:8px}output{display:block}textarea{font:12px monospace}</style><h1>本机截图归档</h1><p>仅接收本机侧栏浏览器生成的整幅 JPEG 截图。保留原始字节。</p><label>截图位置<select>${labels.map((name,index)=>'<option value="'+index+'">'+name+'</option>').join('')}</select></label><label>画面数据<textarea rows="2" aria-label="画面数据"></textarea></label><button>保存到本机投稿资料</button><output></output><script>
    const area=document.querySelector('textarea'),output=document.querySelector('output'),choice=document.querySelector('select');
    area.addEventListener('input',()=>output.textContent='待保存 '+area.value.length+' 字符');
    document.querySelector('button').onclick=async()=>{
      const response=await fetch('/shot/'+choice.value,{method:'POST',headers:{'Content-Type':'text/plain'},body:area.value});
      output.textContent=await response.text();if(response.ok)area.value='';
    };
    </script>`);
}
function dimensions(image){
  if(image.readUInt16BE(0)!==0xffd8||image.readUInt16BE(image.length-2)!==0xffd9)return null;
  for(let offset=2;offset<image.length-9;){
    if(image[offset]!==255)break;
    const tag=image[offset+1],length=image.readUInt16BE(offset+2);
    if(tag===192||tag===194)return [image.readUInt16BE(offset+7),image.readUInt16BE(offset+5)];
    if(length<2)break;
    offset+=2+length;
  }
  return null;
}
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const fail=(message,status=400)=>{res.statusCode=status;res.end(message);};
  if(req.headers.host!=='127.0.0.1:'+port)return fail('访问地址无效',403);
  const route=req.url.slice(1);
  if(req.method==='GET'){
    if(Object.hasOwn(pages,route))return res.end(viewport(route));
    if(route==='index.html')return res.end(fs.readFileSync(path.join(root,'dist','index.html')));
    if(route==='collect')return res.end(collector());
    return fail('无此页面',404);
  }
  if(req.method!=='POST'||req.headers.origin!==origin||!/^shot\/[0-6]$/.test(route))return fail('请求无效',403);
  try{
    let body='';
    for await (const part of req){body+=part.toString('ascii');if(body.length>8000000)return fail('画面超出上限');}
    if(body.length<30000||!/^[A-Za-z0-9+/]+={0,2}$/.test(body))return fail('图片编码无效');
    const bytes=Buffer.from(body,'base64');
    const size=dimensions(bytes);
    if(!size||!Object.values(pages).some(([width,height,density])=>size[0]===width*density&&size[1]===height*density))return fail('尺寸异常 '+size);
    const name=labels[Number(route.slice(-1))]+'.jpg';
    fs.mkdirSync(shots,{recursive:true});
    fs.writeFileSync(path.join(shots,name),bytes);
    res.end('已保存 '+name+' '+size.join('×')+' '+bytes.length+' 字节');
  }catch{fail('写入失败');}
}).listen(port,'127.0.0.1',()=>console.log(origin+'/desktop'));
