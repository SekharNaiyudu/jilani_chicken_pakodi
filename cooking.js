'use strict';
(() => {
 const section=document.querySelector('#making'), video=document.querySelector('#cooking-video');
 if(!section||!video)return;
 const sticky=section.querySelector('.cooking-sticky'), caption=section.querySelector('.cooking-caption'), count=document.querySelector('#cooking-count'), name=document.querySelector('#cooking-scene'), desc=document.querySelector('#cooking-description'), fill=document.querySelector('#cooking-fill'), hint=document.querySelector('#cooking-hint'), buttons=[...section.querySelectorAll('[data-chapter]')];
 // Each film has independent chapter timing. Select just one source before loading.
 const portrait=matchMedia('(max-width: 760px) and (orientation: portrait)');
 const films={desktop:{src:'assets/video/pakodi-making.mp4',poster:'assets/video/pakodi-poster.jpg',starts:[0,10,20,30,38]},mobile:{src:'assets/video/pakodi-making-mobile.mp4',poster:'assets/video/pakodi-poster-mobile.jpg',starts:[0,10,17.916667,25.833333,33.833333]}};
 let film=null, starts=films.desktop.starts;
 const labels={en:[['Ingredients','Fresh beginnings.','Chicken, chillies and bold Andhra spices.'],['Masala','The Andhra spice magic.','Rich masala coats every piece.'],['Frying','Into the heat.','Golden oil, sizzling bubbles and crispy edges.'],['Lift','Crisp to perfection.','Lifted from the kadai, with golden oil droplets.'],['Plating','Ready for your evening.','Hot pakodi, curry leaves and rising steam.']],te:[['పదార్థాలు','తాజా పదార్థాలతో ప్రారంభం.','చికెన్, మిరపకాయలు, ఆంధ్ర మసాలాలు.'],['మసాలా','ఆంధ్ర మసాలా రుచి.','ప్రతి చికెన్ ముక్కకు మసాలా.'],['వేయించడం','వేడి నూనెలో పకోడి.','కరకరలాడే పకోడి తయారీ.'],['తీయడం','కరకరలాడే పకోడి.','కడాయి నుండి వేడివేడిగా తీసిన పకోడి.'],['ప్లేటింగ్','సాయంత్రం వేడివేడిగా.','కరివేపాకు, మిరపకాయలతో పకోడి.']]};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0, raf=0, target=0, ready=false, near=false, failed=false;
 let presented=0, lastSeekAt=0, inFlight=false;
 const frameStep=1/24; // both films are encoded at 24 fps
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const lang=()=>document.documentElement.lang==='te'?'te':'en';
 function show(i,animate=true){index=i; const a=labels[lang()][i]; count.textContent=`0${i+1} / 05`;name.textContent=a[1];desc.textContent=a[2];buttons.forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});if(animate){caption.classList.remove('scene-enter');void caption.offsetWidth;caption.classList.add('scene-enter');}}
 function localize(){const te=lang()==='te';document.querySelector('#cooking-eyebrow').textContent=te?'జిలానీ పకోడి తయారీ':'THE MAKING OF JILANI PAKODI';document.querySelector('#cooking-title').innerHTML=te?'మసాలా నుంచి <span>కరకరలాడే పకోడి.</span>':'From spice to <span>crunch.</span>';document.querySelector('#cooking-skip').textContent=te?'మెనూ చూడండి ↘':'Skip to menu ↘';hint.textContent=te?'↓ కిందికి స్క్రోల్ చేయండి · ↑ వెనక్కి చూడండి':'↓ Scroll to cook · ↑ Scroll to rewind';document.querySelector('#cooking-disclaimer').textContent=te?'AI రూపొందించిన ఆహార దృశ్యాలు':'AI-generated food visuals';buttons.forEach((b,i)=>b.textContent=labels[lang()][i][0]);show(index,false);}
 // Ease toward the scroll target instead of issuing a large seek on every event.
 // Only one decode request may be in flight; the next starts from the last decoded frame.
 function paint(time){
  const end=Math.max(frameStep,video.duration-frameStep);
  fill.style.transform=`scaleX(${clamp(time/end,0,1)})`;
  let i=0;for(let j=1;j<starts.length;j++)if(time>=starts[j])i=j;
  if(i!==index)show(i);
 }
 function tick(now){
  raf=0;if(!ready||motion.matches||!near||document.hidden)return;
  const delta=target-presented;
  if(inFlight||video.seeking)return; // seeked will wake the loop
  if(Math.abs(delta)<frameStep*.75)return;
  const elapsed=clamp((now-(lastSeekAt||now-42))/1000,.016,.075);
  if(lastSeekAt&&now-lastSeekAt<32){schedule();return;}
  // Exponential easing + capped catch-up speed; normal swipes travel through successive frames.
  const speed=Math.abs(delta)>12?15:Math.abs(delta)>5?10:6;
  const step=Math.min(Math.abs(delta),Math.max(frameStep,Math.min(Math.abs(delta)*(1-Math.exp(-elapsed/.16)),speed*elapsed)));
  const next=clamp(Math.round((presented+Math.sign(delta)*step)/frameStep)*frameStep,0,Math.max(0,Math.floor((video.duration-frameStep)*24+.001)/24));
  if(Math.abs(next-presented)<frameStep*.5)return;
  try{lastSeekAt=now;inFlight=true;video.currentTime=next;}catch{inFlight=false;}
 }
 function schedule(){if(!raf&&ready&&near&&!motion.matches)raf=requestAnimationFrame(tick);}
 function measure(){
  if(!ready||motion.matches)return;
  const r=section.getBoundingClientRect(),range=Math.max(1,section.offsetHeight-sticky.offsetHeight);
  target=clamp(-r.top/range,0,1)*Math.max(0,Math.floor((video.duration-frameStep)*24+.001)/24);
  schedule();
 }
 function onSeeked(){inFlight=false;presented=video.currentTime;if(ready){paint(presented);schedule();}}
 function configure(){
  ready=Number.isFinite(video.duration)&&video.duration>starts[4]&&!motion.matches&&!failed;
  section.classList.toggle('scrub-ready',ready);video.controls=!ready;
  if(ready){video.pause();presented=video.currentTime;lastSeekAt=0;inFlight=false;paint(presented);measure();}
 }
 function selectFilm(){
  const next=portrait.matches?films.mobile:films.desktop;
  if(next===film)return;
  // Lock to the active device layout; no invisible second video downloads.
  ready=false;failed=false;film=next;starts=film.starts;target=0;presented=0;lastSeekAt=0;inFlight=false;if(raf)cancelAnimationFrame(raf);raf=0;
  section.classList.toggle('portrait-film',portrait.matches);
  video.pause();video.poster=film.poster;video.preload=near?'auto':'metadata';video.src=film.src+'?v=13';video.load();
 }
 video.muted=true;video.controls=true;video.addEventListener('loadedmetadata',configure);video.addEventListener('seeked',onSeeked);video.addEventListener('error',()=>{failed=true;configure();});motion.addEventListener('change',configure);portrait.addEventListener('change',selectFilm);
 if('IntersectionObserver'in window){new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near){video.preload='auto';measure();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{rootMargin:'500px 0px'}).observe(section);}else near=true;
 window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)measure();});
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{if(!ready)return;const range=section.offsetHeight-sticky.offsetHeight;const y=scrollY+section.getBoundingClientRect().top+range*Math.min(1,(starts[i]+.15)/Math.max(.1,video.duration-.06));window.scrollTo({top:y,behavior:'smooth'});}));
 new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});localize();selectFilm();if(video.readyState>=1)configure();
})();
