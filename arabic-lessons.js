import {stages,questions,newPlan,stateFor,chooseNext,applyAnswer} from './arabic-lesson-bank.js';
const key='hamza.arabic.lessons.v1';
function getPlan(){try{const p=JSON.parse(localStorage.getItem(key));if(p?.v===1&&p.stages){p.active=p.active===1?2:p.active===2?1:p.active;p.v=2;localStorage.setItem(key,JSON.stringify(p));return p}if(p?.v===2&&p.stages)return p}catch{}return newPlan()}
function item(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el}
function action(box,text,onClick){const el=item('button',text);el.type='button';el.onclick=onClick;box.append(el);return el}
function shuffle(xs){let r=[...xs];for(let i=r.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function style(){if(document.getElementById('arabic-lesson-style'))return;const css=item('style',`.letter-garden{max-width:720px;text-align:center;margin:auto;color:inherit}.letter-garden h2{font-size:clamp(1.5rem,5vw,2.3rem);line-height:1.7;margin:.3em 0}.letter-garden nav,.letter-garden .arabic-options{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:.5rem}.letter-garden button{font:inherit;border:2px solid #87b7a6;background:#fffbed;color:#204a42;border-radius:18px;min-height:54px;padding:.35em .7em;cursor:pointer}.letter-garden button:disabled{opacity:.48}.letter-garden .arabic-options button{font-size:clamp(1.7rem,5vw,2.6rem);min-width:80px;min-height:80px}.letter-garden .picture{font-size:clamp(2.6rem,8vw,4.6rem);line-height:1.5}.letter-garden .slot{min-height:1.5em;font-size:2.3rem}.letter-garden progress{accent-color:#26715e;vertical-align:middle}.letter-garden small{display:block;font-size:.95rem;margin:.5rem}.letter-garden .say{min-height:2em}`);css.id='arabic-lesson-style';document.head.append(css)}
export function arabicLessons(ctx){
 style();const plan=getPlan(),root=ctx.root,wrap=item('section');wrap.className='letter-garden';wrap.dir='rtl';root.replaceChildren(wrap);
 const say=(text)=>ctx.speak?.(text,'ar');let selected=Math.max(0,Math.min(2,plan.active||0)),journalError=false,sprint=0;
 async function vocabulary(){
  wrap.replaceChildren(item('h2','مُفْرَدَاتِي الْمُصَوَّرَةُ · ٢٢٥ كَلِمَة'));
  let data;try{const r=await fetch('./content/arabic-words.json');if(!r.ok)throw Error();data=(await r.json()).words}catch{wrap.append(item('p','تعذّر فتح بطاقات الكلمات المحفوظة. افتح التطبيق مرة بالإنترنت لتنزيلها.'));action(wrap,'العودة للدروس',hub);return}
  let state={cursor:0,known:[]};try{state={...state,...JSON.parse(localStorage.getItem('hamza.arabic.vocabulary.v1')||'{}')}}catch{}
  let round=0,assisted=false;const queue=Array.from({length:5},(_,i)=>data[(state.cursor+i)%data.length]);
  function show(){wrap.replaceChildren();if(round>=queue.length){state.cursor=(state.cursor+queue.length)%data.length;try{localStorage.setItem('hamza.arabic.vocabulary.v1',JSON.stringify(state))}catch{}wrap.append(item('h2','أَحْسَنْتَ! أَكْمَلْتَ جَوْلَةَ الْمُفْرَدَاتِ'));wrap.append(item('p','كَلِمَاتٌ تَعَرَّفْتَ عَلَيْهَا: '+state.known.length));action(wrap,'جولة أخرى',vocabulary);action(wrap,'العودة للدروس',hub);return}
   const answer=queue[round],distractors=data.filter(x=>x.word!==answer.word).slice((state.cursor+round*17)%Math.max(1,data.length-2),(state.cursor+round*17)%Math.max(1,data.length-2)+2);const choices=[answer,...distractors];
   wrap.append(item('small','مُفْرَدَاتِي · '+(round+1)+' / ٥'));wrap.append(item('h2','اِسْمَعِ الْكَلِمَةَ وَاخْتَرْ صُورَتَهَا'));
   const prompt=item('div','👂');prompt.className='picture';wrap.append(prompt);const sayWord=()=>say(answer.audio.sourceKey.slice(3));action(wrap,'🔊 اسمع الكلمة',sayWord);sayWord();
   const options=item('nav');options.className='arabic-options';wrap.append(options);const note=item('p','');note.className='say';note.setAttribute('aria-live','polite');wrap.append(note);
   for(const option of choices.sort(()=>Math.random()-.5)){const b=action(options,option.emoji,()=>{if(option.word!==answer.word){assisted=true;note.textContent='خُذْ وَقْتَكَ، وَاسْمَعِ الْكَلِمَةَ مَرَّةً أُخْرَى.';return}note.textContent=answer.word+' · '+answer.meaning;if(!assisted){state.known=[...new Set([...state.known,answer.word])];ctx.attempt?.(true)}else ctx.attempt?.(false);assisted=false;action(wrap,'نكمل',()=>{round++;show()})});b.setAttribute('aria-label',option.meaning)}
   action(wrap,'العودة للدروس',hub)
  }show()
 }
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(plan))}catch{journalError=true}};
 function hub(){
  wrap.replaceChildren();wrap.append(item('h2','حَدِيقَةُ الْحَرَكَاتِ'));action(wrap,'🖼️ مفرداتي المصوّرة · ٢٢٥ كلمة',vocabulary);const box=item('div');box.className='arabic-options';wrap.append(box);
  stages.forEach((st,i)=>{const qs=questions(st),data=stateFor(plan,st.id);const count=qs.filter(q=>data.cards[q.id]?.passed).length;
   const b=action(box,st.name+' '+(count===qs.length?'🌳':i===plan.active?'🌿':'🌱'),()=>{selected=i;sprint=0;round()});
   const track=item('small',count+' / '+qs.length);b.append(track)
  });wrap.append(item('small','اِخْتَرْ أَيَّ دَرْسٍ. نَبْدَأُ عَادَةً بِالْفَتْحَةِ، ثُمَّ الضَّمَّةِ، ثُمَّ الْكَسْرَةِ.'));say('حَدِيقَةُ الْحَرَكَاتِ. اِخْتَرْ زَهْرَتَكَ.')
 }
 function round(){
  const st=stages[selected],qs=questions(st),data=stateFor(plan,st.id),next=chooseNext(qs,data),review=!next;
  const q=next||qs[Math.floor(Math.random()*qs.length)];let assisted=false,locked=false,index=0;
  wrap.replaceChildren();let count=qs.filter(x=>data.cards[x.id]?.passed).length;
  const heading=item('h2',q.prompt),picture=item('div',q.pic||q.ref);picture.className='picture';const slot=item('div');slot.className='slot';let opts=item('div');opts.className='arabic-options';const msg=item('p');msg.className='say';msg.setAttribute('aria-live','polite');const controls=item('nav'),bar=item('progress');bar.max=qs.length;bar.value=count;bar.setAttribute('aria-label','تقدّم درس '+st.name);
  wrap.append(item('small',st.name+' · '+(review?'مُرَاجَعَةٌ':count+' / '+qs.length)),bar,heading,picture,slot,opts,msg,controls);
  const replay=()=>say(q.type==='sound'?q.voice:q.type==='read'?q.prompt+' '+q.voice:q.prompt);replay();action(controls,'🔊 اسمع',replay);
  action(controls,'🌼 الدروس',hub);const help=action(controls,'🤝 نحلّها سوا',()=>{assisted=true;msg.textContent=q.type==='build'?'الحرف التالي هو '+q.pieces[index]:'الصوت المطلوب '+q.answer;say(msg.textContent)});
  function finish(){
   if(locked)return;locked=true;help.disabled=true;
   if(!review||!assisted)applyAnswer(q,data,!assisted);else{const c=data.cards[q.id];c.assisted++;c.passed=false;c.after=++data.turn+2}
   ctx.attempt?.(!assisted);const done=qs.every(x=>data.cards[x.id]?.passed);const firstIncomplete=stages.findIndex(st=>questions(st).some(card=>!plan.stages[st.id]?.cards[card.id]?.passed));plan.active=firstIncomplete<0?2:firstIncomplete;persist();sprint++;
   const total=qs.filter(x=>data.cards[x.id]?.passed).length;bar.value=total;opts.replaceChildren();controls.replaceChildren();
   msg.textContent=assisted?'حَلَلْنَاهَا مَعًا. سَنَرَاهَا مَرَّةً أُخْرَى.':'أَحْسَنْتَ يَا حَمْزَةُ!';say(msg.textContent);if(journalError)msg.append(item('small','تعذّر حفظ التقدم على الجهاز.'));
   if(done&&selected<2)action(controls,'الدرس التالي 🌷',()=>{selected++;sprint=0;round()});else if(!done)action(controls,'نكمّل 🌱',round);else action(controls,'نراجع 🌱',round);
   action(controls,'🌼 الدروس',hub);if(sprint>=3)action(controls,'هديتي 🎁',()=>ctx.win('أَنْهَيْتَ جَوْلَةَ الْحَرَكَاتِ!'))
  }
  const tiles=q.type==='build'?q.pieces:q.choices;
  shuffle(tiles).forEach(value=>{let b=action(opts,value,()=>{if(locked)return;const expected=q.type==='build'?q.pieces[index]:q.answer;
   if(value!==expected){assisted=true;msg.textContent='نُجَرِّبُ مَعًا. اِسْمَعِ الْكَلِمَةَ.';say(q.voice);if(q.type!=='build')b.disabled=true;return}
   if(q.type==='build'){b.disabled=true;slot.textContent+=value;index++;if(index===q.pieces.length)finish()}else finish()
  })})
 }
 hub()
}
