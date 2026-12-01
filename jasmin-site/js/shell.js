/* Jasmin · estrutura do painel: menu lateral (ou barra inferior no celular) e barra do topo.
   Cada página do painel só traz o conteúdo; este arquivo monta a navegação entre elas. */
(function(){
'use strict';
const J=window.Jasmin,page=document.body.dataset.page;
const NAV=[
  {k:'hoje',n:'Hoje',i:'i-home',h:'hoje.html'},
  {k:'agenda',n:'Agenda',i:'i-cal',h:'agenda.html'},
  {k:'estudos',n:'Estudos',i:'i-book',h:'estudos.html'},
  {k:'financas',n:'Finanças',i:'i-wallet',h:'financas.html'},
  {k:'habitos',n:'Hábitos',i:'i-target',h:'habitos.html'},
  {k:'ajustes',n:'Ajustes',i:'i-sliders',h:'ajustes.html'}
];
const current=NAV.find(n=>n.k===page)||NAV[0];
const shell=J.$('.shell'),mainIn=J.$('#main-in');

const rail=document.createElement('nav');
rail.className='rail';
rail.setAttribute('aria-label','Seções do painel');
rail.innerHTML='<a class="rail-logo" href="../index.html" aria-label="Jasmin, voltar ao site"><svg viewBox="0 0 200 200" aria-hidden="true"><use href="#flower"/></svg></a>'+
  NAV.map(n=>'<a class="tab" href="'+n.h+'"'+(n.k===page?' aria-current="page"':'')+'><svg class="i" aria-hidden="true"><use href="#'+n.i+'"/></svg><span>'+n.n+'</span></a>').join('');
shell.insertBefore(rail,shell.firstChild);

const bar=document.createElement('header');
bar.className='appbar';
bar.innerHTML='<div class="crumbs"><a class="ab-logo" href="../index.html" aria-label="Jasmin, voltar ao site"><svg viewBox="0 0 200 200" aria-hidden="true"><use href="#flower"/></svg></a><span id="greet"></span><span class="sep" aria-hidden="true">›</span><strong>'+current.n+'</strong></div>'+
  '<div class="ab-right"><a class="btn btn-ghost btn-sm" href="../index.html">Voltar ao site</a><a class="avatar" id="avatar" href="ajustes.html" aria-label="Perfil e ajustes"></a></div>';
mainIn.insertBefore(bar,mainIn.firstChild);

/* entrada escalonada dos cartões */
J.$$('.pn').forEach((el,i)=>el.style.setProperty('--n',Math.min(i,10)));

function paint(){
  const p=J.getProfile(),name=(p.name||'').trim();
  const g=J.greeting(new Date().getHours());
  J.$('#greet').textContent=name?g+', '+name:g;
  J.$('#avatar').textContent=name?name.charAt(0).toUpperCase():'J';
}
paint();
setInterval(paint,60000);
})();
