// Builds the FlashIntel marketing website into dist/. No dependencies.
// Each page in src/pages starts with a meta comment: <!--meta {"title":"…","description":"…","nav":"platform"}-->
// Usage: node build.mjs          local preview build (PLATFORM_URL defaults to the local platform)
//        node build.mjs --prod   production build for the public site (SITE_URL defaults to https://flashintel.net;
//                                PLATFORM_URL defaults to empty, which removes the links to the platform until it is public)
// Environment: PLATFORM_URL (where "Request access" points; an empty value removes those links),
//              SITE_URL (public origin used for canonical, og:url, og:image and sitemap.xml),
//              CONTACT_EMAIL (address the contact form drafts its email to; empty switches the form off).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {icons,small,badges} from './src/icons.mjs';
import {phosphor} from './src/phosphor.mjs';
import {countries} from './src/countries.mjs';
import {servicePages} from './src/services.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),src=path.join(root,'src'),out=path.join(root,'dist');
const PROD=process.argv.includes('--prod');
// Clean addresses (/about instead of /about.html) in the public build: Cloudflare Pages, Netlify and GitHub Pages serve
// /about from about.html and redirect /about.html to /about, so links, canonical URLs and the sitemap use the clean form.
// Set CLEAN_URLS=0 for a host that needs the .html form.
const CLEAN=PROD&&process.env.CLEAN_URLS!=='0';
const pageUrl=f=>f==='index.html'?'':CLEAN?f.replace(/\.html$/,''):f;
const PLATFORM_URL=(process.env.PLATFORM_URL??(PROD?'':'http://127.0.0.1:4173')).trim().replace(/\/+$/,'');
const SITE_URL=(process.env.SITE_URL??(PROD?'https://flashintel.net':'')).trim().replace(/\/+$/,'');
if(SITE_URL&&!/^https?:\/\/[^\s/]+$/.test(SITE_URL))throw new Error('SITE_URL must be an origin such as https://flashintel.net');
if(PLATFORM_URL&&!/^https?:\/\/[^\s]+$/.test(PLATFORM_URL))throw new Error('PLATFORM_URL must be a full address such as https://app.flashintel.net');
if(PROD&&/\/\/(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(PLATFORM_URL+SITE_URL))throw new Error('A production build cannot point at a local address');
// Sales mailbox the contact form drafts its email to. Set CONTACT_EMAIL to override, or to an empty value to switch the form off.
const CONTACT_EMAIL=(process.env.CONTACT_EMAIL??'sales@flashintel.net').trim();
if(CONTACT_EMAIL&&!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(CONTACT_EMAIL))throw new Error('CONTACT_EMAIL is not a valid address');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const header=read('partials/header.html'),footer=read('partials/footer.html');
// Keep standalone solution illustrations. The dormant viewer lives in src/partials/tour.html.
const sharedShots=new Set([...read('pages/solutions.html').matchAll(/product\/(tour-[\w-]+\.webp)/g)].map(m=>m[1]));
fs.rmSync(out,{recursive:true,force:true});fs.cpSync(path.join(root,'public'),out,{recursive:true,filter:f=>!path.basename(f).startsWith('tour-')||sharedShots.has(path.basename(f))});
const pages=fs.readdirSync(path.join(src,'pages')).filter(f=>f.endsWith('.html'));
const services=servicePages(read('pages/platform.html'),esc);
for(const file of services.pages.keys()){
 if(pages.includes(file))throw Error('Duplicate page '+file);
 pages.push(file);
}
// Cache busting: assets are cached for an hour, so the stylesheet and script links carry a short content hash.
const ver=f=>createHash('sha1').update(fs.readFileSync(path.join(root,'public',f))).digest('hex').slice(0,10);
const cssV=ver('assets/css/site.css'),jsV=ver('assets/js/site.js'),themeV=ver('assets/js/theme.js');
for(const file of pages){
 const raw=file==='platform.html'?services.platform:services.pages.get(file)??read('pages/'+file);
 const m=/^<!--meta (\{[\s\S]*?\})-->\s*/.exec(raw);if(!m)throw new Error(file+': missing meta comment');
 const meta=JSON.parse(m[1]),body=raw.slice(m[0].length),url=(SITE_URL||'')+'/'+pageUrl(file);
 const head=`<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${meta.noindex?'<meta name="robots" content="noindex">\n':''}${SITE_URL&&!meta.noindex?`<link rel="canonical" href="${esc(url)}">\n<meta property="og:url" content="${esc(url)}">\n`:''}<meta property="og:type" content="website">
<meta property="og:site_name" content="FlashIntel">
<meta property="og:title" content="${esc(meta.ogTitle||meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
${SITE_URL?`<meta property="og:image" content="${esc(SITE_URL)}/assets/img/og-image.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="FlashIntel: see your exposure before attackers do">\n<meta name="twitter:card" content="summary_large_image">\n`:'<meta name="twitter:card" content="summary">\n'}<meta name="theme-color" content="#050c0f">
<meta name="color-scheme" content="dark light">
<script src="/assets/js/theme.js"></script>
<link rel="icon" type="image/svg+xml" href="/assets/img/flashintel-symbol.svg">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" as="font" href="/assets/fonts/poppins-600.woff2" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/fonts.css">
<link rel="stylesheet" href="/assets/css/poppins.css">
<link rel="stylesheet" href="/assets/css/site.css">
</head>
<body data-page="${esc(meta.nav||'')}">
`;
 let html=head+header+'\n<main id="main" tabindex="-1">\n'+body.trim()+'\n</main>\n'+footer+'</body>\n</html>\n';
 html=html.replaceAll('/assets/css/site.css"','/assets/css/site.css?v='+cssV+'"').replaceAll('/assets/js/site.js"','/assets/js/site.js?v='+jsV+'"').replaceAll('/assets/js/theme.js"','/assets/js/theme.js?v='+themeV+'"');
 if(SITE_URL && ['index.html','platform.html','about.html'].includes(file)){
  const home=esc(SITE_URL)+'/';
  const type={'index.html':'WebSite','about.html':'AboutPage','platform.html':'WebApplication'}[file];
  const name=type==='WebSite'?'FlashIntel':type==='WebApplication'?'FlashIntel Platform':'About FlashIntel';
  const relation=type==='AboutPage'?'mainEntity':'publisher';
  html=html.replace('<main id="main" tabindex="-1">',`<main id="main" tabindex="-1" itemscope itemtype="https://schema.org/${type}">
<meta itemprop="name" content="${name}"><link itemprop="url" href="${esc(url)}">
<meta itemprop="description" content="${esc(meta.description)}">
${type==='WebSite'?'<meta itemprop="alternateName" content="FlashIntel Platform">':''}
${type==='WebApplication'?'<meta itemprop="applicationCategory" content="SecurityApplication">':''}
<div hidden itemprop="${relation}" itemscope itemtype="https://schema.org/Organization" itemid="${home}#organization">
<meta itemprop="name" content="FlashIntel">
<meta itemprop="description" content="FlashIntel is a cybersecurity software company based in Egypt.">
<link itemprop="url" href="${home}">
<link itemprop="logo" href="${home}assets/img/apple-touch-icon.png">
</div>`);
 }
 // Platform links: kept only when the platform has a public address.
 html=PLATFORM_URL?html.replace(/<!--if-platform-->([\s\S]*?)<!--end-platform-->/g,'$1'):html.replace(/<!--if-platform-->[\s\S]*?<!--end-platform-->/g,'');
 html=html.replaceAll('{{PLATFORM_URL}}',esc(PLATFORM_URL)).replaceAll('{{countries}}',countries.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join(''));
 // Icons: {{icon:name}} (20 unit grid) and {{i:name}} (16 unit grid) expand to inline SVG.
 // Phosphor glyphs (src/phosphor.mjs) win; other names use the older line icons.
 const svg=(set,vb,cls,ph)=>(_,n)=>{if(ph[n])return `<svg class="${cls}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${ph[n]}</svg>`;if(!set[n])throw new Error(file+': unknown icon '+n);return `<svg class="${cls}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${set[n]}</svg>`;};
 // Badges: {{badge:name}} expands to a raised teal shape (64 unit grid) with an ink glyph.
 html=html.replace(/\{\{badge:([a-z-]+)\}\}/g,(_,n)=>{const b=badges[n];if(!b)throw new Error(file+': unknown badge '+n);return `<svg class="badge" viewBox="0 0 64 64" aria-hidden="true"><path d="${b.s}" transform="translate(0 3)" fill="#008c75"/><path d="${b.s}" fill="#00d4aa" stroke="#00bf9a" stroke-width="1.5" stroke-linejoin="round"/>${b.g}</svg>`;});
 html=html.replace(/\{\{icon:([a-z-]+)\}\}/g,svg(icons,20,'i',phosphor.icon)).replace(/\{\{i:([a-z-]+)\}\}/g,svg(small,16,'si',phosphor.i));
 // Contact email block: kept only when an address is configured.
 html=CONTACT_EMAIL?html.replace(/<!--if-email-->([\s\S]*?)<!--end-email-->/g,(_,b)=>b.replaceAll('{{CONTACT_EMAIL}}',esc(CONTACT_EMAIL))):html.replace(/<!--if-email-->[\s\S]*?<!--end-email-->/g,'');
 html=CONTACT_EMAIL?html.replace(/<!--if-no-email-->[\s\S]*?<!--end-no-email-->/g,''):html.replace(/<!--if-no-email-->([\s\S]*?)<!--end-no-email-->/g,'$1');
 if(/\{\{[A-Za-z_:-]+\}\}/.test(html))throw new Error(file+': unresolved placeholder '+html.match(/\{\{[A-Za-z_:-]+\}\}/)[0]);
 if(CLEAN)html=html.replace(/href="\/([a-z0-9-]+)\.html([#?][^"]*)?"/g,(_,n,rest='')=>`href="/${n==='index'?'':n}${rest}"`);
 fs.writeFileSync(path.join(out,file),html);
}
const sitemap=SITE_URL?`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p=>p!=='404.html').map(p=>`  <url><loc>${esc(SITE_URL+'/'+pageUrl(p))}</loc></url>`).join('\n')}\n</urlset>\n`:null;
if(sitemap)fs.writeFileSync(path.join(out,'sitemap.xml'),sitemap);
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\n'+(SITE_URL?`Sitemap: ${SITE_URL}/sitemap.xml\n`:''));
console.log(`Built ${pages.length} pages into dist/ (platform: ${PLATFORM_URL}${SITE_URL?', site: '+SITE_URL:''}${CLEAN?', clean URLs':''}${CONTACT_EMAIL?', contact email set':''})`);
