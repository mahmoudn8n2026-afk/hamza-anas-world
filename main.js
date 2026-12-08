import {arabicLessons} from './arabic-lessons.js';
import {englishLessons} from './english-lessons.js';
import {writingStudio} from './writing-studio.js';
import {drawingStudio} from './drawing-studio.js';
import {mathLessons} from './math-lessons.js';
import {playHamza} from './hamza.js';
import {playAnas} from './anas.js';
import {playQuran} from './quran.js';
import {getProfile,getLevel,recordAttempt,award,trackSeconds,showParent} from './parent.js';
import {speak,setVoiceVolume,stopVoice} from './voice.js';
const stage=document.querySelector('#stage'),names={anas:'أنس',hamza:'حمزة'};
const worlds={hamza:['محطة الفضاء','درب الغابة','أعماق البحر','مدينة المكعبات','مختبر الفراشات','مطار الريح','جزيرة الخرائط','عيادة الأرنب','وادي الحفريات','قمة الجبل','حديقة الشتلات','ورشة العربة'],anas:['حديقة الزهور','بستان التفاح','شاطئ الأصداف','مطبخ الكعك','محطة القطار','غابة الطيور','موكب الطبول','مرسم الألوان','بيت النحل','يوم المطر','قارب الورق','مرصد النجوم']};
const skills=['math','science','english','writing','science','english','arabic','arabic','science','math','math','writing'];
const labels={arabic:'📚 العربية',english:'🔤 English',math:'➗ Math',science:'🔬 Science',writing:'✍️ الكتابة',drawing:'🎨 الرسم والتلوين'};
let child='',place=0,active=false,elapsed=0,generation=0,sessionStart=0;
function button(label,action,cls=''){const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=action;return b}
function row(cls){const r=document.createElement('div');r.className=cls;stage.append(r);return r}
function image(c,i,cls=''){const im=new Image();im.src='heroes/'+c+'-'+i+'.webp';im.alt=names[c];im.className=cls;return im}
function tick(){const now=Date.now();if(active&&child&&!document.hidden){const seconds=Math.floor(Math.min(6000,now-elapsed)/1000);if(seconds>0){trackSeconds(child,seconds);elapsed+=seconds*1000}}else elapsed=now}
function clear(){tick();generation++;active=false;stopVoice();stage.replaceChildren();scrollTo(0,0)}
function title(t){const h=document.createElement('h1');h.textContent=t;stage.append(h)}
function picker(){clear();child='';title('مِينْ هَيِبْدَأ الْمُغَامَرَة؟');const r=row('profiles');for(const c of ['hamza','anas']){const b=button('',()=>{child=c;place=Math.max(0,Math.min(11,Number(localStorage.getItem('place-'+c))||0));sessionStart=Date.now();map();speak('أهلاً يا '+names[c],'ar')},'portrait');const t=document.createElement('strong');t.textContent=names[c];b.append(image(c,c==='anas'?0:1),t);r.append(b)}}
function heroStage(){
  const box=row('hero-playground');
  const track=document.createElement('div');track.className='hero-track';
  const mover=document.createElement('div');mover.className='hero-mover walk';mover.setAttribute('role','button');mover.setAttribute('tabindex','0');mover.setAttribute('aria-label','حرّك الشخصية');
  const badge=document.createElement('span');badge.className='hero-badge';badge.textContent='✨';
  const shadow=document.createElement('div');shadow.className='hero-shadow';
  const img=image(child,place,'hero');
  mover.append(badge,img,shadow);track.append(mover);box.append(track);
  const trigger=(cls,emoji)=>{
    mover.classList.remove('walk','jump','dance','float','show-badge');
    void mover.offsetWidth;
    badge.textContent=emoji;
    mover.classList.add(cls,'show-badge');
    if(cls==='jump'||cls==='dance'){
      setTimeout(()=>{if(mover.isConnected){mover.classList.remove('jump','dance','show-badge');mover.classList.add('walk')}},cls==='jump'?700:2200);
    }
  };
  mover.onclick=()=>{trigger('jump','🌟');speak('أهلاً يا '+names[child],'ar')};
  mover.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mover.click()}};
  const ctrls=document.createElement('div');ctrls.className='hero-controls';
  ctrls.append(
    button('🚶 يمشي',()=>trigger('walk','🌿')),
    button('⬆️ ينط',()=>trigger('jump','⭐')),
    button('✨ يطير ويطلع وينزل',()=>trigger('float','🎈')),
    button('💃 يفرح',()=>trigger('dance','🎉'))
  );
  box.append(ctrls);
}
const lessonCards=[
  ['arabic','📚 العربية','الحروف والحركات والكلمات'],
  ['english','🔤 English','Phonics, Letters & Reading'],
  ['math','➗ Math','1 2 3 · Counting & Adding'],
  ['science','🔬 Science','استكشاف الطبيعة والعلوم'],
  ['writing','✍️ الكتابة','تتبع المسارات وكتابة الحروف'],
  ['drawing','🎨 الرسم والتلوين','رسم حر وتلوين موجّه']
];
function map(){clear();const p=getProfile(child);setVoiceVolume(p.volume);document.body.classList.toggle('still',!!p.reducedMotion);title('عَالَمُ '+names[child]);heroStage();if(child==='hamza'){const week=['english','arabic','writing','math','quran','science','writing'];const today=new Date().getDay();const subject=week[(today+6)%7],namesAr={english:'English',arabic:'العربية',writing:'الكتابة',math:'Math',quran:'القرآن والأذكار',science:'Science'};let daily=row('daily-adventure section-card');const badge=document.createElement('span');badge.className='section-tag';badge.textContent='⭐ خطوة اليوم المقترحة';daily.append(badge,button('ابدأ مغامرة اليوم · '+namesAr[subject],()=>start(subject),'primary'));const note=document.createElement('p');note.textContent='جولة قصيرة منظمة: مراجعة، مهارة اليوم، ثم ختام هادئ.';daily.append(note)}else{let r=row('buttons');r.append(button('نلعب في '+worlds[child][place],()=>start(place),'primary'),button('🎨 الرسم والتلوين',()=>start('drawing')))}if(p.decorations.length){let gifts=row('caption');gifts.textContent='حديقتي '+p.decorations.slice(-12).join(' ')}if(child==='hamza'){let shell=row('lessons-main section-card');let heading=document.createElement('h2');heading.textContent='دُرُوسِي';shell.append(heading);let choices=document.createElement('div');choices.className='lessons-grid';shell.append(choices);lessonCards.forEach(([k,t,sub])=>{const b=button('',()=>start(k),'lesson-card');const st=document.createElement('strong');st.textContent=t;const sm=document.createElement('small');sm.textContent=sub;b.append(st,sm);choices.append(b)})}let extras=row('section-card');const eh=document.createElement('h2');eh.textContent='القرآن واللعب والراحة';extras.append(eh);const er=document.createElement('div');er.className='buttons';er.append(button('📖 القرآن والأذكار',()=>start('quran')),button('🌙 ركن الهدوء',()=>start('calm')),button('🤝 نلعب سوا',()=>start('together')));extras.append(er);if(child==='hamza'){const drawer=document.createElement('details');drawer.className='worlds-drawer';const sum=document.createElement('summary');sum.textContent='🗺️ خريطة العوالم الاثني عشر (اختر عالمًا)';const deck=document.createElement('div');deck.className='trail';worlds[child].forEach((name,i)=>{let b=button('',()=>{place=i;localStorage.setItem('place-'+child,i);start(skills[i])},'place');b.append(image(child,i),document.createTextNode(name));deck.append(b)});drawer.append(sum,deck);stage.append(drawer)}else{const deck=row('trail');worlds[child].forEach((name,i)=>{let b=button('',()=>{place=i;localStorage.setItem('place-'+child,i);start(i)},'place');b.append(image(child,i),document.createTextNode(name));deck.append(b)});}}
function rest(){clear();title('وَقْتُ الرَّاحَةِ');stage.append(image(child,place,'hero'));row('buttons').append(button('نرجع للبيت',picker))}
function start(id){clear();let p=getProfile(child),hour=new Date().getHours();if(p.spentToday>=p.minutes*60||(p.hours&&(hour<p.hours[0]||hour>=p.hours[1])))return rest();if(p.disabled?.includes(typeof id==='number'?'explore':id)){title('النشاط مغلق من إعدادات الأهل');row('buttons').append(button('العودة',map));return}
active=true;elapsed=Date.now();const token=generation,panel=row('panel');const comp=image(child,place,'companion');comp.onclick=()=>{comp.classList.remove('bounce');void comp.offsetWidth;comp.classList.add('bounce');setTimeout(()=>comp.classList.remove('bounce'),400)};panel.append(comp);let root=document.createElement('div');panel.append(root);
let ctx={root,child,home:map,attempt:ok=>recordAttempt(child,typeof id==='number'?'explore':id,ok),mic:p.mic,onlineSpeech:p.onlineSpeech===true,level:getLevel(child,typeof id==='number'?'explore':String(id)),speak,win:(message)=>{if(token!==generation)return;award(child,typeof id==='number'?'explore':String(id),message);clear();title('أَحْسَنْتَ يَا '+names[child]);stage.append(image(child,place,'hero'));if(message){let line=document.createElement('p');line.className='caption';line.textContent=message;stage.append(line)}row('buttons').append(button('مغامرة تانية',map,'primary'),button('نرتاح',rest))}};
if(id==='quran')playQuran(ctx);else if(child==='anas'||id==='calm'||id==='together')playAnas(ctx,id);else if(id==='arabic')arabicLessons(ctx);else if(id==='english')englishLessons(ctx);else if(id==='writing')writingStudio(ctx);else if(id==='drawing')drawingStudio(ctx);else if(id==='math')mathLessons(ctx);else playHamza(ctx,id)}
setInterval(()=>{tick();if(active){let p=getProfile(child);if(p.spentToday>=p.minutes*60||Date.now()-sessionStart>(child==='anas'?10:15)*60000)rest()}},5000);
document.querySelector('#home').onclick=()=>active?map():picker();
document.querySelector('#parent').onclick=()=>{clear();showParent({root:stage,home:picker,speak})};
picker();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})})}).catch(()=>{});
