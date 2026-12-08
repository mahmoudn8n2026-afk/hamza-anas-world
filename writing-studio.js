import groups from './writing-paths.js';
import {scoreWriting} from './writing-score.js';
const svgns='http://www.w3.org/2000/svg',labels={arabic:'العربية',upper:'ABC',lower:'abc',digits:'123',indic:'١٢٣'};
const style=`
.ws{margin:auto;max-width:40rem;width:100%;color:#173e40;text-align:center}.ws h2{margin:.3rem}.ws-tools,.ws-foot{display:flex;gap:.4rem;justify-content:center;align-items:center;flex-wrap:wrap;margin:.45rem 0}.ws button,.ws select{width:auto;min-width:48px;min-height:48px;border-radius:1rem;padding:.5rem .8rem;font:inherit;color:#164847;background:#fff9e9;border:2px solid #b4d2c5;cursor:pointer}.ws button:disabled{opacity:.5}.ws button[aria-pressed=true]{background:#165b55;color:white}.ws-board{margin:auto;width:min(100%,42vh,380px);min-width:min(100%,230px);aspect-ratio:1;position:relative;background:#fffcf0;border:3px solid #d3b178;border-radius:20px;overflow:hidden;touch-action:none}.ws-board>svg,.ws-board>canvas{width:100%;height:100%;inset:0;position:absolute;touch-action:none}.ws-status{min-height:1.6em;margin:.3rem}.ws-model{font-size:1.2rem;color:#395c56}.ws .ws-finish{background:#156354;color:white}.ws-free{transition:opacity .25s}@media(prefers-reduced-motion:reduce){.ws-free{transition:none}}
`;
function node(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n}
function svg(tag,attrs){const e=document.createElementNS(svgns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
export function writingStudio(ctx){
 const child=ctx.child||'hamza',key='brothers.writing.studio.'+child;
 let saved;try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{saved={}}
 saved.best??={};
 let group=groups[saved.group]?saved.group:'arabic',index=Math.max(0,Math.min(groups[group].length-1,Number(saved.index)||0)),mode='guide',vowel='',model=[],paths=[],strokes=[],active=null,frame=0,verified=false;
 const box=node('section');box.className='ws';box.dir='rtl';const css=node('style',style);box.append(css,node('h2','مَرْسَمُ الْحُرُوفِ'));
 const root=ctx.root;root.replaceChildren(box);
 const speak=text=>ctx.speak?.(text,'ar');
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(saved))}catch{}};
 function row(cls){let r=node('div');r.className=cls;box.append(r);return r}
 const tools=row('ws-tools'),alphabet=node('select'),glyph=node('select'),haraka=node('select');
 for(const [k,v] of Object.entries(labels))alphabet.add(new Option(v,k));
 for(const [k,v] of [['','بدون حركة'],['َ','فتحة'],['ُ','ضمة'],['ِ','كسرة']])haraka.add(new Option(v,k));
 for(const [el,title] of [[alphabet,'مجموعة الكتابة'],[glyph,'اختر الحرف أو الرقم'],[haraka,'حركة الحرف']]){el.setAttribute('aria-label',title);tools.append(el)}
 alphabet.value=group;
 const caption=node('div');caption.className='ws-model';box.append(caption);
 const board=node('div');board.className='ws-board';box.append(board);
 const guide=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'});board.append(guide);
 const c=node('canvas');c.width=600;c.height=600;c.setAttribute('aria-label','لوحة الكتابة باللمس أو القلم');board.append(c);
 const pen=c.getContext('2d');pen.scale(6,6);pen.lineCap='round';pen.lineJoin='round';pen.lineWidth=3.5;pen.strokeStyle=pen.fillStyle='#195d62';
 const status=node('p');status.className='ws-status';status.setAttribute('aria-live','polite');box.append(status);
 const modes=row('ws-tools'),actions=row('ws-foot');
 function button(r,text,fn){const b=node('button',text);b.type='button';b.onclick=fn;r.append(b);return b}
 const guideBtn=button(modes,'تتبّع المسار',()=>setMode('guide')),freeBtn=button(modes,'اكتب وحدك',()=>setMode('free')),replay=button(modes,'▶ شاهد الحركة',demo);
 button(actions,'امسح',()=>{resetInk();instruction()});button(actions,'تحقّق',check);
 const next=button(actions,'الحرف التالي',()=>{index=(index+1)%groups[group].length;glyph.value=String(index);mode='guide';render()});
 const finish=button(actions,'أكملتُ المحاولة',()=>ctx.win?.('أَحْسَنْتَ الْمُحَاوَلَةَ!'));finish.className='ws-finish';
 function resetInk(){active=null;strokes=[];verified=false;finish.disabled=true;pen.clearRect(0,0,100,100)}
 function instruction(){status.textContent=mode==='guide'?'ابدأ من النقطة الملوّنة واتبع حركة القلم.':'حاول كتابة الرمز من الذاكرة.'}
 function setMode(value){mode=value;render()}
 function populate(){glyph.replaceChildren();groups[group].forEach(({char},i)=>glyph.add(new Option(char,String(i))));glyph.value=String(index);haraka.hidden=group!=='arabic'}
 alphabet.onchange=()=>{group=alphabet.value;index=0;vowel='';haraka.value='';mode='guide';populate();render()};
 glyph.onchange=()=>{index=Number(glyph.value);mode='guide';render()};haraka.onchange=()=>{vowel=haraka.value;render()};
 let nib;
 function render(){
  cancelAnimationFrame(frame);resetInk();guide.replaceChildren();
  guide.append(svg('path',{d:'M6 69H94',stroke:'#c9cbb8','stroke-width':'.6','stroke-dasharray':'2 2'}));
  const {char,strokes:base}=groups[group][index],marks=group==='arabic'?vowel:'';
  const extra={'َ':'M58 8L46 13','ُ':'M50 8Q55 1 58 5Q61 11 48 14','ِ':'M58 92L45 97'};
  const curves=marks?[...base,extra[marks]]:base;
  const id=group+'/'+char+marks,best=saved.best[id]?.[mode]||0;
  caption.textContent=(mode==='free'?'اكتب من الذاكرة':'تدرّب على')+'  '+char+marks+(best?'   '+ '★'.repeat(best):'');
  paths=curves.map(d=>{const path=svg('path',{d,fill:'none',stroke:mode==='guide'?'#c4d9c7':'transparent','stroke-width':'4.5','stroke-linecap':'round','stroke-linejoin':'round'});guide.append(path);return path});
  model=paths.map(p=>{let len=p.getTotalLength(),n=Math.max(1,Math.ceil(len/2));return Array.from({length:n+1},(_,j)=>p.getPointAtLength(len*j/n))});
  nib=svg('circle',{r:2.8,fill:'#df773e'});guide.append(nib);setNib(model[0][0]);nib.style.visibility=mode==='guide'?'visible':'hidden';
  replay.disabled=mode==='free';guideBtn.setAttribute('aria-pressed',mode==='guide');freeBtn.setAttribute('aria-pressed',mode==='free');
  saved.group=group;saved.index=index;save();instruction();
 }
 function setNib(p){nib.setAttribute('cx',p.x);nib.setAttribute('cy',p.y)}
 function demo(){
  if(mode!=='guide')return;
  cancelAnimationFrame(frame);const start=performance.now(),lengths=paths.map(p=>Math.max(14,p.getTotalLength())),total=lengths.reduce((a,b)=>a+b,0);
  function tick(now){if(!box.isConnected)return;let t=(now-start)*.04;if(t>total){setNib(model[0][0]);return}
   let k=0;while(k<lengths.length-1&&t>lengths[k])t-=lengths[k++];
   setNib(paths[k].getPointAtLength(paths[k].getTotalLength()*t/lengths[k]));frame=requestAnimationFrame(tick);
  }frame=requestAnimationFrame(tick)
 }
 function coords(e){const b=c.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width*100,y:(e.clientY-b.top)/b.height*100}}
 c.onpointerdown=e=>{if(active!==null||e.button!==0)return;active=e.pointerId;c.setPointerCapture(active);const p=coords(e);strokes.push([p]);pen.beginPath();pen.arc(p.x,p.y,1.75,0,Math.PI*2);pen.fill();verified=false;finish.disabled=true;cancelAnimationFrame(frame)};
 c.onpointermove=e=>{if(e.pointerId!==active)return;const line=strokes.at(-1),last=line.at(-1),p=coords(e);if(Math.hypot(p.x-last.x,p.y-last.y)<.4)return;line.push(p);pen.beginPath();pen.moveTo(last.x,last.y);pen.lineTo(p.x,p.y);pen.stroke()};
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(e.pointerId!==active)return;active=null;if(mode==='guide')setNib(model[Math.min(strokes.length,model.length-1)][0])};
 function check(){
  if(!strokes.length){status.textContent='جرّب أول خط بإصبعك.';return}
  const result=scoreWriting(model,strokes),{char}=groups[group][index],id=group+'/'+char+(group==='arabic'?vowel:'');
  const msg=result.coverage<.60?'جميل! حاول الوصول إلى بقية أجزاء الشكل.':result.precision<.60?'حاول تقريب القلم من المسار.':result.flow<.64?'شاهد حركة القلم ثم جرّب نفس الاتجاه.':'جميل! أكملت شكل الرمز.';
  status.textContent='★'.repeat(result.stars)+'  '+msg;speak(msg);
  if(!verified){const stats=saved.best[id]??={};stats[mode]=Math.max(stats[mode]||0,result.stars);stats.attempts=(stats.attempts||0)+1;save();ctx.attempt?.(result.stars>1);verified=true}
  finish.disabled=false;
 }
 populate();render();
}
