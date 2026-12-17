// octogono.js — yurta octogonal con techo cónico de perchas (8 lados, 24 perchas,
// toono Ø 2, cuarto de domo 3V, piso de doble capa). Lo usan octogono.html (hoja
// técnica, dentro de Cálculos) y octogono-cliente.html (lo que ve el cliente,
// dentro de propuesta.html). Script clásico: three r128 + OrbitControls globales.
// Sin precios ni proveedores (este repo es público): eso vive en Presupuestos.
// Las medidas llegan por el hash (#d={...}); sin hash, las de la yurta de Ogaraití.
// VERSION: octogono-10 (15-dic-2026: el cuarto de domo se cierra con policarbonato compacto de 4 mm, plano, con sus recortes: triángulos y piezas hasta el aro, que salen de 2 placas; juntas de silicona neutra y bagueta cubrejuntas por encima; el aro lo fabrica CasaYourte como un toono chico, y es el agarre de dos vérins telescópicos manuales que levantan el cuarto de domo completo desde el toono)
// octogono-9 (14-dic-2026: galería rápida —tocar una imagen de Ogaraití la abre grande, con flechas, teclado y deslizar; dentro del link se abre donde está mirando la persona— y la foto de la yurta terminada)
// octogono-8 (14-dic-2026: la página del cliente vuelve a mostrar la yurta de Ogaraití: el muro por partes —bocetos del lado, el módulo, la placa, la sección y el vértice— y la galería de la estructura del octógono mientras se armaba y terminada)
// octogono-7 (14-dic-2026: el montaje empieza por los impares —puertas y ventanas, los más pesados por los vidrios y las aberturas—; su palo pone la mitad de abajo en cada cruce; después los pares, plenos, se levantan afuera y llegan unos centímetros más altos, con la mitad de arriba de su palo por encima de las puntas de los impares, y bajan hasta encastrar)
// octogono-6 (14-dic-2026: los muros se numeran desde adentro, mirando la puerta principal: ésa es el 1, a su derecha el 2, hasta el 8; las puertas quedan impares; el visor del montaje muestra el número de cada módulo)
// octogono-5 (14-dic-2026: el anillo de eucalipto sin tratar que amarra arriba los ocho muros —un palo por módulo, de plano y por dentro, a ras del montante de esquina; cruces a media madera, impares arriba y pares abajo, con un bulón vertical—, su casilla en el 3D, su tabla y el visor del montaje: los pares se levantan primero y cada impar entra desde afuera, más alto, y baja hasta encastrar)
// octogono-4 (14-dic-2026: una casilla por componente en el 3D; la lona del techo tapa la cinta por fuera; las ventanas suben hasta el travesaño de arriba, sin dintel propio; puerta económica de chapón que abre hacia afuera, con su alto máximo; aro en la base del cuarto de domo y policarbonato macizo de 3 mm hasta el aro, con apertura por bisagra sobre el toono)
// octogono-3 (14-dic-2026: el tornillo de la percha al toono va perpendicular a la percha, por la punta, hacia el centro del toono; la lona del techo pasa por fuera de la cinta, abrazándola)
// octogono-2 (14-dic-2026: sin el anillo «tieback» —era el Tyvek, del dictado—; la tela del muro sube hasta arriba del muro y el Tyvek se cierra encima; la cinta del borde, dos vueltas de eucalipto de 40 × 10)
// octogono-1 (13-dic-2026)
{
const $=s=>document.querySelector(s)||document.createElement('div'); // cada página trae sólo lo suyo
const f2=(x,d=2)=>x.toLocaleString('es-UY',{minimumFractionDigits:d,maximumFractionDigits:d});
const fm=x=>f2(x,3)+' m';
const RAD=Math.PI/180, T22=Math.tan(22.5*RAD);
const DEF={ant:0.85,vh:1.20,th:30,side:2.916,hw:2.194,dp:0.051,tabla:3.30,sol:0.052,pa:1.20,pl:2.40,st:0.60,N:24,r0:1,vL:0.54,vV:0.12,hL:0.68,hV:0.42,iL:0.38,iV:0.50,pc:0.16};
let P={...DEF};
// las medidas del proyecto llegan por el hash: #d={"th":30,...}; sólo números de DEF
try{const h=new URLSearchParams(location.hash.slice(1));const d=JSON.parse(h.get('d')||'{}');for(const k in DEF)if(typeof d[k]==='number'&&isFinite(d[k])&&d[k]>0)P[k]=d[k]}catch(e){}
const P0={...P};

/* ---------- geometría ---------- */
// ventanas: una por chapón de pared, centrada en el vano entre montantes (bastidor 2,916: montantes a 0 · 0,961 · 1,905 · 2,916, cara de 5,2 cm)
const VENT=[[0,0.961],[0.961,1.905],[1.905,2.916]].map(([x1,x2])=>({c:(x1+x2)/2,w:x2-x1-0.052}));
// octogono-4 (14-dic): la ventana sube hasta el travesaño de arriba, sin dintel propio; la puerta sí lleva el suyo
const HP=()=>P.ant+P.vh,VHV=()=>P.hw-P.sol-P.ant;
// aberturas por lado: dos puertas opuestas en el chapón del medio, con una ventana a cada lado; ventanas completas en los dos lados a 90°; el resto pleno
const LADOS=i=>(i===2||i===6)?['v','p','v']:(i===0||i===4)?['v','v','v']:['','',''];
function geo(){
 const th=P.th*RAD,tn=Math.tan(th), a=P.side/(2*T22)+0.018, R=a/Math.cos(22.5*RAD), s=2*a*T22;
 // referencia: el fondo de la percha del vértice apoya en los montantes de esquina, a la altura del bastidor (2,194), en la cara de afuera del bastidor
 const rB=(a-0.018)/Math.cos(22.5*RAD),Ht=P.hw+(rB-P.r0)*tn;
 const perchas=[];
 for(let i=0;i<8;i++){const t1=(22.5+45*i)*RAD,t2=(67.5+45*i)*RAD;const A=[R*Math.cos(t1),R*Math.sin(t1)],B=[R*Math.cos(t2),R*Math.sin(t2)];
  for(const u of[0,1/3,2/3]){const x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u,vert=u===0,rw=Math.hypot(x,y);let ang=Math.atan2(y,x);if(ang<0)ang+=2*Math.PI;
   // el palo vertical de la cruz va 0,051 afuera de la línea del muro (en el vértice: poste a 3,88 del corte); el vuelo del vértice se mide desde ese poste (3,88 + 0,12 = 4,00)
   const rv=rw+P.dp,rEnd=vert?rv+P.vV:rw+P.vL;
   perchas.push({ang,vert,rw,rv,rEnd,L:(rEnd-P.r0)/Math.cos(th),seat:(rw-P.r0)/Math.cos(th),hOut:vert?P.hV:P.hL,hIn:vert?P.iV:P.iL})}}
 perchas.sort((p,q)=>p.ang-q.ang);
 const angs=perchas.map(p=>p.ang),n=angs.length;
 const faceta=phi=>{phi=((phi%(2*Math.PI))+2*Math.PI)%(2*Math.PI);let k=n-1;for(let i=0;i<n;i++)if(angs[i]<=phi)k=i;return k};
 // altura del fondo de las perchas (plano del paño) relativa al toono
 const dz=(x,y)=>{const k=faceta(Math.atan2(y,x)),f1=angs[k],f2=angs[(k+1)%n];const d1=[Math.cos(f1),Math.sin(f1)],d2=[Math.cos(f2),Math.sin(f2)],det=d1[0]*d2[1]-d1[1]*d2[0];return -tn*(((x*d2[1]-y*d2[0])+(d1[0]*y-d1[1]*x))/det-P.r0)};
 const dzC=-(R+P.dp-P.r0)*tn-0.08; // palo horizontal y cinta: 0,24 por debajo del lomo de la percha del vértice
 for(const p of perchas){p.rc=p.rv+p.hOut;p.vArriba=(R-p.rw)*tn+P.pc+0.08;p.vAbajo=p.vert?0:0.26}
 const tipos=[perchas.find(p=>!p.vert),perchas.find(p=>p.vert)].map(p=>({...p,cant:p.vert?8:16,nombre:p.vert?'Vértice':'Del lado (tercios de la cuerda)'}));
 const luz=dz(a,0)+(R-P.r0)*tn;
 return {th,a,R,rB,s,Ht,tipos,perchas,angs,dz,dzC,drop:luz};
}

/* ---------- módulo de pared: bastidor de cada lado con tablas de 3,30 ---------- */
// los montantes suben a buscar su percha: los de esquina la del vértice, los del medio las del lado (montantes a 0,961 y 1,905, debajo de los tercios)
const TIPOS_LADO=[['pleno','Pleno',4,['','','']],['vent','Ventanas completas (lados a 90°)',2,['v','v','v']],['puerta','Puerta con una ventana a cada lado',2,['v','p','v']]];
function modulo(g){
 const tn=Math.tan(g.th),cA=Math.cos(22.5*RAD),t1=22.5*RAD,t2=67.5*RAD,sol=P.sol,dep=0.072,k=0.004;
 const dO=g.a-0.018,nn=[Math.cos(45*RAD),Math.sin(45*RAD)];
 const Ao=[dO/cA*Math.cos(t1),dO/cA*Math.sin(t1)],Bo=[dO/cA*Math.cos(t2),dO/cA*Math.sin(t2)],Ls=Math.hypot(Bo[0]-Ao[0],Bo[1]-Ao[1]),u=[(Bo[0]-Ao[0])/Ls,(Bo[1]-Ao[1])/Ls];
 const pt=(x,adentro)=>{const d=adentro?dep:0;return [Ao[0]+u[0]*x-nn[0]*d,Ao[1]+u[1]*x-nn[1]*d]};
 const Z=(x,adentro)=>{const q=pt(x,adentro);return g.Ht+g.dz(q[0],q[1])}; // fondo de las perchas (plano del paño) sobre el piso
 const xs=[0,0.961,1.905,Ls-sol];
 const mont=xs.map((x,j)=>{const largo=Math.max(Z(x,true),Z(x+sol,true))-sol,corto=Math.min(Z(x,false),Z(x+sol,false))-sol;
  return {x,esquina:j===0||j===3,largo,corto}});
 // perchas de este lado, sobre la cara del bastidor
 const pl=g.perchas.filter(p=>p.ang>=t1-0.01&&p.ang<=t2+0.01).map(p=>{const q=[p.rw*Math.cos(p.ang),p.rw*Math.sin(p.ang)];return {x:(q[0]-Ao[0])*u[0]+(q[1]-Ao[1])*u[1],vert:p.vert}}).sort((a,b)=>a.x-b.x);
 const piezas=[];const pz=(n,l,nota)=>piezas.push({n,l,nota});
 pz('Solera de abajo',Ls,'recta');
 for(const m of mont)pz(m.esquina?'Montante de esquina':'Montante del medio',m.largo,`punta larga adentro; corte a ${f2(g.th/RAD,0)}° para recibir la percha (afuera ${fm(m.corto)})`);
 const trav=[];for(let j=0;j<3;j++){const x1=xs[j]+sol,x2=xs[j+1];trav.push({x1,x2});pz('Travesaño a '+f2(P.hw,3),x2-x1,'junta del compensado de pared con el cierre de arriba')}
 const cier=[];for(let j=0;j<pl.length-1;j++){const x1=Math.max(0,pl[j].x+0.025),x2=Math.min(Ls,pl[j+1].x-0.025),z1=Z(x1,false)+P.pc,z2=Z(x2,false)+P.pc;cier.push({x1,x2,z1,z2});
  pz('Cierre de arriba',Math.hypot(x2-x1,z2-z1),Math.abs(z2-z1)>0.01?'inclinado, entre las perchas, a ras de los chapones':'recto, entre las dos perchas del lado')}
 const tipos=TIPOS_LADO.map(([id,nombre,cant,ab])=>{const extra=[];ab.forEach((t,j)=>{if(!t)return;const w=trav[j].x2-trav[j].x1;
   if(t==='v'){extra.push({n:'Antepecho de ventana',l:w,nota:'a '+fm(P.ant)+'; la ventana sube hasta el travesaño, sin dintel'})}
   else extra.push({n:'Dintel de puerta',l:w,nota:'a '+fm(P.ant+P.vh)})});
  const todas=[...piezas,...extra].map(p=>({...p}));
  // primer ajuste decreciente en tablas de 3,30, con 4 mm de corte
  // empaque: búsqueda con poda (pocas piezas), arrancando del mínimo teórico de tablas
  const ord=[...todas].sort((a,b)=>b.l-a.l),need=p=>p.l+k;
  const empacar=nb=>{const rest=Array(nb).fill(P.tabla),asg=[];let pasos=0;
   const dfs=i=>{if(i===ord.length)return true;if(++pasos>200000)return false;const vistos=new Set();
    for(let j=0;j<nb;j++){const key=rest[j].toFixed(4);if(vistos.has(key)||rest[j]<need(ord[i])-1e-9)continue;vistos.add(key);rest[j]-=need(ord[i]);asg[i]=j;if(dfs(i+1))return true;rest[j]+=need(ord[i])}
    return false};
   return dfs(0)?asg:null};
  let nb=Math.ceil(ord.reduce((s,p)=>s+need(p),0)/P.tabla),asg=null;while(!(asg=empacar(nb)))nb++;
  const tablas=Array.from({length:nb},()=>({resto:P.tabla,piezas:[]}));ord.forEach((p,i)=>{tablas[asg[i]].piezas.push(p);tablas[asg[i]].resto-=need(p)});tablas.forEach(t=>t.piezas.sort((a,b)=>b.l-a.l));tablas.sort((a,b)=>b.piezas[0].l-a.piezas[0].l);
  const usado=todas.reduce((s,p)=>s+p.l,0);
  return {id,nombre,cant,ab,piezas:todas,tablas,usado,aprov:usado/(tablas.length*P.tabla)}});
 const nTablas=tipos.reduce((s,t)=>s+t.cant*t.tablas.length,0);
 return {Ls,mont,pl,trav,cier,Z,tipos,nTablas,maxMont:Math.max(...mont.map(m=>m.largo)),Ao,u};
}
let modoMod='puerta';
function tablaModulo(){
 const M=MO_;const c=M.mont;
 $('#cifMod').innerHTML=[[fm(c[0].largo),'montante de esquina (punta larga)'],[fm(c[1].largo),'montante del medio (punta larga)'],[String(M.nTablas),'tablas de 3,30 para los 8 lados'],[f2(M.nTablas*P.tabla*0.072*0.052,2)+' m³','de 7,2 × 5,2 comprado']]
  .map(([b,s2])=>`<div class="cifra"><b>${b}</b><span>${s2}</span></div>`).join('');
 const T=M.tipos.find(t=>t.id===modoMod);
 // lista de cortes agrupada
 const gr={};for(const p of T.piezas){const key=p.n+'|'+p.l.toFixed(3);(gr[key]=gr[key]||{...p,q:0}).q++}
 let h=`<thead><tr><th>Pieza (7,2 × 5,2)</th><th class="n">Cant.</th><th class="n">Largo</th><th>Nota</th></tr></thead><tbody>`;
 for(const p of Object.values(gr))h+=`<tr><td>${p.n}</td><td class="n">${p.q}</td><td class="n">${fm(p.l)}</td><td style="font-size:14px;color:var(--mut)">${p.nota}</td></tr>`;
 h+=`<tr class="tot"><td>Tablas de 3,30 por módulo</td><td class="n">${T.tablas.length}</td><td class="n">${fm(T.usado)}</td><td>aprovechamiento ${f2(T.aprov*100,0)} %</td></tr></tbody>`;
 $('#tMod').innerHTML=h;
 let r=`<thead><tr><th>Módulo</th><th class="n">Lados</th><th class="n">Tablas por módulo</th><th class="n">Tablas</th><th class="n">Aprovech.</th></tr></thead><tbody>`;
 for(const t of M.tipos)r+=`<tr><td>${t.nombre}</td><td class="n">${t.cant}</td><td class="n">${t.tablas.length}</td><td class="n">${t.cant*t.tablas.length}</td><td class="n">${f2(t.aprov*100,0)} %</td></tr>`;
 r+=`<tr class="tot"><td>Los 8 lados</td><td class="n">8</td><td></td><td class="n">${M.nTablas}</td><td></td></tr></tbody>`;
 $('#tModRes').innerHTML=r;
 // plan de cortes: una barra por tabla
 const col={'Solera de abajo':'#7a5230','Montante de esquina':'#a4482a','Montante del medio':'#c8693f','Cierre de arriba':'#4b6b58'};
 $('#planMod').innerHTML=T.tablas.map((t,i)=>`<div class="barra"><span class="bn">${i+1}</span><div class="bt">${t.piezas.map(p=>`<i style="flex:0 0 ${p.l/P.tabla*100}%;background:${col[p.n]||(p.n.startsWith('Trav')?'#c9a06a':'#d9b47a')}" title="${p.n} ${fm(p.l)}">${p.l>0.55?f2(p.l,2):''}</i>`).join('')}<i class="resto" style="flex:1 1 auto">${t.resto>0.3?f2(t.resto,2):''}</i></div></div>`).join('');
}
function dibModulo(){
 const s=$('#figMod');
 const draw=()=>{if(!s.isConnected||s.clientWidth<60||s.clientHeight<60)return;const M=MO_,T=M.tipos.find(t=>t.id===modoMod);const W=s.clientWidth,H=s.clientHeight;
  const zMax=Math.max(...M.cier.map(c=>Math.max(c.z1,c.z2)))+0.05;const ml=56,mr=20,mt=30,mb=56;const sc=Math.min((W-ml-mr)/M.Ls,(H-mt-mb)/(zMax+0.12));
  const X=x=>ml+x*sc,Y=z=>H-mb-z*sc;let o='';
  const poly=(pts,f,st='var(--ink)')=>`<polygon points="${pts.map(([x,z])=>X(x).toFixed(1)+','+Y(z).toFixed(1)).join(' ')}" fill="${f}" stroke="${st}" stroke-width="1"/>`;
  // compensado de pared y cierre (fondo claro)
  o+=poly([[0,-0.10],[M.Ls,-0.10],[M.Ls,P.hw],[0,P.hw]],'var(--bg2)','var(--line)');
  o+=`<line x1="${X(-0.15)}" y1="${Y(0)}" x2="${X(M.Ls+0.1)}" y2="${Y(0)}" stroke="var(--mut)" stroke-dasharray="4 4"/>`;
  // perchas cortadas por el plano del muro
  for(const p of M.pl){const x1=Math.max(-0.03,p.x-0.025),x2=Math.min(M.Ls+0.03,p.x+0.025);o+=poly([[x1,M.Z(Math.max(0,Math.min(M.Ls,x1)),false)],[x2,M.Z(Math.max(0,Math.min(M.Ls,x2)),false)],[x2,M.Z(Math.max(0,Math.min(M.Ls,x2)),false)+P.pc],[x1,M.Z(Math.max(0,Math.min(M.Ls,x1)),false)+P.pc]],'var(--wood)');}
  // chapón del techo (línea) por encima
  o+=`<polyline points="${[0,...M.pl.map(p=>Math.max(0,Math.min(M.Ls,p.x))),M.Ls].map(x=>X(x)+','+Y(M.Z(x,false)+P.pc+0.005)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
  const mad='#d9b47a';
  o+=poly([[0,0],[M.Ls,0],[M.Ls,P.sol],[0,P.sol]],'#7a5230');
  for(const m of M.mont){const za=M.Z(m.x,false),zb=M.Z(m.x+P.sol,false);o+=poly([[m.x,P.sol],[m.x+P.sol,P.sol],[m.x+P.sol,zb],[m.x,za]],m.esquina?'#a4482a':'#c8693f')}
  for(const t of M.trav)o+=poly([[t.x1,P.hw-P.sol],[t.x2,P.hw-P.sol],[t.x2,P.hw],[t.x1,P.hw]],'#c9a06a');
  for(const c of M.cier)o+=poly([[c.x1,c.z1-P.sol],[c.x2,c.z2-P.sol],[c.x2,c.z2],[c.x1,c.z1]],'#4b6b58');
  T.ab.forEach((t,j)=>{if(!t)return;const tr=M.trav[j];const y1=t==='p'?0:P.ant,y2=t==='p'?HP():P.ant+VHV();
   o+=poly([[tr.x1,y1],[tr.x2,y1],[tr.x2,y2],[tr.x1,y2]],t==='p'?'#a0522d55':'#bcd7ee88','var(--line)');
   if(t==='v')o+=poly([[tr.x1,P.ant-P.sol],[tr.x2,P.ant-P.sol],[tr.x2,P.ant],[tr.x1,P.ant]],mad);
   if(t==='p')o+=poly([[tr.x1,y2],[tr.x2,y2],[tr.x2,y2+P.sol],[tr.x1,y2+P.sol]],mad)});
  // cotas de los montantes
  const ct=(x,z1,z2,txt,lado)=>{const xx=X(x)+(lado<0?-10:10);return `<path d="M${xx-4},${Y(z1)}h8M${xx-4},${Y(z2)}h8M${xx},${Y(z1)}V${Y(z2)}" stroke="var(--cota)" fill="none"/><text transform="translate(${xx+(lado<0?-5:14)},${(Y(z1)+Y(z2))/2}) rotate(-90)" text-anchor="middle" style="fill:var(--cota);font-weight:700;font-size:13px">${txt}</text>`};
  o+=ct(0,P.sol,M.mont[0].corto+P.sol,fm(M.mont[0].largo),-1);
  o+=ct(M.mont[1].x+P.sol,P.sol,M.mont[1].corto+P.sol,fm(M.mont[1].largo),1);
  o+=`<path d="M${X(0)},${Y(0)+26}h${M.Ls*sc}M${X(0)},${Y(0)+20}v12M${X(M.Ls)},${Y(0)+20}v12" stroke="var(--cota)" fill="none"/><text x="${X(M.Ls/2)}" y="${Y(0)+44}" text-anchor="middle" style="fill:var(--cota);font-weight:700">${fm(M.Ls)}</text>`;
  s.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Elevación del bastidor de un lado visto desde afuera, con los montantes subiendo hasta las perchas">${o}</svg>`};
 s.__draw=draw;if(!s.__ro){s.__ro=new ResizeObserver(()=>s.__draw());s.__ro.observe(s)}draw();window.__dibMod=draw;
}

/* ---------- cerramiento del muro: PET entre montantes, lona exterior y el Tyvek del techo encima ---------- */
const ROLLOS=[1.42,2.50,3.20];
function cerramiento(g){
 const M=MO_,yC=g.Ht+g.dzC;            // altura de la cinta (palos horizontales) sobre el piso
 const aO=g.a+0.005,ladoO=2*aO*T22,per=8*ladoO;
 const abajo=0.20,bajaT=0.30,topes=[];for(let j=0;j<=24;j++){const u=j/24,t1=22.5*RAD,t2=67.5*RAD,x=g.R*(Math.cos(t1)+(Math.cos(t2)-Math.cos(t1))*u),y=g.R*(Math.sin(t1)+(Math.sin(t2)-Math.sin(t1))*u);topes.push(g.Ht+g.dz(x,y)+P.pc)}const hTopMax=Math.max(...topes),hTopMin=Math.min(...topes),hMed=topes.reduce((s,x)=>s+x,0)/topes.length,hL=hTopMax+abajo; // la lona baja 0,20 (tapa el canto del piso) y sube hasta arriba del muro; ahí el Tyvek del techo baja 0,30 y se cierra encima
 let areaAb=0;for(let i=0;i<8;i++)LADOS(i).forEach((t,j)=>{if(t)areaAb+=VENT[j].w*(t==='p'?HP():VHV())});
 const franjas=ROLLOS.map(w=>{const n=Math.ceil(hL/(w-0.05));return {w,n,ml:n*(per+0.30),sobra:n*(w-0.05)-hL}});
 const rc=(g.tipos[0].rc+g.tipos[1].rc)/2;
 const cintaML=2*2*Math.PI*rc,tyvBaja=per*bajaT; // la cinta: dos vueltas de listón de eucalipto de 40 × 10, como en las otras yurtas
 // PET del muro: el volumen entre montantes, travesaños y cierres, menos ventanas y puertas con su marco
 const vMuro={};let aMuro=0;
 for(const T of M.tipos){let a=0;M.trav.forEach((tr,j)=>{const w=tr.x2-tr.x1;
   const zc=(M.Z(tr.x1,false)+M.Z(tr.x2,false))/2+P.pc-P.sol; // fondo del cierre a mitad del vano
   a+=w*(P.hw-2*P.sol)+w*Math.max(0,zc-P.hw);
   const t=T.ab[j];if(t==='v')a-=w*(VHV()+P.sol);else if(t==='p')a-=w*(P.ant+P.vh+P.sol)});
  vMuro[T.id]=a;aMuro+=a*T.cant}
 const tirAncho=0.05,aPiso=PI_.areaOct*(1-tirAncho/P.st);
 return {yC,per,hL,hTopMax,hTopMin,areaAb,bruta:per*(hMed+abajo),neta:per*(hMed+abajo)-areaAb,franjas,rc,cintaML,tyvBaja,bajaT,aMuro,vMuro,volMuro:aMuro*0.072,aPiso,volPiso:aPiso*0.15};
}

/* ---------- tornillería ---------- */
function tornillos(g){
 const M=MO_,PZ=PI_,st=P.st,c6=[],c5=[],c57=[];const add=(arr,n,q,nota)=>arr.push({n,q:Math.round(q),nota});
 // 5 × 40: chapones del piso, cada 0,30 en todos los apoyos: tirantes, transversales en cada junta y cierre del perímetro
 let sum=0;const n30=l=>Math.ceil(l/.3)+1;
 for(const p of PZ.pz){const q=p.pol,xs=q.map(v=>v[0]),x0=Math.min(...xs),x1=Math.max(...xs);
  const ch=x=>{const h=[];q.forEach((u,k)=>{const w=q[(k+1)%q.length];if((u[0]-x)*(w[0]-x)<0)h.push(u[1]+(w[1]-u[1])*(x-u[0])/(w[0]-u[0]))});return h.length>1?Math.max(...h)-Math.min(...h):0};
  for(const t of PZ.tir)if(t.x>x0-.03&&t.x<x1+.03){const l=ch(Math.min(x1-.03,Math.max(x0+.03,t.x)));if(l>.05)sum+=n30(l)}
  q.forEach((u,k)=>{const w=q[(k+1)%q.length];if(Math.abs(u[0]-w[0])>.05)sum+=n30(Math.hypot(w[0]-u[0],w[1]-u[1]))})}
 const nPiso=sum;
 add(c5,'Chapones del piso, capa de abajo (desde abajo, a los tirantes y al borde)',nPiso,'cada 0,30 en todos los apoyos');
 add(c5,'Chapones del piso, capa de arriba',nPiso,'cada 0,30 en todos los apoyos, incluidos transversales y cierre');
 
// compensado de adentro del muro: bordes sobre montantes, solera y travesaños cada 0,60; cierre de arriba
 const porPlaca=2*(Math.ceil(2.142/0.60)+1)+2*(Math.ceil(0.95/0.60)+1-2);let nMuro=0,nCierre=0,nVano=0;
 for(const T of M.tipos){nMuro+=T.cant*3*porPlaca;M.trav.forEach((tr,j)=>{const w=tr.x2-tr.x1;nCierre+=T.cant*(2+2*(Math.ceil(w/0.6)+1));const t=T.ab[j];if(t==='v')nVano+=T.cant*(Math.ceil(w/0.6)+1);else if(t==='p')nVano+=T.cant*(Math.ceil(w/0.6)+1)})}
 add(c5,'Compensado de adentro del muro (24 placas)',nMuro,`${porPlaca} por placa: los dos cantos sobre montantes y los de arriba y abajo`);
 add(c5,'Compensado del cierre de arriba',nCierre,'sobre el travesaño y el cierre, y los cantos contra los montantes');
 add(c5,'Compensado alrededor de ventanas y puertas',nVano,'sobre antepechos y dinteles');
 // chapones del techo sobre las perchas
 let nTecho=0;for(let k=0;k<g.perchas.length;k++){const p1=g.perchas[k],p2=g.perchas[(k+1)%g.perchas.length];nTecho+=(Math.ceil(p1.seat/0.6)+1)+(Math.ceil(p2.seat/0.6)+1)+2+3}
 add(c5,'Chapones del techo, 5 mm, sobre las perchas',nTecho,'los dos cantos largos sobre las perchas, el del toono y el del cierre');
 // Torx 6 × 200: tirantería
 let cruces=0;for(const t of PZ.tir)for(const v of PZ.vig)if(Math.abs(v.y)<=t.L/2+0.01&&Math.abs(t.x)<=v.L/2+0.01)cruces++;
 add(c6,'Tirante sobre viga maestra',cruces,`uno por cruce (${cruces} cruces), de arriba, atraviesa el tirante y entra 5 cm en la viga`);
 add(c6,'Borde del piso a la punta de cada tirante',PZ.tir.length*2*2,'dos por punta, a través del borde');
 add(c6,'Esquinas del borde del piso',16,'dos por esquina');
 // Torx 6 × 200: módulos
 const solPiso=8*(Math.ceil(M.Ls/0.60)+1);
 add(c6,'Solera de abajo al piso',solPiso,'cada 0,60: atraviesa la solera y las dos capas y entra al tirante o al borde');
 add(c6,'Montante a la solera',8*4*2,'dos por montante, de abajo hacia arriba, antes de parar el módulo');
 add(c6,'Travesaños a los montantes',8*3*2*2,'dos por punta, a través del montante');
 add(c6,'Cierres de arriba a perchas y montantes',8*M.cier.length*2*2,'dos por punta');
 let nVanoT=0;for(const T of M.tipos)T.ab.forEach(t=>{if(t==='v')nVanoT+=T.cant*2*2;else if(t==='p')nVanoT+=T.cant*2*2});
 add(c6,'Antepechos y dinteles a los montantes',nVanoT,'dos por punta');
 add(c6,'Montante a su percha',8*4*2,'dos en diagonal por montante');
 add(c6,'Un módulo con el de al lado (esquina)',8*3,'tres por esquina, entre los dos montantes de esquina');
 add(c6,'Percha al toono',g.perchas.length,'uno solo por percha, perpendicular a la percha, por la punta y hacia el centro del toono, cuando ya está en su lugar');
 add(c57,'Trabas del toono: atornilladas (y coladas) al aro',2*g.perchas.length*2,'dos por traba, como en la foto; el largo depende del espesor de la traba');
 add(c57,'Palos de la cruz a la percha y entre sí',g.perchas.length*5,'cinco por cruz (aparte: 5 × 70)');
 const tot=arr=>arr.reduce((s,x)=>s+x.q,0);
 return {c5,c6,c57,t5:tot(c5),t6:tot(c6),t57:tot(c57),cruces,nPiso};
}

/* ---------- cerramiento y tornillería: tablas ---------- */
function tablaCerr(){
 const C=CE_;
 $('#cifCerr').innerHTML=[[f2(C.volMuro,2)+' m³','PET en el muro'],[f2(C.volPiso,2)+' m³','PET en el piso'],[f2(C.bruta,1)+' m²','lona del muro (bruto)'],[f2(C.tyvBaja,1)+' m²','Tyvek que baja sobre el muro']].map(([b,s2])=>`<div class="cifra"><b>${b}</b><span>${s2}</span></div>`).join('');
 let h=`<thead><tr><th>Lona del muro, por ancho de rollo</th><th class="n">Franjas</th><th class="n">Metros lineales</th><th>Nota</th></tr></thead><tbody>`;
 for(const f of C.franjas)h+=`<tr><td>Rollo de ${f2(f.w,2)}</td><td class="n">${f.n}</td><td class="n">${f2(f.ml,1)} m</td><td style="font-size:14px;color:var(--mut)">${f.n===1?'una sola franja alrededor; sobra '+fm(f.sobra)+' de alto':'franjas horizontales con 5 cm de solape'}</td></tr>`;
 h+=`<tr><td colspan="4" style="font-size:14px;color:var(--mut)">De preferencia acrílico náutico, como la lona del techo, en el color de las fotos; si no, PVC. Se cotizan los anchos que haya.</td></tr>`;
 // (el anillo «tieback» se sacó: era el Tyvek, que se cierra encima del muro)
 $('#tLona').innerHTML=h+'</tbody>';
 $('#txLona').innerHTML=`Perímetro afuera del muro: <b>${fm(C.per)}</b> (+0,30 de solape). La lona va de 0,20 por debajo del piso (tapa el canto) hasta arriba del muro, que queda entre <b>${fm(C.hTopMin)}</b> y <b>${fm(C.hTopMax)}</b> del piso según el punto del lado: se compra con el alto mayor, <b>${fm(C.hL)}</b>, y se recorta siguiendo el techo. Arriba la tapa el <b>Tyvek</b> del techo, que sigue a los chapones, sella la aislación y baja ${fm(C.bajaT)} sobre el muro (${f2(C.tyvBaja,1)} m²). Bruto ${f2(C.bruta,1)} m²; menos las aberturas (${f2(C.areaAb,1)} m²) quedan ${f2(C.neta,1)} m² netos, pero se compra por metro lineal. El alero no lleva otro cierre: lo protege sólo la lona del techo, que pasa por fuera de la cinta, abrazándola, y entra por debajo con su banda de cierre.`;
 const TO=TO_;const fila=(x,t)=>`<tr><td>${x.n}<div style="font-size:13px;color:var(--mut)">${x.nota}</div></td><td class="n">${x.q}</td><td>${t}</td></tr>`;
 let t=`<thead><tr><th>Dónde</th><th class="n">Cant.</th><th>Tornillo</th></tr></thead><tbody>`;
 t+=`<tr><th colspan="3" style="background:var(--bg2)">Chapones: 5 × 40 (piso cada 0,30; muro y techo cada 0,60)</th></tr>`+TO.c5.map(x=>fila(x,'5 × 40')).join('')+`<tr class="tot"><td>Total 5 × 40</td><td class="n">${TO.t5}</td><td>+10 %: ${Math.ceil(TO.t5*1.1/100)*100}</td></tr>`;
 t+=`<tr><th colspan="3" style="background:var(--bg2)">Estructura: Torx 6 × 200</th></tr>`+TO.c6.map(x=>fila(x,'Torx 6 × 200')).join('')+`<tr class="tot"><td>Total Torx 6 × 200</td><td class="n">${TO.t6}</td><td>+10 %: ${Math.ceil(TO.t6*1.1/50)*50}</td></tr>`;
 t+=`<tr><th colspan="3" style="background:var(--bg2)">Aparte</th></tr>`+TO.c57.map(x=>fila(x,'5 × 70')).join('');
 $('#tTorn').innerHTML=t+'</tbody>';
}
function dibFij(){
 const s=$('#figFijMod'),s2=$('#figFijPiso');
 const draw=()=>{if(!s.isConnected||s.clientWidth<60||s.clientHeight<60)return;const M=MO_,T=M.tipos.find(t=>t.id===modoMod);
  {const W=s.clientWidth,H=s.clientHeight;const zMax=Math.max(...M.cier.map(c=>Math.max(c.z1,c.z2)))+0.05;const ml=30,mr=20,mt=20,mb=40;const sc=Math.min((W-ml-mr)/M.Ls,(H-mt-mb)/(zMax+0.05));
   const X=x=>ml+x*sc,Y=z=>H-mb-z*sc;let o='';const poly=(pts,f)=>`<polygon points="${pts.map(([x,z])=>X(x).toFixed(1)+','+Y(z).toFixed(1)).join(' ')}" fill="${f}" stroke="var(--line)" stroke-width="1"/>`;
   o+=poly([[0,0],[M.Ls,0],[M.Ls,P.sol],[0,P.sol]],'#e6d3b5');
   for(const m of M.mont)o+=poly([[m.x,P.sol],[m.x+P.sol,P.sol],[m.x+P.sol,M.Z(m.x+P.sol,false)],[m.x,M.Z(m.x,false)]],'#e6d3b5');
   for(const t of M.trav)o+=poly([[t.x1,P.hw-P.sol],[t.x2,P.hw-P.sol],[t.x2,P.hw],[t.x1,P.hw]],'#e6d3b5');
   for(const c of M.cier)o+=poly([[c.x1,c.z1-P.sol],[c.x2,c.z2-P.sol],[c.x2,c.z2],[c.x1,c.z1]],'#e6d3b5');
   T.ab.forEach((t,j)=>{if(!t)return;const tr=M.trav[j];for(const z of (t==='v'?[P.ant-P.sol]:[HP()]))o+=poly([[tr.x1,z],[tr.x2,z],[tr.x2,z+P.sol],[tr.x1,z+P.sol]],'#e6d3b5')});
   const pto=(x,z)=>`<circle cx="${X(x).toFixed(1)}" cy="${Y(z).toFixed(1)}" r="3" fill="var(--cota)"/>`,cruz=(x,z)=>{const a=X(x),b=Y(z);return `<path d="M${a-5},${b-5}l10,10M${a+5},${b-5}l-10,10" stroke="var(--wood)" stroke-width="2.5"/>`};
   // 5 × 40 del compensado: sobre montantes cada 0,60 y sobre solera y travesaños
   for(const m of M.mont){for(let z=0.08;z<P.hw-0.04;z+=0.60)o+=pto(m.x+P.sol/2,z);o+=pto(m.x+P.sol/2,P.hw-0.04)}
   M.trav.forEach(tr=>{for(let x=tr.x1+0.06;x<tr.x2-0.03;x+=0.60){o+=pto(x,P.sol/2);o+=pto(x,P.hw-P.sol/2)}o+=pto(tr.x2-0.06,P.sol/2);o+=pto(tr.x2-0.06,P.hw-P.sol/2)});
   // Torx 6 × 200
   for(let x=0.1;x<M.Ls;x+=0.60)o+=cruz(x,P.sol/2+0.012);
   for(const m of M.mont){o+=cruz(m.x+P.sol/2,M.Z(m.x+P.sol/2,false)-0.06)}
   M.trav.forEach(tr=>{o+=cruz(tr.x1-P.sol/2,P.hw-P.sol/2+0.012);o+=cruz(tr.x2+P.sol/2,P.hw-P.sol/2+0.012)});
   M.cier.forEach(c=>{o+=cruz(c.x1+0.03,c.z1-P.sol/2);o+=cruz(c.x2-0.03,c.z2-P.sol/2)});
   T.ab.forEach((t,j)=>{if(!t)return;const tr=M.trav[j];for(const z of (t==='v'?[P.ant-P.sol/2]:[HP()+P.sol/2])){o+=cruz(tr.x1-P.sol/2,z);o+=cruz(tr.x2+P.sol/2,z)}});
   for(const z of [0.4,1.1,1.8]){o+=cruz(0.026,z);o+=cruz(M.Ls-0.026,z)}
   s.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fijaciones de un módulo de pared">${o}</svg>`}
  {const W=s2.clientWidth,H=s2.clientHeight;const r=G.R,sc=Math.min(W,H)/(2*r+0.3),cx=W/2,cy=H/2;const X=x=>cx+x*sc,Y=y=>cy-y*sc;
   let o=`<polygon points="${PI_.oct.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
   const ej=PI_.pz.find(p=>p.entera);if(ej)o+=`<polygon points="${ej.pol.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="#e6c79c" stroke="var(--ink)"/>`;
   for(const t of PI_.tir)o+=`<line x1="${X(t.x)}" y1="${Y(t.L/2)}" x2="${X(t.x)}" y2="${Y(-t.L/2)}" stroke="#c9a06a" stroke-width="3"/>`;
   for(const v of PI_.vig)o+=`<line x1="${X(-v.L/2)}" y1="${Y(v.y)}" x2="${X(v.L/2)}" y2="${Y(v.y)}" stroke="#7a5230" stroke-width="5" opacity=".7"/>`;
   for(const t of PI_.tir)for(const v of PI_.vig)if(Math.abs(v.y)<=t.L/2+0.01&&Math.abs(t.x)<=v.L/2+0.01){const a=X(t.x),b=Y(v.y);o+=`<path d="M${a-4},${b-4}l8,8M${a+4},${b-4}l-8,8" stroke="var(--wood)" stroke-width="2.5"/>`}
   for(const t of PI_.tir)for(const yy of[t.L/2,-t.L/2])o+=`<circle cx="${X(t.x)}" cy="${Y(yy)}" r="3.5" fill="none" stroke="var(--wood)" stroke-width="2"/>`;
   if(ej){const[x0,y0,x1,y1]=ej.r;for(const t of PI_.tir){if(t.x<x0-0.03||t.x>x1+0.03)continue;for(let y=y0+0.05;y<y1;y+=0.30)o+=`<circle cx="${X(t.x)}" cy="${Y(y)}" r="2.6" fill="var(--cota)"/>`;o+=`<circle cx="${X(t.x)}" cy="${Y(y1-0.05)}" r="2.6" fill="var(--cota)"/>`}}
   s2.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fijaciones de la estructura del piso">${o}</svg>`}};
 for(const el of[s,s2]){el.__draw=draw;if(!el.__ro){el.__ro=new ResizeObserver(()=>draw());el.__ro.observe(el)}}draw();window.__dibFij=draw;
}

/* ---------- domo 3V ---------- */
function domo(){
 const t=(1+Math.sqrt(5))/2;
 let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
 const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
 // rotar para que el vértice 0 quede arriba (z)
 const top=nrm(V[0]);const ax=nrm([top[1],-top[0],0]);const ang=Math.acos(top[2]);
 const rot=v=>{const c=Math.cos(ang),s=Math.sin(ang),[x,y,z]=ax,d=x*v[0]+y*v[1]+z*v[2];
  return [v[0]*c+(y*v[2]-z*v[1])*s+x*d*(1-c),v[1]*c+(z*v[0]-x*v[2])*s+y*d*(1-c),v[2]*c+(x*v[1]-y*v[0])*s+z*d*(1-c)]};
 V=V.map(v=>rot(nrm(v)));
 const pts=[],idx={},tris=[];const n=3;
 const add=p=>{p=nrm(p);const k=p.map(x=>x.toFixed(5)).join();if(idx[k]===undefined){idx[k]=pts.length;pts.push(p)}return idx[k]};
 for(const[a,b,c]of F){const A=V[a],B=V[b],C=V[c];const g=(i,j)=>{const w=n-i-j;return add([0,1,2].map(q=>(A[q]*w+B[q]*i+C[q]*j)/n))};
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){tris.push([g(i,j),g(i+1,j),g(i,j+1)]);if(i+j<n-1)tris.push([g(i+1,j),g(i+1,j+1),g(i,j+1)])}}
 // anillos por altura; corte del "cuarto": base en el anillo más cercano a 60° (altura = R/2)
 const pol=p=>Math.acos(Math.max(-1,Math.min(1,p[2])))/RAD;
 const ang0=[...new Set(pts.map(p=>pol(p).toFixed(1)))].map(Number).sort((x,y)=>x-y);
 let corte=ang0.reduce((b,x)=>Math.abs(x-60)<Math.abs(b-60)?x:b,ang0[0]);
 const sel=tris.filter(t=>t.every(i=>pol(pts[i])<=corte+0.6));
 const usados=[...new Set(sel.flat())];
 const base=usados.map(i=>Math.hypot(pts[i][0],pts[i][1])).reduce((x,y)=>Math.max(x,y),0);
 const esc=P.r0/base; const zmin=Math.min(...usados.map(i=>pts[i][2]));
 const P3=pts.map(p=>[p[0]*esc,p[1]*esc,(p[2]-zmin)*esc]);
 const aris={};for(const t of sel)for(const[x,y]of[[t[0],t[1]],[t[1],t[2]],[t[2],t[0]]]){const k=x<y?x+'-'+y:y+'-'+x;aris[k]=[x,y]}
 const largos={};for(const[x,y]of Object.values(aris)){const l=Math.hypot(...[0,1,2].map(q=>P3[x][q]-P3[y][q]));const k=(Math.round(l*200)/200).toFixed(3);(largos[k]=largos[k]||[]).push([x,y])}
 const lista=Object.entries(largos).map(([l,v])=>({l:+l,cant:v.length,ar:v})).sort((x,y)=>x.l-y.l);
 const alto=Math.max(...usados.map(i=>P3[i][2]));
 const zb=usados.map(i=>P3[i][2]).filter(z=>z<alto*0.25);
 return {P3,sel,lista,alto,R:esc,corte,desnivel:Math.max(...zb)};
}

/* ---------- piso ---------- */
function piso(g){
 const a=g.a, d=a*Math.SQRT2; // |x|+|y|<=d
 const hw=x=>Math.max(0,Math.min(a,d-Math.abs(x)));
 const tir=[];for(let k=1;;k++){const x=-a+P.st*k;if(x>=a-0.05)break;tir.push({x,L:2*hw(x)-0.10,bis:Math.abs(x)>d-a})}
 // tirantes de borde bajo los dos muros a los que llegan las vigas maestras: el último apoyo de los chapones y de esos módulos
 for(const sg of[-1,1]){const x=sg*(a-0.025);tir.push({x,L:2*hw(x),bis:true,borde:true})}tir.sort((p,q)=>p.x-q.x);
  // vigas maestras: una al centro, las primeras paralelas pasan por los vértices (±s/2) y las segundas a la misma distancia (±s);
 // éstas no llegan a los lados paralelos: los tirantes vuelan hasta el borde y reciben esos muros
 const sv=g.s/2;const vig=[0,sv,-sv,2*sv,-2*sv].map(y=>({y,L:2*hw(y)}));
 // pilares entrados, nunca en el perímetro: la viga vuela más allá del último pilar y ese vuelo, con el de los tirantes, recibe los paneles del muro
 const pil=[];for(const v of vig){const e=v.L/2;const xs=[0];let ult=0;for(let k=1;k*sv<e-0.3;k++){xs.push(k*sv,-k*sv);ult=k*sv}v.vuelo=e-ult;for(const x of xs)pil.push([x,v.y])}
 const vuelo=a-2*sv;
 // chapones: filas de 1,20 desde -a, trabadas (placas de 1,20 × 2,40, a confirmar con el proveedor)
 const oct=[];for(let i=0;i<8;i++){const t=(22.5+45*i)*RAD;oct.push([g.R*Math.cos(t),g.R*Math.sin(t)])}
 const clip=(poly,rx0,ry0,rx1,ry1)=>{let out=poly;const ed=[[p=>p[0]>=rx0-1e-9,(p,q)=>[rx0,p[1]+(q[1]-p[1])*(rx0-p[0])/(q[0]-p[0])]],[p=>p[0]<=rx1+1e-9,(p,q)=>[rx1,p[1]+(q[1]-p[1])*(rx1-p[0])/(q[0]-p[0])]],[p=>p[1]>=ry0-1e-9,(p,q)=>[p[0]+(q[0]-p[0])*(ry0-p[1])/(q[1]-p[1]),ry0]],[p=>p[1]<=ry1+1e-9,(p,q)=>[p[0]+(q[0]-p[0])*(ry1-p[1])/(q[1]-p[1]),ry1]]];
  for(const[ins,cut]of ed){const inp=out;out=[];for(let i=0;i<inp.length;i++){const p=inp[i],q=inp[(i+1)%inp.length];if(ins(q)){if(!ins(p))out.push(cut(p,q));out.push(q)}else if(ins(p))out.push(cut(p,q))}if(!out.length)break}return out};
 const area=p=>Math.abs(p.reduce((s,v,i)=>{const w=p[(i+1)%p.length];return s+v[0]*w[1]-w[0]*v[1]},0))/2;
 const pz=[];let fila=0;
 for(let y=-a;y<a-0.02;y+=P.pa,fila++){const off=(fila%2)?P.pa:0;let col=0;
  for(let x=-a-off;x<a;x+=P.pl){const pol=clip(oct,x,y,x+P.pl,Math.min(y+P.pa,a));if(pol.length<3)continue;const ar=area(pol);if(ar<0.01)continue;
   const xs=pol.map(p=>p[0]),ys=pol.map(p=>p[1]);const bw=Math.max(...xs)-Math.min(...xs),bh=Math.max(...ys)-Math.min(...ys);
   col++;pz.push({id:String.fromCharCode(65+fila)+col,r:[x,y,x+P.pl,Math.min(y+P.pa,a)],pol,ar,bw,bh,entera:ar>P.pa*P.pl*0.99,bis:Math.abs(ar-bw*bh)>0.005})}}
 // empaque en estantes dentro de placas de 2,40 × 1,20
 const orden=[...pz].sort((p,q)=>q.bh-p.bh||q.bw-p.bw);const placas=[];
 for(const p of orden){let ok=false;for(const pl of placas){for(const sh of pl.sh){if(p.bh<=sh.h+1e-6&&sh.used+p.bw<=P.pl+1e-6){sh.used+=p.bw;sh.pz.push(p.id);ok=true;break}}
   if(!ok&&pl.hUsed+p.bh<=P.pa+1e-6){pl.sh.push({h:p.bh,used:p.bw,pz:[p.id]});pl.hUsed+=p.bh;ok=true}if(ok)break}
  if(!ok)placas.push({hUsed:p.bh,sh:[{h:p.bh,used:p.bw,pz:[p.id]}]})}
 const areaOct=2*Math.SQRT2*a*a*(Math.SQRT2-1)*2;
 return {tir,vig,pil,pz,placas,areaOct:8*a*a*T22,oct,sv,vuelo};
}

/* ---------- cifras y tablas ---------- */
let G,D,PI_,MO_,CE_,TO_,COMPRA_;
function calc(){G=geo();D=domo();PI_=piso(G);MO_=modulo(G);CE_=cerramiento(G);TO_=tornillos(G)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function cifras(){
 const c=G.tipos[0],v=G.tipos[1];
 $('#cifras').innerHTML=[[fm(c.L),'16 perchas del lado'],[fm(v.L),'8 perchas del vértice'],[f2(G.th/RAD,1)+'°','pendiente del cono'],[f2(PI_.areaOct,1)+' m²','piso, '+f2(2*G.a,2)+' m entre caras'],[f2(volTotal(),2)+' m³','eucalipto, sin desperdicio']]
  .map(([b,s])=>`<div class="cifra"><b>${b}</b><span>${s}</span></div>`).join('');
 $('#oPend').textContent=f2(P.th,1)+'°';$('#oAl').textContent=fm(P.vL);$('#oAlV').textContent=fm(P.vV);$('#oHw').textContent=fm(P.hw);
 const Lb=(c.rEnd-P.r0)/Math.cos(34.93*RAD),La=(c.rEnd-P.r0)/Math.cos(30*RAD);
 $('#qPoste').textContent=f2((MO_.mont[1].largo-MO_.mont[0].largo)*100,1)+' cm';
}

function tablaPerchas(){
 const plom=90-G.th/RAD;
 let h=`<thead><tr><th>Tipo</th><th class="n">Cant.</th><th class="n">Largo</th><th class="n">Al talón</th><th class="n">Vuelo</th><th class="n">Apoyo a</th></tr></thead><tbody>`;
 for(const t of G.tipos)h+=`<tr><td>${t.nombre}</td><td class="n">${t.cant}</td><td class="n"><b>${fm(t.L)}</b></td><td class="n">${fm(t.seat)}</td><td class="n">${fm(t.L-t.seat)}</td><td class="n">${fm(t.rw)}</td></tr>`;
 h+=`<tr><th>Cruz de cada percha</th><th class="n"></th><th class="n">Horizontal</th><th class="n">afuera + adentro</th><th class="n">Vertical</th><th class="n">Cinta a</th></tr>`;
 for(const t of G.tipos)h+=`<tr><td>${t.nombre}</td><td class="n">${t.cant}</td><td class="n"><b>${fm(t.hOut+t.hIn)}</b></td><td class="n">${f2(t.hOut,2)} + ${f2(t.hIn,2)}</td><td class="n"><b>${fm(t.vArriba+t.vAbajo)}</b></td><td class="n">${fm(t.rc)}</td></tr>`;
 h+=`<tr><td colspan="6" style="font-size:14px;color:var(--mut)">Punta de afuera a plomo: <b>${f2(plom,1)}°</b> entre el corte y el canto. Punta del toono, el <b>agarre</b>: el toono es un aro de madera colada en capas cruzadas de 4 cm (la sección de arriba igual a la de abajo). Para cada percha lleva dos trabas atornilladas y coladas a los costados, con la punta a +60° y −60°. La percha se mete entre las dos trabas y tiene el corte que calza en esa punta: hace tope en la cara perpendicular a la pendiente y se apoya en la inclinada. La percha se apoya en el toono y, ya en su lugar, lleva <b>un solo tornillo</b>, perpendicular a la percha, que entra por la punta hacia el centro del toono. El largo se mide por abajo, desde r = 1,00; el pico del agarre suma unos ${f2((P.pc/2)/Math.tan(G.th)*100,0)} cm por arriba (lo dibujé con la cara perpendicular hasta la mitad de la percha). El fondo de la percha del vértice apoya en los montantes de esquina (${fm(P.hw)} del piso, cara de afuera del bastidor) y fija la altura de todo: toono a ${fm(G.Ht)}. El palo vertical del lado: ${f2(G.tipos[0].vArriba,2)} sobre el horizontal + 0,26 contra la pared (el dibujo dice 0,65 en total); el del vértice ${f2(G.tipos[1].vArriba,2)} (dibujo 0,24). Las dos cruces dejan la cinta a la misma distancia del centro: ${fm(G.tipos[0].rc)} y ${fm(G.tipos[1].rc)}.</td></tr></tbody>`;
 $('#tPerchas').innerHTML=h;
}

function dibPercha(){
 const s=$('#figPercha');
 const draw=()=>{if(!s.isConnected||s.clientWidth<60||s.clientHeight<60)return;const W=s.clientWidth,H=s.clientHeight;const ts=[G.tipos[0],G.tipos[G.tipos.length-1]];
  const Lmax=Math.max(...ts.map(t=>t.L));const ml=24,mr=24;const k=(W-ml-mr)/Lmax;const ph=Math.max(10,0.12*k);
  const plom=G.th;let out='';
  ts.forEach((t,i)=>{const y0=60+i*(H-60)/2;const L=t.L*k;const dx=ph*Math.tan(plom);
   // percha como paralelogramo: cortes a plomo inclinados
   out+=`<text x="${ml}" y="${y0-30}" style="font-weight:800;fill:var(--ink)">${t.nombre} · ${t.cant} piezas</text>`;
   // punta del toono: el agarre. Cara A perpendicular al techo en r = 1,00 (desde abajo hasta la mitad); cara B a 60° del canto, en el otro sentido, hasta arriba
   const hA=ph/2,ov=(ph-hA)/Math.tan(G.th); // la cara de 60° con la horizontal queda a 30° del canto
   out+=`<polygon points="${ml-ov},${y0} ${ml+L},${y0} ${ml+L-dx},${y0+ph} ${ml},${y0+ph} ${ml},${y0+ph-hA}" fill="var(--wood)" opacity=".85"/>`;

   const xs=ml+t.seat*k;
   out+=`<path d="M${xs-0.06*k},${y0+ph} l0,${-ph*0.33} l${0.06*k},0" fill="none" stroke="var(--bg)" stroke-width="2"/>`;
   out+=`<path d="M${xs},${y0+ph+4} l-7,12 l14,0 z" fill="var(--euc)"/>`;
   const yc=y0+ph+30;
   const cota=(x1,x2,yy,txt)=>`<path d="M${x1},${yy-6}v12M${x2},${yy-6}v12M${x1},${yy}H${x2}" stroke="var(--cota)" fill="none"/><text x="${(x1+x2)/2}" y="${yy-6}" text-anchor="middle" style="fill:var(--cota);font-weight:700">${txt}</text>`;
   out+=cota(ml,xs,yc,fm(t.seat))+cota(xs,ml+L,yc,fm(t.L-t.seat));
   out+=cota(ml,ml+L,y0-10,'total '+fm(t.L));
  });
  s.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Despiece de las perchas"><defs><marker id="fl" viewBox="0 0 10 10" refX="5" refY="9" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,0L5,10z" fill="var(--ink)"/></marker></defs>${out}</svg>`};
 s.__draw=draw;if(!s.__ro){s.__ro=new ResizeObserver(()=>s.__draw());s.__ro.observe(s)}draw();
}

function dibAgarre(){
 const s=$('#figAgarre');
 const draw=()=>{if(!s.isConnected||s.clientWidth<60||s.clientHeight<60)return;const W=s.clientWidth,H=s.clientHeight,th=G.th,pc=P.pc,hA=pc/2;
  const e=[Math.cos(th),-Math.sin(th)],n=[Math.sin(th),Math.cos(th)];const Q=(u,v)=>[u*e[0]+v*n[0],u*e[1]+v*n[1]]; // r-1, z
  const b60=[-Math.cos(60*RAD),Math.sin(60*RAD)]; // 60° con la horizontal, en el otro sentido que la cara perpendicular
  const apex=Q(0,hA),tB=(pc-hA)/(b60[0]*n[0]+b60[1]*n[1]),tip=[apex[0]+b60[0]*tB,apex[1]+b60[1]*tB];
  const xmin=-0.34,xmax=0.62,zmin=-0.36,zmax=0.40,sc=Math.min((W-20)/(xmax-xmin),(H-20)/(zmax-zmin));
  const X=x=>10+(x-xmin)*sc,Y=z=>10+(zmax-z)*sc,pt=p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1);
  let o='';
  // aro del toono: llena el agarre (bajo la cara de 60° y contra la perpendicular)
  const aroIn=-0.30,foot=Q(0,0),down=[foot[0]-n[0]*0.16,foot[1]-n[1]*0.16];
  o+=`<polygon points="${pt(apex)} ${pt(tip)} ${pt([aroIn,tip[1]])} ${pt([aroIn,down[1]])} ${pt(down)} ${pt(foot)}" fill="var(--euc)" opacity=".35" stroke="var(--euc)" stroke-dasharray="5 4"/>`;
  {const pts=[apex,tip,[aroIn,tip[1]],[aroIn,down[1]],down,foot].map(pt).join(' ');o+=`<clipPath id="cAro"><polygon points="${pts}"/></clipPath><g clip-path="url(#cAro)">`;for(let z=down[1];z<tip[1]+0.04;z+=0.04)o+=`<line x1="${X(aroIn)}" y1="${Y(z)}" x2="${X(0.2)}" y2="${Y(z)}" stroke="var(--euc)" stroke-width="1"/>`;o+=`</g>`}
  o+=`<text x="${X(aroIn)+6}" y="${Y(down[1])-8}" style="font-size:13px;fill:var(--euc);font-weight:700">aro del toono, colado</text><text x="${X(aroIn)+6}" y="${Y(down[1])+10}" style="font-size:12px;fill:var(--euc)">capas cruzadas de 4 cm</text>`;
  o+=`<text x="${X(aroIn)+6}" y="${Y(down[1])+26}" style="font-size:12px;fill:var(--euc);font-weight:700">la punta (±60°) la forman las trabas</text>`;
  // percha
  const L=0.62;o+=`<polygon points="${pt(tip)} ${pt(Q(L,pc))} ${pt(Q(L,0))} ${pt(foot)} ${pt(apex)}" fill="var(--wood)" opacity=".9" stroke="var(--ink)"/>`;
  o+=`<path d="M${pt(Q(L,pc))}L${pt(Q(L+0.03,pc*0.5))}L${pt(Q(L,0))}" fill="none" stroke="var(--ink)"/>`;
  // tornillo de arriba
  const uS=0.45*(tip[0]*e[0]+tip[1]*e[1]),hT=Q(uS,pc),pT=Q(uS,pc-0.20),cab1=Q(uS-0.03,pc),cab2=Q(uS+0.03,pc);o+=`<line x1="${X(hT[0])}" y1="${Y(hT[1])}" x2="${X(pT[0])}" y2="${Y(pT[1])}" stroke="var(--ink)" stroke-width="3"/><path d="M${pt(cab1)}L${pt(cab2)}" stroke="var(--ink)" stroke-width="3"/>`;const sx=hT[0],sTop=hT[1]; // tornillo perpendicular a la percha, por la punta, hacia el centro del toono
  o+=`<text x="${X(sx)+14}" y="${Y(sTop)-30}" style="font-size:13px;font-weight:700;fill:var(--ink)">1 tornillo ⟂ a la percha, hacia el centro del toono</text>`;
  // cotas
  o+=`<line x1="${X(0)}" y1="${Y(zmax)}" x2="${X(0)}" y2="${Y(zmin)}" stroke="var(--cota)" stroke-dasharray="3 4"/><text x="${X(0)+5}" y="${Y(zmin)-6}" style="font-size:13px;fill:var(--cota);font-weight:700">r = 1,00</text>`;
  o+=`<text x="${X(foot[0])+8}" y="${Y(foot[1])+16}" style="font-size:13px;fill:var(--cota);font-weight:700">cara ⟂ al techo</text>`;
  o+=`<text x="${X(aroIn)+6}" y="${Y(tip[1])+22}" style="font-size:13px;fill:var(--cota);font-weight:700">cara a 60° con la horizontal →</text>`;
  o+=`<text x="${X(0.20)}" y="${Y(Q(0.30,pc)[1])-14}" style="font-size:13px;fill:var(--mut)">percha 5 × 16, pendiente ${f2(th/RAD,0)}°</text>`;
  s.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Detalle del agarre de la percha sobre el toono: una cara perpendicular al techo en r = 1,00 y otra a 60°, con un tornillo de arriba">${o}</svg>`};
 s.__draw=draw;if(!s.__ro){s.__ro=new ResizeObserver(()=>s.__draw());s.__ro.observe(s)}draw();window.__dibAgarre=draw;
}

function tablaDomo(){
 const L=D.lista,colors=['#a4482a','#1d5fa8','#4b6b58','#c08a2a','#7a4fa0','#2a8a8a'];
 let tot=0;let h=`<thead><tr><th>Varilla</th><th class="n">Largo (eje)</th><th class="n">Cant.</th></tr></thead><tbody>`;
 L.forEach((x,i)=>{tot+=x.l*x.cant;h+=`<tr><td><i style="display:inline-block;width:12px;height:12px;border-radius:2px;background:${colors[i%6]};margin-right:6px"></i>${String.fromCharCode(65+i)}</td><td class="n">${fm(x.l)}</td><td class="n">${x.cant}</td></tr>`});
 h+=`<tr class="tot"><td>${D.sel.length} triángulos</td><td class="n">${f2(tot,1)} m en total</td><td class="n">${L.reduce((s,x)=>s+x.cant,0)}</td></tr>`;
 h+=`<tr><td colspan="3" style="font-size:14px;color:var(--mut)">Alto ${fm(D.alto)} sobre el toono; esfera de radio ${fm(D.R)}. La base del 3V no es plana: el anillo más bajo tiene ${f2(D.desnivel*100,1)} cm de desnivel.</td></tr>`;
 {const P3=D.P3,cnt={},ar3=(A,B,C)=>{const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];return Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2};
  let aT=0,aF=0;for(const t of D.sel){aT+=ar3(P3[t[0]],P3[t[1]],P3[t[2]]);for(const[a,b]of[[t[0],t[1]],[t[1],t[2]],[t[2],t[0]]]){const k=Math.min(a,b)+'-'+Math.max(a,b);cnt[k]=(cnt[k]||0)+1}}
  const baja=p=>{const r=Math.hypot(p[0],p[1])||1;return [p[0]/r*P.r0,p[1]/r*P.r0,0]};
  for(const[k,c]of Object.entries(cnt)){if(c!==1)continue;const[a,b]=k.split('-').map(Number);const A=P3[a],B=P3[b],A2=baja(A),B2=baja(B);aF+=ar3(A,B,B2)+ar3(A,B2,A2)}
  h+=`<tr><th colspan="3">El aro, el cierre y la apertura</th></tr>
  <tr><td>Aro de la base</td><td class="n">Ø ${fm(2*P.r0)}</td><td class="n">${f2(2*Math.PI*P.r0,2)} m</td></tr>
  <tr><td colspan="3" style="font-size:14px;color:var(--mut)">Un aro fabricado (colado en capas, como el toono) en la base del cuarto de domo: apoya sobre el toono y recibe las varillas de abajo. Todo lo que queda abierto entre el borde del 3V y el aro se cierra con policarbonato, hasta el aro. Lo fabricamos nosotros, como un toono chico de láminas finas de eucalipto: además de apoyo es el agarre de los vérins que empujan el cuarto de domo completo hacia arriba desde el toono.</td></tr>
  <tr><td>Policarbonato compacto de 4 mm (no alveolar)</td><td class="n">${f2((aT+aF)*1.15,1)} m²</td><td class="n">${f2(aT,1)} + ${f2(aF,1)} m², +15 %</td></tr>
  <tr><td colspan="3" style="font-size:14px;color:var(--mut)">Los triángulos (${f2(aT,1)} m²) y el cierre del borde hasta el aro (${f2(aF,1)} m²), con un 15 % de recorte. Es plano: no se curva. <b>Recortes:</b> ${D.sel.length} triángulos de hasta ${f2(Math.max(...L.map(x=>x.l))*100,0)} cm de lado (se cortan 3 mm adentro del eje de la varilla, para la junta) y ${Object.values(cnt).filter(c=>c===1).length-Object.entries(cnt).filter(([k,c])=>{if(c!==1)return false;const[a,b]=k.split('-').map(Number);return P3[a][2]<0.01&&P3[b][2]<0.01}).length} piezas chicas hasta el aro. Salen de 2 placas de 1,22 × 2,44: 9 triángulos por tira de 2,44 m, dos tiras por placa, y las piezas chicas en la franja que sobra. <b>Juntas:</b> silicona neutra (la acética daña el policarbonato) sobre cada varilla y, encima, una bagueta cubrejuntas de aluminio o PVC de unos 28 m, atornillada a la varilla (inox con arandela de neoprene, uno cada 25 cm), que aprieta el borde de las dos placas; las placas no se atornillan. <b>Apertura:</b> dos vérins telescópicos manuales con manivela empujan desde el toono, hacia arriba, el cuarto de domo completo con su aro (carrera de 300 mm o más): así respira la yurta. Burlete entre el aro y el toono.</td></tr>`}
 h+='</tbody>';
 $('#tDomo').innerHTML=h;
 const s=$('#figDomo');
 const draw=()=>{if(!s.isConnected||s.clientWidth<60||s.clientHeight<60)return;const W=s.clientWidth,H=s.clientHeight,r=Math.min(W,H)/2-20,cx=W/2,cy=H/2;let o=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>`;
  L.forEach((x,i)=>{for(const[a,b]of x.ar){const A=D.P3[a],B=D.P3[b];o+=`<line x1="${cx+A[0]*r}" y1="${cy-A[1]*r}" x2="${cx+B[0]*r}" y2="${cy-B[1]*r}" stroke="${colors[i%6]}" stroke-width="3" stroke-linecap="round"/>`}});
  o+=`<text x="${cx}" y="${H-4}" text-anchor="middle" style="fill:var(--mut);font-size:13px">aro del toono Ø 2 m</text>`;
  s.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planta del cuarto de domo">${o}</svg>`};
 s.__draw=draw;if(!s.__ro){s.__ro=new ResizeObserver(()=>s.__draw());s.__ro.observe(s)}draw();
}

let modoPiso='estructura';
function dibPiso(){
 const s=$('#figPiso');
 const draw=()=>{if(!s.isConnected||s.clientWidth<60||s.clientHeight<60)return;const W=s.clientWidth,H=s.clientHeight;const r=G.R,sc=Math.min(W,H-56)/(2*r+0.4),cx=W/2,cy=(H-30)/2;const X=x=>cx+x*sc,Y=y=>cy-y*sc;
  let o=`<polygon points="${PI_.oct.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
  if(modoPiso==='estructura'){
   for(const t of PI_.tir)o+=`<line x1="${X(t.x)}" y1="${Y(t.L/2)}" x2="${X(t.x)}" y2="${Y(-t.L/2)}" stroke="#c9a06a" stroke-width="${Math.max(2,0.05*sc)}"/>`;
   for(const v of PI_.vig)o+=`<line x1="${X(-v.L/2)}" y1="${Y(v.y)}" x2="${X(v.L/2)}" y2="${Y(v.y)}" stroke="#7a5230" stroke-width="${Math.max(4,0.075*sc)}"/>`;
   for(const p of PI_.pil)o+=`<rect x="${X(p[0])-6}" y="${Y(p[1])-6}" width="12" height="12" fill="var(--euc)"/>`;
   o+=`<text x="${X(0)}" y="${Y(G.a)-8}" text-anchor="middle" style="fill:var(--cota);font-weight:700">${fm(G.s)} de lado</text>`;
   o+=`<path d="M${X(-G.a)},${Y(-G.a)+18}H${X(G.a)}" stroke="var(--cota)"/><text x="${X(0)}" y="${Y(-G.a)+34}" text-anchor="middle" style="fill:var(--cota);font-weight:700">${fm(2*G.a)} entre caras</text>`;
   $('#leyPiso').innerHTML=`<span><i style="background:#7a5230"></i>vigas maestras</span><span><i style="background:#c9a06a"></i>tirantes c/0,60</span><span><i style="background:var(--euc)"></i>pilares (${PI_.pil.length})</span>`;
  }else{
   for(const p of PI_.pz){o+=`<polygon points="${p.pol.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="${p.entera?'#e6c79c':(p.bis?'#f0b98a':'#f3e3a8')}" stroke="var(--ink)" stroke-width="1"/>`;
    const cxp=p.pol.reduce((s2,q)=>s2+q[0],0)/p.pol.length,cyp=p.pol.reduce((s2,q)=>s2+q[1],0)/p.pol.length;
    if(p.bh*sc>13)o+=`<text x="${X(cxp)}" y="${Y(cyp)+5}" text-anchor="middle" style="font-size:13px;font-weight:700;fill:#1f1a16;stroke:#fff8">${p.id}</text>`}
   $('#leyPiso').innerHTML=`<span><i style="background:#e6c79c"></i>placa entera</span><span><i style="background:#f3e3a8"></i>corte recto</span><span><i style="background:#f0b98a"></i>corte con bisel a 45°</span>`;
  }
  s.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planta del piso">${o}</svg>`};
 s.__draw=draw;if(!s.__ro){s.__ro=new ResizeObserver(()=>s.__draw());s.__ro.observe(s)}draw();window.__dibPiso=draw;
}

function tablasPiso(){
 const t=PI_.tir,v=PI_.vig;const sumT=t.reduce((s,x)=>s+x.L,0),sumV=v.reduce((s,x)=>s+x.L,0);
 const ais=(PI_.areaOct-sumT*0.05)*0.10;
 $('#tPisoEst').innerHTML=`<thead><tr><th>Pieza</th><th class="n">Cant.</th><th class="n">Metros</th></tr></thead><tbody>
 <tr><td>Pilares Ø 15 (≈ 1 m enterrado + 0,6 libre)</td><td class="n">${PI_.pil.length}</td><td class="n">${f2(PI_.pil.length*1.6,1)}</td></tr>
 <tr><td>Vigas maestras 7,5 × 15: al centro, por los vértices (±${f2(PI_.sv,3)}) y a ±${f2(2*PI_.sv,3)}</td><td class="n">${v.length}</td><td class="n">${f2(sumV,2)}</td></tr>
 <tr><td colspan="3" style="font-size:14px;color:var(--mut)">Vigas: ${v.map(x=>f2(x.L,2)).join(' · ')} m. Pilares cada ${f2(PI_.sv,3)} sobre cada viga, entrados: ninguno en el perímetro. Cada viga vuela ${[...new Set(v.map(x=>f2(x.vuelo,2)))].join(' / ')} más allá de su último pilar y ese vuelo recibe los paneles del muro. Tirantes: luz máxima ${f2(PI_.sv,2)} entre vigas y vuelo de ${f2(PI_.vuelo,2)} más allá de las vigas extremas, para recibir los muros paralelos a ellas.</td></tr>
 <tr><td>Tirantes 5 × 15 (largos abajo)</td><td class="n">${t.length}</td><td class="n">${f2(sumT,2)}</td></tr>
 <tr><td>Borde perimetral 5 × 15, 8 piezas a 22,5° por punta</td><td class="n">8</td><td class="n">${f2(8*G.s,2)}</td></tr>
 <tr><td>Chapones por capa (empaque de la lista)</td><td class="n">${PI_.placas.length}</td><td class="n">${f2(PI_.areaOct,1)} m²</td></tr>
 <tr><td>Aislante 10 cm</td><td class="n">—</td><td class="n">${f2(ais,2)} m³</td></tr>
 <tr><td colspan="3" style="font-size:14px;color:var(--mut)">Tirantes: ${t.map(x=>f2(x.L,2)+(x.bis?'*':'')).join(' · ')} m. * punta a 45° donde llega a un lado diagonal.</td></tr></tbody>`;
 let h=`<thead><tr><th>Pieza</th><th class="n">Ancho × alto</th><th>Corte</th><th>Sale de la placa</th></tr></thead><tbody>`;
 const dondeEsta={};PI_.placas.forEach((pl,i)=>pl.sh.forEach(sh=>sh.pz.forEach(id=>dondeEsta[id]=i+1)));
 for(const p of PI_.pz)h+=`<tr><td><b>${p.id}</b></td><td class="n">${f2(p.bw,3)} × ${f2(p.bh,3)}</td><td>${p.entera?'entera':(p.bis?'recto + bisel 45°':'recto')}</td><td>n.º ${dondeEsta[p.id]}</td></tr>`;
 h+=`<tr class="tot"><td>${PI_.pz.length} piezas</td><td class="n">${PI_.placas.length} placas</td><td colspan="2">por capa · ${PI_.placas.length*2} para las dos capas</td></tr></tbody>`;
 $('#tChap').innerHTML=h;
}

/* ---------- madera ---------- */
let SEC={};try{SEC=JSON.parse(localStorage.getItem('yo-sec')||'{}')}catch(e){}
function filasMadera(){
 const L=G.perchas.reduce((s,p)=>s+p.L,0);
 const domoL=D.lista.reduce((s,x)=>s+x.l*x.cant,0);
 const t=PI_.tir.reduce((s,x)=>s+x.L,0),v=PI_.vig.reduce((s,x)=>s+x.L,0);
 const rows=[
  ['perchas','Perchas (todas)',P.N,L/P.N,5,16],
  ['cruces','Palos de las cruces (horizontal + vertical)',1,16*(P.hL+P.iL+0.65)+8*(P.hV+P.iV+0.24),4,2],
  ['bastidores','Módulos de pared: tablas de 3,30 (ver el módulo)',MO_.nTablas,P.tabla,7.2,5.2],
  ['toono','Aro del toono: madera colada en capas cruzadas de 4 cm, sección de arriba y de abajo, Ø exterior 1,96 m medido (ancho y alto a confirmar)',2,2*Math.PI*(0.98-0.075),15,8],
  ['trabas','Trabas del toono: dos por percha, a los costados, con la punta a ±60° (medidas de la foto)',2*P.N,0.28,5,2.5],
  ['domo','Varillas del cuarto de domo',1,domoL,4,4],
  ['pilares','Pilares del piso (rollizo ≈ 15 × 15)',PI_.pil.length,1.6,15,15],
  ['vigas','Vigas maestras del piso',1,v,7.5,15],
  ['tirantes','Tirantes + borde del piso',1,t+8*G.s,5,15],
 ];
 return rows.map(([k,n,q,l,b,h])=>{const s=SEC[k]||{};return {k,n,q,l,b:s.b??b,h:s.h??h,area:k==='tablas'}});
}
function volTotal(){return filasMadera().reduce((s,r)=>s+r.q*r.l*r.b*r.h/1e4,0)}
function tablaMadera(){
 const rows=filasMadera();const m3=parseFloat($('#pM3').value)||0,pie=parseFloat($('#pPie').value)||0,mon=$('#pMon').value;
 const precio=v=>m3?v*m3:(pie?v*423.776*pie:0);
 let tot=0,tp=0;
 let h=`<thead><tr><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo</th><th class="n">Sección cm</th><th class="n">m³</th><th class="n">Pies</th><th class="n">${esc(mon)}</th></tr></thead><tbody>`;
 for(const r of rows){const vol=r.q*r.l*r.b*r.h/1e4;tot+=vol;tp+=precio(vol);
  h+=`<tr><td>${esc(r.n)}</td><td class="n">${r.q}</td><td class="n">${r.area?f2(r.l,1)+' m²':fm(r.l)}</td><td class="n">${r.area?'esp. <input data-k="'+r.k+'" data-d="h" value="'+r.h+'" inputmode="decimal">':'<input data-k="'+r.k+'" data-d="b" value="'+r.b+'" inputmode="decimal"> × <input data-k="'+r.k+'" data-d="h" value="'+r.h+'" inputmode="decimal">'}</td><td class="n">${f2(vol,3)}</td><td class="n">${f2(vol*423.776,0)}</td><td class="n">${precio(vol)?f2(precio(vol),0):'—'}</td></tr>`}
 h+=`<tr class="tot"><td>Total</td><td></td><td></td><td></td><td class="n">${f2(tot,2)}</td><td class="n">${f2(tot*423.776,0)}</td><td class="n">${tp?esc(mon)+' '+f2(tp,0):'—'}</td></tr></tbody>`;
 $('#tMadera').innerHTML=h;
 const pn=G.perchas,n=pn.length,tn=Math.tan(G.th),p3=(r,ang)=>{const x=r*Math.cos(ang),y=r*Math.sin(ang);return [x,y,G.dz(x,y)]},dd=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]);
 const panos={};let areaT=0;
 for(let k=0;k<n;k++){const p1=pn[k],p2=pn[(k+1)%n];const i1=p3(P.r0,p1.ang),i2=p3(P.r0,p2.ang),e1=p3(p1.rw,p1.ang),e2=p3(p2.rw,p2.ang);
  const mi=i1.map((v,j)=>(v+i2[j])/2),me=e1.map((v,j)=>(v+e2[j])/2);const ar=(dd(i1,i2)+dd(e1,e2))/2*dd(mi,me);areaT+=ar;
  const key=(p1.vert||p2.vert)?'A':'B';panos[key]=panos[key]||{cant:0,adentro:dd(i1,i2),afuera:dd(e1,e2),largo:dd(mi,me)};panos[key].cant++}
 const rc=(G.tipos[0].rc+G.tipos[1].rc)/2;
 const panoTxt=Object.entries(panos).map(([k,p])=>`${p.cant} paños ${k==='A'?'vértice–lado':'lado–lado'}: ${fm(p.adentro)} en el toono, ${fm(p.afuera)} en el muro, ${fm(p.largo)} de largo`).join('; ');
 $('#tOtros').innerHTML=`<thead><tr><th>Material</th><th class="n">Cant.</th><th>Detalle</th></tr></thead><tbody>
 <tr><td>Compensado de pared</td><td class="n">24 placas</td><td>cara de adentro: 1,007 × 2,294 sacadas de placas de 1,20 × 2,40; tres por lado. El mismo compensado sigue arriba de la pared hasta los paños del techo. Afuera, PET y lona (ver el cerramiento)</td></tr>
 <tr><td>Puertas</td><td class="n">2</td><td>enfrentadas, en el chapón del medio de su lado: ${fm(VENT[1].w)} × ${fm(P.ant+P.vh)}, hasta el piso</td></tr>
 <tr><td>Ventanas</td><td class="n">10</td><td>una a cada lado de cada puerta (4) y los tres chapones de los dos lados a 90° (6), del ancho del vano entre montantes (${VENT.map(v=>fm(v.w)).join(', ')}); alto ${fm(VHV())}, del antepecho hasta el travesaño de arriba (sin dintel propio), antepecho ${fm(P.ant)}, sin travesaño. Los otros 12 chapones van plenos</td></tr>
 <tr><td>Chapones del techo, 5 mm</td><td class="n">${Math.ceil(areaT*1.3/2.977)} placas</td><td>Encima de las perchas, del toono hasta donde los corta el plano del muro (afuera del muro no van): ${f2(areaT,1)} m². ${panoTxt}. Cada paño sale en dos piezas; +30 % de recorte</td></tr>
 <tr><td>Aislación del techo</td><td class="n">${f2(areaT*1.1,0)} m²</td><td>sobre los chapones, con un 10 % de solape</td></tr><tr><td>Tyvek</td><td class="n">${f2(areaT*1.1+CE_.tyvBaja,0)} m²</td><td>sigue a los chapones, sella la aislación y baja ${fm(CE_.bajaT)} sobre el muro, encima de la tela del muro</td></tr>
 <tr><td>Cinta del borde</td><td class="n">${f2(2*2*Math.PI*rc,1)} m</td><td>dos vueltas de listón de eucalipto de 40 × 10 (1 cm de espesor), curvadas, en las puntas de los palos horizontales a ${fm(rc)} del centro: marcan el límite de tensión de la lona, que pasa por fuera abrazándolas y entra por debajo con su banda de cierre</td></tr>
 
 <tr><td>Chapones del piso</td><td class="n">${PI_.placas.length*2} placas</td><td>${PI_.placas.length} por capa, ver el plano de cortes</td></tr></tbody>`;
}
$('#tMadera').addEventListener('change',e=>{const i=e.target;if(!i.dataset.k)return;const v=parseFloat(String(i.value).replace(',','.'));if(!(v>0))return;SEC[i.dataset.k]={...(SEC[i.dataset.k]||{}),[i.dataset.d]:v};try{localStorage.setItem('yo-sec',JSON.stringify(SEC))}catch(e){};tablaMadera();cifras()});
for(const id of['pM3','pPie','pMon']){try{const v=localStorage.getItem('yo-'+id);if(v)$('#'+id).value=v}catch(e){}
 $('#'+id).addEventListener('input',()=>{try{localStorage.setItem('yo-'+id,$('#'+id).value)}catch(e){};tablaMadera()})}


/* ---------- puerta económica (octogono-4, 14-dic-2026: «puertas plenas hechas a partir de chapones que abran hacia afuera… sin que golpee al abrir hacia afuera con el desborde del alero en su altura mínima, revisando el barrido de la puerta en el ancho») ---------- */
function puertaEco(){
 const g=G,yC=g.Ht+g.dzC,lado=g.tipos.find(t=>!t.vert),palo=yC-lado.vAbajo,banda=yC-0.06,holg=0.03,sol=0.04,bajo=0.03;
 const w=VENT[1].w,hMax=Math.min(palo,banda)-holg,hoja={w:w+2*sol,h:hMax+bajo},vano={w,h:hMax-sol};
 const aO=g.a+0.005,dCinta=(g.tipos[0].rc+g.tipos[1].rc)/2-aO;
 return {yC,palo,banda,holg,sol,bajo,w,hMax,hoja,vano,dCinta,hSinPalo:banda-holg,tela:(hoja.w+0.10)*(hoja.h+0.10),placa:hoja.w<=1.22&&hoja.h<=2.44};
}
function tablaPuertaEco(){
 const E=puertaEco();
 $('#cifPuertaEco').innerHTML=[[fm(E.hMax),'alto máximo de la hoja sobre el piso'],[fm(E.hoja.w)+' × '+fm(E.hoja.h),'hoja de chapón (cada una)'],[fm(E.vano.w)+' × '+fm(E.vano.h),'vano libre'],[f2(E.tela,2)+' m²','tela por hoja, con el doblez']].map(([b,s2])=>`<div class="cifra"><b>${b}</b><span>${s2}</span></div>`).join('');
 $('#tPuertaEco').innerHTML=`<thead><tr><th>Para las 2 puertas</th><th class="n">Cant.</th><th>Detalle</th></tr></thead><tbody>
 <tr><td>Chapón de 18 mm</td><td class="n">2 placas</td><td>una hoja de ${fm(E.hoja.w)} × ${fm(E.hoja.h)} por placa de 1,22 × 2,44${E.placa?'':' (no entra: hay que empalmar)'}</td></tr>
 <tr><td>Tela de la lona del techo</td><td class="n">${f2(2*E.tela,2)} m²</td><td>la cara de afuera y 5 cm doblados en cada canto, por hoja</td></tr>
 <tr><td>Bisagras de exterior</td><td class="n">6</td><td>tres por hoja, del lado de la jamba</td></tr>
 <tr><td>Cerradura simple con pestillo (o pasador)</td><td class="n">2</td><td>una por hoja</td></tr>
 <tr><td>Dintel de la puerta</td><td class="n">2</td><td>baja a ${fm(E.vano.h)} (en vez de ${fm(HP())}): la hoja lo solapa ${fm(E.sol)}</td></tr></tbody>`;
 $('#txPuertaEco').innerHTML=`La hoja va de ${fm(E.bajo)} por debajo del piso (tapa el canto) a ${fm(E.hMax)} y solapa ${fm(E.sol)} cada jamba. Arriba, al abrir, lo más bajo que tiene es el <b>palo vertical de la cruz</b> de las perchas del lado: baja hasta ${fm(E.palo)} del piso y está justo sobre las dos jambas, ${fm(P.dp)} afuera del muro (la hoja pasa por debajo, con ${fm(E.holg)} de juego). En el ancho, la hoja abierta llega a ${fm(E.hoja.w)} del muro y pasa más allá de la cinta (a ${fm(E.dCinta)} del muro en el medio del lado): ahí lo más bajo es la banda de cierre de la lona, a ${fm(E.banda)}, que la hoja no toca. <b>Si se acortan los palos verticales de esas dos cruces</b>, la puerta puede subir hasta ${fm(E.hSinPalo)}.`;
}

/* ---------- 3D ---------- */
let tres=null;
function iniciar3D(){
 if(!window.THREE){$('#estado').textContent='No se pudo cargar three.js: el resto de la hoja funciona igual.';return}
 const box=$('#fig3d');const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(2,devicePixelRatio));box.prepend(ren.domElement);
 const esc3=new THREE.Scene();const cam=new THREE.PerspectiveCamera(50,1,0.05,200);
 const ctl=THREE.OrbitControls?new THREE.OrbitControls(cam,ren.domElement):null;if(ctl){ctl.enableDamping=true}
 esc3.add(new THREE.HemisphereLight(0xfff4e6,0x6b5a48,0.85));const sol=new THREE.DirectionalLight(0xffffff,0.7);sol.position.set(8,14,6);esc3.add(sol);
 const luzT=new THREE.PointLight(0xfff2dd,0.75,8);esc3.add(luzT);
 const grupo=new THREE.Group();esc3.add(grupo);
 const tex=(fn,w=512,h=512)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const tCielo=tex((x,w,h)=>{const tonos=['#b2582f','#c46b3f','#a34e2b','#cf7a4b','#b9633a','#9c4a29'];const n=8;for(let i=0;i<n;i++){x.fillStyle=tonos[Math.floor(rnd()*tonos.length)];x.fillRect(i*w/n,0,w/n,h);x.globalAlpha=.18;for(let j=0;j<14;j++){x.fillStyle=rnd()>.5?'#ffd9b0':'#5a2410';x.fillRect(i*w/n+rnd()*w/n,0,1+rnd()*2,h)}x.globalAlpha=1;x.fillStyle='#4a200e';x.fillRect(i*w/n,0,1.5,h)}});
 const tComp=tex((x,w,h)=>{x.fillStyle='#d99a62';x.fillRect(0,0,w,h);for(let j=0;j<220;j++){x.globalAlpha=.25;x.strokeStyle=rnd()>.5?'#b8723f':'#f0c08a';x.lineWidth=1+rnd()*3;x.beginPath();const y=rnd()*h;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rnd()*30-15,w*.6,y+rnd()*30-15,w,y+rnd()*20-10);x.stroke()}x.globalAlpha=.55;for(let j=0;j<10;j++){x.fillStyle='#8a4a22';x.beginPath();x.ellipse(rnd()*w,rnd()*h,3+rnd()*5,2+rnd()*3,0,0,7);x.fill()}x.globalAlpha=1;x.fillStyle='#7a5a3a';x.fillRect(0,0,3,h)});
 const tPiso=tex((x,w,h)=>{x.fillStyle='#c4965f';x.fillRect(0,0,w,h);for(let j=0;j<300;j++){x.globalAlpha=.15;x.fillStyle=rnd()>.5?'#a8804c':'#f2d4a2';x.fillRect(rnd()*w,rnd()*h,20+rnd()*60,1+rnd()*2)}x.globalAlpha=.5;x.strokeStyle='#6a4a2a';x.strokeRect(0,0,w,h)});
 const mOsb=new THREE.MeshLambertMaterial({color:0xd8c08e}),mMad=new THREE.MeshLambertMaterial({color:0xd9b07a}),mOsc=new THREE.MeshLambertMaterial({color:0x8a5a34}),mPil=new THREE.MeshLambertMaterial({color:0x2a2420});
 const mLona=new THREE.MeshLambertMaterial({color:0x6c7178,side:THREE.DoubleSide,transparent:true,opacity:1});const mLonaMuro=new THREE.MeshLambertMaterial({color:0xcfc6b2,side:THREE.DoubleSide});
 const mCielo=new THREE.MeshLambertMaterial({map:tCielo,side:THREE.DoubleSide});
 const tChap=base=>tex((x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let j=0;j<160;j++){x.globalAlpha=.18;x.strokeStyle=rnd()>.5?'#5a2410':'#f0c49a';x.lineWidth=1+rnd()*3;x.beginPath();const xx=rnd()*w;x.moveTo(xx,0);x.bezierCurveTo(xx+rnd()*30-15,h*.3,xx+rnd()*30-15,h*.6,xx+rnd()*20-10,h);x.stroke()}x.globalAlpha=.4;for(let j=0;j<6;j++){x.fillStyle='#4a1a08';x.beginPath();x.ellipse(rnd()*w,rnd()*h,3+rnd()*4,2+rnd()*3,0,0,7);x.fill()}x.globalAlpha=1});
 const mChap=['#b65a35','#a34a2c','#c47048'].map(c=>new THREE.MeshLambertMaterial({map:tChap(c),side:THREE.DoubleSide}));
 const mChapE=new THREE.MeshLambertMaterial({map:tChap('#a87446'),side:THREE.DoubleSide});
 const mComp=new THREE.MeshLambertMaterial({map:tComp,side:THREE.DoubleSide});
 const mPiso=new THREE.MeshLambertMaterial({map:tPiso});
 const mDomo=new THREE.MeshLambertMaterial({color:0xe2c08e}),mMarco=new THREE.MeshLambertMaterial({color:0x8a3a1c}),mPuerta=new THREE.MeshLambertMaterial({color:0xa0522d,side:THREE.DoubleSide});const mVid=new THREE.MeshLambertMaterial({color:0xdfeef5,transparent:true,opacity:.35,side:THREE.DoubleSide});
 const viga=(A,B,b,h,m)=>{const a=new THREE.Vector3(...A),c=new THREE.Vector3(...B);const L=a.distanceTo(c);const g=new THREE.BoxGeometry(b,h,L);const me=new THREE.Mesh(g,m);me.position.copy(a.clone().add(c).multiplyScalar(.5));me.lookAt(c);return me};
 const mPet=new THREE.MeshLambertMaterial({color:0xefe2a2,side:THREE.DoubleSide}),mTyv=new THREE.MeshLambertMaterial({color:0xf3f3f0,side:THREE.DoubleSide}),mPoli=new THREE.MeshLambertMaterial({color:0xd4ecf6,transparent:true,opacity:.38,side:THREE.DoubleSide});
 // octogono-4 (14-dic: «la posibilidad de destildar cada uno de los componentes para elegir qué visualizar», como en Cálculos)
 const CAPAS=[['piso','Piso: dos capas de chapón'],['estrPiso','Vigas, tirantes y pilares'],['bastidor','Bastidores del muro'],['anillo','Anillo de eucalipto'],['paneles','Compensado de adentro'],['pet','Aislante de PET'],['tela','Tela del muro'],['aberturas','Puertas y ventanas'],['perchas','Perchas y cruces'],['cinta','Cinta del borde'],['toono','Toono'],['chapones','Chapones del techo'],['tyvek','Tyvek del techo'],['lona','Lona del techo'],['domo','Cuarto de domo y su aro'],['poli','Policarbonato del domo']];
 const VIS={};CAPAS.forEach(([k])=>VIS[k]=true);
 {const caja=$('#capas3d');if(caja){caja.innerHTML=CAPAS.map(([k,t])=>`<label class="chk"><input type="checkbox" data-capa="${k}" checked> ${t}</label>`).join('');
  caja.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.capa;if(k){VIS[k]=e.target.checked;armar()}})}}
 const pon=(k,m)=>{if(VIS[k])grupo.add(m);return m};
  const ARO={ri:0.846,re:0.977};let gDomo=null,abre=0;
  {const c=$('#capas3d');if(c){const l=document.createElement('label');l.className='chk';l.innerHTML='Abrir el cuarto de domo <input type="range" min="0" max="0.6" step="0.01" value="0">';
   l.querySelector('input').oninput=e=>{abre=+e.target.value;if(gDomo)gDomo.position.y=abre};c.after(l)}}
 let modo='afuera',corte=false;
 function armar(){
  while(grupo.children.length){const c=grupo.children.pop();c.geometry&&c.geometry.dispose()}
  const g=G,a=g.a,R=g.R,th=g.th,yP=0.7;// piso a 0,7 m del suelo
  const yA=yP+P.hw, yT=yP+g.Ht, clipX=corte?0:null;
  const visible=(x)=>clipX===null||x<=clipX+0.01;
  // suelo
  const suelo=new THREE.Mesh(new THREE.CircleGeometry(14,48),new THREE.MeshLambertMaterial({color:0x6f7f55}));suelo.rotation.x=-Math.PI/2;grupo.add(suelo);
  // piso: dos capas de chapón con el PET entre los tirantes, sobre las vigas maestras y los pilares
  const losa=(y0,e,m,k)=>{const sh=new THREE.Shape();PI_.oct.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));const gg=new THREE.ExtrudeGeometry(sh,{depth:e,bevelEnabled:false});gg.rotateX(-Math.PI/2);gg.translate(0,y0,0);
   const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.44,uv.getY(i)/1.22);return pon(k,new THREE.Mesh(gg,m))};
  losa(yP-0.018,0.018,mPiso,'piso');losa(yP-0.186,0.018,mOsb,'piso');losa(yP-0.166,0.146,mPet,'pet');
  for(const t of PI_.tir){if(!visible(t.x))continue;pon('estrPiso',viga([t.x,yP-0.093,t.L/2],[t.x,yP-0.093,-t.L/2],.05,.15,mMad))}
  for(const v of PI_.vig){pon('estrPiso',viga([-v.L/2,yP-0.261,-v.y],[corte?0:v.L/2,yP-0.261,-v.y],.075,.15,mMad))}
  const yPil=yP-0.336;for(const p of PI_.pil){if(!visible(p[0]))continue;const m=new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,yPil+0.1,10),mPil);m.position.set(p[0],(yPil-0.1)/2,-p[1]);pon('estrPiso',m)}
  // paredes: 8 lados de compensado
  for(let i=0;i<8;i++){const t1=(22.5+45*i)*RAD,t2=(67.5+45*i)*RAD;const A=[R*Math.cos(t1),R*Math.sin(t1)],B=[R*Math.cos(t2),R*Math.sin(t2)];const cxw=(A[0]+B[0])/2;if(corte&&cxw>0.2)continue;
   const L=Math.hypot(B[0]-A[0],B[1]-A[1]),rot=Math.atan2(B[1]-A[1],B[0]-A[0]),ux=(B[0]-A[0])/L,uy=(B[1]-A[1])/L;
   const sh=new THREE.Shape();const yb_=-P.hw/2-0.10;sh.moveTo(-L/2,yb_);sh.lineTo(L/2,yb_);sh.lineTo(L/2,P.hw/2);sh.lineTo(-L/2,P.hw/2);sh.lineTo(-L/2,yb_);
   const tl=LADOS(i);VENT.forEach((v,jv)=>{if(!tl[jv])return;const pu=tl[jv]==='p',hh=pu?HP():VHV();const x0=-L/2+v.c*L/2.916-v.w/2,y0=-P.hw/2+(pu?0.001:P.ant),hole=new THREE.Path();hole.moveTo(x0,y0);hole.lineTo(x0,y0+hh);hole.lineTo(x0+v.w,y0+hh);hole.lineTo(x0+v.w,y0);hole.lineTo(x0,y0);sh.holes.push(hole)})
   const pg=new THREE.ShapeGeometry(sh);const uvp=pg.attributes.uv,pp_=pg.attributes.position;for(let j=0;j<uvp.count;j++)uvp.setXY(j,pp_.getX(j)/1.007,pp_.getY(j)/2.44);
   const nx=Math.cos((45+45*i)*RAD),ny=Math.sin((45+45*i)*RAD);
   const w=new THREE.Mesh(pg,mComp);w.position.set(cxw-nx*0.09,yP+P.hw/2,-(A[1]+B[1])/2+ny*0.09);w.rotation.y=rot;pon('paneles',w);
   const pe=new THREE.Mesh(new THREE.ShapeGeometry(sh),mPet);pe.position.set(cxw-nx*0.054,yP+P.hw/2,-(A[1]+B[1])/2+ny*0.054);pe.rotation.y=rot;pon('pet',pe);
   // tela del muro por fuera: de 0,20 bajo el piso hasta arriba del muro (encima la tapa el Tyvek del techo)
   {const ybL=-P.hw/2-0.20;const sl=new THREE.Shape();sl.moveTo(-L/2,ybL);sl.lineTo(L/2,ybL);for(let j=16;j>=0;j--){const u=j/16,x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u;sl.lineTo(-L/2+L*u,(yT+g.dz(x,y)+P.pc-yP)-P.hw/2-0.01)}sl.lineTo(-L/2,ybL);sl.holes=sh.holes;
    const wl=new THREE.Mesh(new THREE.ShapeGeometry(sl),mLonaMuro);wl.position.set(cxw+nx*0.01,yP+P.hw/2,-(A[1]+B[1])/2-ny*0.01);wl.rotation.y=rot;pon('tela',wl)}
   VENT.forEach((v,jv)=>{if(!tl[jv])return;const pu=tl[jv]==='p',hh=pu?HP():VHV();const xc=-L/2+v.c*L/2.916,px=cxw+ux*xc,py=(A[1]+B[1])/2+uy*xc,yc=yP+(pu?0:P.ant)+hh/2;
    const vid=new THREE.Mesh(new THREE.PlaneGeometry(v.w,hh),pu?mPuerta:mVid);vid.position.set(px,yc,-py);vid.rotation.y=rot;pon('aberturas',vid);
    const mar=(dx,dy,ww,hh)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(ww,hh,0.06),mMarco);m.position.set(px+ux*dx,yc+dy,-(py+uy*dx));m.rotation.y=rot;pon('aberturas',m)};
    mar(0,hh/2,v.w,0.04);if(!pu)mar(0,-hh/2,v.w,0.04);mar(-v.w/2,0,0.04,hh);mar(v.w/2,0,0.04,hh)})
   // bastidor del lado (el mismo módulo de la tabla, girado): solera, montantes, travesaños, cierres, antepechos y el dintel de la puerta
   {const M=MO_,c45=Math.cos(45*i*RAD),s45=Math.sin(45*i*RAD),nn=[Math.cos(45*RAD),Math.sin(45*RAD)];
    const W=(x,z)=>{const q=[M.Ao[0]+M.u[0]*x-nn[0]*0.036,M.Ao[1]+M.u[1]*x-nn[1]*0.036];return [q[0]*c45-q[1]*s45,yP+z,-(q[0]*s45+q[1]*c45)]};
    const pz=(x1,z1,x2,z2)=>pon('bastidor',viga(W(x1,z1),W(x2,z2),.072,P.sol,mMad));
    pz(0,P.sol/2,M.Ls,P.sol/2);
    for(const m of M.mont){const x=m.x+P.sol/2;pon('bastidor',viga(W(x,P.sol),W(x,M.Z(x,false)),.052,.072,mMad))}
    for(const t of M.trav)pz(t.x1,P.hw-P.sol/2,t.x2,P.hw-P.sol/2);
    for(const c of M.cier)pz(c.x1,c.z1-P.sol/2,c.x2,c.z2-P.sol/2);
    tl.forEach((t,j)=>{if(!t)return;const tr=M.trav[j];if(t==='v')pz(tr.x1,P.ant-P.sol/2,tr.x2,P.ant-P.sol/2);else pz(tr.x1,HP()+P.sol/2,tr.x2,HP()+P.sol/2)})}
  }
  // anillo de eucalipto: a ras del montante de esquina, del lado de adentro (octogono-5)
  if(VIS.anillo){const AG=anilloGeo();for(const p of AG.piezas){const cx=p.n[0]*AG.ai;if(corte&&cx>0.2)continue;for(const m of anPiezas(AG,yP,p))grupo.add(m)}}
  // cierre del muro: el mismo compensado sigue de la pared hasta los paños, sin cambio de color
  for(let i=0;i<8;i++){const t1=(22.5+45*i)*RAD,t2=(67.5+45*i)*RAD;const A=[R*Math.cos(t1),R*Math.sin(t1)],B=[R*Math.cos(t2),R*Math.sin(t2)];if(corte&&(A[0]+B[0])/2>0.2)continue;
   const pp=[],ii=[],uu=[],n=16,L_=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=Math.cos((45+45*i)*RAD)*0.09,ny=Math.sin((45+45*i)*RAD)*0.09;for(let j=0;j<=n;j++){const u=j/n,x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u;pp.push(x-nx,yA-0.01,-(y-ny),x-nx,yT+g.dz(x,y)+P.pc,-(y-ny));uu.push(u*L_/1.007,0,u*L_/1.007,(yT+g.dz(x,y)+P.pc-yA)/2.44)}
   for(let j=0;j<n;j++){const k=j*2;ii.push(k,k+1,k+2,k+1,k+3,k+2)}const cg=new THREE.BufferGeometry();cg.setIndex(ii);cg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));cg.computeVertexNormals();cg.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));pon('paneles',new THREE.Mesh(cg,mComp))}
  // anillo de apoyo y toono
  const ring=(r,y,tb,m)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,tb,8,64,corte?Math.PI:Math.PI*2),m);t.rotation.x=Math.PI/2;if(corte)t.rotation.z=Math.PI/2;t.position.y=y;return t};
  pon('toono',ring(P.r0,yT+0.08,0.08,mOsc));
  // perchas de 5 × 16 con su cruz
  const tn=Math.tan(th),yC=yT+g.dzC;
  for(const p of g.perchas){const c=Math.cos(p.ang),s=Math.sin(p.ang);if(corte&&c>0.05)continue;
   const A=[P.r0*c,yT+P.pc/2,-P.r0*s],B=[p.rEnd*c,yT-(p.rEnd-P.r0)*tn+P.pc/2,-p.rEnd*s];pon('perchas',viga(A,B,.05,P.pc,mMad));
   const rv=p.rv;pon('perchas',viga([p.rw*c,yC,-p.rw*s],[(p.rw+p.hOut)*c,yC,-(p.rw+p.hOut)*s],.04,.02,mOsc));
   const yTop=yT-(p.rw-P.r0)*tn+P.pc;pon('perchas',viga([rv*c,yC-p.vAbajo,-rv*s],[rv*c,yTop,-rv*s],.04,.02,mOsc))}
  // la cinta: dos vueltas de listón de 40 × 10, en las puntas de los palos horizontales
  const rc=(g.tipos[0].rc+g.tipos[1].rc)/2;pon('cinta',ring(rc,yC,0.016,mOsc));
  // chapones encima de las perchas hasta el plano del muro; el Tyvek encima; la lona sigue hasta la cinta y la abraza por fuera
  const n=g.angs.length;
  const pano=(k,off,m,falda,clave)=>{const p1=g.perchas[k],p2=g.perchas[(k+1)%n];const f1=p1.ang;let df=p2.ang-f1;if(df<0)df+=2*Math.PI;
   const d1=[Math.cos(f1),Math.sin(f1)],d2=[Math.cos(p2.ang),Math.sin(p2.ang)];const r1=falda?p1.rEnd:p1.rw,r2=falda?p2.rEnd:p2.rw;const E1=[r1*d1[0],r1*d1[1]],E2=[r2*d2[0],r2*d2[1]];
   const alto=(x,y)=>yT+g.dz(x,y)+off;const fm_=f1+df/2,dm=[Math.cos(fm_),Math.sin(fm_)],pm=[-dm[1],dm[0]];
   const q=6,filas=[[],[]];
   for(let i=0;i<=q;i++){const u=i/q;const xi=P.r0*(d1[0]*(1-u)+d2[0]*u),yi=P.r0*(d1[1]*(1-u)+d2[1]*u),xo=E1[0]*(1-u)+E2[0]*u,yo=E1[1]*(1-u)+E2[1]*u;filas[0].push([xi,yi,alto(xi,yi)]);filas[1].push([xo,yo,alto(xo,yo)])}
   // la lona pasa por ARRIBA de la cinta, baja por FUERA y entra por debajo con su banda de cierre
   if(falda)for(const[dr,dy]of[[0,0.04],[0.032,0.012],[0.032,-0.05],[-0.07,-0.06]]){const f=[];for(let i=0;i<=q;i++){const fo=f1+df*i/q;f.push([(rc+dr)*Math.cos(fo),(rc+dr)*Math.sin(fo),yC+dy])}filas.push(f)}
   const pos=[],uvs=[],ind=[];for(const f of filas)for(const[x,y,z]of f){pos.push(x,z,-y);uvs.push((x*pm[0]+y*pm[1])/1.22+0.5,(x*dm[0]+y*dm[1])/2.44)}
   for(let r=0;r<filas.length-1;r++)for(let i=0;i<q;i++){const a0=r*(q+1)+i,b0=(r+1)*(q+1)+i;ind.push(a0,b0,a0+1,b0,b0+1,a0+1)}
   const geo=new THREE.BufferGeometry();geo.setIndex(ind);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();pon(clave,new THREE.Mesh(geo,m))};
  const lona=modo==='afuera'&&!corte;
  for(let k=0;k<n;k++){const p1=g.perchas[k],p2=g.perchas[(k+1)%n];let mid=p1.ang+((p2.ang-p1.ang+2*Math.PI)%(2*Math.PI))/2;if(corte&&Math.cos(mid)>-0.02)continue;
   pano(k,P.pc+0.005,mChap[k%3],false,'chapones');
   pano(k,P.pc+0.03,mTyv,false,'tyvek');
   if(lona)pano(k,P.pc+0.075,mLona,true,'lona');
  }
  // cuarto de domo: las varillas, el aro de la base (cierra contra el toono) y el policarbonato macizo, que baja hasta el aro
  {const n0=grupo.children.length;
   {const yb=yT+P.pc;
   if(VIS.domo){for(const x of D.lista)for(const[i,j]of x.ar){const A=D.P3[i],B=D.P3[j];if(corte&&(A[0]>0.02||B[0]>0.02))continue;grupo.add(viga([A[0],yb+A[2],-A[1]],[B[0],yb+B[2],-B[1]],.04,.04,mDomo))}
    // aro de la base: 2 capas de 2 cm, 12 tramos de 30° por capa, juntas giradas 15°
     for(let c=0;c<2;c++)for(let i=0;i<12;i++){const a0=(i+c/2)*Math.PI/6,a1=a0+Math.PI/6,sh=new THREE.Shape();
      sh.absarc(0,0,ARO.re,a0,a1,false);sh.absarc(0,0,ARO.ri,a1,a0,true);
      const g=new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);
      const m=new THREE.Mesh(g,mDomo);m.position.y=yb+c*.02;m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,20),new THREE.LineBasicMaterial({color:0x5a3a1c})));grupo.add(m)}}
   if(VIS.poli&&!corte){const pp=[];const P3=D.P3,cnt={};
    for(const t of D.sel){for(const i of t)pp.push(P3[i][0],yb+P3[i][2],-P3[i][1]);for(const[a,b]of[[t[0],t[1]],[t[1],t[2]],[t[2],t[0]]]){const k2=Math.min(a,b)+'-'+Math.max(a,b);cnt[k2]=(cnt[k2]||0)+1}}
    const baja=i=>{const p=P3[i],r=Math.hypot(p[0],p[1])||1;return [p[0]/r*P.r0,yb+0.05,-p[1]/r*P.r0]},arr=i=>[P3[i][0],yb+P3[i][2],-P3[i][1]];
    for(const[k2,c]of Object.entries(cnt)){if(c!==1)continue;const[a,b]=k2.split('-').map(Number);const A=arr(a),B=arr(b),A2=baja(a),B2=baja(b);pp.push(...A,...B,...B2,...A,...B2,...A2)}
    const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));tg.computeVertexNormals();grupo.add(new THREE.Mesh(tg,mPoli))}}
   gDomo=new THREE.Group();gDomo.add(...grupo.children.slice(n0));gDomo.position.y=abre;grupo.add(gDomo)}
  luzT.position.set(0,yT-0.3,0);
  return {yP,yT};
 }
 function encuadre(){const {yP,yT}=armar();
  if(modo==='adentro'){cam.fov=78;cam.position.set(0.01,yP+1.6,0.01);if(ctl){ctl.target.set(0,yP+2.2,-0.8);ctl.enablePan=false;ctl.enableZoom=false;ctl.rotateSpeed=-0.35;ctl.minPolarAngle=0.05;ctl.maxPolarAngle=Math.PI-0.3}
   cam.position.set(0,yP+1.6,0.2);if(ctl){ctl.target.set(0,yP+2.0,-1.2)}esc3.background=new THREE.Color(0xd9e6ee)}
  else{cam.fov=45;if(ctl){ctl.enablePan=true;ctl.enableZoom=true;ctl.rotateSpeed=1;ctl.minPolarAngle=0;ctl.maxPolarAngle=Math.PI/2-0.02;ctl.target.set(0,yP+1.7,0)}
   if(modo==='corte')cam.position.set(12,yP+3,0.5);else cam.position.set(11,7.5,11);esc3.background=new THREE.Color(0xcfdde6)}
  cam.updateProjectionMatrix();
  $('#estado').textContent=modo==='adentro'?'Adentro, a 1,60 m: arrastrá para mirar alrededor.':modo==='corte'?'Corte por el medio: pared, viga superior, perchas y toono.':'Afuera. Sacá la lona del techo para ver las perchas.';
 }
 const tam=()=>{const w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 new ResizeObserver(tam).observe(box);tam();
 let pedir=true;const loop=()=>{requestAnimationFrame(loop);if(ctl)ctl.update();ren.render(esc3,cam)};loop();
 document.querySelectorAll('.modos button').forEach(b=>b.addEventListener('click',()=>{modo=b.dataset.m;corte=modo==='corte';document.querySelectorAll('.modos button').forEach(x=>x.setAttribute('aria-pressed',x===b));encuadre()}));
 tres={rearmar:()=>armar(),encuadre};encuadre();
}

/* ---------- controles ---------- */
function todo(re3=true){calc();cifras();tablaPerchas();tablaDomo();tablasPiso();tablaModulo();tablaCerr();tablaPuertaEco();tablaMadera();cifras();if(window.__dibPiso)window.__dibPiso();if(window.__dibMod)window.__dibMod();if(window.__dibFij)window.__dibFij();if(window.__dibAgarre)window.__dibAgarre();cliente();if(tres&&re3)tres.rearmar();avisarAlto()}
const enl=(id,k)=>$(id).addEventListener('input',e=>{P[k]=parseFloat(e.target.value);if(k==='rise'){}todo()});
enl('#rTh','th');enl('#rAl','vL');enl('#rAlV','vV');enl('#rHw','hw');
$('#segPend').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P.th=+b.dataset.p;$('#rTh').value=P.th;$('#segPend').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));todo();dibPercha()});
// las casillas de cada componente las arma iniciar3D (#capas3d)

$('#segPiso').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;modoPiso=b.dataset.p;$('#segPiso').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));window.__dibPiso()});
$('#bReset').addEventListener('click',()=>{P={...P0};$('#rTh').value=P.th;$('#rAl').value=P.vL;$('#rAlV').value=P.vV;$('#rHw').value=P.hw;$('#segPend').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===String(P.th)));todo()});

$('#rTh').value=P.th;$('#rAl').value=P.vL;$('#rAlV').value=P.vV;$('#rHw').value=P.hw;$('#segPend').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===String(P.th)));
calc();todo(false);dibPercha();tablaDomo();dibPiso();dibModulo();dibFij();dibAgarre();
$('#segMod').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;modoMod=b.dataset.p;$('#segMod').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));tablaModulo();window.__dibMod();window.__dibFij()});
/* ---------- anillo de eucalipto (octogono-5, 14-dic-2026): amarra en altura el final de los ocho muros ----------
   Un palo por módulo, de plano, del lado de adentro, con el canto de arriba a ras del montante de esquina.
   Se numera desde adentro, mirando la puerta principal: ésa es el 1, a su derecha el 2, y así hasta el 8.
   Los impares (puertas y ventanas, los más pesados) se paran primero y su palo pone la mitad de abajo en cada cruce;
   los pares (plenos) llegan después, desde afuera y más altos, con la mitad de arriba por encima, y bajan hasta encastrar;
   un bulón vertical en cada cruce. */
function anilloGeo(){
 const g=G,M=MO_,w=0.072,h=P.sol,ai=g.a-0.099,top=M.mont[0].largo+P.sol;
 const nor=i=>{const a=(45+45*i)*RAD;return [Math.cos(a),Math.sin(a)]};
 const clip=(pol,n,c)=>{const o=[];for(let k=0;k<pol.length;k++){const p=pol[k],q=pol[(k+1)%pol.length],dp=n[0]*p[0]+n[1]*p[1]-c,dq=n[0]*q[0]+n[1]*q[1]-c;if(dp<=0)o.push(p);if(dp*dq<0){const t=dp/(dp-dq);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o};
 const caja=[[-20,-20],[20,-20],[20,20],[-20,20]];
 const franja=i=>{const n=nor(i);return clip(clip(caja,n,ai),[-n[0],-n[1]],-(ai-w))};
 const cuerpo=i=>{let p=franja(i);for(const j of[i-1,i+1])p=clip(p,nor(j),ai-w);return p};
 const rombo=i=>{const n=nor(i+1);return clip(clip(franja(i),n,ai),[-n[0],-n[1]],-(ai-w))};
 const centro=p=>p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);
 let d=0;for(let i=0;i<8;i++)if(LADOS(i).includes('p'))d=i; // la puerta principal: la que se ve de frente en «Afuera»
 const piezas=[];for(let i=0;i<8;i++){const k=((d-i)%8+8)%8+1,n=nor(i),t=[-n[1],n[0]],r0=rombo(i-1),r1=rombo(i);
  const xs=[...cuerpo(i),...r0,...r1].map(p=>p[0]*t[0]+p[1]*t[1]);piezas.push({i,k,impar:k%2===1,n,cuerpo:cuerpo(i),rombos:[r0,r1],largo:Math.max(...xs)-Math.min(...xs)})}
 const bulones=[...Array(8)].map((_,i)=>centro(rombo(i)));
 return {w,h,ai,top,piezas,bulones,largo:Math.max(...piezas.map(p=>p.largo)),nor,puerta:d};
}
// una pieza en planta, extruida en alto (planta: x, y → mundo: x, -z)
function anLosa(pol,y0,h,m){const s=new THREE.Shape(pol.map(p=>new THREE.Vector2(p[0],p[1])));const gg=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});gg.rotateX(-Math.PI/2);gg.translate(0,y0,0);return new THREE.Mesh(gg,m)}
const AN_MAT={};function anMat(k){if(!AN_MAT[k])AN_MAT[k]=new THREE.MeshLambertMaterial({color:{imp:0xc8662e,par:0x7a3a1b,pino:0xe0c690,bul:0x4a4a4a,comp:0xd9c8a6,puerta:0x8a4b2a,piso:0xcdb98f}[k],transparent:k==='comp',opacity:k==='comp'?0.35:1});return AN_MAT[k]}
function anPiezas(AG,y,quien){const out=[];for(const p of AG.piezas){if(quien&&quien!==p)continue;const m=anMat(p.impar?'imp':'par');out.push(anLosa(p.cuerpo,y+AG.top-AG.h,AG.h,m));for(const r of p.rombos)out.push(anLosa(r,y+AG.top-(p.impar?AG.h:AG.h/2),AG.h/2,m))}return out}
function anilloVisor(){
 const box=document.getElementById('figAnillo');if(!box||!window.THREE||box.dataset.listo)return;box.dataset.listo='1';
 const AG=anilloGeo(),g=G,M=MO_,ro=g.a-0.018;
 const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));box.prepend(ren.domElement);
 const esc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,0.05,100),ctl=new THREE.OrbitControls(cam,ren.domElement);
 esc.background=new THREE.Color(0xe9e1d3);esc.add(new THREE.HemisphereLight(0xffffff,0x8a7a66,0.75));const sl=new THREE.DirectionalLight(0xffffff,0.75);sl.position.set(6,10,8);esc.add(sl);
 {const pl=anLosa(PI_.oct,-0.04,0.04,anMat('piso'));esc.add(pl)}
 const B=(i,x,r,y0,w,d,h,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),n=AG.nor(i),t=[-n[1],n[0]];o.position.set(n[0]*r+t[0]*x,y0+h/2,-(n[1]*r+t[1]*x));o.rotation.y=Math.atan2(t[1],t[0]);return o};
 const mods=[],muros=[];
 for(const p of AG.piezas){const i=p.i,n=p.n,piv=new THREE.Group(),inn=new THREE.Group(),w=new THREE.Group();piv.position.set(n[0]*ro,0,-n[1]*ro);inn.position.set(-n[0]*ro,0,n[1]*ro);piv.add(inn);
  const rM=ro-0.036,x0=-M.Ls/2,pino=anMat('pino');
  w.add(B(i,0,rM,0,M.Ls,0.072,P.sol,pino));
  for(const m of M.mont)w.add(B(i,x0+m.x+P.sol/2,rM,P.sol,P.sol,0.072,(m.esquina?m.largo:Math.min(m.largo,AG.top+0.12-P.sol)),pino));
  for(const t of M.trav)w.add(B(i,x0+(t.x1+t.x2)/2,rM,P.hw-P.sol,t.x2-t.x1,0.072,P.sol,pino));
  w.add(B(i,0,g.a-0.094,P.sol,M.Ls-0.04,0.009,P.hw-P.sol,anMat('comp')));
  LADOS(i).forEach((t,j)=>{if(t==='p'){const v=VENT[j];w.add(B(i,x0+v.c,g.a-0.09,0,v.w,0.02,HP(),anMat('puerta')))}});
  inn.add(w);muros.push(w);for(const m of anPiezas(AG,0,p))inn.add(m);
  {const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=p.impar?'#c8662e':'#7a3a1b';x.beginPath();x.arc(64,64,58,0,7);x.fill();x.fillStyle='#fff';x.font='bold 72px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(p.k),64,68);
   const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));sp.scale.set(0.42,0.42,1);sp.position.set(n[0]*(g.a-0.5),AG.top+0.45,-n[1]*(g.a-0.5));sp.renderOrder=5;inn.add(sp)}
  esc.add(piv);
  const k=[-n[1],0,-n[0]];mods.push({p,piv,eje:new THREE.Vector3(k[0],0,k[2]).normalize(),sal:new THREE.Vector3(n[0],0,-n[1])})}
 const buls=AG.bulones.map(c=>{const b=new THREE.Group(),v=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,AG.h+0.06,12),anMat('bul'));v.position.set(c[0],AG.top-AG.h/2,-c[1]);b.add(v);for(const y of[AG.top+0.004,AG.top-AG.h-0.004]){const a=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.006,16),anMat('bul'));a.position.set(c[0],y,-c[1]);b.add(a)}esc.add(b);return b});
 const cl=x=>Math.max(0,Math.min(1,x));
 const PASOS=[[0.3,'1. Primero se paran los impares (1, 3, 5 y 7): los de las puertas y las ventanas, los más pesados por los vidrios y las aberturas.'],[0.55,'2. Los pares (2, 4, 6 y 8), plenos y más livianos, se levantan afuera, unos centímetros más altos.'],[0.85,'3. Cada par entra desde afuera, unos centímetros más alto: la mitad de arriba de su palo pasa por encima de las puntas de los impares.'],[0.97,'4. Baja y encastra: las dos mitades quedan una sobre la otra, con los agujeros alineados.'],[1.01,'5. Un bulón en cada cruce y un tornillo en ángulo en cada punta: el anillo se cierra y amarra los ocho muros.']];
 const paso=document.getElementById('anPaso'),mon=document.getElementById('anMon');
 const montar=t=>{for(const o of mods){let ang,des=0,sube=0;
   // primero los impares (puertas y ventanas, los más pesados); después los pares, plenos, que llegan desde afuera más altos y bajan
   if(o.p.impar)ang=(Math.PI/2)*(1-cl(t/0.3));
   else{ang=(Math.PI/2)*(1-cl((t-0.3)/0.25));des=1.2*(1-cl((t-0.55)/0.3));sube=0.08*(1-cl((t-0.85)/0.12))}
   o.piv.quaternion.setFromAxisAngle(o.eje,ang);const p0=new THREE.Vector3(o.p.n[0]*ro,0,-o.p.n[1]*ro);o.piv.position.copy(p0.addScaledVector(o.sal,des)).add(new THREE.Vector3(0,sube,0))}
  buls.forEach(b=>b.visible=t>=0.97);if(paso)paso.textContent=PASOS.find(x=>t<x[0])[1];sucio=true};
 let sucio=true,anim=null;ctl.addEventListener('change',()=>sucio=true);
 const vista=v=>{document.querySelectorAll('#anVista button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
  if(v==='todo'){cam.position.set(5.5,7.5,9.5);ctl.target.set(0,1.2,0)}else{const c=AG.bulones[AG.puerta];cam.position.set(c[0]*0.8,AG.top+0.45,-c[1]*0.8+0.15);ctl.target.set(c[0],AG.top-AG.h/2,-c[1])}ctl.update();sucio=true};
 const tam=()=>{const w=box.clientWidth,h=box.clientHeight;if(w<20||h<20)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();sucio=true};
 try{new ResizeObserver(tam).observe(box)}catch(e){}tam();
 if(mon)mon.addEventListener('input',()=>{anim=null;montar(+mon.value)});
 const bp=document.getElementById('anPlay');if(bp)bp.addEventListener('click',()=>{const t0=performance.now();anim=t=>{const k=Math.min(1,(t-t0)/9000);if(mon)mon.value=k;montar(k);if(k>=1)anim=null}});
 const bv=document.getElementById('anVista');if(bv)bv.addEventListener('click',e=>{const b=e.target.closest('button');if(b)vista(b.dataset.v)});
 const cm=document.getElementById('anMuros');if(cm)cm.addEventListener('change',()=>{muros.forEach(w=>w.visible=cm.checked);sucio=true});
 vista('todo');montar(1);
 const loop=t=>{if(anim)anim(t);if(sucio){ren.render(esc,cam);sucio=false}requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
function tablaAnillo(){
 const t=document.getElementById('tAnillo');if(!t)return;const AG=anilloGeo();
 t.innerHTML=`<thead><tr><th>Pieza</th><th class="n">Cant.</th><th>Detalle</th></tr></thead><tbody>
 <tr><td>Palo del anillo, eucalipto sin tratar, ${f2(AG.w*100,1)} × ${f2(AG.h*100,1)} de plano</td><td class="n">8</td><td>${fm(AG.largo)} de punta a punta, de una tabla de 3,30 (o 3,05); las dos puntas a 22,5°, a media madera de ${f2(AG.h*50,1)} cm: abajo en los 4 impares (se paran primero), arriba en los 4 pares</td></tr>
 <tr><td>Bulón Ø 12 con dos arandelas y tuerca</td><td class="n">8</td><td>vertical, en el centro de cada cruce; largo ≈ ${Math.ceil((AG.h+0.03)*100)} cm</td></tr>
 <tr><td>Tornillo 6 × 120, en ángulo</td><td class="n">16</td><td>uno en cada punta, contra el montante de esquina del módulo vecino</td></tr></tbody>`;
 const x=document.getElementById('txAnillo');if(x)x.innerHTML=`Canto de arriba a ${fm(AG.top)} del piso, a ras del montante de esquina: tapa la junta del travesaño (a ${fm(P.hw)}). La cara de afuera del palo va contra el compensado, a ${fm(AG.ai)} del centro. Es madera a la vista: sin CCA ni otro químico, cepillada y con la terminación que se elija.`;
}
/* ---------- galería rápida (octogono-9): tocar una imagen de Ogaraití la abre grande; flechas, teclado y deslizar ---------- */
function galeriaRapida(){
 const ims=[...document.querySelectorAll('#ogaraiti img')];if(!ims.length||document.getElementById('galRap'))return;
 const grande=s=>s.replace('/upload/w_900,','/upload/w_1800,');
 const o=document.createElement('div');o.id='galRap';o.setAttribute('role','dialog');o.setAttribute('aria-label','Galería de fotos');
 o.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(14,12,10,.94);color:#fff;flex-direction:column;align-items:center;justify-content:center;padding:12px;display:none;font:15px/1.4 "Nunito Sans",system-ui,sans-serif';
 const bt='background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:99px;min-width:48px;min-height:48px;font-size:22px;cursor:pointer';
 o.innerHTML=`<img alt="" style="max-width:100%;max-height:calc(100% - 96px);object-fit:contain;border-radius:6px;user-select:none">
  <div style="display:flex;gap:12px;align-items:center;justify-content:center;margin-top:10px;max-width:900px;width:100%">
   <button type="button" data-m="-1" aria-label="Anterior" style="${bt}">←</button>
   <p style="margin:0;flex:1;text-align:center"><span data-c></span> <span data-n style="opacity:.7"></span></p>
   <button type="button" data-m="1" aria-label="Siguiente" style="${bt}">→</button>
   <button type="button" data-x aria-label="Cerrar" style="${bt}">✕</button></div>`;
 document.body.append(o);
 const img=o.querySelector('img');let k=0,x0=null;
 // dentro del link (iframe alto como la página), la galería se pone donde está mirando la persona
 const ubicar=()=>{try{const fe=window.frameElement;if(fe&&parent!==window){const r=fe.getBoundingClientRect(),h=parent.innerHeight;o.style.position='absolute';o.style.top=Math.max(0,-r.top)+'px';o.style.height=h+'px';o.style.bottom='auto'}}catch(e){}};
 const ver=i=>{k=(i+ims.length)%ims.length;const s=ims[k];img.src=grande(s.currentSrc||s.src);img.alt=s.alt;const c=s.closest('figure')?.querySelector('figcaption');o.querySelector('[data-c]').textContent=c?c.textContent:s.alt;o.querySelector('[data-n]').textContent=`${k+1} / ${ims.length}`};
 const abrir=i=>{ubicar();ver(i);o.style.display='flex';o.querySelector('[data-x]').focus()};
 const cerrar=()=>{o.style.display='none';ims[k].focus?.()};
 ims.forEach((im,i)=>{im.style.cursor='zoom-in';im.tabIndex=0;im.addEventListener('click',()=>abrir(i));im.addEventListener('keydown',e=>{if(e.key==='Enter')abrir(i)})});
 o.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.m)ver(k+(+b.dataset.m));else if(b&&b.hasAttribute('data-x'))cerrar();else if(e.target===o)cerrar()});
 document.addEventListener('keydown',e=>{if(o.style.display==='none')return;if(e.key==='Escape')cerrar();if(e.key==='ArrowRight')ver(k+1);if(e.key==='ArrowLeft')ver(k-1)});
 o.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
 o.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)ver(k+(dx<0?1:-1))});
}
try{iniciar3D()}catch(e){$('#estado').textContent='El 3D no arrancó en este navegador: '+e.message}
try{document.querySelectorAll('#ogaraiti [data-g]').forEach(b=>b.addEventListener('click',()=>{const g=document.getElementById(b.dataset.g);if(g)g.scrollBy({left:(+b.dataset.d)*g.clientWidth*0.8,behavior:'smooth'})}))}catch(e){}
try{galeriaRapida()}catch(e){}
try{tablaAnillo();anilloVisor()}catch(e){const x=document.getElementById('anPaso');if(x)x.textContent='El montaje no arrancó en este navegador: '+e.message}
// redibujar la percha cuando cambian los datos
const _t=todo;window.__redib=()=>{dibPercha()};
document.querySelectorAll('#rTh,#rAl,#rAlV,#rHw').forEach(i=>i.addEventListener('input',()=>dibPercha()));
$('#bReset').addEventListener('click',()=>dibPercha());
/* ---------- lo que ve el cliente ---------- */
function cliente(){
 const g=G,M=MO_,C=CE_,Z=PI_;const m=x=>f2(x,2)+' m';
 $('#cifrasC').innerHTML=[[f2(Z.areaOct,1)+' m²','de piso'],[m(2*g.a),'entre caras del octógono'],[m(g.Ht),'de alto en el centro, sin el domo'],['2 + 10','puertas y ventanas']].map(([b,t])=>`<div class="cifra"><b>${b}</b><span>${t}</span></div>`).join('');
 const nOSB=2*Z.placas.length,nTech=Math.ceil(G.perchas.length/1);
 const partes=[
  ['Piso',[`${Z.pil.length} pilares de eucalipto tratado, metidos hacia adentro`,`5 vigas maestras y ${Z.tir.length} tirantes cada 60 cm`,`dos capas de placas OSB de 18 mm (${nOSB} placas; fenólico si no hay)`,`aislación de 15 cm entre las dos capas`]],
  ['Muros',[`8 módulos de ${m(M.Ls)} de largo y ${m(P.hw)} de alto, en madera tratada`,'placas de 9 mm por dentro (OSB o fenólico), que suben hasta el techo sin cortes',`aislación de 7 cm dentro del muro`,`lona impermeable por fuera (${f2(C.per,1)} m de perímetro)`]],
  ['Techo',[`${G.perchas.length} perchas de madera de 5 × 16, a 30° de pendiente (las de la yurta de Ogaraití)`,'cielo de placas de 5 mm (también de Ogaraití), aislación y membrana Tyvek',`lona tensada (la de Ogaraití), con alero hasta ${m(C.rc)} del centro que entra por debajo con su banda de cierre`,'cruces de madera que sostienen el borde del alero']],
  ['Centro',['aro central (toono) de Ø 2 m, de madera laminada en capas cruzadas','cada percha calza entre dos trabas del aro y lleva un tornillo de arriba','cuarto de domo geodésico que deja entrar la luz, con plástico nuevo o policarbonato']],
  ['Aberturas',[`2 puertas enfrentadas de ${m(VENT[1].w)} × ${m(P.ant+P.vh)}`,`10 ventanas de ${m(VHV())} de alto, a ${m(P.ant)} del piso`,'4 al lado de las puertas y 6 en los dos lados de los costados']]];
 window.octogono={partes:partes.map(([t,l])=>({t,d:l.join('; ')+'.'})),area:Z.areaOct,entreCaras:2*g.a,alto:g.Ht};
 $('#partes').innerHTML=partes.map(([t,l])=>`<div><h3>${t}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');
 $('#pPiso').textContent=`pilares, vigas, tirantes, ${nOSB} placas y aislación (${f2(Z.areaOct,1)} m²)`;
 $('#pMuro').textContent=`8 módulos de madera, placas de 9 mm, aislación de PET y lona`;
 $('#pTecho').textContent=`cruces del alero, aislación, Tyvek, cinta del borde y la banda de cierre de la lona`;
}
/* ---------- dentro de un iframe: le avisa el alto a la página que lo contiene (mismo origen) ---------- */
function avisarAlto(){try{if(parent!==window)parent.postMessage({octogono:document.documentElement.scrollHeight},location.origin)}catch(e){}}
try{new ResizeObserver(avisarAlto).observe(document.body)}catch(e){}
cliente();avisarAlto();
}
