import {speak} from './voice.js';
const reviewKey='family-voice-review-v1';
function progress(){try{return JSON.parse(localStorage.getItem(reviewKey))||{}}catch{return {}}}
export async function voiceReview(root){
 const catalog=await fetch('./voice/index.json').then(r=>r.json()),keys=Object.keys(catalog).sort(),flags=progress();
 root.replaceChildren();const title=document.createElement('h3');title.textContent='مراجعة الأصوات · '+keys.length+' عنصر';root.append(title);
 const q=document.createElement('input');q.placeholder='ابحث عن كلمة أو حرف';q.setAttribute('aria-label','البحث في الأصوات');root.append(q);
 const exportButton=document.createElement('button');exportButton.textContent='تصدير المطلوب إصلاحه CSV';root.append(exportButton);
 exportButton.onclick=()=>{const rows=[['language','text','status','comment'],...keys.filter(k=>flags[k]==='needs-fix').map(k=>[k.slice(0,2),k.slice(3),'needs-fix',''])];let csv='\ufeff'+rows.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n');let url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));let a=document.createElement('a');a.href=url;a.download='voice-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)};
 const list=document.createElement('div');root.append(list);let offset=0;
 const status=document.createElement('p');root.append(status);
 function draw(){list.replaceChildren();let matching=keys.filter(k=>k.includes(q.value.trim().toLowerCase()));for(const k of matching.slice(offset,offset+25)){
   let row=document.createElement('div');row.className='voice-item';const name=document.createElement('b');name.textContent=k+' · '+(flags[k]||'للمراجعة');row.append(name);
   function button(label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;row.append(b)}
   button('▶',()=>speak(k.slice(3),k.slice(0,2)));button('✓ مناسب',()=>{flags[k]='ok';localStorage.setItem(reviewKey,JSON.stringify(flags));draw()});button('يحتاج تصحيح',()=>{flags[k]='needs-fix';localStorage.setItem(reviewKey,JSON.stringify(flags));draw()});
   button('🎙 تسجيل بديل',async()=>{let stream,rec;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});let chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());try{let blob=new Blob(chunks,{type:rec.mimeType});const db=await new Promise((resolve,reject)=>{let req=indexedDB.open('family-clips-v2',1);req.onupgradeneeded=()=>req.result.createObjectStore('clips',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});await new Promise((resolve,reject)=>{let tx=db.transaction('clips','readwrite');tx.objectStore('clips').put({id:'override:'+k,blob});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close();flags[k]='ok';localStorage.setItem(reviewKey,JSON.stringify(flags));status.textContent='تم حفظ الصوت البديل';draw()}catch{status.textContent='تعذّر حفظ التسجيل'}};rec.start();status.textContent='جارٍ التسجيل لخمس ثوانٍ';setTimeout(()=>{if(rec.state==='recording')rec.stop()},5000)}catch{stream?.getTracks().forEach(t=>t.stop());status.textContent='الميكروفون غير متاح'}});list.append(row)
 }nav.textContent='';nav.append(Object.assign(document.createElement('button'),{textContent:'السابق',onclick:()=>{offset=Math.max(0,offset-25);draw()}}),document.createTextNode(' '+(offset+1)+'–'+Math.min(offset+25,matching.length)+' / '+matching.length+' '),Object.assign(document.createElement('button'),{textContent:'التالي',onclick:()=>{offset=Math.min(Math.max(0,matching.length-25),offset+25);draw()}}))}
 const nav=document.createElement('div');root.append(nav);q.oninput=()=>{offset=0;draw()};draw()
}
