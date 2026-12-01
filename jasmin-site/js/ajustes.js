/* Jasmin · página Ajustes: perfil, renda, horários do dia e apagar dados */
(function(){
'use strict';
const J=window.Jasmin,$=J.$;

function load(){
  const p=J.getProfile();
  $('#a-nome').value=p.name;
  $('#a-renda').value=String(p.income).replace('.',',');
  $('#a-acordar').value=p.wake;
  $('#a-dormir').value=p.bed;
  $('#a-sobre').value=p.about;
  awake();
}
function awake(){
  const w=$('#a-acordar').value,b=$('#a-dormir').value;
  if(!w||!b){$('#awake').textContent='';return;}
  let d=J.toMin(b)-J.toMin(w);if(d<=0)d+=1440;
  $('#awake').textContent=J.hours(d/60);
}
$('#a-acordar').addEventListener('input',awake);
$('#a-dormir').addEventListener('input',awake);

$('#set-form').addEventListener('submit',e=>{
  e.preventDefault();
  const msg=$('#set-msg');msg.className='msg';
  const renda=J.parseMoney($('#a-renda').value),w=$('#a-acordar').value,b=$('#a-dormir').value;
  if(!(renda>=0)||renda>1e8){msg.textContent='Informe a renda mensal em reais, como 6.800,00.';$('#a-renda').focus();return;}
  if(!w||!b){msg.textContent='Escolha os horários de acordar e dormir.';return;}
  J.setProfile({name:$('#a-nome').value.trim().slice(0,30),income:renda,wake:w,bed:b,about:$('#a-sobre').value.trim().slice(0,200)});
  const name=$('#a-nome').value.trim();
  $('#greet').textContent=name?J.greeting(new Date().getHours())+', '+name:J.greeting(new Date().getHours());
  $('#avatar').textContent=name?name.charAt(0).toUpperCase():'J';
  msg.className='msg ok';msg.textContent='Ajustes salvos. A saudação, a barra do dia e o saldo já usam esses dados.';
});

/* Apagar dados com confirmação dentro da página (sem janelas do navegador) */
const ask=$('#wipe-ask'),yes=$('#wipe-yes'),no=$('#wipe-no');
ask.addEventListener('click',()=>{ask.hidden=true;yes.hidden=false;no.hidden=false;yes.focus();});
no.addEventListener('click',()=>{ask.hidden=false;yes.hidden=true;no.hidden=true;ask.focus();});
yes.addEventListener('click',()=>{J.store.clearAll();location.reload();});

load();
})();
