/* Jasmin · página inicial: rolagem suave para as seções e ano do rodapé */
(function(){
'use strict';
const J=window.Jasmin;
J.$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const id=a.getAttribute('href').slice(1);
  const t=id?document.getElementById(id):document.body;
  if(t){e.preventDefault();t.scrollIntoView({behavior:J.reduce?'auto':'smooth',block:'start'});}
}));
const y=J.$('#year');if(y)y.textContent=new Date().getFullYear();

/* ----- Movimento ----- */
const topBar=J.$('.top');
if(topBar){
  const onScroll=()=>topBar.classList.toggle('scrolled',window.scrollY>12);
  onScroll();addEventListener('scroll',onScroll,{passive:true});
}
J.$$('.mock .bars i').forEach((el,i)=>el.style.setProperty('--k',i));
J.$$('.mock .dots i').forEach((el,i)=>el.style.setProperty('--k',i));

/* Revelar ao rolar. Só liga com movimento liberado e, passados 8 s, mostra tudo que ainda estiver escondido. */
if(!J.reduce&&'IntersectionObserver' in window){
  document.documentElement.classList.add('js-reveal');
  const els=J.$$('.sec-head,.feat,.step,.final,.mock');
  els.forEach(el=>{
    el.classList.add('rv');
    const sib=Array.from(el.parentElement.children).indexOf(el);
    el.style.setProperty('--d',(sib%3)*90+'ms');
  });
  const show=el=>{el.classList.add('in');setTimeout(()=>el.classList.remove('rv'),1800);};
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){show(e.target);io.unobserve(e.target);}
  }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(el=>io.observe(el));
  setTimeout(()=>els.forEach(el=>{if(el.classList.contains('rv')&&!el.classList.contains('in'))show(el);}),8000);
}
})();
