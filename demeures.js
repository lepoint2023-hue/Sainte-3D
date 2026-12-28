/* Bâtiments remarquables en version détaillée : chargés seulement quand on s'en approche.
   Un kit de vraies matières (dem/*.webp) est partagé par tous ; chaque bâtiment n'est qu'une courte recette. */
window.DEM=(function(){
let T3,ctx,MT={},ld;
let V='?v=1';
/* m = largeur en mètres couverte par la texture */
const KIT={schiste:[3,.95],ardoise:[3.2,.75],crepi:[4,.95],bleue:[1.6,.85],bois:[2,.85],brique:[2,.9],pave:[3,.95],gravier:[2,1],herbe:[2,1],chene:[1,.8],zinc:[1,.5]};
function tex(n,rep){const t=ld.load('dem/'+n+'.webp'+V,()=>ctx.redraw&&ctx.redraw());if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t;}
function mat(k,o){o=o||{};const key=k+JSON.stringify(o);if(MT[key])return MT[key];const K=KIT[k];
  const p={color:o.c||0xffffff,roughness:K?K[1]:.8,metalness:0,side:o.two?T3.DoubleSide:T3.FrontSide};
  if(k==='zinc'){p.color=0x59626a;p.metalness=.35;}else if(k==='fer'){p.color=0x23262a;p.roughness=.6;}else if(k==='chene')p.color=o.c||0x4a3020;else if(k==='peint'){p.color=o.c;p.roughness=.55;}
  else{p.map=tex(k,1);p.normalMap=tex(k+'_n',1);const s=o.n||1.1;p.normalScale=new T3.Vector2(s,s);}
  return MT[key]=new T3.MeshStandardMaterial(p);}
function img(k,o){o=o||{};const key='i'+k;if(MT[key])return MT[key];return MT[key]=new T3.MeshStandardMaterial({map:tex(k),normalMap:o.n===0?null:tex(k+'_n'),roughness:.7,metalness:0,transparent:!!o.a,alphaTest:o.a?.5:0});}
function Kit(g,z0){
  const add=(geo,m,o)=>{const q=new T3.Mesh(geo,m);q.castShadow=!(o&&o.ns);q.receiveShadow=true;g.add(q);return q;};
  const ccw=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1];}return s>0?P:P.slice().reverse();};
  /* triangles plats avec coordonnées de matière en mètres le long de la pente */
  function faces(L,m,sc,o){const pos=[],uv=[];for(const F of L){const a=new T3.Vector3(...F[0]),b=new T3.Vector3(...F[1]),c=new T3.Vector3(...F[F.length-1]),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      let u=new T3.Vector3(0,1,0).cross(n);if(u.length()<.01)u.set(1,0,0);u.normalize();const v=n.clone().cross(u);
      for(let i=1;i<F.length-1;i++)for(const q of [F[0],F[i],F[i+1]]){const p=new T3.Vector3(...q);pos.push(p.x,p.y,p.z);uv.push(p.dot(u)/sc,p.dot(v)/sc);}}
    const ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));ge.computeVertexNormals();return add(ge,m,o);}
  const w3=(q,h)=>[q[0],z0+h,-q[1]];
  /* murs d'un polygone, de h0 à h1 */
  function murs(P,h0,h1,k,o){P=ccw(P);const L=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];L.push([w3(a,h0),w3(b,h0),w3(b,h1),w3(a,h1)]);}return faces(L,mat(k||'schiste',o),KIT[k||'schiste'][0]);}
  /* repère sur une façade a→b (vue de l'extérieur, a à gauche) */
  function face(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,nx=uy,ny=-ux;return {l,ry:Math.atan2(nx,-ny),at:(t,d)=>[a[0]+ux*t+nx*d,a[1]+uy*t+ny*d]};}
  function pose(q,F,t,h,d){const [x,y]=F.at(t,d||0);q.position.set(x,z0+h,-y);q.rotation.y=F.ry;return q;}
  /* fenêtre ou porte : encadrement en relief + photo de la menuiserie en retrait */
  function baie(F,t,h,w,H,k,o){o=o||{};const fr=mat('bleue',{c:o.c||0xf1ead9,n:.6}),e=.09,c=.17,p=(ww,hh,x,y)=>{const b=add(new T3.BoxGeometry(ww,hh,e),fr,{ns:1});pose(b,F,t+x,h+y,e/2);};
    const q=add(new T3.PlaneGeometry(w,H),img(k,o),{ns:1});pose(q,F,t,h+H/2,.02);
    p(c,H+c,-w/2-c/2,H/2+c/2);p(c,H+c,w/2+c/2,H/2+c/2);p(w+c*2+.1,c+.06,0,H+c/2+.05);
    if(o.seuil!==0){const s=add(new T3.BoxGeometry(w+c*2+.12,.14,.24),fr);pose(s,F,t,h-.06,.12);}return q;}
  /* chaînages d'angle : pierres claires alternées */
  function chaine(p,a,b,h0,h1,c){const fr=mat('bleue',{c:c||0xe9e4d8,n:.8});let k=0;for(let h=h0;h<h1-.1;h+=.36,k++){for(const [q,s] of [[a,k%2?.52:.3],[b,k%2?.3:.52]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l;const m=add(new T3.BoxGeometry(s,.33,.09),fr,{ns:1});m.position.set(p[0]+ux*(s/2-.03),z0+h+.17,-(p[1]+uy*(s/2-.03)));m.rotation.y=Math.atan2(uy,ux);}}}
  /* toit : de l'égout (polygone débordant) vers un sommet, un faîte ou un plateau rentré */
  const c4=P=>P.reduce((s,q)=>[s[0]+q[0]/P.length,s[1]+q[1]/P.length],[0,0]);
  function gros(P,d){const c=c4(P);return P.map(q=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1]);return [q[0]+(q[0]-c[0])/l*d*1.35,q[1]+(q[1]-c[1])/l*d*1.35];});}
  function toit(P,h0,Q,h1,o){o=o||{};P=ccw(P);const O=gros(P,o.deb==null?.35:o.deb),n=O.length,L=[];
    if(Q.length===1)for(let i=0;i<n;i++)L.push([w3(O[i],h0),w3(O[(i+1)%n],h0),w3(Q[0],h1)]);
    else for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n],c=Q[(i+1)%n],d=Q[i];const eq=Math.hypot(c[0]-d[0],c[1]-d[1])<.01;L.push(eq?[w3(a,h0),w3(b,h0),w3(c,h1)]:[w3(a,h0),w3(b,h0),w3(c,h1),w3(d,h1)]);}
    if(o.plat)L.push(Q.map(q=>w3(q,h1)));
    faces(L,mat('ardoise',{two:1}),KIT.ardoise[0]);
    /* corniche et gouttière */if(o.corn!==0){const C=gros(P,.16);const LL=[];for(let i=0;i<n;i++){const a=C[i],b=C[(i+1)%n];LL.push([w3(a,h0-.32),w3(b,h0-.32),w3(b,h0),w3(a,h0)]);LL.push([w3(P[i],h0-.42),w3(P[(i+1)%n],h0-.42),w3(b,h0-.32),w3(a,h0-.32)]);}faces(LL,mat('bleue',{n:.5}),1.6);
      for(let i=0;i<n;i++){const a=w3(O[i],h0+.02),b=w3(O[(i+1)%n],h0+.02);tube(a,b,.075,mat('zinc'));}}
    return O;}
  function tube(a,b,r,m){const A=new T3.Vector3(...a),B=new T3.Vector3(...b),l=A.distanceTo(B),q=add(new T3.CylinderGeometry(r,r,l,8),m);q.position.copy(A).lerp(B,.5);q.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),B.clone().sub(A).normalize());return q;}
  /* faîtage de zinc le long d'arêtes */
  const arete=(P)=>{for(let i=0;i<P.length-1;i++)tube(w3(P[i],P[i][2]),w3(P[i+1],P[i+1][2]),.09,mat('zinc'));};
  /* échauguette : cul-de-lampe, corps rond, toit en poivrière, épi */
  function guet(p,r,h0,h1,ht){const s=mat('schiste'),rond=(r1,r2,h,y,m,sc)=>{const ge=new T3.CylinderGeometry(r1,r2,h,22,1,true),uv=ge.attributes.uv,R=Math.max(r1,r2);for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2*Math.PI*R/sc,uv.getY(i)*h/sc);const q=add(ge,m);q.position.set(p[0],z0+y+h/2,-p[1]);return q;};
    rond(r,r,h1-h0,h0,s,3);rond(r*1.02,.12,r*1.5,h0-r*1.5,mat('bleue'),1.6);for(const y of [h0-.1,h1-.2])rond(r+.09,r+.05,.2,y,mat('bleue'),1.6);
    rond(.02,r*1.28,ht,h1,mat('ardoise',{two:1}),3.2);const e=add(new T3.CylinderGeometry(.03,.05,1,6),mat('fer'));e.position.set(p[0],z0+h1+ht+.4,-p[1]);const b=add(new T3.SphereGeometry(.1,8,6),mat('zinc'));b.position.set(p[0],z0+h1+ht+.12,-p[1]);
    for(let k=0;k<4;k++){const a=k*Math.PI/2+.5,q=add(new T3.PlaneGeometry(.2,.75),mat('fer'),{ns:1});q.position.set(p[0]+Math.cos(a)*(r+.015),z0+(h0+h1)/2+.1,-(p[1]+Math.sin(a)*(r+.015)));q.rotation.y=Math.PI/2+a;}}
  function chem(p,h0,h1,a,b,ry){const q=add(new T3.BoxGeometry(a,h1-h0,b),mat('schiste'));const uv=q.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*a/3,uv.getY(i)*(h1-h0)/3);q.position.set(p[0],z0+(h0+h1)/2,-p[1]);q.rotation.y=ry||0;const c=add(new T3.BoxGeometry(a+.2,.16,b+.2),mat('bleue'));c.position.set(p[0],z0+h1,-p[1]);c.rotation.y=ry||0;
    for(const s of [-1,1]){const m=add(new T3.CylinderGeometry(.13,.16,.45,10),mat('chene',{c:0x8a4a32}));m.position.set(p[0]+Math.cos(ry||0)*s*a*.24,z0+h1+.3,-(p[1]+Math.sin(ry||0)*s*a*.24));}}
  /* crête de fer forgé sur un faîte */
  function crete(a,b,h){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(3,Math.round(l/.28)),f=mat('fer');tube(w3(a,h+.08),w3(b,h+.08),.03,f);tube(w3(a,h+.42),w3(b,h+.42),.02,f);for(let i=0;i<=n;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=add(new T3.ConeGeometry(.045,i%2?.75:.55,4),f,{ns:1});q.position.set(p[0],z0+h+.36,-p[1]);}for(const p of [a,b]){const q=add(new T3.ConeGeometry(.06,1.5,5),f);q.position.set(p[0],z0+h+.75,-p[1]);}}
  /* lucarne à fronton posée sur un toit */
  function lucarne(F,t,h,w,H,prof){const sl=mat('ardoise'),b=add(new T3.BoxGeometry(w,H,prof),sl);const uv=b.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.4,uv.getY(i)*.4);pose(b,F,t,h+H/2,-prof/2);const q=add(new T3.PlaneGeometry(w*.8,H*.9),img('fenetre2'),{ns:1});pose(q,F,t,h+H*.48,.012);
    const hw=w/2+.12,A=(x,d)=>F.at(t+x,d),r=H+w*.75;faces([[w3(A(-hw,.14),h+H-.03),w3(A(0,.14),h+r),w3(A(0,-prof),h+r),w3(A(-hw,-prof),h+H-.03)],[w3(A(0,.14),h+r),w3(A(hw,.14),h+H-.03),w3(A(hw,-prof),h+H-.03),w3(A(0,-prof),h+r)],[w3(A(-hw,.1),h+H-.03),w3(A(hw,.1),h+H-.03),w3(A(0,.1),h+r)]],mat('ardoise',{two:1}),3.2);}
  /* baie en plein cintre : photo découpée en arc + bandeau de pierre */
  function arc(F,t,h,w,H,k,o){o=o||{};const R=w/2,sh=(r,hh,b)=>{const q=new T3.Shape();q.moveTo(-r,b);q.lineTo(r,b);q.lineTo(r,hh-R);q.absarc(0,hh-R,r,0,Math.PI,false);q.lineTo(-r,b);return q;};
    const g=new T3.ShapeGeometry(sh(R,H,0),12),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/H);const q=add(g,k==='noir'?mat('fer'):img(k),{ns:1});pose(q,F,t,h,.03);
    const e=o.e||.2,s2=new T3.Shape();s2.moveTo(-R-e,0);s2.lineTo(-R-e,H-R);s2.absarc(0,H-R,R+e,Math.PI,0,true);s2.lineTo(R+e,0);s2.lineTo(R,0);s2.lineTo(R,H-R);s2.absarc(0,H-R,R,0,Math.PI,false);s2.lineTo(-R,0);
    const f=add(new T3.ExtrudeGeometry(s2,{depth:.12,bevelEnabled:false,curveSegments:12}),mat('bleue',{c:o.c||0xb9bcbd,n:.6}),{ns:1});pose(f,F,t,h,0);if(o.seuil!==0){const b=add(new T3.BoxGeometry(w+e*2+.1,.14,.24),mat('bleue',{c:o.c||0xb9bcbd,n:.6}));pose(b,F,t,h-.06,.12);}return q;}
  /* bandeau de pierre courant sur tout le tour */
  function bandeau(P,h,e,sail,c){P=ccw(P);const O=gros(P,sail),L=[];for(let i=0;i<P.length;i++){const a=O[i],b=O[(i+1)%P.length],p=P[i],q=P[(i+1)%P.length];L.push([w3(a,h),w3(b,h),w3(b,h+e),w3(a,h+e)],[w3(p,h),w3(q,h),w3(b,h),w3(a,h)],[w3(a,h+e),w3(b,h+e),w3(q,h+e),w3(p,h+e)]);}faces(L,mat('bleue',{c:c||0xb9bcbd,n:.6}),1.6);}
  function croix(p,h,t){const f=mat('fer');tube([p[0],z0+h,-p[1]],[p[0],z0+h+t,-p[1]],.05,f);tube([p[0]-t*.22,z0+h+t*.68,-p[1]],[p[0]+t*.22,z0+h+t*.68,-p[1]],.04,f);const b=add(new T3.SphereGeometry(.16,8,6),f);b.position.set(p[0],z0+h,-p[1]);}
  /* toit à deux pentes avec pignons ; Q = quatre coins (0-1 pignon, 1-2 long pan, 2-3 pignon) */
  function bati(Q,h0,h1,k,o){o=o||{};const m0=mix(Q[0],Q[1],.5),m1=mix(Q[2],Q[3],.5);faces([[w3(Q[0],h0),w3(Q[1],h0),w3(m0,h1)],[w3(Q[2],h0),w3(Q[3],h0),w3(m1,h1)]],mat(k,Object.assign({two:1},o)),KIT[k][0]);
    const d=o.deb==null?.4:o.deb,v=(a,b,l)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/L*l,(b[1]-a[1])/L*l];},ax=v(m0,m1,.3),A=(q,m,s)=>{const w=v(m,q,d);return [q[0]+w[0]+ax[0]*s,q[1]+w[1]+ax[1]*s];},dh=d*(h1-h0)/(Math.hypot(Q[0][0]-m0[0],Q[0][1]-m0[1]));
    const M0=[m0[0]-ax[0],m0[1]-ax[1]],M1=[m1[0]+ax[0],m1[1]+ax[1]],a0=A(Q[0],m0,-1),a1=A(Q[1],m0,-1),a2=A(Q[2],m1,1),a3=A(Q[3],m1,1);faces([[w3(a1,h0-dh+.06),w3(a2,h0-dh+.06),w3(M1,h1+.06),w3(M0,h1+.06)],[w3(a3,h0-dh+.06),w3(a0,h0-dh+.06),w3(M0,h1+.06),w3(M1,h1+.06)]],mat('ardoise',{two:1}),KIT.ardoise[0]);
    tube(w3(M0,h1+.1),w3(M1,h1+.1),.09,mat('zinc'));for(const [a,b] of [[a1,a2],[a3,a0]])tube(w3(a,h0-dh+.04),w3(b,h0-dh+.04),.08,mat('zinc'));}
  /* flèche à n pans avec petite cassure à la base */
  function fleche(c,r,h0,h1,n,rot,ev){const ring=(q,h)=>{const L=[];for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n;L.push([c[0]+Math.cos(a)*q,c[1]+Math.sin(a)*q]);}return L.map(p=>w3(p,h));},A=ring(r*(ev||1.18),h0),B=ring(r*.84,h0+(h1-h0)*.1),S=w3(c,h1),L=[];for(let i=0;i<n;i++){const j=(i+1)%n;L.push([A[i],A[j],B[j],B[i]],[B[i],B[j],S]);}faces(L,mat('ardoise',{two:1}),KIT.ardoise[0]);}
  /* sol naturel fondu dans la prairie (gravier, pavés) */
  function sol(c,r,k,a){const n=40,m=7,P=[],U=[],C=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=r*j/m*(1+.07*Math.sin(i*1.9)+.05*Math.sin(i*.7+2)),an=i%n*2*Math.PI/n,x=c[0]+Math.cos(an)*q*(a||1),y=c[1]+Math.sin(an)*q;P.push(x,ctx.z({x,y})+.07,-y);U.push(x/KIT[k][0],y/KIT[k][0]);C.push(1,1,1,j===m?0:j===m-1?.75:1);}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a0=j*(n+1)+i,b=a0+n+1;I.push(a0,b,b+1,a0,b+1,a0+1);}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setAttribute('color',new T3.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals();
    {const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);}const mt=new T3.MeshLambertMaterial({map:tex(k,1),color:k==='gravier'?0xc4bcab:0xe4e4e0,side:T3.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});const q=add(g,mt,{ns:1});q.renderOrder=1;return q;}
  /* haie taillée suivant le terrain */
  function haie(L,h,e){const t=tex('haie',1);t.wrapT=T3.ClampToEdgeWrapping;const m=MT.haie||(MT.haie=new T3.MeshLambertMaterial({map:t,alphaTest:.4,side:T3.DoubleSide})),d=MT.haieT||(MT.haieT=new T3.MeshLambertMaterial({map:tex('herbe',1),color:0x7f9a55}));
    for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/4)),nx=(b[1]-a[1])/l*e/2,ny=-(b[0]-a[0])/l*e/2;for(let k=0;k<n;k++){const p=mix(a,b,k/n),q=mix(a,b,(k+1)/n),zp=ctx.z({x:p[0],y:p[1]})-.1,zq=ctx.z({x:q[0],y:q[1]})-.1,P=[],U=[],T=[],V2=[];
        for(const s of [-1,1]){const A=[p[0]+nx*s,zp,-(p[1]+ny*s)],B=[q[0]+nx*s,zq,-(q[1]+ny*s)],C=[B[0],zq+h,B[2]],D=[A[0],zp+h,A[2]];P.push(...A,...B,...C,...A,...C,...D);U.push(k%2,0,k%2+1,0,k%2+1,.97,k%2,0,k%2+1,.97,k%2,.97);T.push(D,C);}
        const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.computeVertexNormals();add(g,m);
        const lo=v=>[v[0],v[1]-h*.07,v[2]],F=[lo(T[0]),lo(T[1]),lo(T[3]),lo(T[2])];faces([F],MT.haieD||(MT.haieD=new T3.MeshLambertMaterial({map:tex('herbe',1),color:0x7f9a55,side:T3.DoubleSide})),2);}}}
  return {bandeau,arc,croix,bati,fleche,sol,haie,z0,add,murs,face,baie,chaine,toit,arete,guet,chem,crete,lucarne,faces,w3,tube,mat,img,c4,pose,ccw,gros};}
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
/* repère local : origine, direction, rectangle u0..u1 × v0..v1 */
function rep(O,d){const l=Math.hypot(d[0],d[1]),u=[d[0]/l,d[1]/l],n=[-u[1],u[0]],p=(a,b)=>[O[0]+u[0]*a+n[0]*b,O[1]+u[1]*a+n[1]*b];return {p,rect:(a0,a1,b0,b1)=>[p(a0,b1),p(a0,b0),p(a1,b0),p(a1,b1)]};}
const R={
 /* Château-ferme de Laval : grand logis à toit en pavillon, tour carrée à deux échauguettes, porche, aile mansardée en équerre */
 laval:{x:2997,y:236,r:26,cache:[[2988,230],[3005,232],[2988,246],[3003,258]],
  f(K){const bas=-1.6;
   /* grand logis */const G=[[2976,235],[2984,219.4],[2997.6,226.6],[2991.6,240.6]];K.murs(G,bas,11.6);const cg=K.c4(G);
   const a=mix(cg,mix(G[0],G[1],.5),.1),b=mix(cg,mix(G[2],G[3],.5),.1);K.toit(G,11.6,[cg],21.6,{deb:.5});
   for(const p of [G[0],G[1],G[2],G[3]])K.arete([[...K.gros(G,.5)[G.indexOf(p)],11.65],[...cg,21.6]]);const ep=K.add(new T3.CylinderGeometry(.04,.07,1.6,6),K.mat('fer'));ep.position.set(cg[0],K.w3(cg,22.2)[1],-cg[1]);
   for(let i=0;i<4;i++){const q=G[i],n=G[(i+1)%4],F=K.face(q,n);const N=Math.max(2,Math.round(F.l/3.6));for(let k=0;k<N;k++){const t=F.l*(k+.5)/N;K.baie(F,t,9.3,.95,1.15,'fenetre2');K.baie(F,t,5.3,1.15,2.1,'fenetre');if(!(i===0&&k===1))K.baie(F,t,1.3,1.15,2.1,'fenetre');}K.chaine(q,n,G[(i+3)%4],bas+1,11.1);}
   {const F=K.face(G[0],G[1]);K.baie(F,F.l*(1.5)/Math.max(2,Math.round(F.l/3.6)),0,1.5,2.9,'porte2',{seuil:0});}
   /* tour carrée du sud, deux échauguettes sur l'angle de la route */const S=[[2993.2,221],[2996.8,211.6],[3003,214],[2999.6,223]];K.murs(S,bas,10.2);const m0=mix(S[0],S[1],.5),m1=mix(S[3],S[2],.5),r0=mix(m0,m1,.36),r1=mix(m0,m1,.64);
   const q0=mix(S[0],S[3],.36),q1=mix(S[0],S[3],.64),j0=mix(S[1],S[2],.36),j1=mix(S[1],S[2],.64),Z=[mix(q0,j0,.34),mix(q0,j0,.66),mix(q1,j1,.66),mix(q1,j1,.34)];
   K.toit(S,10.2,Z,15.6,{plat:1,deb:.3});K.crete(mix(Z[0],Z[3],.5),mix(Z[1],Z[2],.5),15.6);
   K.guet(S[1],1.05,7.4,11.4,4.4);K.guet(S[2],1.05,7.4,11.4,4.4);
   [[1,2],[2,3],[0,1]].forEach(([i,j])=>{const F=K.face(S[i],S[j]),L=F.l>8?[.3,.7]:[.5];for(const u of L){K.baie(F,F.l*u,5.9,1.2,2.15,'fenetre');K.baie(F,F.l*u,1.7,1.25,2.35,'fenetre');}});
   K.chaine(S[1],S[2],S[0],bas+1,7);K.chaine(S[2],S[3],S[1],bas+1,7);
   /* porche d'entrée en retrait, toit pointu */const E=[[2998.6,218.8],[3003.6,220.8],[3001.4,227],[2996.6,225]];K.murs(E,bas,6.2);K.toit(E,6.2,[K.c4(E)],12.6,{deb:.25});{const F=K.face(E[0],E[1]);K.baie(F,F.l*.52,0,2.2,3,'porte',{seuil:0});K.baie(F,F.l*.55,4.1,1.05,1.45,'fenetre2');}
   /* aile en équerre : façade sud (trois lucarnes) puis longue façade est */
   const W=[[3002.4,220.6],[3015,226.6],[3010,250.2],[3001,248],[3006.6,231],[2999.4,227.8]];K.murs(W,bas,4.5);
   /* brisis d'ardoise puis terrasson */const I=[[3003.4,222.3],[3013.4,227.5],[3008.9,248.9],[3002.4,247.3],[3007.9,230.2],[3000.4,226.7]],J=[[3001.4,224.2],[3010.6,228.7],[3006,248],[3005.4,247.9],[3009.9,229],[3000.8,225.6]];
   K.toit(W,4.5,I,7.5,{deb:.12});K.toit(I,7.5,J,9.3,{deb:.1,corn:0,plat:1});
   {const F=K.face(W[0],W[1]);for(let k=0;k<3;k++){const t=F.l*(.2+.29*k);K.lucarne(F,t,4.75,1.05,1.35,1.5);K.baie(F,t,.7,1.25,2.6,'fenetre');}}
   {const F=K.face(W[1],W[2]);for(let k=0;k<6;k++){const t=F.l*(k+.5)/6;if(k===3)K.baie(F,t,0,1.3,2.7,'porte2',{seuil:0});else K.baie(F,t,.8,1.1,1.95,'fenetre2');K.baie(F,t,3.2,.85,1,'fenetre2');}}
   {const F=K.face(W[3],W[4]);for(let k=0;k<4;k++)K.baie(F,F.l*(k+.5)/4,.9,1.05,1.9,'fenetre2');}
   K.chaine(W[1],W[2],W[0],bas+1,4.2);K.chem([3008.4,236],7.5,11.2,1.3,.8,-1.35);K.chem([3006,225.4],8,11,1.1,.7,.44);
   /* grange prolongée au nord */const N=[[3010,250.2],[3006.8,268],[2997.2,266],[3001,248]];K.murs(N,bas,4.9);{const c0=mix(N[0],N[3],.5),c1=mix(N[1],N[2],.5);K.toit(N,4.9,[c0,c1,c1,c0],9.2,{deb:.3});}
   {const F=K.face(N[0],N[1]);for(let k=0;k<4;k++)K.baie(F,F.l*(k+.5)/4,.6,1.15,2.7,'fenetre');}K.chaine(N[1],N[2],N[0],bas+1,4.5);
   K.sol([2992,243],9,'gravier');K.sol([2994,212],8,'gravier');K.haie([[2990,205],[3000,197],[3018,205],[3030,214]],1.5,1);K.haie([[3030,217],[3025,240],[3020,262]],1.4,.9);
   /* petite aile nord, sur la cour */const P=[[2991.6,240.4],[2991,252],[2980,248],[2984,238.2]];const P2=[[2984.2,238.3],[2991.8,240.6],[2988.4,251.6],[2979.8,248.6]];K.murs(P2,bas,4.6);{const c0=mix(P2[0],P2[1],.5),c1=mix(P2[3],P2[2],.5);K.toit(P2,4.6,[c0,c0,c1,c1],8.4,{deb:.3});}
   for(const [i,j] of [[1,2],[3,0]]){const F=K.face(P2[i],P2[j]);for(let k=0;k<3;k++)K.baie(F,F.l*(k+.5)/3,.9,1.05,1.7,'fenetre2');}}},
 /* clocher de l'église Saint-Ouen de Tillet (1953) : grès doré, passage voûté, claires-voies, haute flèche à quatre pans */
 tillet:{f(K){const P=[[36,139],[42.4,131.6],[49,138],[43,145]],c=K.c4(P),g=(q,t)=>mix(q,c,t),W={c:0xffe9bd};const T=P.map(q=>g(q,.09));
   {const L=[];const A=K.ccw(P),B=K.ccw(T);for(let i=0;i<4;i++){const j=(i+1)%4;L.push([K.w3(A[i],-1.5),K.w3(A[j],-1.5),K.w3(B[j],16.4),K.w3(B[i],16.4)]);}K.faces(L,K.mat('schiste',W),3);}
   const A=K.ccw(P),B=K.ccw(T);for(let i=0;i<4;i++){const F=K.face(B[i],B[(i+1)%4]),G=K.face(A[i],A[(i+1)%4]);
     /* trois claires-voies de béton */for(let k=0;k<3;k++){const t=F.l/2+(k-1)*2.15,n=K.add(new T3.PlaneGeometry(1.75,2.3),K.mat('fer'),{ns:1});K.pose(n,F,t,14.2,.1);for(let q=0;q<=4;q++){const b=K.add(new T3.BoxGeometry(.13,2.3,.2),K.mat('bleue',{c:0xe8ddc6,n:.4}),{ns:1});K.pose(b,F,t-.87+q*.435,14.2,.14);}}
     const b=K.add(new T3.BoxGeometry(6.6,.16,.3),K.mat('bleue',{c:0xe8ddc6,n:.4}));K.pose(b,F,F.l/2,13,.16);
     /* grande arche du passage */const a=P.indexOf(A[i]);if(a===3||a===1)K.arc(G,G.l/2,-.3,5.2,4.1,'noir',{c:0xd9c79c,e:.45,seuil:0});else K.baie(G,G.l/2,4.6,.7,1.6,'fenetre',{c:0xd9c79c});}
   const an=Math.atan2(T[0][1]-c[1],T[0][0]-c[0]);K.bandeau(T,16.3,.3,.18,0xd9d2c0);K.fleche(c,Math.hypot(T[0][0]-c[0],T[0][1]-c[1]),16.6,33.5,4,an,1.1);K.croix(c,33.3,2.4);K.sol([42,139],11,'pave');}},
 /* église Saints-Aubin-et-Antoine de Lavacherie : tour blanche à horloge, flèche effilée */
 staubin:{f(K){const r=rep([-1329,4803],[20,8]),W={c:0xfbfaf6,n:.7},g=0xaeb4b8,N=r.rect(0,21,-5.4,5.4),t=r.rect(-3.8,2,-2.9,2.9),cap=[];
   K.murs(N,-1.5,6.6,'crepi',W);K.bati(N,6.6,12.2,'crepi',W);for(let i=0;i<=6;i++){const a=-Math.PI/2+i*Math.PI/6;cap.push(r.p(21+Math.cos(a)*4.4,Math.sin(a)*4.4));}K.murs(cap,-1.5,6,'crepi',W);{const L=[],s=K.w3(r.p(21,0),10);for(let i=0;i<6;i++){const o=q=>{const c=r.p(21,0);return [c[0]+(q[0]-c[0])*1.08,c[1]+(q[1]-c[1])*1.08];};L.push([K.w3(o(cap[i]),6),K.w3(o(cap[i+1]),6),s]);}K.faces(L,K.mat('ardoise',{two:1}),3.2);}
   for(const [a,b] of [[N[1],N[2]],[N[3],N[0]]]){const F=K.face(a,b);for(let k=0;k<4;k++)K.arc(F,F.l*(k+.75)/4.5,2,1.35,3,'vitrail',{c:g});const q=K.add(new T3.BoxGeometry(F.l,.7,.1),K.mat('bleue',{c:0x8d9498}));K.pose(q,F,F.l/2,.1,.05);}
   {const F=K.face(cap[1],cap[2]),G=K.face(cap[4],cap[5]);K.arc(F,F.l/2,2.2,1,2.4,'vitrail',{c:g});K.arc(G,G.l/2,2.2,1,2.4,'vitrail',{c:g});}
   K.murs(t,-1.5,17.4,'crepi',W);for(const h of [6.4,11.4])K.bandeau(t,h,.22,.12,g);K.bandeau(t,17.2,.4,.3,g);for(let i=0;i<4;i++){const p=t[i],a=t[(i+1)%4],b=t[(i+3)%4];K.chaine(p,a,b,-.3,17,0xb4babd);
     const F=K.face(p,a);if(i!==2){K.arc(F,F.l/2,12.2,1.15,2.7,'abatson',{c:g});if(i===0){K.arc(F,F.l/2,7.6,1.1,2.6,'vitrail',{c:g});K.arc(F,F.l/2,0,1.7,3.2,'porte',{c:g,e:.3,seuil:0});}else K.arc(F,F.l/2,7.6,1,2.4,'vitrail',{c:g});}
     /* horloge sous son fronton arrondi */const cl=K.add(new T3.CylinderGeometry(.82,.82,.12,28),K.mat('bleue',{c:0xffffff,n:.1}));cl.rotation.order='YXZ';K.pose(cl,F,F.l/2,16.45,.12);cl.rotation.set(Math.PI/2,F.ry,0,'YXZ');const an=K.add(new T3.TorusGeometry(.95,.13,8,28,Math.PI),K.mat('bleue',{c:g}));K.pose(an,F,F.l/2,16.5,.16);for(const [l,ro] of [[.6,.5],[.42,2.4]]){const h=K.add(new T3.BoxGeometry(.06,l,.03),K.mat('fer'),{ns:1});K.pose(h,F,F.l/2+Math.sin(ro)*l/2,16.45+Math.cos(ro)*l/2,.2);h.rotation.set(0,F.ry,-ro,'YXZ');}}
   const c=r.p(-.9,0);K.fleche(c,2.95,17.6,33,8,Math.atan2(8,20)+Math.PI/8,1.28);K.croix(c,32.8,2.2);K.sol(r.p(-7,0),7,'pave');}},
 /* église Saint-Martin d'Amberloup : tour carrée blanche à abat-son triples, chœur polygonal plus haut que la nef, sacristie */
 stmartin:{f(K){const r=rep([-341.5,2115],[18.5,33]),W={c:0xf7f5ef,n:.7},g=0xa3a9ad,t=r.rect(0,7,-3.7,3.7),N=r.rect(6.8,29,-5.3,5.3);
   K.murs(N,-1.5,6.8,'crepi',W);K.bati(N,6.8,12.4,'crepi',W);for(const [a,b] of [[N[1],N[2]],[N[3],N[0]]]){const F=K.face(a,b);for(let k=0;k<4;k++)K.arc(F,F.l*(k+.6)/4.6,2.2,1.25,2.8,'vitrail',{c:g});}
   for(const s of [[-6.9,-3.6],[3.6,6.7]]){const A=r.rect(1.4,8,s[0],s[1]);K.murs(A,-1.5,5.6,'crepi',W);const m=mix(K.c4(A),A[0],0);K.toit(A,5.6,[m],8,{deb:.25});}
   {const O=[];for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;O.push(r.p(28.6+Math.cos(a)*5.9,Math.sin(a)*5.9));}K.murs(O,-1.5,9.2,'crepi',W);const c=r.p(28.6,0);K.toit(O,9.2,[c],15,{deb:.4});K.croix(c,14.9,1.7);for(let i=0;i<8;i++){const F=K.face(O[i],O[(i+1)%8]);if(i%2===0)K.arc(F,F.l/2,5.2,1.25,2.9,'vitrail',{c:g});}}
   {const S=r.rect(33,39,-3.7,3.7);K.murs(S,-1.5,5.4,'crepi',W);const a=mix(S[0],S[1],.5),b=mix(S[3],S[2],.5);K.toit(S,5.4,[mix(a,b,.4),mix(a,b,.4),mix(a,b,.62),mix(a,b,.62)],8.4,{deb:.3});const F=K.face(S[2],S[3]),G=K.face(S[1],S[2]);K.arc(F,F.l/2,2.7,1.2,1.7,'vitrail',{c:g});K.baie(G,G.l/2,.8,.95,1.3,'fenetre2',{c:g});K.chem(r.p(35,2.4),5.5,10.4,.8,.8,.5);}
   K.murs(t,-1.5,15.6,'crepi',W);for(const h of [5.2,10.4])K.bandeau(t,h,.3,.16,g);K.bandeau(t,15.4,.35,.28,g);for(let i=0;i<4;i++){const p=t[i],a=t[(i+1)%4];K.chaine(p,a,t[(i+3)%4],-.3,15.2,0xaeb3b6);const F=K.face(p,a);for(let k=0;k<3;k++)K.arc(F,F.l/2+(k-1)*2,12,1.05,2.9,'abatson',{c:g,e:.16});if(i===0){K.arc(F,F.l/2,0,1.8,3.4,'porte',{c:g,e:.32,seuil:0});K.arc(F,F.l/2,6.4,1.1,2.4,'vitrail',{c:g});const L=[[K.w3(F.at(F.l/2-2.6,.2),10.8),K.w3(F.at(F.l/2+2.6,.2),10.8),K.w3(F.at(F.l/2,.2),11.9)]];K.faces(L,K.mat('bleue',{c:g,two:1}),1.6);}}
   const c=K.c4(t);K.toit(t,15.8,[c],18.6,{deb:.45,corn:0});K.croix(c,18.5,2);K.sol(r.p(-1.6,0),2.4,'pave');}},
 /* château du Celly (1931) : manoir écossais en grès, donjon crénelé, grandes baies à meneaux, volets rouges */
 /* maison communale : façade blanche, étage mansardé d'ardoise, portique de schiste, aile à droite */
 commune:{f(K){const P=[[-398,2917],[-382,2912],[-379,2922],[-395,2927]],A=[[-395,2927],[-402,2928],[-405,2919],[-398,2917]],W={c:0xf8f7f3,n:.6},g=0x8d8f90;
   K.murs(P,-1.5,6.1,'crepi',W);K.bandeau(P,-.4,.75,.05,0x6d7072);K.bandeau(P,5.95,.22,.3,0x2c2e30);const Q=K.ccw(P),c=K.c4(P),I=Q.map(q=>mix(q,c,.035));K.murs(I,6.1,8.7,'ardoise');K.bandeau(I,8.6,.2,.4,0x2c2e30);
   {const e=(a,b,t)=>mix(a,b,t),m0=mix(P[0],P[3],.5),m1=mix(P[1],P[2],.5);K.toit(I,8.75,[mix(m0,m1,.3),mix(m0,m1,.7),mix(m0,m1,.7),mix(m0,m1,.3)],10.3,{deb:.4});}
   K.murs(A,-1.5,5.9,'crepi',W);K.bandeau(A,-.4,.75,.05,0x6d7072);{const m0=mix(A[1],A[2],.5),m1=mix(A[0],A[3],.5);K.toit(A,5.9,[m1,mix(m1,m0,.6),mix(m1,m0,.6),m1],8.6,{deb:.35});}
   const N=K.face(P[2],P[3]),S=K.face(P[0],P[1]),E=K.face(P[1],P[2]),O=K.face(A[0],A[1]),fl=(F,t,h)=>{const b=K.add(new T3.BoxGeometry(1.05,.2,.26),K.mat('peint',{c:0x3c2c22}));K.pose(b,F,t,h-.12,.16);for(let k=0;k<5;k++){const q=K.add(new T3.SphereGeometry(.13,6,5),K.mat('peint',{c:[0xb3242c,0x4f7a35,0xc23b4a,0x5d8a3a,0xb3242c][k]}),{ns:1});K.pose(q,F,t-.42+k*.21,h+.02,.2);}};
   for(const t of [1.4,4,6.6,9.2]){for(const h of [.9,3.7]){K.baie(N,t,h,1,1.45,'fenetre2',{c:g});if(h>2)fl(N,t,h);}}for(const t of [11.9,14.1])K.baie(N,t,3.9,.95,1.35,'fenetre2',{c:g});
   for(const t of [1.6,4.2]){K.baie(O,t,.9,.95,1.4,'fenetre2',{c:g});K.baie(O,t,3.6,.95,1.4,'fenetre2',{c:g});fl(O,t,3.6);}
   {const F=K.face(I[Q.indexOf(P[2])],I[Q.indexOf(P[3])]);for(const t of [2.1,6,9.9,13.8])for(const d of [-.55,.55])K.baie(F,t+d,6.85,.95,1.15,'fenetre2',{c:0x3a3c3e});}
   for(const [F,n] of [[S,6],[E,3]])for(let k=0;k<n;k++)for(const h of [.9,3.7])K.baie(F,F.l*(k+.5)/n,h,1,1.45,'fenetre2',{c:g});
   /* portique de schiste avec les armoiries */{const a=N.at(10.9,-.1),b=N.at(15,-.1),d=N.at(15,1.7),e=N.at(10.9,1.7),R4=[a,b,d,e];K.murs(R4,-1,4.1,'schiste');K.bandeau(R4,4,.2,.12,0x77797a);const cp=R4.map(q=>K.w3(q,4.18));K.faces([K.ccw(R4).map(q=>K.w3(q,4.18))],K.mat('ardoise',{two:1}),3);const F=K.face(e,d);K.arc(F,F.l*.42,.1,1.5,2.7,'porte2',{c:g,seuil:0});const m=K.add(new T3.CylinderGeometry(.42,.42,.08,20),K.mat('peint',{c:0x9a7a35}));K.pose(m,F,F.l*.8,2.5,.06);m.rotation.set(Math.PI/2,F.ry,0,'YXZ');
     for(let k=0;k<3;k++){const q=K.add(new T3.BoxGeometry(2.4,.16,.4),K.mat('bleue',{c:0x9a9c9c}));K.pose(q,F,F.l*.42,.02-k*.15,.25+k*.35);}}
   /* les mâts et leurs drapeaux, devant la façade */[[1.2,[0x1f4aa8]],[3.6,[0x151515,0xf2c500,0xc8202a]],[6,[0xf4c81e]],[18.4,[0x1f4aa8]],[20.6,[0x151515,0xf2c500,0xc8202a]]].forEach(([t,C],i)=>{const a=N.at(t,4.6);K.tube([a[0],K.z0,-a[1]],[a[0],K.z0+7.6,-a[1]],.045,K.mat('peint',{c:0xe8e8e8}));C.forEach((c,j)=>{const q=K.add(new T3.BoxGeometry(1.5/C.length,.95,.03),K.mat('peint',{c}));K.pose(q,N,t+.08+1.5*(j+.5)/C.length,6.95,4.6+.05*Math.sin(j*2+i));});});
   K.chem(mix(P[0],P[1],.2),8.7,11.4,.9,.7,.3);K.sol([-386,2932],10,'pave',1.6);}},
 celly:{f(K){const r=rep([-1361,6310],[34,7]),W={c:0xf3e6c8},g=0xd8c9a4,M=r.rect(9.4,34.4,0,9.6),O=r.rect(0,10.6,0,17.2),T=r.rect(27.4,33.6,8.2,14.4),rg=K.mat('peint',{c:0x9a2a1f});
   K.murs(M,-2,6.7,'schiste',W);{const Q=[M[3],M[0],M[1],M[2]].map(x=>x);K.bati([M[0],M[1],M[2],M[3]],6.7,12,'schiste',W);}
   K.murs(O,-2,8.4,'schiste',W);K.bati([O[1],O[2],O[3],O[0]],8.4,15.2,'schiste',W);
   /* donjon */K.murs(T,-2,17,'schiste',W);K.bandeau(T,16.6,.4,.35,g);const Tg=K.gros(K.ccw(T),.42);K.murs(Tg,17,18.6,'schiste',W);for(let i=0;i<4;i++){const F=K.face(Tg[i],Tg[(i+1)%4]);for(let k=0;k<4;k++){const b=K.add(new T3.BoxGeometry(1.05,.95,.5),K.mat('schiste',W));K.pose(b,F,.55+k*(F.l-1.1)/3,19.05,-.25);}}
   {const c=K.c4(T),Q=K.ccw(T).map(q=>mix(q,c,.3));K.murs(Q,17,20.4,'schiste',W);K.toit(Q,20.4,[c],26,{deb:.35});K.croix(c,25.9,1.6);const F=K.face(T[3],T[0]);for(const [a,b] of [[2,3],[3,0],[1,2]]){const G=K.face(T[a],T[b]);K.baie(G,G.l/2,12.4,.8,1.8,'fenetre',{c:g});}K.baie(F,F.l/2,.6,.7,.8,'fenetre2',{c:g});}
   for(let i=0;i<4;i++)K.chaine(T[i],T[(i+1)%4],T[(i+3)%4],-1,16.4,0xe0d2ae);
   /* façade d'honneur (nord) */{const F=K.face(M[3],M[0]),at=u=>34.4-u,big=(u,n,h,H)=>{for(let k=0;k<n;k++){K.baie(F,at(u)+(k-(n-1)/2)*.98,h+1.1,.8,H-1.1,'fenetre',{c:g,seuil:0});const p=K.add(new T3.BoxGeometry(.8,.95,.06),rg);K.pose(p,F,at(u)+(k-(n-1)/2)*.98,h+.52,.06);}};
     big(24.4,4,.4,4.7);big(17.9,2,.4,4.7);big(15.3,2,.4,4.7);K.arc(F,at(21),-.1,1.5,2.7,'porte',{c:g,e:.35,seuil:0});for(const d of [-.5,.5])K.baie(F,at(21)+d,3.7,.8,1.7,'fenetre',{c:g});for(const d of [-.5,.5]){const p=K.add(new T3.BoxGeometry(.9,1.8,.08),rg);K.pose(p,F,at(12.2)+d,1.4,.06);}K.baie(F,at(12.4),3.6,.85,1.5,'fenetre2',{c:g});
     for(const u of [25,18.6,15.6,12.6])K.lucarne(F,at(u),7.6,1.1,1.05,1.8);K.lucarne(F,at(21.4),6.6,1.7,2.1,2.2);}
   /* pignon ouest */{const F=K.face(O[3],O[0]),G=K.face(O[0],O[1]);for(const d of [-2.2,2.2]){K.baie(F,F.l/2+d,1.1,1.05,1.8,'fenetre2',{c:g});const p=K.add(new T3.BoxGeometry(1.05,1.8,.06),rg);K.pose(p,F,F.l/2+d,2,.07);}for(const d of [-2.2,0,2.2])K.baie(F,F.l/2+d,8,.85,1.6,'fenetre',{c:g});K.baie(F,F.l/2,11.4,.75,1.2,'fenetre',{c:g});for(let k=0;k<4;k++){K.baie(G,G.l*(k+.5)/4,.9,1.1,2,'fenetre',{c:g});K.baie(G,G.l*(k+.5)/4,4.9,1,1.6,'fenetre',{c:g});}K.chem(r.p(3,14),12,16.4,1.2,.8,.2);}
   /* façade sud, tour d'escalier */{const F=K.face(M[1],M[2]);for(let k=0;k<6;k++){K.baie(F,F.l*(k+.5)/6,.8,1.2,2.2,'fenetre',{c:g});K.lucarne(F,F.l*(k+.5)/6,7.4,1.1,1.1,1.8);}const S=r.rect(17,21.6,-2.4,2.2);K.murs(S,-2,13.4,'schiste',W);const c=K.c4(S);K.toit(S,13.4,[c],19.4,{deb:.35});for(const h of [2,6,10])K.baie(K.face(S[1],S[2]),2.3,h,.8,1.7,'fenetre',{c:g});}
   K.sol(r.p(19,19),13,'gravier',1.5);}},
};
/* toutes les pièces d'un monument réunies par matière : une douzaine d'appels de dessin au lieu de plusieurs centaines */
function fond(g){const B=new Map(),out=new T3.Group();g.updateMatrixWorld(true);const nm=new T3.Matrix3(),v=new T3.Vector3();
  g.children.slice().forEach(m=>{if(m.material.vertexColors){out.add(m);return;}const ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry,k=m.material.uuid+(m.castShadow?1:0);let b=B.get(k);if(!b)B.set(k,b={m:m.material,s:m.castShadow,p:[],n:[],u:[]});nm.getNormalMatrix(m.matrixWorld);const P=ge.attributes.position,N=ge.attributes.normal,U=ge.attributes.uv;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z);b.u.push(U?U.getX(i):0,U?U.getY(i):0);}m.geometry.dispose();});
  B.forEach(b=>{const ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute(b.p,3));ge.setAttribute('normal',new T3.Float32BufferAttribute(b.n,3));ge.setAttribute('uv',new T3.Float32BufferAttribute(b.u,2));const q=new T3.Mesh(ge,b.m);q.castShadow=b.s;q.receiveShadow=true;out.add(q);});return out;}
return {R,init(three,c){T3=three;ctx=c;V='?v='+(c.v||1);ld=new T3.TextureLoader();},build(id,q){const r=R[id],g=new T3.Group();r.f(Kit(g,ctx.z(q||r)));return fond(g);}};
})();
