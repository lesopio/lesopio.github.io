(()=>{
const el=id=>document.getElementById(id);

const presets=[
 ['本站','日间 · 纸与墨','FAF9F6 F4E5DC C5664B 65727C 293B4A'],
 ['本站','夜间 · 暖灯','19232B 222F39 F0AC8C B6C1C8 F0EEE9'],
 ['四季','春山薄雾','F1E6DC B9C9D3 93A4AF 65737E 4B5A62'],
 ['四季','夏日海岸','F9ECD0 E0E8DF ABD0CC 79A5B5 687981'],
 ['四季','秋枫列车','F7DFB6 D39862 B6573E 94483B 645253'],
 ['四季','冬雪初晴','F7F8F7 E3EBF0 C2D2DE 91A6B8 6D869C'],
 ['灵感','龙井与青瓷','FAF4DC D1D9B8 91A988 557665 253F3D'],
 ['灵感','落日橘子汽水','FFF2CC FFC67B EF805D BB5865 48384D'],
 ['灵感','藤花手札','F9F2ED E6DAEA B5A3CF 766897 393857'],
 ['灵感','敦煌壁画','F0D8AE CB935B A9462D 338381 1D4656'],
 ['灵感','雨后蓝调','EDF2F3 BDD6E2 759DBF 3F6692 1B3249'],
 ['灵感','可可杏仁','FFF4DE E2C39F B88665 775143 42312C']
].map(([group,name,c])=>({group,name,colors:c.split(' ').map(v=>'#'+v)}));
let current,notice;
function say(t){
 const msg=el('feedback');msg.textContent=t;clearTimeout(notice);
 notice=setTimeout(()=>msg.textContent='',2200);
}
async function copy(t){
 try{await navigator.clipboard.writeText(t);say(t.startsWith('#')?'已复制 '+t:'已复制 CSS 变量')}
 catch{window.prompt('请手动复制',t)}
}
function swatch(c){
 const b=document.createElement('button');
 b.style.setProperty('--swatch',c);b.textContent=c;b.title='复制 '+c;
 b.setAttribute('aria-label',b.title);b.onclick=()=>copy(c);return b;
}
function show(colors,name){
 current=colors;
 el('colors').replaceChildren(...colors.map(swatch));
 el('base').value=colors[2];el('hex').value=colors[2];
 el('hex').setCustomValidity('');
 el('scheme').value=name?'custom':el('scheme').value;
 if(name)el('scheme').options[4].textContent=name;
}
el('scheme').add(new Option('预设','custom'));el('scheme').options[4].disabled=true;
function gallery(category){
 const box=el('swatches');box.replaceChildren();
 document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
 for(const p of presets){
  if(category!=='全部'&&category!==p.group)continue;
  const card=document.createElement('section');
  card.innerHTML='<div class="strip"></div><div class="pal-name"><strong></strong><button>载入配色</button></div>';
  card.querySelector('strong').textContent=p.name;
  card.querySelector('.strip').append(...p.colors.map(swatch));
  card.querySelector('.pal-name button').onclick=()=>{
   show(p.colors,p.name);el('colors').scrollIntoView({block:'center'});say('已载入 '+p.name)
  };
  box.append(card);
 }
}
for(const cat of ['全部','本站','四季','灵感']){
 const b=document.createElement('button');b.textContent=cat;b.onclick=()=>gallery(cat);
 document.querySelector('.filters').append(b);
}
function hsl(h,s,l){
 const a=s*Math.min(l,1-l);
 return '#'+[0,8,4].map(n=>{
  const k=(n+h/30+12)%12;
  const v=l-a*Math.max(-1,Math.min(k-3,9-k,1));
  return Math.round(255*v).toString(16).padStart(2,'0');
 }).join('').toUpperCase();
}
function generate(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 const hue=d?60*(max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4):0;
 const s=d?Math.min(1,d/(1-Math.abs(2*l-1))):0;
 const menu=el('scheme');if(menu.value==='custom')menu.value='near';
 const angles={near:[-40,-20,0,20,40],mono:[0,0,0,0,0],pair:[0,0,0,180,180],tri:[120,120,0,240,240]}[menu.value];
 const mid=Math.max(.32,Math.min(.68,l));
 const tones=[.95,(mid+.95)/2,l,(mid+.09)/2,.09];
 show(angles.map((a,i)=>i===2?hex.toUpperCase():hsl(hue+a,s*[.65,.8,1,.9,.7][i],tones[i])));
}
el('base').oninput=e=>generate(e.target.value);
el('hex').oninput=e=>{
 const v=e.target.value.trim().replace(/^#/,'');
 if(/^[0-9a-f]{6}$/i.test(v))generate('#'+v);
 else e.target.setCustomValidity('请输入六位十六进制色值');
};
el('hex').onchange=e=>{if(!e.target.checkValidity()){say('色值无效，已恢复原色');e.target.value=current[2];e.target.setCustomValidity('')}};
el('hex').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
el('scheme').onchange=()=>generate(current[2]);
el('shuffle').onclick=()=>generate(hsl(Math.random()*360,.32+Math.random()*.5,.4+Math.random()*.22));
el('copy-css').onclick=()=>copy(':root {\n'+current.map((v,i)=>'  --color-'+(i+1)+': '+v+';').join('\n')+'\n}');
el('save-svg').onclick=()=>{
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="440"><rect width="1200" height="440" fill="white"/>'+current.map((v,i)=>'<rect x="'+i*240+'" width="240" height="355" fill="'+v+'"/><text x="'+(i*240+120)+'" y="405" text-anchor="middle" font-family="monospace" font-size="24" fill="#293b4a">'+v+'</text>').join('')+'</svg>';
 const a=document.createElement('a');a.download='lesopio-'+current[2].slice(1)+'.svg';a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
};
gallery('全部');const start=presets[document.documentElement.dataset.mode==='dark'?1:0];show(start.colors,start.name);
})();
