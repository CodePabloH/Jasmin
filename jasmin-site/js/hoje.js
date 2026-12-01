/* Jasmin · página Hoje: resumo do dia puxando dados de todas as outras páginas */
(function(){
'use strict';
const J=window.Jasmin,$=J.$,esc=J.esc,pad=J.pad,ymd=J.ymd;

/* ----- Agora: relógio, data e progresso do dia acordado ----- */
function dayProgress(){
  const p=J.getProfile(),n=new Date();
  let now=n.getHours()*60+n.getMinutes(),w=J.toMin(p.wake),b=J.toMin(p.bed);
  if(b<=w)b+=1440;
  if(now<w&&b>1440)now+=1440;
  const pct=Math.max(0,Math.min(100,Math.round((now-w)/(b-w)*100)));
  let note;
  if(now<w)note='Seu dia começa às '+p.wake+'.';
  else if(now>=b)note='Hora de descansar. Você dorme às '+p.bed+'.';
  else note='Faltam '+J.hours((b-now)/60)+' até a hora de dormir ('+p.bed+').';
  $('#day-bar').style.width=pct+'%';
  $('#day-pct').textContent=pct+'%';
  $('#day-note').textContent=note;
}
function tick(){
  const n=new Date(),t=pad(n.getHours())+':'+pad(n.getMinutes());
  if($('#clock').textContent!==t)$('#clock').textContent=t;
  $('#date-long').textContent=J.cap(J.fmtLong.format(n));
  const p=J.getProfile(),name=(p.name||'').trim(),g=J.greeting(n.getHours());
  $('#greet2').textContent=name?g+', '+name:g;
  $('#next-up').textContent=J.nextUp();
  dayProgress();
}
tick();setInterval(tick,10000);

/* ----- Pensamento do dia ----- */
const quotes=[
  'Pouco, todo dia, vence muito, de vez em quando.',
  'Uma hora bem escolhida vale mais do que um dia inteiro sem rumo.',
  'Quem cuida do próprio tempo cuida do próprio futuro.',
  'Comece pequeno, termine o que começou e repita amanhã.',
  'Foco não é fazer mais coisas. É saber qual coisa fazer agora.'
];
let qi=Math.floor(Math.random()*quotes.length);
function drawQuote(){$('#quote-text').textContent=quotes[qi];}
$('#quote-btn').addEventListener('click',()=>{qi=(qi+1)%quotes.length;drawQuote();});
drawQuote();

/* ----- Calendário: pontos mostram blocos da agenda e provas; cada dia abre a agenda ----- */
let cal=new Date(J.today.getFullYear(),J.today.getMonth(),1);
function renderCal(){
  const y=cal.getFullYear(),m=cal.getMonth();
  const monthName=J.cap(new Intl.DateTimeFormat('pt-BR',{month:'long'}).format(cal));
  $('#cal-title').textContent=monthName+' de '+y;
  const first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),prevDim=new Date(y,m,0).getDate();
  const total=Math.ceil((first+dim)/7)*7,dues=J.dues();
  let h='';
  ['D','S','T','Q','Q','S','S'].forEach(d=>{h+='<span class="cal-h" aria-hidden="true">'+d+'</span>';});
  for(let i=0;i<total;i++){
    if(i<first){h+='<span class="cal-d out"><b>'+(prevDim-first+1+i)+'</b><span class="dots"></span></span>';continue;}
    if(i>=first+dim){h+='<span class="cal-d out"><b>'+(i-first-dim+1)+'</b><span class="dots"></span></span>';continue;}
    const day=i-first+1,key=ymd(new Date(y,m,day));
    const stored=J.store.get('agenda:'+key,null);
    const hasBlocks=stored?stored.length>0:key===J.todayKey;
    const n=Math.min(3,(hasBlocks?1:0)+dues.filter(d=>d.date===key).length);
    const isToday=key===J.todayKey;
    h+='<a class="cal-d'+(isToday?' is-today':'')+'" href="agenda.html?d='+key+'" aria-label="'+day+' de '+monthName+(isToday?', hoje':'')+', abrir agenda"><b>'+day+'</b><span class="dots" aria-hidden="true">'+'<i></i>'.repeat(n)+'</span></a>';
  }
  $('#cal-grid').innerHTML=h;
}
$('#cal-prev').addEventListener('click',()=>{cal=new Date(cal.getFullYear(),cal.getMonth()-1,1);renderCal();});
$('#cal-next').addEventListener('click',()=>{cal=new Date(cal.getFullYear(),cal.getMonth()+1,1);renderCal();});
renderCal();

/* ----- Metas do dia ----- */
const renderMetas=J.mountMetas($('#metas'),{bar:$('#meta-bar'),pct:$('#meta-pct')});

/* ----- Sessão de foco: cada Pomodoro concluído soma na meta "Blocos de foco" ----- */
const modes={pomodoro:{s:25*60,l:'Foco'},curta:{s:5*60,l:'Pausa curta'},longa:{s:15*60,l:'Pausa longa'}};
const RC=2*Math.PI*70;
let mode='pomodoro',remaining=modes.pomodoro.s,running=false,endAt=0,timerId=null;
$('#t-ring').style.strokeDasharray=String(RC);
function drawTimer(){
  J.$('.ring').classList.toggle('running',running);
  $('#t-time').textContent=pad(Math.floor(remaining/60))+':'+pad(remaining%60);
  $('#t-label').textContent=remaining===0?'Concluído':modes[mode].l;
  $('#t-ring').style.strokeDashoffset=String(RC*(1-remaining/modes[mode].s));
  $('#t-toggle').textContent=running?'Pausar':(remaining===0?'Novo ciclo':(remaining<modes[mode].s?'Continuar':'Iniciar'));
  J.$$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
}
function stopTimer(){running=false;if(timerId){clearInterval(timerId);timerId=null;}}
function tickTimer(){
  remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));
  if(remaining===0){
    stopTimer();
    if(mode==='pomodoro'){J.bumpMeta('foco');renderMetas();$('#t-status').textContent='Sessão de foco concluída. Sua meta de blocos foi atualizada.';}
    else{$('#t-status').textContent='Pausa concluída.';}
  }
  drawTimer();
}
$('#t-toggle').addEventListener('click',()=>{
  if(running){stopTimer();}
  else{
    if(remaining===0)remaining=modes[mode].s;
    endAt=Date.now()+remaining*1000;running=true;
    timerId=setInterval(tickTimer,250);
    $('#t-status').textContent='';
  }
  drawTimer();
});
$('#t-reset').addEventListener('click',()=>{stopTimer();remaining=modes[mode].s;$('#t-status').textContent='';drawTimer();});
J.$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;stopTimer();remaining=modes[mode].s;$('#t-status').textContent='';drawTimer();}));
drawTimer();

/* ----- Hábitos de hoje ----- */
function renderHab(){
  const defs=J.habitDefs(),checks=J.habitChecks();
  $('#h-list').innerHTML=defs.map(h=>{
    const set=checks[h]||[],on=set.indexOf(J.todayKey)>=0,s=J.streak(set);
    return '<li class="meta'+(on?' is-done':'')+'"><button class="meta-main" type="button" role="checkbox" aria-checked="'+on+'" data-h="'+esc(h)+'"><span class="box">'+J.ICON_CHECK+'</span><span class="txt"><span class="meta-t">'+esc(h)+'</span><small>Sequência: '+s+(s===1?' dia':' dias')+'</small></span></button></li>';
  }).join('')||'<li class="list-empty">Nenhum hábito ainda. Crie o primeiro na página Hábitos.</li>';
  $('#h-count').textContent=J.habitsDoneToday()+' de '+defs.length;
}
$('#h-list').addEventListener('click',e=>{
  const b=e.target.closest('[data-h]');if(!b)return;
  const checks=J.habitChecks(),arr=checks[b.dataset.h]||(checks[b.dataset.h]=[]);
  const i=arr.indexOf(J.todayKey);
  if(i>=0)arr.splice(i,1);else arr.push(J.todayKey);
  J.setHabitChecks(checks);renderHab();
  const nb=$('#h-list [data-h="'+CSS.escape(b.dataset.h)+'"]');
  if(nb&&nb.getAttribute('aria-checked')==='true')nb.querySelector('.box').classList.add('pop');
});
renderHab();

/* ----- Resumo de estudos ----- */
(function(){
  const log=J.studyLog(),todayMin=log[J.todayKey]||0;
  const week=J.studyWeek().reduce((a,b)=>a+b,0),pct=Math.min(100,Math.round(week/J.STUDY_WEEK_GOAL*100));
  const due=J.nextDue();
  $('#st-mini').innerHTML='<div class="stat"><strong>'+J.hours(todayMin/60)+'</strong><span>estudados hoje</span></div>'+
    '<div class="prog"><span>Semana</span><div class="bar-track"><div class="bar-fill" style="width:'+pct+'%"></div></div><strong class="tnum">'+pct+'%</strong></div>'+
    '<div class="kv"><span>Na semana</span><b>'+J.num1.format(week)+' h de '+J.STUDY_WEEK_GOAL+' h</b></div>'+
    (due?'<div class="kv"><span>'+esc(due.t)+'</span><b>'+J.dueLabel(J.daysUntil(due.date))+'</b></div>':'<div class="kv"><span>Nenhuma prova cadastrada</span></div>');
})();

/* ----- Resumo de finanças ----- */
(function(){
  const spent=J.spent(J.getTx()),bt=J.budgetTotal(),saldo=J.getProfile().income-spent;
  const pct=Math.round(spent/bt*100);
  $('#fin-mini').innerHTML='<div class="stat"><strong>'+J.brl0.format(spent)+'</strong><span>gastos no mês</span></div>'+
    '<div class="prog"><span>Orçamento</span><div class="bar-track"><div class="bar-fill" style="width:'+Math.min(100,pct)+'%'+(pct>100?';background:var(--coral)':'')+'"></div></div><strong class="tnum">'+pct+'%</strong></div>'+
    '<div class="kv"><span>Orçamento do mês</span><b>'+J.brl0.format(bt)+'</b></div>'+
    '<div class="kv"><span>Saldo do mês</span><b>'+J.brl0.format(saldo)+'</b></div>';
  J.countUp($('#fin-mini .stat strong'),spent,v=>J.brl0.format(v),900);
})();
})();
