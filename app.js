const $=id=>document.getElementById(id),KEY='habit-tracker-v1';
const EMOJIS=['🏋️','📚','💧','🌿','🚶','🧘','✍️','🎯','🎸','🛏️','🥗','💻'];
const TODAY=()=>iso(new Date()),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,date=s=>new Date(s+'T12:00:00');
const add=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return iso(d)},fmt=(s,o={day:'numeric',month:'short'})=>date(s).toLocaleDateString('en-IN',o),pct=(a,b)=>b?Math.round(a/b*100):0;
let store;try{store=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!store||!Array.isArray(store.habits))store={habits:[{id:1,name:'Exercise',logs:{},emoji:'🏋️',target:60},{id:2,name:'Read for 20 minutes',logs:{},emoji:'📚',target:60},{id:3,name:'Drink enough water',logs:{},emoji:'💧',target:60},{id:4,name:'Sleep on time',logs:{},emoji:'🌙',target:60}],nextId:5};
store.habits.forEach(h=>{h.emoji=h.emoji||'✳️';h.target=Number(h.target)||60;h.logs=h.logs||{}});
store.nextId=Math.max(store.nextId||1,...store.habits.map(h=>h.id+1));
let selected=TODAY(),monthCursor=date(TODAY()),view='today',editing=null,chosenEmoji='✳️';
function save(){localStorage.setItem(KEY,JSON.stringify(store))}
function reps(h){return Object.values(h.logs).filter(Boolean).length}
function streak(h){let d=TODAY(),n=0;if(!h.logs[d])d=add(d,-1);while(h.logs[d]){n++;d=add(d,-1);if(n>1000)break}return n}
function nextMilestone(h){let n=reps(h);return [5,10,20,30,45,60,100,150,200,300,500,1000].find(x=>x>n)||Math.ceil((n+1)/100)*100}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function status(s){let n=store.habits.filter(h=>h.logs[s]).length;return n===0?'empty':n===store.habits.length&&n?'full':'partial'}
function switchView(v){view=v;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===v));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('hidden',x.id!=='view-'+v));render()}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
function render(){let total=store.habits.reduce((a,h)=>a+reps(h),0);$('overallDone').textContent=total;$('dateLine').textContent=date(TODAY()).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});$('heroText').textContent=total?'You have shown up '+total+' times. Keep building.':'Every repetition is a vote for the person you are becoming.';renderHabits();renderHistory();renderWins();renderInsights()}
function renderHabits(){
 $('emptyState').classList.toggle('hidden',store.habits.length>0);
 $('habitList').innerHTML=store.habits.map(h=>{let n=reps(h),goal=h.target,progress=pct(n,goal),next=nextMilestone(h),isDone=!!h.logs[TODAY()];return `<article class="habit-card"><div class="habit-top"><div class="habit-icon">${h.emoji}</div><div class="habit-title"><strong>${esc(h.name)}</strong><span>${n} of ${goal} repetitions · 🔥 ${streak(h)} day current streak</span></div><button class="menu-btn" data-edit="${h.id}" aria-label="Edit habit">···</button></div><div class="habit-progress"><div class="progress-meta"><span>${progress>=100?'Goal reached!':`${goal-n} repetitions to your goal`}</span><strong>${progress}%</strong></div><div class="track"><div class="bar" style="width:${Math.min(100,progress)}%"></div></div></div><div class="habit-bottom"><span class="milestone-note">${n>=goal?'🏆 Goal completed':`✦ Next milestone: ${next}`}</span><div class="card-tools"><button data-delete="${h.id}">Delete</button></div><button class="check-btn ${isDone?'checked':''}" data-toggle="${h.id}">${isDone?'✓ Done today':'＋ Check in'}</button></div></article>`}).join('');
}
function renderHistory(){
 let y=monthCursor.getFullYear(),m=monthCursor.getMonth(),first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),offset=(first.getDay()+6)%7;
 $('monthTitle').textContent=monthCursor.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
 $('monthGrid').innerHTML=Array(offset).fill('<div></div>').join('')+Array.from({length:days},(_,i)=>{let s=iso(new Date(y,m,i+1));return `<button class="calendar-day ${s===selected?'selected':''} ${s===TODAY()?'today':''}" data-day="${s}">${i+1}<i class="dot ${status(s)}"></i></button>`}).join('');
 $('historyDay').innerHTML=`<div class="eyebrow">${selected===TODAY()?'TODAY':fmt(selected,{weekday:'long',day:'numeric',month:'long'})}</div>`+(store.habits.length?store.habits.map(h=>`<label class="history-item"><input type="checkbox" data-history="${h.id}" ${h.logs[selected]?'checked':''}><span>${h.emoji} ${esc(h.name)}</span>${h.logs[selected]?'<b>✓</b>':''}</label>`).join(''):'<p class="muted">Add a habit to begin.</p>');
}
function renderWins(){
 const milestones=[5,10,20,30,45,60,100,150,200,300,500,1000];
 $('milestoneList').innerHTML=store.habits.length?store.habits.map(h=>`<div class="panel"><div class="habit-top"><div class="habit-icon">${h.emoji}</div><div class="habit-title"><strong>${esc(h.name)}</strong><span>${reps(h)} total repetitions</span></div></div><div class="milestone-list" style="margin-top:12px">${milestones.filter(m=>m<=h.target||m<=reps(h)).map(m=>`<div class="milestone-card ${reps(h)>=m?'':'locked'}"><div class="medal">${reps(h)>=m?'🏅':'🔒'}</div><div><strong>${m} repetitions</strong><p>${reps(h)>=m?'Milestone reached':'Keep going. Every check-in counts.'}</p></div><span class="earned">${reps(h)>=m?'EARNED':''}</span></div>`).join('')}</div></div>`).join(''):'<p class="muted">Your milestones will appear here once you add a habit.</p>';
}
function renderInsights(){
 let total=store.habits.reduce((a,h)=>a+reps(h),0),week=[],month=[];let now=date(TODAY());for(let i=6;i>=0;i--)week.push(add(TODAY(),-i));for(let i=0;i<now.getDate();i++)month.push(iso(new Date(now.getFullYear(),now.getMonth(),i+1)));
 let w=week.reduce((a,s)=>a+store.habits.filter(h=>h.logs[s]).length,0),m=month.reduce((a,s)=>a+store.habits.filter(h=>h.logs[s]).length,0);
 $('statTotal').textContent=total;$('statHabits').textContent=store.habits.length;$('statWeek').textContent=pct(w,week.length*store.habits.length)+'%';$('statMonth').textContent=pct(m,month.length*store.habits.length)+'%';
 $('insightHabits').innerHTML=store.habits.length?store.habits.map(h=>`<div class="insight-row"><div class="insight-row-head"><span>${h.emoji} ${esc(h.name)}</span><strong>${reps(h)}/${h.target}</strong></div><div class="track"><div class="bar" style="width:${Math.min(100,pct(reps(h),h.target))}%"></div></div></div>`).join(''):'<p class="muted">No habits yet.</p>';
}
document.addEventListener('click',e=>{
 let t=e.target.closest('[data-toggle]');if(t){let h=store.habits.find(x=>x.id===+t.dataset.toggle);if(h){if(h.logs[TODAY()])delete h.logs[TODAY()];else h.logs[TODAY()]=true;save();render()}return}
 let ed=e.target.closest('[data-edit]');if(ed){openDialog(+ed.dataset.edit);return}
 let del=e.target.closest('[data-delete]');if(del&&confirm('Delete this habit and its saved history?')){store.habits=store.habits.filter(h=>h.id!==+del.dataset.delete);save();render();return}
 let day=e.target.closest('[data-day]');if(day){selected=day.dataset.day;renderHistory();return}
});
document.addEventListener('change',e=>{if(e.target.matches('[data-history]')){let h=store.habits.find(x=>x.id===+e.target.dataset.history);if(h){if(e.target.checked)h.logs[selected]=true;else delete h.logs[selected];save();render()}}});
$('prevMonth').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()-1);renderHistory()};$('nextMonth').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()+1);renderHistory()};
function openDialog(id=null){editing=id;let h=id?store.habits.find(x=>x.id===id):null;$('dialogTitle').textContent=h?'Edit habit':'Create a habit';$('habitName').value=h?.name||'';$('habitTarget').value=h?.target||60;chosenEmoji=h?.emoji||'✳️';renderEmojis();$('habitDialog').showModal()}
function renderEmojis(){$('emojiChoices').innerHTML=EMOJIS.map(e=>`<button type="button" class="emoji-choice ${e===chosenEmoji?'selected':''}" data-emoji="${e}">${e}</button>`).join('')}
$('emojiChoices').onclick=e=>{let b=e.target.closest('[data-emoji]');if(b){chosenEmoji=b.dataset.emoji;renderEmojis()}};
$('addOpen').onclick=()=>openDialog();$('emptyAdd').onclick=()=>openDialog();$('closeDialog').onclick=$('cancelDialog').onclick=()=>$('habitDialog').close();
$('habitForm').onsubmit=e=>{e.preventDefault();let name=$('habitName').value.trim(),target=Math.max(1,Math.min(9999,Number($('habitTarget').value)||60));if(!name)return;if(editing){let h=store.habits.find(x=>x.id===editing);if(h){h.name=name;h.target=target;h.emoji=chosenEmoji}}else store.habits.push({id:store.nextId++,name,target,emoji:chosenEmoji,logs:{}});save();$('habitDialog').close();render()};
$('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify(store,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='habit-journey-backup.json';a.click();URL.revokeObjectURL(url)};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();