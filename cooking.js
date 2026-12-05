'use strict';
(() => {
 const section=document.querySelector('#making'),video=document.querySelector('#cooking-video');
 if(!section||!video)return;
 const sticky=section.querySelector('.cooking-sticky'),caption=section.querySelector('.cooking-caption'),count=document.querySelector('#cooking-count'),name=document.querySelector('#cooking-scene'),desc=document.querySelector('#cooking-description'),fill=document.querySelector('#cooking-fill'),hint=document.querySelector('#cooking-hint'),buttons=[...section.querySelectorAll('[data-chapter]')];
 const canvas=document.createElement('canvas');canvas.id='cooking-canvas';canvas.setAttribute('aria-hidden','true');video.before(canvas);
 const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});
 const portrait=matchMedia('(max-width: 760px) and (orientation: portrait)'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 const films={desktop:{key:'desktop',duration:46,src:'assets/video/pakodi-making.mp4',poster:'assets/video/pakodi-poster.jpg',starts:[0,10,20,30,38],full:{fps:18,w:1280,h:720,cols:2,rows:2,count:828}},mobile:{key:'mobile',duration:41.833333,src:'assets/video/pakodi-making-mobile.mp4',poster:'assets/video/pakodi-poster-mobile.jpg',starts:[0,10,17.916667,25.833333,33.833333],full:{fps:18,w:720,h:1280,cols:2,rows:2,count:753}}};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));const lang=()=>document.documentElement.lang==='te'?'te':'en';
 let film=null,index=0,near=false,raf=0,last=0,target=0,pos=0,shown=-1,lastDraw='',generation=0,active=false,failed=false,dir=1;
 let cache=new Map(),loading=0;
 const status=document.createElement("span");status.className="cooking-buffering";status.setAttribute("role","status");status.hidden=true;sticky.append(status);let pendingSince=0;
 const labels={en:[['Ingredients','Fresh beginnings.','Chicken, chillies and bold Andhra spices.'],['Masala','The Andhra spice magic.','Rich masala coats every piece.'],['Frying','Into the heat.','Golden oil, sizzling bubbles and crispy edges.'],['Lift','Crisp to perfection.','Lifted from the kadai, with golden oil droplets.'],['Plating','Ready for your evening.','Hot pakodi, curry leaves and rising steam.']],te:[['పదార్థాలు','తాజా పదార్థాలతో ప్రారంభం.','చికెన్, మిరపకాయలు, ఆంధ్ర మసాలాలు.'],['మసాలా','ఆంధ్ర మసాలా రుచి.','ప్రతి చికెన్ ముక్కకు మసాలా.'],['వేయించడం','వేడి నూనెలో పకోడి.','కరకరలాడే పకోడి తయారీ.'],['తీయడం','కరకరలాడే పకోడి.','కడాయి నుండి వేడివేడిగా తీసిన పకోడి.'],['ప్లేటింగ్','సాయంత్రం వేడివేడిగా.','కరివేపాకు, మిరపకాయలతో పకోడి.']]};
 function show(i,animate=true){index=i; const a=labels[lang()][i]; count.textContent=`0${i+1} / 05`;name.textContent=a[1];desc.textContent=a[2];buttons.forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});if(animate){caption.classList.remove('scene-enter');void caption.offsetWidth;caption.classList.add('scene-enter');}}
 function localize(){const te=lang()==='te';document.querySelector('#cooking-eyebrow').textContent=te?'జిలానీ పకోడి తయారీ':'THE MAKING OF JILANI PAKODI';document.querySelector('#cooking-title').innerHTML=te?'మసాలా నుంచి <span>కరకరలాడే పకోడి.</span>':'From spice to <span>crunch.</span>';document.querySelector('#cooking-skip').textContent=te?'మెనూ చూడండి ↘':'Skip to menu ↘';hint.textContent=te?'↓ కిందికి స్క్రోల్ చేయండి · ↑ వెనక్కి చూడండి':'↓ Scroll to cook · ↑ Scroll to rewind';document.querySelector('#cooking-disclaimer').textContent=te?'AI రూపొందించిన ఆహార దృశ్యాలు':'AI-generated food visuals';buttons.forEach((b,i)=>b.textContent=labels[lang()][i][0]);show(index,false);}
 function paint(time){fill.style.transform=`scaleX(${clamp(time/film.duration,0,1)})`;let i=0;for(let j=1;j<film.starts.length;j++)if(time>=film.starts[j])i=j;if(i!==index)show(i);}
 function frameAt(t,m){return clamp(Math.round(t*m.fps),0,m.count-1);}
 function sheetAt(t,m){return Math.floor(frameAt(t,m)/(m.cols*m.rows));}
 function limit(m){return Math.ceil(m.count/(m.cols*m.rows));}
 function get(n){const m=film.full;if(n<0||n>=limit(m)||cache.has(n)||loading>=3)return;
  const gen=generation,img=new Image();img.decoding='async';const record={img,ready:false,bad:false};cache.set(n,record);loading++;
  let settled=false;const done=ok=>{if(settled)return;settled=true;if(gen!==generation)return;loading--;record.ready=ok;record.bad=!ok;if(!ok&&n===0&&!canvas.classList.contains('has-frame')){fallback();return;}pump();schedule();};
  img.onload=()=>{if(img.decode)img.decode().then(()=>done(true),()=>done(true));else done(true);};img.onerror=()=>done(false);
  img.src=`assets/frames/${film.key}/full/${String(n).padStart(3,'0')}.jpg`;
 }
 function pump(){if(!active||!near||document.hidden)return;
  const f=film.full,ft=sheetAt(target,f),fp=sheetAt(pos,f),max=limit(f);
  // Download the displayed/target atlas first, then a bounded directional look-ahead.
  // Each atlas contains four native-resolution frames; no low-resolution fallback.
  const wanted=[fp,ft,ft+dir,fp+dir,ft+2*dir,ft-dir,fp-dir,ft+3*dir,ft+4*dir];
  const keep=[...new Set(wanted.filter(n=>n>=0&&n<max))].slice(0,film.key==='mobile'?7:9);
  for(const [n,r] of cache)if(!keep.includes(n)&&(r.ready||r.bad))cache.delete(n);
  for(const n of keep)get(n);
 }
 function draw(t){const m=film.full,f=frameAt(t,m),n=Math.floor(f/(m.cols*m.rows)),r=cache.get(n);
  if(!r?.ready)return false;const key=`${film.key}:${f}`;if(key===lastDraw)return true;
  const cell=f-n*m.cols*m.rows,sx=(cell%m.cols)*m.w,sy=Math.floor(cell/m.cols)*m.h;
  ctx.drawImage(r.img,sx,sy,m.w,m.h,0,0,canvas.width,canvas.height);lastDraw=key;shown=f/m.fps;canvas.classList.add('has-frame');paint(shown);return true;
 }
 function tick(now){raf=0;if(!active||!near||document.hidden)return;const dt=Math.min(64,Math.max(8,now-(last||now-16)));last=now;const delta=target-pos;
  pos=Math.abs(delta)<.018?target:pos+delta*(1-Math.exp(-dt/66));const ready=draw(pos);pump();
  if(ready){pendingSince=0;status.hidden=true;}else{if(!pendingSince)pendingSince=now;if(now-pendingSince>350){status.textContent=lang()==='te'?'HD దృశ్యాలు లోడ్ అవుతున్నాయి…':'Loading HD frames…';status.hidden=false;}}
  // Keep the last sharp frame visible until the requested native-resolution frame is available.
  if(Math.abs(target-pos)>.018||(!ready&&loading>0))schedule();
 }
 function schedule(){if(!raf&&active&&near&&!document.hidden)raf=requestAnimationFrame(tick);}
 function measure(){if(!active)return;const r=section.getBoundingClientRect(),range=Math.max(1,section.offsetHeight-sticky.offsetHeight);const next=clamp(-r.top/range,0,1)*(film.duration-1/film.full.fps);if(Math.abs(next-target)>.001)dir=next>target?1:-1;target=next;schedule();}
 function fallback(){active=false;failed=true;generation++;if(raf)cancelAnimationFrame(raf);raf=0;section.classList.remove('scrub-ready','frame-mode');status.hidden=true;canvas.hidden=true;video.hidden=false;video.poster=film.poster;video.preload='none';video.src=film.src;video.controls=true;}
 function selectFilm(){const next=portrait.matches?films.mobile:films.desktop;if(next===film&&active&&!motion.matches)return;film=next;generation++;cache=new Map();loading=0;pendingSince=0;status.hidden=true;if(raf)cancelAnimationFrame(raf);raf=0;target=pos=0;shown=-1;lastDraw='';last=0;failed=false;section.classList.toggle('portrait-film',portrait.matches);canvas.classList.remove('has-frame');canvas.width=film.full.w;canvas.height=film.full.h;canvas.style.backgroundImage=`url('${film.poster}')`;video.pause();video.removeAttribute('src');video.load();
  if(!ctx||motion.matches){fallback();return;}active=true;canvas.hidden=false;video.hidden=true;section.classList.add('scrub-ready','frame-mode');show(0,false);paint(0);measure();pump();schedule();
 }
 if('IntersectionObserver'in window){new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near){measure();pump();schedule();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{rootMargin:'550px 0px'}).observe(section);}else near=true;
 window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden){measure();pump();}});portrait.addEventListener('change',selectFilm);motion.addEventListener('change',selectFilm);
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{if(!active)return;const range=section.offsetHeight-sticky.offsetHeight;const y=scrollY+section.getBoundingClientRect().top+range*Math.min(1,(film.starts[i]+.15)/(film.duration-1/film.full.fps));window.scrollTo({top:y,behavior:'smooth'});}));
 new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});localize();selectFilm();
})();
