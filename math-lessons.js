const numerals = new Intl.NumberFormat('en-US',{useGrouping:false});
const ar = n => numerals.format(n);
const storageKey = 'hamza-math-lessons-v1';
const units = ['Counting 1–10 · العدّ حتى 10','Numbers 1–50 · ترتيب الأعداد','Add & Subtract · الجمع والطرح','Story Problems · مسائل القصة','Number Patterns · أنماط الأعداد'];
export function mathBank(){
  const count=[],order=[],calculate=[];
  const objects=['🍎','🌼','🐟','🦋','🐚','🍓','🐢','🪁','🌟','🚗'];
  for(let n=1;n<=10;n++){
    count.push({prompt:'عُدَّ الْأَشْيَاءَ',picture:objects[n-1].repeat(n),answer:n});
    count.push({prompt:'كَمْ إِصْبَعًا؟',picture:'☝️'.repeat(n),answer:n});
    count.push({prompt:'مَا الْعَدَدُ التَّالِي؟',picture:ar(n-1)+' ، □',answer:n});
    count.push({prompt:'مَا الْعَدَدُ السَّابِقُ؟',picture:'□ ، '+ar(n+1),answer:n});
    count.push({prompt:'أَيُّ عَدَدٍ أَصْغَرُ؟',picture:ar(n)+'   '+ar(n+2),answer:n});
    count.push({prompt:'كَمْ نُقْطَةً؟',picture:'●'.repeat(Math.min(n,5))+(n>5?'　'+'●'.repeat(n-5):''),answer:n});
  }
  for(let n=11;n<=40;n++){
    order.push({prompt:'أَكْمِلِ الْقِطَارَ',picture:[ar(n-1),'□',ar(n+1)].join(' ، '),answer:n});
    const a=n+10;
    order.push({prompt:'مَا الْعَدَدُ بَعْدَ هَذَا الْعَدَدِ؟',picture:ar(a-1)+' ، □',answer:a});
  }
  for(let a=1;a<=6;a++)for(let b=1;b<=5;b++){
    calculate.push({prompt:'كَمِ الْمَجْمُوعُ؟',picture:ar(a)+' + '+ar(b)+' = □',answer:a+b});
    calculate.push({prompt:'كَمْ يَتَبَقَّى؟',picture:ar(a+b)+' − '+ar(b)+' = □',answer:a});
  }
  const stories=[],patterns=[];
  const things=[['🍎','تُفَّاحَة'],['🐟','سَمَكَة'],['🌼','زَهْرَة'],['🚗','سَيَّارَة'],['⭐','نَجْمَة'],['🐚','صَدَفَة'],['🧸','دُمْيَة'],['🪁','طَائِرَة وَرَقِيَّة'],['🍪','قُرْص'],['🐞','دَعْسُوقَة']];
  // Distinct story problems use small quantities and explicit take/give language.
  for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let k=0;k<2;k++){
    const [icon,noun]=things[(a*3+b*2+k)%things.length];
    if(k===0&&a+b<=10)stories.push({prompt:'مَسْأَلَةُ الْقِصَّةِ: كَانَ مَعَهُ '+ar(a)+' مِنَ الْأَشْيَاءِ، وَأَخَذَ '+ar(b)+'. كَمْ أَصْبَحَ مَعَهُ؟',picture:ar(a)+' + '+ar(b)+' = ? · '+icon.repeat(a)+' '+icon.repeat(b),answer:a+b});
    if(k===1&&a+b<=10)stories.push({prompt:'مَسْأَلَةُ الْقِصَّةِ: فِي الْمَجْمُوعَةِ '+ar(a+b)+' مِنْ '+noun+'، أَخَذْنَا '+ar(b)+'. كَمْ بَقِيَ؟',picture:ar(a+b)+' − '+ar(b)+' = ? · '+icon.repeat(a+b)+' '+icon.repeat(b),answer:a});
  }
  for(let n=1;n<=50;n++){
    if(n<=49)patterns.push({prompt:'أَكْمِلِ الْعَدَّ بِخُطْوَةٍ وَاحِدَةٍ',picture:ar(n)+' ، □',answer:n+1});
    if(n>1)patterns.push({prompt:'اِبْحَثْ عَنِ الْعَدَدِ السَّابِقِ',picture:'□ ، '+ar(n),answer:n-1});
    if(n<=48)patterns.push({prompt:'أَكْمِلْ نَمَطَ الْقَفْزِ بِخُطْوَتَيْنِ',picture:ar(n)+' ، □',answer:n+2});
    if(n>2)patterns.push({prompt:'اِرْجِعْ خُطْوَتَيْنِ فِي النَّمَطِ',picture:'□ ، '+ar(n),answer:n-2});
  }
  return [count,order,calculate,stories,patterns];
}
export function mathLessons(ctx){
  let state;try{state=JSON.parse(localStorage.getItem(storageKey))}catch{}
  if(state?.version!==1||!state.answers)state={version:1,answers:{}};
  const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}};
  const bank=mathBank(),root=ctx.root;
  const put=(tag,text,parent=root)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  const action=(label,fn,parent=root)=>{const b=put('button',label,parent);b.onclick=fn;return b};
  function menu(){
    root.replaceChildren();put('h2','Math · 1 2 3');
    const grid=put('div','');grid.className='math-grid';
    units.forEach((name,u)=>{
      let done=bank[u].filter((_,i)=>state.answers[u+':'+i]?.done).length;
      const card=put('div','',grid);card.className='math-card';
      put('strong',name,card);
      const prog=put('small',ar(done)+' / '+ar(bank[u].length),card);prog.dir='ltr';
      const row=put('div','',card);row.className='buttons';
      action('ابدأ التمرين',()=>session(u,false),row);
      if(bank[u].some((_,i)=>state.answers[u+':'+i]?.done&&!state.answers[u+':'+i]?.independent))action('مراجعة',()=>session(u,true),row);
    });
  }
  function session(unit,review){
    const candidates=bank[unit].map((_,i)=>i);
    let pending=candidates.filter(i=>review?state.answers[unit+':'+i]?.done&&!state.answers[unit+':'+i]?.independent:!state.answers[unit+':'+i]?.done);
    if(!pending.length)pending=candidates;
    const queue=pending.slice(0,5);
    function question(pos){
      root.replaceChildren();
      if(pos===queue.length){put('h2','اِكْتَمَلَتِ الْخُطْوَةُ!');action('خريطة الدروس',menu);action('الاحتفال',()=>ctx.win('أنهيت جولة الأعداد'));return}
      const idx=queue[pos],q=bank[unit][idx],key=unit+':'+idx;
      put('h3',units[unit]+' · '+ar(pos+1)+' / '+ar(queue.length));put('h2',q.prompt);
      const picture=put('p',q.picture);picture.className='math-picture';picture.dir='ltr';
      const choices=put('div','');choices.className='buttons';choices.dir='ltr';
      const choiceset=[q.answer,q.answer===50?q.answer-2:q.answer+1,q.answer?q.answer-1:2];
      const k=(idx+unit)%3;let assisted=false,locked=false;
      const note=put('p','');note.setAttribute('aria-live','polite');
      for(let j=0;j<3;j++){const v=choiceset[(j+k)%3];action(ar(v),()=>{
        if(locked)return;const rec=state.answers[key]||{tries:0,independent:false,done:false};rec.tries++;state.answers[key]=rec;
        if(v!==q.answer){assisted=true;rec.independent=false;note.textContent='خُد وقتك وبُصّ تاني';save();return}
        locked=true;rec.done=true;rec.independent=!assisted;save();ctx.attempt?.(!assisted);note.textContent=assisted?'وصلت لها بالمحاولة!':'حلّيتها لوحدك!';
        for(const b of choices.children)b.disabled=true;
        action('نكمل',()=>question(pos+1));
      },choices)}
      action('العودة للدروس',menu);
    }
    question(0)
  }
  menu()
}
