/* Jasmin · núcleo compartilhado: ícones, formatação, dados e regras usadas por todas as páginas.
   Todas as páginas leem e gravam nos mesmos dados (localStorage), por isso uma ação em uma página
   aparece nas outras: agenda -> Hoje, gastos -> metas, estudos -> Hoje, ajustes -> saudação. */
(function(){
'use strict';
const J=window.Jasmin={};

/* ---------- Utilitários ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseYmd=s=>{const p=String(s).split('-').map(Number);return new Date(p[0],p[1]-1,p[2]);};
const validYmd=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&ymd(parseYmd(s))===s;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const mm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const toMin=s=>{const p=String(s).split(':').map(Number);return p[0]*60+p[1];};
Object.assign(J,{$,$$,pad,ymd,parseYmd,validYmd,esc,cap,mm,toMin});
J.brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
J.brl0=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
J.num1=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
J.fmtLong=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
J.today=new Date();
J.todayKey=ymd(J.today);
J.reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
J.daysFromToday=n=>{const d=new Date(J.today);d.setDate(d.getDate()+n);return d;};
J.days=n=>Array.from({length:n},(_,i)=>J.daysFromToday(-(n-1-i)));
J.daysUntil=s=>Math.round((parseYmd(s)-parseYmd(J.todayKey))/86400000);
J.greeting=h=>h<12?'Bom dia':(h<18?'Boa tarde':'Boa noite');
J.hours=h=>{const t=Math.round(h*60),H=Math.floor(t/60),M=t%60;return H?(H+' h'+(M?' '+M+' min':'')):(M+' min');};
J.parseMoney=s=>{s=String(s).trim().replace(/[R$\s]/g,'');if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)?n:NaN;};
J.ICON_CHECK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-6.5"/></svg>';
/* Número que sobe até o valor final (sem movimento, mostra o valor direto) */
J.countUp=function(el,to,fmt,dur){
  if(!el)return;
  el.textContent=fmt(to);
  if(J.reduce||!window.requestAnimationFrame)return;
  const t0=performance.now();
  (function step(t){
    const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=fmt(p<1?to*e:to);
    if(p<1)requestAnimationFrame(step);
  })(t0);
};

/* ---------- Armazenamento ---------- */
J.store={
  get(k,d){try{const v=localStorage.getItem('jasmin:'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
  set(k,v){try{localStorage.setItem('jasmin:'+k,JSON.stringify(v));}catch(e){}},
  clearAll(){try{Object.keys(localStorage).filter(k=>k.indexOf('jasmin:')===0).forEach(k=>localStorage.removeItem(k));}catch(e){}}
};

/* ---------- Ícones e logo (uma vez, para todas as páginas) ---------- */
J.SPRITE='<svg class="sprite" aria-hidden="true" focusable="false"><defs>'+
'<linearGradient id="pg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0B6B4C"/><stop offset=".5" stop-color="#10B981"/><stop offset="1" stop-color="#6EF2B8"/></linearGradient>'+
'<g id="petal"><path d="M100 100C70 84 66 44 100 14C134 44 130 84 100 100Z" fill="url(#pg)" fill-opacity=".9" stroke="#A7FFD6" stroke-opacity=".5" stroke-width=".8"/>'+
'<path d="M100 100C100 72 100 42 100 14C134 44 130 84 100 100Z" fill="#FFFFFF" fill-opacity=".1"/><path d="M100 94V40" stroke="#FFFFFF" stroke-opacity=".28" stroke-width=".8" fill="none"/></g></defs>'+
'<symbol id="flower" viewBox="0 0 200 200"><use href="#petal"/><use href="#petal" transform="rotate(72 100 100)"/><use href="#petal" transform="rotate(144 100 100)"/><use href="#petal" transform="rotate(216 100 100)"/><use href="#petal" transform="rotate(288 100 100)"/>'+
'<circle cx="100" cy="100" r="15" fill="none" stroke="#E9D49A" stroke-opacity=".25" stroke-width="5"/><circle cx="100" cy="100" r="11" fill="#07110E" stroke="#E9D49A" stroke-width="3.2"/></symbol>'+
'<symbol id="i-home" viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></symbol>'+
'<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></symbol>'+
'<symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4"/></symbol>'+
'<symbol id="i-wallet" viewBox="0 0 24 24"><path d="M4 7a2 2 0 0 1 2-2h12v3"/><rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="16.5" cy="13.5" r="1.2"/></symbol>'+
'<symbol id="i-timer" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></symbol>'+
'<symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></symbol>'+
'<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.8"/></symbol>'+
'<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/></symbol>'+
'<symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></symbol>'+
'</svg>';
(function(){const d=document.createElement('div');d.innerHTML=J.SPRITE;document.body.insertBefore(d.firstChild,document.body.firstChild);})();

/* ---------- Perfil e ajustes ---------- */
J.getProfile=()=>Object.assign({name:'',wake:'06:30',bed:'23:00',income:6800,about:''},J.store.get('profile',{}));
J.setProfile=p=>J.store.set('profile',p);

/* ---------- Metas do dia ---------- */
const metaSeed=[
  {id:'planejar',t:'Planejar o dia',target:1},
  {id:'foco',t:'Blocos de foco',target:2},
  {id:'treino',t:'Treino',target:1},
  {id:'leitura',t:'Ler 20 páginas',target:20,step:4},
  {id:'gastos',t:'Registrar os gastos do dia',target:1}
];
const metaDoneSeed={planejar:1,foco:1,leitura:8};
J.metaDefs=()=>J.store.get('meta-defs',null)||metaSeed.map(x=>Object.assign({},x));
J.setMetaDefs=a=>J.store.set('meta-defs',a);
J.metaDone=k=>J.store.get('meta-done:'+k,null)||(k===J.todayKey?Object.assign({},metaDoneSeed):{});
J.setMetaDone=(k,o)=>J.store.set('meta-done:'+k,o);
J.metaPct=()=>{
  const defs=J.metaDefs(),done=J.metaDone(J.todayKey);
  if(!defs.length)return 0;
  return Math.round(defs.reduce((s,m)=>s+Math.min(1,(done[m.id]||0)/m.target),0)/defs.length*100);
};
J.bumpMeta=(id,full)=>{
  const defs=J.metaDefs(),m=defs.find(x=>x.id===id);if(!m)return;
  const done=J.metaDone(J.todayKey);
  done[id]=full?m.target:Math.min(m.target,(done[id]||0)+1);
  J.setMetaDone(J.todayKey,done);
};
/* Lista de metas com marcação, contador e (opcional) remoção. Usada em Hoje e em Hábitos. */
J.mountMetas=function(ul,opts){
  opts=opts||{};
  function render(){
    const defs=J.metaDefs(),done=J.metaDone(J.todayKey);
    ul.innerHTML=defs.map(m=>{
      const d=done[m.id]||0,full=d>=m.target;
      const counter=m.target>1?'<span class="count">'+d+'/'+m.target+'</span><button class="mini" type="button" data-meta-add="'+m.id+'" aria-label="Somar progresso: '+esc(m.t)+'"'+(full?' disabled':'')+'>+</button>':'';
      const rm=opts.removable?'<button class="x" type="button" data-meta-rm="'+m.id+'" aria-label="Remover meta: '+esc(m.t)+'">×</button>':'';
      return '<li class="meta'+(full?' is-done':'')+'"><button class="meta-main" type="button" role="checkbox" aria-checked="'+full+'" data-meta="'+m.id+'"><span class="box">'+J.ICON_CHECK+'</span><span class="meta-t">'+esc(m.t)+'</span></button>'+counter+rm+'</li>';
    }).join('')||'<li class="list-empty">Nenhuma meta ainda. Adicione a primeira.</li>';
    const pct=J.metaPct();
    if(opts.bar)opts.bar.style.width=pct+'%';
    if(opts.pct)opts.pct.textContent=pct+'%';
    if(opts.onRender)opts.onRender(pct);
  }
  ul.addEventListener('click',e=>{
    const add=e.target.closest('[data-meta-add]'),tg=e.target.closest('[data-meta]'),rm=e.target.closest('[data-meta-rm]');
    const defs=J.metaDefs(),done=J.metaDone(J.todayKey);
    if(rm){J.setMetaDefs(defs.filter(m=>m.id!==rm.dataset.metaRm));}
    else if(add){const m=defs.find(x=>x.id===add.dataset.metaAdd);if(m){done[m.id]=Math.min(m.target,(done[m.id]||0)+(m.step||1));J.setMetaDone(J.todayKey,done);}}
    else if(tg){const m=defs.find(x=>x.id===tg.dataset.meta);if(m){done[m.id]=(done[m.id]||0)>=m.target?0:m.target;J.setMetaDone(J.todayKey,done);}}
    else return;
    render();
    const hit=add||tg;
    if(hit){
      const id=add?add.dataset.metaAdd:tg.dataset.meta;
      const li=ul.querySelector('[data-meta="'+id+'"]');
      if(li&&li.getAttribute('aria-checked')==='true')li.querySelector('.box').classList.add('pop');
    }
  });
  render();
  return render;
};

/* ---------- Hábitos ---------- */
J.habitDefs=()=>J.store.get('habit-defs',null)||['Meditar','Exercício','Leitura','Sem celular antes de dormir','Beber 2 litros de água'];
J.setHabitDefs=a=>J.store.set('habit-defs',a);
J.habitChecks=()=>{
  const s=J.store.get('habitos',null);if(s)return s;
  const o={};
  J.habitDefs().forEach((h,i)=>{
    o[h]=[];
    for(let off=1;off<=29;off++){if((i*3+off*5)%7!==0)o[h].push(ymd(J.daysFromToday(-off)));}
    if(i<2)o[h].push(J.todayKey);
  });
  return o;
};
J.setHabitChecks=o=>J.store.set('habitos',o);
J.streak=arr=>{
  const set=new Set(arr||[]),d=new Date(J.today);
  if(!set.has(J.todayKey))d.setDate(d.getDate()-1);
  let n=0;while(set.has(ymd(d))){n++;d.setDate(d.getDate()-1);}
  return n;
};
J.habitsDoneToday=()=>{const c=J.habitChecks();return J.habitDefs().filter(h=>(c[h]||[]).indexOf(J.todayKey)>=0).length;};

/* ---------- Agenda ---------- */
J.CATS={
  rotina:{n:'Rotina',c:'#6EF2B8'},
  planejamento:{n:'Planejamento',c:'#D9C8A0'},
  foco:{n:'Foco',c:'#10B981'},
  estudo:{n:'Estudo',c:'#8CC4E8'},
  saude:{n:'Saúde',c:'#F2A47C'},
  financas:{n:'Finanças',c:'#FBF6EA'}
};
J.H0=6;J.H1=21;
J.seedAgenda=[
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
J.getBlocks=k=>J.store.get('agenda:'+k,null)||(k===J.todayKey?J.seedAgenda.map(b=>Object.assign({},b)):[]);
J.setBlocks=(k,a)=>J.store.set('agenda:'+k,a);
J.sortBlocks=a=>a.slice().sort((x,y)=>x.s-y.s);
J.nextUp=()=>{
  const n=new Date(),nowMin=n.getHours()*60+n.getMinutes(),list=J.sortBlocks(J.getBlocks(J.todayKey));
  const cur=list.find(b=>nowMin>=b.s&&nowMin<b.s+b.d),nxt=list.find(b=>b.s>nowMin);
  let t;
  if(!list.length)t='Você ainda não planejou blocos para hoje.';
  else if(cur)t='Agora: '+cur.t+', até '+mm(cur.s+cur.d)+'.'+(nxt?' Em seguida, '+nxt.t+' às '+mm(nxt.s)+'.':'');
  else if(nxt)t='Seu dia tem '+list.length+(list.length===1?' bloco':' blocos')+'. O próximo é '+nxt.t+', às '+mm(nxt.s)+'.';
  else t='Os blocos de hoje terminaram. Hora de descansar.';
  return t;
};

/* ---------- Estudos ---------- */
J.STUDY_WEEK_GOAL=15;
J.studyLog=()=>{
  const s=J.store.get('study-log',null);if(s)return s;
  const vals=[2,3,1.5,2.5,3.5,1,0.5],o={};
  J.days(7).forEach((d,i)=>{o[ymd(d)]=Math.round(vals[i]*60);});
  return o;
};
J.setStudyLog=o=>J.store.set('study-log',o);
J.studyWeek=()=>{const log=J.studyLog();return J.days(7).map(d=>(log[ymd(d)]||0)/60);};
J.subjects=()=>J.store.get('subjects',null)||[
  {id:'calc',n:'Cálculo II',done:17,total:25},
  {id:'ing',n:'Inglês (B2)',done:18,total:40},
  {id:'prog',n:'Programação',done:33,total:40},
  {id:'est',n:'Estatística',done:6,total:20}
];
J.setSubjects=a=>J.store.set('subjects',a);
J.dues=()=>J.store.get('dues',null)||[
  {id:'d1',t:'Entrega do artigo',sub:'Estatística',date:ymd(J.daysFromToday(5))},
  {id:'d2',t:'Prova de Cálculo II',sub:'Cálculo II',date:ymd(J.daysFromToday(9))},
  {id:'d3',t:'Simulado de inglês',sub:'Inglês (B2)',date:ymd(J.daysFromToday(14))},
  {id:'d4',t:'Projeto final',sub:'Programação',date:ymd(J.daysFromToday(21))}
];
J.setDues=a=>J.store.set('dues',a);
J.nextDue=()=>J.dues().filter(d=>J.daysUntil(d.date)>=0).sort((a,b)=>a.date.localeCompare(b.date))[0]||null;
J.dueLabel=n=>n===0?'hoje':(n===1?'amanhã':(n>1?'em '+n+' dias':'há '+(-n)+(n===-1?' dia':' dias')));

/* ---------- Finanças ---------- */
J.BUDGETS={'Moradia':1700,'Mercado':900,'Transporte':350,'Lazer':300,'Saúde':250,'Educação':450,'Assinaturas':120};
J.d0=J.today.getDate();
J.dim0=new Date(J.today.getFullYear(),J.today.getMonth()+1,0).getDate();
J.txKey='gastos:'+J.today.getFullYear()+'-'+(J.today.getMonth()+1);
J.getTx=()=>J.store.get(J.txKey,null)||[
  ['Aluguel','Moradia',1650,.03],['Compra do mês','Mercado',412.60,.10],['Feira','Mercado',129.70,.45],['Compras da semana','Mercado',300,.78],
  ['Combustível','Transporte',220,.30],['Aplicativo de transporte','Transporte',90,.62],['Cinema e jantar','Lazer',165.90,.55],['Livraria','Lazer',100,.85],
  ['Consulta','Saúde',180,.40],['Curso de inglês','Educação',420,.15],['Streaming e apps','Assinaturas',96.70,.07]
].map((r,i)=>({id:'s'+i,t:r[0],c:r[1],v:r[2],d:Math.max(1,Math.round(r[3]*Math.max(J.d0,28)))}));
/* Os gastos de exemplo se espalham por um mês cheio (mínimo 28 dias), para o gráfico e a projeção fazerem sentido mesmo no começo do mês. */
J.setTx=a=>J.store.set(J.txKey,a);
J.spent=tx=>tx.reduce((a,t)=>a+t.v,0);
J.budgetTotal=()=>Object.keys(J.BUDGETS).reduce((a,k)=>a+J.BUDGETS[k],0);
J.GOAL=12000;J.SAVED=8400;
})();
