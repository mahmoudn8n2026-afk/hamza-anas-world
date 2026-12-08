import {pronunciationWidget} from './pronunciation.js';

// Anchor words present the target sound in an actual English word. Never use a
// spoken letter name as a substitute for the isolated phoneme.
const anchors = {
 s:'sun sock sit',a:'ant apple ax',t:'top ten tap',p:'pan pig pot',i:'in ink it',n:'net nut nap',
 m:'mat mop mug',d:'dog dip dad',g:'gap gum got',o:'ox on odd',c:'cat cup cap',k:'kit kid keg',
 e:'egg end elf',u:'up us under',r:'rat red run',h:'hen hat hop',b:'bat bed bun',
 f:'fin fan fog fish',l:'lip log leg',j:'jam jet jog',v:'van vet vat',w:'web wet win',
 y:'yes yak yam',z:'zip zap zoo',qu:'quack quit quiz',sh:'ship shop shell',ch:'chin chip chop',
 th:'thin thick thorn',ck:'back duck sock',ng:'ring sing wing',x:'box six fox'
};
const bands=[
 'sat pat tap sip sit tip tin pit nap pan pin tan ant',
 'mat man map mad dad sad did dip dim nod pod pad mop top pot pop',
 'cat cap cot cop dog dig dot gap gas got kid kit can cod cog',
 'hen hem red bed beg fed get let led leg met men net pen peg pet set ten wet web vet den',
 'bum bun bud bug bus but cup cub cut dug fun gum gun gut hug hum hut jug mug mud nut pup pun rub rug run sub sum sun tub tug',
 'bat bag bad ban bib bid big bin bit bog bop bot cab dab dam fad fan fat fig fin fit fog fox ham hat hid him hip his hit hob hog hop hot jab jam jar jet jib jig job jog jot lab lad lag lap lid lip lit lob log lot mob mom nip nit nun pal pig pup rag ram ran rap rat rib rid rig rim rip rob rod rot rut sap sob sod sop tag tat tot van vat wag wax wed wig win wit yam yap yes yet yum zag zap zen zig zip zit'
];
const rules=['أسماء الحروف','نسمع الأصوات','نركّب الكلمات','ألغاز الكلمات'];
const alphabet='satpinmdgockeurhbfljvwyzqx';
const groups=['satpin','mdgo','ck','eurh','bfl','jvwyzqx'];
const cvc=Array.from(new Set(bands.join(' ').split(' '))).filter(w=>/^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/.test(w)&&!['gun','gut','jar','his','wax','fox','box','yum','bum','jib','bot','hob','nit','tat','wit','zag','zig','zen','zit','bop','pun','sod'].includes(w));
const blends='clam clip crop plan plug grip brag bran spin swim snap snag slim slat stop step stem skip skim skin spot spit slit slip slop flat flap flop drip drag drop grin trap trip trim blot slam must best rest lend melt left hand band jump bump dust bent tent fist list fast last'.split(' ');
for(const word of ['fox','box','six','wax','yum'])if(!cvc.includes(word))cvc.push(word);
for(const word of blends)if(!cvc.includes(word))cvc.push(word);
const phonRows=Object.entries(anchors).flatMap(([piece,line])=>line.split(' ').map(word=>({piece,word,end:['ck','ng','x'].includes(piece)})));
const letterRows=Array.from(alphabet).flatMap(l=>['upper','lower','hear'].map(k=>({l,k})));
const puzzles=cvc.flatMap(word=>Array.from(word,(_,pos)=>({word,pos})));
const sightSets=[['a','I','the','is','to','in','it'],['on','and','my','we','see','can','go'],['you','he','she','me','are','here','this'],['that','was','for','with','of','have','said'],['they','come','like','look','play','little','one'],['two','three','what','where','who','do','does'],['all','am','up','down','out','into','not'],['from','there','some','help','want','make','find'],['has','his','her','your','our','will','be'],['went','good','day','away','big','under','over']];
const sightWords=[...new Set(sightSets.flat())];
const bank=[letterRows,phonRows,cvc,puzzles,sightWords];
rules.push('كلمات أراها كثيرًا');
export const englishCounts=Object.freeze(bank.map(rows=>rows.length));
function stableShuffle(items,seed){const a=[...items];let x=(seed+1)*97;for(let i=a.length-1;i>0;i--){x=(x*16807)%2147483647;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function progress(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function store(key,obj){try{localStorage.setItem(key,JSON.stringify(obj))}catch{}}
const css=`.eng-trail{text-align:center;background:#fff7de;border-radius:25px;padding:clamp(12px,4vw,32px);color:#193a39}.eng-trail h2{margin:0 0 8px}.eng-choices,.eng-nav{display:flex;gap:9px;justify-content:center;align-items:center;flex-wrap:wrap;margin:12px 0}.eng-choice{min-width:82px;min-height:80px;background:#eef6db;color:#18382d;border:2px solid #82a684;border-radius:20px;font:700 clamp(25px,5vw,46px)/1.1 system-ui;cursor:pointer}.eng-choice:disabled{opacity:.55}.eng-chip{min-height:48px;padding:7px 13px;border:1px solid #426a5a;border-radius:15px;background:white;color:#24473c;font:inherit;cursor:pointer}.eng-chip[aria-current=true]{background:#285f53;color:white}.eng-target{display:block;min-height:1.3em;margin:12px auto;color:#203d39;font:700 clamp(40px,9vw,76px)/1.25 system-ui;letter-spacing:.06em}.eng-msg{min-height:1.4em;font-weight:bold}.eng-book-line{display:flex;flex-wrap:wrap;justify-content:center;gap:.25em;max-width:38rem;margin:1rem auto;direction:ltr}.eng-book-word{font:700 clamp(1.35rem,4vw,2rem)/1.5 system-ui;background:#fff;color:#153d38;border:2px solid #84aa97;border-radius:.5rem;padding:.15em .35em;min-height:44px}.eng-book-word.is-highlighted{background:#ffe08c;box-shadow:0 0 0 3px #bd8b34}.eng-choice:focus-visible,.eng-chip:focus-visible,.eng-book-word:focus-visible{outline:4px solid #1144a4}.eng-key{font-size:1.1em;background:#f7d78f;border-radius:8px;padding:4px}@media(prefers-reduced-motion:reduce){.eng-trail *{scroll-behavior:auto}}`;
function itemId(u,item){return [u,typeof item==='string'?item:Object.values(item).join('-')].join(':')}
function stageOf(item,u){if(u===0)return groups.findIndex(g=>g.includes(item.l));
 if(u===1){const i=groups.findIndex(g=>item.piece.length===1&&g.includes(item.piece));return i<0?6:i}
 if(u===4)return 0;
 const word=u===2?item:item.word;return Math.max(...Array.from(word,ch=>groups.findIndex(g=>g.includes(ch))))}
function choose(u,state,level){
 const seq=state.turns?.[u]||0;
 const independent=Object.entries(state.items||{}).filter(([key])=>key.startsWith(u+':')).reduce((sum,[,r])=>sum+(r.alone||0),0);
 const allowed=Math.min(6,Math.max(0,Number(level||1)-1,Math.floor(independent/6)));
 const pool=bank[u].filter(i=>stageOf(i,u)<=allowed);
 const seen=state.items||{};const rank=i=>{const row=seen[itemId(u,i)];if(!row)return 1;if(row.needsReview&&row.last<seq-2)return 0;if(row.alone>0&&seq-row.last>=5&&seq%5===4)return 0;return 3+row.last};
 return stableShuffle(pool,seq+u).sort((a,b)=>rank(a)-rank(b))[0]||bank[u][0]
}
function options(answer,pool,seed){const wrong=stableShuffle([...new Set(pool)].filter(w=>w!==answer),seed).slice(0,2);return stableShuffle([answer,...wrong],seed+7)}
export function englishLessons(ctx){
 const key='english-trail-v1:'+ctx.child,state=progress(key);state.items||={};state.turns||=[0,0,0,0,0];while(state.turns.length<5)state.turns.push(0);let unit=Number.isInteger(state.unit)?Math.max(0,Math.min(4,state.unit)):0;
 const root=ctx.root;root.replaceChildren();function el(tag,parent,cls='',txt=''){let e=document.createElement(tag);e.className=cls;e.textContent=txt;parent.append(e);return e}
 const wrap=el('section',root,'eng-trail');el('style',wrap,'',css);el('h2',wrap,'','جَزِيرَةُ الكَلِمَاتِ');const nav=el('div',wrap,'eng-nav'),panel=el('section',wrap);let played=0;
 state.booksRead||=[];
 const say=t=>ctx.speak?.(t,'en');
 function btn(parent,cls,text,name,fn){let b=el('button',parent,cls,text);b.type='button';b.setAttribute('aria-label',name);b.onclick=fn;return b}
 async function books(){nav.replaceChildren();panel.replaceChildren();el('h3',panel,'','حكايات القراءة القصيرة');let data;try{const response=await fetch('./content/english-reading.json');if(!response.ok)throw Error();data=await response.json()}catch{el('p',panel,'','الحكايات غير متاحة دون تنزيل الملفات أولًا.');btn(panel,'eng-chip','العودة للدروس','العودة للدروس',show);return}
   data.books.forEach(book=>{const b=btn(panel,'eng-chip','📖 '+book.title+' '+(state.booksRead.includes(book.id)?'✓':''),book.title,()=>readBook(book));b.style.display='block';b.style.margin='.5rem auto'});btn(panel,'eng-chip','العودة للدروس','العودة للدروس',show)}
 function readBook(book){let page=0,helped=false;function draw(){panel.replaceChildren();const content=book.pages[page];el('h3',panel,'',book.title+' · '+(page+1)+' / '+book.pages.length);el('div',panel,'eng-target',content.icon||book.icon);
   if(content.kind==='question'){el('p',panel,'',content.text);const row=el('div',panel,'eng-choices');for(const [label,pic] of content.choices){btn(row,'eng-choice',pic,label,()=>{if(pic!==content.answer){helped=true;el('p',panel,'eng-msg','جرّب مرة أخرى، انظر إلى صور القصة.');return}if(!state.booksRead.includes(book.id))state.booksRead.push(book.id);store(key,state);ctx.attempt?.(!helped);panel.replaceChildren();el('h3',panel,'','أحسنت! أتممت الحكاية.');btn(panel,'eng-chip','اختيار حكاية أخرى','اختيار حكاية أخرى',books);btn(panel,'eng-chip','العودة للدروس','العودة للدروس',show)})}}
   else {const line=el('div',panel,'eng-book-line');line.dir='ltr';for(const word of content.text.split(/\s+/)){const b=btn(line,'eng-book-word',word,word,()=>{b.classList.toggle('is-highlighted');say(word.replace(/[.,!?]$/,''))});b.setAttribute('aria-pressed','false');b.onclick=()=>{b.classList.toggle('is-highlighted');b.setAttribute('aria-pressed',String(b.classList.contains('is-highlighted')));say(word.replace(/[.,!?]$/,''))}}
    btn(panel,'eng-chip','🔊 اسمع الجملة','اسمع الجملة',()=>say(content.text));btn(panel,'eng-chip','التالي','التالي',()=>{page++;draw()})}
   btn(panel,'eng-chip','رجوع إلى الحكايات','رجوع إلى الحكايات',books);}
  draw()}
 function show(){nav.replaceChildren();panel.replaceChildren();rules.forEach((name,i)=>{const b=btn(nav,'eng-chip',name,name,()=>{unit=i;state.unit=i;store(key,state);show()});b.setAttribute('aria-current',String(i===unit))});btn(nav,'eng-chip','📚 حكايات القراءة','حكايات القراءة',books);
 const item=choose(unit,state,ctx.level), seed=state.turns[unit];let corrected=false,done=false;
 const instruction=el('p',panel),target=el('strong',panel,'eng-target'),controls=el('div',panel,'eng-nav'),choices=el('div',panel,'eng-choices'),msg=el('p',panel,'eng-msg'),support=el('div',panel);target.dir='ltr';choices.dir='ltr';msg.setAttribute('aria-live','polite');
 const answerWord=unit===0?'':unit===2?item:unit===4?item:item.word;let answer='',selected=[],letters=[];
 let hear=()=>{};let help=()=>{};
 function success(){
   if(done)return;done=true;for(const b of choices.children)b.disabled=true;
   const id=itemId(unit,item),old=state.items[id]||{alone:0,helped:0};if(corrected)old.helped++;else old.alone++;old.needsReview=corrected;old.last=seed;state.items[id]=old;state.turns[unit]++;store(key,state);
   if(!corrected)ctx.attempt?.(true);played++;msg.textContent=corrected?'قرأناها معًا. سنراها مرة أخرى.':'أحسنت!';if(answerWord){target.textContent=answerWord;say(answerWord)}
   if(answerWord)pronunciationWidget(ctx,answerWord,support);
   btn(controls,'eng-chip','نكمل المغامرة','النشاط التالي',show);
   btn(controls,'eng-chip','🌻 نرتاح','إنهاء الرحلة',()=>ctx.win('أنجزت '+played+' من أنشطة القراءة'));
 }
 function chooseAnswer(value){if(done)return;if(value===answer){success();return}corrected=true;msg.textContent='نحاول معًا. المس المصباح للتلميح.';help()}
 function renderOptions(list){list.forEach(v=>btn(choices,'eng-choice',v,v,()=>chooseAnswer(v)))}
 if(unit===0){
   const {l,k}=item;const up=l.toUpperCase();answer=k==='upper'?up:l;
   instruction.textContent=k==='hear'?'اسمع اسم الحرف ثم اختَر شكله.':k==='upper'?'ابحث عن الحرف الكبير.':'ابحث عن الحرف الصغير.';target.textContent=k==='hear'?'👂':k==='upper'?l:up;
   hear=()=>say(up);help=()=>{target.textContent=up+'  '+l};renderOptions(options(answer,Array.from(k==='upper'?alphabet.toUpperCase():alphabet),seed));if(k==='hear')hear();
 }else if(unit===1){
   const {word,piece,end}=item;answer=piece;instruction.textContent=end?'اسمع الكلمة. اختَر الحروف التي تصنع آخر صوت.':'اسمع الكلمة. اختَر الحروف التي تصنع أول صوت.';target.textContent=word;
   hear=()=>say(word);help=()=>{target.textContent=end?word.slice(0,-piece.length)+' ['+piece+']':'['+piece+'] '+word.slice(piece.length)};
   const pool=Object.keys(anchors).filter(p=>!(piece==='c'&&p==='k'||piece==='k'&&p==='c'||piece==='qu'&&p==='k'));
   renderOptions(options(answer,pool,seed));hear();
 }else if(unit===2){
   const word=item;letters=Array.from(word);instruction.textContent='اسمع الكلمة، واجمع حروفها بالترتيب من اليسار إلى اليمين.';target.textContent=letters.map(()=> '•').join(' ');
   hear=()=>say(word);help=()=>{msg.textContent='الحرف التالي  '+letters[selected.length];target.textContent=word};
   stableShuffle(letters.map((l,index)=>({l,index})),seed).forEach(({l})=>{const b=btn(choices,'eng-choice',l,l,()=>{if(done||b.disabled)return;
     if(l!==letters[selected.length]){corrected=true;help();return}b.disabled=true;selected.push(l);target.textContent=selected.join('')+' •'.repeat(letters.length-selected.length);if(selected.length===letters.length)success()})});hear();
 }else if(unit===3){
   const {word,pos}=item;answer=word[pos];instruction.textContent='اسمع الكلمة، ثم اختَر الحرف الناقص.';target.textContent=word.slice(0,pos)+'＿'+word.slice(pos+1);
   hear=()=>say(word);help=()=>{target.textContent=word.slice(0,pos)+'['+answer+']'+word.slice(pos+1)};
   renderOptions(options(answer,pos===1?'aeiou':'bcdfghjklmnpqrstvwxyz',seed));hear();
 }else{
   answer=item;instruction.textContent='اقرأ الكلمة الشائعة ثم اخترها.';target.textContent='👀';
   hear=()=>say(item);help=()=>{target.textContent=item};renderOptions(options(answer,sightWords,seed));hear();
 }
 btn(controls,'eng-chip','🔊 اسمع','اسمع',hear);btn(controls,'eng-chip','💡 تلميح','تلميح',()=>{if(!done){corrected=true;help()}});
 }
 show();
}

export function englishWords(){return [...cvc]}
export function englishSightWords(){return [...sightWords]}
export function englishTaughtWords(){return [...new Set([...cvc,...phonRows.map(row=>row.word)])]}
export function englishDecodableWords(){return englishTaughtWords()}
