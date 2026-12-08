// The activity calls this explicitly on a user gesture. Cloud speech requires separate adult consent.
const databaseName = 'brothers-pronunciation-v1';
let database;
function db(){
  if(!database) database=new Promise((resolve,reject)=>{
    const open=indexedDB.open(databaseName,1);
    open.onupgradeneeded=()=>{const s=open.result.createObjectStore('attempts',{keyPath:'id'});s.createIndex('child','child');};
    open.onerror=()=>reject(open.error);open.onsuccess=()=>resolve(open.result);
  }).catch(error=>{database=null;throw error});
  return database;
}
async function transaction(mode,action){
  const handle=await db();
  return new Promise((resolve,reject)=>{
    const tx=handle.transaction('attempts',mode);
    const req=action(tx.objectStore('attempts'));
    tx.oncomplete=()=>resolve(req?.result);
    tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
}
export async function listAttempts(child){const list=await transaction('readonly',s=>s.index('child').getAll(child));return list.sort((a,b)=>b.time-a.time);}
export async function rateAttempt(id,rating){
 if(![1,2,3].includes(rating))throw Error('Invalid rating');
 await transaction('readwrite',s=>{const found=s.get(id);found.onsuccess=()=>{if(found.result)s.put({...found.result,rating})};return found});
}
export async function deleteAttempts(child){
 await transaction('readwrite',s=>{const req=s.index('child').openCursor(child);req.onsuccess=()=>{const cursor=req.result;if(cursor){cursor.delete();cursor.continue();}};return req});
}
export function compareSpeech(word,alternatives){
 const normalize=s=>String(s).toLowerCase().replace(/[^a-z ]/g,'').trim();
 const guesses=Array.from(alternatives||[]).filter(g=>normalize(g.transcript));
 if(!guesses.length)return 'uncertain';
 if(guesses.some(g=>normalize(g.transcript)===normalize(word)))return 'heard';
 return guesses[0].confidence>=0.8?'retry':'uncertain';
}
function add(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;}
export function pronunciationWidget(ctx,word,container){
 if(!ctx.mic)return ()=>{};
 const box=add(container,'section','');box.setAttribute('aria-label','تدريب على النطق');
 const bar=add(box,'div','');const status=add(box,'p','');status.setAttribute('aria-live','polite');
 let alive=true,stream,recorder,recognition,timer,audioUrl,busy=false;
 const buttons=[];const Child=ctx.child||'hamza';
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 function toggle(value){busy=value;buttons.forEach(e=>e.disabled=value)}
 function wrap(label,fn){const b=add(bar,'button',label);b.type='button';b.onclick=fn;buttons.push(b);return b;}
 function save(outcome,audio=null){
   const entry={id:crypto.randomUUID(),child:Child,word,time:Date.now(),outcome,rating:null,audio};
   transaction('readwrite',s=>s.put(entry)).catch(()=>{if(alive)status.textContent+=' • لم يُحفظ على الجهاز';});
 }
 function release(){stream?.getTracks().forEach(t=>t.stop());stream=undefined;}
 function clean(){alive=false;clearTimeout(timer);recognition?.abort();if(recorder?.state==='recording')recorder.stop();release();if(audioUrl)URL.revokeObjectURL(audioUrl);observer.disconnect();}
 const observer=new MutationObserver(()=>{if(!box.isConnected)clean()});observer.observe(document.body,{subtree:true,childList:true});
 if(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder){
   const recordButton=wrap('🎙 سجّل واسمع صوتك',async()=>{
    if(recorder?.state==='recording'){recorder.stop();return;}
    if(busy)return;
    toggle(true);
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!alive){release();return;}
      const chunks=[];recorder=new MediaRecorder(stream);
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>{
        clearTimeout(timer);release();if(!alive)return;toggle(false);recordButton.textContent='🎙 سجّل مرة أخرى';
        const blob=new Blob(chunks,{type:recorder.mimeType});if(!blob.size)return;
        if(audioUrl)URL.revokeObjectURL(audioUrl);box.querySelector('audio')?.remove();
        const player=add(box,'audio','');player.controls=true;player.src=audioUrl=URL.createObjectURL(blob);
        save('recorded',blob);status.textContent='اسمع محاولتك. يقدر بابا يقيّمها في لوحة الوالدين.';
      };
      recorder.start();recordButton.disabled=false;recordButton.textContent='⏹ إنهاء التسجيل';status.textContent='🔴 الميكروفون مفتوح';timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},6000);
    }catch{release();toggle(false);if(alive)status.textContent='تعذّر فتح الميكروفون. تقدر تكمّل اللعب.';}
   });
 }
 if(Recognition){
  const canLocal='processLocally' in Recognition.prototype && typeof Recognition.available==='function';
  if(canLocal||ctx.onlineSpeech===true)wrap('🎧 جرّب قراءة الكلمة',async()=>{
    if(busy)return;toggle(true);
    try{
      let local=false;
      if(canLocal){try{local=(await Recognition.available({langs:['en-US'],processLocally:true}))==='available';}catch{}}
      if(!alive)return;
      if(!local&&(!ctx.onlineSpeech||!navigator.onLine)){status.textContent='اسمع الكلمة وسجّل محاولتك على الجهاز.';toggle(false);return;}
      recognition=new Recognition();if(canLocal)recognition.processLocally=local;
      recognition.lang='en-US';recognition.maxAlternatives=3;recognition.continuous=false;
      let answered=false;
      recognition.onresult=e=>{if(!alive||answered)return;answered=true;const outcome=compareSpeech(word,e.results[e.resultIndex||0]);save(outcome);status.textContent={heard:'سمعت الكلمة! ⭐',retry:'نسمع الكلمة تاني ونجرب سوا.',uncertain:'الصوت ما كانش واضح. جرّب وقت ما تحب.'}[outcome];};
      recognition.onerror=()=>{if(alive&&!answered)status.textContent='نقدر نسمع الكلمة ونجرب مرة تانية.';};
      recognition.onend=()=>{clearTimeout(timer);if(alive){toggle(false);if(!answered&&status.textContent.startsWith('🔴'))status.textContent='نكمّل وقت ما تحب.';}};
      recognition.start();status.textContent=local?'🔴 استماع على الجهاز':'🔴 خدمة التعرّف على الصوت متصلة بالإنترنت';timer=setTimeout(()=>recognition?.stop(),8000);
    }catch{toggle(false);if(alive)status.textContent='نكمّل بالتسجيل والاستماع.';}
  });
 }
 return clean;
}
export async function replaceAttemptMetadata(child,rows){
 if(!['hamza','anas'].includes(child)||!Array.isArray(rows)||rows.length>5000)throw Error('Invalid attempts backup');
 const outcomes=['heard','retry','uncertain','recorded'];
 const wanted=new Map();
 for(const r of rows){
   if(!r||r.child!==child||typeof r.id!=='string'||r.id.length>128||!r.id||typeof r.word!=='string'||r.word.length>120||!Number.isFinite(r.time)||!outcomes.includes(r.outcome)||![null,1,2,3].includes(r.rating)||wanted.has(r.id))throw Error('Invalid attempt');
   wanted.set(r.id,{id:r.id,child,word:r.word,time:r.time,outcome:r.outcome,rating:r.rating});
 }
 await transaction('readwrite',s=>{
   const read=s.getAll();read.onsuccess=()=>{
     const existing=new Map(read.result.map(r=>[r.id,r]));
     for(const id of wanted.keys()){if(existing.has(id)&&existing.get(id).child!==child){s.transaction.abort();return;}}
     for(const old of read.result){if(old.child===child&&!wanted.has(old.id))s.delete(old.id);}
     for(const r of wanted.values())s.put({...r,audio:existing.get(r.id)?.audio||null});
   };return read;
 });
}
