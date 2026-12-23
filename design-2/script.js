const $=s=>document.querySelector(s);
const nav=$('#nav'),burger=$('.burger'),stage=$('.stage'),photo=$('.stage-pin'),inner=document.body.classList.contains('inner');
const calm=matchMedia('(prefers-reduced-motion:reduce)');

// menu
const setMenu=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
burger.onclick=()=>setMenu(!nav.classList.contains('open'));
$('#menu').onclick=e=>{if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

// scroll: nav state, and a slow settle on the finale photograph
let last=0,queued=false;
function frame(){
  queued=false;
  const y=scrollY;
  nav.classList.toggle('solid',y>40||inner);
  if(Math.abs(y-last)>6){nav.classList.toggle('away',y>last&&y>innerHeight*.6);last=y}
  if(calm.matches)return;
  if(!stage)return;
  const r=stage.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)return;
  photo.style.setProperty('--k',Math.min(1,Math.max(0,r.top/innerHeight)).toFixed(4));
}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);frame();

// Neha's invitation plays from the official Instagram post, loaded only on request
const reel=$('#reel'),slot=$('#reel div');
if(reel){
  document.querySelectorAll('[data-yt]').forEach(b=>b.onclick=()=>{
    slot.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="The Rising Queen of India, Season 1 highlights" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    reel.classList.add('film');reel.showModal();
  });
  document.querySelectorAll('[data-reel]').forEach(b=>b.onclick=()=>{
    slot.innerHTML=`<iframe src="https://www.instagram.com/reel/${b.dataset.reel}/embed/" title="Neha Dhupia's invitation on Instagram" allow="autoplay; encrypted-media; fullscreen"></iframe>`;
    reel.showModal();
  });
  reel.onclick=e=>{if(e.target===reel||e.target.closest('.close'))reel.close()};
  reel.onclose=()=>{slot.innerHTML='';reel.classList.remove('film')};
}

// forms: front end only. Replace the body of onsubmit with the API call, then go to data-next.
const q=new URLSearchParams(location.search);
document.querySelectorAll('form[data-next]').forEach(f=>f.onsubmit=e=>{e.preventDefault();location.href=f.dataset.next});
for(const k of ['cat','want'])document.querySelectorAll(`input[name=${k}]`).forEach(i=>{if(i.value===q.get(k))i.checked=true});
document.querySelectorAll('[data-award]').forEach(a=>a.addEventListener('click',()=>{$('select[name=award]').value=a.dataset.award}));

// thank-you messages
const yes={
  season2:['Your crown awaits.','Your registration is in. Our team will call you with the Season 2 audition dates.','Your reference number will appear here.'],
  login:['Welcome, queen.','You are logged in. Your schedule and stay details will appear here.'],
  awards:['She’ll be proud.','Your nomination is in. Our team will review it and get in touch.']
}[q.get('for')];
if(yes&&$('#y-h')){$('#y-h').textContent=yes[0];$('#y-p').textContent=yes[1];if(yes[2]){$('#y-r').textContent=yes[2];$('#y-r').hidden=false}}

// gallery: filters and full-screen view
const light=$('#light');
if(light){
  const all=[...document.querySelectorAll('.wall button')],big=light.querySelector('img'),cap=light.querySelector('figcaption');let at=0;
  const shown=()=>all.filter(b=>!b.hidden);
  const show=n=>{const l=shown();at=(n+l.length)%l.length;const i=l[at].querySelector('img');big.src=i.src;big.alt=i.alt;cap.textContent=l[at].dataset.c};
  all.forEach(b=>b.onclick=()=>{show(shown().indexOf(b));light.showModal()});
  document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    all.forEach(x=>x.hidden=!!b.dataset.f&&x.dataset.k!==b.dataset.f);level();
  });
  const wall=$('.wall');let lt;
  const level=()=>{
    all.forEach(b=>b.firstElementChild.style.height='');
    const cols={},top=wall.getBoundingClientRect().top;
    shown().forEach(b=>{const r=b.getBoundingClientRect();(cols[Math.round(r.left)]=cols[Math.round(r.left)]||[]).push([b.firstElementChild,r.height,r.bottom-top])});
    const list=Object.values(cols),max=Math.max(...list.map(c=>c[c.length-1][2]));
    list.forEach(c=>{const gap=max-c[c.length-1][2]-1,sum=c.reduce((s,x)=>s+x[1],0);if(gap>2)c.forEach(([im,h])=>im.style.height=(h*(sum+gap)/sum).toFixed(2)+'px')});
  };
  level();addEventListener('load',level);addEventListener('resize',()=>{clearTimeout(lt);lt=setTimeout(level,150)});
  light.onclick=e=>{const s=e.target.closest('.step');if(s)show(at+ +s.dataset.s);else if(e.target.closest('.close')||e.target.tagName!=='IMG')light.close()};
  light.onkeydown=e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)};
}

// questions: one answer open at a time, and each one brings its own photograph
const faq=document.querySelector('.faq-photo');
if(faq){
  const qs=[...document.querySelectorAll('details[data-photo]')],pics=qs.map((d,i)=>{
    if(!i)return faq.querySelector('img');
    const m=new Image();m.loading='lazy';m.alt='';m.src=`assets/${d.dataset.photo}.webp`;faq.append(m);return m;
  });
  pics[0].classList.add('on');
  qs.forEach((d,i)=>d.addEventListener('toggle',()=>{
    if(!d.open)return;
    qs.forEach(x=>{if(x!==d)x.open=false});
    pics.forEach((m,k)=>{m.classList.toggle('on',k===i);m.alt=k===i?qs[k].dataset.alt:''});
  }));
}

// participant login: number first, then the code
if(q.get('step')==='code'&&$('#l2')){$('#l1').hidden=true;$('#l2').hidden=false;$('#l2 input').focus()}
