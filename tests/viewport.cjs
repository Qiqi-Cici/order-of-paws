const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const page=path.resolve(__dirname,'../dist/index.html');
const port=Number(process.argv[2]||18381);
const html=`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><title>猫爪玩具厂 · 屏幕适配验证</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{background:#f6f1e1;margin:8px;font:16px 'Microsoft YaHei',sans-serif;color:#153f46}button{font:inherit;cursor:pointer;padding:4px 10px;border:1px solid #547067;border-radius:5px;background:white;margin-right:5px}button[aria-pressed=true]{background:#205450;color:white}p{margin:8px 0}iframe{border:0;display:block;outline:1px solid #53716c;max-width:none}main{display:grid;justify-content:start}nav{position:sticky;top:0;background:#f6f1e1;padding:4px;z-index:2}
</style><nav aria-label="模拟尺寸"><button>320×650</button><button>375×667</button><button>390×844</button><button>430×900</button><button>600×540</button><button aria-pressed="true">643×562</button><button>751×562</button><button>768×900</button><button>960×640</button><button>1280×720</button><button>1440×900</button></nav><p>切换宽度可保留本局。643×562 和 751×562 用于检查站内试玩。</p><main><iframe title="游戏试玩" width="643" height="562" src="/index.html"></iframe></main><script>
const frame=document.querySelector('iframe');const buttons=document.querySelectorAll('button');buttons.forEach(b=>b.onclick=()=>{const [w,h]=b.textContent.split('×');frame.width=w;frame.height=h;buttons.forEach(item=>item.setAttribute('aria-pressed',item===b));});
</script></html>`;
http.createServer((req,res)=>{
 if(!['/','/index.html'].includes(req.url)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 res.end(req.url==='/'?html:fs.readFileSync(page));
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
