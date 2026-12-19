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