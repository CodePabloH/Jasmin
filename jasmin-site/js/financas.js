/* Jasmin · página Finanças: lançamentos, orçamento por categoria, projeção do mês e meta de economia */
(function(){
'use strict';
const J=window.Jasmin,$=J.$,esc=J.esc,pad=J.pad,B0=J.BUDGETS;
const d0=J.d0,dim0=J.dim0;
let tx=J.getTx();
const svgOpen=(w,h,label)=>'<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'">';

function render(){
  const income=J.getProfile().income;
  const spent=J.spent(tx),saldo=income-spent,budgetTotal=J.budgetTotal();

  $('#fin-summary').innerHTML='<div><small>Saldo do mês</small><strong class="'+(saldo>=0?'pos':'neg')+'">'+J.brl.format(saldo)+'</strong></div><div><small>Receitas</small><strong>'+J.brl.format(income)+'</strong></div><div><small>Despesas</small><strong>'+J.brl.format(spent)+'</strong></div>';

  /* gráfico do gasto acumulado */
  const last=Math.min(dim0,Math.max(d0,...tx.map(t=>t.d))); /* último dia com dados */
  const daily=Array.from({length:last},()=>0);
  tx.forEach(t=>{daily[Math.min(last,Math.max(1,t.d))-1]+=t.v;});
  const cum=[];daily.reduce((a,v,i)=>{cum[i]=a+v;return a+v;},0);
  const W=560,HH=240,L=48,R=548,T=18,B=196;
  const top=Math.max(budgetTotal,spent)*1.08,step=top>6000?2000:1000,maxY=Math.ceil(top/step)*step;
  const x=d=>dim0>1?L+(R-L)*(d-1)/(dim0-1):L,y=v=>B-(B-T)*v/maxY;
  let s=svgOpen(W,HH,'Gasto acumulado ao longo do mês comparado ao ritmo do orçamento');
  s+='<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:#10B981;stop-opacity:.4"/><stop offset="1" style="stop-color:#10B981;stop-opacity:0"/></linearGradient></defs>';
  for(let v=0;v<=maxY;v+=step){
    s+='<line class="gl" x1="'+L+'" x2="'+R+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="ax" x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+(v===0?'0':(v/1000)+' mil')+'</text>';
  }
  Array.from(new Set([1,8,15,22,dim0])).forEach(d=>{s+='<text class="ax" x="'+x(d)+'" y="'+(B+20)+'" text-anchor="middle">'+d+'</text>';});
  s+='<line class="goal" x1="'+x(1)+'" y1="'+y(budgetTotal/dim0)+'" x2="'+x(dim0)+'" y2="'+y(budgetTotal)+'"/>';
  const pts=cum.map((v,i)=>x(i+1)+','+y(v));
  s+='<path class="area" d="M'+x(1)+','+B+' L'+pts.join(' L')+' L'+x(last)+','+B+'Z" fill="url(#fg)"/>';
  s+='<polyline class="line" pathLength="1" points="'+pts.join(' ')+'"/>';
  const nearL=x(last)<L+90;
  s+='<circle class="pt" cx="'+x(last)+'" cy="'+y(spent)+'" r="5"/>';
  s+='<text class="pt-l" x="'+(x(last)+(nearL?10:-10))+'" y="'+(y(spent)-12)+'" text-anchor="'+(nearL?'start':'end')+'">'+J.brl0.format(spent)+'</text></svg>';
  $('#fin-chart').innerHTML=s;

  const sv=[saldo,income,spent];
  J.$$('#fin-summary strong').forEach((el,i)=>J.countUp(el,sv[i],v=>J.brl.format(v),900));

  const proj=spent/last*dim0;
  $('#fin-proj').innerHTML='<svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>'+(proj<=budgetTotal
    ?'No ritmo atual você fecha o mês em '+J.brl0.format(proj)+', '+J.brl0.format(budgetTotal-proj)+' abaixo do orçamento de '+J.brl0.format(budgetTotal)+'.'
    :'No ritmo atual você fecha o mês em '+J.brl0.format(proj)+', '+J.brl0.format(proj-budgetTotal)+' acima do orçamento de '+J.brl0.format(budgetTotal)+'. Vale reduzir gastos nas categorias em alerta.');

  /* categorias */
  $('#cats').innerHTML=Object.keys(B0).map(c=>{
    const sp=tx.filter(t=>t.c===c).reduce((a,t)=>a+t.v,0),lim=B0[c],r=sp/lim;
    const cls=r>1?'over':(r>=.85?'warn':''),hint=r>1?'Acima do limite':(r>=.85?'Perto do limite':'');
    return '<div class="cat '+cls+'"><div class="top-l"><span>'+c+'</span><span>'+J.brl0.format(sp)+' de '+J.brl0.format(lim)+'</span></div><div class="bar-track" role="progressbar" aria-label="'+c+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,Math.round(r*100))+'"><div class="bar-fill" style="width:'+Math.min(100,r*100)+'%"></div></div>'+(hint?'<small>'+hint+'</small>':'')+'</div>';
  }).join('');

  /* lançamentos recentes */
  const mo=pad(J.today.getMonth()+1);
  $('#tx-list').innerHTML=tx.slice().sort((a,b)=>b.d-a.d||String(b.id).localeCompare(String(a.id))).slice(0,8).map(t=>'<li><time>'+pad(t.d)+'/'+mo+'</time><div class="d"><span>'+esc(t.t)+'</span><small>'+esc(t.c)+'</small></div><span class="v">−'+J.brl.format(t.v)+'</span><button class="x" type="button" data-rm="'+t.id+'" aria-label="Remover lançamento '+esc(t.t)+'">×</button></li>').join('')||'<li class="list-empty">Nenhum gasto neste mês.</li>';

  /* meta de economia */
  const p=Math.round(J.SAVED/J.GOAL*100),meses=saldo>0?Math.ceil((J.GOAL-J.SAVED)/saldo):null;
  $('#goal').innerHTML='<div class="stat"><strong>'+J.brl0.format(J.SAVED)+'</strong><span>de '+J.brl0.format(J.GOAL)+' · reserva de emergência</span></div><div class="bar-track" role="progressbar" aria-label="Meta de economia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><div class="bar-fill" style="width:'+p+'%"></div></div><p class="insight"><svg class="i" aria-hidden="true"><use href="#i-spark"/></svg>'+(meses===null?'Com o saldo negativo deste mês, a meta não avança. Reduza despesas para voltar a guardar.':'Se você guardar o saldo deste mês ('+J.brl0.format(saldo)+'), a meta fecha em cerca de '+meses+(meses===1?' mês.':' meses.'))+'</p>';
}
$('#tx-list').addEventListener('click',e=>{
  const r=e.target.closest('[data-rm]');if(!r)return;
  tx=tx.filter(t=>t.id!==r.dataset.rm);J.setTx(tx);render();
});
$('#f-cat2').innerHTML=Object.keys(B0).map(c=>'<option value="'+c+'">'+c+'</option>').join('');
$('#fin-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#fin-msg');msg.className='msg';
  const desc=$('#f-desc').value.trim(),val=J.parseMoney($('#f-val').value),cat=$('#f-cat2').value;
  if(!desc){msg.textContent='Descreva o gasto.';$('#f-desc').focus();return;}
  if(!(val>0)||val>1e7){msg.textContent='Digite um valor maior que zero, como 25,90.';$('#f-val').focus();return;}
  tx.push({id:'u'+Date.now(),t:desc,c:cat,v:Math.round(val*100)/100,d:d0});
  J.setTx(tx);
  J.bumpMeta('gastos',true); /* registrar um gasto cumpre a meta "Registrar os gastos do dia" em Hoje */
  render();
  $('#f-desc').value='';$('#f-val').value='';
  msg.className='msg ok';msg.textContent='Gasto adicionado em '+cat+'. Sua meta de registro do dia foi cumprida.';
});
render();
})();
