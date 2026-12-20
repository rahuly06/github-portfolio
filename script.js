const theme = document.querySelector('#theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark',dark);
  theme.setAttribute('aria-pressed',String(dark));
  document.querySelector('meta[name="theme-color"]').content=dark?'#141616':'#faf9f5';
}
try { setTheme(localStorage.getItem('theme')==='dark'); } catch {}
theme.onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark');
  setTheme(dark);
  try {localStorage.setItem('theme',dark?'dark':'light');} catch {}
};
function showProject(){
  const target=document.getElementById(location.hash.slice(1));
  if(target?.matches('details')){
    target.open=true;
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange',showProject);
showProject();
for(const project of document.querySelectorAll('details')){
  const player=project.querySelector('.player');
  project.ontoggle=()=>{
    if(!project.open) player.replaceChildren();
  };
  for(const button of project.querySelectorAll('[data-demo]')){
    button.onclick=()=>{
      const close=document.createElement('button');
      close.textContent='Close demo ×';
      close.onclick=()=>{player.replaceChildren();button.focus()};
      const img=new Image();
      img.alt=button.textContent;
      const status=document.createElement('p');
      status.textContent='Loading demo…';
      img.onload=()=>status.remove();
      img.onerror=()=>{status.textContent='Could not load the demo. Check your connection and try again.';img.remove()};
      player.replaceChildren(close,status,img);
      close.focus();
      img.src=button.dataset.demo;
    };
  }
}
const slider=document.querySelector('.split input');
slider.oninput=()=>slider.parentElement.style.setProperty('--pos',slider.value+'%');

const hero=document.querySelector('.hero');
const canvas=document.querySelector('#network');
const ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,frame,last=0,visible=false,pointer=null;
const nodes=Array.from({length:84},(_,i)=>({
  x:(i%12+.5+.32*Math.sin(i*12.3))/12,
  y:(Math.floor(i/12)+.5+.34*Math.cos(i*8.9))/7
}));
function draw(time){
  ctx.clearRect(0,0,w,h);
  const reach=Math.min(150,Math.max(92,w*.135));
  const points=nodes.map(({x,y},i)=>{
    x=x*w+14*Math.sin(i+time);
    y=y*h+12*Math.cos(i*.6+time);
    const dx=pointer?pointer.x-x:0,dy=pointer?pointer.y-y:0;
    const glow=pointer?Math.max(0,1-Math.hypot(dx,dy)/175):0;
    return {x:x+dx*glow*.42,y:y+dy*glow*.42,glow};
  });
  const color=document.documentElement.classList.contains('dark')?'255,157,110':'191,78,32';
  points.forEach((p,i)=>{
    for(let j=0;j<i;j++){
      const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);
      if(d>reach)continue;
      ctx.strokeStyle='rgba('+color+','+((1-d/reach)*(.44+p.glow*.4))+')';
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
    }
    ctx.fillStyle='rgba('+color+','+(.54+p.glow*.4)+')';
    ctx.beginPath();ctx.arc(p.x,p.y,2+p.glow*2,0,Math.PI*2);ctx.fill();
  });
}
function tick(t){
  if(t-last>40){draw(t/2300);last=t}
  frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);
  w=hero.clientWidth;h=hero.clientHeight;
  const scale=Math.min(2,devicePixelRatio);
  canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
  pointer=null;draw(0);
  if(visible&&!reduce.matches&&!document.hidden) frame=requestAnimationFrame(tick);
}
hero.onpointermove=e=>{
  if(reduce.matches)return;
  const box=hero.getBoundingClientRect();
  pointer={x:e.clientX-box.left,y:e.clientY-box.top};
};
hero.onpointerleave=()=>pointer=null;
new ResizeObserver(refresh).observe(hero);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(hero);
reduce.addEventListener('change',refresh);
document.addEventListener('visibilitychange',refresh);
theme.addEventListener('click',refresh);


// Keep normal scrolling and anchor links. Content stays visible without JS.
function setupScrollEffects(){
  const bar=document.createElement('div');
  bar.className='reading-line';
  bar.setAttribute('aria-hidden','true');
  document.body.append(bar);
  const links=Array.from(document.querySelectorAll('header nav a'),link=>[link,document.querySelector(link.hash)]);
  const jobs=[...document.querySelectorAll('.job')];
  const portrait=hero.querySelector('figure');
  const timeline=document.querySelector('.timeline');
  let scheduled=false;
  function paint(){
    scheduled=false;
    const height=window.innerHeight;
    const range=document.documentElement.scrollHeight-height;
    const progress=range>0?Math.min(1,Math.max(0,scrollY/range)):0;
    const active=links.filter(([,section])=>section.getBoundingClientRect().top<=height*.33).pop();
    const rects=jobs.map(job=>job.getBoundingClientRect());
    const photo=portrait.getBoundingClientRect();
    for(const entry of links){
      const link=entry[0];
      if(entry===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    if(reduce.matches)return;
    bar.style.transform='scaleX('+progress+')';
    if(photo.bottom>=0 && photo.top<height){
      const distance=Math.max(0,height*.55-photo.top-photo.height/2);
      portrait.style.setProperty('--drift',Math.min(photo.height*.07,distance*.09)+'px');
    }
    rects.forEach((rect,i)=>{
      const offset=height*.64-rect.top-45;
      jobs[i].classList.toggle('reached',offset>=0);
      jobs[i].style.setProperty('--fill',Math.min(100,Math.max(0,100*offset/rect.height))+'%');
    });
  }
  function schedule(){
    if(!scheduled){scheduled=true;requestAnimationFrame(paint)}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  new ResizeObserver(schedule).observe(document.body);
  timeline.classList.add('tracking');
  const effects=new Set();
  const reveal=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting,boundingClientRect} of entries){
      if(!isIntersecting)continue;
      reveal.unobserve(target);
      if(reduce.matches||boundingClientRect.top<innerHeight*.28||target.matches(':focus-within,:target'))continue;
      const anim=target.animate([
        {opacity:.25,transform:'translateY(22px)'},
        {opacity:1,transform:'translateY(0)'}
      ],{duration:540,easing:'cubic-bezier(.2,.72,.24,1)'});
      effects.add(anim);
      anim.onfinish=anim.oncancel=()=>effects.delete(anim);
    }
  },{rootMargin:'0px 0px -24px'});
  document.querySelectorAll('.heading,.group>h3,.group details,.job>div,#about>.pair,.credentials>div,#contact h2').forEach(el=>reveal.observe(el));
  reduce.addEventListener('change',()=>{
    for(const anim of effects)anim.cancel();
    schedule();
  });
  schedule();
}
setupScrollEffects();
