// Local preview server for the built website (dist/). No dependencies. In production, host dist/ on any static host
// and apply the same headers there (they are also written in public/_headers).
// Usage: node serve.mjs [port]   (default 4174, bound to 127.0.0.1)
// dev.mjs reuses makeServer() with live reload switched on.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.ico':'image/x-icon'};
export const headers={'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()'};
// With live:true the server adds a tiny script to every page that reloads the tab when reload() is called, and never caches.
export function makeServer({live=false}={}){
 const clients=new Set();
 const server=http.createServer((req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,headers);return res.end();}
  let p;try{p=decodeURIComponent(new URL(req.url,'http://x').pathname)}catch{res.writeHead(400,headers);return res.end()}
  if(live&&p==='/__live'){res.writeHead(200,{...headers,'Content-Type':'text/event-stream','Cache-Control':'no-store',Connection:'keep-alive'});res.write('retry: 600\n\n');clients.add(res);req.on('close',()=>clients.delete(res));return;}
  if(live&&p==='/__live.js'){res.writeHead(200,{...headers,'Content-Type':types['.js'],'Cache-Control':'no-store'});return res.end("new EventSource('/__live').onmessage=function(){location.reload()};");}
  if(p.endsWith('/'))p+='index.html';else if(!path.extname(p))p+='.html';
  const file=path.resolve(root,'.'+p);
  const send=(status,f)=>{
   let b=fs.readFileSync(f);const html=f.endsWith('.html');
   if(live&&html)b=Buffer.from(b.toString('utf8').replace('</body>','<script src="/__live.js"></script></body>'));
   res.writeHead(status,{...headers,'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':live||html?'no-cache':'public, max-age=3600'});res.end(req.method==='HEAD'?undefined:b);};
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,path.join(root,'404.html'));
  send(200,file);
 });
 server.reload=()=>{for(const c of clients)c.write('data: reload\n\n');};
 return server;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const port=Number(process.argv[2]||process.env.PORT||4174);
 makeServer().listen(port,'127.0.0.1',()=>console.log('FlashIntel website: http://127.0.0.1:'+port+'/'));
}
