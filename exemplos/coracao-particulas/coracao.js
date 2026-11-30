'use strict';
// Página inicial (1.98) · o coração que responde. Um coração anatômico de partículas (WebGL2, sem biblioteca, formas
// geradas por código) bate junto com o ECG do monitor. O visitante pode assumir o plantão: quatro casos de adulto, uma
// conduta cada. Condutas conforme o ACLS da AHA 2025. Com "reduzir movimento" ou sem WebGL, o plantão funciona parado.
(function(){
 const doc=document,raiz=doc.getElementById('coracao');if(!raiz||raiz.dataset.pronto)return;raiz.dataset.pronto='1';
 const $=s=>raiz.querySelector(s),quieto=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,mouse=()=>!!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
 const palco=$('.co-palco'),halo=$('.co-halo'),mon=$('.co-monitor'),ecg=$('.co-ecg'),nomeEl=$('.co-ritmo'),fcEl=$('.co-fc b'),frase=$('.co-frase'),acoes=$('.co-acoes'),somB=$('.co-som'),pausaB=$('.co-pausa'),passoEl=$('.co-passo');
 // ---- ritmos: traçado e contração
 const g=(x,c,w,a)=>a*Math.exp(-((x-c)*(x-c))/(2*w*w));
 const pqrst=x=>g(x,.18,.026,.13)-g(x,.355,.008,.10)+g(x,.38,.0095,1)-g(x,.405,.011,.24)+g(x,.63,.05,.27);
 const bate=(x,c,s,d)=>{const y=x-c;return y<0?Math.exp(-(y*y)/(2*s*s)):Math.exp(-(y*y)/(2*d*d))};
 const sinusal=(nome,fc)=>({nome,fc,cor:0,tra:t=>pqrst((t*fc/60)%1),v:t=>bate((t*fc/60)%1,.5,.05,.12),a:t=>bate((t*fc/60)%1,.26,.04,.07),fib:0,frio:0});
 const RITMOS={
  sinusal:sinusal('Ritmo sinusal',72),volta:sinusal('Ritmo sinusal',84),
  bradi:{...sinusal('Bradicardia sinusal',34),cor:2},
  fv:{nome:'Fibrilação ventricular',fc:null,cor:1,tra:t=>.36*Math.sin(32.7*t+2*Math.sin(1.7*t))*(.62+.38*Math.sin(.9*t))+.22*Math.sin(44.6*t+1.3*Math.sin(2.3*t))+.13*Math.sin(19.5*t),v:()=>0,a:()=>0,fib:1,frio:.15},
  assist:{nome:'Assistolia',fc:0,cor:1,tra:t=>.02*Math.sin(.7*t)+.008*Math.sin(9*t),v:()=>0,a:()=>0,fib:0,frio:1},
  tv:{nome:'Taquicardia ventricular',fc:180,cor:1,tra:t=>{const x=2*Math.PI*3*t;return .78*Math.sin(x)+.2*Math.sin(2*x+.7)},v:t=>.5*bate((t*3)%1,.5,.12,.16),a:()=>0,fib:.06,frio:.1},
  rcp:{nome:'RCP em curso',fc:110,cor:2,tra:t=>{const x=2*Math.PI*110/60*t;return .6*Math.sin(x)+.12*Math.sin(3.1*x)},v:t=>bate((t*110/60)%1,.45,.1,.16),a:t=>.5*bate((t*110/60)%1,.45,.1,.16),fib:0,frio:.25}
 };
 const CASOS=[
  {r:'fv',q:'Adulto sem resposta e sem pulso. Qual é a conduta?',o:['Atropina','Choque não sincronizado','Cardioversão sincronizada','Só adrenalina'],c:1,ok:'Fibrilação ventricular é ritmo chocável: choque não sincronizado e, em seguida, 2 minutos de RCP.',f:['choque','rcp','volta']},
  {r:'assist',q:'Sem pulso. A linha segue igual em outra derivação. E agora?',o:['RCP e adrenalina','Choque não sincronizado','Atropina','Cardioversão sincronizada'],c:0,ok:'Assistolia não se choca: RCP de qualidade, adrenalina o quanto antes e busca da causa.',f:['rcp','volta']},
  {r:'tv',q:'Paciente com pulso, confusa e com pressão de 70 por 40. Qual é a conduta?',o:['Esperar e observar','Verapamil','Adrenalina','Cardioversão sincronizada'],c:3,ok:'Taquicardia com pulso e instável: cardioversão sincronizada, com sedação se houver tempo.',f:['choque','volta']},
  {r:'bradi',q:'Paciente tonta, suando frio, com pressão de 78 por 40. Qual é o primeiro fármaco?',o:['Adenosina','Amiodarona','Atropina','Metoprolol'],c:2,ok:'Bradicardia com má perfusão: atropina 1 mg. Sem resposta, marca-passo transcutâneo ou infusão de adrenalina ou dopamina.',f:['volta']}
 ];
 const S={r:RITMOS.sinusal,t:0,fib:0,frio:0,choque:0,entra:0,sai:0,saiAlvo:0,livre:0,alvo:1,px:0,py:0,rx:0,ry:0,pausado:false,visivel:true,caso:-1,acertos:0,som:false,luz:0,travado:false};
 // ---- formas
 let sm=7;const R=()=>{sm=(sm*1664525+1013904223)>>>0;return sm/4294967296},esf=()=>{const z=R()*2-1,a=R()*6.2832,r=Math.sqrt(1-z*z);return [r*Math.cos(a),z,r*Math.sin(a)]};
 const TH=.44,CT=Math.cos(TH),ST=Math.sin(TH),VX=.02,VY=-.2;
 const afina=y=>y<0?1-.46*Math.pow(-y,1.35):1-.12*y*y;
 const ventr=u=>{const k=afina(u[1]),x=.62*u[0]*k,y=.82*u[1],z=.55*u[2]*k;return [x*CT-y*ST+VX,x*ST+y*CT+VY,z]};
 const dentroV=p=>{const x=p[0]-VX,y=p[1]-VY,a=x*CT+y*ST,b=-x*ST+y*CT,uy=b/.82;if(Math.abs(uy)>1)return false;const k=afina(uy);return (a/(.62*k))**2+uy*uy+(p[2]/(.55*k))**2<.93};
 const elip=(c,r)=>{for(let i=0;i<40;i++){const u=esf(),p=[c[0]+r[0]*u[0],c[1]+r[1]*u[1],c[2]+r[2]*u[2]];if(!dentroV(p))return [p,u]}return [c,[0,0,1]]};
 const catmull=(P,t)=>{const n=P.length-1,f=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(f),u=f-i,q=j=>P[Math.min(n,Math.max(0,j))],a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);return [0,1,2].map(k=>.5*((2*b[k])+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u))};
 const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const tubo=(P,r0,r1)=>{const t=R(),p=catmull(P,t),q=catmull(P,Math.min(1,t+.02)),s=catmull(P,Math.max(0,t-.02)),T=norm([q[0]-s[0],q[1]-s[1],q[2]-s[2]]),N=norm(cruz(T,Math.abs(T[2])<.9?[0,0,1]:[1,0,0])),B=cruz(T,N),a=R()*6.2832,r=r0+(r1-r0)*t,n=[0,1,2].map(k=>N[k]*Math.cos(a)+B[k]*Math.sin(a));return [[p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r],n]};
 // coronárias: caminhos sobre a superfície do ventrículo (longitude, altura)
 const naPele=(lon,y)=>{const r=Math.sqrt(Math.max(0,1-y*y)),u=[r*Math.sin(lon),y,r*Math.cos(lon)],p=ventr(u);return [[p[0]*1.012,p[1]*1.012,p[2]*1.03],u]};
 const RAMOS=[[.12,.62,.05,-.97,.16],[.10,.35,.75,-.30,.1],[.08,.05,.62,-.62,.1],[-.15,.60,-1.35,.30,.14],[-1.30,.32,-.85,-.55,.12],[-.10,.28,-.62,-.42,.08],[.14,.62,1.5,.22,.13]];
 const coron=()=>{const b=RAMOS[Math.floor(R()*RAMOS.length)],t=R(),lon=b[0]+(b[2]-b[0])*t+b[4]*.5*Math.sin(t*7),y=b[1]+(b[3]-b[1])*t,[p,u]=naPele(lon,y),j=.024*(1-.55*t);return [[p[0]+(R()-.5)*j*2,p[1]+(R()-.5)*j*2,p[2]+(R()-.5)*j],u]};
 const AORTA=[[.02,.34,.06],[-.06,.62,.12],[.0,.92,.06],[.26,1.04,-.08],[.5,.86,-.22],[.55,.5,-.32]],PULM=[[.14,.26,.36],[.16,.52,.34],[.3,.70,.16],[.62,.76,-.04]],CAVA=[[-.42,.46,-.02],[-.44,.8,-.02],[-.40,1.1,-.04]],CAVI=[[-.40,-.02,-.16],[-.42,-.34,-.2],[-.4,-.6,-.2]],ARC=[[[-.02,.95,.05],[-.10,1.18,.04]],[[.16,1.02,-.02],[.14,1.24,-.02]],[[.34,1.0,-.12],[.38,1.2,-.14]]],VEIA=[[[.56,.46,-.2],[.9,.56,-.24]],[[.56,.34,-.2],[.92,.32,-.26]]];
 function forma(A,de,ate){
  for(let i=de;i<ate;i++){
   const s=R();let p,n,k;
   if(s<.45){const u=esf();p=ventr(u);n=norm([p[0]-VX,p[1]-VY,p[2]*1.2]);k=0}
   else if(s<.53){[p,n]=elip([.30,.36,-.18],[.36,.27,.32]);k=1}
   else if(s<.62){[p,n]=elip([-.44,.27,.06],[.31,.35,.32]);k=1}
   else if(s<.735){[p,n]=tubo(AORTA,.145,.10);k=2}
   else if(s<.76){[p,n]=tubo(ARC[Math.floor(R()*3)],.045,.035);k=2}
   else if(s<.83){[p,n]=tubo(PULM,.13,.075);k=3}
   else if(s<.87){[p,n]=tubo(CAVA,.10,.095);k=3}
   else if(s<.893){[p,n]=tubo(CAVI,.10,.09);k=3}
   else if(s<.925){[p,n]=tubo(VEIA[Math.floor(R()*2)],.055,.05);k=3}
   else{[p,n]=coron();k=4}
   A.set([p[0],p[1],p[2],n[0],n[1],n[2],R(),R(),R(),R(),k,0],i*12);
  }
 }
 // ---- WebGL
 const VS=`#version 300 es
 precision highp float;layout(location=0) in vec3 a_p;layout(location=1) in vec3 a_n;layout(location=2) in vec4 a_r;layout(location=3) in float a_k;
 uniform float u_t,u_v,u_a,u_fib,u_frio,u_in,u_sai,u_ch,u_asp,u_px,u_esc,u_luz;uniform vec2 u_rot,u_off;out vec4 v_c;
 float g(float x,float c,float w,float a){return a*exp(-(x-c)*(x-c)/(2.*w*w));}
 void main(){
  float vent=step(a_k,.5)+step(3.5,a_k),atr=step(.5,a_k)*step(a_k,1.5),vaso=step(1.5,a_k)*step(a_k,3.5);
  vec3 p=a_p,n=a_n;
  p.xz*=1.-.10*u_v*vent;p.y=mix(p.y,p.y*.94+.02,u_v*vent);
  float tw=.24*u_v*vent*(p.y+.1),ct=cos(tw),st=sin(tw);p.xz=mat2(ct,-st,st,ct)*p.xz;
  p+=n*(-.05*u_a*atr+.02*u_v*vaso);
  p+=sin(u_t*vec3(17.,19.,23.)*(.6+a_r.x)+a_r.yzw*6.283+a_p.yzx*9.)*.034*u_fib*(vent+.45*atr);
  float d=length(a_p-vec3(0.,-.1,.7)),on=exp(-pow((d-u_ch*3.4)*2.6,2.))*step(.001,u_ch)*(1.-u_ch);
  p+=normalize(a_p+vec3(0.,.001,0.))*on*.34*(.25+a_r.x);
  float e=clamp(u_in*1.9-a_r.w*.9,0.,1.);e=1.-pow(1.-e,3.);
  p=mix(normalize(a_r.xyz-.5)*(1.9+2.2*a_r.w),p,e);
  float cy=cos(u_rot.x),sy=sin(u_rot.x),cx=cos(u_rot.y),sx=sin(u_rot.y);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  n=vec3(cy*n.x+sy*n.z,n.y,-sy*n.x+cy*n.z);n=vec3(n.x,cx*n.y-sx*n.z,sx*n.y+cx*n.z);
  float s=clamp(u_sai*1.8-a_r.z*.8,0.,1.);s=s*s*(3.-2.*s);
  float q=fract(a_r.x*3.);float y=g(q,.18,.03,.06)+g(q,.38,.012,.5)-g(q,.42,.014,.12)+g(q,.63,.05,.12);
  p=mix(p,vec3((a_r.x*2.-1.)*2.7,-.4+y+(a_r.y-.5)*.03,0.),s);
  float z=3.5-p.z;gl_Position=vec4((p.x*u_esc+u_off.x*z/3.5)/u_asp,p.y*u_esc+u_off.y*z/3.5,0.,z*.5);
  float frente=mix(smoothstep(-.55,.95,n.z),.8,s),rim=pow(1.-abs(n.z),2.);
  gl_PointSize=u_px*(1.05+1.5*a_r.y*a_r.y+step(3.5,a_k)*.25+on*.5)*3.5/z;
  vec3 menta=vec3(.24,.90,.71),azul=vec3(.22,.78,.96),lilas=vec3(.66,.55,.98),coral=vec3(1.,.42,.52);
  vec3 c=mix(mix(azul,menta,smoothstep(-.9,.5,a_p.y+a_p.x*.4)),lilas,rim*.75);
  c=mix(c,mix(lilas,azul,.35),atr);c=mix(c,coral,step(1.5,a_k)*step(a_k,2.5));c=mix(c,mix(azul,lilas,.3),step(2.5,a_k)*step(a_k,3.5));c=mix(c,vec3(1.,.36,.44),step(3.5,a_k));
  c=mix(c,vec3(.45,.52,.60),u_frio*.8*(1.-s));c=mix(c,vec3(1.,.36,.42),u_fib*.35*vent);
  float al=(.10+.74*frente)*(.55+.45*a_r.w)*(1.+.55*u_v*vent)+on*.3;al*=mix(1.,.42,step(3.5,a_k)*(1.-u_luz));
  c+=on*vec3(.18,.34,.42);
  if(u_luz>.5){c*=vec3(.46,.50,.62);al=al*.95;}
  al*=1.-u_frio*.35;v_c=vec4(c,al*e*(1.-.35*s));
 }`,FS=`#version 300 es
 precision mediump float;in vec4 v_c;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);if(r>.25)discard;float a=v_c.a*smoothstep(.25,.02,r);o=vec4(v_c.rgb*a,a);}`;
 let gl=null,U={},N=0,desenha=0,dpr=1,W=0,H=0;
 // montado em fatias curtas para não prender a página: compila, desenha as formas aos poucos e só então liga
 const respira=()=>new Promise(r=>setTimeout(r,0));
 async function monta(){
  const x=palco.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power',premultipliedAlpha:true});if(!x)return false;
  try{
   const sh=(t,s)=>{const k=x.createShader(t);x.shaderSource(k,s);x.compileShader(k);return k},pr=x.createProgram();
   x.attachShader(pr,sh(x.VERTEX_SHADER,VS));x.attachShader(pr,sh(x.FRAGMENT_SHADER,FS));x.linkProgram(pr);
   N=desenha=(navigator.deviceMemory||8)<=3?4200:mouse()?13000:7000;const A=new Float32Array(N*12);
   for(let i=0;i<N;i+=500){await respira();forma(A,i,Math.min(N,i+500))}
   const par=x.getExtension('KHR_parallel_shader_compile');for(let i=0;par&&i<60&&!x.getProgramParameter(pr,par.COMPLETION_STATUS_KHR);i++)await new Promise(r=>setTimeout(r,16));
   await respira();if(!x.getProgramParameter(pr,x.LINK_STATUS))return false;x.useProgram(pr);
   for(const n of ['u_t','u_v','u_a','u_fib','u_frio','u_in','u_sai','u_ch','u_asp','u_px','u_esc','u_luz','u_rot','u_off'])U[n]=x.getUniformLocation(pr,n);
   x.bindBuffer(x.ARRAY_BUFFER,x.createBuffer());x.bufferData(x.ARRAY_BUFFER,A,x.STATIC_DRAW);
   [[3,0],[3,12],[4,24],[1,40]].forEach(([n,o],i)=>{x.enableVertexAttribArray(i);x.vertexAttribPointer(i,n,x.FLOAT,false,48,o)});
   x.enable(x.BLEND);palco.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;raiz.classList.add('sem-gl')});gl=x;return true;
  }catch{gl=null;return false}
 }
 const cx=ecg.getContext('2d');let EW=0,EH=0,ex=0,ey=null,ed=1;
 function mede(){
  const r=palco.getBoundingClientRect(),cx0=raiz.getBoundingClientRect();W=r.width;H=r.height;S.topo=cx0.top+(window.scrollY||0);S.alt=cx0.height;dpr=Math.min(window.devicePixelRatio||1,desenha<N?1.25:1.75);
  if(gl&&W){palco.width=Math.round(W*dpr);palco.height=Math.round(H*dpr);gl.viewport(0,0,palco.width,palco.height)}
  const e=ecg.getBoundingClientRect();EW=e.width;EH=e.height;ed=Math.min(window.devicePixelRatio||1,2);ecg.width=Math.round(EW*ed);ecg.height=Math.round(EH*ed);cx.setTransform(ed,0,0,ed,0,0);cx.lineJoin='round';cx.lineCap='round';ex=0;ey=null;
  alvo();if(!S.livre||quieto()||S.pausado)S.livre=S.alvo;
 }
 // o espaço livre acima do monitor: o coração encolhe quando o caso abre
 function alvo(){S.alvo=Math.max(.35,Math.min(1,(mon.getBoundingClientRect().top-palco.getBoundingClientRect().top+(W<560?16:30))/Math.max(1,H)))}
 const tema=()=>{S.luz=doc.documentElement.dataset.theme==='light'?1:0};
 function pinta(){
  if(!gl||!W)return;const t=S.t,l=S.livre||1;
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(S.luz)gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.ONE,gl.ONE);
  const asp=W/H,esc=Math.min(1.36*l,1.62*asp);
  gl.uniform1f(U.u_t,t%1000);gl.uniform1f(U.u_v,S.r.v(t));gl.uniform1f(U.u_a,S.r.a(t));gl.uniform1f(U.u_fib,S.fib);gl.uniform1f(U.u_frio,S.frio);gl.uniform1f(U.u_in,S.entra);gl.uniform1f(U.u_sai,S.sai);gl.uniform1f(U.u_ch,S.choque);
  gl.uniform1f(U.u_asp,asp);gl.uniform1f(U.u_px,dpr*Math.max(1.35,Math.min(2.1,H/330)));gl.uniform1f(U.u_esc,esc);gl.uniform1f(U.u_luz,S.luz);gl.uniform2f(U.u_rot,S.rx,S.ry);gl.uniform2f(U.u_off,0,(1-l)*1.75-.15*l);
  gl.drawArrays(gl.POINTS,0,desenha);
 }
 const COR=['#3ee6b5','#ff6b84','#f5b955'],CORL=['#0b7f60','#c22747','#9a5a00'];
 function tracado(dt){
  if(!EW)return;const vel=Math.max(90,EW/3.6),passos=Math.max(1,Math.ceil(dt*vel/2.2)),meio=EH*.6,alt=EH*.46;
  cx.strokeStyle=(S.luz?CORL:COR)[S.r.cor];cx.lineWidth=2.1;
  for(let i=1;i<=passos;i++){
   const t=S.t-dt+dt*i/passos,nx=ex+vel*dt/passos,y=meio-S.r.tra(t)*alt;
   cx.clearRect(nx,0,26,EH);if(ey!==null){cx.beginPath();cx.moveTo(ex,ey);cx.lineTo(nx,y);cx.stroke()}
   ex=nx;ey=y;if(ex>=EW){ex=0;ey=null;cx.clearRect(0,0,26,EH)}
  }
 }
 function tracadoParado(){if(!EW)return;cx.clearRect(0,0,EW,EH);cx.strokeStyle=(S.luz?CORL:COR)[S.r.cor];cx.lineWidth=2.1;cx.beginPath();for(let x=0;x<=EW;x+=1.5){const y=EH*.6-S.r.tra(x/EW*3.6)*EH*.46;x?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke()}
 // ---- som (desligado até a pessoa ligar)
 let au=null,ult=-1;
 function bipe(){
  if(!S.som||!S.r.fc||S.r===RITMOS.rcp)return;const n=Math.floor(S.t*S.r.fc/60-.38);if(n===ult)return;ult=n;
  try{const o=au.createOscillator(),k=au.createGain();o.frequency.value=880;k.gain.setValueAtTime(.0001,au.currentTime);k.gain.exponentialRampToValueAtTime(.06,au.currentTime+.008);k.gain.exponentialRampToValueAtTime(.0001,au.currentTime+.09);o.connect(k).connect(au.destination);o.start();o.stop(au.currentTime+.1)}catch{}
 }
 // ---- laço: só roda com o topo na tela, aba aberta e sem pausa
 let raf=0,ant=0,lento=0,quadros=0;
 const pode=()=>S.visivel&&!S.pausado&&!doc.hidden&&!quieto()&&doc.body.classList.contains('is-public');
 function quadro(m){
  raf=0;if(!pode())return;if(ant&&m-ant<(S.sai>.04&&S.caso<0?30:13)){raf=requestAnimationFrame(quadro);return} // telas de 120/144 Hz: metade dos quadros basta
  const dt=Math.min(.05,ant?(m-ant)/1000:.016);ant=m;S.t+=dt;
  const ease=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));
  S.fib=ease(S.fib,S.r.fib,5);S.frio=ease(S.frio,S.r.frio,3);if(gl&&S.entra<1)S.entra=Math.min(1,S.entra+dt/1.9);if(S.choque)S.choque=S.choque+dt/1.0>=1?0:S.choque+dt/1.0;
  S.rx=ease(S.rx,.34*Math.sin(S.t*.32)-.12+S.px*.5,4);S.ry=ease(S.ry,.05*Math.sin(S.t*.5)+S.py*.22,4);S.livre=ease(S.livre,S.alvo,6);S.sai=ease(S.sai,S.caso>=0?0:S.saiAlvo,9);
  if(halo){const b=S.r.v(S.t);halo.style.opacity=(.5+.5*b+S.fib*.2).toFixed(3);halo.style.transform='scale('+(1+.07*b).toFixed(3)+')'}
  pinta();tracado(dt);bipe();
  // aparelho lento: menos partículas e menos pixels
  if(quadros<90){quadros++;if(dt>.03)lento++;if(quadros===90&&lento>45&&desenha===N){desenha=Math.round(N*.5);quadros=0;lento=0;mede()}}
  raf=requestAnimationFrame(quadro);
 }
 function anda(){if(!raf&&pode()){ant=0;raf=requestAnimationFrame(quadro)}}
 function parado(){S.entra=1;S.sai=0;S.fib=S.r.fib;S.frio=S.r.frio;S.rx=-.12;S.ry=0;pinta();tracadoParado()}
 // ---- estado na tela
 function ritmo(k){S.r=RITMOS[k];nomeEl.textContent=S.r.nome;fcEl.textContent=S.r.fc===null?'---':String(S.r.fc);raiz.dataset.cor=String(S.r.cor);raiz.classList.toggle('sem-fc',S.r.fc===null);ult=-1;if(quieto()||S.pausado)parado()}
 const bt=(txt,cls,fn)=>{const b=doc.createElement('button');b.type='button';b.className=cls;b.textContent=txt;b.addEventListener('click',fn);return b};
 let fila=[];const depois=(f,ms)=>fila.push(setTimeout(f,ms));
 const limpa=()=>{fila.forEach(clearTimeout);fila=[]};
 acoes.tabIndex=-1;
 function inicio(){limpa();S.caso=-1;S.acertos=0;ritmo('sinusal');raiz.classList.remove('em-caso');passoEl.textContent='';frase.textContent='Este coração responde à sua conduta. Quatro casos, um minuto.';acoes.replaceChildren(bt('Assumir o plantão','co-comeca',()=>caso(0)))}
 function caso(i){limpa();S.caso=i;S.travado=false;const c=CASOS[i];ritmo(c.r);raiz.classList.add('em-caso');passoEl.textContent='Caso '+(i+1)+' de '+CASOS.length;frase.textContent=c.q;
  acoes.replaceChildren(...c.o.map((t,k)=>bt(t,'co-op',e=>responde(k,e.currentTarget))));acoes.focus({preventScroll:true})}
 function responde(k,b){
  if(S.travado)return;S.travado=true;const c=CASOS[S.caso],certo=k===c.c,ops=[...acoes.children];
  ops.forEach((o,j)=>{o.disabled=true;if(j===c.c)o.classList.add('is-certa')});if(!certo)b.classList.add('is-errada');else S.acertos++;
  frase.textContent=(certo?'Isso. ':'Ainda não. ')+c.ok;
  let ms=0;for(const p of c.f){if(p==='choque'){depois(()=>{S.choque=.001;raiz.classList.remove('co-choca');void raiz.offsetWidth;raiz.classList.add('co-choca')},ms);ms+=quieto()?0:650}else{depois(()=>ritmo(p),ms);ms+=p==='rcp'?(quieto()?600:2300):300}}
  const ultimo=S.caso===CASOS.length-1;
  acoes.append(bt(ultimo?'Ver meu resultado':'Próximo caso','co-segue',()=>ultimo?fim():caso(S.caso+1)));acoes.querySelector('.co-segue').focus?.({preventScroll:true});
 }
 function fim(){limpa();ritmo('volta');passoEl.textContent=S.acertos+' de '+CASOS.length;frase.textContent=S.acertos===CASOS.length?'Plantão perfeito. No site, são mais de 5.400 questões do seu período esperando por você.':'Bom plantão. O que faltou se fixa treinando: são mais de 5.400 questões do seu período.';
  const cria=bt('Criar conta e acessar','co-comeca',()=>doc.querySelector('.sales-copy .hero-cta')?.click()),osce=doc.createElement('a');osce.className='co-link';osce.href='#osce-lab-oferta';osce.textContent='Treinar 17 ritmos no OSCE Lab';
  acoes.replaceChildren(cria,bt('Jogar de novo','co-link',()=>caso(0)));cria.focus?.({preventScroll:true})}
 somB?.addEventListener('click',()=>{S.som=!S.som;if(S.som){try{au=au||new (window.AudioContext||window.webkitAudioContext)();au.resume?.()}catch{S.som=false}}somB.setAttribute('aria-pressed',String(S.som));somB.textContent=S.som?'Som ligado':'Som'});
 pausaB?.addEventListener('click',()=>{S.pausado=!S.pausado;pausaB.setAttribute('aria-pressed',String(S.pausado));pausaB.textContent=S.pausado?'Continuar':'Pausar';S.pausado?parado():anda()});
 const hero=raiz.closest('.sales-hero')||raiz;
 if(mouse())hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();S.px=((e.clientX-r.left)/r.width)*2-1;S.py=((e.clientY-r.top)/r.height)*2-1},{passive:true});
 const rola=()=>{const t=(S.topo||0)-(window.scrollY||0),h=S.alt||600;S.saiAlvo=Math.max(0,Math.min(1,(-t-h*.04)/Math.max(220,h*.5)))};window.addEventListener('scroll',rola,{passive:true});
 new IntersectionObserver(es=>{S.visivel=es.some(e=>e.isIntersecting);anda()}).observe(raiz);
 doc.addEventListener('visibilitychange',anda);new MutationObserver(anda).observe(doc.body,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{tema();if(quieto()||S.pausado)parado()}).observe(doc.documentElement,{attributes:true,attributeFilter:['data-theme']});
 let rs=0;new ResizeObserver(()=>{clearTimeout(rs);rs=setTimeout(()=>{mede();if(quieto()||S.pausado)parado()},120)}).observe(raiz);
 new ResizeObserver(()=>{alvo();if(quieto()||S.pausado){S.livre=S.alvo;parado()}}).observe(mon);
 tema();mede();rola();inicio();if(quieto())parado();else anda();
 monta().then(ok=>{raiz.classList.add(ok?'pronto':'sem-gl');S.entra=0;mede();if(quieto()||S.pausado)parado()});
 window.Coracao={estado:S,casos:CASOS,ritmos:RITMOS,medir:mede};
})();
