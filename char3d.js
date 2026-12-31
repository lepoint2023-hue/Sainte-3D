/* Sherman M4A3 (75 mm) détaillé, en mètres, avant vers -z ; chargé seulement à l'étape du Barracuda.
   CHAR3D(THREE,mat,{nom,trou}) rend un groupe ; mat = peinture usée, boue et neige calculées au pixel (tankMat) */
window.CHAR3D=function(T,mat,o){o=o||{};
  const geo=()=>{if(CHAR3D.g)return CHAR3D.g;const P=[],N=[],C=[],K=5,c=new T.Color(),BD=0x4d5333,DK=0x26241f,AC=0x5a564c,WH=0x3c4128,BO=0x5b4630;
    const M=(x,y,z,rx,ry,rz,s)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),s||new T.Vector3(1,1,1));
    const add=(ge,col,m)=>{const q=ge.index?ge.toNonIndexed():ge;if(m)q.applyMatrix4(m);const a=q.attributes.position,n=q.attributes.normal;for(let i=0;i<a.count;i++){P.push(a.getX(i)*K,a.getY(i)*K,a.getZ(i)*K);N.push(n.getX(i),n.getY(i),n.getZ(i));c.setHex(col);C.push(c.r,c.g,c.b);}};
    const box=(w,h,l,x,y,z,col,rx,ry,rz)=>add(new T.BoxGeometry(w,h,l),col,M(x,y,z,rx,ry,rz));
    const cyl=(r,l,x,y,z,col,n,ax,r2)=>add(new T.CylinderGeometry(r2===undefined?r:r2,r,l,n||16),col,ax==='x'?M(x,y,z,0,0,Math.PI/2):ax==='z'?M(x,y,z,-Math.PI/2):M(x,y,z));
    const tor=(R,r,x,y,z,col,ax,arc)=>add(new T.TorusGeometry(R,r,8,20,arc||Math.PI*2),col,ax==='x'?M(x,y,z,0,Math.PI/2):ax==='y'?M(x,y,z,Math.PI/2):M(x,y,z));
    const sph=(r,x,y,z,col,s)=>add(new T.SphereGeometry(r,20,12),col,M(x,y,z,0,0,0,s));
    const prof=(pts,w,x,col)=>{const s=new T.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));const e=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});e.translate(0,0,-w/2);e.rotateY(Math.PI/2);add(e,col,M(x,0,0));};
    const tube=(p,r,col)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),p.length*7,r,6),col);
    /* ---- trains de roulement ---- */
    /* chemin de la chenille : barbotin avant haut, galets au sol, poulie arrière */
    const W=[[-2.42,.74,.36],[-1.72,.29,.29],[1.72,.29,.29],[2.36,.62,.33]],way=[];{const L=W.length,seg=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),t=Math.atan2(dy,dx),k=Math.acos(Math.max(-1,Math.min(1,(a[2]-b[2])/d)));return t-k;};
      for(let i=0;i<L;i++){const a=W[i],b=W[(i+1)%L],p=W[(i+L-1)%L];let a0=seg(p,a),a1=seg(a,b);while(a1<a0-1e-6)a1+=Math.PI*2;const n=Math.max(2,Math.round((a1-a0)/.12));for(let k=0;k<=n;k++){const u=a0+(a1-a0)*k/n;way.push([a[0]+Math.cos(u)*a[2],a[1]+Math.sin(u)*a[2]]);}}way.push(way[0]);}
    const cum=[0];for(let i=1;i<way.length;i++)cum.push(cum[i-1]+Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]));
    const at=d=>{let i=1;while(i<cum.length-1&&cum[i]<d)i++;const f=(d-cum[i-1])/Math.max(1e-6,cum[i]-cum[i-1]),a=way[i-1],b=way[i];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])];};
    const nP=79,TL=cum[cum.length-1];
    for(const s of [-1,1]){const x=s*1.06;
      for(let i=0;i<nP;i++){const [z,y,an]=at(TL*(i+.5)/nP),rx=-an,nx=Math.sin(an),ny=-Math.cos(an);/* extérieur */
        const Q=(d)=>[y+ny*d,z+nx*d];let q=Q(.02);box(.42,.045,TL/nP*.86,x,q[0],q[1],DK,rx);q=Q(.055);box(.40,.03,.035,x,q[0],q[1],0x3a362e,rx);for(const e of [-1,1]){box(.12,.028,.03,x+e*.12,q[0],q[1],0x3a362e,rx,e*.5);q=Q(.0);box(.045,.07,.11,x+e*.225,q[0],q[1],AC,rx);q=Q(.055);}
        q=Q(-.05);box(.05,.09,.05,x-s*.225,q[0],q[1],AC,rx);}
      /* bogies : support, ressorts en volute, bras, deux galets, rouleau porteur */
      for(const z of [-1.42,0,1.42]){box(.30,.44,.36,x-s*.02,.70,z,WH);box(.34,.09,.52,x,.93,z,WH);for(const d of [-.09,.09]){cyl(.075,.24,x+s*.13,.62,z+d,0x2e2f22,12,null,.05);}
        for(const d of [-1,1]){box(.11,.12,.42,x+s*.17,.42,z+d*.20,WH,d*.42);box(.11,.12,.42,x-s*.17,.42,z+d*.20,WH,d*.42);
          const wz=z+d*.36;cyl(.25,.21,x,.31,wz,0x1d1c1a,28,'x');cyl(.205,.225,x,.31,wz,WH,24,'x');cyl(.15,.24,x,.31,wz,0x34381f,20,'x');cyl(.07,.28,x,.31,wz,BD,14,'x');for(let k=0;k<6;k++){const u=k*Math.PI/3;box(.24,.035,.12,x,.31+Math.sin(u)*.12,wz+Math.cos(u)*.12,WH,-u);cyl(.011,.29,x,.31+Math.sin(u+.5)*.045,wz+Math.cos(u+.5)*.045,AC,6,'x');}}
        cyl(.085,.34,x,1.02,z+.20,WH,16,'x');box(.05,.17,.09,x+s*.10,.98,z+.12,WH);}
      /* barbotin denté */for(const d of [-.15,.15]){cyl(.335,.03,x+d,.74,-2.42,AC,26,'x');for(let k=0;k<13;k++){const u=k*Math.PI*2/13;box(.03,.07,.075,x+d,.74+Math.sin(u)*.35,-2.42+Math.cos(u)*.35,AC,-u);}}cyl(.2,.3,x,.74,-2.42,WH,20,'x');cyl(.11,.40,x,.74,-2.42,BD,16,'x');for(let k=0;k<8;k++){const u=k*Math.PI/4;cyl(.016,.345,x,.74+Math.sin(u)*.25,-2.42+Math.cos(u)*.25,0x6d6a5e,6,'x');}
      /* poulie de tension */cyl(.30,.05,x-.11,.62,2.36,WH,26,'x');cyl(.30,.05,x+.11,.62,2.36,WH,26,'x');cyl(.09,.36,x,.62,2.36,BD,14,'x');for(let k=0;k<6;k++){const u=k*Math.PI/3;box(.2,.05,.24,x,.62+Math.sin(u)*.17,2.36+Math.cos(u)*.17,WH,-u);}}
    /* ---- caisse ---- */
    prof([[2.55,.42],[2.86,.70],[2.80,1.02],[-2.52,1.12],[-2.72,.80],[-2.55,.46],[-2.1,.38],[2.1,.38]],1.66,0,BD);
    prof([[2.70,1.06],[1.72,1.78],[1.05,1.86],[-2.36,1.72],[-2.60,1.10]],2.60,0,BD);
    /* carter de transmission en trois pièces boulonnées */cyl(.44,1.64,0,.84,-2.44,BD,28,'x');for(const x of [-.82,-.28,.28,.82]){tor(.455,.026,x,.84,-2.44,0x464c2e,'x');for(let k=0;k<9;k++){const u=Math.PI*.62+k*.20;for(const e of [-.05,.05])cyl(.017,.03,x+e,.84+Math.sin(u)*.463,-2.44+Math.cos(u)*.463,0x6c6a57,6,'x');}}
    for(let i=0;i<15;i++)cyl(.018,.03,-.77+i*.11,1.245,-2.60,0x6c6a57,6);box(1.66,.03,.08,0,1.232,-2.60,BD);
    /* garde-boue et jupes */for(const s of [-1,1]){box(.46,.03,.62,s*1.07,1.20,-2.42,BD,.12);box(.46,.03,5.0,s*1.07,1.115,.15,BD);box(.02,.10,4.9,s*1.30,1.11,.15,BD);for(let i=0;i<14;i++)cyl(.012,.02,s*1.312,1.12,-2.2+i*.36,0x6c6a57,6,'x');}
    /* glacis : 47° ; trappes, périscopes, mitrailleuse, phares et protections, anneaux */const G=(y)=>-1.72-(1.78-y)*.98/.72;
    for(const s of [-1,1]){cyl(.27,.055,s*.60,1.835,-1.32,BD,24);tor(.27,.018,s*.60,1.86,-1.32,0x41472a,'y');box(.20,.075,.13,s*.60,1.90,-1.40,0x41472a);box(.15,.04,.02,s*.60,1.905,-1.47,0x10151a);box(.10,.03,.24,s*.60,1.88,-1.18,AC);
      cyl(.075,.09,s*.96,1.44,G(1.44)-.10,0x34381f,18,'z');cyl(.063,.02,s*.96,1.44,G(1.44)-.15,0xcfcab0,18,'z');for(const e of [-.12,.12])tube([[s*.96+e,1.30,G(1.30)],[s*.96+e,1.40,G(1.30)-.17],[s*.96+e,1.60,G(1.50)-.13],[s*.96+e,1.62,G(1.62)]],.013,BD);tube([[s*.96-.12,1.56,G(1.50)-.13],[s*.96+.12,1.56,G(1.50)-.13]],.013,BD);
      tor(.065,.022,s*.62,.66,-2.90,AC,'x');box(.06,.12,.12,s*.62,.70,-2.84,BD);tor(.05,.018,s*.35,1.62,G(1.62)-.03,AC,'x');}
    sph(.15,.60,1.46,G(1.46)-.02,BD);sph(.09,.60,1.46,G(1.46)-.13,0x3a3f28);cyl(.024,.36,.60,1.47,G(1.46)-.34,DK,12,'z');cyl(.034,.20,.60,1.47,G(1.46)-.26,0x2c2b26,12,'z');
    /* maillons de rechange sur le glacis */for(let i=0;i<5;i++){const y=1.36,z=G(y)-.05;box(.13,.36,.05,-.32+i*.145,y+.05,z+.02,0x3b352b,-.94);box(.12,.03,.03,-.32+i*.145,y+.05,z-.02,0x57503f,-.94);}
    /* soudures */for(const s of [-1,1])tube([[s*1.29,1.10,G(1.10)],[s*1.29,1.44,G(1.44)],[s*1.29,1.77,-1.73],[s*1.29,1.855,-1.05]],.014,0x565c3a);
    /* plage arrière : grilles, trappes, outils, câble */box(1.5,.05,1.15,0,1.785,1.52,BD,.04);for(let i=0;i<13;i++)box(1.36,.03,.028,0,1.82,1.02+i*.085,0x2b2d1f,.04);box(.04,.05,1.1,0,1.83,1.52,BD,.04);for(const s of [-1,1]){tor(.055,.013,s*.45,1.84,1.52,AC,'x',Math.PI);cyl(.09,.05,s*1.02,1.80,.95,BD,16);cyl(.07,.06,s*1.02,1.80,1.35,BD,16);}
    box(.05,.035,1.05,-1.18,1.79,.55,BO,.03);box(.20,.03,.26,-1.18,1.80,1.18,AC,.03);box(.04,.035,.85,-1.06,1.80,-.05,BO,.03);box(.16,.04,.10,-1.02,1.80,-.46,AC,.03);cyl(.016,1.3,1.20,1.80,.55,AC,8,'z');
    tube([[1.10,1.80,-.9],[1.24,1.80,-.1],[1.20,1.79,1.0],[1.05,1.77,2.0],[.3,1.77,2.26],[-.7,1.77,2.24],[-1.05,1.77,1.8]],.022,0x4d4a42);
    /* arrière : porte moteur, échappements, bidons, paquetage */box(1.3,.50,.04,0,1.36,2.585,BD,-.38);for(const s of [-1,1]){cyl(.055,.30,s*.38,1.02,2.72,0x3d2f24,14,'z');box(.19,.42,.32,s*.62,1.98,2.16,0x474d2f);box(.03,.36,.24,s*.725,1.98,2.16,0x3b4128);box(.10,.05,.06,s*.62,2.21,2.16,0x3b4128);cyl(.035,.03,s*1.12,1.52,2.56,0x7a1f18,10,'z');tor(.065,.022,s*.62,.78,2.90,AC,'x');}
    for(const [x,w,r,cl] of [[-.12,.95,.15,0x6e6848],[.18,.7,.13,0x5d5a41]]){cyl(r,w,x,1.98+(r<.14?.22:0),2.18,cl,14,'x');for(const e of [-.3,.3])tor(r+.008,.012,x+e*w,1.98+(r<.14?.22:0),2.18,0x2f2a1e,'x');}
    /* ---- tourelle coulée ---- */
    {const pr=[[1.02,0],[1.06,.08],[1.05,.24],[.98,.42],[.84,.56],[.60,.64],[0,.67]],R=[],n=40,vz=[],ix=[];for(let j=0;j<pr.length;j++)for(let i=0;i<=n;i++){const u=i/n*Math.PI*2,cx=Math.sin(u),cz=Math.cos(u),k=cz>0?1+.34*Math.pow(cz,3):1+.10*Math.pow(-cz,2);R.push(cx*pr[j][0]*(1-.05*Math.max(0,cz)),pr[j][1]*(1-.05*Math.max(0,-cz)),cz*pr[j][0]*k);}
      for(let j=0;j<pr.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1);}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(R,3));e.setIndex(ix);e.computeVertexNormals();add(e,BD,M(0,1.93,.05));}
    cyl(.99,.10,0,1.885,.05,0x3d4328,36);
    /* masque, canon de 75 et sa mitrailleuse */box(1.02,.50,.20,0,2.20,-.98,BD);for(const s of [-1,1])cyl(.25,.20,s*.51,2.20,-.98,BD,18,'z');cyl(.23,.26,0,2.20,-1.14,BD,24,'z',.17);cyl(.105,.55,0,2.20,-1.45,BD,20,'z',.09);cyl(.078,1.45,0,2.20,-2.28,0x454b2c,20,'z',.068);cyl(.074,.05,0,2.20,-3.0,0x3b4027,20,'z');cyl(.040,.02,0,2.20,-3.03,0x070707,16,'z');cyl(.020,.22,.32,2.22,-1.17,DK,10,'z');cyl(.028,.03,-.33,2.27,-1.09,0x11161a,12,'z');for(const [x,y] of [[-.42,2.38],[.42,2.38],[-.42,2.02],[.42,2.02]])cyl(.024,.03,x,y,-1.09,0x6c6a57,6,'z');
    /* trappe du chef, tourelleau, périscopes, trappe du chargeur */cyl(.37,.13,.40,2.60,.28,BD,28);tor(.36,.03,.40,2.665,.28,0x41472a,'y');for(const s of [-1,1])box(.33,.03,.60,.40+s*.18,2.69,.28,0x474d2f,0,0,s*.05);box(.15,.10,.12,.40,2.70,-.10,0x41472a);cyl(.25,.05,-.42,2.585,.22,BD,24);box(.18,.09,.13,-.45,2.60,-.24,0x41472a);cyl(.07,.10,-.70,2.50,.40,BD,14);
    sph(.07,-1.02,2.20,.30,BD);cyl(.11,.05,-1.05,2.22,.32,BD,16,'x');for(const s of [-1,1])tor(.05,.016,s*.72,2.50,-.42,AC,'x');tor(.05,.016,0,2.44,1.18,AC,'x');
    /* mitrailleuse de 12,7 sur son pivot */cyl(.030,.34,.40,2.84,.58,DK,10);box(.10,.13,.62,.40,3.06,.45,0x25241f);cyl(.030,.46,.40,3.07,-.07,0x2d2b26,12,'z');cyl(.014,.62,.40,3.07,-.56,DK,10,'z');cyl(.024,.06,.40,3.07,-.87,DK,10,'z');for(const s of [-1,1])box(.02,.12,.03,.40+s*.05,3.05,.79,BO);box(.15,.17,.26,.25,3.02,.42,0x474d2f);for(let k=0;k<4;k++)tor(.032,.005,.40,3.07,.06-k*.09,0x15140f);
    /* antennes, paquetage de tourelle */tube([[-.60,2.42,1.05],[-.62,3.3,1.12],[-.70,4.3,1.35]],.009,DK);cyl(.035,.14,-.60,2.42,1.05,DK,10);box(.80,.28,.24,0,2.22,1.47,0x67623f,.12);for(const e of [-.25,.25])box(.03,.30,.26,e,2.22,1.475,0x2f2a1e,.12);
    const g=new T.BufferGeometry();for(const [n,a] of [['position',P],['normal',N],['color',C]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));g.computeBoundingBox();g.computeBoundingSphere();return CHAR3D.g=g;};
  const g=new T.Group(),m=new T.Mesh(geo(),mat);m.scale.setScalar(.2);m.castShadow=m.receiveShadow=true;g.add(m);
  /* étoile, nom et impacts, peints à plat */
  const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;return t;},use=(x,w,h,n)=>{x.globalCompositeOperation='destination-out';let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){x.globalAlpha=.25+r()*.6;x.beginPath();x.arc(r()*w,r()*h,r()*r()*w*.035,0,7);x.fill();}x.globalAlpha=1;x.globalCompositeOperation='source-over';};
  const pan=(t,w,h,x,y,z,rx,ry)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));p.position.set(x,y,z);p.rotation.set(rx||0,ry||0,0,'YXZ');p.receiveShadow=true;g.add(p);return p;};
  const et=tex(256,256,(x,w,h)=>{x.fillStyle='#d6d3c4';x.beginPath();for(let i=0;i<10;i++){const r=i%2?46:120,u=-Math.PI/2+i*Math.PI/5;x.lineTo(128+Math.cos(u)*r,128+Math.sin(u)*r);}x.fill();use(x,w,h,170);});
  pan(et,.52,.52,-1.306,1.45,.55,0,-Math.PI/2);pan(et,.52,.52,1.306,1.45,.55,0,Math.PI/2);
  if(o.nom){const nt=tex(512,96,(x,w,h)=>{x.fillStyle='#dcd9ca';x.font='700 76px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(o.nom,w/2,h/2+4,500);use(x,w,h,120);});pan(nt,1.25,.235,-1.306,1.45,-.50,0,-Math.PI/2);pan(nt,1.25,.235,1.306,1.45,-.50,0,Math.PI/2);}
  if(o.trou){const tr=tex(256,256,(x,w,h)=>{let q=x.createRadialGradient(128,128,14,128,128,126);q.addColorStop(0,'rgba(12,10,8,.95)');q.addColorStop(.35,'rgba(24,19,14,.72)');q.addColorStop(1,'rgba(30,24,18,0)');x.fillStyle=q;x.fillRect(0,0,w,h);x.strokeStyle='#8d867a';x.lineWidth=7;x.beginPath();for(let i=0;i<=22;i++){const u=i/22*Math.PI*2,r=27+Math.sin(i*2.7)*4;x.lineTo(128+Math.cos(u)*r,128+Math.sin(u)*r);}x.stroke();x.fillStyle='#030303';x.beginPath();x.arc(128,128,24,0,7);x.fill();});for(const [x,y,z,ry] of [[1.309,1.38,1.55,Math.PI/2],[-1.309,1.34,1.75,-Math.PI/2]])pan(tr,.62,.62,x,y,z,0,ry);}
  g.userData.dim=[1.28,2.55,0];return g;};
