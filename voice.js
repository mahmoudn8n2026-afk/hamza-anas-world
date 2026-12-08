let active = null;
let sequence = 0;
let volume = 0.8;
const speechPacks = {};
let objectUrl;
const utterances = globalThis.speechSynthesis;
const documented = fetch(new URL('./voice/index.json?v=4',import.meta.url))
  .then(response => response.ok ? response.json() : {}).catch(()=>({}));
export function setVoiceVolume(value) { volume = Math.max(0,Math.min(1, Number(value)||0)); }
export function stopVoice(){
  sequence++;
  if(active){ active.pause(); active=null; }
  if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null;}
  utterances?.cancel();
}
export function localVoice(lang){
  const language = lang.slice(0,2).toLowerCase();
  return utterances?.getVoices().find(voice =>
    voice.localService && voice.lang.slice(0,2).toLowerCase()===language);
}
export async function speak(text,lang='ar'){
  stopVoice();
  const id=sequence;
  if(!text || !volume) return false;
  const key=String(text).normalize('NFC').trim().toLowerCase().replace(/[.!?؟،]+$/g,'');
  const files=await documented;
  if(sequence!==id) return false;
  const overrideKey=lang.slice(0,2)+'/'+key;
  try{
    const override=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('family-clips-v2',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('clips',{keyPath:'id'});
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction('clips','readonly'),get=tx.objectStore('clips').get('override:'+overrideKey);
        get.onsuccess=()=>{resolve(get.result?.blob);db.close()};get.onerror=()=>{reject(get.error);db.close()};
      };
    });
    if(sequence!==id)return false;
    if(override){active=new Audio(objectUrl=URL.createObjectURL(override));active.volume=volume;await active.play();return true}
  }catch{}

  const path=files[lang.slice(0,2)+'/'+key];
  if(path){
    let source;
    if(Array.isArray(path)){
      try {
        const packName = lang.slice(0,2)==='ar'?'arabic':'english';
        speechPacks[packName] ||= fetch(new URL('./voice/'+packName+'.pack?v=4',import.meta.url)).then(r=>{
          if(!r.ok) throw Error('pack unavailable');
          return r.blob();
        }).catch(()=>{delete speechPacks[packName];return null});
        const pack=await speechPacks[packName];
        if(sequence!==id) return false;
        if(pack) source=objectUrl=URL.createObjectURL(pack.slice(path[0],path[0]+path[1],'audio/mpeg'));
      } catch {}
    }else source=new URL('./voice/'+path,import.meta.url);
    if(source){
    active = new Audio(source);
    active.volume=volume;
    try {await active.play();return true;} catch { if(sequence!==id)return false; }
    }
  }
  if(lang.slice(0,2).toLowerCase()==='ar') return false;
  const voice=localVoice(lang);
  if(!voice || !globalThis.SpeechSynthesisUtterance) return false;
  const line=new SpeechSynthesisUtterance(String(text));
  line.voice=voice;
  line.lang=voice.lang;
  line.rate=0.82;
  line.volume=volume;
  utterances.speak(line);
  return true;
}
