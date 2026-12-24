
const $ = s => document.querySelector(s);
const art=$('#view'), control=$('#toggle'), themes=$('#theme');
const seasons=Array.from(document.querySelectorAll('.tabs [aria-pressed]'));
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function label(btn,icon,txt){
 btn.querySelector('use').setAttribute('href','#'+icon);
 btn.title=txt;btn.setAttribute('aria-label',txt);
}
function renderMode(dark){
 document.documentElement.dataset.mode=dark?'dark':'light';
 $('meta[name="theme-color"]').content=dark?'#19232b':'#faf9f6';
 label(themes,dark?'sun':'moon',dark?'切换到浅色模式':'切换到深色模式');
}
try{renderMode(localStorage.getItem('lesopio-mode')==='dark')}catch{renderMode(false)}
themes.onclick=()=>{renderMode(document.documentElement.dataset.mode!=='dark');try{localStorage.setItem('lesopio-mode',document.documentElement.dataset.mode)}catch{}};

if(art){
function transport(){
 if(!playing||document.hidden)art.pauseAnimations();else art.unpauseAnimations();
 label(control,playing?'pause':'play',playing?'暂停动画':'播放动画');
}
function update(){
 const selected=Math.floor(((art.getCurrentTime()+1)%32)/8);
 seasons.forEach((button,i)=>{const on=i===selected;if(button.getAttribute('aria-pressed')!==String(on))button.setAttribute('aria-pressed',String(on))});
}
control.onclick=()=>{playing=!playing;transport()};
seasons.forEach((button,i)=>button.onclick=()=>{art.setCurrentTime(8*i+.1);update()});
document.addEventListener('visibilitychange',transport);
transport();update();setInterval(()=>{if(playing&&!document.hidden)update()},180);

}
const full=$('#full');
full.hidden=!document.fullscreenEnabled;
if(full.hidden)full.style.display='none';
full.onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};
document.onfullscreenchange=()=>{
 const on=!!document.fullscreenElement;
 full.title=on?'退出全屏':'全屏';full.setAttribute('aria-label',full.title);
 full.querySelector('path').setAttribute('d',on?'M4 9H9V4M15 4V9H20M20 15H15V20M9 20V15H4':'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15');
};
const viewer=$('#viewer');
viewer.onclick=()=>viewer.close();
document.querySelectorAll('.prose img:not([src$=".svg"])').forEach(i=>{
 if(i.closest('a'))return;
 i.tabIndex=0;i.setAttribute('role','button');i.title='放大查看';
 i.onclick=()=>{viewer.querySelector('img').src=i.src;viewer.showModal()};
 i.onkeydown=e=>{if(e.key==='Enter')i.click()};
});
const intro=document.querySelector('.intro');
if(intro){
 const output=intro.querySelector('.typed');
 const lines=[...intro.querySelectorAll('.phrase')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let timer,lang=0,n=0,deleting=false;
 function type(){
  const line=lines[lang].textContent;
  output.lang=lines[lang].lang;
  n+=deleting?-1:1;
  output.textContent=line.slice(0,n);
  let delay=deleting?14:lang?40:95;
  if(n===line.length){deleting=true;delay=3700}
  if(!n){deleting=false;lang=1-lang;delay=250}
  timer=setTimeout(type,delay);
 }
 function sync(){
  clearTimeout(timer);
  intro.classList.toggle('animate',!reduce.matches);
  if(!reduce.matches&&!document.hidden)type();
 }
 reduce.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 sync();
}

const publicHosts = ['lesopio.github.io','lesopio.mulao.cloud','lesopio.cestleng.workers.dev'];
if (publicHosts.includes(location.hostname)) {
  document.querySelectorAll('.friends a').forEach(link => {
    const target = new URL(link.href);
    target.searchParams.set('ref', location.hostname);
    link.href = target.href;
  });
}

const nav=document.querySelector('header nav');
const social=nav.querySelector('.social');
const pages=Array.from(nav.querySelectorAll(':scope > a'));
const panel=document.createElement('div');
panel.className='nav-panel';
panel.id='page-menu';
const toggleNav=document.createElement('button');
toggleNav.className='nav-toggle';
toggleNav.setAttribute('aria-label','导航菜单');
toggleNav.setAttribute('aria-controls',panel.id);
toggleNav.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>';
function showMenu(open){
 panel.hidden=!open;
 toggleNav.setAttribute('aria-expanded',String(open));
}
const narrow=matchMedia('(max-width:600px)');
function placeMenu(){
 showMenu(false);
 if(narrow.matches){
  panel.append(...pages);
  nav.append(toggleNav,panel);
 }else{
  social.before(...pages);
  toggleNav.remove();
  panel.remove();
 }
}
placeMenu();
narrow.addEventListener('change',placeMenu);
toggleNav.onclick=()=>showMenu(panel.hidden);
document.addEventListener('click',e=>{if(!toggleNav.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.hidden){showMenu(false);toggleNav.focus()}
});
document.addEventListener('focusin',e=>{
 if(!panel.contains(e.target)&&e.target!==toggleNav)showMenu(false);
});
