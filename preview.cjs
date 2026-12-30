// 只将成品提供给本机浏览器，不开放工作目录。
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const port=Number(process.argv[2]||18380);
http.createServer((req,res)=>{
  if(!['/','/index.html'].includes(req.url.split('?')[0])){res.writeHead(404);return res.end()}
  fs.readFile(path.join(__dirname,'dist','index.html'),(error,buf)=>{
    if(error){res.writeHead(503);return res.end('Run node build.cjs first')}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(buf);
  });
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
