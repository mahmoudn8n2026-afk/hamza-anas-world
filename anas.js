// Anas explores by touching. Successful independent matching is the only graded event.
const places=[
 ['حديقة الزهور','اسقِ الزهور', '💧','🌷 🌻 🌹','زهرة وردية|زهرة صفراء|زهرة حمراء','pink flower|yellow flower|red flower','اسقِ نبتة البيت مع بابا'],
 ['بستان التفاح','اقطف ثمار البستان','🧺','🍎 🍏 🍐','تفاحة حمراء|تفاحة خضراء|كمثرى','red apple|green apple|pear','ضَع تفاحة في السلة مع بابا'],
 ['شاطئ الأصداف','المس الأصداف واكتشف البحر','🐚','🦀 🐟 🐢','سلطعون|سمكة|سلحفاة','crab|fish|turtle','قلّد سمكة تسبح بيديك'],
 ['مطبخ أنس','اجمع مكوّنات الفطيرة','🥣','🥚 🥛 🌾','بيضة|حليب|قمح','egg|milk|wheat','أعطِ بابا ملعقة'],
 ['محطة القطار','حرّك القطار بلمساتك','🚂','🚂 🚦 🧳','قطار|إشارة|حقيبة','train|traffic light|suitcase','كوّنا قطارًا من المخدات'],
 ['غابة الطيور','المس العش لترى الطائر','🪺','🐦 🦜 🕊️','عصفور|ببغاء|حمامة','bird|parrot|dove','اسمعا أصوات الطيور معًا'],
 ['موكب الطبول','اعزف لحنك الخاص','🎶','🥁 🪘 🔔','طبل|دف|جرس','drum|drum|bell','صفّقا إيقاعًا بطيئًا'],
 ['مرسم الألوان','اختَر لونًا وارسم بإصبعك','🖌️','🟠 🔵 🟢','برتقالي|أزرق|أخضر','orange|blue|green','ابحثا عن شيء أزرق'],
 ['بيت النحل','ساعد النحلة في زيارة الزهور','🐝','🌼 🌷 🌻','زهرة صغيرة|زهرة وردية|دوّار الشمس','little flower|pink flower|sunflower','قلّدا طنين النحلة بهدوء'],
 ['يوم المطر','المس السحب حتى تُمطر','☁️','🌧️ ☀️ 🌈','مطر|شمس|قوس المطر','rain|sun|rainbow','انظرا من الشباك وصِفا الجو'],
 ['قارب الورق','ادفع القارب إلى الجزيرة','⛵','⛵ ⚓ 🏝️','قارب|مرساة|جزيرة','boat|anchor|island','اطويا مركبًا ورقيًا'],
 ['مرصد النجوم','المس النجوم لتضيء','🔭','⭐ 🌙 🪐','نجمة|قمر|كوكب','star|moon|planet','تأمّلا القمر معًا']
];
const palette=['#b9e2c5','#f6dfa3','#c4e7ed','#f1c7a3','#c2daec','#c5dfb3','#f1d398','#eed5d3','#f3e0a4','#c3dbe3','#bae0df','#aebcd9'];
const numbers=['','واحد','اثنان','ثلاثة','أربعة','خمسة'];
let player;
function chime(i){try{const A=window.AudioContext||window.webkitAudioContext;player||=new A();if(player.state==='suspended')player.resume().catch(()=>{});const o=player.createOscillator(),g=player.createGain(),t=player.currentTime;o.frequency.value=[330,440,550][i%3];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.04,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(player.destination);o.start();o.stop(t+.31)}catch{}}
const css=`.an-wrap{position:relative;isolation:isolate;overflow:hidden;text-align:center;border-radius:2rem;padding:1rem;background:var(--an-sky);color:#163e39;max-width:960px;margin:auto;direction:rtl}.an-wrap::before{position:absolute;content:"";z-index:-1;border-radius:50%;background:#526e5866;inset:53% -35% -50%}.an-head{display:inline-block;border-radius:1.4rem;background:#fffaeb;padding:.5rem 1.4rem}.an-head h2,.an-head p{margin:.22em 0;color:#23433c}.an-hero-strip{display:flex;justify-content:center;align-items:center;gap:12px;min-height:112px}.an-hero-strip img{width:clamp(72px,15vw,138px);height:clamp(84px,18vw,150px);object-fit:contain;filter:drop-shadow(0 4px 4px #15483b22)}.an-prop{font-size:clamp(46px,9vw,88px);min-height:1.25em}.an-row{display:flex;justify-content:center;flex-wrap:wrap;gap:clamp(6px,2vw,18px);margin:12px auto}.an-wrap button{cursor:pointer;font-family:inherit;touch-action:manipulation;border:0}.an-item{background:#fff6cd;color:#264637;min-width:min(120px,38vw);min-height:120px;border-radius:35%;font-size:clamp(44px,8vw,76px)}.an-item[aria-pressed=true]{outline:3px solid #40745e}.an-foot{border-radius:18px;padding:12px 16px;min-height:48px;background:#fff9e7;color:#24483e;font-weight:bold}.an-msg{display:inline-block;padding:.4rem 1rem;background:#fff9e8;border-radius:12px;color:#183b36}.an-board{display:block;touch-action:none;width:min(100%,580px);height:180px;background:#fff8e4;border-radius:20px;margin:0 auto}.an-wrap button:focus-visible{outline:4px solid #184283}.an-breath{animation:an-breathe 6s ease-in-out infinite}@keyframes an-breathe{0%,100%{transform:scale(.8)}50%{transform:scale(1.16)}}@media(prefers-reduced-motion:reduce){.an-breath{animation:none}}.still .an-breath{animation:none}`;
export function playAnas(c,world){
 const special=world==='together'||world==='calm',id=Number.isInteger(+world)&&places[+world]?+world:0;
 const [title,prompt,propIcon,icons,ar,en,idea]=places[id], items=icons.split(' '),arabic=ar.split('|'),english=en.split('|');
 const key='anas-discovery-v1:'+id;let visits=0;try{visits=Number(localStorage.getItem(key))||0}catch{}
 const mode=visits%4,level=Number(c.level)||1;
 const root=c.root;root.replaceChildren();
 function el(tag,parent,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e}
 const wrap=el('section',root,'an-wrap');wrap.style.setProperty('--an-sky',palette[id]);el('style',wrap,'',css);
 const hd=el('header',wrap,'an-head');el('h2',hd,'',world==='calm'?'ركن الهدوء':world==='together'?'حديقتنا معًا':title);
 const hint=el('p',hd), strip=el('div',wrap,'an-hero-strip');
 const hero=(child,place)=>{const img=el('img',strip);img.src='./heroes/'+child+'-'+place+'.webp';img.alt=child==='hamza'?'حمزة':'أنس';return img};
 hero(special&&world==='calm'&&c.child==='hamza'?'hamza':'anas',special?0:id);
 if(world==='together')hero('hamza',10);
 const prop=el('div',strip,'an-prop',propIcon);prop.setAttribute('aria-hidden','true');
 const row=el('div',wrap,'an-row'),msg=el('p',wrap,'an-msg','♡'),foot=el('div',wrap,'an-row');msg.setAttribute('aria-live','polite');
 function button(parent,cls,txt,name,fn){let b=el('button',parent,cls,txt);b.type='button';b.setAttribute('aria-label',name);b.onclick=fn;return b}
 const add=(txt,name,fn)=>button(row,'an-item',txt,name,fn);
 const say=(t,l='ar')=>c.speak?.(t,l);
 const invite=t=>{hint.textContent=t;say(t)};
 button(foot,'an-foot','🔊','اسمع التعليمات',()=>say(hint.textContent));
 let finished=false;
 function finish(message,voice=true){if(finished)return;finished=true;msg.textContent=message;if(voice)say(message);
   if(!special)el('p',wrap,'an-msg','🏡 '+idea);
   button(foot,'an-foot','🌼 خلصت','إنهاء النشاط',()=>{if(!special)try{localStorage.setItem(key,String(visits+1))}catch{}c.win(message)});
 }
 if(world==='calm'){prop.textContent='🌼';prop.classList.add('an-breath');invite('شمّ الزهرة بهدوء، ثم انفخ بلطف');add('🌷','أشم الزهرة',()=>{prop.textContent='🌷';say('نشُمّ الزهرة بهدوء')});add('🫧','أنفخ بلطف',()=>{prop.textContent='🫧';finish('خذ وقتك في الراحة')});return}
 if(world==='together'){let i=0;const steps=[['🌰','أنس، ازرع البذرة','🌱'],['💧','حمزة، اسقِ البذرة','🌿'],['☀️','أنس، أعطها ضوء الشمس','🌷'],['🦋','حمزة، رحّب بالفراشة','🌷 🦋']];function turn(){row.replaceChildren();const [ico,line,p]=steps[i];invite(line);add(ico,line,()=>{prop.textContent=p;if(++i===steps.length){row.replaceChildren();finish('زرعتما زهرة معًا!')}else turn()})}turn();return}
 if(mode===1||mode===3){let round=0,assisted=false;let current=0;
   if(mode===3){button(foot,'an-foot','👀','أرني الصورة',()=>{assisted=true;prop.textContent=items[current]})}
   const n=level>=3?3:2,offset=Math.floor(visits/4)%3;
   function roundStart(){row.replaceChildren();const target=(round+offset)%3;current=target;prop.textContent=mode===1?items[target]:'👂';invite(mode===1?'المس الصورة التي تشبه هذه':'أين '+arabic[target]+'؟');
     for(let j=0;j<n;j++){let i=(target+(round%2?n-j-1:j))%3;
       add(items[i],arabic[i],()=>{if(i!==target){assisted=true;prop.textContent=items[target];say('هيا نبحث عن '+arabic[target]+' معًا');return}
         if(!assisted)c.attempt?.(true);assisted=false;if(++round>=n){row.replaceChildren();finish('اكتشفت الصور مع أنس!')}else roundStart()})}}
   roundStart();return}
 if(mode===2){let count=0;const max=level>=4?5:3,symbol=items[Math.floor(visits/4)%3];invite('أضِف واحدًا كل مرة. لنعدّ معًا');prop.textContent='🧺';const b=add(symbol,'أضف واحدًا',()=>{if(count>=max)return;count++;prop.textContent=symbol.repeat(count);msg.textContent=numbers[count];say(numbers[count]);if(count===max){b.disabled=true;finish('عددنا معًا!',false)}});return}
 invite(prompt);
 if(id===4||id===10){let i=0;const goal=id===4?'🚉':'🏝️';prop.textContent=goal;const b=add(propIcon,prompt,()=>{i=Math.min(3,i+1);b.style.transform='translateX('+(-8*i)+'px)';prop.textContent=goal+'  '+'· '.repeat(3-i)+propIcon;if(i===3)finish('وصلنا!');else say(numbers[i])});return}
 if(id===7){let color='#d57d39',last=null;const canvas=el('canvas',wrap,'an-board');row.after(canvas);canvas.width=800;canvas.height=280;canvas.setAttribute('aria-label','لوحة الرسم');const pen=canvas.getContext('2d');
   items.forEach((v,i)=>add(v,arabic[i],()=>{color=['#d57d39','#4389c3','#5a9b70'][i];say(arabic[i])}));
   function coord(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*280/r.height]}
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=coord(e);pen.fillStyle=color;pen.beginPath();pen.arc(...last,12,0,Math.PI*2);pen.fill()};
   canvas.onpointermove=e=>{if(!last)return;const p=coord(e);pen.beginPath();pen.moveTo(...last);pen.lineTo(...p);pen.lineWidth=24;pen.lineCap='round';pen.strokeStyle=color;pen.stroke();last=p};
   canvas.onpointerup=()=>{last=null;finish('رسمت لوحة جميلة!')};canvas.onpointercancel=()=>{last=null};return}
 let useEnglish=false;const toggle=button(foot,'an-foot','🌍 English','تبديل اللغة',()=>{useEnglish=!useEnglish;toggle.textContent=useEnglish?'🌍 عربي':'🌍 English';say(useEnglish?'English':'العربية',useEnglish?'en':'ar')});
 const found=new Set();items.forEach((v,i)=>{const covered={0:'🌱',2:'🐚',5:'🪺',9:'☁️',11:'✧'}[id];
   const b=add(covered||v,arabic[i],()=>{found.add(i);b.textContent=v;b.setAttribute('aria-pressed','true');const word=(useEnglish?english:arabic)[i];say(word,useEnglish?'en':'ar');msg.textContent=word;
    if(id===6||id===5||id===11)chime(i);if(id===8)b.textContent='🐝';if(id===1||id===3){prop.textContent=propIcon+' '+Array.from(found,j=>items[j]).join('');b.textContent='✓'}
   if(found.size===3)finish(id===3?'الفطيرة جاهزة!':'اكتشفنا العالم معًا!',false)})});
}
export function anasContentCounts(){return {scenes:places.length,words:new Set(places.flatMap(p=>p[4].split('|'))).size,songs:0}}
