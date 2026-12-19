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
