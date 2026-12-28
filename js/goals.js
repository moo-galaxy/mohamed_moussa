(function(){
const KEY='goals2027',$=id=>document.getElementById(id);
let D=JSON.parse(JSON.stringify(window.GOALS_DATA)),open_=false,pass='',base=0,queue=Promise.resolve();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.updated>D.updated)D=s}catch(e){}
function ask(q,val,type){return new Promise(res=>{const d=$('dlg'),i=$('in');$('q').textContent=q;i.type=type||'text';i.value=val||'';i.hidden=type==='none';d.returnValue='';
 d.onclose=()=>res(d.returnValue==='ok'?(type==='none'?true:i.value.trim()):null);d.showModal()})}
async function api(body){const r=await fetch('/api/goals',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const j=await r.json().catch(()=>({}));return{status:r.status,data:j.data}}
const note=t=>ask(t,'','none');
const MSG={401:'باسورد غلط 😏 إيدك يا حبيبي، دي أهدافي أنا',429:'محاولات كتير، استنى ربع ساعة',404:'ملف api/goals.js مش مرفوع صح',500:'قاعدة البيانات لسه مش متظبطة في Vercel'};
function use(d){D=d;base=d.updated;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}render()}
async function load(){try{const r=await api();if(r.data)use(r.data)}catch(e){}}
async function auth(){if(open_)return true;const p=await ask('اكتب الباسورد يا معلم 🔐','','password');if(p===null)return false;
 let r;try{r=await api({password:p})}catch(e){await note('مفيش نت، جرّب تاني');return false}
 if(r.status!==200){await note(MSG[r.status]||'حصلت مشكلة، جرّب تاني');return false}
 pass=p;open_=true;
 // أول مرة: ارفع التعديلات اللي محفوظة على الجهاز ده
 if(!r.data){save();await queue;return false}
 const stale=base!==r.data.updated;use(r.data);
 if(stale){await note('حدّثتلك الأهداف لآخر نسخة، اعمل التعديل تاني');return false}return true}
function save(){render();queue=queue.then(async()=>{try{const r=await api({password:pass,data:D,base});
 if(r.status===200){base=D.updated=r.data.updated;localStorage.setItem(KEY,JSON.stringify(D));return}
 if(r.status===409){use(r.data);return note('جهاز تاني عدّل قبلك، جبتلك نسخته. اعمل تعديلك تاني')}
 note(MSG[r.status]||'التعديل متحفظش، جرّب تاني')}catch(e){note('التعديل متحفظش، اتأكد من النت واعمل refresh')}})}
const pct=g=>Math.min(1,g.items.filter(x=>x.done).length/(g.target||g.items.length||1));
function party(){for(let n=0;n<70;n++){const e=document.createElement('i');e.className='bit';e.style.left=Math.random()*100+'vw';e.style.background=['#F97316','#FB923C','#fff','#22c55e'][n%4];e.style.animationDelay=Math.random()*.6+'s';document.body.append(e);setTimeout(()=>e.remove(),3000)}}
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function btn(t,fn,label){const b=el('button',t);b.type='button';b.title=label||t;b.setAttribute('aria-label',b.title);b.onclick=async()=>{if(await auth())await fn()};return b}
function render(){$('grid').replaceChildren(...D.goals.map((g,gi)=>{const p=pct(g),c=el('article','', 'goal'+(p===1?' done':''));
 const t=el('div','','track'),f=el('i');f.style.width=p*100+'%';t.append(f);
 const ul=el('ul');g.items.forEach((it,i)=>{const li=el('li','',it.done?'ok':'');
  li.append(btn(it.done?'✅':'⬜',()=>{const was=pct(g);it.done=!it.done;save();if(was<1&&pct(g)===1)party()},'علّم خلصت'),el('span',it.t),
  btn('✏️',async()=>{const v=await ask('عدّل الاسم',it.t);if(v){it.t=v;save()}},'تعديل'),btn('✖',async()=>{if(await ask('تمسح "'+it.t+'"؟','','none')){g.items.splice(i,1);save()}},'مسح'));ul.append(li)});
 for(let i=g.items.length;i<g.target;i++)ul.append(el('li','مكان فاضي لـ'+g.unit+' رقم '+(i+1),'empty'));
 const tools=el('div','','tools');
 tools.append(btn('➕ ضيف '+g.unit,async()=>{const v=await ask('اسم الـ'+g.unit+' إيه؟');if(v){g.items.push({t:v,done:false});save()}}),
  btn('✏️ عدّل الهدف',async()=>{const v=await ask('الهدف',g.title);if(!v)return;const j=await ask('الإفيه بتاعه',g.joke),n=await ask('العدد المطلوب',g.target,'number');g.title=v;if(j!==null)g.joke=j;if(+n>0)g.target=Math.min(100,Math.round(+n));save()}),
  btn('🗑️',async()=>{if(await ask('تمسح الهدف كله؟ متأكد ولا كسل؟','','none')){D.goals.splice(gi,1);save()}},'امسح الهدف'));
 c.append(el('h3',g.icon+' '+g.title),el('p',g.joke,'s'),t,el('small',g.items.filter(x=>x.done).length+' من '+g.target+(p===1?' 🏆 عاش!':'')),ul,tools);return c}));
 const a=D.goals.length?D.goals.reduce((s,g)=>s+pct(g),0)/D.goals.length:0;$('all').style.width=a*100+'%';
 $('mood').textContent=Math.floor(a*100)+'% — '+(a===0?'لسه بنسخّن.. من سنة 2019 😅':a<.3?'بداية حلوة، متختفيش بقى':a<.7?'إيه ده! إنت بتتكلم بجد؟':a<1?'قربت يا وحش، متبوظهاش':'إنت مين وعملت إيه في محمد؟ 🏆');
 $('lock').textContent=open_?'🔓 اقفل التعديل':'🔒 افتح التعديل'}
$('lock').onclick=()=>{if(open_){open_=false,pass='',base=0,queue=Promise.resolve();render()}else auth()};
$('add').onclick=async()=>{if(!await auth())return;const v=await ask('الهدف الجديد إيه؟');if(!v)return;const n=await ask('محتاج كام خطوة أو مرة؟',1,'number');D.goals.push({icon:'🎯',title:v,joke:'هدف جديد.. ربنا يستر',target:Math.min(100,Math.max(1,Math.round(+n)||1)),unit:'خطوة',items:[]});save()};
$('pick').onclick=()=>{const l=D.goals.filter(g=>pct(g)<1);if(!l.length)return ask('مفيش حاجة تتدبّس فيها، خلصت كله 👑','','none');const g=l[Math.random()*l.length|0],n=g.items.find(x=>!x.done);ask('النهارده عليك: '+g.icon+' '+(n?n.t:g.title)+' — ومفيش "بكرة" 👀','','none')};
const days=Math.ceil((new Date(2028,0,1)-Math.max(Date.now(),+new Date(2027,0,1)))/864e5);
$('days').textContent=Date.now()<+new Date(2027,0,1)?'⏳ السنة لسه مبدأتش، استمتع بآخر أيام الأنتخة':'⏳ فاضل '+Math.max(0,days)+' يوم على آخر السنة';
render();load()})();
