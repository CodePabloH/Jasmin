/* Jasmin · página Agenda: planejar qualquer dia, detectar conflitos e aplicar a sugestão inteligente */
(function(){
'use strict';
const J=window.Jasmin,$=J.$,esc=J.esc,pad=J.pad,mm=J.mm,CATS=J.CATS;
const H0=J.H0,H1=J.H1,HPX=56;

/* Dia aberto: vem do calendário (?d=AAAA-MM-DD) ou é hoje */
const qd=new URLSearchParams(location.search).get('d');
let dayKey=qd&&J.validYmd(qd)?qd:J.todayKey;
let blocks=J.getBlocks(dayKey);
let undo=null;
let enterNext=true; /* blocos entram animados ao abrir a página ou trocar de dia, não a cada edição */
const isToday=()=>dayKey===J.todayKey;
const save=()=>J.setBlocks(dayKey,blocks);

function shiftDay(n){
  const d=J.parseYmd(dayKey);d.setDate(d.getDate()+n);
  dayKey=J.ymd(d);blocks=J.getBlocks(dayKey);undo=null;enterNext=true;
  render();
}
$('#d-prev').addEventListener('click',()=>shiftDay(-1));
$('#d-next').addEventListener('click',()=>shiftDay(1));
$('#d-today').addEventListener('click',()=>{dayKey=J.todayKey;blocks=J.getBlocks(dayKey);undo=null;enterNext=true;render();});

function renderTitle(){
  const d=J.parseYmd(dayKey);
  $('#d-title').textContent=J.cap(J.fmtLong.format(d))+(isToday()?' (hoje)':'');
  $('#d-today').hidden=isToday();
}
function renderGrid(){
  const n=new Date(),nowMin=n.getHours()*60+n.getMinutes(),today=isToday();
  const ent=enterNext;enterNext=false;
  let h='';
  for(let hr=H0;hr<=H1;hr++){h+='<div class="hl" style="top:'+((hr-H0)*HPX)+'px"><span>'+pad(hr)+':00</span></div>';}
  J.sortBlocks(blocks).forEach((b,bi)=>{
    const top=(b.s-H0*60)*HPX/60,ht=Math.max(24,b.d*HPX/60-3);
    const st=today?(nowMin>=b.s+b.d?' past':(nowMin>=b.s?' current':'')):'';
    h+='<div class="blk'+st+(ht<34?' sm':'')+(ent?' enter':'')+'" style="--i:'+bi+';top:'+(top+1)+'px;height:'+ht+'px;--c:'+CATS[b.c].c+'"><b>'+esc(b.t)+'</b>'+(ht>=42?'<span>'+mm(b.s)+'–'+mm(b.s+b.d)+'</span>':'')+'</div>';
  });
  if(today&&nowMin>=H0*60&&nowMin<=H1*60){h+='<div class="nowline" style="top:'+((nowMin-H0*60)*HPX/60)+'px"><span>'+mm(nowMin)+'</span></div>';}
  const g=$('#grid');g.style.height=((H1-H0)*HPX)+'px';g.innerHTML=h;
}
function renderList(){
  const list=J.sortBlocks(blocks);
  $('#daylist').innerHTML=list.map(b=>'<li class="day-i" style="--c:'+CATS[b.c].c+'"><time>'+mm(b.s)+'</time><span class="nm"><i></i><span>'+esc(b.t)+'</span></span><span class="du">'+b.d+' min<button class="x" type="button" data-rm="'+b.id+'" aria-label="Remover '+esc(b.t)+'">×</button></span></li>').join('')||'<li class="list-empty">Nenhum bloco neste dia ainda.</li>';
  const tot=blocks.reduce((s,b)=>s+b.d,0)/60;
  $('#ag-stats').textContent=blocks.length+(blocks.length===1?' bloco':' blocos')+' · '+J.num1.format(tot)+' h';
}
function suggestion(){
  const b=blocks.find(x=>x.id==='estudo');if(!b)return null;
  const s=600;if(b.s===s)return null;
  const e=s+b.d;
  return blocks.some(x=>x!==b&&x.s<e&&x.s+x.d>s)?null:b;
}
function renderSug(){
  const el=$('#sug'),b=suggestion();
  if(undo){
    const ub=blocks.find(x=>x.id===undo.id);
    el.innerHTML='<p><strong>'+esc(ub?ub.t:'Bloco')+'</strong> foi movido para '+mm(ub?ub.s:600)+'. A tarde ficou mais livre.</p><button class="btn btn-ghost btn-sm" type="button" id="sug-undo">Desfazer</button>';
  }else if(b){
    el.innerHTML='<p>Seu pico de energia costuma ficar entre 08:00 e 12:00. Mover <strong>'+esc(b.t)+'</strong> de '+mm(b.s)+' para 10:00 usa esse horário e libera a tarde.</p><button class="btn btn-primary btn-sm" type="button" id="sug-apply">Mover para 10:00</button>';
  }else if(!blocks.length){
    el.innerHTML='<p>Este dia está vazio. Comece com a rotina padrão e ajuste o que quiser.</p><button class="btn btn-primary btn-sm" type="button" id="sug-seed">Usar rotina padrão</button>';
  }else{
    el.innerHTML='<p>Sua agenda deste dia já está alinhada com os seus horários de maior energia.</p>';
  }
}
$('#sug').addEventListener('click',e=>{
  if(e.target.id==='sug-apply'){
    const b=suggestion();if(!b)return;
    undo={id:b.id,s:b.s};b.s=600;save();render();
  }else if(e.target.id==='sug-undo'&&undo){
    const b=blocks.find(x=>x.id===undo.id);if(b)b.s=undo.s;
    undo=null;save();render();
  }else if(e.target.id==='sug-seed'){
    blocks=J.seedAgenda.map((b,i)=>Object.assign({},b,{id:b.id==='estudo'?'estudo':'r'+i+'-'+Date.now()}));
    save();render();
  }
});
$('#daylist').addEventListener('click',e=>{
  const r=e.target.closest('[data-rm]');if(!r)return;
  blocks=blocks.filter(b=>b.id!==r.dataset.rm);
  if(undo&&undo.id===r.dataset.rm)undo=null;
  save();render();
});
$('#legend').innerHTML=Object.keys(CATS).map(k=>'<span style="--c:'+CATS[k].c+'"><i></i>'+CATS[k].n+'</span>').join('');
$('#f-cat').innerHTML=Object.keys(CATS).map(k=>'<option value="'+k+'">'+CATS[k].n+'</option>').join('');
$('#ag-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#ag-msg');msg.className='msg';
  const nome=$('#f-nome').value.trim(),ini=$('#f-inicio').value,dur=Number($('#f-dur').value),cat=$('#f-cat').value;
  if(!nome){msg.textContent='Dê um nome ao bloco.';$('#f-nome').focus();return;}
  if(!ini){msg.textContent='Escolha o horário de início.';$('#f-inicio').focus();return;}
  const s=J.toMin(ini),en=s+dur;
  if(s<H0*60||en>H1*60){msg.textContent='O bloco precisa caber entre 06:00 e 21:00.';return;}
  const clash=blocks.find(b=>b.s<en&&b.s+b.d>s);
  if(clash){msg.textContent='Esse horário já está ocupado por "'+clash.t+'" ('+mm(clash.s)+'–'+mm(clash.s+clash.d)+'). Escolha outro.';return;}
  blocks.push({id:'u'+Date.now(),t:nome,s:s,d:dur,c:cat});
  save();render();
  $('#f-nome').value='';
  msg.className='msg ok';msg.textContent='Bloco adicionado às '+mm(s)+'.';
});
function render(){renderTitle();renderGrid();renderList();renderSug();}
render();
setInterval(()=>{if(isToday())renderGrid();},60000);
})();
