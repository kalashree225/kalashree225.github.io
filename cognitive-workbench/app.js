'use strict';
const tasks=[['attention','Meditation',10,3,'Observe natural breathing. Return gently when distracted.'],['voice','Vocal practice',5,2,'Gentle humming, comfortable pitch and clear articulation. Stop if strained.'],['speech','Impromptu speaking',5,2,'Explain a technical idea using point, reason, example and point.'],['explore','Interdisciplinary exploration',15,5,'Study one idea from your selected discipline and apply it.'],['recall','Active recall',5,2,'Close your notes and retrieve three key ideas. Check accuracy.'],['reflect','Metacognition',5,1,'What assumption changed? What will you test next?']];
const atlas=[['Analytical reasoning','Decompose a problem; identify evidence and alternative explanations.'],['Systems thinking','Map dependencies and feedback loops in a familiar system.'],['Verbal fluency','Explain a difficult concept in plain language, then ask for feedback.'],['Creative synthesis','Combine two unrelated ideas into a testable solution.'],['Emotional regulation','Name a feeling and choose a response rather than reacting automatically.'],['Social understanding','Paraphrase another person’s perspective before offering yours.'],['Executive skills','Define one small next action and remove a distraction.'],['Decision-making','Estimate uncertainty and consider the cost of being wrong.'],['Observation','Describe five concrete details before interpreting them.']];
const disciplines=[['Philosophy','Find an assumption in an argument and construct a counterexample.'],['Psychology','Distinguish an observed behaviour from your explanation of it.'],['Mathematics','Solve a problem in two ways and compare the reasoning.'],['Neuroscience','Explore one learning mechanism; distinguish evidence from speculation.'],['Economics','Identify opportunity costs in a decision.'],['Design','Redesign an everyday interface for clarity.'],['Music','Clap a simple rhythm and reproduce it from memory.'],['Rhetoric','Present the strongest argument for an opposing view.'],['Statistics','Estimate a probability, state assumptions and check against data.'],['Literature','Retell a scene from another character’s perspective.'],['Biology','Map a feedback loop in an ecosystem.']];

const guides = [
  [
    "Choose an anchor such as ambient sound or your feet on the floor.",
    "When your attention wanders, notice it and gently return. Keep your breathing natural.",
    "Name one small action you could start after this session."
  ],
  [
    "Relax your jaw and shoulders. Hum gently at a comfortable pitch.",
    "Say ‘morning’ and ‘maybe’, then read one sentence at an ordinary volume.",
    "Repeat it with emphasis on a different word. Take a break if your voice feels strained."
  ],
  [
    "Choose a prompt such as ‘What problem does my project solve?’ Write three bullets.",
    "Speak for one minute. Give your point, a reason, an example, then return to the point.",
    "Repeat the part that felt unclear. If you use your phone recorder, listen for the main idea."
  ],
  [
    "Choose a real example from your work or studies.",
    "Try the experiment shown for your current discipline.",
    "Write one thing you observed and a question you can investigate next."
  ],
  [
    "Pick one small topic you studied recently and close your notes.",
    "Write three ideas from memory. Reopen the source and correct your explanation.",
    "Choose one question to answer tomorrow with a different example."
  ],
  [
    "Recall one concrete moment when practice felt easier or harder.",
    "Distinguish what you observed from your explanation.",
    "Open Review and record one change to test next time."
  ]
];
const weeks = [
  [
    "Baseline and ease",
    "Record a 60-second introduction. Note which sentence felt hardest to say clearly."
  ],
  [
    "Articulation and structure",
    "Give three short PREP answers. Ask a listener to summarize the point."
  ],
  [
    "Prosody and spontaneous speech",
    "Repeat an impromptu answer with one deliberate pause."
  ],
  [
    "Technical recall",
    "Explain a concept without notes and check the facts."
  ],
  [
    "Listening",
    "Paraphrase someone’s point and ask if you understood correctly."
  ],
  [
    "Systems and creativity",
    "Draw a system, generate five options, and explain one trade-off."
  ],
  [
    "Interviews and demos",
    "Give a three-minute demo and answer an unplanned question."
  ],
  [
    "Real-world transfer",
    "Repeat your first introduction and compare structure, clarity and vocal ease."
  ]
];
const resources = [
  [
    "Attention",
    "Guided meditations",
    "UCLA Mindful",
    "Try the five-minute breathing audio or transcript. Afterwards, choose one small action.",
    "https://www.uclahealth.org/uclamindful/guided-meditations"
  ],
  [
    "Voice",
    "Taking Care of Your Voice",
    "NIDCD",
    "Check for vocal fatigue. Use an easy volume and rest if your voice feels tired.",
    "https://www.nidcd.nih.gov/health/taking-care-your-voice"
  ],
  [
    "Speaking",
    "Preparing a Speech",
    "Toastmasters International",
    "Rehearse one opening, a main point, and a close. Ask a listener which idea they remember.",
    "https://www.toastmasters.org/en-us/resources/public-speaking-tips/preparing-a-speech"
  ],
  [
    "Learning",
    "Spacing and retrieval practice",
    "Nature Reviews Psychology",
    "Close your notes, retrieve three ideas, then check them. Revisit one question tomorrow.",
    "https://www.nature.com/articles/s44159-022-00089-1"
  ],
  [
    "Reasoning",
    "Introduction to System Dynamics",
    "MIT OpenCourseWare",
    "Draw one feedback loop in a project and describe what would change if one link weakened.",
    "https://ocw.mit.edu/courses/15-871-introduction-to-system-dynamics-fall-2013/"
  ]
];

const $ = id => document.getElementById(id);
const key = 'cognitive-workbench-v1';
function node(tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
function dateKey(d = new Date()) {
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
function budget(task, mode) { return task[mode === 45 ? 2 : 3]; }
function amount(day, task) {
  const value = day?.done?.[task[0]];
  if (value === true) return budget(task, day.mode);
  return value === task[2] || value === task[3] ? value : 0;
}
function minutes(day) { return tasks.reduce((sum, task) => sum + amount(day, task), 0); }
function read() {
  const parsed = JSON.parse(localStorage.getItem(key));
  return parsed?.days && typeof parsed.days === 'object' ? parsed : {days:{}, discipline:0};
}
let state = {days:{}, discipline:0};
let storageError = false;
try { state = read(); } catch { storageError = true; }
let today = dateKey(), journalDate = today;
function dayFor(date) {
  return state.days[date] ?? {mode:state.mode === 45 ? 45 : 15, done:{}, journal:''};
}
function status() {
  $('status').textContent = storageError ? 'Storage unavailable. Export before closing.' : 'Journal saved in this browser.';
}
function change(update) {
  try { if (!storageError) state = read(); } catch { storageError = true; }
  update();
  try { localStorage.setItem(key, JSON.stringify(state)); storageError = false; }
  catch { storageError = true; }
  status();
}
function editDay(date, update) {
  change(() => {
    const day = dayFor(date);
    day.done ??= {};
    update(day);
    state.days[date] = day;
  });
}
function selectValue(value, list) { return Number.isInteger(value) && list[value] ? value : 0; }
const rows = [];
tasks.forEach((task, index) => {
  const row = node('li'); row.className = 'task';
  const label = node('label'), check = node('input');
  check.type = 'checkbox'; check.setAttribute('aria-label', task[1] + ' complete');
  label.append(check);
  const button = node('button'); button.append(node('b',task[1]), node('small',task[4]));
  button.onclick = () => openDrill(index);
  check.onchange = () => {
    editDay(today, day => { day.done[task[0]] = check.checked ? budget(task, day.mode) : false; });
    refresh();
  };
  const duration = node('span');
  row.append(label,button,duration); $('tasks').append(row);
  rows.push({check,duration});
});
$('mode').onchange = () => {
  editDay(today, day => {
    for (const task of tasks) if (day.done[task[0]] === true) day.done[task[0]] = budget(task,day.mode);
    day.mode = state.mode = Number($('mode').value);
  });
  refresh();
};
function refresh() {
  const day = dayFor(today), m = minutes(day);
  let completed = 0;
  tasks.forEach((t,i) => {
    const logged = amount(day,t);
    rows[i].check.checked = Boolean(logged);
    rows[i].duration.textContent = (logged || budget(t,day.mode)) + ' min';
    if (logged) completed++;
  });
  $('mode').value = day.mode;
  $('total').textContent = m + ' / ' + day.mode + ' min';
  $('bar').max = day.mode; $('bar').value = Math.min(day.mode,m);
  $('complete').textContent = completed + ' of ' + tasks.length + ' drills complete';
  $('start').disabled = completed === tasks.length;
  $('start').textContent = completed === tasks.length ? 'Session complete' : completed ? 'Continue practice' : 'Start practice';
  $('date').dateTime = today;
  $('date').textContent = new Date(today+'T12:00').toLocaleDateString(undefined,{weekday:'short', month:'short', day:'numeric'});
  $('history').replaceChildren(); $('chart').replaceChildren();
  for (let i=6;i>=0;i--) {
    const date = new Date(today+'T12:00'); date.setDate(date.getDate()-i);
    const k = dateKey(date), past = dayFor(k), total = minutes(past);
    const row = node('div'); row.className = 'historyrow';
    const meter = node('progress'); meter.max = Math.max(past.mode,total); meter.value = total;
    meter.setAttribute('aria-label', k+' practice minutes');
    row.append(node('span', k),meter,node('span',total+' min')); $('history').prepend(row);
    const column = node('div'), fill = node('i');
    fill.style.setProperty('--fill',(100*Math.min(total/45,1))+'%');
    column.title = k+' · '+total+' min'; column.setAttribute('aria-label',column.title);
    column.append(fill,node('span',date.toLocaleDateString(undefined,{weekday:'short'}).slice(0,2))); $('chart').append(column);
  }
  $('journal-date').max = today; $('journal-date').value = journalDate;
  const note = dayFor(journalDate).journal || '';
  if ($('journal').value !== note) $('journal').value = note;
  for (const [id,list,output] of [['discipline',disciplines,'experiment'],['week',weeks,'milestone']]) {
    const i = selectValue(state[id],list); $(id).value = i; $(output).textContent = list[i][1];
  }
  status();
}
for (const [id,list] of [['discipline',disciplines],['week',weeks]]) {
  list.forEach(([name],i) => {const opt=node('option',id==='week'?'Week '+(i+1)+' · '+name:name); opt.value=i; $(id).append(opt);});
  $(id).onchange=()=>{change(()=>{state[id]=Number($(id).value);});refresh();};
}
atlas.forEach(([title, body])=>{const card=node('article');card.append(node('h3',title),node('p',body));$('atlas').append(card);});
resources.forEach(([topic,title,source,exercise,url])=>{
  const card=node('article'), category=node('span',topic), link=node('a',source+' ↗');
  category.className='eyebrow';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  card.append(category,node('h2',title),node('p',exercise),link);$('sources').append(card);
});
$('journal-date').onchange = () => {
  const k=$('journal-date').value;
  if (k && k<=today) journalDate=k;
  refresh();
};
$('journal').oninput = () => editDay(journalDate,day=>{day.journal=$('journal').value;});
$('export').onclick = () => {
  const lines=['# Cognitive Workbench journal',''];
  for(const k of Object.keys(state.days).sort()){
    const d=dayFor(k);lines.push('## '+k,'Practice: '+minutes(d)+' / '+d.mode+' min','');
    tasks.forEach(t=>lines.push('- ['+(amount(d,t)?'x':' ')+'] '+t[1]));
    lines.push('',d.journal || '','');
  }
  const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown'}));
  const a=node('a');a.href=url;a.download='cognitive-workbench-'+today+'.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
let active, interval, end=0, remaining=0;
function stop() { clearInterval(interval); end=0; }
function clock() {
  if(end) remaining=Math.max(0,end-Date.now());
  if(!remaining) stop();
  const seconds=Math.ceil(remaining/1000);
  $('clock').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  $('timer').disabled=!remaining;
  $('timer').textContent=end?'Pause timer':remaining===0?'Finished':remaining===active.length*60000?'Start timer':'Resume timer';
}
function openDrill(i) {
  const t=tasks[i],day=dayFor(today),done=amount(day,t);
  active={task:t,date:today,length:done||budget(t,day.mode)};
  stop();remaining=active.length*60000;
  $('meta').textContent='Guided practice · '+active.length+' min';$('drill-title').textContent=t[1];
  const instructions=guides[i].slice();
  if(t[0]==='explore') instructions[1]=disciplines[selectValue(state.discipline,disciplines)][1];
  $('steps').replaceChildren(...instructions.map(s=>node('li',s)));
  $('finish').disabled=Boolean(done);$('finish').textContent=done?'Already complete':'Mark complete';
  clock();$('drill').showModal();
}
$('start').onclick=()=>{const i=tasks.findIndex(t=>!amount(dayFor(today),t));if(i>=0)openDrill(i);};
$('timer').onclick=()=>{if(end){clock();stop();}else{end=Date.now()+remaining;interval=setInterval(clock,200);}clock();};
$('reset').onclick=()=>{stop();remaining=active.length*60000;clock();};
$('close').onclick=()=>$('drill').close();
$('drill').onclose=stop;
$('finish').onclick=()=>{editDay(active.date,d=>{d.done[active.task[0]]=amount(d,active.task)||active.length;});$('drill').close();refresh();};
function route(focus=false) {
  const ids=['today','explore','review','resources'],hash=location.hash.slice(1);
  if(hash==='main' && focus)return;
  const page=ids.includes(hash)?hash:'today';
  ids.forEach(id=>{$(id).hidden=id!==page;});
  document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(focus){const heading=$(page).querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});window.scrollTo(0,0);}
}
window.addEventListener('hashchange',()=>route(true));
function rollover(){const next=dateKey();if(today!==next){if(journalDate===today)journalDate=next;today=next;refresh();}}
window.addEventListener('focus',rollover);setInterval(rollover,30000);
window.addEventListener('storage',event=>{if(event.key===key||event.key===null){try{state=read();refresh();}catch{storageError=true;status();}}});
function drawOrbit(){
  const ctx=$('art').getContext('2d');if(!ctx)return;
  const glow=ctx.createRadialGradient(515,256,10,515,256,390);
  glow.addColorStop(0,'#100d19');glow.addColorStop(.48,'#332041');glow.addColorStop(1,'#1a1427');
  ctx.fillStyle=glow;ctx.fillRect(0,0,880,520);
  let seed=917;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<550;i++){ctx.fillStyle='rgba(213,191,246,'+(random()*.52)+')';ctx.fillRect(random()*880,random()*520,1.2,1.2);}
  ctx.translate(500,262);ctx.rotate(-.32);
  for(let line=0;line<160;line++){
    const radius=170+line*.68, phase=line*.023;
    ctx.beginPath();
    for(let step=0;step<=220;step++){
      const a=step*Math.PI/110, ripple=8*Math.sin(a*3+phase)+4*Math.cos(a*7-phase);
      const x=(radius+ripple)*Math.cos(a), y=(radius*.52+ripple)*Math.sin(a)+18*Math.sin(a*2+phase);
      if(!step)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.strokeStyle='rgba(211,175,255,'+(.08+random()*.32)+')';ctx.lineWidth=.4+random()*.7;ctx.stroke();
  }
}
drawOrbit();route();refresh();