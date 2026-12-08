const http=require('http'),fs=require('fs'),path=require('path');
const root='/workspace/ambiloop';
http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('nf');return;}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(d);});}).listen(process.argv[2]||0,'127.0.0.1',function(){console.log(this.address().port)});
