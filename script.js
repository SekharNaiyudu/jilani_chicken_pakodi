'use strict';
const dishes = [
 {name:'Boneless Pakodi',title:'BONELESS',img:'boneless',tag:'CRISPY. SPICY.\nPURE GUNTUR.',desc:'Golden boneless bites with a fiery Andhra kick.',note:'Freshly served in the evening',prices:[['100g','₹50'],['¼ kg','₹120']],theme:['#a43d21','#32160f','#ffbd72']},
 {name:'Prawns Special',title:'PRAWNS',img:'prawns',tag:'A SPECIAL\nKIND OF CRUNCH.',desc:'Spicy golden prawns, available every Tuesday and Friday.',note:'Tuesday & Friday only',prices:[['Plate','₹100'],['¼ kg','₹180']],theme:['#a65918','#41200b','#ffda8a']},
 {name:'Wings',title:'WINGS',img:'wings',tag:'TURN UP\nTHE HEAT.',desc:'Crispy, masala-coated chicken wings with a bold kick.',note:'2-piece and 4-piece portions',prices:[['2 pcs','₹50'],['4 pcs','₹100']],theme:['#55303b','#170e19','#ffae86']},
 {name:'Leg Piece',title:'LEG PIECE',img:'leg',tag:'BIG BITE.\nBOLD SPICE.',desc:'A classic chicken leg piece with a crunchy masala crust.',note:'One satisfying piece',prices:[['1 pc','₹50']],theme:['#ad4027','#3d1111','#ffbf72']},
 {name:'Liver',title:'LIVER',img:'liver',tag:'RICH FLAVOR.\nREAL SPICE.',desc:'Spicy liver pakodi for the true Andhra food lover.',note:'Fresh evening bites',prices:[['100g','₹50'],['¼ kg','₹120']],theme:['#6d3033','#2b111b','#ffb783']},
 {name:'Bones Pakodi',title:'BONES',img:'bones',tag:'MORE CRUNCH.\nMORE FLAVOR.',desc:'Crispy bone-in chicken bites at a pocket-friendly price.',note:'Quarter-kilo portion',prices:[['¼ kg','₹50']],theme:['#695022','#20190e','#ffe0a0']}
];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const hero=$('.hero'),stage=$('#stage'),plates=$('#plates'),title=$('#dish-title');
const mod=n=>(n+dishes.length)%dishes.length;
let active=0, x0=null, y0=null, downId=null, raf=0, moving=false, desired=0, drag=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const plateNodes=dishes.map((d,i)=>{const img=new Image();img.src=`assets/${d.img}.webp`;img.alt=d.name;img.draggable=false;img.className='plate carousel-plate';img.dataset.index=i;return img;});
const slotOf=(i,center)=>{const offset=mod(i-center);return offset>3?offset-6:offset;};
function placePlates(center,initial=false){
 plateNodes.forEach((img,i)=>{const before=Number(img.dataset.slot),after=slotOf(i,center);const wrap=initial||Math.abs(before-after)>1;
  if(wrap)img.classList.add('no-motion');
  img.dataset.slot=String(after);img.setAttribute('aria-hidden',String(after!==0));
  if(wrap){void img.offsetWidth;img.classList.remove('no-motion');}
 });
}
const smokeNodes=Array.from(plates.querySelectorAll(".plate-smoke"));
plates.replaceChildren(...plateNodes,...smokeNodes);placePlates(0,true);

const teluguDishes = [
 {name:'బోన్‌లెస్ పకోడి',title:'బోన్‌లెస్',note:'సాయంత్రం వేడివేడిగా'},
 {name:'రొయ్యల పకోడి',title:'రొయ్యలు',note:'మంగళవారం, శుక్రవారం మాత్రమే'},
 {name:'చికెన్ వింగ్స్',title:'వింగ్స్',note:'2 లేదా 4 ముక్కలు'},
 {name:'లెగ్ పీస్',title:'లెగ్ పీస్',note:'ఒక లెగ్ పీస్'},
 {name:'లివర్ పకోడి',title:'లివర్',note:'సాయంత్రం వేడివేడిగా'},
 {name:'బోన్స్ పకోడి',title:'బోన్స్',note:'పావు కిలో'}
];
let language='en';
try{if(localStorage.getItem('jilani-language')==='te')language='te';}catch{}
const localizedDish=i=>language==='te'?{...dishes[i],...teluguDishes[i]}:dishes[i];
const unitLabel=unit=>language==='te'?({'Plate':'ప్లేట్','¼ kg':'పావు కిలో','2 pcs':'2 ముక్కలు','4 pcs':'4 ముక్కలు','1 pc':'1 ముక్క'}[unit]||unit):unit;
const priceMarkup=prices=>prices.map(([unit,price])=>`<span>${unitLabel(unit)} <b>${price}</b></span>`).join('');
$('#dots').innerHTML=dishes.map((d,i)=>`<button aria-label="Show ${d.name}" aria-current="${i===0}" data-index="${i}"></button>`).join('');
function animate(el){el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter');}
function updateCopy(){
 const d=localizedDish(active);hero.dataset.dish=String(active);hero.style.setProperty('--hue',d.theme[0]);hero.style.setProperty('--hue2',d.theme[1]);hero.style.setProperty('--light',d.theme[2]);
 title.textContent=d.title;
 $('#dish-number').textContent=$('#stage-index').textContent=String(active+1).padStart(2,'0');$('#dish-tagline').replaceChildren(...d.tag.split('\n').flatMap((line,i)=>i?[document.createElement('br'),document.createTextNode(line)]:[document.createTextNode(line)]));$('#dish-description').textContent=d.desc;$('#dish-price').innerHTML=priceMarkup(d.prices);$('#dish-name').textContent=d.name;$('#dish-note').textContent=d.note;
 $$('#dots button').forEach((b,i)=>b.setAttribute('aria-current',String(i===active)));animate(title);animate($('.dish-copy'));animate($('.hero-aside'));
}
// Every dish is a persistent image. A neighbouring plate travels into the foreground
// and the old hero recedes to the opposite side. No swapping image src mid-motion.
function step(direction){
 moving=true;const old=active;active=mod(active+direction);hero.style.setProperty('--direction',direction>0?'38px':'-38px');
 const incoming=plateNodes[active],outgoing=plateNodes[old];
 incoming.classList.add('incoming');outgoing.classList.add('outgoing');
 placePlates(active);updateCopy();
 const finish=()=>{incoming.classList.remove('incoming');outgoing.classList.remove('outgoing');moving=false;advance();};
 if(reduced.matches)finish();else setTimeout(finish,760);
}
function advance(){if(moving||active===desired)return;const distance=mod(desired-active);step(distance<=3?1:-1);}
function requestDish(index){desired=mod(index);advance();}
function requestStep(direction){desired=mod(desired+direction);advance();}
$('#prev').addEventListener('click',()=>requestStep(-1));$('#next').addEventListener('click',()=>requestStep(1));$$('#dots button').forEach(b=>b.addEventListener('click',()=>requestDish(+b.dataset.index)));
stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();requestStep(e.key==='ArrowRight'?1:-1);}});
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;x0=e.clientX;y0=e.clientY;downId=e.pointerId;drag=0;stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');});
function releaseDrag(){stage.classList.remove('dragging');stage.style.setProperty('--drag','0px');x0=y0=downId=null;drag=0;}
stage.addEventListener('pointerup',e=>{if(e.pointerId!==downId)return;const dx=e.clientX-x0,dy=e.clientY-y0;releaseDrag();if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.25)requestStep(dx<0?1:-1);});
stage.addEventListener('pointercancel',releaseDrag);stage.addEventListener('lostpointercapture',releaseDrag);
stage.addEventListener('pointermove',e=>{if(reduced.matches)return;if(downId===e.pointerId){const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>Math.abs(dy)){drag=Math.max(-100,Math.min(100,dx*.40));stage.style.setProperty('--drag',`${drag}px`);}return;}if(e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',`${((e.clientX-r.left)/r.width-.5)*28}px`);stage.style.setProperty('--my',`${((e.clientY-r.top)/r.height-.5)*20}px`);});
stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--mx','0px');stage.style.setProperty('--my','0px');});
// Each below-the-fold element reveals once when it becomes visible. Cards are
// staggered within each row. Reduced-motion and unsupported browsers remain visible.
const revealTargets=$$('.section-heading, .menu-card, .special-copy, .special > img, .story-art, .story-copy > .eyebrow, .story-copy > h2, .story-copy > p:not(.eyebrow), .values span, .visit-copy, .hours, .connect-heading, .connect-order, .connect-follow, footer');
if('IntersectionObserver' in window&&!reduced.matches){
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}});},{threshold:0.08,rootMargin:'0px 0px -5% 0px'});
 revealTargets.forEach((el,i)=>{el.classList.add('reveal');if(el.classList.contains('menu-card'))el.style.setProperty('--reveal-delay',`${(Array.from(el.parentElement.children).indexOf(el)%3)*90}ms`);else if(el.matches('.values span, .connect-order, .connect-follow'))el.style.setProperty('--reveal-delay',`${(Array.from(el.parentElement.children).indexOf(el)%2)*90}ms`);observer.observe(el);});
 reduced.addEventListener('change',e=>{if(e.matches){observer.disconnect();revealTargets.forEach(el=>el.classList.add('revealed'));}});
}
function scrollMotion(){raf=0;if(reduced.matches)return;const y=Math.min(Math.max(window.scrollY,0),hero.offsetHeight);const t=y/Math.max(hero.offsetHeight,1);stage.style.translate=`0 ${t*30}px`;stage.style.scale=String(1+t*.035);}
window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(scrollMotion);},{passive:true});
const navToggle=$('.nav-toggle'),nav=$('#navlinks');function closeNav(){nav.classList.remove('open');navToggle.setAttribute('aria-expanded','false');navToggle.setAttribute('aria-label','Open navigation');}navToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');navToggle.setAttribute('aria-expanded',String(open));navToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});$$('#navlinks a').forEach(a=>a.addEventListener('click',closeNav));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav();});
// Preload the adjacent and remaining optimized dish assets for smooth transitions.
window.addEventListener('load',()=>{dishes.forEach(d=>{const image=new Image();image.src=`assets/${d.img}.webp`;});});

// Selective Telugu mode: key headings, dish names, navigation, prices and location.
const teluguCopy={"#navlinks a[href=\"#making\"]":"పకోడి తయారీ",".connect-heading .eyebrow":"మమ్మల్ని సంప్రదించండి", ".connect-heading h2":"మన కారం<span>.</span>", "#bulk-heading":"బల్క్ ఆర్డర్ల కోసం", ".connect-follow h3":"ఆన్‌లైన్‌లో మమ్మల్ని ఫాలో అవ్వండి", ".connect-review span:not(.connect-arr)":"గూగుల్ రివ్యూలు", "#navlinks a[href=\"#home\"]": "హోమ్", "#navlinks a[href=\"#menu\"]": "మెనూ", "#navlinks a[href=\"#story\"]": "మా కథ", "#navlinks a[href=\"#visit\"]": "మా దగ్గరకు రండి", ".nav-visit": "గుంటూరు <span>↗</span>", ".hero-top>span:last-child": "సాయంత్రం 5 గంటల నుండి", ".dish-copy .primary": "మెనూ చూడండి <span>↗</span>", ".scroll-cue": "మెనూ కోసం కిందికి ↓", ".menu-section .eyebrow": "పూర్తి మెనూ", ".menu-section h2": "అదిరే రుచి.<br>తక్కువ ధర<span>.</span>", ".special-copy .eyebrow": "మంగళవారం, శుక్రవారం మాత్రమే", ".special-copy h2": "రొయ్యల<br>స్పెషల్<span>.</span>", ".special-copy .primary": "మా దగ్గరకు రండి <span>↗</span>", ".special-letters": "రొయ్యలు", ".story-copy .eyebrow": "జిలానీ ప్రత్యేకత", ".story-copy h2": "సాయంత్రం<br>రుచిగా<span>.</span>", ".values span:nth-child(1) b": "తాజా నూనె", ".values span:nth-child(2) b": "వేడివేడి పకోడి", ".values span:nth-child(3) b": "అందుబాటు ధరలు", ".values span:nth-child(4) b": "కరకరలాడే కారం రుచి", ".visit-copy .eyebrow": "గుంటూరులో మా చిరునామా", "#visit-title": "ఆకలితో<br>రండి<span>.</span>", ".visit-copy address": "బస్టాండ్ వెనుక వైపు, నందివెలుగు రోడ్డు,<br>హుస్సేన్ మసీదు ఎదురుగా, గుంటూరు,<br>ఆంధ్రప్రదేశ్, భారతదేశం.", ".hours>small": "వేడివేడి పకోడి సాయంత్రం నుండి", "footer>span:nth-child(2)": "గుంటూరు, ఆంధ్రప్రదేశ్", "footer>a:last-child": "పైకి వెళ్ళండి ↑"};
const englishCopy=Object.fromEntries(Object.keys(teluguCopy).map(selector=>[selector,$(selector).innerHTML]));
const mapLabel=Array.from($('.map-cta').childNodes).find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.includes('GET DIRECTIONS'));
const signatureLabel=Array.from($('.dish-label').childNodes).find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.includes('SIGNATURE PAKODI'));
const specialUnits=$$('.special-price small');
function setLanguage(next){
 language=next==='te'?'te':'en';
 document.documentElement.lang=language;
 document.documentElement.classList.toggle('telugu-mode',language==='te');
 try{localStorage.setItem('jilani-language',language);}catch{}
 $$('.language-switch button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language)));
 for(const selector of Object.keys(teluguCopy))$(selector).innerHTML=language==='te'?teluguCopy[selector]:englishCopy[selector];
 if(mapLabel)mapLabel.textContent=language==='te'?' దారి చూడండి ':' GET DIRECTIONS ';
 if(signatureLabel)signatureLabel.textContent=language==='te'?' ప్రత్యేక పకోడి':' SIGNATURE PAKODI';
 specialUnits[0].textContent=language==='te'?'/ ప్లేట్':'/ plate';
 specialUnits[1].textContent=language==='te'?'/ పావు కిలో':'/ ¼ kg';
 $$('.menu-card').forEach((card,i)=>{const d=localizedDish(i);card.querySelector('h3').textContent=d.name;card.querySelector('p').textContent=d.note;card.querySelector('.menu-price').innerHTML=priceMarkup(d.prices);card.querySelector('img').alt=d.name;});
 $$('#dots button').forEach((button,i)=>button.setAttribute('aria-label',language==='te'?localizedDish(i).name+' చూడండి':'Show '+dishes[i].name));
 plateNodes.forEach((img,i)=>img.alt=localizedDish(i).name);
 updateCopy();
}
$$('.language-switch button').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.language)));
setLanguage(language);
