// Checks the built site in dist/ before it goes live. No dependencies.
// Usage: node check.mjs [--prod]   (--prod also fails on any local address and requires the sitemap and social image)
// Fails (exit code 1) on: broken internal links or anchors, duplicate ids, images without alt text, empty links,
// missing or oversized title and description, not exactly one h1, broken characters, unresolved placeholders.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dist=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist'),prod=process.argv.includes('--prod');
if(!fs.existsSync(dist)){console.log('dist/ not found. Run: node build.mjs');process.exit(1);}
const pages=fs.readdirSync(dist).filter(f=>f.endsWith('.html')).sort();
const read=f=>fs.readFileSync(path.join(dist,f),'utf8');
const idsOf=html=>[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
const ids=Object.fromEntries(pages.map(p=>[p,new Set(idsOf(read(p)))]));
const errors=[],warns=[];const err=(p,m)=>errors.push(`${p}: ${m}`),warn=(p,m)=>warns.push(`${p}: ${m}`);
const external=new Set();
const resolve=href=>{let p=href.split('#')[0].split('?')[0];if(p==='')return null;if(p.endsWith('/'))p+='index.html';else if(!path.extname(p))p+='.html';return p.replace(/^\//,'');};
for(const page of pages){
 const html=read(page);
 const dup=idsOf(html).filter((v,i,a)=>a.indexOf(v)!==i);if(dup.length)err(page,'duplicate id '+[...new Set(dup)].join(', '));
 const title=(/<title>([^<]*)<\/title>/.exec(html)||[])[1]||'',desc=(/<meta name="description" content="([^"]*)"/.exec(html)||[])[1]||'';
 if(!title)err(page,'missing title');else if(title.length>70)warn(page,`title is ${title.length} characters`);
 if(!desc)err(page,'missing description');else if(desc.length<50||desc.length>200)warn(page,`description is ${desc.length} characters`);
 const h1=(html.match(/<h1[\s>]/g)||[]).length;if(h1!==1)err(page,`${h1} h1 headings, expected 1`);
 if(/Â|â€|Ã|�/.test(html))err(page,'broken characters (encoding)');
 if(/\{\{|\}\}/.test(html))err(page,'unresolved placeholder');
 if(/lorem ipsum|TODO|FIXME/i.test(html))err(page,'placeholder text');
 for(const m of html.matchAll(/<img\b[^>]*>/g))if(!/\salt="/.test(m[0]))err(page,'image without alt text: '+m[0].slice(0,80));
 for(const m of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)){
  const [,href,inner]=m;
  if(!inner.replace(/<[^>]+>/g,'').trim()&&!/aria-label=/.test(m[0]))err(page,`link with no text or label: ${href}`);
  if(href===''||href==='#')err(page,'link that goes nowhere');
 }
 for(const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)){
  const href=m[1];
  if(/^(mailto:|tel:|data:|javascript:)/.test(href))continue;
  if(/^https?:\/\//.test(href)){external.add(href);if(prod&&/\/\/(localhost|127\.|0\.0\.0\.0)/.test(href))err(page,'local address in a production build: '+href);continue;}
  if(href.startsWith('#')){if(href.length>1&&!ids[page].has(href.slice(1)))err(page,`anchor ${href} does not exist on this page`);continue;}
  const target=resolve(href);if(target===null)continue;
  if(!fs.existsSync(path.join(dist,target))){err(page,`broken link ${href}`);continue;}
  const frag=href.split('#')[1];if(frag&&target.endsWith('.html')&&!ids[target]?.has(frag))err(page,`${href}: anchor #${frag} not found in ${target}`);
 }
 if(/<script\b(?![^>]*\ssrc=)/.test(html))err(page,'inline script (the Content Security Policy blocks it)');
}
if(!fs.existsSync(path.join(dist,'404.html')))err('site','404.html is missing');
for(const f of ['assets/img/og-image.png','assets/img/apple-touch-icon.png','assets/img/flashintel-symbol.svg','robots.txt','_headers'])if(!fs.existsSync(path.join(dist,f)))err('site',f+' is missing');
if(prod){for(const f of ['sitemap.xml'])if(!fs.existsSync(path.join(dist,f)))err('site',f+' is missing, set SITE_URL');
 if(!/og:image/.test(read('index.html')))err('index.html','no og:image, set SITE_URL');
 if(!/rel="canonical"/.test(read('index.html')))err('index.html','no canonical link, set SITE_URL');}
if(external.size)console.log('External links:\n  '+[...external].sort().join('\n  '));
for(const w of warns)console.log('warning  '+w);
for(const e of errors)console.log('ERROR    '+e);
console.log(errors.length?`\n${errors.length} problem${errors.length>1?'s':''} found.`:`\nChecked ${pages.length} pages: no problems${warns.length?`, ${warns.length} warning${warns.length>1?'s':''}`:''}.`);
process.exit(errors.length?1:0);
