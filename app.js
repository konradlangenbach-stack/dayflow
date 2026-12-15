const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const palette = {
  Schule: ['#dce9ef','#9bb9c8'], Basketball: ['#eee7f2','#b9a7ce'],
  Lernen: ['#e9eee6','#a9b99f'], Gesundheit: ['#f4e9e2','#d5b39a'],
  Freizeit: ['#f0eee8','#c9bea6'], Sonstiges: ['#eef0ee','#b9c2bb']
};
let events = [];
let tasks = [];
const pad = n => String(n).padStart(2,'0');
function timeNow(){
  const d=new Date(); $('#clock').textContent=`${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const h=d.getHours();
  const g=h<11?'Guten Morgen.':h<17?'Guten Tag.':'Guten Abend.';
  $('#greeting').textContent=g;
  const gradients=[['#f1dfcf','#e9eff0'],['#e1edf2','#f4f5ef'],['#e4ecdf','#f3eee5'],['#e9e2f0','#e8ece8']];
  const c=h<10?gradients[0]:h<14?gradients[1]:h<18?gradients[2]:gradients[3];
  $('.ambient').style.background=`linear-gradient(115deg,${c[0]}99,${c[1]}66 75%)`;
  $('#todayDate').textContent=d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();
  $('#heroDay').textContent=pad(d.getDate());
  $('#heroMonth').textContent=d.toLocaleDateString('de-DE',{month:'long'}).toUpperCase();
  $('#heroWeekday').textContent=d.toLocaleDateString('de-DE',{weekday:'long'}).toUpperCase();
}
function renderSchedule(){
  const host=$('#schedule'); host.innerHTML='';
  $('#eventStat').textContent=events.length;
  if(!events.length){host.innerHTML='<div class="empty-state">Noch keine Termine. Füge deinen ersten Eintrag hinzu oder verbinde später Google Kalender.</div>';return;}
  const sorted=[...events].sort((a,b)=>a.time.localeCompare(b.time));
  sorted.forEach(e=>{
    const [bg,accent]=palette[e.category]||palette.Sonstiges;
    const row=document.createElement('div');row.className='time-row';
    row.innerHTML=`<div class="time-label">${e.time}</div><div class="time-rail" style="--dot:${accent}"></div><div class="event-card" style="--tint:${bg};--accent:${accent}"><div><strong>${escapeHtml(e.title)}</strong><small>${escapeHtml(e.detail||e.category)}</small></div><em>${e.time} – ${e.end}</em></div>`;
    host.append(row);
  });
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderTasks(){
  const done=tasks.filter(t=>t.done).length, pct=tasks.length?Math.round(done/tasks.length*100):0;
  $('#taskStat').textContent=`${done}/${tasks.length}`;$('#progressBar').style.width=pct+'%';$('#progressText').textContent=pct+'%';$('#navTaskCount').textContent=tasks.filter(t=>!t.done).length;
  const html=(t,i)=>`<label class="task-item ${t.done?'done':''}"><input type="checkbox" data-task="${i}" ${t.done?'checked':''}><span>${escapeHtml(t.title)}</span><small class="task-priority">${t.priority}</small></label>`;
  $('#taskList').innerHTML=tasks.length?tasks.slice(0,4).map(html).join(''):'<div class="empty-state">Noch keine Aufgaben. Alles beginnt mit einem leeren Blatt.</div>';
  $('#allTasks').innerHTML=tasks.length?tasks.map(html).join(''):'<div class="empty-state">Du hast noch keine Aufgaben eingetragen.</div>';
  $$('[data-task]').forEach(el=>el.addEventListener('change',()=>{tasks[+el.dataset.task].done=el.checked;renderTasks();}));
}
function renderWeek(){
 const days=['MO','DI','MI','DO','FR','SA','SO'];
 const now=new Date(); const monday=new Date(now); monday.setDate(now.getDate()-((now.getDay()+6)%7));
 $('#weekGrid').innerHTML=days.map((d,i)=>{const date=new Date(monday);date.setDate(monday.getDate()+i);return `<div class="day-column"><b>${d}</b><small>${date.getDate()}. ${date.toLocaleDateString('de-DE',{month:'short'})}</small><div class="week-empty">Keine Einträge</div></div>`;}).join('');
}
function showView(name){
 $$('.view').forEach(v=>v.classList.remove('active'));$('#'+name+'View').classList.add('active');
 $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
 $('#crumbCurrent').textContent=name.toUpperCase();
}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.goto)));
function openDialog(id){$(id).showModal();}
$('#addEventBtn').onclick=()=>openDialog('#eventDialog');
$('#addTaskBtn').onclick=$('#addTaskBtn2').onclick=()=>openDialog('#taskDialog');
$('#eventForm').addEventListener('submit',e=>{
 if(e.submitter?.value==='cancel')return;
 e.preventDefault();
 const title=$('#eventTitle').value.trim(),start=$('#eventStart').value,end=$('#eventEnd').value;
 if(!title||end<=start){alert('Bitte Titel und einen gültigen Zeitraum eingeben.');return;}
 events.push({time:start,end,title,detail:$('#eventCategory').value,category:$('#eventCategory').value});
 renderSchedule();$('#eventDialog').close();$('#eventForm').reset();
});
$('#taskForm').addEventListener('submit',e=>{
 if(e.submitter?.value==='cancel')return;
 e.preventDefault();const title=$('#taskTitle').value.trim();if(!title)return;
 tasks.push({title,priority:$('#taskPriority').value,done:false});renderTasks();$('#taskDialog').close();$('#taskForm').reset();
});
const notes=$('#notes');notes.value=localStorage.getItem('dayflow-notes')||'';
notes.addEventListener('input',()=>localStorage.setItem('dayflow-notes',notes.value));
timeNow();setInterval(timeNow,30000);renderSchedule();renderTasks();renderWeek();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));