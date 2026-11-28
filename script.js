const nav=document.querySelector('nav'),btn=nav.querySelector('.menu');
function setMenu(o){nav.classList.toggle('open',o);document.documentElement.classList.toggle('menu-open',o);btn.setAttribute('aria-expanded',o);btn.textContent=o?'✕':'☰'}
document.querySelector('.scrim').addEventListener('click',()=>setMenu(false));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
btn.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

/* Slide-in on scroll: elements glide into place as they enter the screen */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  const items=[];
  const add=(el,dir,delay)=>{el.classList.add('rv',dir);el.style.transitionDelay=delay+'ms';items.push(el)};
  document.querySelectorAll('.hero-body > *').forEach((el,i)=>add(el,'rv-up',i*190));
  document.querySelectorAll('section').forEach(sec=>{
    sec.querySelectorAll('h2,.sub').forEach((el,i)=>add(el,'rv-up',i*100));
    sec.querySelectorAll('.grid .card').forEach((el,i)=>add(el,'rv-up',(i%4)*220));
    sec.querySelectorAll('.shot').forEach((el,i)=>add(el,i%2?'rv-right':'rv-left',(i%3)*200));
    sec.querySelectorAll('.contact > div').forEach((el,i)=>add(el,i?'rv-right':'rv-left',i*150));
  });
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting&&e.boundingClientRect.top>=0)return;
      const el=e.target;
      el.classList.add('in');
      io.unobserve(el);
      /* hand control back to normal hover styles once the slide finishes */
      setTimeout(()=>{el.classList.remove('rv','rv-up','rv-left','rv-right','in');el.style.transitionDelay=''},3000);
    });
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  items.forEach(el=>io.observe(el));
})();

(function(){
  const root=document.documentElement,nav=document.querySelector('nav'),bar=document.querySelector('.bar'),top=document.querySelector('.top'),body=document.querySelector('.hero-body');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* scroll: progress bar, glass navbar, parallax hero, back-to-top */
  let tick=false;
  function onScroll(){
    const y=scrollY,h=root.scrollHeight-innerHeight;
    bar.style.setProperty('--p',h>0?Math.min(y/h,1):0);
    nav.classList.toggle('stuck',y>30);
    top.classList.toggle('on',y>600);
    if(!reduce&&y<innerHeight)body.style.setProperty('--py',(y*.16)+'px');
    tick=false;
  }
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  top.addEventListener('click',()=>window.slowTo?slowTo(0):scrollTo({top:0,behavior:'smooth'}));
  /* cursor glow on cards */
  document.querySelectorAll('.card').forEach(c=>c.addEventListener('pointermove',e=>{
    const r=c.getBoundingClientRect();
    c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
  }));
  /* stats: fade up and count up */
  if(reduce||!('IntersectionObserver' in window))return;
  root.classList.add('fx');
  const co=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting&&e.boundingClientRect.top>=0)return;
    const s=e.target,n=s.querySelector('b'),to=+n.dataset.to,suf=n.dataset.suf||'',i=[...s.parentNode.children].indexOf(s);
    co.unobserve(s);
    setTimeout(()=>{
      s.classList.add('in');
      const t0=performance.now(),d=2400;
      (function step(t){
        const p=Math.min((t-t0)/d,1),v=Math.round(to*(1-Math.pow(1-p,3)));
        n.textContent=v+suf;
        if(p<1)requestAnimationFrame(step);
      })(t0);
    },i*140);
  }),{threshold:.4});
  document.querySelectorAll('.stat').forEach(s=>co.observe(s));
})();

/* Envelope stacking pages: tuned for smooth scrolling on phones */
(function(){
  const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pages=[...document.querySelectorAll('.hero,.intro,section[id]')];
  const links=[...document.querySelectorAll('nav ul a')];
  const shades=[],bases=[],hs=[],lastO=[],hid=[];
  let vh=innerHeight,cur=null;
  pages.forEach((p,i)=>{
    p.classList.add('page');p.style.zIndex=i+1;
    const sh=document.createElement('div');sh.className='shade';p.appendChild(sh);
    shades.push(sh);lastO.push(-1);hid.push(false);hs.push(0);
  });
  root.classList.add('stack');
  /* heights are measured only when a page really changes size, never while scrolling */
  function layout(){
    let y=0;
    pages.forEach((p,i)=>{
      const h=p.offsetHeight;
      if(hs[i]!==h){hs[i]=h;p.style.setProperty('--h',h+'px')}
      bases[i]=y;y+=h;
    });
    vh=innerHeight;fx(true);
  }
  /* pure arithmetic on scroll: no layout reads, and only touches a page when its value changes */
  function fx(force){
    const y=scrollY;let act=0;
    for(let i=0;i<pages.length;i++){
      let c=0;
      if(i+1<pages.length){const nt=bases[i+1]-y;if(nt<vh)c=nt>0?1-nt/vh:1}
      const o=Math.round(c*94)/100,hide=c>=.995;
      if(force||o!==lastO[i]){shades[i].style.opacity=o;lastO[i]=o}
      if(force||hide!==hid[i]){pages[i].style.visibility=hide?'hidden':'';hid[i]=hide}   /* fully covered pages are not painted */
      if(bases[i]-y<=vh*.35)act=i;
    }
    const id=pages[act].id||'home';
    if(id!==cur){cur=id;links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+id))}
  }
  let t=false;
  addEventListener('scroll',()=>{if(!t){t=true;requestAnimationFrame(()=>{fx();t=false})}},{passive:true});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{vh=innerHeight;fx(true)},150)});
  addEventListener('load',layout);
  if('ResizeObserver' in window){let rr;const ro=new ResizeObserver(()=>{clearTimeout(rr);rr=setTimeout(layout,80)});pages.forEach(p=>ro.observe(p))}
  layout();

  /* after a very fast scroll, make sure nothing is left hidden */
  let idle;
  addEventListener('scroll',()=>{clearTimeout(idle);idle=setTimeout(()=>{
    document.querySelectorAll('.rv:not(.in)').forEach(el=>{
      if(el.getBoundingClientRect().top<innerHeight*.92){el.classList.add('in');setTimeout(()=>{el.classList.remove('rv','rv-up','rv-left','rv-right','in');el.style.transitionDelay=''},3000)}
    });
    document.querySelectorAll('.fx .stat:not(.in)').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.92)el.classList.add('in')});
  },140)},{passive:true});

  /* slow, eased scrolling for menu / button jumps */
  let stop=false;
  ['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,()=>{stop=true},{passive:true}));
  window.slowTo=function(y){
    if(reduce){scrollTo(0,y);return}
    const y0=scrollY,d=Math.min(2800,Math.max(1500,Math.abs(y-y0)*.7)),t0=performance.now();
    stop=false;root.style.scrollBehavior='auto';
    (function f(tm){
      const q=Math.min((tm-t0)/d,1),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;
      scrollTo(0,y0+(y-y0)*e);
      if(q<1&&!stop)requestAnimationFrame(f);else root.style.scrollBehavior='';
    })(t0);
  };
  /* anchor links: scroll to where that page sits at the top of the screen */
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    const id=a.getAttribute('href').slice(1);
    const i=pages.findIndex(p=>(p.id||'')===id);
    if(i<0)return;
    e.preventDefault();
    slowTo(bases[i]);
  }));
})();

/* Photo viewer: tap a photo / the logo / the landing photo to open, then pinch, scroll-wheel, +/- or tap to zoom, drag to move */
(function(){
  const root=document.documentElement,lb=document.getElementById('lb'),st=lb.querySelector('.lb-stage'),img=st.querySelector('img'),cap=lb.querySelector('p'),pct=lb.querySelector('.lb-pct');
  let list=[],idx=0,scale=1,tx=0,ty=0;
  function apply(){img.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';pct.textContent=Math.round(scale*100)+'%';lb.classList.toggle('zoomed',scale>1.02)}
  function clamp(){
    const mx=Math.max(0,(img.offsetWidth*scale-innerWidth)/2),my=Math.max(0,(img.offsetHeight*scale-innerHeight)/2);
    tx=Math.min(mx,Math.max(-mx,tx));ty=Math.min(my,Math.max(-my,ty));
  }
  function zoomAt(ns,cx,cy){
    ns=Math.min(5,Math.max(1,ns));
    const rx=cx-innerWidth/2,ry=cy-innerHeight/2,k=ns/scale;
    tx=rx-(rx-tx)*k;ty=ry-(ry-ty)*k;scale=ns;
    if(ns<=1.001){scale=1;tx=ty=0}
    clamp();apply();
  }
  function show(i){
    idx=(i+list.length)%list.length;
    const it=list[idx];img.src=it.src;img.alt=it.alt||'';cap.textContent=it.cap||'';
    scale=1;tx=ty=0;apply();
  }
  function open(items,i){
    list=items;lb.classList.toggle('single',items.length<2);
    show(i||0);lb.classList.add('on');lb.setAttribute('aria-hidden','false');root.classList.add('lb-open');
  }
  function close(){lb.classList.remove('on','dragging');lb.setAttribute('aria-hidden','true');root.classList.remove('lb-open')}
  window.openViewer=open;

  /* what can be opened */
  const shots=[...document.querySelectorAll('.shot')];
  const items=shots.map(s=>{const im=s.querySelector('img');return{src:im.src,alt:im.alt,cap:s.dataset.cap}});
  shots.forEach((s,i)=>s.addEventListener('click',()=>open(items,i)));
  const logoI=document.querySelector('.logo i'),logoImg=logoI&&logoI.querySelector('img');
  if(logoI&&logoImg)logoI.addEventListener('click',e=>{
    e.preventDefault();e.stopPropagation();
    open([{src:logoImg.src,alt:'School logo',cap:'Arihant Public School, Chhanera (New Harsud)'}],0);
  });
  const hero=document.querySelector('.hero');
  if(hero)hero.addEventListener('click',e=>{
    if(e.target!==hero)return;
    const v=getComputedStyle(root).getPropertyValue('--hero-img').trim().replace(/^url\(["']?/,'').replace(/["']?\)$/,'');
    if(v)open([{src:v,alt:'School campus',cap:'Arihant Public School campus'}],0);
  });

  /* buttons */
  lb.querySelector('.lb-x').addEventListener('click',close);
  lb.querySelector('.prev').addEventListener('click',()=>show(idx-1));
  lb.querySelector('.next').addEventListener('click',()=>show(idx+1));
  lb.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{
    const z=b.dataset.z,cx=innerWidth/2,cy=innerHeight/2;
    if(z==='in')zoomAt(scale*1.5,cx,cy);else if(z==='out')zoomAt(scale/1.5,cx,cy);else zoomAt(1,cx,cy);
  }));
  /* keyboard */
  addEventListener('keydown',e=>{
    if(!lb.classList.contains('on'))return;
    if(e.key==='Escape')close();
    else if(e.key==='+'||e.key==='=')zoomAt(scale*1.3,innerWidth/2,innerHeight/2);
    else if(e.key==='-')zoomAt(scale/1.3,innerWidth/2,innerHeight/2);
    else if(e.key==='0')zoomAt(1,0,0);
    else if(e.key==='ArrowRight'&&list.length>1)show(idx+1);
    else if(e.key==='ArrowLeft'&&list.length>1)show(idx-1);
  });
  /* mouse wheel */
  st.addEventListener('wheel',e=>{e.preventDefault();zoomAt(scale*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY)},{passive:false});
  /* touch / mouse: tap to zoom, drag to move, pinch to zoom, swipe to change photo */
  const pts=new Map();let sd=0,ss=1,moved=false,sx=0,downT=null;
  st.addEventListener('pointerdown',e=>{
    st.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){moved=false;sx=e.clientX;downT=e.target}
    if(pts.size===2){const [a,b]=[...pts.values()];sd=Math.hypot(a.x-b.x,a.y-b.y);ss=scale;moved=true}
    lb.classList.add('dragging');
  });
  st.addEventListener('pointermove',e=>{
    const p=pts.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pts.size===1){
      if(Math.abs(e.clientX-sx)>6)moved=true;
      if(scale>1){tx+=dx;ty+=dy;clamp();apply()}
    }else if(pts.size===2){
      const [a,b]=[...pts.values()];
      zoomAt(ss*Math.hypot(a.x-b.x,a.y-b.y)/sd,(a.x+b.x)/2,(a.y+b.y)/2);
    }
  });
  function up(e){
    if(!pts.has(e.pointerId))return;
    pts.delete(e.pointerId);
    if(pts.size>0)return;
    lb.classList.remove('dragging');
    if(e.type!=='pointerup')return;
    const dx=e.clientX-sx;
    if(!moved){
      if(downT===img)zoomAt(scale>1.05?1:2.5,e.clientX,e.clientY);   /* tap photo: zoom in / out */
      else close();                                                   /* tap dark area: close */
    }else if(scale<=1.02&&Math.abs(dx)>70&&list.length>1){
      show(dx<0?idx+1:idx-1);                                         /* swipe: next / previous */
    }
  }
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
})();

document.querySelectorAll('.person .pic[data-cap]').forEach(b=>b.addEventListener('click',()=>{
  const im=b.querySelector('img');
  window.openViewer&&openViewer([{src:im.src,alt:im.alt,cap:b.dataset.cap}],0);
}));

/* Application page */
(function(){
  const root=document.documentElement,ap=document.getElementById('apply-page');
  const formV=document.getElementById('apForm'),doneV=document.getElementById('apDone');
  const $=id=>document.getElementById(id);
  const SCHOOL_WA='919039317351',SCHOOL_MAIL='arihantschool469@gmail.com';
  let pushed=false;
  function ui(on){
    ap.classList.toggle('on',on);ap.setAttribute('aria-hidden',on?'false':'true');root.classList.toggle('ap-open',on);
    if(on){formV.hidden=false;doneV.hidden=true;ap.scrollTop=0;setTimeout(()=>ap.focus({preventScroll:true}),50)}
  }
  function open(){
    if(ap.classList.contains('on'))return;
    ui(true);
    try{if(location.hash!=='#apply'){location.hash='apply';pushed=true}}catch(e){}
  }
  function close(){
    if(!ap.classList.contains('on'))return;
    ui(false);
    try{
      if(location.hash==='#apply'){
        if(pushed){history.back()}else{history.replaceState(null,'',location.pathname+location.search)}
      }
    }catch(e){}
    pushed=false;
  }
  addEventListener('hashchange',()=>{location.hash==='#apply'?ui(true):ui(false)});
  document.querySelectorAll('[data-apply]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();open()}));
  ap.querySelector('.ap-back').addEventListener('click',close);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&ap.classList.contains('on')&&!document.getElementById('lb').classList.contains('on'))close()});
  if(location.hash==='#apply')ui(true);

  const need=['f_name','f_dob','f_cls','f_father','f_phone','f_addr'];
  function dmy(v){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);return m?m[3]+'/'+m[2]+'/'+m[1]:v}
  function build(){
    const rows=[['Student name',$('f_name').value],['Date of birth',dmy($('f_dob').value)],['Gender',$('f_gender').value],['Class applying for',$('f_cls').value],['Medium',$('f_med').value],['Father / guardian',$('f_father').value],['Mother',$('f_mother').value],['Mobile',$('f_phone').value],['Email',$('f_email').value],['Address',$('f_addr').value],['Previous school',$('f_prev').value]];
    return 'ADMISSION APPLICATION - Arihant Public School\n\n'+rows.filter(r=>r[1].trim()).map(r=>r[0]+': '+r[1].trim()).join('\n');
  }
  $('apReview').addEventListener('click',()=>{
    for(const id of need){const el=$(id);if(!el.checkValidity()||!el.value.trim()){el.reportValidity();el.focus();return}}
    const em=$('f_email');if(!em.checkValidity()){em.reportValidity();em.focus();return}
    const t=build();
    $('apSum').textContent=t;
    $('apWa').href='https://wa.me/'+SCHOOL_WA+'?text='+encodeURIComponent(t);
    $('apMail').href='mailto:'+SCHOOL_MAIL+'?subject='+encodeURIComponent('Admission application - '+$('f_name').value.trim())+'&body='+encodeURIComponent(t);
    formV.hidden=true;doneV.hidden=false;ap.scrollTop=0;
  });
  $('apEdit').addEventListener('click',()=>{doneV.hidden=true;formV.hidden=false;ap.scrollTop=0});
  $('apCopy').addEventListener('click',async()=>{
    const t=$('apSum').textContent,b=$('apCopy');
    try{await navigator.clipboard.writeText(t)}catch(e){
      const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove();
    }
    b.textContent='Copied ✓';setTimeout(()=>{b.textContent='Copy details'},2000);
  });
})();
