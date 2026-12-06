const $=id=>document.getElementById(id);
const TODAY=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const STORE='habit-tracker-v1';
let data;try{data=JSON.parse(localStorage.getItem(STORE))}catch(e){}
if(!data||!Array.isArray(data.habits))data={habits:[{id:1,name:'Exercise',logs:{}},{id:2,name:'Read for 20 minutes',logs:{}},{id:3,name:'Drink enough water',logs:{}},{id:4,name:'Sleep on time',logs:{}}],nextId:5};
let selected=TODAY(),mode='week',editing=null;
const save=()=>localStorage.setItem(STORE,JSON.stringify(data));
const dateObj=s=>new Date(s+'T12:00:00');
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays=(s,n)=>{let d=dateObj(s);d.setDate(d.getDate()+n);return iso(d)};
const fmt=(s,opt={weekday:'short',day:'numeric',month:'short'})=>dateObj(s).toLocaleDateString('en-IN',opt);
const monthTitle=s=>dateObj(s).toLocaleDateString('en-IN',{month:'long',year:'numeric'});
const pct=(a,b)=>b?Math.round(a/b*100):0;
const doneCount=s=>data.habits.filter(h=>!!h.logs[s]).length;
const status=s=>{let n=doneCount(s);return n===0?'empty':n===data.habits.length&&data.habits.length?'full':'partial'};
const streak=h=>{let n=0,d=selected;while(h.logs[d]){n++;d=addDays(d,-1);if(n>1000)break}return n};
function render(){
  const n=doneCount(selected),total=data.habits.length,p=pct(n,total);
  $('todayLabel').textContent=fmt(TODAY(),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('progressPct').textContent=p+'%';$('progressCount').textContent=`${n} / ${total}`;$('progressBar').style.width=p+'%';
  $('progressMessage').textContent=total&&p===100?'Everything checked off. Nice work!':selected===TODAY()?'A little progress is still progress.':`Progress for ${fmt(selected)}.`;
  $('checklistTitle').textContent=selected===TODAY()?'Today':fmt(selected);
  $('weekTab').classList.toggle('active',mode==='week');$('monthTab').classList.toggle('active',mode==='month');
  $('weekCalendar').classList.toggle('hidden',mode!=='week');$('monthCalendar').classList.toggle('hidden',mode!=='month');
  $('periodTitle').textContent=monthTitle(selected);
  renderWeek();renderMonth();renderHabits();renderStats();
}
function renderWeek(){
 let d=dateObj(selected),start=new Date(d);start.setDate(d.getDate()-(d.getDay()+6)%7);
 $('weekCalendar').innerHTML=Array.from({length:7},(_,i)=>{let x=new Date(start);x.setDate(start.getDate()+i);let s=iso(x);return `<button class="day ${s===selected?'selected':''}" data-date="${s}"><div class="dow">${x.toLocaleDateString('en-IN',{weekday:'short'})}</div><div class="num">${x.getDate()}</div><i class="dot ${status(s)}"></i></button>`}).join('');
}
function renderMonth(){
 const d=dateObj(selected),year=d.getFullYear(),month=d.getMonth(),first=new Date(year,month,1),days=new Date(year,month+1,0).getDate(),offset=(first.getDay()+6)%7;
 $('monthCalendar').innerHTML=['M','T','W','T','F','S','S'].map(x=>`<div class="month-cell weekday">${x}</div>`).join('')+Array(offset).fill('<div></div>').join('')+Array.from({length:days},(_,i)=>{let s=iso(new Date(year,month,i+1));return `<button class="month-cell ${s===selected?'selected':''}" data-date="${s}">${i+1}<i class="dot ${status(s)}"></i></button>`}).join('');
}
function renderHabits(){
 $('emptyState').classList.toggle('hidden',data.habits.length>0);
 $('habitList').innerHTML=data.habits.map(h=>`<div class="habit-row"><input class="habit-check" type="checkbox" data-check="${h.id}" ${h.logs[selected]?'checked':''} aria-label="Mark ${escapeHtml(h.name)} complete"><span class="habit-name ${h.logs[selected]?'done':''}">${escapeHtml(h.name)}</span><span class="streak">🔥 ${streak(h)}</span><div class="row-actions"><button data-edit="${h.id}" aria-label="Edit habit">✎</button><button data-delete="${h.id}" aria-label="Delete habit">×</button></div></div>`).join('');
}
function renderStats(){
 const now=dateObj(selected),start=new Date(now);start.setDate(now.getDate()-(now.getDay()+6)%7);
 const week=Array.from({length:7},(_,i)=>{let d=new Date(start);d.setDate(start.getDate()+i);return iso(d)});
 const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),month=Array.from({length:days},(_,i)=>iso(new Date(now.getFullYear(),now.getMonth(),i+1)));
 const w=week.reduce((a,s)=>a+doneCount(s),0),m=month.reduce((a,s)=>a+doneCount(s),0),wt=week.length*data.habits.length,mt=month.length*data.habits.length;
 $('weeklyPct').textContent=pct(w,wt)+'%';$('weeklyCount').textContent=`${w} of ${wt} check-ins`;
 $('monthlyPct').textContent=pct(m,mt)+'%';$('monthlyCount').textContent=`${m} of ${mt} check-ins`;
 $('streakList').innerHTML=data.habits.length?data.habits.map(h=>`<div class="streak-line"><span>${escapeHtml(h.name)}</span><strong>🔥 ${streak(h)} days</strong></div>`).join(''):'<p class="muted small">Add a habit to start tracking streaks.</p>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
document.addEventListener('click',e=>{
 const date=e.target.closest('[data-date]');if(date){selected=date.dataset.date;render();return}
 const edit=e.target.closest('[data-edit]');if(edit){editing=Number(edit.dataset.edit);const h=data.habits.find(x=>x.id===editing);$('dialogTitle').textContent='Edit habit';$('habitName').value=h.name;$('habitDialog').showModal();return}
 const del=e.target.closest('[data-delete]');if(del&&confirm('Delete this habit and its history?')){data.habits=data.habits.filter(h=>h.id!==Number(del.dataset.delete));save();render()}
});
document.addEventListener('change',e=>{if(e.target.matches('[data-check]')){let h=data.habits.find(x=>x.id===Number(e.target.dataset.check));if(h){if(e.target.checked)h.logs[selected]=true;else delete h.logs[selected];save();render()}}});
$('weekTab').onclick=()=>{mode='week';render()};$('monthTab').onclick=()=>{mode='month';render()};
$('addOpen').onclick=()=>{editing=null;$('dialogTitle').textContent='Add a habit';$('habitName').value='';$('habitDialog').showModal();setTimeout(()=>$('habitName').focus(),100)};
$('closeDialog').onclick=$('cancelDialog').onclick=()=>$('habitDialog').close();
$('habitForm').addEventListener('submit',e=>{e.preventDefault();let name=$('habitName').value.trim();if(!name)return;if(editing){let h=data.habits.find(x=>x.id===editing);if(h)h.name=name}else{data.habits.push({id:data.nextId++,name,logs:{}})}save();$('habitDialog').close();render()});
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='habit-tracker-backup.json';a.click();URL.revokeObjectURL(url)};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();