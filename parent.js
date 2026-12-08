const key='brothers-profiles-v2', ids=['hamza','anas'], names={hamza:'حمزة',anas:'أنس'};
const subjects={arabic:'العربية',english:'English',math:'Math',science:'Science',writing:'الكتابة',drawing:'الرسم والتلوين',quran:'القرآن',explore:'الاكتشاف',calm:'الهدوء',together:'اللعب معًا'};
const gifts=['🌱','🌷','🌻','🪴','🦋','🏡','🎨','⛵','🌳','🪁','🏕️','🌼'];
let memory={};
function defaults(c){return {level:1,minutes:c==='hamza'?30:20,spentToday:0,mic:false,onlineSpeech:false,decorations:[],volume:.8,reducedMotion:false,levels:{},disabled:[],language:'ar',hours:[0,24],days:{},skills:{},history:[]}}
function read(){try{return JSON.parse(localStorage.getItem(key))||memory}catch{return memory}}
function save(s){memory=s;try{localStorage.setItem(key,JSON.stringify(s));return true}catch{return false}}
function day(t=Date.now()){const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
export function getProfile(c){const p={...defaults(c),...read()[c]};return {...p,spentToday:p.days[day()]||0}}
function edit(c,fn){if(!ids.includes(c))return;const st=read(),p={...defaults(c),...st[c]};fn(p);st[c]=p;return save(st)}
export function getLevel(c,k){const p=getProfile(c);return p.levels[k]||p.level}
export function trackSeconds(c,seconds){if(Number.isFinite(seconds)&&seconds>0)edit(c,p=>p.days[day()]=(p.days[day()]||0)+seconds)}
function observe(p,k,ok){
 if(!k||Object.hasOwn(Object.prototype,k))return;
 const s=p.skills[k]||{wins:0,tries:0,last:0,sessions:0,recent:[]},now=Date.now();if(now-s.last>900000)s.sessions++;
 s.last=now;s.tries++;s.wins+=Number(ok);s.recent=[...s.recent,ok].slice(-5);
 const level=p.levels[k]||p.level;
 if(s.recent.length===5&&s.recent.every(Boolean)&&s.sessions>=2){p.levels[k]=Math.min(6,level+1);s.recent=[];s.sessions=1}
 else if(s.recent.length>=2&&s.recent.slice(-2).every(x=>!x)){p.levels[k]=Math.max(1,level-1);s.recent=[]}
 p.skills[k]=s
}
export function recordAttempt(c,k,ok){edit(c,p=>observe(p,k,!!ok))}
export function award(c,k,message=''){edit(c,p=>{observe(p,k,true);p.history.push({t:Date.now(),subject:k,message:String(message).slice(0,250)});const n=Object.values(p.skills).reduce((a,v)=>a+v.wins,0);if(n===1||n%3===0)p.decorations.push(gifts[p.decorations.length%gifts.length]);p.history=p.history.slice(-3000)});return getProfile(c)}
function el(tag,text,attrs={}){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;Object.assign(n,attrs);return n}
function btn(text,fn){const b=el('button',text,{type:'button'});b.onclick=fn;return b}
function validBackup(s){return s?.version===2&&ids.every(c=>{const p=s.profiles?.[c];return p&&Number.isInteger(p.minutes)&&p.minutes>0&&p.minutes<=240&&Number.isInteger(p.level)&&p.level>=1&&p.level<=6&&typeof p.mic==='boolean'&&Array.isArray(p.decorations)&&p.decorations.every(g=>gifts.includes(g))&&Array.isArray(p.history)&&p.history.every(h=>Number.isFinite(h.t)&&typeof h.subject==='string'&&typeof h.message==='string')&&p.days&&Object.values(p.days).every(v=>Number.isFinite(v)&&v>=0)&&p.skills&&Object.entries(p.skills).every(([k,v])=>!Object.hasOwn(Object.prototype,k)&&Number.isFinite(v.last)&&Number.isFinite(v.wins)&&Number.isFinite(v.tries)&&Number.isFinite(v.sessions)&&Array.isArray(v.recent)&&v.recent.every(x=>typeof x==='boolean'))&&p.levels&&Object.entries(p.levels).every(([k,v])=>!Object.hasOwn(Object.prototype,k)&&Number.isInteger(v)&&v>=1&&v<=6)&&Array.isArray(p.disabled)&&p.disabled.every(k=>Object.hasOwn(subjects,k))&&Array.isArray(p.hours)&&p.hours.length===2&&p.hours.every(Number.isInteger)&&p.hours[0]>=0&&p.hours[1]<=24&&p.hours[0]<p.hours[1]&&Number.isFinite(p.volume)&&p.volume>=0&&p.volume<=1})}
async function clips(op,arg){
 const db=await new Promise((res,rej)=>{const r=indexedDB.open('family-clips-v2',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 try{return await new Promise((res,rej)=>{const tx=db.transaction('clips',op==='getAll'?'readonly':'readwrite'),st=tx.objectStore('clips'),r=op==='getAll'?st.getAll():st[op](arg);let result;r.onsuccess=()=>result=r.result;tx.oncomplete=()=>res(result);tx.onerror=()=>rej(tx.error)})}finally{db.close()}
}
const lessons = {
 hamza:['place-hamza','juz-last-hamza','hamza.skills.2','hamza.drawings','hamza.arabic.lessons.v1','hamza.arabic.vocabulary.v1','hamza-math-lessons-v1','brothers-quran-plan-hamza-v1'],
 anas:['place-anas','juz-last-anas',...Array.from({length:12},(_,i)=>'anas-discovery-v1:'+i)]
};
function getLesson(c,k,fallback=null){try{return lessons[c].includes(k)?JSON.parse(localStorage.getItem(k))??fallback:fallback}catch{return fallback}}
function takeLessons(c){const values={};for(const k of lessons[c]){const item=localStorage.getItem(k);if(item!==null)values[k]=item}return values}
function storeLessons(c,values){for(const k of lessons[c]){if(Object.hasOwn(values,k))localStorage.setItem(k,values[k]);else localStorage.removeItem(k)}}
function okLesson(c,k,value){
 if(!lessons[c].includes(k)||typeof value!=='string')return false;
 try{
  const o=JSON.parse(value);if(o===null)return false;
  if(k.startsWith('place-'))return Number.isInteger(o)&&o>=0&&o<=11;
  if(k.startsWith('juz-last-'))return Number.isInteger(o)&&o>=78&&o<=114;
  if(k==='hamza.drawings')return Array.isArray(o)&&o.length<=15&&o.every(i=>i&&Number.isFinite(i.date)&&typeof i.image==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i.image));
  if(k.startsWith('anas-discovery-v1:'))return Number.isInteger(o)&&o>=0;
  if(!o||typeof o!=='object'||Array.isArray(o))return false;
  if(k==='hamza.skills.2')return Object.values(o).every(s=>s&&Number.isFinite(s.wins)&&Number.isFinite(s.correct)&&Array.isArray(s.words)&&s.words.every(w=>typeof w==='string')&&Array.isArray(s.recent));
  if(k==='hamza-math-lessons-v1')return o.version===1&&!!o.answers&&typeof o.answers==='object'&&Object.values(o.answers).every(a=>a&&Number.isFinite(a.tries));
  if(k==='hamza.arabic.lessons.v1')return [1,2].includes(o.v)&&Number.isInteger(o.active)&&o.stages&&Object.values(o.stages).every(s=>s&&typeof s.cards==='object'&&s.cards);
  if(k==='hamza.arabic.vocabulary.v1')return Number.isInteger(o.cursor)&&o.cursor>=0&&o.cursor<225&&Array.isArray(o.known)&&o.known.length<=225&&o.known.every(w=>typeof w==='string');
  if(k==='brothers-quran-plan-hamza-v1')return o.version===1&&typeof o.start==='string'&&o.days&&o.items&&o.month>=1&&o.month<=6;
  return true
 }catch{return false}
}
function okRatings(c,rows){return Array.isArray(rows)&&rows.length<=10000&&rows.every(r=>r&&r.child===c&&typeof r.id==='string'&&typeof r.word==='string'&&r.word.length<=200&&Number.isFinite(r.time)&&['heard','retry','uncertain','recorded'].includes(r.outcome)&&[null,1,2,3].includes(r.rating)&&!r.audio)}
function backupValid(doc){
 if(!validBackup(doc))return false;
 if(!doc.lessons&&!doc.ratings)return true; // Early profile-only exports.
 return ids.every(c=>doc.lessons?.[c]&&Object.entries(doc.lessons[c]).every(([k,v])=>okLesson(c,k,v))&&okRatings(c,doc.ratings?.[c]))
}
async function bundle(){
 const lib=await import('./pronunciation.js'),profiles={},extra={},ratings={};
 for(const c of ids){profiles[c]=getProfile(c);extra[c]=takeLessons(c);ratings[c]=(await lib.listAttempts(c)).map(({id,child,word,time,outcome,rating})=>({id,child,word,time,outcome,rating:rating??null}))}
 return {version:2,profiles,lessons:extra,ratings}
}
async function restore(doc){
 const old=read(),previous=Object.fromEntries(ids.map(c=>[c,takeLessons(c)]));
 let api;const previousRatings={};if(doc.ratings){api=await import('./pronunciation.js');for(const c of ids)previousRatings[c]=await api.listAttempts(c)}
 try{
  if(!save(doc.profiles))throw Error('storage');
  if(doc.lessons)for(const c of ids)storeLessons(c,doc.lessons[c]);
  if(api)for(const c of ids)await api.replaceAttemptMetadata(c,doc.ratings[c]);
 }catch(err){save(old);for(const c of ids)storeLessons(c,previous[c]);if(api)for(const c of ids)await api.replaceAttemptMetadata(c,previousRatings[c]);throw err}
}

export function showParent(ctx){
 const root=ctx.root;let child='hamza',en=false,dispose=()=>{};const t=(a,b)=>en?b:a;
 if(!document.querySelector('#family-style')){const style=el('style');style.id='family-style';style.textContent='.fam{margin:1em auto;background:#fffaf0;color:#193e40;max-width:52rem;padding:clamp(12px,3vw,32px);border-radius:22px;text-align:start;font:500 1rem/1.6 system-ui}.fam section{background:white;border:1px solid #baccc6;border-radius:16px;padding:1em;margin:1em 0}.fam label{display:flex;align-items:center;justify-content:space-between;gap:.75em;flex-wrap:wrap;margin:.35em 0}.fam button,.fam input,.fam select{font:inherit;margin:.2em;max-width:100%}.fam button,.fam select,.fam input:not([type=checkbox]){border:1px solid #9ab4aa;border-radius:10px;min-height:44px;padding:.3em .7em;color:#153d3e;background:#fff}.fam button{width:auto;cursor:pointer}.fam button[aria-pressed=true]{color:white;background:#135955}.fam input[type=checkbox]{width:24px;height:24px}.fam audio{max-width:100%}.fam h2,.fam h3{margin:.25em 0}';document.head.append(style)}
 function page(title){dispose();dispose=()=>{};root.replaceChildren();const w=el('article',undefined,{className:'fam',dir:en?'ltr':'rtl'});root.append(w);w.append(btn(t('العودة للبيت','Home'),()=>{dispose();ctx.home()}),el('h2',title));return w}
 function gate(){const w=page('مساحة الوالدين'),a=4+Math.floor(Math.random()*6),b=3+Math.floor(Math.random()*6),f=el('form'),l=el('label','للكبار فقط، ما ناتج هذه العملية؟'),q=el('b',a+' × '+b,{dir:'ltr'}),i=el('input',undefined,{required:true,inputMode:'numeric',type:'text'}),s=el('p');s.setAttribute('role','status');l.append(q,i);f.append(l,el('button','فتح الإعدادات',{type:'submit'}),s);w.append(f);f.onsubmit=e=>{e.preventDefault();if(Number(i.value.replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)))===a*b)draw();else{s.textContent='جرّب العملية مرة أخرى';i.select()}}}
 function draw(){
  const w=page(t('دفتر العائلة','Family journal')),p=getProfile(child),status=el('p');status.setAttribute('role','status');
  for(const c of ids){const b=btn(en?c:names[c],()=>{child=c;draw()});b.setAttribute('aria-pressed',child===c);w.append(b)}
  w.append(btn(en?'العربية':'English',()=>{en=!en;draw()}),status);
  function section(title){const s=el('section');s.append(el('h3',title));w.append(s);return s}
  function field(s,name,input){const l=el('label',name);l.append(input);s.append(l)}
  function check(s,name,v,fn){const i=el('input',undefined,{type:'checkbox',checked:v});i.onchange=()=>fn(i.checked);field(s,name,i)}
  function num(s,name,v,min,max,fn){const i=el('input',undefined,{type:'number',value:v,min,max,required:true});i.onchange=()=>i.checkValidity()?fn(Number(i.value)):i.reportValidity();field(s,name,i)}
  function change(fn){const ok=edit(child,fn);status.textContent=ok?t('تم الحفظ','Saved'):t('التخزين غير متاح. صدّر نسخة من التقدم.','Storage unavailable. Export your progress.')}
  const stats=section(t('الأيام السبعة الأخيرة','Last seven days')),hist=p.history.filter(h=>Date.now()-h.t<7*86400000);let seconds=0;
  for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);seconds+=p.days[day(d)]||0}
  stats.append(el('p',Math.round(seconds/60)+' '+t('دقيقة جلسات والتطبيق ظاهر','visible session minutes')+' · '+hist.length+' '+t('نشاط مكتمل','completed activities')));
  const weeklySubjects=[...new Set(hist.map(h=>subjects[h.subject]||h.subject))];
  stats.append(el('p',t('المهارات التي تدرب عليها هذا الأسبوع: ','Skills practiced this week: ')+(weeklySubjects.join('، ')||t('لا يوجد سجل بعد','No activity recorded yet'))));
  for(const [k,v] of Object.entries(p.skills))stats.append(el('p',(en?k:subjects[k]||k)+' · '+t('المستوى','level')+' '+getLevel(child,k)+' · '+v.wins+'/'+v.tries));
  for(const h of hist.slice(-3).reverse())stats.append(el('p',h.message));
  stats.append(el('p',child==='anas'?t('نشاط منزلي: ابحثوا معًا عن لعبتين من اللون نفسه.','At home: find two toys of the same color.'):t('نشاط منزلي: ابنوا برجًا وعدّوا المكعبات معًا.','At home: build a tower and count the blocks.')));
  const room=section(t('زينة عالمي','My world'));room.append(el('p',p.decorations.slice(-24).join(' ')||t('تظهر الزينة بعد أول نشاط.','Complete one activity to earn a decoration.')),btn(t('زهرة لعمل طيب','Flower for a good deed'),()=>{edit(child,x=>x.decorations.push('🌼'));draw()}));
  const detailed=section(t('سجل التعلّم','Learning record'));
  if(child==='hamza'){
   const profile=getLesson(child,'hamza.skills.2',{}),words=profile.english?.words||[];
   detailed.append(el('p',t('كلمات قرأها حمزة','Words Hamza has read')+' · '+(words.join('، ')||t('تظهر بعد أول نشاط قراءة','Complete a reading activity to start this list'))));
   const details=getLesson(child,'hamza.arabic.lessons.v1',{stages:{}});for(const [k,stage] of Object.entries(details.stages||{})){
     const cards=Object.values(stage.cards||{}),name={fatha:'الفتحة',kasra:'الكسرة',damma:'الضمة'}[k]||k;
     detailed.append(el('p',(en?k:name)+' · '+cards.filter(c=>c.passed).length+' '+t('مكتملة','completed')+' · '+cards.filter(c=>c.independent).length+' '+t('باستقلال','independent')));
   }
   const vocab=getLesson(child,'hamza.arabic.vocabulary.v1',{known:[]});if(vocab.known?.length)detailed.append(el('p',t('كلمات عربية تعرّف عليها','Arabic words recognized')+' · '+vocab.known.length+' · '+vocab.known.slice(-20).join('، ')));
   const math=Object.values(getLesson(child,'hamza-math-lessons-v1',{}).answers||{});if(math.length)detailed.append(el('p',t('تدريبات Math مكتملة','Completed Math exercises')+' · '+math.filter(a=>a.done).length+' / '+math.length));
   const plan=getLesson(child,'brothers-quran-plan-hamza-v1',null);if(plan)detailed.append(el('p',t('خطة القرآن · الشهر','Quran plan · month')+' '+plan.month+' · '+t('أيام لها سجل','Days logged')+' '+Object.keys(plan.days||{}).length));
   const album=getLesson(child,'hamza.drawings',[]);if(album.length){detailed.append(el('h3',t('ألبوم الرسم','Art album')));for(const a of album){const img=el('img',undefined,{src:a.image,alt:t('رسمة حمزة','Hamza’s drawing'),width:105});img.style.maxWidth='100%';detailed.append(img)}}
  }else{
   const visited=Array.from({length:12},(_,i)=>getLesson(child,'anas-discovery-v1:'+i,0));detailed.append(el('p',t('أماكن اكتشفها أنس','Places Anas explored')+' · '+visited.filter(n=>n>0).length+' / 12'));
  }
  const s=section(t('إعدادات اللعب','Play settings'));
  num(s,t('وقت اللعب اليومي بالدقائق','Daily minutes'),p.minutes,1,240,v=>change(x=>x.minutes=v));
  num(s,t('يبدأ من الساعة','From hour'),p.hours[0],0,p.hours[1]-1,v=>{change(x=>x.hours[0]=v);draw()});
  num(s,t('ينتهي عند الساعة','Until hour'),p.hours[1],p.hours[0]+1,24,v=>{change(x=>x.hours[1]=v);draw()});
  const v=el('input',undefined,{type:'range',min:0,max:1,step:.05,value:p.volume});v.onchange=()=>change(x=>x.volume=Number(v.value));field(s,t('حد الصوت','Volume cap'),v);
  check(s,t('تقليل الحركة','Reduce motion'),p.reducedMotion,v=>change(x=>x.reducedMotion=v));check(s,t('السماح بتسجيل النطق على الجهاز','Allow local pronunciation recording'),p.mic,v=>change(x=>x.mic=v));
  if(child==='hamza'){
   check(s,t('السماح بتقييم النطق عبر الإنترنت','Allow online pronunciation feedback'),p.onlineSpeech===true,v=>{
    if(v&&!confirm(t('قد يرسل المتصفح صوت حمزة لخدمة التعرّف على الكلام. تفعيل التقييم الأونلاين؟','The browser may send Hamza’s speech to its recognition provider. Enable online feedback?'))){draw();return}
    change(x=>x.onlineSpeech=v);
   });
   s.append(el('p',t('يحتاج التقييم الأونلاين إلى إذن الميكروفون أيضًا. يمكن إيقافه في أي وقت.','Online feedback also requires microphone permission. You can switch it off here.')));
  }
  const skills=section(t('المواد والمستويات','Subjects and levels'));
  for(const k of ['arabic','english','math','science','writing','quran']){const title=en?k:subjects[k];check(skills,t('إتاحة ','Enable ')+title,!p.disabled.includes(k),v=>change(x=>x.disabled=v?x.disabled.filter(a=>a!==k):[...new Set([...x.disabled,k])]));if(child==='hamza'&&k!=='quran')num(skills,title+' · '+t('المستوى','level'),getLevel(child,k),1,6,v=>change(x=>x.levels[k]=v))}
  const family=section(t('تسجيلات العائلة','Family recordings')),title=el('input',undefined,{placeholder:t('اسم التسجيل','Clip name'),maxLength:60}),archive=el('div');let media,rec,live=true,urls=[];
  async function list(){try{const arr=await clips('getAll');if(!live)return;archive.replaceChildren();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];for(const f of arr.filter(x=>x.child===child)){const url=URL.createObjectURL(f.blob);urls.push(url);archive.append(el('p',f.title),el('audio',undefined,{src:url,controls:true}),btn(t('حذف','Delete'),async()=>{await clips('delete',f.id);list()}))}}catch{if(live)archive.textContent=t('تعذّر فتح التسجيلات.','Audio archive unavailable.')}}
  const record=btn(t('سجّل بصوتك','Record a clip'),async()=>{if(rec?.state==='recording'){rec.stop();return}if(!title.value.trim()){title.focus();return}record.disabled=true;try{media=await navigator.mediaDevices.getUserMedia({audio:true});if(!live){media.getTracks().forEach(t=>t.stop());return}const buf=[],n=title.value.trim(),owner=child;rec=new MediaRecorder(media);const r=rec;r.ondataavailable=e=>buf.push(e.data);r.onstop=async()=>{media.getTracks().forEach(t=>t.stop());if(!live)return;try{await clips('put',{id:crypto.randomUUID(),title:n,child:owner,blob:new Blob(buf,{type:r.mimeType})});title.value='';await list()}catch{status.textContent=t('تعذّر حفظ التسجيل.','Could not save recording.')}record.textContent=t('سجّل بصوتك','Record a clip')};r.start();record.textContent=t('إيقاف وحفظ','Stop and save')}catch{media?.getTracks().forEach(t=>t.stop());status.textContent=t('تعذّر فتح الميكروفون.','Microphone unavailable.')}finally{record.disabled=false}});
  family.append(title,record,archive);void list();dispose=()=>{live=false;if(rec?.state==='recording')rec.stop();media?.getTracks().forEach(t=>t.stop());urls.forEach(u=>URL.revokeObjectURL(u))};
  const watched=new MutationObserver(()=>{if(!w.isConnected){dispose();watched.disconnect()}});watched.observe(root,{childList:true});
  const stopMedia=dispose;dispose=()=>{watched.disconnect();stopMedia()};
  const ratingSection=section(t('مراجعة النطق','Pronunciation review')),rated=el('div');
  ratingSection.append(rated);
  async function refreshRatings(){
    try{
     const lib=await import('./pronunciation.js'),attempts=await lib.listAttempts(child);if(!live)return;rated.replaceChildren();
     if(!attempts.length){rated.append(el('p',t('تظهر المحاولات هنا بعد استخدام الميكروفون.','Attempts appear here after microphone practice.')));return}
     for(const a of attempts.slice(0,40)){
      const line=el('div'),outcomes={heard:t('تعرّف عليها المتصفح','Recognized'),retry:t('اقتراح تكرار','Suggested retry'),uncertain:t('تعرّف غير مؤكد','Uncertain recognition'),recorded:t('تسجيل للمراجعة','Recorded for review')};
      line.append(el('p',a.word+' · '+new Date(a.time).toLocaleDateString(en?'en':'ar-EG')+' · '+(outcomes[a.outcome]||'')));
      if(a.audio){const u=URL.createObjectURL(a.audio);urls.push(u);line.append(el('audio',undefined,{controls:true,src:u}))}
      const row=el('label',t('تقييم وليّ الأمر','Parent rating'));const select=el('select');for(const [val,txt] of [[0,t('بدون تقييم','Unscored')],[1,'⭐'],[2,'⭐⭐'],[3,'⭐⭐⭐']]){const o=el('option',txt,{value:String(val),selected:val===(a.rating||0)});if(!val)o.disabled=true;select.append(o)}
      select.onchange=async()=>{select.disabled=true;try{await lib.rateAttempt(a.id,Number(select.value));status.textContent=t('حُفظ تقييمك.','Rating saved.')}catch{select.value=String(a.rating||0);status.textContent=t('تعذّر حفظ التقييم.','Could not save rating.')}finally{select.disabled=false}};
      row.append(select);line.append(row);rated.append(line)
     }
    }catch{if(live)rated.textContent=t('تعذّر فتح سجل النطق.','Pronunciation history unavailable.')}
  }void refreshRatings();
  const offline=section(t('جاهزية الأوفلاين','Offline readiness')),offlineStatus=el('p');
  const updateState=el('p');offline.append(updateState);async function refreshUpdate(){const reg=await navigator.serviceWorker?.getRegistration();if(!reg)return;try{await reg.update()}catch{}if(reg.waiting){updateState.replaceChildren(el('span',t('تحديث جاهز للتثبيت بعد إنهاء النشاط الحالي.','Update ready after this activity.')),btn(t('تثبيت التحديث','Install update'),()=>{reg.waiting?.postMessage({type:'ACTIVATE_UPDATE'});updateState.textContent=t('جارٍ التحديث. أعد فتح التطبيق.','Updating. Reopen app.')}))}else updateState.textContent=t('التطبيق محدّث.','App is current.')}void refreshUpdate();offlineStatus.setAttribute('role','status');
  const verify=btn(t('فحص الملفات المحفوظة','Check downloaded files'),async()=>{
   verify.disabled=true;offlineStatus.textContent=t('جارٍ الفحص…','Checking…');
   try{
    const reg=await navigator.serviceWorker?.getRegistration();
    if(!reg){offlineStatus.textContent=t('افتح التطبيق متصلًا بالإنترنت لإكمال التحميل.','Open the app online to finish downloading.');return}
    const response=await fetch('./pack.json');if(!response.ok)throw Error();
    const pack=await response.json(),cache=await caches.open(pack.cache),keys=await cache.keys(),present=new Set(keys.map(k=>k.url));
    const count=pack.files.filter(f=>present.has(new URL(f,document.baseURI).href)).length;
    offlineStatus.textContent=(count===pack.files.length?t('الحزمة الأساسية جاهزة','Core pack ready'):t('التحميل غير مكتمل','Download incomplete'))+' · '+count+' / '+pack.files.length+' · '+(pack.bytes/1048576).toFixed(1)+' MB';
   }catch{offlineStatus.textContent=t('تعذّر فحص الملفات المحفوظة.','Could not verify cached files.')}finally{verify.disabled=false}
  });offline.append(verify,offlineStatus);
  const review=section(t('مراجعة الأصوات','Voice review'));review.append(btn(t('فتح قائمة الأصوات','Review voice clips'),async()=>{const mod=await import('./voice-review.js');await mod.voiceReview(review)}));
  const data=section(t('الخصوصية والنسخة الاحتياطية','Privacy and backup'));data.append(el('p',t('التقدم والتسجيلات محفوظة في متصفحك. النسخة الاحتياطية تشمل إعدادات الطفلين والدروس والرسومات وتقييمات النطق. تظل التسجيلات على جهازك.','Progress and recordings stay in your browser. Backups include both profiles, lessons, drawings and pronunciation ratings. Audio stays on this device.')));
  data.append(btn(t('تنزيل نسخة التقدم','Export progress'),async()=>{try{const doc=await bundle(),u=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'}));el('a',undefined,{href:u,download:'family-progress.json'}).click();setTimeout(()=>URL.revokeObjectURL(u),30000)}catch{status.textContent=t('تعذّر إنشاء نسخة التقدم.','Could not export progress.')}}));
  const i=el('input',undefined,{type:'file',accept:'.json'});field(data,t('استعادة نسخة التقدم','Restore progress'),i);i.onchange=async()=>{try{const f=i.files[0];if(!f)return;if(f.size>30000000)throw Error();const s=JSON.parse(await f.text());if(!backupValid(s))throw Error();if(confirm(t('استبدال تقدم الطفلين بالنسخة المختارة؟','Replace both profiles?'))){await restore(s);draw()}}catch{status.textContent=t('ملف غير صالح. التقدم الحالي محفوظ.','Invalid backup. Progress is intact.')}finally{i.value=''}};
  data.append(btn(t('مسح بيانات هذا الطفل','Erase this profile'),async()=>{if(!confirm(t('مسح تقدم الطفل وتسجيلاته نهائيًا؟','Permanently erase this profile and clips?')))return;try{for(const f of (await clips('getAll')).filter(f=>f.child===child))await clips('delete',f.id);const lib=await import('./pronunciation.js');await lib.deleteAttempts(child);storeLessons(child,{});const s=read();s[child]=defaults(child);save(s);draw()}catch{status.textContent=t('تعذّر إتمام المسح.','Deletion could not be completed.')}}))
 }
 gate()
}
