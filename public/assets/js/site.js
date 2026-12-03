(function(){'use strict';
// FlashIntel website: presentation only, requests no platform data.
const root=document.documentElement;root.classList.remove('no-js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-year]').forEach(el=>{el.textContent=String(new Date().getFullYear());});

// Mobile menu: full height panel, animated toggle, staggered links (60ms steps, capped at 400ms).
const btn=document.querySelector('.menu-btn'),panel=document.getElementById('panel');
const links=[...panel.querySelectorAll('a')];links.forEach((a,i)=>{a.style.transitionDelay=Math.min(i*60,400)+'ms';});
const setMenu=open=>{btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Close menu':'Open menu');document.body.style.overflow=open?'hidden':'';
 if(open){const hd=document.querySelector('.site-head');panel.style.top=Math.max(0,Math.round(hd.getBoundingClientRect().bottom))+'px';panel.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('menu-open')));}
 else{document.body.classList.remove('menu-open');setTimeout(()=>{if(!document.body.classList.contains('menu-open'))panel.hidden=true;},350);}};
btn.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
links.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open')){setMenu(false);btn.focus();}});

// Section reveals: once, when entering the viewport.
const revealer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');revealer.unobserve(e.target);}},{rootMargin:'0px 0px -10% 0px',threshold:.08});
document.querySelectorAll('.reveal').forEach(el=>reduce?el.classList.add('in'):revealer.observe(el));

// Tagline: wrap each word, then light words in reading order as they cross a trigger line.
const tag=document.querySelector('[data-reveal-words]');
if(tag){
 const wrapWords=(node,acc)=>{for(const child of [...node.childNodes]){
  if(child.nodeType===3){const frag=document.createDocumentFragment();for(const part of child.textContent.split(/(\s+)/)){if(!part)continue;if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));continue;}const s=document.createElement('span');s.className='w'+(acc?' acc':'');s.textContent=part;frag.appendChild(s);}child.replaceWith(frag);}
  else if(child.nodeType===1&&child.tagName!=='BR'){wrapWords(child,acc||child.classList.contains('acc'));}}};
 wrapWords(tag,false);
 const words=[...tag.querySelectorAll('.w')];
 if(reduce)words.forEach(w=>w.classList.add('on'));
 else{let ticking=false;const update=()=>{ticking=false;const r=tag.getBoundingClientRect(),vh=innerHeight;
   // Progress runs from the block's top reaching 85% of the viewport to its bottom reaching 45%.
   const start=vh*.85,end=vh*.45,p=Math.min(1,Math.max(0,(start-r.top)/((start-end)+r.height)));const n=Math.round(p*words.length);
   words.forEach((w,i)=>w.classList.toggle('on',i<n));};
  const onScroll=()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}};
  const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)addEventListener('scroll',onScroll,{passive:true});else removeEventListener('scroll',onScroll);}update();});io.observe(tag);}
}

// Header: transparent over the hero, blurred once the page has moved.
const head=document.querySelector('.site-head');
if(head){const setHead=()=>head.classList.toggle('is-scrolled',scrollY>24);addEventListener('scroll',setHead,{passive:true});setHead();}

// Depth: sections mark how deep the story is (surface, deep, dark); the rail on the home page follows.
const depthEls=[...document.querySelectorAll('[data-depth]')];
if(depthEls.length){const depthObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)document.body.dataset.depth=e.target.dataset.depth;},{rootMargin:'-45% 0px -45% 0px'});depthEls.forEach(el=>depthObs.observe(el));}

// Iceberg: each layer lights its band on the artwork as it passes the middle of the screen.
const ice=document.querySelector('.ice'),layers=[...document.querySelectorAll('.layer')];
if(ice&&layers.length){
 const layerObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('is-in');ice.dataset.active=e.target.dataset.layer;document.body.dataset.depth=e.target.dataset.layer;}},{rootMargin:'-35% 0px -35% 0px'});
 const showObs=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('is-in')),{threshold:.25});
 layers.forEach(l=>{layerObs.observe(l);showObs.observe(l);l.addEventListener('pointerenter',()=>{ice.dataset.active=l.dataset.layer;});});
}
// Announcement bar can be dismissed; the tour starts when its card is used.
const ann=document.getElementById('announce'),annClose=document.getElementById('announce-close');
if(ann&&annClose)annClose.addEventListener('click',()=>{ann.hidden=true;});
const tour=document.getElementById('tour'),tourGo=document.getElementById('tour-go');
// Guided tour. Each module tab opens one step: the screenshot is dimmed around a glowing dot that sits on a real
// control, a message bubble points at it, and clicking the dot (or the bubble, or the arrow) moves to the next
// module. After the last step an end card offers to restart. Choosing a tab by hand jumps to that step.
// Arrow keys, Home and End move between tabs. Reduced motion: no pulsing or entrance animation.
const tablist=document.querySelector('[role=tablist]');
if(tablist&&tour){
 const tabs=[...tablist.querySelectorAll('[role=tab]')],count=document.getElementById('tour-count'),prev=document.getElementById('tour-prev'),next=document.getElementById('tour-next'),restart=document.getElementById('tour-restart');
 const panelOf=t=>document.getElementById(t.getAttribute('aria-controls'));
 const narrow=matchMedia('(max-width:640px)');
 // One step per screenshot: a module may own several (for example a list page, then one record). Steps run in tab order.
 const steps=[];tabs.forEach((t,ti)=>{const p=panelOf(t);if(p)p.querySelectorAll('.tshot').forEach(el=>steps.push({tab:ti,panel:p,el}));});
 let cur=0;
 const advance=()=>{if(cur<steps.length-1)show(cur+1);else{tour.classList.add('is-end');if(restart)restart.focus({preventScroll:true});}};
 // Each screenshot gets: a highlighted target (data-target = left top width height, in % of the image), a glowing dot on its
 // corner and a message bubble anchored beside the target (data-tip = below-start, below-end, right or left) with an arrow.
 steps.forEach(s=>{const img=s.el.querySelector('img');if(!img)return;
  const shot=document.createElement('div');shot.className='shot';img.replaceWith(shot);shot.appendChild(img);s.shot=shot;s.img=img;
  const t=(s.el.dataset.target||'30 30 20 8').split(' ').map(Number);
  ['tx','ty','tw','th'].forEach((k,j)=>shot.style.setProperty('--'+k,t[j]+'%'));
  const spot=document.createElement('span');spot.className='spot';spot.setAttribute('aria-hidden','true');
  const dot=document.createElement('button');dot.type='button';dot.className='beacon';dot.setAttribute('aria-label','Next step');dot.innerHTML='<span></span>';dot.addEventListener('click',advance);
  s.place=s.el.dataset.tip||'below-start';
  const tip=document.createElement('div');tip.className='tip';tip.dataset.place=s.place;tip.setAttribute('role','status');
  const msg=s.el.querySelector('.tip-msg');tip.innerHTML=msg?msg.innerHTML:'';tip.addEventListener('click',advance);
  s.tip=tip;shot.append(spot,dot,tip);});
 // Keep the bubble inside the screenshot: switch side when there is no room, then nudge it back in.
 const fit=s=>{const tip=s&&s.tip,shot=s&&s.shot;if(!tip||!shot||shot.offsetParent===null)return;
  // Phones: the bubble docks to the top or bottom edge, whichever is away from the target.
  if(narrow.matches){const g=k=>parseFloat(shot.style.getPropertyValue('--'+k));tip.dataset.dock=g('ty')+g('th')/2>50?'top':'bottom';return;}
  tip.removeAttribute('data-dock');tip.style.animation='none';tip.style.setProperty('--dx','0px');tip.style.setProperty('--dy','0px');tip.dataset.place=s.place;
  const b=shot.getBoundingClientRect(),m=8;let r=tip.getBoundingClientRect();
  if(s.place==='right'&&r.right>b.right-m){tip.dataset.place='left';r=tip.getBoundingClientRect();}
  else if(s.place==='left'&&r.left<b.left+m){tip.dataset.place='right';r=tip.getBoundingClientRect();}
  const dx=r.right>b.right-m?b.right-m-r.right:r.left<b.left+m?b.left+m-r.left:0,dy=r.bottom>b.bottom-m?b.bottom-m-r.bottom:r.top<b.top+m?b.top+m-r.top:0;
  tip.style.setProperty('--dx',dx+'px');tip.style.setProperty('--dy',dy+'px');tip.style.animation='';};
 // Screenshots are large: fetch the next two as soon as a step is shown so the following click is instant.
 const warm=i=>{for(const s of steps.slice(i+1,i+3))if(s.img&&s.img.loading==='lazy')s.img.loading='eager';};
 function show(i,focus){const old=cur,wasGuided=tour.classList.contains('is-guided')&&!tour.classList.contains('is-end');
  cur=(i+steps.length)%steps.length;const st=steps[cur];
  tour.classList.remove('is-start','is-end');tour.classList.add('is-guided');
  tabs.forEach((t,j)=>{const on=j===st.tab;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;const p=panelOf(t);if(p)p.hidden=!on;});
  steps.forEach((s,j)=>{s.el.hidden=j!==cur;});
  // Instant switch: the new screenshot replaces the old one at once, with no page-turn.
  if(st.shot){st.shot.style.setProperty('--d','0s');st.shot.classList.remove('on');void st.shot.offsetWidth;st.shot.classList.add('on');}
  fit(st);warm(cur);
  place();
  // Keep the selected tab in view when the tab row scrolls (narrow screens).
  {const t=tabs[st.tab],x=t.getBoundingClientRect().left-tablist.getBoundingClientRect().left+tablist.scrollLeft;tablist.scrollTo({left:Math.max(0,x-(tablist.clientWidth-t.offsetWidth)/2),behavior:reduce?'auto':'smooth'});}
  if(count)count.textContent=(cur+1)+' / '+steps.length;if(prev)prev.disabled=cur===0;
  if(focus)tabs[st.tab].focus();}
 // Vertical tab list: one marker slides to the active tab (hidden when the tabs lie in a row on narrow screens).
 const ind=tablist.querySelector('.tind');
 function place(){const t=tabs[steps[cur]?steps[cur].tab:0];if(!ind||!t)return;if(getComputedStyle(ind).display==='none')return;ind.style.setProperty('--iy',t.offsetTop+'px');ind.style.height=t.offsetHeight+'px';}
 place();addEventListener('load',place);
 let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{fit(steps[cur]);place();},150);});
 // Choosing a module tab jumps to its first step.
 const firstOf=ti=>Math.max(0,steps.findIndex(s=>s.tab===ti));
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(firstOf(i)));
  t.addEventListener('keydown',e=>{const k=e.key;let n=null;
   if(k==='ArrowRight'||k==='ArrowDown')n=(i+1)%tabs.length;else if(k==='ArrowLeft'||k==='ArrowUp')n=(i-1+tabs.length)%tabs.length;else if(k==='Home')n=0;else if(k==='End')n=tabs.length-1;
   if(n!==null){e.preventDefault();show(firstOf(n),true);}});});
 if(prev)prev.addEventListener('click',()=>{if(cur>0)show(cur-1);});
 if(next)next.addEventListener('click',advance);
 if(restart)restart.addEventListener('click',()=>show(0));
 if(tourGo)tourGo.addEventListener('click',()=>show(0));
}
// Platform page: highlight the module that is in view in the side list.
const toc=[...document.querySelectorAll('.toc a[href^=\"#\"]')];
if(toc.length&&'IntersectionObserver' in window){
 const byId=new Map(toc.map(a=>[a.getAttribute('href').slice(1),a]));
 const spy=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){toc.forEach(a=>a.removeAttribute('aria-current'));byId.get(e.target.id)?.setAttribute('aria-current','true');}},{rootMargin:'-20% 0px -70% 0px'});
 byId.forEach((_,id)=>{const el=document.getElementById(id);if(el)spy.observe(el);});
}

// Platform mega menu closes on Escape while it holds focus.
addEventListener('keydown',e=>{if(e.key==='Escape'){const m=document.querySelector('.has-menu:focus-within');if(m&&document.activeElement)document.activeElement.blur();}});

// Contact form: checks the fields in the page, then opens a drafted email to the address set at build time.
// Nothing is sent to or stored on a server; without an address the form says so instead of pretending to send.
const cform=document.getElementById('contact-form');
if(cform){
 const status=cform.querySelector('[data-status]'),to=cform.dataset.mailto||'';
 const names={firstname:'first name',lastname:'last name',email:'business email',jobtitle:'job title',company:'company',country:'country',message:'message'};
 const say=(text,bad)=>{status.textContent=text;status.classList.toggle('is-error',!!bad);};
 const setErr=(el,text)=>{let p=el.parentElement.querySelector('.fld-err');
  if(!text){if(p)p.remove();el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');return;}
  if(!p){p=document.createElement('p');p.className='fld-err';p.id='err-'+el.id;el.parentElement.appendChild(p);}
  p.textContent=text;el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',p.id);};
 const check=el=>{const v=el.value.trim();
  if(el.required&&!v)return el.tagName==='SELECT'?'Choose your country.':'Enter your '+names[el.name]+'.';
  if(el.type==='email'&&v&&!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(v))return 'Enter a valid email address, for example name@company.com.';
  return '';};
 const fields=[...cform.querySelectorAll('input,select,textarea')];
 fields.forEach(el=>{el.addEventListener('blur',()=>{if(el.value||el.hasAttribute('aria-invalid'))setErr(el,check(el));});
  el.addEventListener('input',()=>{if(el.hasAttribute('aria-invalid'))setErr(el,check(el));});});
 cform.addEventListener('submit',e=>{e.preventDefault();say('');
  let first=null;for(const el of fields){const err=check(el);setErr(el,err);if(err&&!first)first=el;}
  if(first){first.focus();say('Please fix the highlighted fields.',true);return;}
  if(!to){say('This form cannot send yet because our contact address has not been published. Please check back soon.',true);return;}
  const v=n=>cform.elements[n].value.trim();
  const body=['Name: '+v('firstname')+' '+v('lastname'),'Email: '+v('email'),'Phone: '+(v('phone')||'not given'),'Job title: '+v('jobtitle'),'Company: '+v('company'),'Country: '+v('country'),'','Message:',v('message')].join('\n');
  location.href='mailto:'+to+'?subject='+encodeURIComponent('FlashIntel enquiry from '+v('company'))+'&body='+encodeURIComponent(body);
  say('Your email app should now open with the message ready to send. If it does not, write to '+to+'.');});
}

// Current page in the navigation.
const page=document.body.dataset.page;
if(page)document.querySelectorAll('[data-nav="'+page+'"]').forEach(a=>a.setAttribute('aria-current','page'));
})();
