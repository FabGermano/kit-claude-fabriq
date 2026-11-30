'use strict';
// Exemplo do kit: o "caos → ordem" da página inicial (trecho de public/inicio.js), com GSAP e ScrollTrigger.
// Os papéis começam espalhados e girados (o caos da rotina) e se organizam na tela conforme a rolagem.
(function(){
 const doc=document,$=s=>doc.querySelector(s),$$=(s,r=doc)=>[...r.querySelectorAll(s)];
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const aleat=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 const g=window.gsap,ST=window.ScrollTrigger;g.registerPlugin(ST);ST.config({ignoreMobileResize:true});
  // caos → ordem
  const caos=$('#caos'),pecas=$$('.peca',caos||doc);
  if(caos&&pecas.length){
   // cada papel tem um lugar no caos (grade torta, embaralhada) e um lugar na tela; o título fica livre em cima
   const gr=$('.caos-grade'),emb=[7,2,9,4,11,0,5,10,1,8,3,6],cols=()=>innerWidth<700?3:4;
   const alvo=(i,eixo)=>{const c=cols(),k=emb[i],L=12/c,x=((k%c)-(c-1)/2)*Math.min(innerWidth,1500)/(c+.25)+(aleat(i+1)-.5)*80,y=(Math.floor(k/c)-(L-1)/2)*Math.min(innerHeight*.72,640)/L+(aleat(i+41)-.5)*50+20,p=pecas[i];
    return eixo==='x'?x-(p.offsetLeft+p.offsetWidth/2-gr.clientWidth/2):y-(p.offsetTop+p.offsetHeight/2-gr.clientHeight/2)};
   const saida=[3,9,0,6,11,1,7,4,10,2,8,5];let tl=null,larg=innerWidth;
   const arma=()=>{
    tl?.scrollTrigger.kill();tl?.kill();g.set(pecas,{clearProps:'transform'});
    tl=g.timeline({defaults:{ease:'power2.inOut',immediateRender:true},scrollTrigger:{trigger:caos,start:'top 30%',end:'bottom bottom',scrub:.6}});
    const de=pecas.map((p,i)=>({x:alvo(i,'x'),y:alvo(i,'y'),rotation:(aleat(i+80)-.5)*64,rotationY:180,scale:.86+aleat(i+9)*.3}));
    pecas.forEach((p,i)=>tl.fromTo(p,de[i],{x:0,y:0,rotation:0,rotationY:0,scale:1,duration:1},.25+saida[i]*.035));
    tl.fromTo(['.caos-fundo','.caos-barra'],{opacity:0},{opacity:1,duration:.4},1.05).fromTo('.caos-a',{opacity:1,yPercent:0},{opacity:0,yPercent:-60,duration:.3},.75).fromTo('.caos-b',{opacity:0,yPercent:60},{opacity:1,yPercent:0,duration:.35},1).to({},{duration:.35})};
   arma();let ra=0;window.addEventListener('resize',()=>{if(innerWidth===larg)return;larg=innerWidth;clearTimeout(ra);ra=setTimeout(arma,260)});
   caos.classList.add('viva');
  }
})();
