// Accessibility check (WCAG 2.2 AA, automated). Runs automatically at the end of checks/responsive.js.
// Can also run alone: node checks/a11y.js / /about/ ...

const {chromium}=require('playwright');
const pages=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const all={};
for (const [w,h] of [[390,844],[1280,900]]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 for (const u of pages){
  await p.goto('http://localhost:8765'+u,{waitUntil:'load'});await p.waitForTimeout(150);
  const issues=await p.evaluate(()=>{
   const out=[];const add=(rule,el,msg)=>out.push(rule+' | '+(el?desc(el):'')+(msg?' | '+msg:''));
   function desc(el){let s=el.tagName.toLowerCase();if(el.id)s+='#'+el.id;if(el.className&&typeof el.className==='string')s+='.'+el.className.trim().split(/\s+/).slice(0,2).join('.');const t=(el.innerText||el.getAttribute('aria-label')||el.getAttribute('href')||'').trim().replace(/\s+/g,' ').slice(0,40);return s+(t?' "'+t+'"':'');}
   const vis=el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&parseFloat(cs.opacity)>0;};
   const name=el=>{let n=(el.getAttribute('aria-label')||'').trim();if(n)return n;const lb=el.getAttribute('aria-labelledby');if(lb)return lb.split(' ').map(i=>document.getElementById(i)?.textContent||'').join(' ').trim();n=(el.innerText||el.textContent||'').trim();if(n)return n;const img=el.querySelector('img[alt]');if(img&&img.alt.trim())return img.alt;const t=el.querySelector('svg title');if(t)return t.textContent;return (el.getAttribute('title')||'').trim();};
   // document
   if(!document.documentElement.lang)add('html-lang',null,'missing lang');
   if(!document.title.trim())add('document-title',null,'empty');
   const vp=document.querySelector('meta[name=viewport]')?.content||'';if(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(vp))add('meta-viewport',null,vp);
   // ids
   const ids={};document.querySelectorAll('[id]').forEach(e=>{ids[e.id]=(ids[e.id]||0)+1});Object.entries(ids).forEach(([k,v])=>{if(v>1)add('duplicate-id',null,k)});
   document.querySelectorAll('[aria-controls],[aria-labelledby],[aria-describedby]').forEach(e=>{['aria-controls','aria-labelledby','aria-describedby'].forEach(a=>{const v=e.getAttribute(a);if(v)v.split(' ').forEach(i=>{if(!document.getElementById(i))add('aria-ref',e,a+'='+i+' not found')})})});
   // images
   document.querySelectorAll('img').forEach(i=>{if(!i.hasAttribute('alt'))add('image-alt',i)});
   document.querySelectorAll('svg').forEach(s=>{if(s.closest('[aria-hidden=true]'))return;const role=s.getAttribute('role');if(role==='img'&&!s.getAttribute('aria-label')&&!s.querySelector('title')&&!s.getAttribute('aria-labelledby'))add('svg-img-alt',s);});
   document.querySelectorAll('iframe').forEach(f=>{if(!f.title)add('frame-title',f)});
   // names
   document.querySelectorAll('a[href],button,[role=button]').forEach(e=>{if(e.closest('[aria-hidden=true]'))return;if(!name(e))add('link-or-button-name',e)});
   document.querySelectorAll('a[target=_blank]').forEach(e=>{const n=name(e).toLowerCase();if(!/new tab|new window|opens/.test(n)&&!e.querySelector('.sr-only,.visually-hidden'))add('new-tab-warning(advisory)',e)});
   // forms
   document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(f=>{const l=(f.id&&document.querySelector('label[for="'+f.id+'"]'))||f.closest('label');if(!l&&!f.getAttribute('aria-label')&&!f.getAttribute('aria-labelledby'))add('form-label',f)});
   // headings
   const hs=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis);const h1=hs.filter(h=>h.tagName==='H1').length;if(h1!==1)add('page-has-one-h1',null,'h1 count '+h1);
   let prev=0;hs.forEach(h=>{const l=+h.tagName[1];if(prev&&l>prev+1)add('heading-order',h,'h'+prev+' to h'+l);prev=l;});
   hs.forEach(h=>{if(!h.textContent.trim())add('empty-heading',h)});
   // landmarks
   if(!document.querySelector('main'))add('landmark-main');
   const navs=[...document.querySelectorAll('nav')];const labels=navs.map(n=>n.getAttribute('aria-label')||'');if(navs.length>1&&new Set(labels).size!==labels.length)add('landmark-unique',null,'nav labels '+labels.join(','));
   if(!document.querySelector('a.skip,a[href="#main"]'))add('skip-link');
   // contrast
   function rgba(s){const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};}
   function lum(c){const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);}
   function blend(top,bot){const a=top.a;return {r:top.r*a+bot.r*(1-a),g:top.g*a+bot.g*(1-a),b:top.b*a+bot.b*(1-a),a:1};}
   function bgOf(el){let stack=[];let e=el;while(e&&e.nodeType===1){const cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage!=='none')return {img:true};const c=rgba(cs.backgroundColor);if(c&&c.a>0){stack.push(c);if(c.a>=1)break;}e=e.parentElement;}let col={r:255,g:255,b:255,a:1};for(let i=stack.length-1;i>=0;i--)col=blend(stack[i],col);return col;}
   function opac(el){let o=1;let e=el;while(e&&e.nodeType===1){o*=parseFloat(getComputedStyle(e).opacity);e=e.parentElement;}return o;}
   const seen=new Set();
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
   while(n=walker.nextNode()){if(!n.textContent.trim())continue;const el=n.parentElement;if(!el||seen.has(el))continue;seen.add(el);if(!vis(el)||el.closest('[aria-hidden=true]')||el.closest('.skip'))continue;
    const cs=getComputedStyle(el);let fg=rgba(cs.color);if(!fg)continue;const bg=bgOf(el);if(bg.img){continue;}
    const o=opac(el);fg={...fg,a:fg.a*o};const f=blend(fg,bg);const L1=lum(f),L2=lum(bg);const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
    const size=parseFloat(cs.fontSize),bold=parseInt(cs.fontWeight)>=700;const large=size>=24||(bold&&size>=18.66);const need=large?3:4.5;
    if(el.closest('.is-closed .offer-text'))continue; // intentionally faded, struck-out (decorative)
    if(ratio<need)add('color-contrast',el,ratio.toFixed(2)+':1 need '+need+' ('+size+'px)');}
   // target size 24x24 (2.5.8), inline links in text exempt
   document.querySelectorAll('a[href],button,input,select,summary').forEach(e=>{if(!vis(e))return;const cs=getComputedStyle(e);if(cs.display==='inline'&&e.parentElement&&(e.parentElement.innerText||'').trim().length>(e.innerText||'').trim().length+20)return;const r=e.getBoundingClientRect();if(r.width<24||r.height<24)add('target-size',e,Math.round(r.width)+'x'+Math.round(r.height));});
   return out;});
  issues.forEach(i=>{const k=i;(all[k]=all[k]||new Set()).add(u+'@'+w)});
 }
 await ctx.close();}
await b.close();
const keys=Object.keys(all).sort();
if(!keys.length){console.log('Accessibility: no issues on '+pages.length+' pages at phone and desktop widths');process.exit(0);}
keys.forEach(k=>console.log(k+'  <<  '+[...all[k]].slice(0,4).join(', ')+(all[k].size>4?' +'+(all[k].size-4):'')));
console.log('\nAccessibility: '+keys.length+' issue(s) to fix');process.exit(1);})();
