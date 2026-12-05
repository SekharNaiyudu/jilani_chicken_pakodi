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
 const lang=()=>document.documentElement.lang==='te'?'te':'en';
 function show(i,animate=true){index=i; const a=labels[lang()][i]; count.textContent=`0${i+1} / 05`;name.textContent=a[1];desc.textContent=a[2];buttons.forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});if(animate){caption.classList.remove('scene-enter');void caption.offsetWidth;caption.classList.add('scene-enter');}}
 function localize(){const te=lang()==='te';document.querySelector('#cooking-eyebrow').textContent=te?'జిలానీ పకోడి తయారీ':'THE MAKING OF JILANI PAKODI';document.querySelector('#cooking-title').innerHTML=te?'మసాలా నుంచి <span>కరకరలాడే పకోడి.</span>':'From spice to <span>crunch.</span>';document.querySelector('#cooking-skip').textContent=te?'మెనూ చూడండి ↘':'Skip to menu ↘';hint.textContent=te?'↓ కిందికి స్క్రోల్ చేయండి · ↑ వెనక్కి చూడండి':'↓ Scroll to cook · ↑ Scroll to rewind';document.querySelector('#cooking-disclaimer').textContent=te?'AI రూపొందించిన ఆహార దృశ్యాలు':'AI-generated food visuals';buttons.forEach((b,i)=>b.textContent=labels[lang()][i][0]);show(index,false);}
 function seek(){if(!ready||motion.matches||video.seeking||!near)return; if(Math.abs(video.currentTime-target)>.045){try{video.currentTime=target;}catch{}}}
 function update(){raf=0;if(!ready||motion.matches)return;const r=section.getBoundingClientRect(), range=Math.max(1,section.offsetHeight-sticky.offsetHeight);const p=Math.max(0,Math.min(1,-r.top/range));target=p*Math.max(0,video.duration-.06);fill.style.transform=`scaleX(${p})`;let i=0;for(let j=1;j<starts.length;j++)if(target>=starts[j])i=j;if(i!==index)show(i);seek();}
 function schedule(){if(!raf)raf=requestAnimationFrame(update);}
 function configure(){ready=Number.isFinite(video.duration)&&video.duration>starts[4]&&!motion.matches&&!failed;section.classList.toggle('scrub-ready',ready);video.controls=!ready;video.pause();if(ready)schedule();}
 function selectFilm(){
  const next=portrait.matches?films.mobile:films.desktop;
  if(next===film)return;
  // Lock to the active device layout; no invisible second video downloads.
  ready=false;failed=false;film=next;starts=film.starts;target=0;
  section.classList.toggle('portrait-film',portrait.matches);
  video.pause();video.poster=film.poster;video.preload=near?'auto':'metadata';video.src=film.src;video.load();
 }
 video.muted=true;video.controls=true;video.addEventListener('loadedmetadata',configure);video.addEventListener('seeked',seek);video.addEventListener('error',()=>{failed=true;configure();});motion.addEventListener('change',configure);portrait.addEventListener('change',selectFilm);
 if('IntersectionObserver'in window){new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near){video.preload='auto';schedule();}},{rootMargin:'500px 0px'}).observe(section);}else near=true;
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{if(!ready)return;const range=section.offsetHeight-sticky.offsetHeight;const y=scrollY+section.getBoundingClientRect().top+range*Math.min(1,(starts[i]+.15)/Math.max(.1,video.duration-.06));window.scrollTo({top:y,behavior:'smooth'});}));
 new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});localize();selectFilm();if(video.readyState>=1)configure();
})();
