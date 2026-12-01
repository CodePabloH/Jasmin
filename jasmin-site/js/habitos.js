/* Jasmin · página Hábitos: acompanhar hábitos, gerenciar metas do dia e ver a constância dos últimos 28 dias */
(function(){
'use strict';
const J=window.Jasmin,$=J.$,esc=J.esc,ymd=J.ymd;
const wdNarrow=new Intl.DateTimeFormat('pt-BR',{weekday:'narrow'});
const wdLong=new Intl.DateTimeFormat('pt-BR',{weekday:'long'});

/* ----- Hábitos ----- */
function renderHabits(){
  const defs=J.habitDefs(),checks=J.habitChecks(),days7=J.days(7),days30=J.days(30);
  $('#habits').innerHTML=defs.map(h=>{
    const arr=checks[h]||[],set=new Set(arr),s=J.streak(arr);
    const p30=Math.round(days30.filter(d=>set.has(ymd(d))).length/30*100);
    const cells=days7.map(d=>{
      const k=ymd(d),on=set.has(k),isT=k===J.todayKey;
      return '<button class="dot'+(isT?' today':'')+'" type="button" aria-pressed="'+on+'" data-h="'+esc(h)+'" data-d="'+k+'" aria-label="'+esc(h)+', '+wdLong.format(d)+(isT?' (hoje)':'')+'">'+(on?J.ICON_CHECK:wdNarrow.format(d).toUpperCase())+'</button>';
    }).join('');
    return '<div class="hab-row"><div class="hab-name"><b>'+esc(h)+'</b><small>Sequência: '+s+(s===1?' dia':' dias')+' · '+p30+'% nos últimos 30 dias</small></div><div class="hab-dots">'+cells+'<button class="x" type="button" data-rm="'+esc(h)+'" aria-label="Remover hábito '+esc(h)+'">×</button></div></div>';
  }).join('')||'<p class="list-empty">Nenhum hábito ainda. Crie o primeiro abaixo.</p>';
  $('#hab-count').textContent=J.habitsDoneToday()+' de '+defs.length+' hoje';
  renderHeat();
}
$('#habits').addEventListener('click',e=>{
  const rm=e.target.closest('[data-rm]'),b=e.target.closest('.dot');
  if(rm){
    const name=rm.dataset.rm,checks=J.habitChecks();
    delete checks[name];J.setHabitChecks(checks);
    J.setHabitDefs(J.habitDefs().filter(h=>h!==name));
    renderHabits();return;
  }
  if(!b)return;
  const h=b.dataset.h,k=b.dataset.d,checks=J.habitChecks(),arr=checks[h]||(checks[h]=[]);
  const i=arr.indexOf(k);
  if(i>=0)arr.splice(i,1);else arr.push(k);
  J.setHabitChecks(checks);renderHabits();
  const nb=J.$$('.dot').find(x=>x.dataset.h===h&&x.dataset.d===k);
  if(nb){nb.focus();if(nb.getAttribute('aria-pressed')==='true')nb.classList.add('pop');}
});
$('#hab-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#hab-msg');msg.className='msg';
  const n=$('#f-hab').value.trim(),defs=J.habitDefs();
  if(!n){msg.textContent='Dê um nome ao hábito.';$('#f-hab').focus();return;}
  if(defs.some(h=>h.toLowerCase()===n.toLowerCase())){msg.textContent='Você já acompanha esse hábito.';return;}
  const checks=J.habitChecks();checks[n]=[];
  J.setHabitChecks(checks);defs.push(n);J.setHabitDefs(defs);
  $('#f-hab').value='';renderHabits();
  msg.className='msg ok';msg.textContent='Hábito adicionado. Ele também aparece na página Hoje.';
});

/* ----- Constância dos últimos 28 dias ----- */
let heatAnim=true; /* as células entram animadas só na primeira vez */
function renderHeat(){
  const defs=J.habitDefs(),checks=J.habitChecks(),days=J.days(28);
  if(!defs.length){$('#heat').innerHTML='';$('#heat-info').textContent='Crie um hábito para ver a sua constância.';return;}
  let sumPct=0;
  $('#heat').innerHTML=days.map((d,di)=>{
    const k=ymd(d);
    const n=defs.filter(h=>(checks[h]||[]).indexOf(k)>=0).length,r=n/defs.length;
    sumPct+=r;
    const lv=r===0?0:(r<=.25?1:(r<=.5?2:(r<=.75?3:4)));
    return '<span class="l'+lv+(heatAnim?' a':'')+'" style="--i:'+di+'" title="'+d.getDate()+'/'+J.pad(d.getMonth()+1)+': '+n+' de '+defs.length+'" aria-label="'+d.getDate()+'/'+J.pad(d.getMonth()+1)+': '+n+' de '+defs.length+' hábitos">'+d.getDate()+'</span>';
  }).join('');
  heatAnim=false;
  $('#heat-info').textContent='Em média, você cumpriu '+Math.round(sumPct/28*100)+'% dos seus hábitos por dia nas últimas quatro semanas.';
}

/* ----- Metas do dia (compartilhadas com a página Hoje) ----- */
const renderMetas=J.mountMetas($('#metas'),{removable:true,bar:$('#meta-bar'),pct:$('#meta-pct')});
$('#meta-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#meta-msg');msg.className='msg';
  const t=$('#f-meta').value.trim(),alvo=parseInt($('#f-alvo').value,10);
  if(!t){msg.textContent='Dê um nome à meta.';$('#f-meta').focus();return;}
  if(!(alvo>=1&&alvo<=999)){msg.textContent='Informe a quantidade, de 1 a 999.';$('#f-alvo').focus();return;}
  const defs=J.metaDefs();
  const m={id:'m'+Date.now(),t:t,target:alvo};
  if(alvo>1)m.step=Math.max(1,Math.round(alvo/5));
  defs.push(m);J.setMetaDefs(defs);
  renderMetas();
  $('#f-meta').value='';$('#f-alvo').value='1';
  msg.className='msg ok';msg.textContent='Meta adicionada. Ela aparece na página Hoje.';
});

renderHabits();
})();
