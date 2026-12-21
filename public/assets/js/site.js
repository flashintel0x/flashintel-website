(() => {
'use strict';
const one=(selector,root=document)=>root.querySelector(selector);
const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const listen=(node,event,handler,opts)=>node?.addEventListener(event,handler,opts);
const html=document.documentElement;
html.classList.remove('no-js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 920px)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const motion=one('.motion');
const pauseMark=motion?.innerHTML;
const playMark='<svg class="si" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>';
let paused=reduced.matches;
const scene=one('.atmosphere');
function applyMotion(){
  html.classList.toggle('motion-off',paused);
  if(motion){
    motion.setAttribute('aria-label',paused?'Resume motion':'Pause motion');
    motion.innerHTML=paused?playMark:pauseMark;
    motion.hidden=reduced.matches;
  }
  if (paused && scene) scene.removeAttribute('style');
  window.dispatchEvent(new Event('motionchange'));
}
listen(motion,'click',()=>{paused=!paused;applyMotion()});
listen(reduced,'change',()=>{paused=reduced.matches;applyMotion()});
applyMotion();

// Keep the three original sentences readable by assistive technology.
const message=one('.hero-message');
if(message){
  const lines=all('span',message).map(el=>el.textContent);
  const output=document.createElement('span');
  output.className='typed-line';
  output.setAttribute('aria-hidden','true');
  let line=0, pos=0, timer;
  function tick(){
    const text=lines[line];
    if(pos===text.length){line=(line+1)%lines.length;pos=0}
    output.textContent=lines[line].slice(0,++pos);
    timer=setTimeout(tick,pos===lines[line].length?3200:34);
  }
  function syncMessage(){
    clearTimeout(timer);
    message.classList.toggle('is-typing',!reduced.matches);
    if(reduced.matches){output.remove();return}
    if(!output.isConnected)message.append(output);
    if(!paused&&!document.hidden){
      timer=setTimeout(tick,pos===lines[line].length?3200:pos?34:450);
    }
  }
  listen(window,'motionchange',syncMessage);
  listen(document,'visibilitychange',syncMessage);
  syncMessage();
}

// Colour theme: dark by default, light on request. theme.js applied the saved choice before the first paint.
const themeButton=one('[data-theme-toggle]'),themeMeta=one('meta[name="theme-color"]');
function syncTheme(){
  const light=html.dataset.theme==='light';
  themeButton?.setAttribute('aria-checked',String(light));
  if(themeMeta)themeMeta.content=light?'#f6faf9':'#050c0f';
}
function setTheme(next){
  const apply=()=>{
    html.dataset.theme=next;
    try{localStorage.setItem('fi-site-theme',next)}catch{}
    syncTheme();window.dispatchEvent(new Event('themechange'));
  };
  if(document.startViewTransition&&!paused){
    html.classList.add('theme-vt');
    document.startViewTransition(apply).finished.finally(()=>html.classList.remove('theme-vt'));
  }else apply();
}
listen(themeButton,'click',()=>setTheme(html.dataset.theme==='light'?'dark':'light'));
syncTheme();

const toggle=one('.mobile-toggle');
const toggles=all('.menu > button');
function setExpanded(btn,on){
  btn.setAttribute('aria-expanded',String(on));
  if(btn===toggle)html.classList.toggle('nav-open',on);
  else document.getElementById(btn.getAttribute('aria-controls')).hidden=!on;
}
function closeNav(){toggles.forEach(b=>setExpanded(b,false));setExpanded(toggle,false)}
// Links in the full-screen mobile menu arrive one after another (60 ms apart, at most 400 ms in total).
all('#navigation > *').forEach((el,i)=>el.style.setProperty('--md',Math.min(i*60,400)+'ms'));
listen(toggle,'click',()=>toggle.getAttribute('aria-expanded')==='true'?closeNav():setExpanded(toggle,true));
toggles.forEach(b=>listen(b,'click',()=>{
  const open=b.getAttribute('aria-expanded')==='false';
  toggles.forEach(el=>setExpanded(el,open && el===b));
}));
listen(document,'click',e=>{if(!e.target.closest('.mast') || e.target.closest('.mast a'))closeNav()});
listen(document,'focusin',e=>{
  if(!e.target.closest('.mast'))closeNav();
  else toggles.forEach(btn=>{if(!btn.parentElement.contains(e.target))setExpanded(btn,false)});
});
listen(mobile,'change',closeNav);
listen(document,'keydown',e=>{
  if(e.key!=='Escape')return;
  const m=toggles.find(b=>b.getAttribute('aria-expanded')==='true');
  if(m){setExpanded(m,false);m.focus()}
  else if(toggle.getAttribute('aria-expanded')==='true'){closeNav();toggle.focus()}
});
all('[data-nav]').filter(x=>x.dataset.nav===document.body.dataset.page).forEach(el=>el.setAttribute('aria-current','page'));
one('[data-year]').textContent=new Date().getFullYear();
if('IntersectionObserver' in window){
  const presence=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('out-of-view',!entry.isIntersecting);
  });
  all('.hero,.case-art').forEach(el=>presence.observe(el));
}
if(scene){
  const pins=all('.beacon'), panel=one('#finding');
  const examples=[
    ['Exposed asset','An external service appeared on a monitored domain. Check the asset record and its owner before assigning a review.','attack-surface'],
    ['Brand impersonation','A lookalike domain mentions the sample brand. Compare it with approved domains and check the evidence before escalating.','fraud'],
    ['Supplier risk','A supplier name appears in a reported claim. Verify the company identity and look for a second independent source.','supply-chain'],
    ['Ransomware claim','A ransomware leak site names a company that matches a monitored brand. Check the group, the claim date and whether a second source confirms it.','ransomware'],
    ['Dark web mention','A forum post names the sample organization. Read it in context, check the author\'s history and decide whether it needs escalation.','dark-web'],
    ['Data leak','A leaked dataset lists addresses on a monitored domain. Compare it with known breaches and reset only the accounts that are confirmed.','dark-web'],
    ['Infostealer log','A stealer log holds a saved login for a monitored portal. Confirm the affected device and revoke the session before the access is resold.','dark-web'],
    ['Critical CVE','A new vulnerability affects a service version seen on a monitored asset. Check exploitation signals and patch status before scheduling the fix.','threat-intelligence']
  ];
  function hidePanel(returnFocus=false){
    const active=pins.find(p=>p.getAttribute('aria-expanded')==='true');
    panel.hidden=true;
    if(active){active.setAttribute('aria-expanded','false');if(returnFocus)active.focus({preventScroll:true})}
  }
  pins.forEach((pin,i)=>listen(pin,'click',()=>{
    const wasOpen=pin.getAttribute('aria-expanded')==='true';
    hidePanel();
    if(wasOpen)return;
    const [title,desc,url]=examples[i];
    one('h3',panel).textContent=title;
    one('p',panel).textContent=desc;
    one('a',panel).href=one('#products .all').getAttribute('href')+'#'+url;
    pin.setAttribute('aria-expanded','true');
    panel.hidden=false;
    one('.dismiss',panel).focus({preventScroll:true});
  }));
  listen(one('.dismiss'),'click',()=>hidePanel(true));
  listen(document,'keydown',e=>{if(e.key==='Escape')hidePanel(true)});
  listen(document,'click',e=>{if(!e.target.closest('.beacon,#finding'))hidePanel()});
  listen(panel,'focusout',e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget)&&!e.relatedTarget.closest('.beacon'))hidePanel()});
  let frame=0;
  listen(one('.hero'),'pointermove',e=>{
    if(paused||frame||e.pointerType!=='mouse'||mobile.matches)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      scene.style.setProperty('--dx',(e.clientX/innerWidth-.5)*22+'px');
      scene.style.setProperty('--dy',(e.clientY/innerHeight-.5)*18+'px');
    });
  },{passive:true});
  listen(one('.hero'),'pointerleave',()=>scene.removeAttribute('style'));
  const examplesByStep=[
    ['Three reports, one source','Each report cites the same original post. The claim still needs independent confirmation.'],
    ['A name is only a starting point','The post names Vale Transit. The supplier register lists two similar names, and the post gives no domain to tell them apart.'],
    ['Ask the supplier to confirm','Keep the claim unverified, assign a reviewer and request confirmation. Save the original post so the next analyst can follow the decision.']
  ];
  const steps=all('[data-step]');
  steps.forEach((button,i)=>listen(button,'click',()=>{
    steps.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    one('.case-art').dataset.phase=i;
    one('.explain h3').textContent=examplesByStep[i][0];
    one('.explain p').textContent=examplesByStep[i][1];
  }));
}
// The same sample screens are used for the guided tour and its enlarged view.
const tour=one('#tour');
if(tour){
  const tabs=all('[role="tab"]',tour), panels=all('[role="tabpanel"]',tour);
  const view=one('#viewer');
  let index=0;
  function choose(n,focus=false){
    index=(n+tabs.length)%tabs.length;
    tabs.forEach((t,i)=>{
      t.setAttribute('aria-selected',String(index===i)); t.tabIndex=index===i?0:-1;
      panels[i].hidden=index!==i;
    });
    one('#tour-count').textContent=String(index+1).padStart(2,'0')+' / '+tabs.length;
    const img=one('img',panels[index]);
    if(img.dataset.src){img.src=img.dataset.src;delete img.dataset.src}
    if(focus){
      tabs[index].focus({preventScroll:true});
      tabs[index].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
    const bar=one('.tour-tabs');
    if(bar.scrollWidth>bar.clientWidth)bar.scrollLeft=tabs[index].offsetLeft-tabs[0].offsetLeft-14;
  }
  tabs.forEach((tab,i)=>{
    listen(tab,'click',()=>choose(i));
    listen(tab,'keydown',ev=>{
      const keys={ArrowRight:i+1,ArrowLeft:i-1,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:tabs.length-1};
      if(Object.hasOwn(keys,ev.key)){ev.preventDefault();choose(keys[ev.key],true)}
    });
  });
  one('#tour-count').setAttribute('aria-live','polite');
  listen(one('#tour-prev'),'click',()=>choose(index-1));
  listen(one('#tour-next'),'click',()=>choose(index+1));
  listen(one('#tour-restart'),'click',()=>choose(0,true));
  // Enlarged view. On wide screens a shot with a full capture opens as a working frame: the sidebar and top bar of
  // the screenshot stay put while the page column scrolls through the whole captured page, and on dashboards the
  // page header and its tabs stay pinned at the top, as they do in the platform. Narrow screens get the still image.
  const area=one('.zoom-area',view),hint=one('.pv-hint',view),tag=one('.pv-tag',view),wide=matchMedia('(min-width: 900px)');
  let watch=null;
  all('.shot').forEach(el=>listen(el,'click',e=>{
    if(!view.showModal||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    watch?.disconnect();watch=null;
    const alt=one('img',el).alt,d=el.dataset,img=new Image();img.alt=alt;img.decoding='async';
    if(!(d.full&&wide.matches)){
      img.src=el.href;hint.hidden=tag.hidden=true;view.classList.remove('is-pv');
      area.replaceChildren(img);view.showModal();view.scrollTo(0,0);return;
    }
    const W=+d.w,top=+d.top,side=+d.side,head=+d.head;
    const frame=document.createElement('div'),page=document.createElement('div'),mark=document.createElement('i');
    frame.className='pv'+(d.capped?' capped':'');frame.style.backgroundImage=`url("${el.href}")`;
    page.className='pv-main';page.tabIndex=0;page.setAttribute('aria-label',alt+', scroll to see the whole page');
    page.style.cssText=`left:${side/16}%;top:${top/9}%;width:${W/16}%;height:${(900-top)/9}%`;
    mark.className='pv-mark';page.append(mark);
    img.width=W;img.height=+d.h;img.src=d.full;
    listen(img,'load',()=>frame.classList.add('ready'),{once:true});
    if(head>0){
      const bar=document.createElement('div');bar.className='pv-head';bar.setAttribute('aria-hidden','true');
      bar.style.cssText=`background-image:url("${d.full}");aspect-ratio:${W}/${head}`;
      img.style.marginTop=`-${head/W*100}%`;page.append(bar);
    }
    page.append(img);
    hint.hidden=tag.hidden=false;hint.style.left=`${(side+W/2)/16}%`;tag.style.left=`${(side+W/2)/16}%`;tag.style.top=`${top/18}%`;frame.append(page,hint,tag);
    // Scrolled away from the top: the pinned header gets its shadow and the scroll hint leaves.
    watch=new IntersectionObserver(([entry])=>{
      const away=!entry.isIntersecting;frame.classList.toggle('scrolled',away);
      if(away)frame.classList.add('moved');
    },{root:page});
    watch.observe(mark);
    view.classList.add('is-pv');area.replaceChildren(frame);view.showModal();page.focus({preventScroll:true});
  }));
  listen(view,'close',()=>{watch?.disconnect();watch=null});
  listen(view,'click',e=>{if(e.target===view)view.close()});
  function fragment(){
    const k=location.hash.slice(1),i=tabs.findIndex((t,i)=>t.id===k||panels[i].id===k);
    if(i>=0){choose(i);tour.scrollIntoView({block:'start'})}
  }
  fragment();listen(window,'hashchange',fragment);
  const bar=one('.tour-tabs');
  const orient=()=>bar.setAttribute('aria-orientation',mobile.matches?'horizontal':'vertical');
  orient();listen(mobile,'change',orient);
}
// Screenshot frames show a loading shimmer until their image has arrived.
all('.shot img').forEach(img=>{
  const done=()=>img.closest('.shot').classList.add('loaded');
  if(img.complete&&img.naturalWidth)done();else listen(img,'load',done,{once:true});
});
const directory=all('.directory a[href^="#"]');
if(directory.length){
  const sections=directory.map(a=>one(a.hash));
  let pending=false;
  function track(){
    pending=false;
    const visible=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35);
    const index=Math.max(visible.length-1,0);
    directory.forEach((a,i)=>{a.classList.toggle('active',i===index);if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  track();listen(window,'scroll',()=>{if(!pending){pending=true;requestAnimationFrame(track)}},{passive:true});
}
const switches=all('.switches a');
if(switches.length){
  function activate(){
    const selected=switches.find(a=>a.hash===location.hash)||switches[0];
    switches.forEach(a=>{
      const on=selected===a;
      one(a.hash).hidden=!on;
      a.classList.toggle('active',on);
      if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    });
  }
  switches.forEach(a=>listen(a,'click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();history.pushState({},'',a.hash);activate();
  }));
  function showTeam(){
    activate();
    if(switches.some(a=>a.hash===location.hash)){
      one('.switches').scrollIntoView({block:'start'});
    }
  }
  activate();
  if(location.hash)listen(window,'load',showTeam);
  listen(window,'hashchange',showTeam);
  listen(window,'popstate',activate);
}

function focusModule(){
  const hash=location.hash;
  if(hash==='#supply-chain'||hash==='#integrations'){
    const item=one(hash+' details');
    if(item)item.open=true;
  }
}
focusModule();listen(window,'hashchange',focusModule);

const cform=document.getElementById('contact-form');
if(cform){
 const status=cform.querySelector('[data-status]'), submit=cform.querySelector('button[type=submit]');
 let sending=false;
 const names={firstname:'first name',lastname:'last name',email:'business email',company:'company',message:'message'};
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
 cform.addEventListener('submit',async e=>{
  e.preventDefault(); if(sending || !submit)return;
  say('');
  let first=null;for(const el of fields){const err=check(el);setErr(el,err);if(err&&!first)first=el;}
  if(first){first.focus();say('Please fix the highlighted fields.',true);return;}
  sending=true;submit.disabled=true;say('Sending your request…');
  try {
    const fieldsToSend=['firstname','lastname','email','company','message','website'];
    const payload=Object.fromEntries(fieldsToSend.map(n=>[n,cform.elements[n].value]));
    const res=await fetch('/api/demo-request',{method:'POST',credentials:'omit',redirect:'error',
      headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await res.json();
    if(res.ok && data.ok===true && data.code==='preview_only'){
      say('Preview only: no email was sent.');return;
    }
    if(res.ok && data.ok===true && data.code==='accepted'){
      cform.reset();say('Your demo request was sent. Our team will be in touch.');return;
    }
    if(res.status===400 && data.code==='business_email_required'){
      const email=cform.elements.email;
      setErr(email,'Enter an email address on your company domain. Personal and temporary email addresses are not accepted.');
      email.focus();say('Please use your company email address.',true);return;
    }
    if(res.status===429){say('Too many requests. Please wait a minute and try again.',true);return;}
    if(res.status===400||res.status===413){say('Check your details, shorten your message if needed, and try again.',true);return;}
    say('We could not send your request. Please try again or contact our sales team directly.',true);
  } catch {
    say('We could not send your request. Please try again or contact our sales team directly.',true);
  } finally {sending=false;submit.disabled=false;}
 });
}

// ===== Motion layer =====
// Header: scroll progress along the floating bar, and a stronger glass once the page has moved.
const mast=one('.mast');
if(mast){
  let queued=false;
  const progress=()=>{
    queued=false;const max=document.documentElement.scrollHeight-innerHeight;
    mast.style.setProperty('--sp',max>0?Math.min(1,scrollY/max).toFixed(4):'0');
    mast.classList.toggle('scrolled',scrollY>8);
  };
  progress();
  listen(window,'scroll',()=>{if(!queued){queued=true;requestAnimationFrame(progress)}},{passive:true});
  listen(window,'resize',progress,{passive:true});
}
// Visibility classes: animations run only while their section is on screen.
if('IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>{for(const e of entries){e.target.classList.toggle('in-view',e.isIntersecting);e.target.classList.toggle('out-of-view',!e.isIntersecting)}});
  all('.sources,.flow,.closing,.foot,.ai-form').forEach(el=>seen.observe(el));
}
// Split text into word spans, keeping <br>, <em> and other inline markup.
function splitWords(root,cls){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[],words=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){
    const frag=document.createDocumentFragment();
    for(const part of node.textContent.split(/(\s+)/)){
      if(!part)continue;
      if(/^\s+$/.test(part)){frag.append(part);continue}
      const word=document.createElement('span');word.className=cls;
      if(cls==='w'){const inner=document.createElement('span');inner.textContent=part;word.append(inner)}else word.textContent=part;
      frag.append(word);words.push(word);
    }
    node.replaceWith(frag);
  }
  return words;
}
// Tagline: each word lights up in reading order as the line moves through the viewport, and stays lit.
const tagline=one('.tagline-text');
if(tagline){
  const words=splitWords(tagline,'tw');
  let lit=0,queued=false;
  const update=()=>{
    queued=false;
    if(paused||reduced.matches){lit=words.length}
    else{
      const r=tagline.getBoundingClientRect(),start=innerHeight*.85,end=innerHeight*.4;
      const p=Math.min(1,Math.max(0,(start-r.top)/(start-end+r.height)));
      lit=Math.max(lit,Math.round(p*words.length));
    }
    words.forEach((w,i)=>w.classList.toggle('on',i<lit));
  };
  update();
  listen(window,'scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});
  listen(window,'resize',update,{passive:true});listen(window,'motionchange',update);
}
// Reveal content as it scrolls into view. Content stays visible when motion is reduced or the observer is missing.
if('IntersectionObserver' in window&&!reduced.matches){
  const show=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');show.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px'});
  // Section headings: words rise out of a mask, 40 ms apart.
  all('main h2').filter(h=>!h.closest('.hero,.intro,.tagline,.team,[hidden]')&&!h.classList.contains('kicker')).forEach(h=>{
    splitWords(h,'w').forEach((w,i)=>w.firstChild.style.setProperty('--wd',Math.min(i*.04,.4)+'s'));
    h.classList.add('wr');show.observe(h);
  });
  const selector=['main .section .lede','main .section .kicker','.steps button','.case-art','.ai-roles details','.ask','.tour-shell','.faq details','.flow-steps li','.closing .kicker','.closing .button','.rail a','.sources-head','.mod','.depth li','.cform','.endgrid>*','.foot-mark','.tagline .kicker'].join(',');
  const targets=all(selector).filter(el=>!el.closest('.hero,.intro,.mast,.team,[hidden]'));
  const order=new Map();
  targets.forEach(el=>{const n=order.get(el.parentElement)||0;order.set(el.parentElement,n+1);el.style.setProperty('--d',Math.min(n*.07,.42)+'s');el.classList.add('rv')});
  html.classList.add('reveal');
  targets.forEach(el=>show.observe(el));
  listen(window,'motionchange',()=>{if(paused){targets.forEach(el=>el.classList.add('in'));all('.wr').forEach(el=>el.classList.add('in'))}});
}
// Pointer light: a soft glow follows the mouse; cards light their border near it.
all('.cform,.mod').forEach(el=>el.classList.add('glow'));
if(fine.matches){
  listen(document,'pointermove',e=>{
    const card=e.target.closest?.('.glow');if(!card)return;
    const r=card.getBoundingClientRect();
    card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px');
  },{passive:true});
  if(!reduced.matches){
    const light=document.createElement('div');light.className='cursor-glow';light.setAttribute('aria-hidden','true');document.body.append(light);
    let x=0,y=0,queued=false;
    listen(document,'pointermove',e=>{
      if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;
      if(queued)return;queued=true;
      requestAnimationFrame(()=>{queued=false;light.style.setProperty('--gx',x+'px');light.style.setProperty('--gy',y+'px');light.classList.toggle('on',!paused)});
    },{passive:true});
    listen(document,'mouseout',e=>{if(!e.relatedTarget)light.classList.remove('on')});
  }
  // Slight 3D tilt on the investigation card.
  const art=one('.case-art');
  if(art){
    listen(art,'pointermove',e=>{
      if(paused)return;const r=art.getBoundingClientRect();
      art.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*5).toFixed(2)+'deg');
      art.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*4).toFixed(2)+'deg');
    },{passive:true});
    listen(art,'pointerleave',()=>{art.style.removeProperty('--rx');art.style.removeProperty('--ry')});
  }
  // Main calls to action lean a few pixels toward the pointer.
  all('.hero .actions .button,.closing .button').forEach(b=>{
    b.classList.add('magnet');
    listen(b,'pointermove',e=>{
      if(paused)return;const r=b.getBoundingClientRect();
      b.style.setProperty('--bx',(((e.clientX-r.left)/r.width-.5)*10).toFixed(1)+'px');
      b.style.setProperty('--by',(((e.clientY-r.top)/r.height-.5)*8).toFixed(1)+'px');
    },{passive:true});
    listen(b,'pointerleave',()=>{b.style.removeProperty('--bx');b.style.removeProperty('--by')});
  });
}
// How it works: the line the signal travels along sits just above the four stage cards.
const flowSection=one('.flow');
if(flowSection){
  const steps=one('.flow-steps',flowSection);
  const place=()=>flowSection.style.setProperty('--flow-top',(steps.offsetTop-24)+'px');
  place();listen(window,'resize',place,{passive:true});listen(window,'load',place);
}
// Flash AI sample questions, typed out like a reply. Answers are fixed demo text.
const ask=one('.ask');
if(ask){
  const answers=[
    [
        "Which critical CVE should we patch first, and why?",
        "Prioritize the payment gateway. Its public endpoint runs an affected version and the CVE appears in the known exploited catalog. The higher-scoring issue affects an isolated test host. Verify the gateway fix with a fresh scan.",
        "Asset inventory \u00b7 version match \u00b7 exploitation catalog"
    ],
    [
        "Does this leaked session put an admin account at risk?",
        "The exposed login matches a privileged account. The capture predates the password reset, but a reset alone does not establish that every session ended. Revoke remaining sessions and review sign-ins since the capture.",
        "Infostealer record \u00b7 account roles \u00b7 reset history"
    ],
    [
        "Can we confirm a ransomware attack on our supplier?",
        "Keep the claim unverified. All three articles trace back to one leak post. Two suppliers share the name, and the post gives no domain. Request confirmation from the supplier contact on file.",
        "Leak post \u00b7 source links \u00b7 supplier register"
    ],
    [
        "Which lookalike domain needs a takedown request today?",
        "Prioritize the domain hosting a copy of the customer login. The other domain is parked. Preserve the capture, confirm the site is unauthorized and submit the evidence to its host.",
        "Domain inventory \u00b7 page capture \u00b7 approved partners"
    ],
    [
        "What should we tell the board about this incident?",
        "Two inboxes received the phishing message. The domain is now blocked. Account compromise remains unconfirmed. The identity team is reviewing sign-ins and will report any access requiring containment.",
        "Mail delivery records \u00b7 block list \u00b7 incident timeline"
    ]
];
  const out=one('.ask-out',ask),q=one('.ask-q',out),a=one('.ask-a',out),cite=one('.ask-cite',out),chips=all('[data-ask]',ask);
  out.removeAttribute('aria-live');
  const spoken=document.createElement('p');spoken.className='sr';spoken.setAttribute('aria-live','polite');ask.append(spoken);
  let timer=0;
  chips.forEach(btn=>listen(btn,'click',()=>{
    const [question,answer,source]=answers[Number(btn.dataset.ask)];
    chips.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    clearInterval(timer);out.hidden=false;q.textContent=question;cite.textContent='';
    spoken.textContent='Flash AI: '+answer+' '+source;
    const text=document.createElement('span');a.replaceChildren(text);
    if(paused){text.textContent=answer;cite.textContent=source;a.classList.remove('typing');return}
    a.classList.add('typing');let i=0;
    timer=setInterval(()=>{
      i+=2;text.textContent=answer.slice(0,i);
      if(i>=answer.length){clearInterval(timer);a.classList.remove('typing');cite.textContent=source}
    },16);
  }));
  chips[0].click();
}
// Tour autoplay: moves to the next view every few seconds while the tour is on screen.
// It stops as soon as the visitor picks a view, and the Autoplay button turns it on or off.
const tourBar=one('.tour-progress'),autoButton=one('#tour-auto');
if(tour&&tourBar&&autoButton){
  const ms=7000;tour.style.setProperty('--tour-ms',ms+'ms');
  const views=one('.views',tour),fill=one('i',tourBar);
  let on=!reduced.matches,visible=false,hovering=false,clock=0;
  const halt=()=>{clearTimeout(clock);clock=0;tourBar.classList.remove('run')};
  function run(){
    halt();
    if(!on||!visible||paused||hovering||document.hidden)return;
    void fill.offsetWidth;tourBar.classList.add('run');
    clock=setTimeout(()=>{one('#tour-next').click();run()},ms);
  }
  function setAuto(v){on=v;autoButton.setAttribute('aria-pressed',String(v));autoButton.textContent=v?'Autoplay on':'Autoplay off';run()}
  setAuto(on);
  listen(autoButton,'click',()=>setAuto(!on));
  listen(tour,'click',e=>{if(e.isTrusted&&e.target.closest('[role=tab],#tour-prev,#tour-next,#tour-restart,.shot'))setAuto(false)});
  listen(tour,'keydown',e=>{if(e.target.closest('[role=tab]'))setAuto(false)});
  listen(views,'pointerenter',()=>{hovering=true;run()});
  listen(views,'pointerleave',()=>{hovering=false;run()});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>=.35;run()},{threshold:[0,.35,.7]}).observe(tour);
  listen(window,'motionchange',run);listen(document,'visibilitychange',run);
}

// Rotate only while the diagram is visible. Manual selection always takes precedence.
const funnel=one('.funnel');
if(funnel && 'IntersectionObserver' in window){
  const items=all('.depths details',funnel);
  let visible=false,manual=false;
  function syncDepth(){
    funnel.classList.toggle('cycling',visible&&!manual&&!paused&&!document.hidden);
  }
  function takeControl(){manual=true;syncDepth()}
  listen(funnel,'pointerdown',takeControl);
  listen(funnel,'focusin',takeControl);
  listen(funnel,'animationend',e=>{
    if(e.animationName!=='depthTimer'||!funnel.classList.contains('cycling'))return;
    const i=items.findIndex(item=>item.open);
    if(i>=0){items[i].open=false;items[(i+1)%items.length].open=true}
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.45;
    syncDepth();
  },{threshold:[0,.45]}).observe(funnel);
  listen(window,'motionchange',syncDepth);
  listen(document,'visibilitychange',syncDepth);
}
// Orthographic sphere. Lighting stays in view space as the map turns under it.
const globe=one('.object-map .moon');
if(globe && 'IntersectionObserver' in window){
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
  let active=false, draw, frame=0, prev=0, elapsed=0, loading=false;
  function animate(now){
    if(!prev)prev=now;
    if(now-prev>=50){
      elapsed+=Math.min(now-prev,160);
      prev=now;
      draw(elapsed/360000);
    }
    frame=requestAnimationFrame(animate);
  }
  function syncGlobe(){
    cancelAnimationFrame(frame);
    prev=0;
    if(!active||document.hidden||paused||!ctx)return;
    if(draw){frame=requestAnimationFrame(animate);return}
    if(loading)return;
    loading=true;
    const img=new Image();
    img.onload=()=>{
      const source=document.createElement('canvas');
      const width=source.width=img.naturalWidth, height=source.height=img.naturalHeight;
      const sc=source.getContext('2d');
      sc.drawImage(img,0,0);
      const pixels=sc.getImageData(0,0,width,height).data;
      // Top half stores terrain, bottom half stores lights.
      const tex=new Uint8Array(width*height);
      for(let i=0;i<tex.length;i++)tex[i]=pixels[4*i];
      const size=canvas.width=canvas.height=Math.min(600,Math.max(320,Math.round(globe.clientWidth*1.5)));
      const image=ctx.createImageData(size,size), dst=image.data;
      const n=size*size, lon=new Float32Array(n), row=new Int32Array(n);
      const diffuse=new Float32Array(n), rim=new Float32Array(n), shine=new Float32Array(n);
      const tilt=-.32, c=Math.cos(tilt), s=Math.sin(tilt);
      for(let i=0;i<n;i++){
        const x=(i%size+.5)*2/size-1, y=(Math.floor(i/size)+.5)*2/size-1;
        const r=Math.hypot(x,y);
        if(r>1){row[i]=-1;continue}
        const z=Math.sqrt(1-r*r), light=-.72*x-.694*y;
        lon[i]=width*(.5+Math.atan2(c*x+s*y,z)/(2*Math.PI));
        row[i]=width*Math.floor(height*.5*(.5+Math.asin(c*y-s*x)/Math.PI));
        diffuse[i]=.108+1.01*Math.max(0,light-.82*z);
        const edge=Math.max(0,light)**4;
        rim[i]=Math.exp((r-1)*17)*(.035+edge)*.9;
        shine[i]=Math.exp((r-1)*145)*(.12+2*edge)+.66*Math.exp(-Math.hypot(x+.72,y+.694)*9);
        dst[4*i+3]=255;
      }
      const half=width*height/2, mask=width-1;
      draw=turn=>{
        const offset=(turn%1)*width;
        for(let i=0;i<n;i++){
          if(row[i]<0)continue;
          const u=lon[i]+width-offset, j=Math.floor(u), t=u-j;
          const a=row[i]+(j&mask), b=row[i]+((j+1)&mask);
          const rock=(tex[a]*(1-t)+tex[b]*t)*diffuse[i];
          const city=(tex[a+half]*(1-t)+tex[b+half]*t)*.65;
          const l=shine[i], h=rim[i];
          dst[i*4]=rock*.38+city*.34+h*10+l*135;
          dst[i*4+1]=rock*.9+city+h*132+l*238;
          dst[i*4+2]=rock+city*.88+h*140+l*245;
        }
        ctx.putImageData(image,0,0);
      };
      draw(0);globe.append(canvas);syncGlobe();
    };
    img.src='/assets/img/planet-map.webp';
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;syncGlobe()}).observe(globe);
  listen(window,'motionchange',syncGlobe);
  listen(document,'visibilitychange',syncGlobe);
}
})();