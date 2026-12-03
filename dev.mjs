// Live preview for editing. Rebuilds dist/ whenever a file in src/ or public/ changes and reloads the open browser tab.
// Usage: node dev.mjs [port] [--open]   (default port 4174, bound to 127.0.0.1; --open opens the browser)
// The preview build uses PLATFORM_URL, SITE_URL and CONTACT_EMAIL from the environment, like build.mjs without --prod.
import fs from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {makeServer} from './serve.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2),port=Number(args.find(a=>/^\d+$/.test(a))||process.env.PORT||4174);
const stamp=()=>new Date().toLocaleTimeString();
function build(){
 const r=spawnSync(process.execPath,[path.join(root,'build.mjs')],{cwd:root,encoding:'utf8'});
 if(r.status===0){console.log(`[${stamp()}] rebuilt`);return true;}
 console.log(`[${stamp()}] BUILD FAILED, the page keeps its last good version:\n${(r.stderr||r.stdout||'').trim().split('\n').slice(0,6).join('\n')}`);return false;
}
let timer=null;
const queue=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(build())server.reload();},150);};
const server=makeServer({live:true});
build();
for(const dir of ['src','public'])fs.watch(path.join(root,dir),{recursive:true},(_,file)=>{if(file&&!/(~|\.swp|\.tmp)$/.test(file))queue();});
server.listen(port,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+port+'/';
 console.log(`FlashIntel website, live preview: ${url}\nEdit any file in src/ or public/ and save. The page reloads by itself. Press Ctrl+C to stop.`);
 if(args.includes('--open')){const [cmd,a]=process.platform==='win32'?['cmd',['/c','start','',url]]:process.platform==='darwin'?['open',[url]]:['xdg-open',[url]];spawn(cmd,a,{detached:true,stdio:'ignore'}).unref();}
});
server.on('error',e=>{console.log(e.code==='EADDRINUSE'?`Port ${port} is already in use. Close the other preview or run: node dev.mjs ${port+1}`:e.message);process.exit(1);});
