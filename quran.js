import {monthlyLesson} from './quran-plan.js';
import {QURAN_RECITERS, getReciterById, buildRecitationAsset} from './quran-catalog.js';
const CACHE = 'brothers-quran-audio-v1';
const reciters = QURAN_RECITERS.map(r => [r.display_name_ar, r.id]);
function source(folder,surah,ayah) {return buildRecitationAsset(folder,surah,ayah).audio_url;}
const ar = n => n.toLocaleString('ar-EG');
function el(tag,text,cls) {
  const node=document.createElement(tag);
  if(text) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function button(text,fn) {const b=el('button',text);b.type='button';b.onclick=fn;return b;}
function select(label,pairs,value) {
  const wrap=el('label',label), input=el('select');
  for(const [key,title] of pairs) input.add(new Option(title,key));
  input.value=value;wrap.append(input);return [wrap,input];
}
export async function playQuran(ctx) {
  const section=el('section','','q-majlis');
  ctx.root.replaceChildren(section);
  const style=el('style');
  style.textContent=`@font-face{font-family:MajlisQuran;src:url('./qdata/naskh.ttf')} .q-majlis{color:#123e3c;background:linear-gradient(160deg,#d9ede5,#fff9df);padding:clamp(.8rem,3vw,2rem);border-radius:24px;text-align:center;direction:rtl;max-width:900px;margin:auto}.q-majlis h2{margin:.25em auto}.q-majlis .q-row{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px;margin:.7rem 0}.q-majlis label{display:inline-flex;gap:5px;align-items:center}.q-majlis select,.q-majlis input{font:inherit;background:white;color:#153a36;padding:.55rem;border:1px solid #86ad9f;border-radius:10px;max-width:96%}.q-majlis button{font:inherit;color:#21493d;background:#fffdf1;border:1px solid #90ad9d;border-radius:16px;padding:10px 16px;min-height:50px;cursor:pointer}.q-majlis .q-primary{background:#145b4e;color:white;min-height:80px;min-width:120px}.q-majlis .q-ayah{background:#fffcf2;border-block:2px solid #d3b570;border-radius:15px;font:clamp(1.7rem,5vw,2.75rem)/2 MajlisQuran,serif;padding:1rem;min-height:100px;margin:.5rem auto;overflow-wrap:anywhere}.q-majlis details{padding:.8rem;border-top:1px solid #9bbdaf}.q-majlis summary{cursor:pointer}.q-majlis [aria-live]{min-height:1.4em}.q-majlis .q-garden-icon{font-size:3rem}.q-majlis h3{margin:.3em auto}`;
  section.append(style);
  const main=el('div');section.append(main);
  let chapters,cards;
  try {
    [chapters,cards]=await Promise.all(['juz','garden'].map(async n=>{
      const r=await fetch('./qdata/'+n+'.json');if(!r.ok)throw Error();return r.json();
    }));
  } catch {main.append(el('p','تحتاج ملفات الركن إلى إكمال التحميل.'),button('البيت',ctx.home));return}
  if(!section.isConnected)return;
  const audio=new Audio();
  let objectURL='',token=0,timer=0,downloadController;
  function stop(){
    token++;audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();
    if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}clearTimeout(timer);
  }
  function cleanup(){stop();downloadController?.abort();}
  const observer=new MutationObserver(()=>{if(!section.isConnected){cleanup();observer.disconnect();}});
  observer.observe(document.body,{subtree:true,childList:true});
  const row=(...nodes)=>{const r=el('div','','q-row');r.append(...nodes);return r};
  let savedPosition=112;try{savedPosition=Number(localStorage.getItem('juz-last-'+ctx.child))||112}catch{}
  let chapter=chapters.find(c=>c.id===savedPosition)||chapters[34],index=0;
  function garden(){
    cleanup();main.replaceChildren();let i=0;
    const area=el('div'),name=el('h3'),icon=el('div','','q-garden-icon'),text=el('p'),ref=el('small');
    const [group,chooser]=select('موضوع اليوم', [...new Set(cards.map(c=>c.group))].map(g=>[g,g]),cards[0].group);
    function show(){const c=cards[i];chooser.value=c.group;name.textContent=c.title;icon.textContent=c.icon;text.textContent=c.text;ref.textContent=c.source;}
    chooser.onchange=()=>{i=cards.findIndex(c=>c.group===chooser.value);show()};
    area.append(el('h2','بستان الأخلاق'),group,icon,name,text,ref,row(button('اسمع 🔊',()=>ctx.speak(cards[i].text,'ar')),button('بطاقة أخرى 🌱',()=>{i=(i+1)%cards.length;show()})),button('مجلس القرآن',reader));
    main.append(area);show();
  }
  function reader(){
    main.replaceChildren();main.append(el('h2','مجلس القرآن'));
    const [surahLabel,surah]=select('السورة',chapters.map(c=>[c.id,c.name]).reverse(),chapter.id);
    const [recLabel,rec]=select('القارئ',reciters.map(([name,folder])=>[folder,name]),reciters[0][1]);
    const verse=el('p','','q-ayah'),number=el('p'),reciterMeta=el('p'),progressBar=el('progress'),timeLabel=el('small'),message=el('p'),readiness=el('p');
    progressBar.max=100;progressBar.value=0;progressBar.style.width='min(320px,90%)';progressBar.hidden=true;
    message.setAttribute('aria-live','polite');
    let hidden=false,playing=false,paused=false,lastQueue=null,lastCursor=0;
    const retryBtn=button('🔄 إعادة المحاولة',()=>{if(lastQueue)startQueue(lastQueue,Math.max(0,lastCursor-1))});
    retryBtn.hidden=true;
    const pauseBtn=button('⏸ إيقاف مؤقت',()=>{
      if(!playing)return;
      if(paused){paused=false;pauseBtn.textContent='⏸ إيقاف مؤقت';message.textContent='جاري التشغيل...';audio.play().catch(()=>{})}
      else{paused=true;pauseBtn.textContent='▶ استئناف';message.textContent='متوقف مؤقتًا';audio.pause()}
    });
    pauseBtn.hidden=true;
    audio.ontimeupdate=()=>{
      if(audio.duration>0){progressBar.hidden=false;progressBar.value=(audio.currentTime/audio.duration)*100;timeLabel.textContent=Math.floor(audio.currentTime)+'ث / '+Math.ceil(audio.duration)+'ث'}
    };
    const range=()=>chapter.verses.map(v=>[v.id,ar(v.id)]);
    const [fromWrap,from]=select('مِن الآية',range(),1);
    const [toWrap,to]=select('إلى الآية',range(),chapter.total_verses);
    const [speedWrap,speed]=select('السرعة',[[.75,'¾'],[1,'١'],[1.25,'١¼']],1);
    const [sleepWrap,sleep]=select('مؤقّت النوم',[[0,'بدون'],[5,'٥ دقائق'],[10,'١٠ دقائق'],[20,'٢٠ دقيقة']],0);
    const [repeatWrap,repeat]=select('تكرار المقطع',[[1,'١'],[3,'٣'],[5,'٥'],[7,'٧'],[10,'١٠'],['custom','اختيار العدد']],1);
    const custom=el('input');custom.type='number';custom.min=1;custom.max=100;custom.value=3;custom.hidden=true;custom.setAttribute('aria-label','عدد التكرارات');
    repeat.onchange=()=>{custom.hidden=repeat.value!=='custom'};
    const repetitions=()=>Math.max(1,Math.min(100,Number(repeat.value==='custom'?custom.value:repeat.value)||1));
    const playlist=[];
    const playlistLabel=el('span');
    const add=button('أضف المقطع إلى التسلسل',()=>{playlist.push({id:chapter.id,a:+from.value,b:+to.value,repeat:repetitions()});playlistLabel.textContent='المقاطع المختارة: '+ar(playlist.length)});
    function paint(){const info=getReciterById(rec.value);verse.textContent=hidden?'•••':chapter.verses[index].text;number.textContent='سورة '+chapter.name+' · الآية '+ar(index+1)+' من '+ar(chapter.total_verses);reciterMeta.textContent='القارئ: '+info.display_name_ar+' · '+info.riwayah;}
    function updateRange(){
      for(const input of [from,to]){input.replaceChildren();for(const [k,v] of range())input.add(new Option(v,k))}
      from.value=1;to.value=chapter.total_verses;
    }
    function halt(){stop();playing=false;paused=false;play.textContent='▶ استمع';pauseBtn.hidden=true;pauseBtn.textContent='⏸ إيقاف مؤقت';progressBar.hidden=true;progressBar.value=0;timeLabel.textContent='';}
    async function startQueue(queue,startIndex=0){
      const my=++token;playing=true;paused=false;play.textContent='⏹ توقف';pauseBtn.hidden=false;pauseBtn.textContent='⏸ إيقاف مؤقت';retryBtn.hidden=true;
      lastQueue=queue;lastCursor=startIndex;
      if(+sleep.value)timer=setTimeout(halt,+sleep.value*60000);
      let cursor=startIndex;
      const next=async()=>{
        if(my!==token||!section.isConnected)return;
        if(cursor>=queue.length){halt();message.textContent='اكتمل الاستماع.';return}
        lastCursor=cursor+1;
        const [id,ayah]=queue[cursor++];
        if(id!==chapter.id){chapter=chapters.find(c=>c.id===id);surah.value=id;updateRange()}
        index=ayah-1;paint();const url=source(rec.value,id,ayah);
        message.textContent='جاري تحميل التلاوة...';
        try{
          const cached=await globalThis.caches?.match(url,{cacheName:CACHE});
          if(my!==token)return;
          if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}
          if(cached){const blob=await cached.blob();if(my!==token)return;objectURL=URL.createObjectURL(blob)}
          if(!objectURL&&!navigator.onLine)throw Error();
          audio.src=objectURL||url;audio.playbackRate=Number(speed.value);audio.onended=next;
          audio.onerror=fail;await audio.play();
          if(my===token)message.textContent='جاري التشغيل';
        }catch{if(my===token)fail()}
      };
      function fail(){halt();retryBtn.hidden=false;message.textContent='تعذّر تشغيل التلاوة الآن. تحقق من الاتصال أو اضغط إعادة المحاولة.'}
      await next();
    }
    const play=button('▶ استمع',async()=>{
      if(playing){halt();message.textContent='';return}
      const segs=playlist.length?[...playlist]:[{id:chapter.id,a:+from.value,b:+to.value,repeat:repetitions()}];
      let queue=[];
      for(const seg of segs)for(let j=0;j<seg.repeat;j++)for(let i=seg.a;i<=seg.b;i++)queue.push([seg.id,i]);
      await startQueue(queue,0);
    });
    play.className='q-primary';
    const detail=el('details');detail.append(el('summary','خيارات الاستماع والحفظ'));
    detail.append(row(recLabel,fromWrap,toWrap,repeatWrap,custom,speedWrap,sleepWrap),row(add,button('مسح التسلسل',()=>{playlist.length=0;playlistLabel.textContent=''}),playlistLabel));
    function chooseStep(delta){halt();index=Math.max(0,Math.min(chapter.total_verses-1,index+delta));from.value=index+1;if(+to.value<index+1)to.value=index+1;paint()}
    async function report(){
      const id=chapter.id,folder=rec.value;
      try{const cache=await caches.open(CACHE);const keys=await cache.keys();const base=source(folder,id,1).slice(0,-7);const matches=keys.filter(k=>k.url.startsWith(base));let bytes=0;for(const k of matches){const response=await cache.match(k);bytes+=Number(response.headers.get('Content-Length'))||0}
        if(id===chapter.id&&folder===rec.value)readiness.textContent='المحفوظ من السورة: '+ar(matches.length)+' / '+ar(chapter.total_verses)+' آية · '+(bytes/1048576).toFixed(1)+' MB';
      }catch{readiness.textContent='يتوفر الحفظ عند فتح التطبيق عبر اتصال آمن.'}
    }
    let saving=false;
    async function download(list){
      if(saving)return;
      const folder=rec.value;downloadController=new AbortController();saving=true;
      const signal=downloadController.signal;const total=list.reduce((n,c)=>n+c.total_verses,0);let done=0;
      try{const cache=await caches.open(CACHE);
        for(const ch of list)for(const ay of ch.verses){
          if(signal.aborted)throw Error();const url=source(folder,ch.id,ay.id);
          if(!(await cache.match(url))){
            const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error();
            const blob=await r.blob();if(blob.size<1000||!r.headers.get('Content-Type')?.includes('audio'))throw Error();
            await cache.put(url,new Response(blob,{headers:{'Content-Type':'audio/mpeg','Content-Length':String(blob.size)}}));
          }
          message.textContent='حفظ التلاوة '+ar(++done)+' / '+ar(total);
        }
        message.textContent='اكتمل حفظ التلاوة على الجهاز.';
      }catch{message.textContent='توقّف التنزيل. يمكنك إكماله من الملفات المحفوظة.'}finally{saving=false;await report()}
    }
    detail.append(row(button('حفظ هذه السورة',()=>download([chapter])),button('حفظ الجزء لهذا القارئ',()=>download(chapters)),button('إيقاف التنزيل',()=>downloadController?.abort())),readiness);
    main.append(row(surahLabel,button('🌿 بستان الأخلاق',garden)),number,reciterMeta,verse,row(progressBar,timeLabel),
      row(button('السابقة',()=>chooseStep(-1)),play,pauseBtn,button('التالية',()=>chooseStep(1))),
      row(button('إخفاء / إظهار الآية',()=>{hidden=!hidden;paint()}),retryBtn),detail,message,el('small','النصّ العثماني من موسوعة القرآن الكريم · التلاوات من EveryAyah'));
    if(ctx.child==='hamza'){
      const planButton=button('رحلتي الشهرية مع القرآن',()=>{cleanup();monthlyLesson({main,chapters,reciters,cacheName:CACHE,source,button,el,row,reader,volume:ctx.volume??1})});
      main.insertBefore(row(planButton),main.children[1]);
    }
    surah.onchange=()=>{halt();chapter=chapters.find(c=>c.id===Number(surah.value));index=0;updateRange();paint();report();try{localStorage.setItem('juz-last-'+ctx.child,chapter.id)}catch{}};
    rec.onchange=()=>{halt();paint();report()};
    from.onchange=()=>{halt();if(+to.value<+from.value)to.value=from.value;index=+from.value-1;paint()};
    to.onchange=()=>{halt();if(+from.value>+to.value)from.value=to.value;index=+from.value-1;paint()};
    speed.onchange=()=>{audio.playbackRate=+speed.value};paint();report();
  }
  reader();
}
