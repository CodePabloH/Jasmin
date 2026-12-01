(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={
  get(k,d){try{const v=localStorage.getItem('jasmin:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('jasmin:'+k,JSON.stringify(v))}catch(e){}}
};
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const brl0=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const num1=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const today=new Date();
const todayKey=ymd(today);
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const icoCheck='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-6.5"/></svg>';

/* ---------- Navegação ---------- */
const tabs=$$('[data-tab]');
const crumbNames={hoje:'Hoje',agenda:'Agenda',estudos:'Estudos',financas:'Finanças'};
function showTab(name){
  tabs.forEach(t=>{const on=t.dataset.tab===name;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;});
  $$('.view').forEach(v=>{v.hidden=v.id!=='view-'+name;});
  $('#crumb').textContent=crumbNames[name];
}
tabs.forEach(t=>t.addEventListener('click',()=>showTab(t.dataset.tab)));
$('.rail').addEventListener('keydown',e=>{
  const i=tabs.indexOf(document.activeElement);if(i<0)return;
  let n=-1;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;
  if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;
  if(n>=0){e.preventDefault();tabs[n].focus();showTab(tabs[n].dataset.tab);}
});
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.goto)));
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const t=document.getElementById(a.getAttribute('href').slice(1));
  if(t){e.preventDefault();t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});}
}));

/* ---------- Saudação, relógio, data ---------- */
const dtLong=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function greeting(h){return h<12?'Bom dia':(h<18?'Boa tarde':'Boa noite');}
function tick(){
  const n=new Date();
  const t=pad(n.getHours())+':'+pad(n.getMinutes());
  const c=$('#clock');
  if(c.textContent!==t){c.textContent=t;}
  $('#date-long').textContent=cap(dtLong.format(n));
  const g=greeting(n.getHours());
  $('#greet').textContent=g;$('#greet2').textContent=g;
}
tick();setInterval(tick,5000);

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

/* ---------- Calendário do mês ---------- */
let cal=new Date(today.getFullYear(),today.getMonth(),1);
function renderCal(){
  const y=cal.getFullYear(),m=cal.getMonth();
  $('#cal-title').textContent=cap(new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(cal));
  const first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),prevDim=new Date(y,m,0).getDate();
  const total=Math.ceil((first+dim)/7)*7;
  let h='';
  ['D','S','T','Q','Q','S','S'].forEach(d=>{h+='<span class="cal-h" aria-hidden="true">'+d+'</span>';});
  for(let i=0;i<total;i++){
    let day,out=false;
    if(i<first){day=prevDim-first+1+i;out=true;}
    else if(i>=first+dim){day=i-first-dim+1;out=true;}
    else{day=i-first+1;}
    const isToday=!out&&y===today.getFullYear()&&m===today.getMonth()&&day===today.getDate();
    let dots='';
    if(!out){
      let c=(day*5+m)%4;
      const wd=new Date(y,m,day).getDay();
      if(wd===0||wd===6)c=Math.min(c,1);
      dots='<i></i>'.repeat(c);
    }
    h+='<span class="cal-d'+(out?' out':'')+(isToday?' is-today':'')+'"'+(isToday?' aria-label="Hoje, dia '+day+'"':'')+'><b>'+day+'</b><span class="dots" aria-hidden="true">'+dots+'</span></span>';
  }
  $('#cal-grid').innerHTML=h;
}
$('#cal-prev').addEventListener('click',()=>{cal=new Date(cal.getFullYear(),cal.getMonth()-1,1);renderCal();});
$('#cal-next').addEventListener('click',()=>{cal=new Date(cal.getFullYear(),cal.getMonth()+1,1);renderCal();});
renderCal();

/* ---------- Metas do dia ---------- */
const metaSeed=[
  {id:'planejar',t:'Planejar o dia',target:1,done:1},
  {id:'foco',t:'Blocos de foco',target:2,done:1},
  {id:'treino',t:'Treino',target:1,done:0},
  {id:'leitura',t:'Ler 20 páginas',target:20,done:8,step:4},
  {id:'gastos',t:'Registrar os gastos do dia',target:1,done:0}
];
let metas=store.get('metas:'+todayKey,null)||metaSeed.map(x=>Object.assign({},x));
const saveMetas=()=>store.set('metas:'+todayKey,metas);
function renderMetas(){
  $('#metas').innerHTML=metas.map(m=>{
    const full=m.done>=m.target;
    const counter=m.target>1?'<span class="count">'+m.done+'/'+m.target+'</span><button class="mini" type="button" data-meta-add="'+m.id+'" aria-label="Somar progresso: '+esc(m.t)+'"'+(full?' disabled':'')+'>+</button>':'';
    return '<li class="meta'+(full?' is-done':'')+'"><button class="meta-main" type="button" role="checkbox" aria-checked="'+full+'" data-meta="'+m.id+'"><span class="box">'+icoCheck+'</span><span class="meta-t">'+esc(m.t)+'</span></button>'+counter+'</li>';
  }).join('');
  const pct=Math.round(metas.reduce((s,m)=>s+Math.min(1,m.done/m.target),0)/metas.length*100);
  $('#meta-pct').textContent=pct+'%';
  $('#meta-bar').style.width=pct+'%';
}
$('#metas').addEventListener('click',e=>{
  const add=e.target.closest('[data-meta-add]');
  const tg=e.target.closest('[data-meta]');
  if(add){const m=metas.find(x=>x.id===add.dataset.metaAdd);if(m){m.done=Math.min(m.target,m.done+(m.step||1));}}
  else if(tg){const m=metas.find(x=>x.id===tg.dataset.meta);if(m){m.done=m.done>=m.target?0:m.target;}}
  else return;
  saveMetas();renderMetas();
});
function bumpMeta(id){const m=metas.find(x=>x.id===id);if(m){m.done=Math.min(m.target,m.done+1);saveMetas();renderMetas();}}
renderMetas();

/* ---------- Sessão de foco ---------- */
const modes={pomodoro:{s:25*60,l:'Foco'},curta:{s:5*60,l:'Pausa curta'},longa:{s:15*60,l:'Pausa longa'}};
const RC=2*Math.PI*70;
let mode='pomodoro',remaining=modes.pomodoro.s,running=false,endAt=0,timerId=null;
$('#t-ring').style.strokeDasharray=String(RC);
function drawTimer(){
  $('#t-time').textContent=pad(Math.floor(remaining/60))+':'+pad(remaining%60);
  $('#t-label').textContent=remaining===0?'Concluído':modes[mode].l;
  $('#t-ring').style.strokeDashoffset=String(RC*(1-remaining/modes[mode].s));
  $('#t-toggle').textContent=running?'Pausar':(remaining===0?'Novo ciclo':(remaining<modes[mode].s?'Continuar':'Iniciar'));
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
}
function stopTimer(){running=false;if(timerId){clearInterval(timerId);timerId=null;}}
function tickTimer(){
  remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));
  if(remaining===0){
    stopTimer();
    if(mode==='pomodoro'){bumpMeta('foco');$('#t-status').textContent='Sessão de foco concluída. Sua meta de blocos foi atualizada.';}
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
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;stopTimer();remaining=modes[mode].s;$('#t-status').textContent='';drawTimer();}));
drawTimer();

/* ---------- Hábitos ---------- */
const habitNames=['Meditar','Exercício','Leitura','Sem celular antes de dormir','Beber 2 litros de água'];
const days7=Array.from({length:7},(_,i)=>{const d=new Date(today);d.setDate(d.getDate()-(6-i));return d;});
const wdNarrow=new Intl.DateTimeFormat('pt-BR',{weekday:'narrow'});
const wdLong=new Intl.DateTimeFormat('pt-BR',{weekday:'long'});
function seedHabits(){
  const o={};
  habitNames.forEach((h,i)=>{
    o[h]=[];
    for(let off=1;off<=6;off++){
      if((i*3+off*5)%7!==0){const d=new Date(today);d.setDate(d.getDate()-off);o[h].push(ymd(d));}
    }
    if(i<2)o[h].push(todayKey);
  });
  return o;
}
let habits=store.get('habitos',null)||seedHabits();
function streak(h){
  const set=new Set(habits[h]||[]);
  const d=new Date(today);
  if(!set.has(todayKey))d.setDate(d.getDate()-1);
  let n=0;
  while(set.has(ymd(d))){n++;d.setDate(d.getDate()-1);}
  return n;
}
function renderHabits(){
  let doneToday=0;
  $('#habits').innerHTML=habitNames.map(h=>{
    const set=new Set(habits[h]||[]);
    if(set.has(todayKey))doneToday++;
    const s=streak(h);
    const cells=days7.map(d=>{
      const k=ymd(d),on=set.has(k),isT=k===todayKey;
      return '<button class="dot'+(isT?' today':'')+'" type="button" aria-pressed="'+on+'" data-h="'+esc(h)+'" data-d="'+k+'" aria-label="'+esc(h)+', '+wdLong.format(d)+(isT?' (hoje)':'')+'">'+(on?icoCheck:wdNarrow.format(d).toUpperCase())+'</button>';
    }).join('');
    return '<div class="hab-row"><div class="hab-name"><b>'+esc(h)+'</b><small>Sequência: '+s+(s===1?' dia':' dias')+'</small></div><div class="hab-dots">'+cells+'</div></div>';
  }).join('');
  $('#hab-count').textContent=doneToday+' de '+habitNames.length+' hoje';
}
$('#habits').addEventListener('click',e=>{
  const b=e.target.closest('.dot');if(!b)return;
  const h=b.dataset.h,k=b.dataset.d;
  const arr=habits[h]||(habits[h]=[]);
  const i=arr.indexOf(k);
  if(i>=0)arr.splice(i,1);else arr.push(k);
  store.set('habitos',habits);
  renderHabits();
  const nb=$$('.dot').find(x=>x.dataset.h===h&&x.dataset.d===k);if(nb)nb.focus();
});
renderHabits();

/* ---------- Agenda ---------- */
const CATS={
  rotina:{n:'Rotina',c:'#6EF2B8'},
  planejamento:{n:'Planejamento',c:'#D9C8A0'},
  foco:{n:'Foco',c:'#10B981'},
  estudo:{n:'Estudo',c:'#8CC4E8'},
  saude:{n:'Saúde',c:'#F2A47C'},
  financas:{n:'Finanças',c:'#FBF6EA'}
};
const H0=6,H1=21,HPX=48;
const mm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const toMin=s=>{const p=s.split(':').map(Number);return p[0]*60+p[1];};
const seedAgenda=[
  {id:'a1',t:'Rotina matinal',s:360,d:50,c:'rotina'},
  {id:'a2',t:'Planejar e revisar',s:420,d:40,c:'planejamento'},
  {id:'a3',t:'Foco profundo: projeto',s:480,d:120,c:'foco'},
  {id:'a4',t:'Almoço e caminhada',s:720,d:60,c:'saude'},
  {id:'estudo',t:'Estudo: Cálculo II',s:840,d:90,c:'estudo'},
  {id:'a6',t:'Revisão financeira',s:960,d:60,c:'financas'},
  {id:'a7',t:'Treino: pernas',s:1050,d:60,c:'saude'},
  {id:'a8',t:'Leitura',s:1140,d:60,c:'estudo'},
  {id:'a9',t:'Reflexão e plano de amanhã',s:1230,d:30,c:'planejamento'}
];
let blocks=store.get('agenda:'+todayKey,null)||seedAgenda.map(b=>Object.assign({},b));
let undo=null;
const saveBlocks=()=>store.set('agenda:'+todayKey,blocks);
const sorted=()=>blocks.slice().sort((a,b)=>a.s-b.s);

function renderGrid(){
  const n=new Date(),nowMin=n.getHours()*60+n.getMinutes();
  let h='';
  for(let hr=H0;hr<=H1;hr++){h+='<div class="hl" style="top:'+((hr-H0)*HPX)+'px"><span>'+pad(hr)+':00</span></div>';}
  sorted().forEach(b=>{
    const top=(b.s-H0*60)*HPX/60,ht=Math.max(24,b.d*HPX/60-3);
    const st=nowMin>=b.s+b.d?' past':(nowMin>=b.s?' current':'');
    h+='<div class="blk'+st+'" style="top:'+(top+1)+'px;height:'+ht+'px;--c:'+CATS[b.c].c+'"><b>'+esc(b.t)+'</b>'+(b.d>=45?'<span>'+mm(b.s)+'–'+mm(b.s+b.d)+'</span>':'')+'</div>';
  });
  if(nowMin>=H0*60&&nowMin<=H1*60){h+='<div class="nowline" style="top:'+((nowMin-H0*60)*HPX/60)+'px"><span>'+mm(nowMin)+'</span></div>';}
  const g=$('#grid');g.style.height=((H1-H0)*HPX)+'px';g.innerHTML=h;
}
function renderDayList(){
  $('#daylist').innerHTML=sorted().map(b=>'<li class="day-i" style="--c:'+CATS[b.c].c+'"><time>'+mm(b.s)+'</time><span class="nm"><i></i><span>'+esc(b.t)+'</span></span><span class="du">'+b.d+' min<button class="x" type="button" data-rm="'+b.id+'" aria-label="Remover '+esc(b.t)+'">×</button></span></li>').join('')||'<li class="faint" style="padding:6px 0">Nenhum bloco ainda. Adicione o primeiro abaixo.</li>';
  const tot=blocks.reduce((s,b)=>s+b.d,0)/60;
  $('#ag-stats').textContent=blocks.length+(blocks.length===1?' bloco':' blocos')+' · '+num1.format(tot)+' h planejadas';
}
function suggestion(){
  const b=blocks.find(x=>x.id==='estudo');if(!b)return null;
  const s=600;if(b.s===s)return null;
  const e=s+b.d;
  const clash=blocks.some(x=>x!==b&&x.s<e&&x.s+x.d>s);
  return clash?null:b;
}
function renderSug(){
  const el=$('#sug'),b=suggestion();
  if(undo){
    const ub=blocks.find(x=>x.id===undo.id);
    el.innerHTML='<p><strong>'+esc(ub?ub.t:'Bloco')+'</strong> foi movido para '+mm(ub?ub.s:600)+'. A tarde ficou mais livre.</p><button class="btn btn-ghost btn-sm" type="button" id="sug-undo">Desfazer</button>';
  }else if(b){
    el.innerHTML='<p>Seu pico de energia costuma ficar entre 08:00 e 12:00. Mover <strong>'+esc(b.t)+'</strong> de '+mm(b.s)+' para 10:00 usa esse horário e libera a tarde.</p><button class="btn btn-primary btn-sm" type="button" id="sug-apply">Mover para 10:00</button>';
  }else{
    el.innerHTML='<p>Sua agenda já está alinhada com os seus horários de maior energia.</p>';
  }
}
$('#sug').addEventListener('click',e=>{
  if(e.target.id==='sug-apply'){
    const b=suggestion();if(!b)return;
    undo={id:b.id,s:b.s};b.s=600;saveBlocks();renderAgenda();
  }else if(e.target.id==='sug-undo'&&undo){
    const b=blocks.find(x=>x.id===undo.id);if(b){b.s=undo.s;}
    undo=null;saveBlocks();renderAgenda();
  }
});
$('#daylist').addEventListener('click',e=>{
  const r=e.target.closest('[data-rm]');if(!r)return;
  blocks=blocks.filter(b=>b.id!==r.dataset.rm);
  if(undo&&undo.id===r.dataset.rm)undo=null;
  saveBlocks();renderAgenda();
});
$('#legend').innerHTML=Object.keys(CATS).map(k=>'<span style="--c:'+CATS[k].c+'"><i></i>'+CATS[k].n+'</span>').join('');
$('#f-cat').innerHTML=Object.keys(CATS).map(k=>'<option value="'+k+'">'+CATS[k].n+'</option>').join('');
$('#ag-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#ag-msg');msg.className='msg';
  const nome=$('#f-nome').value.trim(),ini=$('#f-inicio').value,dur=Number($('#f-dur').value),cat=$('#f-cat').value;
  if(!nome){msg.textContent='Dê um nome ao bloco.';$('#f-nome').focus();return;}
  if(!ini){msg.textContent='Escolha o horário de início.';$('#f-inicio').focus();return;}
  const s=toMin(ini),en=s+dur;
  if(s<H0*60||en>H1*60){msg.textContent='O bloco precisa caber entre 06:00 e 21:00.';return;}
  const clash=blocks.find(b=>b.s<en&&b.s+b.d>s);
  if(clash){msg.textContent='Esse horário já está ocupado por "'+clash.t+'" ('+mm(clash.s)+'–'+mm(clash.s+clash.d)+'). Escolha outro.';return;}
  blocks.push({id:'u'+Date.now(),t:nome,s:s,d:dur,c:cat});
  saveBlocks();renderAgenda();
  $('#f-nome').value='';
  msg.className='msg ok';msg.textContent='Bloco adicionado às '+mm(s)+'.';
});
function renderNext(){
  const n=new Date(),nowMin=n.getHours()*60+n.getMinutes();
  const list=sorted();
  const cur=list.find(b=>nowMin>=b.s&&nowMin<b.s+b.d);
  const nxt=list.find(b=>b.s>nowMin);
  let t;
  if(!list.length)t='Você ainda não planejou blocos para hoje.';
  else if(cur)t='Agora: '+cur.t+', até '+mm(cur.s+cur.d)+'.'+(nxt?' Em seguida, '+nxt.t+' às '+mm(nxt.s)+'.':'');
  else if(nxt)t='Seu dia tem '+list.length+(list.length===1?' bloco':' blocos')+'. O próximo é '+nxt.t+', às '+mm(nxt.s)+'.';
  else t='Os blocos de hoje terminaram. Hora de descansar.';
  $('#next-up').textContent=t;
}
function renderAgenda(){renderGrid();renderDayList();renderSug();renderNext();}
renderAgenda();
setInterval(()=>{renderGrid();renderNext();},60000);

/* ---------- Estudos ---------- */
const svgNs=(w,h,label)=>'<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'">';
function barPath(x,y,w,B,r){
  return 'M'+x+' '+B+'V'+(y+r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'H'+(x+w-r)+'Q'+(x+w)+' '+y+' '+(x+w)+' '+(y+r)+'V'+B+'Z';
}
function renderStudy(){
  const vals=[2,3,1.5,2.5,3.5,1,0.5];
  const W=560,HH=230,L=42,R=552,T=18,B=190,MAX=4;
  const y=v=>B-(B-T)*v/MAX,slot=(R-L)/7,bw=34;
  const wdShort=new Intl.DateTimeFormat('pt-BR',{weekday:'short'});
  let s=svgNs(W,HH,'Horas de estudo nos últimos sete dias');
  for(let g=0;g<=MAX;g++){
    s+='<line class="gl" x1="'+L+'" x2="'+R+'" y1="'+y(g)+'" y2="'+y(g)+'"/><text class="ax" x="'+(L-8)+'" y="'+(y(g)+4)+'" text-anchor="end">'+(g===0?'0':g+' h')+'</text>';
  }
  vals.forEach((v,i)=>{
    const x=L+i*slot+(slot-bw)/2,last=i===6;
    s+='<path class="bar'+(last?' now':'')+'" d="'+barPath(x,y(v),bw,B,6)+'"/>';
    s+='<text class="val" x="'+(x+bw/2)+'" y="'+(y(v)-7)+'" text-anchor="middle">'+num1.format(v)+' h</text>';
    const lab=last?'Hoje':cap(wdShort.format(days7[i]).replace('.',''));
    s+='<text class="ax" x="'+(x+bw/2)+'" y="'+(B+20)+'" text-anchor="middle">'+lab+'</text>';
  });
  s+='<line class="goal" x1="'+L+'" x2="'+R+'" y1="'+y(2)+'" y2="'+y(2)+'"/></svg>';
  $('#study-chart').innerHTML=s;
  const total=vals.reduce((a,b)=>a+b,0);
  $('#study-total').textContent=num1.format(total)+' h de 15 h na semana';

  const subs=[
    {n:'Cálculo II',done:17,total:25},
    {n:'Inglês (B2)',done:18,total:40},
    {n:'Programação',done:33,total:40},
    {n:'Estatística',done:6,total:20}
  ];
  $('#subjects').innerHTML=subs.map(x=>{
    const p=Math.round(x.done/x.total*100);
    return '<div class="sub-r"><div class="top-l"><span>'+esc(x.n)+'</span><span>'+x.done+' de '+x.total+' aulas · '+p+'%</span></div><div class="bar-track" role="progressbar" aria-label="Progresso em '+esc(x.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><div class="bar-fill" style="width:'+p+'%"></div></div></div>';
  }).join('');

  const fmtDay=new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'short'});
  const dues=[
    {off:5,t:'Entrega do artigo',sub:'Estatística'},
    {off:9,t:'Prova de Cálculo II',sub:'Cálculo II'},
    {off:14,t:'Simulado de inglês',sub:'Inglês (B2)'},
    {off:21,t:'Projeto final',sub:'Programação'}
  ];
  $('#due-list').innerHTML=dues.map(d=>{
    const dt=new Date(today);dt.setDate(dt.getDate()+d.off);
    return '<li><div><b>'+esc(d.t)+'</b><small>'+esc(d.sub)+' · '+fmtDay.format(dt).replace('.','')+'</small></div><span class="tag'+(d.off<=7?' warn':'')+'">em '+d.off+' dias</span></li>';
  }).join('');
  const calc=subs[0],rest=calc.total-calc.done,days=dues[1].off,slack=days-rest;
  $('#due-insight').innerHTML='<svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>Faltam '+rest+' aulas de Cálculo II e '+days+' dias até a prova. '+(slack>0?'Uma aula por dia fecha o conteúdo com '+slack+(slack===1?' dia':' dias')+' de folga para revisar.':'Será preciso mais de uma aula por dia para fechar o conteúdo a tempo.');
}
renderStudy();

/* ---------- Finanças ---------- */
const INCOME=6800,GOAL=12000,SAVED=8400;
const budgets={'Moradia':1700,'Mercado':900,'Transporte':350,'Lazer':300,'Saúde':250,'Educação':450,'Assinaturas':120};
const d0=today.getDate(),dim0=new Date(today.getFullYear(),today.getMonth()+1,0).getDate();
const txKey='gastos:'+today.getFullYear()+'-'+(today.getMonth()+1);
const seedTx=[
  ['Aluguel','Moradia',1650,.03],['Compra do mês','Mercado',412.60,.10],['Feira','Mercado',129.70,.45],['Compras da semana','Mercado',300,.78],
  ['Combustível','Transporte',220,.30],['Aplicativo de transporte','Transporte',90,.62],['Cinema e jantar','Lazer',165.90,.55],['Livraria','Lazer',100,.85],
  ['Consulta','Saúde',180,.40],['Curso de inglês','Educação',420,.15],['Streaming e apps','Assinaturas',96.70,.07]
].map((r,i)=>({id:'s'+i,t:r[0],c:r[1],v:r[2],d:Math.max(1,Math.round(r[3]*d0))}));
let tx=store.get(txKey,null)||seedTx;
const sumVals=o=>Object.keys(o).reduce((a,k)=>a+o[k],0);
function parseMoney(s){
  s=String(s).trim().replace(/[R$\s]/g,'');
  if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');
  const n=Number(s);return isFinite(n)?n:NaN;
}
function renderFin(){
  const spent=tx.reduce((a,t)=>a+t.v,0),saldo=INCOME-spent,budgetTotal=sumVals(budgets);
  $('#fin-summary').innerHTML='<div><small>Saldo do mês</small><strong class="'+(saldo>=0?'pos':'')+'">'+brl.format(saldo)+'</strong></div><div><small>Receitas</small><strong>'+brl.format(INCOME)+'</strong></div><div><small>Despesas</small><strong>'+brl.format(spent)+'</strong></div>';

  // gráfico acumulado
  const daily=Array.from({length:d0},()=>0);
  tx.forEach(t=>{const i=Math.min(d0,Math.max(1,t.d))-1;daily[i]+=t.v;});
  const cum=[];daily.reduce((a,v,i)=>{cum[i]=a+v;return a+v;},0);
  const W=560,HH=240,L=48,R=548,T=18,B=196;
  const top=Math.max(budgetTotal,spent)*1.08,step=top>6000?2000:1000,maxY=Math.ceil(top/step)*step;
  const x=d=>dim0>1?L+(R-L)*(d-1)/(dim0-1):L,y=v=>B-(B-T)*v/maxY;
  let s=svgNs(W,HH,'Gasto acumulado ao longo do mês comparado ao ritmo do orçamento');
  s+='<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:#10B981;stop-opacity:.4"/><stop offset="1" style="stop-color:#10B981;stop-opacity:0"/></linearGradient></defs>';
  for(let v=0;v<=maxY;v+=step){
    s+='<line class="gl" x1="'+L+'" x2="'+R+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="ax" x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+(v===0?'0':(v/1000)+' mil')+'</text>';
  }
  Array.from(new Set([1,8,15,22,dim0])).forEach(d=>{
    s+='<text class="ax" x="'+x(d)+'" y="'+(B+20)+'" text-anchor="middle">'+d+'</text>';
  });
  s+='<line class="goal" x1="'+x(1)+'" y1="'+y(budgetTotal/dim0)+'" x2="'+x(dim0)+'" y2="'+y(budgetTotal)+'"/>';
  const pts=cum.map((v,i)=>x(i+1)+','+y(v));
  s+='<path d="M'+x(1)+','+B+' L'+pts.join(' L')+' L'+x(d0)+','+B+'Z" fill="url(#fg)"/>';
  s+='<polyline class="line" points="'+pts.join(' ')+'"/>';
  s+='<circle class="pt" cx="'+x(d0)+'" cy="'+y(spent)+'" r="5"/>';
  s+='<text class="pt-l" x="'+(x(d0)-10)+'" y="'+(y(spent)-12)+'" text-anchor="end">'+brl0.format(spent)+'</text></svg>';
  $('#fin-chart').innerHTML=s;

  const proj=spent/d0*dim0;
  $('#fin-proj').innerHTML='<svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>'+(proj<=budgetTotal
    ?'No ritmo atual você fecha o mês em '+brl0.format(proj)+', '+brl0.format(budgetTotal-proj)+' abaixo do orçamento de '+brl0.format(budgetTotal)+'.'
    :'No ritmo atual você fecha o mês em '+brl0.format(proj)+', '+brl0.format(proj-budgetTotal)+' acima do orçamento de '+brl0.format(budgetTotal)+'. Vale reduzir gastos nas categorias em alerta.');

  // categorias
  $('#cats').innerHTML=Object.keys(budgets).map(c=>{
    const sp=tx.filter(t=>t.c===c).reduce((a,t)=>a+t.v,0),lim=budgets[c],r=sp/lim;
    const cls=r>1?'over':(r>=.85?'warn':'');
    const hint=r>1?'Acima do limite':(r>=.85?'Perto do limite':'');
    return '<div class="cat '+cls+'"><div class="top-l"><span>'+c+'</span><span>'+brl0.format(sp)+' de '+brl0.format(lim)+'</span></div><div class="bar-track" role="progressbar" aria-label="'+c+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,Math.round(r*100))+'"><div class="bar-fill" style="width:'+Math.min(100,r*100)+'%"></div></div>'+(hint?'<small>'+hint+'</small>':'')+'</div>';
  }).join('');

  // lançamentos
  const mo=pad(today.getMonth()+1);
  $('#tx-list').innerHTML=tx.slice().sort((a,b)=>b.d-a.d||String(b.id).localeCompare(String(a.id))).slice(0,6).map(t=>'<li><time>'+pad(t.d)+'/'+mo+'</time><div class="d"><span>'+esc(t.t)+'</span><small>'+esc(t.c)+'</small></div><span class="v">−'+brl.format(t.v)+'</span></li>').join('');

  // meta de economia
  const p=Math.round(SAVED/GOAL*100);
  const meses=saldo>0?Math.ceil((GOAL-SAVED)/saldo):null;
  $('#goal').innerHTML='<div class="goal-v"><strong>'+brl0.format(SAVED)+'</strong><span>de '+brl0.format(GOAL)+' · reserva de emergência</span></div><div class="bar-track" role="progressbar" aria-label="Meta de economia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><div class="bar-fill" style="width:'+p+'%"></div></div><p class="insight"><svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>'+(meses===null?'Com o saldo negativo deste mês, a meta não avança. Reduza despesas para voltar a guardar.':'Se você guardar o saldo deste mês ('+brl0.format(saldo)+'), a meta fecha em cerca de '+meses+(meses===1?' mês.':' meses.'))+'</p>';
}
$('#f-cat2').innerHTML=Object.keys(budgets).map(c=>'<option value="'+c+'">'+c+'</option>').join('');
$('#fin-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#fin-msg');msg.className='msg';
  const desc=$('#f-desc').value.trim(),val=parseMoney($('#f-val').value),cat=$('#f-cat2').value;
  if(!desc){msg.textContent='Descreva o gasto.';$('#f-desc').focus();return;}
  if(!(val>0)||val>1e7){msg.textContent='Digite um valor maior que zero, como 25,90.';$('#f-val').focus();return;}
  tx.push({id:'u'+Date.now(),t:desc,c:cat,v:Math.round(val*100)/100,d:d0});
  store.set(txKey,tx);renderFin();
  const g=metas.find(m=>m.id==='gastos');if(g&&g.done<g.target){g.done=g.target;saveMetas();renderMetas();}
  $('#f-desc').value='';$('#f-val').value='';
  msg.className='msg ok';msg.textContent='Gasto adicionado em '+cat+'.';
});
renderFin();
})();
