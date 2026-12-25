'use strict';
/* المجسمات: الأدوات والشخصيات. كل دالة بترجع مجموعة ثلاثية الأبعاد واقفة على الأرض وباصة لقدام (+z)
   Q = دقة التفاصيل: 1 للقريب، وأقل من كده للزحمة والحاجات البعيدة */
let Q=1;const q_=(n,m)=>Math.max(m,Math.round(n*Q));
const PI=Math.PI;
const K={red:'#e8402f',yel:'#ffc62e',teal:'#12a59c',blue:'#2f7de0',pink:'#ff7fa5',org:'#ff8a2b',pur:'#8b5bd6',grn:'#4bb44a',cream:'#fff3dc',ink:'#3a1d12',white:'#ffffff',brown:'#b06a35',skin:'#f3bd92',grey:'#a9b4bd'};
const mats={}, geos={};
const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=look(new T.MeshStandardMaterial({color:c,roughness:.5,envMapIntensity:.55,...o})))};
const G=(k,f)=>geos[k]||(geos[k]=f());
const Sp=r=>G('s'+[r,Q],()=>new T.SphereGeometry(r,q_(28,8),q_(20,6)));
const Cy=(a,b,h,n=q_(28,8))=>G('c'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n));
const Ca=(r,l)=>G('p'+[r,l,Q],()=>new T.CapsuleGeometry(r,l,q_(8,3),q_(20,7)));
const To=(r,t,a=PI*2)=>G('t'+[r,t,a,Q],()=>new T.TorusGeometry(r,t,q_(12,5),q_(36,12),a));
const RB=(w,h,d,r=.08)=>G('b'+[w,h,d,r,Q],()=>{
  const b=r*.5,x=w/2-b,y=h/2-b,q=Math.min(r,x,y),s=new T.Shape();
  s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);
  s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelThickness:b,bevelSize:b,bevelSegments:Q<.7?1:3,curveSegments:Q<.7?2:5});
  g.translate(0,0,-(d-2*b)/2);return g});
const StarG=(R=.3,d=.1)=>G('st'+[R,d],()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?R*.52:R;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.04,bevelSize:.04,bevelSegments:3});g.translate(0,0,-d/2);return g});
/* أنبوبة عضوية بتخانات مختلفة: للديل والجسم والشعر */
function taper(pts,rad,seg=26,n=16){seg=q_(seg,7);n=q_(n,6);
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),f=c.computeFrenetFrames(seg),v=[],ix=[];
  for(let i=0;i<=seg;i++){const t=i/seg,p=c.getPoint(t),q=t*(rad.length-1),j=Math.min(rad.length-2,Math.floor(q)),e=q-j,s=e*e*(3-2*e),r=rad[j]*(1-s)+rad[j+1]*s;
    const u=c.getUtoTmapping(t),k=Math.round(u*seg);
    for(let a=0;a<n;a++){const w=a/n*PI*2,N=f.normals[k],B=f.binormals[k];v.push(p.x+r*(Math.cos(w)*N.x+Math.sin(w)*B.x),p.y+r*(Math.cos(w)*N.y+Math.sin(w)*B.y),p.z+r*(Math.cos(w)*N.z+Math.sin(w)*B.z))}}
  for(let i=0;i<seg;i++)for(let a=0;a<n;a++){const b=(a+1)%n,x=i*n+a,y=i*n+b;ix.push(x,y,x+n,y,y+n,x+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
/* إضافة قطعة */
function A(p,g,c,x=0,y=0,z=0,r,s){const m=new T.Mesh(g,typeof c==='string'?M(c):c);m.position.set(x,y,z);if(r)m.rotation.set(...r);if(s)Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const Gr=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const DS=o=>({...o,side:T.DoubleSide});
/* نص أو رسم على لوحة */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function textTex(txt,{w=256,h=128,bg=null,fg=K.ink,size=80,font='Lalezar'}={}){return canvasTex(w,h,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=fg;x.font=`${size}px ${font}, "Baloo Bhaijaan 2", Tahoma, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(txt,w/2,h/2+size*.06)})}
const faceMat=t=>new T.MeshStandardMaterial({map:t,roughness:.5});
const blink=(m,t)=>{const e=m.userData.eyes;if(!e)return;const k=(t+(m.id%7)*.6)%3.6,s=m.userData.sleep?.12:k<.14?.12:1;e.forEach(g=>g.scale.y=s)};
const wheel=(p,r,w,x,y,z,hub=K.yel)=>{const g=Gr(p,x,y,z);A(g,Cy(r,r,w),'#2b2a33',0,0,0,[0,0,PI/2]);A(g,To(r*.82,r*.18),'#2b2a33',0,0,0,[0,PI/2,0]);const s=Math.sign(x)||1;A(g,Cy(r*.55,r*.55,w+.05),hub,0,0,0,[0,0,PI/2]);for(let i=0;i<5;i++){const a=i*PI*.4;A(g,Sp(r*.1),K.white,s*(w/2+.02),Math.cos(a)*r*.36,Math.sin(a)*r*.36)}return g};

const Toy={
teddy(){const g=Gr(),f='#c98343',l='#f3d3a2',b=Gr(g);
  A(b,taper([[0,.12,0],[0,.35,.02],[0,.62,0],[0,.92,0]],[.02,.4,.36,.1]),f);A(b,Sp(.29),l,0,.46,.21,null,[1,1.12,.74]);
  const legs=[],arms=[];for(const s of[-1,1]){const L=Gr(b,s*.25,.2,.12);A(L,Ca(.14,.22),f,s*.03,0,.18,[PI/2,0,-s*.25]);A(L,Sp(.15),f,s*.08,.02,.38,null,[1,1.15,.7]);A(L,Sp(.095),l,s*.085,.03,.455,null,[1,1.1,.45]);legs.push(L);
    const a=Gr(b,s*.3,.78,.03);A(a,taper([[0,0,0],[s*.12,-.14,.06],[s*.15,-.34,.16]],[.09,.115,.1]),f);A(a,Sp(.11),f,s*.15,-.36,.17);arms.push(a)}
  const h=Gr(b,0,1.12,.03);A(h,Sp(.38),f,0,.08,0,null,[1.06,.95,.95]);for(const s of[-1,1]){A(h,Sp(.145),f,s*.29,.37,-.02,null,[1,1,.6]);A(h,Sp(.09),l,s*.285,.365,.05,null,[1,1,.5])}
  A(h,Sp(.18),l,0,-.03,.3,null,[1.1,.8,.72]);A(h,Sp(.06),K.ink,0,.055,.44,null,[1.25,.85,.8]);
  const eyes=face(h,{y:.13,z:.335,gap:.155,e:.062,smile:.055,sy:-.215,sz:.425,cheek:'#ef8f7a',brow:'#8a4e24'});
  for(const s of[-1,1])A(b,Sp(.12),K.red,s*.12,.85,.27,[0,0,s*.35],[1.15,.75,.5]);A(b,Sp(.05),K.yel,0,.85,.33);
  g.userData={eyes,head:h,arms,legs,body:b};return g},
keeper(){const g=Gr(),b=Gr(g);A(b,taper([[0,0,0],[0,.5,.03],[0,1,.02],[0,1.45,0],[0,1.62,0]],[.5,.62,.56,.38,.1]),'#fff8ea');for(let i=0;i<4;i++)A(b,To([.6,.585,.53,.45][i],.025),K.blue,0,[.62,.86,1.1,1.3][i],.025,[PI/2,0,0]);
  A(b,Sp(.6),K.red,0,.72,.09,null,[.86,1.15,1]);A(b,Sp(.05),K.yel,-.2,1.24,.47);A(b,Sp(.05),K.yel,.2,1.24,.47);A(b,RB(.42,.22,.05,.04),'#c42f20',0,.72,.68);
  const arms=[];for(const s of[-1,1]){const a=Gr(b,s*.4,1.36,0);A(a,taper([[0,0,0],[s*.24,-.18,.1],[s*.22,-.5,.36]],[.13,.14,.1]),'#fff8ea');A(a,Sp(.12),K.skin,s*.21,-.54,.42);arms.push(a);A(b,Sp(.12),K.yel,s*.11,1.56,.25,[0,0,s*.3],[1.1,.7,.5])}
  const h=Gr(b,0,2,.02);A(h,Sp(.43),K.skin,0,0,0,null,[.98,1.06,.94]);const eyes=face(h,{y:.09,z:.385,gap:.15,e:.068,smile:.1,sy:-.33,sz:.36,brow:'#6b6660'});A(h,Sp(.085),'#ea9f74',0,-.03,.43);
  for(const s of[-1,1]){A(h,taper([[s*.01,-.12,.43],[s*.12,-.13,.43],[s*.25,-.08,.36]],[.05,.065,.01]),'#6b6660');A(h,Sp(.09),K.skin,s*.42,0,0,null,[.6,1,.8]);A(h,Sp(.16),'#6b6660',s*.34,.08,-.12,null,[.7,1.3,1])}
  const c=Gr(h,0,.3,0);A(c,Sp(.42),K.red,0,0,-.02,null,[1,.62,1]);A(c,Cy(.3,.36,.04),K.red,0,-.02,.28,[.12,0,0]);A(c,Sp(.06),K.yel,0,.26,-.02);A(c,StarG(.09,.03),K.yel,0,.11,.39,[-.5,0,0]);
  g.userData={eyes,arms,head:h,body:b};return g},
ball(){const g=Gr();const f=[],p=(1+Math.sqrt(5))/2;
  const V=[];for(const a of[-1,1])for(const b of[-p,p])V.push([0,a,b],[a,b,0],[b,0,a]);const v=V.map(q=>new T.Vector3(...q).normalize());
  v.forEach(q=>f.push([q,2.3274,1]));for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(v[i].dot(v[j])>.4&&v[j].dot(v[k])>.4&&v[i].dot(v[k])>.4)f.push([v[i].clone().add(v[j]).add(v[k]).normalize(),2.2673,0]);
  const tx=Toy._b||(Toy._b=canvasTex(512,256,(x,w,h)=>{const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ph=i/w*PI*2,th=(j+.5)/h*PI,X=-Math.cos(ph)*Math.sin(th),Y=Math.cos(th),Z=Math.sin(ph)*Math.sin(th);let a=-9,b=-9,k=0;for(const[n,d,q]of f){const e=(X*n.x+Y*n.y+Z*n.z)/d;if(e>a){b=a;a=e;k=q}else if(e>b)b=e}
    const s=Math.min(1,(a-b)/.007),c=k?[45,38,60]:[255,255,255],o=(j*w+i)*4;for(let q=0;q<3;q++)im.data[o+q]=c[q]*s+[70,60,80][q]*(1-s);im.data[o+3]=255}x.putImageData(im,0,0)}));
  const m=A(g,Sp(.5),new T.MeshStandardMaterial({map:tx,roughness:.35,envMapIntensity:.55}),0,.5,0);g.userData={ball:m};return g},
star(s=1){const g=Gr();A(g,StarG(.3,.1),M('#ffc21a',{emissive:'#ff9d00',emissiveIntensity:.25,roughness:.25}),0,0,0,null,s);return g}
};
function BUB(){return M('#d9f4ff',{transparent:true,opacity:.42,roughness:.04,metalness:.15,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false})}

/* أطفال المدينة: ولاد وبنات بأشكال مختلفة */
Object.assign(Toy,{
duck(c=K.yel){const g=Gr();A(g,taper([[0,.2,-.42],[0,.2,-.2],[0,.2,.1],[0,.22,.34]],[.03,.25,.3,.12]),c,0,0,0,null,[1,.85,1]);const h=Gr(g,0,.58,.2);A(h,Sp(.21),c);A(h,Sp(.1),K.org,0,-.03,.21,null,[1.15,.42,1]);for(const s of[-1,1]){A(h,Sp(.045),K.white,s*.09,.06,.17);A(h,Sp(.028),K.ink,s*.092,.065,.205);A(g,taper([[s*.24,.26,.12],[s*.32,.26,-.08],[s*.3,.32,-.3]],[.06,.13,.02]),c,0,0,0,null,[1,1,1])}return g},
mole(){const g=Gr(),c='#8a5a3c';A(g,taper([[0,0,0],[0,.4,0],[0,.8,.02],[0,1.05,0]],[.36,.4,.34,.08]),c);A(g,Sp(.2),'#e9c39c',0,.62,.24,null,[1.15,.8,.75]);A(g,Sp(.09),K.pink,0,.7,.42,null,[1.2,.85,.8]);const eyes=face(g,{y:.86,z:.27,gap:.13,e:.062,smile:.05,sy:-.33,sz:.37,cheek:'#ef8f7a',brow:'#5b3823'});for(const s of[-1,1]){A(g,Sp(.1),c,s*.26,.98,-.04,null,[1,1,.5]);A(g,Sp(.11),'#e9c39c',s*.3,.34,.22,null,[1,.7,1])}A(g,RB(.09,.12,.05,.02),K.white,0,.5,.4);g.userData={eyes};return g},
horse(c=K.white,m=K.pink){const g=Gr();
  A(g,taper([[0,.78,-.5],[0,.84,-.2],[0,.82,.18],[0,.95,.4]],[.13,.25,.23,.15]),c);A(g,taper([[0,.86,.3],[0,1.14,.47],[0,1.38,.55]],[.19,.14,.11]),c);A(g,taper([[0,1.42,.46],[0,1.38,.66],[0,1.24,.9]],[.1,.13,.075]),c);
  for(const s of[-1,1]){A(g,G('hea',()=>new T.ConeGeometry(.05,.15,8)),c,s*.07,1.57,.47,[0,0,-s*.2]);A(g,Sp(.04),K.ink,s*.115,1.42,.62);A(g,Sp(.015),K.white,s*.145,1.435,.635);
    A(g,taper([[s*.13,.78,.25],[s*.14,.52,.46],[s*.14,.36,.34],[s*.14,.24,.4]],[.1,.07,.05,.05]),c);A(g,Sp(.065),m,s*.14,.22,.41);A(g,taper([[s*.13,.76,-.36],[s*.14,.5,-.3],[s*.14,.34,-.48],[s*.14,.14,-.5]],[.12,.08,.05,.05]),c);A(g,Sp(.065),m,s*.14,.12,-.49)}
  for(let i=0;i<6;i++)A(g,Sp(.09),m,0,1.55-i*.115,.36-i*.055+(i<1?.08:0),null,[.7,1,1]);A(g,taper([[0,.86,-.5],[0,.98,-.72],[0,.7,-.86],[0,.42,-.8]],[.05,.11,.1,.01]),m);
  A(g,RB(.44,.1,.4,.04),K.red,0,1.07,-.06);A(g,RB(.52,.34,.3,.05),K.yel,0,.9,-.06);A(g,Cy(.035,.035,3.4),'#ffd34d',0,1.7,.12);return g}
});
/* وش مفصّل: عين بحدقة ولمعتين وجفن ورموش، وبُق مفتوح بسنان ولسان */
const half=(k,a,b)=>G('hf'+[k,a,b,Q],()=>new T.SphereGeometry(1,q_(22,10),q_(12,6),0,PI*2,a,b));
function mouth(p,w,y,z,open=1){const g=Gr(p,0,y,z),s=G('mo'+[w,Q],()=>{const q=new T.Shape();q.moveTo(-w,0);q.quadraticCurveTo(0,w*.28,w,0);q.quadraticCurveTo(w*.8,-w*1.05,0,-w*1.05);q.quadraticCurveTo(-w*.8,-w*1.05,-w,0);return new T.ExtrudeGeometry(q,{depth:.012,bevelSize:w*.09,bevelThickness:.01,bevelSegments:2,curveSegments:q_(10,5)})});
  A(g,s,'#6d1526',0,0,0,null,[1,open,1]);A(g,s,K.white,0,-w*.02,.012,null,[.84,.3*open,1]);A(g,Sp(1),'#ff7f92',0,-w*.78*open,.018,null,[w*.5,w*.3*open,.014]);for(const q of[-1,1])A(g,Sp(1),'#e07a6a',q*w*1.08,w*.03,.0,null,[w*.13,w*.13,.02]);return g}
function face(p,{y=0,z=.4,gap=.15,e=.085,smile=.1,sy=-.17,cheek=K.pink,iris='#6b3a1a',brow=null,sz=z,lid=null,lash=0,open=1}={}){
  const eyes=[],c=new T.Color(iris),ir='#'+c.clone().lerp(new T.Color('#fff'),.28).getHexString(),dk='#'+c.clone().multiplyScalar(.35).getHexString();e*=1.14;
  for(const s of[-1,1]){const g=Gr(p,s*gap,y,z);g.rotation.y=s*.16;A(g,Sp(1),K.white,0,0,0,null,[e,e*1.18,e*.5]);const q=Gr(g,-s*e*.13,-e*.02,0);A(q,Sp(1),dk,0,0,e*.27,null,[e*.7,e*.86,e*.3]);A(q,Sp(1),ir,0,-e*.06,e*.33,null,[e*.57,e*.7,e*.29]);A(q,Sp(1),'#140a0c',0,0,e*.44,null,[e*.36,e*.47,e*.22]);
    const w=M('#ffffff',{emissive:'#ffffff',emissiveIntensity:.7});A(q,Sp(1),w,e*.2,e*.32,e*.6,null,e*.19);A(q,Sp(1),w,-e*.2,-e*.3,e*.58,null,e*.1);
    if(lid)A(g,half('l',0,PI*.3),lid,0,0,-e*.05,[-.3,0,0],[e*1.1,e*1.3,e*.64]);
    if(lash)for(let i=0;i<3;i++)A(g,taper([[s*e*(.55+i*.2),e*(.95-i*.27),e*.28],[s*e*(.85+i*.25),e*(1.2-i*.25),e*.42],[s*e*(1.02+i*.28),e*(1.5-i*.3),e*.4]],[e*.09,e*.07,e*.01],8,6),'#1c0f10');
    if(brow)A(p,taper([[s*(gap-e*.75),y+e*1.62,z*.98],[s*(gap+e*.1),y+e*1.95,z*.99],[s*(gap+e*.95),y+e*1.6,z*.86]],[e*.13,e*.19,e*.05],10,7),brow);eyes.push(g);
    if(cheek)A(p,Sp(1),M(cheek,{roughness:.95}),s*gap*1.72,y-e*1.3,z*.88,[0,s*.55,0],[e*.66,e*.42,e*.13])}
  if(smile)mouth(p,smile*.95,y+sy+smile*.34,sz-.004,open);
  return eyes}
/* خصل شعر مرصوصة على الراس */
const hp=(a,l,r)=>[Math.sin(a)*Math.cos(l)*r,Math.sin(l)*r+.02,Math.cos(a)*Math.cos(l)*r*.97];
function locks(h,hc,{n=17,front=.62,side=-.05,back=-.6,flick=.03,sw=.18,w=.1,vol=1}={}){const c=new T.Color(hc),c2='#'+c.clone().multiplyScalar(1.28).getHexString(),c3='#'+c.clone().multiplyScalar(.85).getHexString();A(h,half('hc',0,PI*.5),hc,0,.04,-.035,[-.42,0,0],[.312*vol,.312*vol,.305*vol]);A(h,Sp(.28),hc,0,.0,-.075);
  for(const ly of[0,1])for(let i=0;i<n;i++){const a=(i+ly*.5)/n*PI*2,f=Math.cos(a),e=f>0?lerp3(side,front,f*f):lerp3(side,back,f*f),r=.315*vol+ly*.012,s=(ly?1:-1)*sw*(f>0?1:.4);if(ly&&f>.93)continue;A(h,taper([hp(a-s*.6,1.35,r*.97),hp(a-s*.2,lerp3(1.2,e,.5),r*1.05),hp(a+s*.5,e+.12,r*1.04),hp(a+s,e-.04,r+flick)],[w*.6,w,w*.8,w*.08],12,8),[hc,c2,c3][(i+ly)%3],0,0,0,null,1)}}
const lerp3=(a,b,k)=>a+(b-a)*k;
const HANDS=(a,s,x,y,z,skin)=>{A(a,Sp(1),skin,x,y,z,null,[.058,.066,.045]);for(let i=0;i<3;i++)A(a,Ca(.019,.04),skin,x+s*(i-1)*.03,y-.062,z+.012,[.25,0,s*(i-1)*.18]);A(a,Ca(.02,.035),skin,x-s*.052,y-.012,z+.03,[.4,0,-s*.8])};
Object.assign(Toy,{
kid({skin=K.skin,hc='#3a2418',hair='short',top=K.blue,top2=K.white,bot='#3b4a86',shoe=K.red,skirt=0,iris='#6b3a1a',scarf=null,beard=0,glass=0,cap=null,bag=null,hood=0,logo=0,tall=0,apron=null}={}){const g=Gr(),b=Gr(g),legs=[],arms=[],lp=hair==='tails'||hair==='pony'||hair==='long'||scarf?1:0,dk=c=>'#'+new T.Color(c).multiplyScalar(.72).getHexString();
  for(const s of[-1,1]){const L=Gr(b,s*.105,.47,0);if(!skirt){A(L,taper([[0,.04,0],[0,-.1,.005],[0,-(tall?.36:.17),0]],[.1,.108,tall?.085:.112],8,12),bot);A(L,To(tall?.085:.108,.014),dk(bot),0,-(tall?.36:.17),0,[PI/2,0,0])}A(L,taper([[0,-.05,0],[0,-.2,.008],[0,-.36,0]],[.066,.062,.05],8,10),scarf||skirt===2?dk(bot):skin);
    A(L,Cy(.057,.055,.07),K.white,0,-.325,0);A(L,taper([[0,-.4,-.075],[0,-.375,-.02],[0,-.385,.07],[0,-.415,.155]],[.055,.08,.076,.045],10,12),shoe);A(L,RB(.145,.035,.27,.016),K.white,0,-.448,.038);for(let i=0;i<2;i++)A(L,Ca(.009,.05),K.white,0,-.318-i*.016,.052+i*.034,[0,0,PI/2]);L.userData.limb=[s,.47];legs.push(L)}
  A(b,taper([[0,.42,0],[0,.56,.012],[0,.74,.022],[0,.93,.004],[0,1.1,0]],[.16,.205,.205,.178,.062],14,20),top);
  if(skirt){A(b,G('sk2'+[Q,skirt],()=>{const g=new T.LatheGeometry((skirt===2?[[.27,.1],[.3,.12],[.27,.35],[.215,.62]]:[[.355,.33],[.37,.345],[.28,.48],[.2,.66]]).map(p=>new T.Vector2(...p)),q_(48,16)),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),k=1+Math.sin(a*11)*.05*(1-(p.getY(i)-.3)/.4);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g}),M(bot,DS({})));A(b,To(.203,.02),top2,0,.66,.008,[PI/2,0,0])}
  else{A(b,To(.196,.018),dk(top),0,.5,.01,[PI/2,0,0]);if(!hood&&!apron)for(const y of[.68,.78])A(b,To(.21-(y-.68)*.1,.016),top2,0,y,.018,[PI/2,0,0])}
  if(logo)A(b,StarG(.075,.02),top2===top?K.yel:top2,0,.82,.212,[-.12,0,0]);if(hood){A(b,To(.125,.05),top,0,1.06,-.045,[PI/2-.5,0,0]);A(b,RB(.24,.12,.05,.03),dk(top),0,.6,.2,[-.05,0,0]);for(const s of[-1,1])A(b,Ca(.011,.11),K.white,s*.045,.95,.155,[-.25,0,s*.12])}else{for(const s of[-1,1])A(b,taper([[0,1.075,.075],[s*.06,1.045,.115],[s*.095,1.08,.03]],[.018,.034,.014],8,7),top2)}
  if(apron){A(b,Sp(1),apron,0,.68,.055,null,[.2,.3,.185]);A(b,RB(.17,.1,.02,.02),dk(apron),0,.62,.24)}
  if(bag){A(b,RB(.29,.34,.17,.07),bag,0,.8,-.255);A(b,RB(.21,.15,.08,.04),dk(bag),0,.72,-.345);A(b,Sp(.02),K.yel,0,.76,-.39);for(const s of[-1,1])A(b,taper([[s*.09,1.07,-.12],[s*.125,1.05,.07],[s*.145,.82,.17],[s*.17,.64,.02]],[.022,.024,.024,.018],12,7),bag)}
  for(const s of[-1,1]){const a=Gr(b,s*.165,1.01,0),ls=scarf||hood||tall;A(a,taper([[0,.005,0],[s*.075,-.06,.01],[s*.125,-.15,.025],[s*.14,-.2,.032]],[.07,.088,.078,.07],10,12),top);if(!ls)A(a,To(.064,.014),top2,s*.141,-.195,.033,[PI/2+.15,0,s*-.3]);A(a,taper([[s*.13,-.15,.026],[s*.165,-.25,.045],[s*.185,-.335,.07]],[.05,ls?.06:.047,ls?.052:.036],8,10),ls?top:skin);HANDS(a,s,s*.193,-.385,.08,skin);a.userData.limb=[-s,1.01,1];arms.push(a)}
  A(b,Cy(.062,.07,.12),skin,0,1.11,0);const h=Gr(b,0,1.37,0);A(h,Sp(.29),skin,0,0,0,null,[1,.98,.95]);A(h,Sp(.17),skin,0,-.13,.09,null,[1.18,.86,.95]);
  const eyes=face(h,{y:.015,z:.253,gap:.11,e:.055,smile:.066,sy:-.158,sz:.268,brow:beard?'#e8e4de':hc,iris,lid:skin,lash:lp,open:beard?.6:1});A(h,Sp(1),skin,0,-.05,.283,null,[.034,.028,.034]);
  if(!scarf)for(const s of[-1,1]){A(h,Sp(1),skin,s*.292,-.02,.0,[0,s*.3,0],[.035,.065,.05]);A(h,Sp(1),dk(skin),s*.312,-.02,.012,[0,s*.3,0],[.014,.034,.024])}
  if(scarf){A(h,Sp(.33),scarf,0,.03,-.075,null,[1.03,1.05,.95]);A(h,To(.258,.052),scarf,0,-.01,.085,[-.05,0,0],[1,1.12,1]);for(let i=0;i<4;i++)A(h,taper([[-.26+i*.03,.12-i*.1,.02],[-.13+i*.02,-.27-i*.03,.14],[.16,-.27-i*.035,.13-i*.02],[.27,.02-i*.09,-.02]],[.02,.045,.045,.02],14,8),dk2(scarf,.9+i*.05));A(h,taper([[0,-.2,.0],[0,-.33,.02],[0,-.43,.04]],[.2,.255,.21]),scarf);A(h,Sp(.026),K.yel,.2,-.22,.17)}
  else if(hair==='curly'){A(h,Sp(.3),hc,0,.045,-.06);for(let i=0;i<46;i++){const y=1-i*.0315,a=i*2.4,r=Math.sqrt(Math.max(0,1-y*y)),z=Math.cos(a)*r;if(z>.32&&y<.55||y<-.35)continue;A(h,Sp(.066+(i%3)*.008),i%4?hc:dk2(hc,1.35),Math.sin(a)*r*.325,y*.32+.03,z*.315-.025)}}
  else if(beard){for(const s of[-1,1])for(let i=0;i<5;i++)A(h,Sp(.07),'#f1eee8',s*(.27-i*.01),.1-i*.07,-.07-i*.03);for(let i=0;i<9;i++){const a=-1.15+i*.29;A(h,Sp(.075),'#f1eee8',Math.sin(a)*.25,-.17-Math.cos(a)*.08,Math.cos(a)*.22+.015)}for(const s of[-1,1])A(h,taper([[0,-.095,.3],[s*.07,-.105,.305],[s*.15,-.07,.26]],[.028,.038,.006],8,7),'#ffffff')}
  else if(hair==='short')locks(h,hc,{front:1.02,side:.2,back:-.35,sw:.34,flick:.03,w:.082,n:15});
  else if(hair==='spiky'){locks(h,hc,{front:.8,side:.2,back:-.3,sw:.1,flick:.0});for(let i=0;i<13;i++){const a=i*2.4,l=1.5-i*.075;A(h,taper([hp(a,l,.3),hp(a+.1,l+.05,.37),hp(a+.25,l+.12,.47)],[.075,.06,.006],8,8),i%3?hc:dk2(hc,1.3))}}
  else{locks(h,hc,{front:.86,side:hair==='long'?-.75:-.02,back:hair==='long'?-1.05:-.45,sw:.26,flick:hair==='long'?.055:.01,vol:1.01});
    if(hair==='tails')for(const s of[-1,1]){for(let i=0;i<4;i++)A(h,taper([[s*.26,.12,-.06],[s*(.4+i*.02),.13-i*.02,-.06+i*.03],[s*(.46-i*.01),-.12,-.04+i*.03],[s*(.4+i*.015),-.36+i*.04,-.02+i*.02]],[.045,.085,.08,.01],14,9),i%2?hc:dk2(hc,1.25));for(const q of[-1,1])A(h,Sp(1),K.yel,s*.31+q*.0,.13+q*.045,-.05,[0,0,q*.5],[.03,.05,.04]);A(h,Sp(.028),K.org,s*.325,.13,-.045)}
    if(hair==='pony'){for(let i=0;i<5;i++)A(h,taper([[0,.23,-.24],[(i-2)*.03,.36,-.42],[(i-2)*.05,.1,-.56+i%2*.04],[(i-2)*.035,-.28+i%2*.05,-.5]],[.05,.09,.085,.01],16,9),i%2?hc:dk2(hc,1.25));A(h,To(.07,.026),K.pink,0,.26,-.285,[.7,0,0]);for(const s of[-1,1])A(h,Sp(1),K.pink,s*.075,.33,-.27,[0,0,s*.5],[.075,.05,.03])}}
  if(glass){for(const s of[-1,1])A(h,To(.095,.013),'#2a2338',s*.11,.01,.315);A(h,Ca(.01,.04),'#2a2338',0,.03,.33,[0,0,PI/2]);for(const s of[-1,1])A(h,taper([[s*.2,.02,.3],[s*.285,.03,.17],[s*.3,.02,.02]],[.011,.011,.011],6,6),'#2a2338')}
  if(cap){A(h,half('cp',0,PI*.5),cap,0,.07,-.02,[-.12,0,0],[.345,.33,.345]);A(h,Cy(.2,.21,.03),dk(cap),0,.105,.29,[.16,0,0],[1.05,1,.9]);A(h,Sp(.03),K.yel,0,.4,-.06);A(h,StarG(.065,.02),K.yel,0,.24,.3,[-.55,0,0])}
  if(tall)b.scale.set(1,1,1);
  g.userData={eyes,arms,legs,head:h,body:b,hr:.29,kid:1,sit(k=1){legs.forEach((l,i)=>l.rotation.set(-1.45*k,0,(i?1:-1)*.08*k))}};return g},
animal(k='bunny',{vest=null}={}){const S={bunny:['#fbf4ec','#ffb3c4','#8a4a6a'],cat:['#f59a3e','#fff0d8','#3f8a4a'],chick:['#ffd23e','#ffe89a','#4a2a1a'],elephant:['#8fb0cf','#c9deee','#3a5a9a'],monkey:['#8a5230','#f0c79a','#6b3a1a'],hen:['#ffffff','#fff3dc','#4a2a1a'],panda:['#ffffff','#ffffff','#3a2418'],fox:['#ef7a35','#fff3e2','#4a7a3a']}[k],c=S[0],l=S[1],g=Gr(),b=Gr(g),legs=[],arms=[],d=dk2(c,.8),dc=k==='panda'?'#2b2733':c;
  A(b,taper([[0,.1,0],[0,.2,.01],[0,.36,.01],[0,.5,0],[0,.62,0]],[.1,.235,.215,.165,.07],14,20),vest||c);if(!vest)A(b,Sp(1),l,0,.27,.052,null,[.185,.19,.2]);if(vest){for(let i=0;i<2;i++)A(b,Sp(.018),K.yel,0,.25+i*.1,.238-i*.012);A(b,To(.12,.026),K.white,0,.555,.005,[PI/2,0,0])}
  for(const s of[-1,1]){const L=Gr(b,s*.105,.2,0);A(L,taper([[0,.02,0],[0,-.08,.01],[0,-.14,.01]],[.085,.075,.06],8,10),k==='chick'||k==='hen'?K.org:dc);A(L,Sp(1),k==='chick'||k==='hen'?K.org:k==='panda'?dc:k==='fox'?'#4a2a22':l,0,-.155,.05,null,[.08,.05,.115]);for(let i=0;i<3;i++)A(L,Sp(.024),k==='chick'||k==='hen'?'#e06a10':d,(i-1)*.04,-.165,.15);L.userData.limb=[s,.2];legs.push(L);
    const a=Gr(b,s*.15,.47,.01);if(k==='chick'||k==='hen'){for(let i=0;i<3;i++)A(a,taper([[0,.02,0],[s*(.09+i*.02),-.08+i*.03,-.02+i*.01],[s*(.13+i*.02),-.2+i*.05,-.02]],[.05,.065,.012],8,8),i%2?d:c)}else{A(a,taper([[0,0,0],[s*.07,-.07,.03],[s*.1,-.185,.09]],[.055,.066,.052],10,12),k==='fox'?c:dc);A(a,Sp(1),k==='fox'?'#4a2a22':k==='monkey'?l:dc,s*.104,-.215,.1,null,[.055,.055,.055])}a.userData.limb=[-s,.47,1];arms.push(a)}
  const h=Gr(b,0,.78,0);A(h,Sp(.27),c,0,0,0,null,[1.1,.95,.95]);
  if(k==='bunny')for(const s of[-1,1]){A(h,taper([[s*.1,.17,0],[s*.13,.36,-.02],[s*.17,.56,s>0?.02:.0],[s*(s>0?.2:.24),.66,s>0?.04:.1]],[.06,.088,.075,.015],14,12),c);A(h,taper([[s*.103,.24,.055],[s*.133,.38,.045],[s*.168,.54,.065]],[.02,.05,.01],10,9),l)}
  if(k==='cat'||k==='fox')for(const s of[-1,1]){A(h,taper([[s*.13,.15,0],[s*.19,.27,0],[s*.235,.4,.0]],[.115,.075,.008],10,10),c,0,0,0,null,[1,1,.75]);A(h,taper([[s*.14,.18,.05],[s*.19,.27,.045],[s*.225,.355,.03]],[.06,.045,.006],8,8),k==='fox'?'#4a2a22':K.pink);for(let i=0;i<3;i++)A(h,taper([[s*.13,-.05-i*.025,.24],[s*.27,-.035-i*.045,.22],[s*.38,-.02-i*.06,.15]],[.007,.006,.002],6,5),'#5a4038')}
  if(k==='cat')for(let i=-1;i<2;i++)A(h,taper([[i*.07,.24,.13],[i*.06,.19,.2],[i*.045,.13,.235]],[.012,.022,.006],6,6),'#c96a1c');
  if(k==='elephant'){for(const s of[-1,1]){A(h,Sp(1),c,s*.36,.03,-.05,[0,s*.45,0],[.2,.225,.05]);A(h,Sp(1),K.pink,s*.365,.02,-.02,[0,s*.45,0],[.14,.16,.045])}A(h,taper([[0,-.02,.2],[0,-.1,.33],[0,-.23,.37],[0,-.3,.44],[0,-.25,.51]],[.095,.075,.062,.055,.05],18,14),c);for(let i=0;i<4;i++)A(h,To(.072-i*.005,.008),d,0,-.08-i*.045,.315+i*.018,[PI/2-.75,0,0]);A(h,taper([[0,.24,.02],[.02,.33,.03],[-.03,.4,.07]],[.04,.035,.006],8,7),d)}
  if(k==='chick'||k==='hen'){A(h,taper([[0,0,.22],[0,-.015,.3],[0,-.03,.37]],[.075,.055,.008],8,10),K.org,0,-.02,0,null,[1.1,1,1]);A(h,taper([[0,-.05,.22],[0,-.065,.29],[0,-.06,.335]],[.05,.04,.008],8,9),'#e06a10',0,-.02,0);if(k==='hen'){for(let i=0;i<4;i++)A(h,Sp(.07-(i>2)*.015),K.red,0,.27-Math.abs(i-1)*.025,.1-i*.075);A(h,Sp(1),K.red,0,-.13,.25,null,[.035,.06,.025])}else for(let i=0;i<3;i++)A(h,taper([[0,.23,0],[(i-1)*.04,.32,.02],[(i-1)*.09,.38,.05]],[.035,.03,.006],8,7),d)}
  if(k==='monkey'){A(h,Sp(1),l,0,-.08,.12,null,[.2,.14,.17]);for(const s of[-1,1]){A(h,Sp(1),l,s*.085,.05,.12,null,[.1,.11,.145]);A(h,Sp(1),c,s*.3,0,-.02,null,[.09,.1,.05]);A(h,Sp(1),l,s*.305,0,.01,null,[.055,.065,.04])}for(let i=0;i<3;i++)A(h,taper([[0,.23,0],[(i-1)*.05,.33,.02],[(i-1)*.1,.37,.09]],[.05,.04,.006],8,7),c);A(b,taper([[0,.2,-.2],[.05,.2,-.42],[.25,.36,-.5],[.24,.56,-.42],[.1,.54,-.4]],[.035,.034,.032,.03,.02],22,8),c)}
  if(k==='panda')for(const s of[-1,1]){A(h,Sp(.095),dc,s*.21,.2,-.02,null,[1,1,.6]);A(h,Sp(1),dc,s*.115,.03,.19,[0,0,s*.4],[.082,.1,.06])}
  if(k==='fox'){A(h,Sp(1),l,0,-.09,.13,null,[.19,.12,.16]);A(b,taper([[0,.2,-.18],[.03,.22,-.4],[.08,.42,-.56],[.06,.62,-.55]],[.05,.12,.13,.01],18,12),c);A(b,Sp(.075),K.white,.07,.58,-.555)}if(k==='cat')A(b,taper([[0,.18,-.2],[-.04,.2,-.4],[-.12,.4,-.48],[-.04,.56,-.5]],[.035,.034,.034,.02],18,8),c);if(k==='bunny')A(b,Sp(.085),K.white,0,.2,-.23);
  if(k!=='chick'&&k!=='hen'&&k!=='elephant')A(h,Sp(1),k==='panda'||k==='fox'||k==='monkey'?'#2b1c20':K.pink,0,-.035,k==='fox'||k==='monkey'?.3:.255,null,[.036,.025,.022]);
  const be=k==='chick'||k==='hen'||k==='elephant',eyes=face(h,{y:.055,z:.222,gap:.115,e:.054,smile:be?0:.052,sy:-.17,sz:k==='monkey'||k==='fox'?.275:.243,cheek:'#ff9aa0',iris:S[2],lid:k==='panda'?dc:d,lash:k==='hen'?1:0});
  g.userData={eyes,arms,legs,head:h,body:b,hr:.26,sit(k=1){legs.forEach((l,i)=>l.rotation.set(-1.4*k,0,(i?1:-1)*.25*k))}};return g}
});
function dk2(c,k){const q=new T.Color(c);if(k>1){q.multiplyScalar(k);q.r=Math.min(1,q.r+.01);q.g=Math.min(1,q.g);q.b=Math.min(1,q.b)}else q.multiplyScalar(k);return'#'+q.getHexString()}
/* لبس الجوايز */
const WEAR={
cap(h,r){A(h,Sp(r*1.13),K.red,0,r*.24,-r*.12,null,[1,.86,1]);A(h,Cy(r*.75,r*.8,r*.12),K.red,0,r*.3,r*.85,[.18,0,0],[1,1,.8]);A(h,Sp(r*.13),K.yel,0,r*1.2,-r*.12)},
crown(h,r){const c=Gr(h,0,r*.98,0);A(c,Cy(r*.62,r*.56,r*.26),K.yel);for(let i=0;i<6;i++){const a=i*PI/3;A(c,G('cr'+r,()=>new T.ConeGeometry(r*.17,r*.42,10)),K.yel,Math.sin(a)*r*.5,r*.3,Math.cos(a)*r*.5);A(c,Sp(r*.09),K.red,Math.sin(a)*r*.6,0,Math.cos(a)*r*.6)}},
party(h,r){const c=Gr(h,0,r*1.35,0);c.rotation.z=-.12;for(let i=0;i<4;i++)A(c,Cy(r*(.44-i*.13),r*(.57-i*.13),r*.3),[K.teal,K.yel,K.pink,K.white][i],0,r*(-.35+i*.3),0);A(c,Sp(r*.17),K.red,0,r*.75,0)},
bow(h,r){for(const s of[-1,1])A(h,Sp(r*.42),K.pink,s*r*.42,r*1.12,r*.2,[0,0,s*.45],[1.1,.75,.45]);A(h,Sp(r*.17),K.yel,0,r*1.08,r*.32)},
glasses(h,r){const y=h.userData.ey??0;for(const s of[-1,1]){A(h,StarG(r*.42,.02),K.pink,s*r*.42,y,r*1.06);A(h,StarG(r*.25,.03),'#2a1440',s*r*.42,y,r*1.09)}A(h,RB(r*.3,r*.09,.03,.01),K.pink,0,y,r*1.06)},
prop(h,r){A(h,Sp(r*1.13),K.yel,0,r*.26,-r*.1,null,[1,.84,1]);A(h,To(r*1.02,r*.09),K.blue,0,r*.42,-r*.06,[PI/2+.1,0,0]);A(h,Cy(r*.05,r*.05,r*.4),K.red,0,r*1.35,-r*.1);const p=Gr(h,0,r*1.55,-r*.1);for(const s of[-1,1])A(p,Sp(r*.5),s>0?K.red:K.teal,s*r*.42,0,0,[s*.3,0,0],[1,.14,.4]);h.userData.prop=p},
cat(h,r){A(h,To(r*1.08,r*.09,PI),K.ink,0,r*.1,0);for(const s of[-1,1]){A(h,G('ce'+r,()=>new T.ConeGeometry(r*.33,r*.62,4)),K.ink,s*r*.68,r*1.12,0,[0,PI/4,-s*.35],[1,1,.6]);A(h,G('ci'+r,()=>new T.ConeGeometry(r*.18,r*.38,4)),K.pink,s*r*.67,r*1.07,r*.14,[0,PI/4,-s*.35],[1,1,.5])}},
cape(h,r,m){const b=m.userData.body,k=m.userData.kid?1:.62;A(b,taper([[0,1.08*k,-.1*k],[0,.8*k,-.27*k],[0,.32*k,-.42*k]],[.13*k,.27*k,.4*k]),K.red,0,0,0,null,[1,1,.45]);A(b,StarG(.13*k,.02),K.yel,0,.72*k,-.23*k,[.3,0,0])}
};
const WHO=[
{n:'عمر',m:()=>Toy.kid({hair:'short',hc:'#3b2114',top:'#e23b3b',bot:'#2f5fb0',shoe:'#2f7de0',hood:1,bag:'#ffc62e',iris:'#6b3a1a'})},
{n:'ليلى',m:()=>Toy.kid({hair:'tails',hc:'#4a2616',top:'#fff6ee',top2:K.pink,bot:'#ff5f97',skirt:1,shoe:'#ff5f97',bag:'#8b5bd6',iris:'#3f7a4a',logo:1})},
{n:'ياسين',m:()=>Toy.kid({hair:'curly',hc:'#24160f',skin:'#b9774a',top:'#ffc62e',top2:'#e8402f',bot:'#0f8f86',shoe:K.white,logo:1,bag:'#2f7de0'})},
{n:'مريم',m:()=>Toy.kid({hair:'pony',hc:'#8a4a22',skin:'#e6ab7c',top:'#8b5bd6',top2:'#ffd23e',bot:'#ffd23e',skirt:1,shoe:'#12a59c',iris:'#2b72a8'})},
{n:'أرنوب',m:()=>Toy.animal('bunny',{vest:'#ff7fa5'})},{n:'مشمش',m:()=>Toy.animal('cat',{vest:'#2f7de0'})},{n:'فلفول',m:()=>Toy.animal('elephant',{vest:'#e8402f'})},{n:'سوسو',m:()=>Toy.animal('chick')}];
function avatar(i,wear){const m=WHO[i].m(),u=m.userData,h=u.head;u.kid=i<4;if(!u.kid){m.children[0].scale.setScalar(1.5);h.userData.ey=.055}if(wear&&WEAR[wear])WEAR[wear](h,u.hr,m);return m}

/* دمج القطع في قطعة واحدة عشان اللعبة تفضل سريعة. المجموعات المتحركة عليها userData.mv */
const STD=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,envMapIntensity:.55}),STD2=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,envMapIntensity:.5,side:T.DoubleSide}),GLO=new T.MeshBasicMaterial({vertexColors:true});look(STD);look(STD2);const mk_=m=>new T.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,envMapIntensity:m.envMapIntensity,side:m.side}),STDP=look(mk_(STD),{clip:1}),STD2P=look(mk_(STD2),{clip:1});
const GRD=look(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,envMapIntensity:.25}),{ground:1}),GRS=look(new T.MeshStandardMaterial({color:'#5fae3c',roughness:.95,envMapIntensity:.15}),{ground:2}),CRW=look(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,envMapIntensity:.5}),{crowd:1});
const V0=new T.Vector3();
function bake(n,one,lim){n.updateMatrixWorld(true);const inv=n.matrixWorld.clone().invert(),L=[[],[],[]],keep=[];
  (function w(o){for(const k of[...o.children]){if(k.userData.mv||k.userData.keep){keep.push(k);continue}if(k.isMesh&&!k.isInstancedMesh&&!k.material.map&&!k.material.transparent)L[one?0:k.material.emissiveIntensity>=.9&&k.material.emissive.getHex()?2:k.material.side===T.DoubleSide?1:0].push(k);else if(k.isMesh||k.isPoints){keep.push(k);continue}w(k)}})(n);
  keep.forEach(k=>k.parent===n||n.attach(k));const out=L.map((l,j)=>{if(!l.length)return null;let nv=0,ni=0;l.forEach(m=>{const g=m.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),Lm=lim&&new Float32Array(nv*4),X=new(nv>65535?Uint32Array:Uint16Array)(ni),v=new T.Vector3,mt=new T.Matrix4,nm=new T.Matrix3;let a=0,b=0;
    for(const m of l){const g=m.geometry,p=g.attributes.position,q=g.attributes.normal,c=j===2?m.material.emissive:m.material.color;mt.multiplyMatrices(inv,m.matrixWorld);let lb=null;if(lim){let o=m;while(o&&o!==n&&!(lb=o.userData.limb))o=o.parent;if(lb){const w=V0.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv);lb=[lb[2]?lb[0]*.7:lb[0]*.75,w.y,w.z,lb[2]?2:1]}}nm.getNormalMatrix(mt);for(let i=0;i<p.count;i++){const o=(a+i)*3;v.fromBufferAttribute(p,i).applyMatrix4(mt);P[o]=v.x;P[o+1]=v.y;P[o+2]=v.z;v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N[o]=v.x;N[o+1]=v.y;N[o+2]=v.z;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b;if(lb)Lm.set(lb,(a+i)*4)}
      if(g.index)for(let i=0;i<g.index.count;i++)X[b+i]=g.index.array[i]+a;else for(let i=0;i<p.count;i++)X[b+i]=a+i;b+=g.index?g.index.count:p.count;a+=p.count}
    const G2=new T.BufferGeometry();G2.setAttribute('position',new T.BufferAttribute(P,3));G2.setAttribute('normal',new T.BufferAttribute(N,3));G2.setAttribute('color',new T.BufferAttribute(C,3));if(lim)G2.setAttribute('aL',new T.BufferAttribute(Lm,4));G2.setIndex(new T.BufferAttribute(X,1));const m=new T.Mesh(G2,[STD,STD2,GLO][j]);m.castShadow=j<2;m.receiveShadow=j<2;return m}).filter(Boolean);
  [...n.children].forEach(k=>keep.includes(k)||n.remove(k));out.forEach(m=>n.add(m));keep.forEach(k=>k.userData.mv&&bake(k));return n}
const Mv=(p,x,y,z)=>{const g=Gr(p,x,y,z);g.userData.mv=1;return g};
const lowQ=(q,f)=>{const o=Q;Q=q;try{return f()}finally{Q=o}};

/* لمبات الزينة: مجموعتين بينوّروا بالتبادل */
const HALO=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffffff');g.addColorStop(.2,'#ffffff');g.addColorStop(.3,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const BM={};const bulbM=(c,k)=>BM[c+k]||(BM[c+k]=Object.assign(new T.PointsMaterial({map:HALO,color:c,size:.5,transparent:true,depthWrite:false}),{userData:{k},onBeforeCompile:s=>{s.uniforms.uBox=LOOK.box;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>','#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform vec4 uBox;').replace('#include <map_particle_fragment>',CLIP+'\n#include <map_particle_fragment>')}}));
function bulbs(p,pts,c='#ffe9a3'){for(const k of[0,1]){const l=pts.filter((_,i)=>i%2===k);if(!l.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.flat(),3));const m=new T.Points(g,bulbM(c,k));p.add(m)}}
const ringPts=(r,n,y=0,ax='y')=>Array.from({length:n},(_,i)=>{const a=i/n*PI*2;return ax==='y'?[Math.sin(a)*r,y,Math.cos(a)*r]:[Math.sin(a)*r,Math.cos(a)*r,y]});
/* سقف خيمة مقلّم */
function tent(p,r,h,y,c1,c2,n=16,r0=.05){for(let i=0;i<n;i++)A(p,G('tn'+[r,h,n,i,r0],()=>new T.CylinderGeometry(r0,r,h,1,1,true,i/n*PI*2,PI*2/n)),M(i%2?c1:c2,DS({roughness:.7})),0,y+h/2,0)}
const flat=(p,shape,c,y)=>{const g=new T.ShapeGeometry(shape,24);g.rotateX(-PI/2);const m=new T.Mesh(g,M(c,{roughness:.95,envMapIntensity:.15}));m.position.y=y;m.receiveShadow=true;p.add(m);return m};
function sign(p,t,x,y,z,w,bg=K.red,h=.95){const g=Gr(p,x,y,z);A(g,RB(w+.24,h+.24,.16,.12),K.yel);A(g,RB(w,h,.22,.1),bg);const m=new T.Mesh(new T.PlaneGeometry(w-.2,(w-.2)*.25),new T.MeshBasicMaterial({map:textTex(t,{w:512,h:128,size:t.length>12?74:96,fg:'#fff'}),transparent:true}));m.position.z=.125;g.add(m);return g}
/* مجرى مية نص دايرة على مسار */
function gutter(cu,seg,r,a=1.75,nu=10){const v=[],ix=[],up=new T.Vector3(0,1,0);for(let i=0;i<=seg;i++){const p=cu.getPointAt(i/seg),t=cu.getTangentAt(i/seg),s=new T.Vector3().crossVectors(t,up).normalize(),n=new T.Vector3().crossVectors(s,t);for(let j=0;j<=nu;j++){const w=(j/nu*2-1)*a,x=Math.sin(w)*r,y=r-Math.cos(w)*r;v.push(p.x+s.x*x+n.x*y,p.y+s.y*x+n.y*y,p.z+s.z*x+n.z*y)}}
  for(let i=0;i<seg;i++)for(let j=0;j<nu;j++){const o=i*(nu+1)+j;ix.push(o,o+nu+1,o+1,o+1,o+nu+1,o+nu+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
