export const PLAN_KEY = 'brothers-quran-plan-hamza-v1';
export function localDate(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function createPlan(today=localDate()){return {version:1,start:today,month:1,days:{},items:{}};}
function after(date,days){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return localDate(d);}
const syllabus=[112,113,114,108,103,110,106,105,109,107,104,111,102,101,100,99,98,97,96,95,94,93,92,91,90,89,88,87,86,85,84,83,82,81,80,79,78];
export function propose(plan,chapters,today=localDate()){
  const completed=Object.keys(plan.days).length;
  const sameDay=Object.values(plan.days).find(s=>s.date===today);
  if(sameDay)return {...sameDay,done:true};
  const due=Object.entries(plan.items).filter(([,item])=>item.next<=today)
    .sort((a,b)=>Number(b[1].rating==='again')-Number(a[1].rating==='again')||a[1].next.localeCompare(b[1].next));
  const eligible=syllabus.flatMap(id=>(chapters.find(c=>c.id===id)?.verses||[]).map(v=>id+':'+v.id));
  const fresh=eligible.find(id=>!plan.items[id]);
  const key=due.length&&(due[0][1].rating==='again'||completed%2||!fresh)?due[0][0]:(fresh||due[0]?.[0]||eligible[completed%eligible.length]);
  return {position:completed+1,date:today,key,review:!!plan.items[key],done:false};
}
export function assess(plan,slot,rating,note,today=localDate()){
  if(!['again','helped','independent'].includes(rating)||slot.date!==today)return false;
  const recorded=plan.days[slot.position];
  if((recorded&&recorded.date!==today)||(!recorded&&Object.values(plan.days).some(s=>s.date===today)))return false;
  // Re-assessment on the same day corrects the observation without adding a day.
  const item=plan.items[slot.key]||{strength:0};
  const previous=recorded?.previous??item.strength;
  const strength=rating==='independent'?Math.min(4,previous+1):rating==='helped'?1:0;
  const delay=rating==='again'?1:rating==='helped'?2:[1,3,7,14,28][strength];
  plan.days[slot.position]={position:slot.position,key:slot.key,review:slot.review,date:today,rating,note:String(note||'').slice(0,180),previous};
  plan.items[slot.key]={strength,next:after(today,delay),rating};
  plan.month=1+Math.floor((slot.position-1)/30);
  return true;
}

export function monthlyLesson({main,chapters,reciters,cacheName,source,button,el,row,reader,volume=1}){
  let plan;
  try {plan=JSON.parse(localStorage.getItem(PLAN_KEY));}catch{}
  if(!plan?.days||!plan?.items||plan.version!==1)plan=createPlan();
  const slot=propose(plan,chapters), month=1+Math.floor((slot.position-1)/30), day=1+(slot.position-1)%30;
  const ar=n=>n.toLocaleString('ar-EG');
  const format=k=>{const [s,a]=k.split(':').map(Number);return 'سورة '+chapters.find(c=>c.id===s).name+'، الآية '+ar(a)};
  const getVerse=k=>{const [s,a]=k.split(':').map(Number);return chapters.find(c=>c.id===s).verses[a-1].text};
  main.replaceChildren();
  const panel=el('article');main.append(panel);
  let countdown,readVersion=0,objectURL='';
  const audio=new Audio();audio.volume=Math.min(1,Math.max(0,Number(volume)||0));
  const stop=()=>{++readVersion;clearTimeout(countdown);audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}};
  const observer=new MutationObserver(()=>{if(!panel.isConnected){stop();observer.disconnect()}});
  observer.observe(document.body,{childList:true,subtree:true});
  const title=el('h2','رحلة حمزة مع القرآن');
  const map=el('details'),summary=el('summary','خريطة الشهر '+ar(month)+' · '+ar(day)+' من ٣٠');
  map.append(summary,el('p','نعود إلى المحطة التالية كلما تيسّر. أيام الراحة محفوظة بلا خصم.'));
  const tiles=el('div');tiles.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:5px;max-width:420px;margin:auto';
  const peek=el('p');peek.setAttribute('role','status');
  for(let j=1;j<=30;j++){
    const i=(month-1)*30+j,record=plan.days[i],label=record?'تمّت':j===day?'جلسة اليوم':'محطة قادمة';
    const tile=button((record?'✓ ':'')+ar(j),()=>{peek.textContent=record?format(record.key)+' · '+record.date+(record.note?' · '+record.note:''):label});
    tile.title='اليوم '+ar(j)+' · '+label;tile.setAttribute('aria-label',tile.title);
    tile.style.cssText='padding:.2em;min-width:0;min-height:44px;width:auto;'+(record?'background:#d5e9cf':j===day?'background:#175647;color:white':'');
    tiles.append(tile);
  }
  map.append(tiles,peek);
  const subtitle=el('p','المحطة '+ar(day)+' · '+(slot.review?'نراجع معًا':'نسمع ونتعلم')+' · '+format(slot.key));
  const verse=el('p',getVerse(slot.key),'q-ayah'),status=el('p',slot.done?'اكتملت جلسة اليوم. يمكنك إعادة الاستماع.':'استمع للآية، ثم ردّدها خلال الوقفة الهادئة.');
  status.setAttribute('aria-live','polite');
  const tune=el('details');tune.append(el('summary','القارئ والتكرار'));
  const picker=el('select');for(const [name,folder] of reciters)picker.add(new Option(name,folder));
  function field(name,input){const label=el('label',name);label.append(input);return label}
  const loops=el('select');for(const n of [1,3,5,7,10])loops.add(new Option(ar(n),String(n)));loops.value='3';
  tune.append(row(field('القارئ',picker),field('عدد المرات',loops)));
  const [surah,ayah]=slot.key.split(':').map(Number);
  let correctSection;
  const play=button('اسمع وردّد ▶',async()=>{
    stop();const version=readVersion;let n=0, total=Number(loops.value),url=source(picker.value,surah,ayah);
    const error=()=>{if(version!==readVersion)return;stop();status.textContent='للاستماع دون إنترنت، احفظ السورة لهذا القارئ من مجلس القرآن. ويمكنك الترديد مع أحد والديك الآن.'};
    try{
      const response=await globalThis.caches?.match(url,{cacheName});
      const blob=response?await response.blob():null;if(version!==readVersion||!panel.isConnected)return;
      if(blob)objectURL=URL.createObjectURL(blob);
      if(!objectURL&&!navigator.onLine){error();return}
      audio.src=objectURL||url;audio.onerror=error;
      const next=async()=>{if(version!==readVersion)return;n++;status.textContent='نسمع بهدوء · '+ar(n)+' من '+ar(total);
        try{audio.currentTime=0;await audio.play()}catch{error()}};
      audio.onended=()=>{if(version!==readVersion)return;status.textContent='دورك الآن يا حمزة. ردّد الآية على مهلك.';
        const pause=Math.max(5500,Math.min(22000,((Number(audio.duration)||5)+3)*1000));
        countdown=setTimeout(()=>{if(version!==readVersion)return;if(n<total)next();else{stop();status.textContent='أحسنت المحاولة. يستطيع أحد والديك تدوين كيف قرأت اليوم.';correctSection.open=true}},pause)};
      await next();
    }catch{error()}
  });play.className='q-primary';
  const dismiss=button('إيقاف',()=>{stop();status.textContent='خذ وقتك، ويمكنك الاستماع من جديد.'});
  correctSection=el('details');correctSection.append(el('summary','ملاحظة ولي الأمر'));
  const x=4+Math.floor(Math.random()*6),y=3+Math.floor(Math.random()*6),answer=el('input');
  answer.type='text';answer.inputMode='numeric';answer.maxLength=3;answer.style.width='5em';
  const gate=el('div'),gateMessage=el('p');
  const unlock=button('فتح المتابعة',()=>{if(Number(answer.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)))!==x*y){gateMessage.textContent='راجِع ناتج العملية.';return}
    gate.replaceChildren(el('p','اسمع قراءته أولًا. عند الحاجة أعِد له الكلمة بهدوء ثم اقرآ الآية معًا.'));
    const note=el('input');note.maxLength=180;note.placeholder='مثلًا: نعيد الكلمة الأخيرة معًا';note.value=plan.days[slot.position]?.note||'';
    function log(rating){
      if(!assess(plan,slot,rating,note.value)){gateMessage.textContent='افتح جلسة اليوم من جديد.';return}
      try{localStorage.setItem(PLAN_KEY,JSON.stringify(plan));}catch{gateMessage.textContent='تعذّر حفظ الجلسة على الجهاز.';return}
      monthlyLesson({main,chapters,reciters,cacheName,source,button,el,row,reader,volume});
    }
    gate.append(field('ما الذي نراجعه؟',note),row(button('نكرّرها غدًا',()=>log('again')),button('ردّدها بمساعدة',()=>log('helped')),button('قرأها وحده',()=>log('independent'))),gateMessage);
  });
  gate.append(field('للوالدين · '+ar(x)+' × '+ar(y)+' =',answer),unlock,gateMessage);correctSection.append(gate);
  panel.append(title,map,subtitle,verse,play,dismiss,status,tune,correctSection,row(button('مجلس القرآن',reader)));
  const lastNote=Object.values(plan.days).reverse().find(d=>d.key===slot.key&&d.note);
  if(lastNote)correctSection.insertBefore(el('p','من آخر متابعة: '+lastNote.note),gate);
}
