// Each word begins with the lesson's short vowel. Shadda and final inflection stay attached to their letters.
export const stages=[
 {id:'fatha',name:'الْفَتْحَةُ',mark:'َ',sign:'فَتْحَة',words:[
 ['جَمَلٌ','🐪'],['سَمَكٌ','🐟'],['قَمَرٌ','🌙'],['حَجَرٌ','🪨'],['شَجَرَةٌ','🌳'],['زَهْرَةٌ','🌷'],['وَرْدَةٌ','🌹'],['تَمْرٌ','🌴'],['بَابٌ','🚪'],['تَاجٌ','👑'],['نَجْمٌ','⭐'],['شَمْسٌ','☀️'],['كَلْبٌ','🐕'],['يَدٌ','✋'],['قَلَمٌ','✏️'],['سَاعَةٌ','⏰'],['طَبْلٌ','🥁'],['عَلَمٌ','🏳️'],['سَلَّةٌ','🧺'],['مَلْعَبٌ','🏟️']]},
 {id:'damma',name:'الضَّمَّةُ',mark:'ُ',sign:'ضَمَّة',words:[
 ['دُبٌّ','🐻'],['كُرَةٌ','⚽'],['تُفَّاحَةٌ','🍎'],['بُرْتُقَالَةٌ','🍊'],['خُبْزٌ','🍞'],['عُصْفُورٌ','🐦'],['سُلَحْفَاةٌ','🐢'],['جُبْنٌ','🧀'],['صُنْدُوقٌ','📦'],['حُوتٌ','🐋'],['زُهُورٌ','💐'],['نُجُومٌ','🌟'],['بُيُوتٌ','🏘️'],['كُتُبٌ','📚'],['طُيُورٌ','🕊️'],['كُوبٌ','🥛'],['قُفَّازٌ','🧤'],['قُبَّعَةٌ','🎩'],['شُمُوعٌ','🕯️'],['نُقُودٌ','🪙']]},
 {id:'kasra',name:'الْكَسْرَةُ',mark:'ِ',sign:'كَسْرَة',words:[
 ['كِتَابٌ','📖'],['مِفْتَاحٌ','🔑'],['حِصَانٌ','🐎'],['فِيلٌ','🐘'],['دِيكٌ','🐓'],['قِطَّةٌ','🐈'],['قِرْدٌ','🐒'],['ذِئْبٌ','🐺'],['نِمْرٌ','🐅'],['جِسْرٌ','🌉'],['حِذَاءٌ','👞'],['مِلْعَقَةٌ','🥄'],['مِقَصٌّ','✂️'],['إِبْرَةٌ','🪡'],['مِصْبَاحٌ','💡'],['مِطْرَقَةٌ','🔨'],['مِنْشَارٌ','🪚'],['مِرْآةٌ','🪞'],['سِوَارٌ','📿'],['ثِيَابٌ','👕']]}
];
const glyphs=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
const names=['أَلِف','بَاء','تَاء','ثَاء','جِيم','حَاء','خَاء','دَال','ذَال','رَاء','زَاي','سِين','شِين','صَاد','ضَاد','طَاء','ظَاء','عَيْن','غَيْن','فَاء','قَاف','كَاف','لَام','مِيم','نُون','هَاء','وَاو','يَاء'];
export function graphemes(word){return word.match(/[ء-ي][\u064b-\u065f]*/gu)||[]}
export function syllable(letter,mark){return letter==='ا'?(mark==='ِ'?'إِ':mark==='ُ'?'أُ':'أَ'):letter+mark}
export function questions(stage){
 const syllables=glyphs.map((l,i)=>({id:stage.id+'.sound.'+i,type:'sound',answer:syllable(l,stage.mark),ref:l,voice:syllable(l,stage.mark),prompt:'اِبْحَثْ عَنْ حَرْفِ «'+names[i]+'» مَعَ '+stage.name.replace(/ُ$/,'ِ')+'.',choices:['َ','ِ','ُ'].map(m=>syllable(l,m))}));
 const beginnings=stage.words.map(([word,pic],i)=>{const first=graphemes(word)[0];return {id:stage.id+'.first.'+i,type:'first',features:wordFeatures(word),answer:first,ref:word,pic,voice:word,prompt:'بِأَيِّ صَوْتٍ تَبْدَأُ «'+word+'»؟',choices:[first,...glyphs.slice(i%8).filter(l=>l!==first[0]).slice(0,2).map(x=>x+stage.mark)]}});
 const readings=stage.words.map(([word,pic],i)=>{
  const cue=graphemes(word).map(x=>x[0]).join('');
  const alternatives=[5,11].map(offset=>stage.words[(i+offset)%stage.words.length][0]);
  return {id:stage.id+'.read.'+i,type:'read',features:wordFeatures(word),answer:word,ref:cue,pic,voice:word,prompt:'أَيُّ كَلِمَةٍ تُمَثِّلُ هٰذِهِ الصُّورَةَ؟',label:cue,choices:[word,...alternatives]}
 });
 const puzzles=stage.words.map(([word,pic],i)=>({id:stage.id+'.build.'+i,type:'build',features:wordFeatures(word),answer:word,ref:word,pic,voice:word,prompt:'رَتِّبْ حُرُوفَ «'+word+'».',pieces:graphemes(word)}));
 // Interleave listening, initial-sound identification, and assembly.
 const basic=beginnings.map((q,i)=>({q,i})).filter(({q})=>{const f=q.features;return f.harakat_present.length===1&&f.harakat_present[0]===stage.mark&&!f.has_madd&&!f.has_sukoon&&!f.has_tanween&&!f.has_shadda});const later=beginnings.map((q,i)=>({q,i})).filter(({i})=>!basic.some(x=>x.i===i));const result=[...syllables];for(const {i} of [...basic,...later])result.push(beginnings[i],readings[i],puzzles[i]);return result
}
export function newPlan(){return {v:2,active:0,stages:{}}}
export function stateFor(plan,id){return plan.stages[id]??={cards:{},turn:0}}
export function chooseNext(list,state){
 const due=list.filter(q=>{const c=state.cards[q.id];return c&&!c.passed&&c.after<=state.turn});
 if(due.length)return due.sort((a,b)=>state.cards[a.id].after-state.cards[b.id].after)[0];
 return list.find(q=>!state.cards[q.id])||list.find(q=>!state.cards[q.id]?.passed)||null
}
export function applyAnswer(q,state,independent){
 const c=state.cards[q.id]??={independent:0,assisted:0,passed:false,after:0};state.turn++;
 if(independent){c.independent++;c.passed=true}else{c.assisted++;c.passed=false;c.after=state.turn+2}return c
}

export function wordFeatures(word){const marks=[...word].filter(c=>/[َُِ]/u.test(c));return {harakat_present:[...new Set(marks)],has_madd:/آ|[َ]ا|[ُ]و|[ِ]ي/u.test(word),has_sukoon:word.includes("ْ"),has_tanween:/[ًٌٍ]/u.test(word),has_shadda:word.includes("ّ")}}
