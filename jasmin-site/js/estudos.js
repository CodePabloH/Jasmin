/* Jasmin · página Estudos: registrar horas, acompanhar matérias e provas, ritmo ideal até a prova */
(function(){
'use strict';
const J=window.Jasmin,$=J.$,esc=J.esc;
const svgOpen=(w,h,label)=>'<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'">';
function barPath(x,y,w,B,r){return 'M'+x+' '+B+'V'+(y+r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'H'+(x+w-r)+'Q'+(x+w)+' '+y+' '+(x+w)+' '+(y+r)+'V'+B+'Z';}

/* ----- Gráfico dos últimos 7 dias ----- */
function renderChart(){
  const vals=J.studyWeek(),days=J.days(7);
  const W=560,HH=230,L=42,R=552,T=18,B=190;
  const MAX=Math.max(4,Math.ceil(Math.max.apply(null,vals)+0.2));
  const y=v=>B-(B-T)*v/MAX,slot=(R-L)/7,bw=34;
  const wd=new Intl.DateTimeFormat('pt-BR',{weekday:'short'});
  let s=svgOpen(W,HH,'Horas de estudo nos últimos sete dias');
  for(let g=0;g<=MAX;g++){
    s+='<line class="gl" x1="'+L+'" x2="'+R+'" y1="'+y(g)+'" y2="'+y(g)+'"/><text class="ax" x="'+(L-8)+'" y="'+(y(g)+4)+'" text-anchor="end">'+(g===0?'0':g+' h')+'</text>';
  }
  vals.forEach((v,i)=>{
    const x=L+i*slot+(slot-bw)/2,last=i===6;
    if(v>0)s+='<path class="bar'+(last?' now':'')+'" style="--i:'+i+'" d="'+barPath(x,y(v),bw,B,Math.min(6,(B-y(v))/2))+'"/>';
    s+='<text class="val" style="--i:'+i+'" x="'+(x+bw/2)+'" y="'+(y(v)-7)+'" text-anchor="middle">'+J.num1.format(v)+' h</text>';
    s+='<text class="ax" x="'+(x+bw/2)+'" y="'+(B+20)+'" text-anchor="middle">'+(last?'Hoje':J.cap(wd.format(days[i]).replace('.','')))+'</text>';
  });
  s+='<line class="goal" x1="'+L+'" x2="'+R+'" y1="'+y(2)+'" y2="'+y(2)+'"/></svg>';
  $('#study-chart').innerHTML=s;
  const total=vals.reduce((a,b)=>a+b,0),pct=Math.min(100,Math.round(total/J.STUDY_WEEK_GOAL*100));
  $('#study-total').textContent=J.num1.format(total)+' h de '+J.STUDY_WEEK_GOAL+' h na semana';
  $('#week-bar').style.width=pct+'%';
  $('#week-pct').textContent=pct+'%';
}

/* ----- Matérias ----- */
function renderSubjects(){
  const subs=J.subjects();
  $('#subjects').innerHTML=subs.map(x=>{
    const p=Math.round(x.done/x.total*100),full=x.done>=x.total;
    return '<div class="sub-r"><div class="top-l"><span class="nm">'+esc(x.n)+'</span><span class="rt">'+x.done+' de '+x.total+' aulas · '+p+'%'+
      '<button class="mini" type="button" data-plus="'+x.id+'" aria-label="Concluir uma aula de '+esc(x.n)+'"'+(full?' disabled':'')+'>+</button>'+
      '<button class="x" type="button" data-rm-sub="'+x.id+'" aria-label="Remover matéria '+esc(x.n)+'">×</button></span></div>'+
      '<div class="bar-track" role="progressbar" aria-label="Progresso em '+esc(x.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><div class="bar-fill" style="width:'+p+'%"></div></div></div>';
  }).join('')||'<p class="list-empty">Nenhuma matéria ainda. Adicione a primeira abaixo.</p>';
  const opts=subs.map(x=>'<option value="'+esc(x.n)+'">'+esc(x.n)+'</option>').join('');
  $('#st-sub').innerHTML='<option value="">Geral</option>'+opts;
  $('#due-sub').innerHTML='<option value="">Sem matéria</option>'+opts;
}
$('#subjects').addEventListener('click',e=>{
  const subs=J.subjects(),plus=e.target.closest('[data-plus]'),rm=e.target.closest('[data-rm-sub]');
  if(plus){const s=subs.find(x=>x.id===plus.dataset.plus);if(s)s.done=Math.min(s.total,s.done+1);J.setSubjects(subs);}
  else if(rm){J.setSubjects(subs.filter(x=>x.id!==rm.dataset.rmSub));}
  else return;
  renderSubjects();renderDues();
});
$('#sub-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#sub-msg');msg.className='msg';
  const n=$('#sub-nome').value.trim(),total=parseInt($('#sub-total').value,10);
  const subs=J.subjects();
  if(!n){msg.textContent='Dê um nome à matéria.';$('#sub-nome').focus();return;}
  if(!(total>=1&&total<=500)){msg.textContent='Informe o total de aulas, de 1 a 500.';$('#sub-total').focus();return;}
  if(subs.some(x=>x.n.toLowerCase()===n.toLowerCase())){msg.textContent='Você já tem uma matéria com esse nome.';return;}
  subs.push({id:'m'+Date.now(),n:n,done:0,total:total});
  J.setSubjects(subs);renderSubjects();
  $('#sub-nome').value='';
  msg.className='msg ok';msg.textContent='Matéria adicionada.';
});

/* ----- Registrar estudo de hoje (aparece também em Hoje) ----- */
$('#log-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#log-msg');msg.className='msg';
  const min=parseInt($('#st-min').value,10);
  if(!(min>=5&&min<=600)){msg.textContent='Informe de 5 a 600 minutos.';$('#st-min').focus();return;}
  const log=J.studyLog();
  log[J.todayKey]=(log[J.todayKey]||0)+min;
  J.setStudyLog(log);renderChart();
  const sub=$('#st-sub').value;
  msg.className='msg ok';msg.textContent=min+' min registrados'+(sub?' em '+sub:'')+'. Hoje: '+J.hours(log[J.todayKey]/60)+'.';
});

/* ----- Provas e entregas ----- */
function renderDues(){
  const dues=J.dues().slice().sort((a,b)=>a.date.localeCompare(b.date));
  const fmt=new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'short'});
  $('#due-list').innerHTML=dues.map(d=>{
    const n=J.daysUntil(d.date);
    const cls=n<0?' late':(n<=7?' warn':'');
    return '<li><div class="info"><b>'+esc(d.t)+'</b><small>'+(d.sub?esc(d.sub)+' · ':'')+fmt.format(J.parseYmd(d.date)).replace('.','')+'</small></div><span class="rt"><span class="tag'+cls+'">'+J.dueLabel(n)+'</span><button class="x" type="button" data-rm-due="'+d.id+'" aria-label="Remover '+esc(d.t)+'">×</button></span></li>';
  }).join('')||'<li class="list-empty">Nenhuma prova ou entrega cadastrada.</li>';
  renderInsight();
}
function renderInsight(){
  const subs=J.subjects(),el=$('#due-insight');
  const cand=J.dues().filter(d=>d.sub&&J.daysUntil(d.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
  for(const d of cand){
    const s=subs.find(x=>x.n===d.sub);
    if(!s)continue;
    const rest=s.total-s.done,days=J.daysUntil(d.date);
    let t;
    if(rest<=0)t='Você já concluiu todas as aulas de '+s.n+'. Use o tempo até "'+d.t+'" para revisar.';
    else if(days===0)t='"'+d.t+'" é hoje e ainda faltam '+rest+(rest===1?' aula':' aulas')+' de '+s.n+'.';
    else{
      const slack=days-rest;
      t='Faltam '+rest+(rest===1?' aula':' aulas')+' de '+s.n+' e '+days+(days===1?' dia':' dias')+' até "'+d.t+'". '+
        (slack>0?'Uma aula por dia fecha o conteúdo com '+slack+(slack===1?' dia':' dias')+' de folga para revisar.':'Será preciso mais de uma aula por dia para fechar o conteúdo a tempo.');
    }
    el.innerHTML='<svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>'+esc(t);
    el.hidden=false;return;
  }
  el.innerHTML='<svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>Cadastre uma prova ligada a uma matéria para ver o ritmo ideal de estudo.';
  el.hidden=false;
}
$('#due-list').addEventListener('click',e=>{
  const r=e.target.closest('[data-rm-due]');if(!r)return;
  J.setDues(J.dues().filter(d=>d.id!==r.dataset.rmDue));renderDues();
});
const dd=$('#due-date');
dd.value=J.ymd(J.daysFromToday(7));dd.min=J.todayKey;
$('#due-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#due-msg');msg.className='msg';
  const t=$('#due-nome').value.trim(),date=dd.value,sub=$('#due-sub').value;
  if(!t){msg.textContent='Dê um nome à prova ou entrega.';$('#due-nome').focus();return;}
  if(!J.validYmd(date)){msg.textContent='Escolha a data.';dd.focus();return;}
  const dues=J.dues();
  dues.push({id:'d'+Date.now(),t:t,sub:sub,date:date});
  J.setDues(dues);renderDues();
  $('#due-nome').value='';
  msg.className='msg ok';msg.textContent='Adicionado ao calendário da página Hoje.';
});

renderChart();renderSubjects();renderDues();
})();
