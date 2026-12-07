/* ---------- Ode Land : parc d'attractions pour rire, caché hors de la commune ---------- */
const PARK={x:-6900,y:6375,R:340};let park=null,ride=null,parkT=0;
function pkCanvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
function stripeTex(a,b,n){return pkCanvas(256,64,(x,w,h)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;x.fillRect(i*w/n,0,w/n+1,h);}});}
function buildPark(){
  if(park){scene.remove(park);park.traverse(m=>{if(m.geometry)m.geometry.dispose();});park=null;}
  const g=G();if(PARK.x<g.x0+400||PARK.x>g.x0+g.W-400||PARK.y<g.y0+400||PARK.y>g.y0+g.H-400)return;
  park=new THREE.Group();park.userData={};scene.add(park);
  const C=PARK,gy=(dx,dy)=>Y(C.x+dx,C.y+dy),W=(dx,dy,h)=>new THREE.Vector3(C.x+dx,gy(dx,dy)+h,-(C.y+dy));
  const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const add=(geo,mat,dx,dy,h,par)=>{const m=new THREE.Mesh(geo,mat);m.position.copy(W(dx,dy,h));m.castShadow=true;(par||park).add(m);return m;};
  /* esplanade drapée sur le relief */
  const S=2*C.R+60,plaza=new THREE.PlaneGeometry(S,S,Math.round(S/12),Math.round(S/12));plaza.rotateX(-Math.PI/2);plaza.translate(C.x,0,-C.y);
  const pp=plaza.attributes.position;for(let i=0;i<pp.count;i++)pp.setY(i,Y(pp.getX(i),-pp.getZ(i))+0.25);plaza.computeVertexNormals();
  const ptex=pkCanvas(1024,1024,(x,w,h)=>{const c=w/2,k=w/S;x.fillStyle='#e8d6ae';x.beginPath();x.arc(c,c,C.R*k,0,7);x.fill();
    x.strokeStyle='#d9c08c';x.lineWidth=14;for(let a=0;a<8;a++){x.beginPath();x.moveTo(c,c);x.lineTo(c+Math.cos(a*Math.PI/4)*C.R*k,c+Math.sin(a*Math.PI/4)*C.R*k);x.stroke();}
    x.beginPath();x.arc(c,c,C.R*0.55*k,0,7);x.stroke();
    const lawn=[[-180,-150,60],[170,170,55],[-60,220,40],[220,-200,45],[-250,80,40],[0,0,22]];for(const [a,b,r] of lawn){x.fillStyle='#7cbf5a';x.beginPath();x.arc(c+a*k,c-b*k,r*k,0,7);x.fill();
      for(let f=0;f<40;f++){x.fillStyle=['#ff4d6d','#ffd23f','#ffffff','#b15cff'][f%4];const q=Math.random()*6.28,d=Math.random()*r*0.9;x.fillRect(c+(a+Math.cos(q)*d)*k,c-(b+Math.sin(q)*d)*k,3,3);}}});
  const pm=new THREE.Mesh(plaza,new THREE.MeshLambertMaterial({map:ptex,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));pm.receiveShadow=true;park.add(pm);
  /* montagnes russes géantes */
  const P=[[255,-110,4],[215,-185,4],[150,-245,70],[80,-285,220],[15,-305,400],[-45,-300,520],[-95,-285,530],[-150,-250,330],[-200,-200,90],[-250,-110,18],[-275,0,150],[-255,120,260],[-185,205,120],[-95,250,25],[0,245,190],[85,215,90],[150,165,20],[210,105,110],[262,35,45],[280,-40,12]];
  const curve=new THREE.CatmullRomCurve3(P.map(p=>W(p[0],p[1],p[2])),true,'centripetal');const N=1600,sp=curve.getSpacedPoints(N);sp.pop();
  const up=new THREE.Vector3(0,1,0),L=[],Rr=[],Sp=[];let top=0;
  for(let i=0;i<N;i++){const p=sp[i],q=sp[(i+1)%N],t=q.clone().sub(p).normalize(),s=new THREE.Vector3().crossVectors(t,up).normalize();
    L.push(p.clone().addScaledVector(s,0.85));Rr.push(p.clone().addScaledVector(s,-0.85));Sp.push(p.clone().addScaledVector(up,-0.7));if(p.y>sp[top].y)top=i;}
  const tube=(pts,r,mat)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),N,r,6,true),mat);m.castShadow=true;park.add(m);};
  const red=lam(0xd62828),white=lam(0xf4f4f4);tube(L,0.22,red);tube(Rr,0.22,red);tube(Sp,0.42,lam(0x2b2d42));
  const sup=[];for(let i=0;i<N;i+=7){const p=sp[i],gh=Y(p.x,-p.z);if(p.y-gh>3)sup.push([p.x,gh,p.z,p.y-0.9-gh]);}
  const sg=new THREE.CylinderGeometry(0.35,0.55,1,6);sg.translate(0,0.5,0);const si=new THREE.InstancedMesh(sg,white,sup.length),mx=new THREE.Matrix4();
  sup.forEach((s,i)=>{const k=1+s[3]/160;mx.makeScale(k,s[3],k);mx.setPosition(s[0],s[1],s[2]);si.setMatrixAt(i,mx);});si.castShadow=true;park.add(si);
  const train=new THREE.Group(),cols=[0xffbe0b,0x3a86ff,0xff006e,0x8338ec,0x06d6a0];
  for(let k=0;k<5;k++){const car=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.1,3.2),lam(cols[k]));b.position.y=0.4;car.add(b);
    for(const z of [-0.7,0.7]){const s=new THREE.Mesh(new THREE.BoxGeometry(1.9,0.9,0.25),lam(0x222222));s.position.set(0,1.2,z);car.add(s);}train.add(car);}
  park.add(train);park.userData.co={curve,sp,N,top,len:curve.getLength(),u:0,train};
  /* station */
  const st=W(262,-75,0);const stBox=new THREE.Mesh(new THREE.BoxGeometry(14,0.6,40),lam(0x8d6e63));stBox.position.set(st.x,Math.max(st.y,sp[0].y-1.4),st.z);park.add(stBox);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(16,0.5,44),new THREE.MeshLambertMaterial({map:stripeTex('#ff006e','#ffffff',10)}));roof.position.set(st.x,stBox.position.y+7,st.z);park.add(roof);
  /* grande roue */
  const wc=W(-60,70,72),wheel=new THREE.Group();wheel.position.copy(wc);park.add(wheel);
  for(const z of [-3,3]){const rim=new THREE.Mesh(new THREE.TorusGeometry(62,0.7,8,120),lam(0xffffff));rim.position.z=z;wheel.add(rim);}
  const cabs=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,sp2=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.25,62,5),lam(0xdddddd));sp2.position.set(Math.cos(a)*31,Math.sin(a)*31,0);sp2.rotation.z=a-Math.PI/2;wheel.add(sp2);
    const cab=new THREE.Group(),cb=new THREE.Mesh(new THREE.BoxGeometry(3.2,3,3.2),lam([0xff006e,0xffbe0b,0x3a86ff,0x06d6a0][i%4]));cb.position.y=-2.6;cab.add(cb);
    const cr=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.4,4),lam(0xffffff));cr.position.y=-0.6;cr.rotation.y=Math.PI/4;cab.add(cr);cab.position.set(Math.cos(a)*62,Math.sin(a)*62,0);wheel.add(cab);cabs.push(cab);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(3,3,8,16),lam(0x2b2d42));hub.rotation.x=Math.PI/2;wheel.add(hub);
  for(const [dx,dz] of [[-38,-8],[38,-8],[-38,8],[38,8]]){const base=W(-60+dx,70,0);base.z+=dz;const v=wc.clone().sub(base),leg=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.4,v.length(),8),lam(0xeeeeee));
    leg.position.copy(base).addScaledVector(v,0.5);leg.quaternion.setFromUnitVectors(up,v.clone().normalize());park.add(leg);}
  park.userData.wheel={wheel,cabs};
  /* carrousel */
  const cc=W(135,60,0),car=new THREE.Group();car.position.copy(cc);park.add(car);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(15,15.5,1.2,32),lam(0xfff1d0));base.position.y=0.6;car.add(base);
  const can=new THREE.Mesh(new THREE.ConeGeometry(17,8,32,1,true),new THREE.MeshLambertMaterial({map:stripeTex('#e63946','#ffffff',16),side:THREE.DoubleSide}));can.position.y=13;car.add(can);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,9,12),lam(0xffd166));pole.position.y=5;car.add(pole);
  const horses=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,h=new THREE.Group(),bd=new THREE.Mesh(new THREE.BoxGeometry(2.4,1,0.8),lam([0xffffff,0x8d6e63,0x222222][i%3]));h.add(bd);
    const hd=new THREE.Mesh(new THREE.BoxGeometry(0.7,1.2,0.6),bd.material);hd.position.set(1.2,0.6,0);h.add(hd);const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,8,5),lam(0xffd166));pl.position.y=2.5;h.add(pl);
    h.position.set(Math.cos(a)*11,3,Math.sin(a)*11);h.rotation.y=-a;car.add(h);horses.push(h);}
  park.userData.car={car,horses};
  /* tour de chute */
  const tc=W(60,-120,0),tower=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3.4,140,16),lam(0x3a86ff));tower.position.set(tc.x,tc.y+70,tc.z);park.add(tower);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(5,16,10),lam(0xffbe0b));cap.position.set(tc.x,tc.y+142,tc.z);park.add(cap);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5,1.2,8,24),lam(0xff006e));ring.rotation.x=Math.PI/2;ring.position.set(tc.x,tc.y+5,tc.z);park.add(ring);park.userData.drop={ring,y0:tc.y+5};
  /* chaises volantes */
  const cw=W(-150,-70,0),sw=new THREE.Group();sw.position.copy(cw);park.add(sw);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(1,1.4,22,10),lam(0x06d6a0));mast.position.y=11;sw.add(mast);
  const topp=new THREE.Group();topp.position.y=22;sw.add(topp);const umb=new THREE.Mesh(new THREE.ConeGeometry(9,4,24),new THREE.MeshLambertMaterial({map:stripeTex('#8338ec','#ffffff',12)}));umb.position.y=2;topp.add(umb);
  const swings=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2,pv=new THREE.Group();pv.position.set(Math.cos(a)*8,0,Math.sin(a)*8);pv.rotation.y=-a;topp.add(pv);
    const arm=new THREE.Group();pv.add(arm);const ch=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,10,4),lam(0x999999));ch.position.y=-5;arm.add(ch);
    const seat=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.3,0.9),lam([0xff006e,0xffbe0b,0x3a86ff][i%3]));seat.position.y=-10;arm.add(seat);swings.push(arm);}
  park.userData.sw={topp,swings};
  /* entrée avec enseigne */
  const gx=C.R-10,gc=W(gx,0,0);for(const dz of [-14,14]){const t=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.6,18,12),lam(0xffbe0b));t.position.set(gc.x,gc.y+9,gc.z+dz);park.add(t);
    const k=new THREE.Mesh(new THREE.ConeGeometry(3.2,6,12),lam(0xff006e));k.position.set(gc.x,gc.y+21,gc.z+dz);park.add(k);}
  const signT=pkCanvas(1024,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#ff006e');gr.addColorStop(.5,'#8338ec');gr.addColorStop(1,'#3a86ff');x.fillStyle=gr;x.fillRect(0,0,w,h);
    x.fillStyle='#ffbe0b';x.font='900 130px Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle='#2b2d42';x.strokeText('ODE LAND',w/2,h/2+6);x.fillText('ODE LAND',w/2,h/2+6);});
  const sign=new THREE.Mesh(new THREE.BoxGeometry(1.2,8,30),[lam(0xffffff,{map:signT}),lam(0xffffff,{map:signT}),lam(0x2b2d42),lam(0x2b2d42),lam(0x2b2d42),lam(0x2b2d42)]);sign.position.set(gc.x,gc.y+15,gc.z);park.add(sign);
  /* kiosques, ballons, fanions */
  const kio=[[60,40],[-20,-60],[200,-20],[-120,160],[40,180],[-220,-20],[120,-200],[-60,-180]];
  kio.forEach(([a,b],i)=>{const base=add(new THREE.CylinderGeometry(2.5,2.5,3,10),lam(0xffffff),a,b,1.5);const r=new THREE.Mesh(new THREE.ConeGeometry(3.6,2.6,12),new THREE.MeshLambertMaterial({map:stripeTex(['#ff006e','#3a86ff','#06d6a0','#ffbe0b'][i%4],'#ffffff',10)}));r.position.copy(base.position);r.position.y+=2.8;park.add(r);});
  const bc=[0xff006e,0xffbe0b,0x3a86ff,0x06d6a0,0x8338ec];for(let i=0;i<14;i++){const a=i*0.9,d=6+i%3*2;add(new THREE.SphereGeometry(0.9,10,8),lam(bc[i%5]),gx-12+Math.cos(a)*d*0.4,Math.sin(a)*d,7+i%4*1.2);}
}
function stepPark(dt){if(!park)return;parkT+=dt;const u=park.userData,t=parkT;
  u.wheel.wheel.rotation.z=t*0.06;for(const c of u.wheel.cabs)c.rotation.z=-u.wheel.wheel.rotation.z;
  u.car.car.rotation.y=t*0.5;u.car.horses.forEach((h,i)=>h.position.y=3+Math.sin(t*2+i)*0.6);
  const ph=t%22,dy=ph<15?ph/15*125:ph<17?125:ph<19?125*(1-((ph-17)/2)**2):0;u.drop.ring.position.y=u.drop.y0+Math.max(0,dy);
  u.sw.topp.rotation.y=-t*1.1;for(const a of u.sw.swings)a.rotation.z=0.75;
  const co=u.co,pos=co.u*co.N,i=Math.floor(pos)%co.N,y=co.sp[i].y,ytop=co.sp[co.top].y;
  let v=co.u*co.N<co.top?13:Math.sqrt(Math.max(110,2*9.81*(ytop+4-y)));if(co.u>0.965)v=Math.min(v,9);co.u=(co.u+v*dt/co.len)%1;
  co.train.children.forEach((car,k)=>{const uu=((co.u-k*3.6/co.len)%1+1)%1,p=co.curve.getPointAt(uu),q=co.curve.getPointAt((uu+0.0015)%1);car.position.copy(p);car.lookAt(q);});
  if(ride){const p=co.curve.getPointAt(co.u),q=co.curve.getPointAt((co.u+0.006)%1);camera.position.copy(p).add(new THREE.Vector3(0,2.4,0));camera.lookAt(q.x,q.y+1.6,q.z);
    ride.t+=dt;$('#rideSp').textContent=Math.round(v*3.6)+' km/h · '+Math.round(p.y-Y(p.x,-p.z))+' m';if(ride.t>3&&co.u<0.02)rideStop();}}
function parkNear(){if(!park)return false;if(mode==='air'){const t=controls.target;return Math.hypot(t.x-PARK.x,-t.z-PARK.y)<700&&camera.position.distanceTo(t)<3000;}return Math.hypot(veh.x-PARK.x,veh.y-PARK.y)<520;}
function rideStart(){if(!park||ride)return;ride={prev:mode,t:0};park.userData.co.u=0.002;if(mode==='air')controls.enabled=false;document.body.classList.add('riding');$('#info').style.display='none';$('#ride').style.display='none';$('#rideBar').style.display='flex';}
function rideStop(){if(!ride)return;const prev=ride.prev;ride=null;document.body.classList.remove('riding');$('#rideBar').style.display='none';controls.enabled=true;
  const p=W2(PARK.x+262,PARK.y-60);if(prev==='air'){controls.target.set(p[0],Y(p[0],p[1]),-p[1]);camera.position.set(p[0]+260,Y(p[0],p[1])+220,-p[1]+260);controls.update();}else setMode(prev,[p[0]+18,p[1],Math.PI/2]);}
function W2(x,y){return [x,y];}
function showPark(){card(`<span class="tag">Pour rire 🎡</span><h2>Ode Land</h2><p>Le parc d'attractions secret de Sainte-Ode : des montagnes russes qui frôlent les nuages, une grande roue, un carrousel, une tour de chute et des chaises volantes. Bon, il n'existe pas vraiment… mais ici, tout est permis !</p>
  <div class="acts"><button class="btn go1" data-a="ride">🎢 Faire un tour de montagnes russes</button><button class="btn" data-a="walk">🚶 Visiter à pied</button></div>`);
  $('#info').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(b.dataset.a==='ride')rideStart();else{stopGuide();setMode('walk',[PARK.x+PARK.R+20,PARK.y,Math.PI/2]);$('#info').style.display='none';}});}
