/* DINEOS v50: realistic 3D festival posters.
   Real 3D objects (three.js) lit like a studio shot, with depth of field, glow, film grain and a metallic 3D headline.
   Drawn on the owner's phone. Nothing is uploaded. If 3D is not available the classic poster is used. */
(function(){
var W3=window,URL3='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',loading=null,R3=null,ENV=null,GLOWTX=null,RAYTX=null,bad=false;
function glOk(){try{var c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}}
function load(){if(window.THREE)return Promise.resolve();if(loading)return loading;
 loading=new Promise(function(ok,no){var s=document.createElement('script');s.src=URL3;s.onload=function(){ok()};s.onerror=function(){loading=null;no(new Error('3D engine could not load'))};document.head.appendChild(s)});return loading}
function ready(){return !!window.THREE&&!bad&&glOk()}
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- shared 3D helpers ---------- */
function renderer(w,h){var T=THREE;
 if(!R3){R3=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R3.outputEncoding=T.sRGBEncoding;R3.toneMapping=T.ACESFilmicToneMapping;R3.toneMappingExposure=.72;R3.setClearColor(0x000000,0)}
 R3.setPixelRatio(1);R3.setSize(w,h,false);return R3}
function envMap(r){var T=THREE;if(ENV)return ENV;
 var c=document.createElement('canvas');c.width=1024;c.height=512;var x=c.getContext('2d');
 var g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#8a6a46');g.addColorStop(.5,'#4a3624');g.addColorStop(1,'#1c1510');x.fillStyle=g;x.fillRect(0,0,1024,512);
 function box(X,Y,w,h,col,a){var gg=x.createRadialGradient(X,Y,0,X,Y,Math.max(w,h));gg.addColorStop(0,col.replace('A',a));gg.addColorStop(.6,col.replace('A',a*.8));gg.addColorStop(1,col.replace('A',0));x.fillStyle=gg;x.fillRect(X-w,Y-h,w*2,h*2)}
 box(220,150,150,60,'rgba(255,236,200,A)',.8);box(760,130,130,50,'rgba(255,214,160,A)',.7);box(512,60,220,26,'rgba(255,255,255,A)',.6);box(60,300,90,90,'rgba(255,170,90,A)',.6);box(960,300,90,90,'rgba(150,190,255,A)',.5);box(512,430,360,40,'rgba(255,180,100,A)',.35);
 var tx=new T.CanvasTexture(c);tx.mapping=T.EquirectangularReflectionMapping;tx.encoding=T.sRGBEncoding;
 var pm=new T.PMREMGenerator(r);ENV=pm.fromEquirectangular(tx).texture;pm.dispose();tx.dispose();return ENV}
function glowTex(){if(GLOWTX)return GLOWTX;var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.7)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);GLOWTX=new THREE.CanvasTexture(c);return GLOWTX}
function rayTex(){if(RAYTX)return RAYTX;var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d');x.translate(256,256);for(var i=0;i<36;i++){x.rotate(Math.PI*2/36);var g=x.createLinearGradient(0,0,0,-256);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(-5-(i%3)*3,0);x.lineTo(5+(i%3)*3,0);x.lineTo(0,-256+(i%2)*60);x.closePath();x.fill()}RAYTX=new THREE.CanvasTexture(c);return RAYTX}
function sprite(col,size,op,x,y,z,tex,blend){var T=THREE,m=new T.SpriteMaterial({map:tex||glowTex(),color:col,transparent:true,opacity:op==null?1:op,blending:blend===0?T.NormalBlending:T.AdditiveBlending,depthWrite:false}),s=new T.Sprite(m);s.scale.set(size,size,1);s.position.set(x||0,y||0,z||0);return s}
function M(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:0,envMapIntensity:1},o||{}))}
function MP(c,o){return new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.8},o||{}))}
function gold(o){return M(0xe3ab3c,Object.assign({emissive:0x3d2a08,metalness:1,roughness:.24,envMapIntensity:1.0},o||{}))}
function mesh(g,m,x,y,z){var o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);return o}
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(function(p){return new THREE.Vector2(p[0],p[1])}),seg||64)}
function heartShape(){var s=new THREE.Shape();s.moveTo(0,-1);s.bezierCurveTo(-.2,-.75,-1.1,-.25,-1.1,.35);s.bezierCurveTo(-1.1,.95,-.4,1.15,0,.7);s.bezierCurveTo(.4,1.15,1.1,.95,1.1,.35);s.bezierCurveTo(1.1,-.25,.2,-.75,0,-1);return s}
function bumpTex(r,col){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,128,128);for(var i=0;i<900;i++){var v=90+Math.floor(r()*80);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(r()*128,r()*128,1+r()*3,1+r()*3)}var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);return t}

/* marigold flower head: layered flattened spheres, faces the camera */
function marigold(s,col1,col2){var T=THREE,g=new T.Group(),a=M(col1,{roughness:.9,envMapIntensity:.35}),b=M(col2,{roughness:.9,envMapIntensity:.35}),i;
 for(i=0;i<8;i++){var an=i/8*Math.PI*2,p=mesh(new T.SphereGeometry(.26,10,8),a,Math.cos(an)*.36,Math.sin(an)*.36,0);p.scale.set(1,1,.55);g.add(p)}
 for(i=0;i<6;i++){var an2=i/6*Math.PI*2+.3,p2=mesh(new T.SphereGeometry(.22,10,8),b,Math.cos(an2)*.2,Math.sin(an2)*.2,.1);p2.scale.set(1,1,.6);g.add(p2)}
 g.add(mesh(new T.SphereGeometry(.2,12,10),M(0x8a3c05,{roughness:.9,envMapIntensity:.3}),0,0,.18));g.scale.setScalar(s||1);return g}

/* ---------- motif builders: each adds objects to scene S for a view w x h (world units, h = 10) ---------- */
var B={};
function diya(s,r,withLight){var T=THREE,g=new T.Group(),body=new T.Group();
 var cl=MP(0x9a3d15,{roughness:.55,clearcoat:.25,clearcoatRoughness:.5,bumpMap:bumpTex(r),bumpScale:1.2});
 var prof=[[0,0],[.5,0],[.95,.1],[1.3,.36],[1.48,.66],[1.5,.8],[1.36,.84],[1.2,.66],[.85,.52],[0,.48]];
 body.add(mesh(lathe(prof,72),cl));
 var sp=mesh(new T.SphereGeometry(.42,24,16),cl,1.42,.62,0);sp.scale.set(1.4,.75,.8);body.add(sp);
 var rim=mesh(new T.TorusGeometry(1.43,.06,10,72),gold({roughness:.3}),0,.8,0);rim.rotation.x=Math.PI/2;body.add(rim);
 var oil=mesh(new T.CircleGeometry(.84,40),new T.MeshBasicMaterial({color:0xe88a2a}),0,.5,0);oil.rotation.x=-Math.PI/2;body.add(oil);
 body.rotation.x=.42;g.add(body);
 var f=new T.Group();f.position.set(1.12,.86,.18);
 var wick=mesh(new T.CylinderGeometry(.04,.05,.28,8),M(0x2a1608),0,.12,0);f.add(wick);
 var fl=mesh(lathe([[0,0],[.15,.1],[.25,.38],[.21,.78],[.1,1.2],[0,1.55]],24),new T.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.96}),0,.22,0);f.add(fl);
 var fo=mesh(lathe([[0,0],[.26,.1],[.42,.42],[.34,.9],[.14,1.4],[0,1.8]],24),new T.MeshBasicMaterial({color:0xff9d2a,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}),0,.2,0);f.add(fo);
 f.add(sprite(0xff9a2e,3.2,.5,0,.85,.2));f.add(sprite(0xffe2a0,1.2,.75,0,.8,.3));
 if(withLight){var pl=new T.PointLight(0xff9a30,.45,8,2);pl.position.set(0,.9,.8);f.add(pl)}
 g.add(f);g.scale.setScalar(s);return g}
B.diya=function(S,w,h,r){var cfg=[[0,-2.5,.5,1.35,1],[-.29*w,-3.1,.9,1.0,0],[.29*w,-3.1,.9,1.0,0],[-.15*w,-1.2,-3,.8,0],[.15*w,-1.2,-3,.8,0]],i;
 cfg.forEach(function(c){var d=diya(c[3],r,c[4]);d.position.set(c[0],c[1],c[2]);d.rotation.y=(r()-.5)*.5;S.add(d)});
 for(i=0;i<16;i++){var m=marigold(.55+r()*.5,i%3?0xd45f00:0xe87a05,0xf2a516);m.position.set((r()-.5)*w*.9,-4+r()*1.3,-1+r()*3.5);m.rotation.set(-1+r()*.4,(r()-.5)*.8,r()*3);S.add(m)}
 for(i=0;i<34;i++)S.add(sprite(0xffd27a,.18+r()*.35,.4+r()*.5,(r()-.5)*w,-1+r()*5.5,-2+r()*3))};
B.mandala=function(S,w,h,r){var T=THREE,G=new T.Group();
 function petal(len,wid,dep){var s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(wid,len*.25,wid*.9,len*.8,0,len);s.bezierCurveTo(-wid*.9,len*.8,-wid,len*.25,0,0);return new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3,curveSegments:18})}
 var rings=[{n:14,R:3.5,len:1.7,wid:.62,m:gold()},{n:14,R:2.85,len:1.45,wid:.56,m:MP(0xf4ecd8,{roughness:.25,clearcoat:.8})},{n:12,R:2.15,len:1.25,wid:.52,m:gold({color:0xf0b84c})},{n:10,R:1.5,len:1.05,wid:.48,m:MP(0xb3122e,{roughness:.1})},{n:8,R:.9,len:.85,wid:.4,m:gold()}];
 rings.forEach(function(rg,k){var geo=petal(rg.len,rg.wid,.18);for(var i=0;i<rg.n;i++){var a=i/rg.n*Math.PI*2+k*.2,p=new T.Mesh(geo,rg.m);p.position.set(Math.cos(a)*rg.R,Math.sin(a)*rg.R,k*.22);p.rotation.z=a-Math.PI/2;G.add(p)}
  var t=mesh(new T.TorusGeometry(rg.R,.05,10,96),gold(),0,0,k*.22+.1);G.add(t)});
 G.add(mesh(new T.SphereGeometry(.55,32,24),MP(0xc2102e,{roughness:.05}),0,0,1.2));
 for(var i=0;i<24;i++){var a=i/24*Math.PI*2;G.add(mesh(new T.SphereGeometry(.11,16,12),MP(0xf8f1de,{roughness:.1}),Math.cos(a)*4.3,Math.sin(a)*4.3,.15))}
 G.rotation.x=-.55;G.position.y=-.2;G.scale.setScalar(.95);S.add(G);S.add(sprite(0xffc968,11,.4,0,0,-2))};
B.splash=function(S,w,h,r){var cols=[0xff2e88,0xffd91a,0x19d3c5,0x3b8bff,0xff7a1a,0x9b5cff,0x7ae82c],i,k;
 for(k=0;k<9;k++){var cx=(r()-.5)*w*.9,cy=(r()-.5)*h*.8,cz=-2+r()*3,col=cols[k%7];for(i=0;i<8;i++)S.add(sprite(col,2.0+r()*2.4,.3+r()*.25,cx+(r()-.5)*3,cy+(r()-.5)*2.6,cz+r(),null,0))}
 for(i=0;i<170;i++){var m=mesh(new THREE.SphereGeometry(.05+r()*.12,10,8),M(cols[Math.floor(r()*7)],{roughness:.9,emissive:0x111111}),(r()-.5)*w,(r()-.5)*h*.95,-2+r()*4);S.add(m)}
 for(i=0;i<140;i++)S.add(sprite(cols[Math.floor(r()*7)],.12+r()*.3,.5+r()*.5,(r()-.5)*w,(r()-.5)*h,-1+r()*4))};
B.moon=function(S,w,h,r){var T=THREE,R=3.3,dx=1.15,r2=2.85,pts=[],N=180,i;
 for(i=0;i<=N;i++){var t=i/N*Math.PI*2,x=R*Math.cos(t),y=R*Math.sin(t);if(Math.hypot(x-dx,y)>=r2)pts.push(new T.Vector2(x,y))}
 var inner=[];for(i=N;i>=0;i--){var t2=i/N*Math.PI*2,x2=dx+r2*Math.cos(t2),y2=r2*Math.sin(t2);if(Math.hypot(x2,y2)<R)inner.push(new T.Vector2(x2,y2))}
 var sh=new T.Shape(pts.concat(inner)),cr=mesh(new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:true,bevelThickness:.14,bevelSize:.12,bevelSegments:5,curveSegments:8}),gold({color:0xf6cf6a,emissive:0x4a3208,roughness:.2}),-1.2,.2,0);cr.rotation.z=.25;S.add(cr);
 function star5(R1,d){var s=new T.Shape();for(var k=0;k<10;k++){var a=k*Math.PI/5+Math.PI/2,q=k%2?R1*.42:R1;k?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2})}
 S.add(mesh(star5(.85,.3),gold({color:0xf6d070}),1.35,1.1,.2));
 for(i=0;i<10;i++){var st=mesh(star5(.14+r()*.22,.1),gold(),(r()-.5)*w,-4+r()*9,-2+r()*3);st.rotation.z=r()*3;S.add(st)}
 function lantern(x,len,sc){var g=new T.Group();g.add(mesh(new T.CylinderGeometry(.025,.025,len,6),gold(),0,len/2,0));
  var body=mesh(lathe([[0,-1.5],[.35,-1.45],[.75,-1],[.95,-.2],[.9,.5],[.55,1.0],[.28,1.2],[0,1.25]],40),M(0xd9741a,{emissive:0xff7a14,emissiveIntensity:.55,roughness:.35,transparent:true,opacity:.95}),0,0,0);g.add(body);
  for(var k=0;k<8;k++){var a=k/8*Math.PI*2,rib=mesh(new T.CylinderGeometry(.03,.03,2.6,6),gold(),Math.cos(a)*.93,-.15,Math.sin(a)*.93);rib.scale.set(1,1,1);g.add(rib)}
  g.add(mesh(new T.ConeGeometry(.5,.7,32),gold(),0,1.55,0));g.add(mesh(new T.ConeGeometry(.35,.5,32),gold(),0,-1.8,0).rotateX(Math.PI));g.add(mesh(new T.SphereGeometry(.12,12,10),gold(),0,-2.15,0));
  g.add(sprite(0xff9a30,4,.4,0,0,0));g.scale.setScalar(sc);g.position.set(x,5.3-len*sc+0,1);g.position.y=5.4-len*sc-1.4*sc;return g}
 S.add(lantern(-w*.36,1.6,.9));S.add(lantern(w*.36,2.4,.7));
 S.add(sprite(0xffe4a0,10,.35,-1,.3,-2))};
B.tree=function(S0,w,h,r){var T=THREE,i,S=new T.Group();S0.add(S);S.scale.setScalar(.84);S.position.y=-.55;tiers=[[2.8,2.6,-1.6],[2.2,2.4,.1],[1.5,2.2,1.7]];
 tiers.forEach(function(t,k){var g=new T.ConeGeometry(t[0],t[1],40,8,true),p=g.attributes.position;for(var v=0;v<p.count;v++){var x=p.getX(v),y=p.getY(v),z=p.getZ(v),a=Math.atan2(z,x),n=1+.07*Math.sin(a*14+y*5)+.05*Math.sin(a*29+k);p.setX(v,x*n);p.setZ(v,z*n)}g.computeVertexNormals();
  var m=mesh(g,M(k%2?0x0f5a28:0x0b4a20,{roughness:.9,side:T.DoubleSide,bumpMap:bumpTex(r),bumpScale:1.4}),0,t[2]-.3,0);S.add(m)});
 var cols=[0xd4152b,0xf2c14e,0xe8eef5,0x2d6cdf,0xd4152b,0xf2c14e];
 for(i=0;i<34;i++){var tt=tiers[i%3],ang=r()*Math.PI*2,hh=r(),rad=tt[0]*(1-hh)*.88,y=tt[2]-.3+(hh-.5)*tt[1];S.add(mesh(new T.SphereGeometry(.17+r()*.1,24,18),MP(cols[i%6],{roughness:.04,metalness:i%4===0?.8:0,clearcoat:1}),Math.cos(ang)*rad,y,Math.sin(ang)*rad+.1))}
 for(i=0;i<60;i++){var u=i/60,ang2=u*Math.PI*10,yy=-2.3+u*5.4,rad2=2.7*(1-u)+.15;S.add(mesh(new T.SphereGeometry(.06,8,8),new T.MeshBasicMaterial({color:i%2?0xfff1b0:0xffd27a}),Math.cos(ang2)*rad2,yy,Math.sin(ang2)*rad2+.15));S.add(sprite(0xffcc66,.7,.55,Math.cos(ang2)*rad2,yy,Math.sin(ang2)*rad2+.3))}
 var st=new T.Shape();for(var k=0;k<10;k++){var a=k*Math.PI/5+Math.PI/2,q=k%2?.28:.7;k?st.lineTo(Math.cos(a)*q,Math.sin(a)*q):st.moveTo(Math.cos(a)*q,Math.sin(a)*q)}
 S.add(mesh(new T.ExtrudeGeometry(st,{depth:.2,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2}),gold({color:0xf6d070}),0,4.35,-.1));S.add(sprite(0xffd27a,3,.7,0,4.4,.3));
 function gift(x,y,z,sz,col,rb){var g=new T.Group();g.add(mesh(new T.BoxGeometry(sz,sz*.8,sz),MP(col,{roughness:.35,clearcoat:.5})));g.add(mesh(new T.BoxGeometry(sz*1.02,sz*.82,sz*.16),gold({roughness:.3})));g.add(mesh(new T.BoxGeometry(sz*.16,sz*.82,sz*1.02),gold({roughness:.3})));
  var bow=mesh(new T.TorusGeometry(sz*.16,sz*.05,8,20),gold(),sz*.1,sz*.5,0);g.add(bow);var b2=bow.clone();b2.position.x=-sz*.1;g.add(b2);g.position.set(x,y,z);g.rotation.y=rb;return g}
 S.add(gift(-w*.2,-4.1,1.5,1.5,0xc4122c,.4));S.add(gift(w*.22,-4.2,1.2,1.3,0x1f5fbf,-.5));S.add(gift(-w*.12,-4.4,2.2,.9,0xf2c14e,.2));S.add(gift(w*.11,-4.45,2.4,.8,0x1d7a3b,-.3));
 for(i=0;i<70;i++)S.add(sprite(0xffffff,.1+r()*.2,.4+r()*.5,(r()-.5)*w,(r()-.5)*h*1.1,-2+r()*4))};
B.fire=function(S,w,h,r){var cols=[0xffa733,0xff3d94,0x3da5ff,0xffe08a,0x5dff7a],b,i;
 for(b=0;b<6;b++){var cx=(r()-.5)*w*.85,cy=-.6+r()*3.8,cz=-2+r()*3,R=1.6+r()*1.8,col=cols[b%5];S.add(sprite(col,R*2.2,.22,cx,cy,cz));S.add(sprite(col,R*.45,.7,cx,cy,cz+.1));
  for(i=0;i<130;i++){var u=r()*2-1,a=r()*Math.PI*2,q=Math.sqrt(1-u*u),dx=q*Math.cos(a),dy=q*Math.sin(a),dz=u,d=R*(.8+r()*.25);
   S.add(sprite(col,.2,.8,cx+dx*d,cy+dy*d,cz+dz*d));S.add(sprite(col,.14,.55,cx+dx*d*.9,cy+dy*d*.9-.08,cz+dz*d*.9));S.add(sprite(col,.09,.3,cx+dx*d*.8,cy+dy*d*.8-.2,cz+dz*d*.8))}}
 for(i=0;i<90;i++)S.add(sprite(0xffe9b0,.1+r()*.16,.5+r()*.5,(r()-.5)*w,-4+r()*9,-3+r()*5));
};
B.burst=function(S,w,h,r){var T=THREE,i;
 var rays=sprite(0xffcf6a,17,.55,0,0,-3,rayTex());S.add(rays);S.add(sprite(0xffb340,9,.8,0,0,-2));S.add(sprite(0xfff0c0,3.5,.95,0,0,-1));
 for(i=0;i<34;i++){var a=r()*Math.PI*2,d=1.4+Math.pow(r(),.7)*4.8,sc=.5+r()*.5,c=new T.Group();
  c.add(mesh(new T.CylinderGeometry(.62,.62,.1,40),gold({color:0xf2c55a,roughness:.2}),0,0,0));c.add(mesh(new T.TorusGeometry(.5,.035,8,40),gold({color:0xb8801f,roughness:.35}),0,.06,0).rotateX(Math.PI/2));
  c.scale.setScalar(sc);c.position.set(Math.cos(a)*d*(w/10)*.85,Math.sin(a)*d*.8,-1+r()*3);c.rotation.set(r()*3,r()*3,r()*3);S.add(c)}
 for(i=0;i<80;i++)S.add(sprite(0xffe08a,.1+r()*.25,.5+r()*.5,(r()-.5)*w,(r()-.5)*h,-2+r()*4))};
B.kite=function(S,w,h,r){var T=THREE,cols=[0xe63946,0xffc933,0x06b57a,0xf4f1e8,0xff7a3c,0x7b5cf0,0x29a3ff],i;
 function kite(col,sc){var g=new T.Group(),v=[0,1.5,0,.95,.05,.0,0,-.1,.32,-.95,.05,0,0,-1.7,0,0,.05,-0.0],geo=new T.BufferGeometry();
  var P=[[0,1.5,0],[.95,.05,0],[0,-.15,.34],[-.95,.05,0],[0,-1.7,0]],idx=[0,2,1,0,3,2,2,4,1,3,4,2],pos=[];idx.forEach(function(k){pos.push(P[k][0],P[k][1],P[k][2])});
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();g.add(mesh(geo,M(col,{side:T.DoubleSide,roughness:.6,envMapIntensity:.45})));
  g.add(mesh(new T.CylinderGeometry(.02,.02,3.2,6),M(0xd9b77a),0,-.1,.04));var cr=mesh(new T.CylinderGeometry(.02,.02,1.9,6),M(0xd9b77a),0,.05,.1);cr.rotation.z=Math.PI/2;g.add(cr);
  var pts=[];for(var k=0;k<=10;k++)pts.push(new T.Vector3(Math.sin(k*.9)*.28,-1.7-k*.36,0));g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),30,.025,5,false),M(0xf4f1e8)));
  for(var q=1;q<10;q+=2){var bow=mesh(new T.PlaneGeometry(.3,.16),M(cols[q%7],{side:T.DoubleSide}),Math.sin(q*.9)*.28,-1.7-q*.36,0);bow.rotation.z=q;g.add(bow)}
  g.scale.setScalar(sc);return g}
 for(i=0;i<8;i++){var k=kite(cols[i%7],.7+r()*.55);k.position.set(-w*.46+i*(w*.92/7)+(r()-.5)*.8,.4+r()*3.6-(i%2)*1.2,-2.5+r()*4.2);k.rotation.set((r()-.5)*.5,(r()-.5)*.9,(r()-.5)*.9);S.add(k)}
 S.add(sprite(0xfff1a8,12,.3,w*.3,4,-3))};
B.tricolor=function(S,w,h,r){var T=THREE,bands=[[0xd9500a,2.1],[0xe6e6e0,0],[0x055a05,-2.1]];
 bands.forEach(function(b,k){var g=new T.PlaneGeometry(w*1.25,1.95,90,12),p=g.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*.55+k*.8)*.7+Math.sin(x*1.3)*.12);p.setY(i,y+Math.sin(x*.45+k*.5)*.45)}g.computeVertexNormals();
  var m=mesh(g,M(b[0],{side:T.DoubleSide,roughness:.6,envMapIntensity:.4}),0,b[1]-.2,0);m.rotation.z=-.06;S.add(m)});
 var ch=new T.Group(),nav=MP(0x1a3d9c,{roughness:.2,clearcoat:.8});ch.add(mesh(new T.TorusGeometry(1.15,.1,16,72),nav));ch.add(mesh(new T.SphereGeometry(.2,20,16),nav));
 for(var i=0;i<24;i++){var a=i/24*Math.PI*2,sp=mesh(new T.CylinderGeometry(.03,.03,1.15,8),nav,Math.cos(a)*.58,Math.sin(a)*.58,0);sp.rotation.z=a-Math.PI/2;ch.add(sp);ch.add(mesh(new T.SphereGeometry(.07,10,8),nav,Math.cos(a)*1.15,Math.sin(a)*1.15,0))}
 ch.position.set(0,-.1,1.6);ch.rotation.set(-.12,.15,0);S.add(ch);
 S.add(sprite(0xff9933,9,.35,-w*.28,0,-2));S.add(sprite(0x1fb814,9,.3,w*.28,-1.5,-2));for(var j=0;j<40;j++)S.add(sprite(0xffffff,.12+r()*.25,.4+r()*.5,(r()-.5)*w,(r()-.5)*h,-1+r()*3))};
B.hearts=function(S,w,h,r){var T=THREE,geo=new T.ExtrudeGeometry(heartShape(),{depth:.55,bevelEnabled:true,bevelThickness:.18,bevelSize:.16,bevelSegments:6,curveSegments:24}),cols=[0xd4122e,0xe8325a,0xff7fa5,0xb30f28,0xf0b84c],i;
 geo.center();var big=mesh(geo,MP(0xd4122e,{roughness:.06}),0,.2,0);big.scale.setScalar(2.4);big.rotation.set(.12,-.32,.1);S.add(big);
 for(i=0;i<16;i++){var m=mesh(geo,i%5===4?gold({color:0xf0b84c}):MP(cols[i%5],{roughness:.06}),(r()-.5)*w*.95,(r()-.5)*h*.95,-3+r()*5);m.scale.setScalar(.28+r()*.65);m.rotation.set((r()-.5)*1.1,(r()-.5)*1.3,(r()-.5)*.9);S.add(m)}
 S.add(sprite(0xff5a8a,10,.35,0,0,-2));for(i=0;i<60;i++)S.add(sprite(0xffd0de,.1+r()*.25,.4+r()*.5,(r()-.5)*w,(r()-.5)*h,-2+r()*4))};
B.balloons=function(S,w,h,r){var T=THREE,cols=[0xe5383b,0xffc233,0x06b57a,0x2f80ed,0xf0539b,0x8e5cf2,0xff7a2f],i;
 for(i=0;i<11;i++){var x=-w*.46+i*(w*.92/10)+(r()-.5)*.8,y=.4+r()*3.2,z=-3+r()*4.5,s=.8+r()*.45,metal=(i===3||i===8),g=new T.Group(),mat=metal?gold({color:i===3?0xf0c25a:0xc9d0da,roughness:.16}):MP(cols[i%7],{roughness:.14,clearcoat:1});
  var b=mesh(new T.SphereGeometry(1,40,32),mat);b.scale.set(.92,1.12,.92);g.add(b);g.add(mesh(new T.ConeGeometry(.16,.3,16),mat,0,-1.2,0).rotateX(Math.PI));
  var pts=[];for(var k=0;k<=8;k++)pts.push(new T.Vector3(Math.sin(k*.8+i)*.25,-1.3-k*.55,0));g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.018,5,false),M(0xf2efe6,{roughness:.8})));
  g.scale.setScalar(s);g.position.set(x,y,z);g.rotation.z=(r()-.5)*.3;S.add(g)}
 for(i=0;i<40;i++)S.add(sprite(0xffe9b0,.1+r()*.2,.4+r()*.5,(r()-.5)*w,(r()-.5)*h,-2+r()*4))};
B.flowers=function(S,w,h,r){var T=THREE,i;
 function swag(p0,p1,p2,n,sc,z){var c=new T.QuadraticBezierCurve3(new T.Vector3(p0[0],p0[1],z),new T.Vector3(p1[0],p1[1],z),new T.Vector3(p2[0],p2[1],z));
  S.add(mesh(new T.TubeGeometry(c,60,.045,6,false),M(0x2d7a2f,{roughness:.8})));
  for(var k=0;k<=n;k++){var t=k/n,p=c.getPoint(t),f=marigold(sc*(.9+r()*.25),k%3?0xd45f00:0xe87a05,k%2?0xf2a516:0xd45f00);f.position.set(p.x,p.y,p.z+(r()-.5)*.3);f.rotation.set(-.7+r()*.4,(r()-.5)*.5,r()*6);S.add(f)}}
 swag([-w*.54,4.6],[0,-3.4],[w*.54,4.6],Math.round(w*1.45),1.0,0);
 swag([-w*.54,5.4],[-w*.12,-.4],[w*.18,3.8],Math.round(w*.8),.85,-2);
 swag([w*.54,5.4],[w*.12,-.2],[-w*.18,3.6],Math.round(w*.7),.8,-2.5);
 for(i=0;i<24;i++){var m=marigold(.35+r()*.3,0xd9680a,0xf2a516);m.position.set((r()-.5)*w,-4.4+r()*1.2,1+r()*2);m.rotation.set(-1.1+r()*.4,(r()-.5)*.8,r()*6);S.add(m)}
 S.add(sprite(0xffc261,12,.35,0,.5,-3));for(i=0;i<40;i++)S.add(sprite(0xffd27a,.1+r()*.22,.4+r()*.5,(r()-.5)*w,(r()-.5)*h,-2+r()*4))};
B.confetti=function(S,w,h,r){var T=THREE,cols=[0xe5383b,0xffc233,0x06b57a,0x2f80ed,0xf0539b,0xf4f1e8,0xe3ab3c],i;
 for(i=0;i<190;i++){var met=i%4===0,m=mesh(new T.PlaneGeometry(.3+r()*.34,.15+r()*.15),met?gold({color:i%8===0?0xe3ab3c:0xc9d0da,side:T.DoubleSide,roughness:.2}):M(cols[i%7],{side:T.DoubleSide,roughness:.45,envMapIntensity:.8}),(r()-.5)*w*1.05,(r()-.5)*h*1.05,-4+r()*7);m.rotation.set(r()*6,r()*6,r()*6);S.add(m)}
 for(i=0;i<9;i++){var pts=[],x0=(r()-.5)*w,y0=4+r()*1,z0=-2+r()*3;for(var k=0;k<=12;k++)pts.push(new T.Vector3(x0+Math.sin(k*.7+i)*.8+k*(r()-.5)*.1,y0-k*.75,z0+Math.cos(k*.6+i)*.5));
  S.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),50,.045,4,false),M(cols[i%7],{roughness:.4})))}
 S.add(sprite(0xffffff,12,.14,0,.5,-3));for(i=0;i<50;i++)S.add(sprite(0xfff1c0,.1+r()*.2,.5,(r()-.5)*w,(r()-.5)*h,-2+r()*4))};

/* ---------- renderers for one poster ---------- */
var tint=function(hex,k){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return 'rgb('+Math.round(r*k)+','+Math.round(g*k)+','+Math.round(b*k)+')'};
function make(o){/* o:{motif, fest, scale, post, W,H} */
 var T=THREE,S=o.scale||1;
 return {
  back:function(x,W,H,f,acc,post){
   /* depth-of-field bokeh behind */
   var rn=rng(f.id.length*733+9),i;
   for(i=0;i<26;i++){var bx=rn()*W,by=rn()*H*.5,br=26+rn()*90,a=.04+rn()*.11,col=i%3?'255,214,150':hexRgb(acc);
    var g=x.createRadialGradient(bx,by,0,bx,by,br);g.addColorStop(0,'rgba('+col+','+(a*.55)+')');g.addColorStop(.78,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');x.fillStyle=g;x.beginPath();x.arc(bx,by,br,0,Math.PI*2);x.fill()}
   var m=o.motif;if(m&&m!=='none'&&B[m]){
    var sh=Math.round(H*(post?.37:.39)),pw=Math.round(W*S),ph=Math.round(sh*S),A=W/sh,hh=10,ww=hh*A;
    var r=renderer(pw,ph),sc=new T.Scene(),cam=new T.PerspectiveCamera(30,A,1,120),Z=hh/(2*Math.tan(15*Math.PI/180));cam.position.set(0,0,Z);cam.lookAt(0,0,0);
    sc.environment=envMap(r);
    sc.add(new T.HemisphereLight(0xfff0dc,0x201008,.28));var key=new T.DirectionalLight(0xffe6c4,.95);key.position.set(-6,8,10);sc.add(key);var rim=new T.DirectionalLight(0x9fc4ff,.7);rim.position.set(8,3,-6);sc.add(rim);var fill=new T.DirectionalLight(0xffc890,.35);fill.position.set(6,-3,8);sc.add(fill);
    B[m](sc,ww,hh,rng(f.id.length*977+13));
    r.render(sc,cam);
    var tc=document.createElement('canvas');tc.width=pw;tc.height=ph;var tx2=tc.getContext('2d');tx2.drawImage(r.domElement,0,0);tx2.globalCompositeOperation='destination-out';var fg=tx2.createLinearGradient(0,ph*.8,0,ph);fg.addColorStop(0,'rgba(0,0,0,0)');fg.addColorStop(1,'rgba(0,0,0,1)');tx2.fillStyle=fg;tx2.fillRect(0,ph*.8,pw,ph*.2);
    x.drawImage(tc,0,0,W,sh);
    /* bloom: blurred copy added back */
    var sm=document.createElement('canvas');sm.width=Math.max(8,Math.round(W/14));sm.height=Math.max(8,Math.round(sh/14));var sx=sm.getContext('2d');sx.drawImage(tc,0,0,sm.width,sm.height);
    x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.22;x.imageSmoothingEnabled=true;x.drawImage(sm,0,0,W,sh);
    var sm2=document.createElement('canvas');sm2.width=Math.max(6,Math.round(W/36));sm2.height=Math.max(6,Math.round(sh/36));sm2.getContext('2d').drawImage(sm,0,0,sm2.width,sm2.height);x.globalAlpha=.18;x.drawImage(sm2,0,0,W,sh);x.restore();
    sc.traverse(function(ob){if(ob.geometry)ob.geometry.dispose();if(ob.material){(Array.isArray(ob.material)?ob.material:[ob.material]).forEach(function(mm){['map','bumpMap'].forEach(function(k){if(mm[k]&&mm[k]!==GLOWTX&&mm[k]!==RAYTX)mm[k].dispose()});mm.dispose()})}})}
   /* foreground bokeh (very soft, large) */
   for(i=0;i<5;i++){var fx=rn()<.5?rn()*W*.2:W-rn()*W*.2,fy=rn()*H*.4,fr=60+rn()*110,g2=x.createRadialGradient(fx,fy,0,fx,fy,fr);g2.addColorStop(0,'rgba(255,220,160,.10)');g2.addColorStop(.8,'rgba(255,220,160,.07)');g2.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g2;x.beginPath();x.arc(fx,fy,fr,0,Math.PI*2);x.fill()}
   /* vignette */
   var vg=x.createRadialGradient(W/2,H*.42,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=vg;x.fillRect(0,0,W,H)},
  head:function(x,text,font,cx,by,acc,size){
   var dark=tint(acc,.3),mid=tint(acc,.62),n=Math.max(8,Math.round(size*.11));x.font=font;x.textAlign='center';
   for(var i=n;i>=1;i--){x.fillStyle=i>n*.5?mid:dark;x.fillText(text,cx+i*.55,by+i*.85)}
   x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=size*.28;x.shadowOffsetY=size*.16;x.fillStyle=dark;x.fillText(text,cx+n*.55,by+n*.85);x.restore();
   var g=x.createLinearGradient(0,by-size*.8,0,by+size*.1);g.addColorStop(0,'#ffffff');g.addColorStop(.28,lighten(acc,.55));g.addColorStop(.52,acc);g.addColorStop(.74,tint(acc,.72));g.addColorStop(1,lighten(acc,.25));
   x.fillStyle=g;x.fillText(text,cx,by);x.lineWidth=Math.max(1.5,size*.012);x.strokeStyle='rgba(255,255,255,.55)';x.strokeText(text,cx,by)},
  front:function(x,W,H){var t=noise();x.save();x.globalAlpha=.05;x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,W,H);x.restore()}}}
function hexRgb(h){var n=parseInt(h.slice(1),16);return (n>>16)+','+(n>>8&255)+','+(n&255)}
function lighten(hex,k){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return 'rgb('+Math.round(r+(255-r)*k)+','+Math.round(g+(255-g)*k)+','+Math.round(b+(255-b)*k)+')'}
var NZ=null;function noise(){if(NZ)return NZ;var c=document.createElement('canvas');c.width=c.height=160;var x=c.getContext('2d'),d=x.createImageData(160,160),r=rng(7);for(var i=0;i<d.data.length;i+=4){var v=Math.floor(r()*255);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);NZ=c;return c}

W3.P3D={load:load,ready:ready,make:make,motifs:Object.keys(B),fail:function(){bad=true}};
})();
