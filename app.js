const PHONE="919321543390", WA="https://wa.me/"+PHONE;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

// loader
window.addEventListener('load',()=>setTimeout(()=>$('#loader')?.classList.add('done'),700));
setTimeout(()=>$('#loader')?.classList.add('done'),2500);

// header, progress, menu
const hdr=$('header'), prog=$('#progress');
addEventListener('scroll',()=>{
  hdr.classList.toggle('scrolled',scrollY>10);
  const h=document.documentElement;prog.style.width=(scrollY/(h.scrollHeight-h.clientHeight)*100)+'%';
},{passive:true});
$('.menu-btn').onclick=()=>$('nav').classList.toggle('show');
$$('nav a').forEach(a=>a.addEventListener('click',()=>$('nav').classList.remove('show')));

// scroll reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

// counters
const co=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;co.unobserve(e.target);
  const el=e.target,end=parseFloat(el.dataset.n),dec=+(el.dataset.d||0),suf=el.dataset.s||'',t0=performance.now();
  (function tick(t){const p=Math.min((t-t0)/1400,1),v=end*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec)+suf;if(p<1)requestAnimationFrame(tick)})(t0);
}),{threshold:.5});
$$('[data-n]').forEach(el=>co.observe(el));

// open / closed (IST, Mon-Sat 10-21)
(function(){
  const ist=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));
  const d=ist.getDay(),h=ist.getHours(),open=d!==0&&h>=10&&h<21;
  $$('.status').forEach(el=>{el.textContent=open?'Open now':'Closed now';el.classList.toggle('closed',!open)});
  $$('.hours tr').forEach(tr=>{if(+tr.dataset.day===d)tr.classList.add('today')});
})();

// appointment form -> WhatsApp (button handler, works even where form submission is blocked)
(function(){const f=$('#apt');if(!f)return;const btn=f.querySelector('button[type=submit],button.btn-primary');if(!btn)return;btn.type='button';
const go=()=>{if(!f.reportValidity())return;const d=new FormData(f);
const t=`Hello Shri Krishna Hospital, I'd like to book an appointment.\nName: ${d.get('n')}\nPhone: ${d.get('p')}\nService: ${d.get('s')}\nPreferred day: ${d.get('d')||'-'}\nDetails: ${d.get('m')||'-'}`;
window.open(WA+"?text="+encodeURIComponent(t),'_blank')};
btn.addEventListener('click',go);f.addEventListener('submit',e=>e.preventDefault())})();

// ---------- chatbot ----------
const body=$('#cbody'),quick=$('#quick'),cin=$('#cin');
const MAPS="https://www.google.com/maps/dir/?api=1&destination=Shri+Krishna+Hospital%2C+Jamkhandi%2C+Opp+SBI+main+branch%2C+Court+road%2C+Jamkhandi%2C+Karnataka%2C+587301&destination_place_id=ChIJSy91lxo9xzsRzbjjBCdaZpY";
const KB=[
 {k:['hi','hello','hey','namaste','namaskara','hii'],a:"Hello! 👋 Welcome to Shri Krishna Hospital, Jamkhandi. How can I help you today?"},
 {k:['fracture','broken','bone','cast','accident'],a:"We provide advanced fracture treatment for accidents, sports injuries and falls. Book a visit with our orthopaedic surgeon or call 93215 43390."},
 {k:['keyhole','key hole','arthroscopy','minimally','small cut'],a:"Keyhole surgery (arthroscopy) is a minimally invasive method using small incisions for joint problems. The surgeon will confirm if it suits your case."},
 {k:['joint','knee','replacement','hip','arthritis'],a:"We offer joint replacement surgery, including knee replacement. Patients praise Dr. Abhishek for explaining the procedure clearly."},
 {k:['spine','back pain','disc','neck'],a:"We provide spine surgery care in and around Jamkhandi. Please book a consultation so the surgeon can examine you first."},
 {k:['gynec','gynaec','women','pregnan','lady','delivery'],a:"Yes, we offer gynaecology services and have been caring for women in our community for 25 years."},
 {k:['service','treat','offer','speciality','specialty','department'],a:"Our services:\n• Fracture treatment\n• Keyhole surgery (Arthroscopy)\n• Joint replacement\n• Spine surgery\n• Gynaecology\n\nSee details on the <a href='services.html'>Services page</a>."},
 {k:['time','timing','hour','open','close','sunday','when'],a:"We're open Monday to Saturday, 10 AM to 9 PM. For Sunday availability, please call 93215 43390."},
 {k:['where','location','address','map','direction','reach'],a:"📍 Opposite SBI Main Branch, Court Road, Jamkhandi, Karnataka 587301.\n<a target='_blank' rel='noopener' href='"+MAPS+"'>Get directions</a>"},
 {k:['insurance','yeshasvini','scheme','cashless','yojana','yeshaswini'],a:"We support Yeshasvini Yojana and other insurance schemes. Please call us with your scheme details to confirm eligibility."},
 {k:['phone','call','number','contact'],a:"📞 Call us on <a href='tel:+919321543390'>93215 43390</a> (Mon–Sat, 10 AM–9 PM)."},
 {k:['fee','cost','price','charge','how much'],a:"Costs depend on the condition and treatment. Please call 93215 43390 or message us on WhatsApp for details."},
 {k:['review','rating','good','best'],a:"Patients rate us 4.9/5 on Google (15+ reviews) and often mention our friendly doctors and staff."},
 {k:['book','appointment','consult','visit','doctor','abhishek'],a:"You can book on our <a href='contact.html#book'>appointment form</a>, or message us on <a target='_blank' rel='noopener' href='"+WA+"?text=Hello%2C%20I%27d%20like%20to%20book%20an%20appointment'>WhatsApp</a>."},
 {k:['emergency','urgent'],a:"For emergencies please call 93215 43390 immediately, or go to the nearest emergency facility."},
 {k:['thank','thanks'],a:"You're welcome! Wishing you good health 🌿"}
];
const add=(t,who,html)=>{const d=document.createElement('div');d.className='msg '+who;html?d.innerHTML=t:d.textContent=t;if(who==='bot'){const r=document.createElement('div');r.className='brow';r.innerHTML='<img class="bav" src="assets/logo.png" alt="">';r.appendChild(d);body.appendChild(r)}else body.appendChild(d);body.scrollTop=body.scrollHeight};
function reply(q){
  const s=q.toLowerCase();let best=null,sc=0;
  KB.forEach(e=>{const n=e.k.filter(w=>s.includes(w)).length;if(n>sc){sc=n;best=e}});
  const t=document.createElement('div');t.className='msg bot typing';t.innerHTML='<i></i><i></i><i></i>';body.appendChild(t);body.scrollTop=body.scrollHeight;
  setTimeout(()=>{t.remove();add(best?best.a:"I'm not sure about that. Please call <a href='tel:+919321543390'>93215 43390</a> or <a target='_blank' rel='noopener' href='"+WA+"'>WhatsApp us</a> and our team will help.",'bot',true)},650);
}
const send=q=>{if(!q.trim())return;add(q,'me');reply(q)};
window.ask=q=>{openChat();send(q)};
window.openChat=()=>{$('#chat-teaser')?.classList.remove('show');$('#chat').classList.add('open');document.body.classList.add('chat-open');if(!body.children.length)add("Hi! I'm the Krishna Assistant 🩺\nAsk me about our services, timings, location, insurance or booking.",'bot');cin.focus()};
window.closeChat=()=>{$('#chat').classList.remove('open');document.body.classList.remove('chat-open')};
['Services','Timings','Location','Insurance','Book appointment'].forEach(q=>{const b=document.createElement('button');b.textContent=q;b.onclick=()=>send(q==='Services'?'What services do you offer':q);quick.appendChild(b)});
// chat input: no reliance on <form> submission (blocked in sandboxed previews)
const doSend=()=>{const v=cin.value;cin.value='';send(v)};
$('#cform').addEventListener('submit',e=>e.preventDefault());
const sb=$('#cform button');sb.type='button';sb.addEventListener('click',doSend);
cin.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();doSend()}});
$('#chat-fab').onclick=()=>$('#chat').classList.contains('open')?closeChat():openChat();
$('#chat-close').onclick=closeChat;
const teaser=$('#chat-teaser');
setTimeout(()=>{if(!$('#chat').classList.contains('open'))teaser.classList.add('show')},3500);
setTimeout(()=>teaser.classList.remove('show'),14000);
teaser.onclick=()=>{teaser.classList.remove('show');openChat()};

// ================= v2 animations =================
// hero headline: word-by-word entrance
(function(){const h=$('.hero h1');if(!h)return;let n=0;[...h.childNodes].forEach(nd=>{if(nd.nodeType===3){const f=document.createDocumentFragment();nd.textContent.split(/(\s+)/).forEach(t=>{if(!t.trim()){f.appendChild(document.createTextNode(t));return}const s=document.createElement('span');s.className='w';s.textContent=t;s.style.animationDelay=(.15+n++*.09)+'s';f.appendChild(s)});nd.replaceWith(f)}})})();

// typing rotator
(function(){const el=$('#typed');if(!el)return;const W=['fractures & sports injuries','knee & joint problems','keyhole (arthroscopy) surgery','spine conditions',"women's health"];let i=0,j=0,del=false;
function tick(){const w=W[i];el.textContent=w.slice(0,j);if(!del&&j===w.length){del=true;return setTimeout(tick,1500)}if(del&&j===0){del=false;i=(i+1)%W.length}j+=del?-1:1;setTimeout(tick,del?30:65)}tick()})();

// floating particles in heroes
$$('.hero,.page-hero').forEach(s=>{const p=document.createElement('div');p.className='particles';p.setAttribute('aria-hidden','true');for(let i=0;i<16;i++){const e=document.createElement('i');e.textContent=i%3?'✚':'●';e.style.left=Math.random()*100+'%';e.style.fontSize=(10+Math.random()*18)+'px';e.style.animationDuration=(11+Math.random()*12)+'s';e.style.animationDelay=(-Math.random()*22)+'s';p.appendChild(e)}s.prepend(p)});

// 3D tilt + spotlight on cards
if(matchMedia('(hover:hover)').matches){
  $$('.card,.doc,.review,.step').forEach(el=>{el.classList.add('tilt');
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');el.style.transform=`perspective(900px) rotateX(${(.5-y)*6}deg) rotateY(${(x-.5)*8}deg) translateY(-8px)`});
    el.addEventListener('pointerleave',()=>el.style.transform='')});
  // hero parallax
  addEventListener('mousemove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
    $$('.visual .chip').forEach((c,i)=>c.style.translate=`${x*(14+i*6)}px ${y*(14+i*6)}px`);
    const pl=$('.photo-logo');if(pl)pl.style.translate=`${-x*18}px ${-y*18}px`;
    $$('.blob').forEach((b,i)=>b.style.translate=`${x*(24+i*10)}px ${y*(24+i*10)}px`)},{passive:true});
}

// button ripple
$$('.btn').forEach(b=>b.addEventListener('click',e=>{const r=b.getBoundingClientRect(),s=document.createElement('span'),d=Math.max(r.width,r.height);s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650)}));

// steps connector line
const so=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.3});
$$('.steps').forEach(s=>so.observe(s));

// gallery lightbox
(function(){const gs=$$('.gallery .g');if(!gs.length)return;const lb=document.createElement('div');lb.id='lightbox';lb.innerHTML='<img alt=""><button aria-label="Close">×</button><p></p>';document.body.appendChild(lb);
gs.forEach(g=>{g.style.cursor='zoom-in';g.addEventListener('click',()=>{lb.querySelector('img').src=g.querySelector('img').src;lb.querySelector('p').textContent=g.querySelector('figcaption')?.textContent||'';lb.classList.add('show')})});
lb.onclick=()=>lb.classList.remove('show');addEventListener('keydown',e=>e.key==='Escape'&&lb.classList.remove('show'))})();

// back to top
const topb=$('#top');addEventListener('scroll',()=>topb.classList.toggle('show',scrollY>700),{passive:true});topb.onclick=()=>scrollTo({top:0,behavior:'smooth'});

// map: click to load (auto-loads on a real http(s) site)
(function(){const m=$('#map');if(!m)return;const load=()=>{if(m.querySelector('iframe'))return;const f=document.createElement('iframe');f.title='Shri Krishna Hospital location';f.src=m.dataset.src;f.loading='lazy';f.style.cssText='width:100%;height:100%;border:0';m.innerHTML='';m.appendChild(f)};
const lb=$("#loadmap");if(lb)lb.onclick=load;
if(/^https?:$/.test(location.protocol)){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){load();o.disconnect()}}),{rootMargin:'300px'});o.observe(m)}})();

// inside a preview panel (about:srcdoc) Google blocks embedding: offer only the Google Maps link
(function(){if(location.protocol!=='about:')return;const b=$('#loadmap');if(b){b.remove();const p=$('.map-facade p');if(p)p.insertAdjacentHTML('afterend','<small style="color:var(--muted)">The live map shows on the published website.</small>')}})();
