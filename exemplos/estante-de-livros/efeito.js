'use strict';
// Exemplo do kit: a estante dos períodos (trecho de public/landing.js). Toque, mouse ou setas do teclado.
(function(){
 const doc=document;
 function estante(){
  const livros=[...doc.querySelectorAll('.estante .livro')];if(!livros.length)return;
  const abre=(b,foco)=>{for(const l of livros){const on=l===b;l.setAttribute('aria-selected',String(on));l.tabIndex=on?0:-1;doc.getElementById(l.getAttribute('aria-controls'))?.classList.toggle('is-on',on)}if(foco)b.focus()};
  for(const [i,b] of livros.entries()){b.addEventListener('click',()=>abre(b));
   b.addEventListener('keydown',e=>{const k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:livros.length-1}[e.key];if(k===undefined)return;e.preventDefault();abre(livros[(k+livros.length)%livros.length],true)})}
 }
 estante();
})();
