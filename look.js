'use strict';
const T=THREE;
/* الشكل: خامات، إضاءة حواف، أرضية مرصوفة، نجيلة، وفلتر الصورة النهائي (توهج، ظل الأركان، عمق الصورة، ألوان) */
const CLIP='if(uBox.x>0.&&vW.y>.07&&abs(vW.x)<uBox.x+max(0.,vW.z-3.)*uBox.w&&vW.z>uBox.y&&vW.z<uBox.z)discard;';
const LOOK={box:{value:new T.Vector4(0,0,0,0)},t:{value:0},rim:{value:new T.Color('#ffd9b0')},rk:{value:.55},fl:{value:0}};
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
function look(m,{ground=0,crowd=0,grass=0,clip=0}={}){if(m.userData.lk)return m;m.userData.lk=1;m.onBeforeCompile=s=>{s.uniforms.uT=LOOK.t;s.uniforms.uBox=LOOK.box;s.uniforms.uRim=LOOK.rim;s.uniforms.uRk=LOOK.rk;s.uniforms.uFl=LOOK.fl;
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vW;varying vec3 vO;uniform float uT;${crowd?'attribute vec4 aL;attribute vec3 iW;':''}`)
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
${crowd?`float an=0.;float ax=0.;if(aL.w>.5){an=sin(iW.x)*aL.x*iW.y;if(aL.w>1.5){ax=(aL.x>0.?1.:-1.)*iW.z*(2.35+sin(uT*9.+iW.x)*.25);}}float cs=cos(an),sn=sin(an),cz=cos(ax),sz=sin(ax);objectNormal.yz=mat2(cs,sn,-sn,cs)*objectNormal.yz;`:''}`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
${crowd?`if(aL.w>.5){vec3 pv=vec3(aL.w>1.5?(aL.x>0.?-1.:1.)*.17:0.,aL.y,aL.z);transformed-=pv;transformed.yz=mat2(cs,sn,-sn,cs)*transformed.yz;transformed.xy=mat2(cz,-sz,sz,cz)*transformed.xy;transformed+=pv;}`:''}
${grass?`vec3 ip=instanceMatrix[3].xyz;float wd=sin(uT*1.7+ip.x*.35+ip.z*.22)+.5*sin(uT*3.1+ip.x*1.3);transformed.x+=wd*.1*position.y*position.y*3.;transformed.z+=wd*.04*position.y;`:''}
vO=position;{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vW=(modelMatrix*q).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;varying vec3 vO;uniform float uT;uniform vec3 uRim;uniform float uRk;uniform float uFl;uniform vec4 uBox;${NOISE}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
${clip||grass?CLIP:''}
${ground===1?`{vec2 p=vW.xz*vec2(.95,1.5);float row=floor(p.y);p.x+=.5*mod(row,2.)+h2(vec2(row,3.))*.2;vec2 c=floor(p),f=fract(p)-.5;float w=max(fwidth(p.x),fwidth(p.y));vec2 q=abs(f)-vec2(.36,.31);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.11;float st=1.-smoothstep(-.02-w,.03+w,d);float ed=smoothstep(-.12,-.01,d);float r=h2(c);vec3 b=diffuseColor.rgb;vec3 k=b*(.86+r*.26);k=mix(k,b*vec3(1.08,.9,.82),step(.8,r));k*=1.-ed*.13;k*=.95+.1*vn(vW.xz*9.);vec3 o=mix(b*.62,k,st);diffuseColor.rgb=mix(o,b*.95,smoothstep(.25,.9,w));}`
  :ground===2?`{float a=vn(vW.xz*.16),b=vn(vW.xz*.9+7.),e=vn(vW.xz*5.);diffuseColor.rgb*=.72+.34*a+.18*b+.1*e;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.12,.6),smoothstep(.62,.95,b)*.4);}`
  :grass?`diffuseColor.rgb*=mix(.72,1.3,smoothstep(0.,.5,vO.y));`
  :`diffuseColor.rgb*=.96+.08*vn(vO.xy*11.+vO.z*7.);`}`)
  .replace('#include <opaque_fragment>',`${ground||grass?'':`{vec3 nw=inverseTransformDirection(normal,viewMatrix);float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);outgoingLight+=(diffuseColor.rgb*.85+.12)*uRim*fr*uRk*(.3+.7*saturate(nw.y*.6+.5));outgoingLight*=mix(.74,1.,smoothstep(-.1,1.2,vW.y));outgoingLight*=mix(vec3(.8,.78,.9),vec3(1.),smoothstep(-1.,.25,nw.y));outgoingLight+=diffuseColor.rgb*uFl;}`}
#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'lk'+ground+crowd+grass+clip;return m}

/* فلتر الصورة */
function makePost(rn,phone){const q=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene();q.frustumCulled=false;qs.add(q);
  const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',P=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});const U=v=>({value:v});
  const S={q:1,th:1.3,ao:!phone,dof:1,fA:U(20),dk:U(0),bk:U(.5),sat:U(1.12),vg:U(.32),exp:U(1)};let A=null,D=[],B=[],AO=null,W=0,H=0;
  const down=P(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);c+=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb;c+=texture2D(t,v-px).rgb;c+=texture2D(t,v+vec2(px.x,-px.y)).rgb;c+=texture2D(t,v+vec2(-px.x,px.y)).rgb;c/=8.;if(th>0.){float l=max(c.r,max(c.g,c.b));c=min(c*smoothstep(th,th+.7,l),vec3(6.));}gl_FragColor=vec4(c,1.);}`,{t:U(null),px:U(new T.Vector2),th:U(0)});
  const upm=P(`uniform sampler2D t;uniform sampler2D b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v-vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v-vec2(0.,px.y*2.)).rgb+2.*(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}`,{t:U(null),b:U(null),px:U(new T.Vector2),k:U(1)});
  const DZ=`uniform sampler2D d;uniform float n;uniform float f;float vz(vec2 u){float z=texture2D(d,u).x;return n*f/(f-z*(f-n));}`;
  const aom=P(DZ+`uniform vec2 pr;uniform vec2 px;vec3 pos(vec2 u){float z=vz(u);return vec3((u*2.-1.)*pr*z,-z);}void main(){vec3 p=pos(v);if(-p.z>75.){gl_FragColor=vec4(1.);return;}vec3 a=pos(v+vec2(px.x,0.))-p,a2=p-pos(v-vec2(px.x,0.)),b=pos(v+vec2(0.,px.y))-p,b2=p-pos(v-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 N=normalize(cross(a,b));float R=.75;float r0=clamp(R/(-p.z)/pr.y*.5,px.y*2.,.09);float an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;for(int i=0;i<11;i++){float k=(float(i)+.5)/11.;float t=an+float(i)*2.4;vec2 u=v+vec2(cos(t)*pr.y/pr.x,sin(t))*r0*sqrt(k);vec3 e=pos(u)-p;float l=length(e);o+=max(0.,dot(N,e)/(l+.001)-.12)*smoothstep(R*2.2,R*.3,l);}gl_FragColor=vec4(vec3(clamp(1.-o/11.*2.1,0.,1.)),1.);}`,{d:U(null),n:U(.3),f:U(400),pr:U(new T.Vector2),px:U(new T.Vector2)});
  const fin=P(DZ+`uniform sampler2D t;uniform sampler2D bl;uniform sampler2D so;uniform sampler2D ao;uniform vec2 px;uniform float fA;uniform float dk;uniform float bk;uniform float sat;uniform float vg;uniform float ex;uniform float ak;
vec3 neu(vec3 c){float s=.76,ds=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float d=1.-s;float np=1.-d*d/(p+d-s);c*=np/p;float g=1.-1./(ds*(p-np)+1.);return mix(c,np*vec3(1.),g);}
void main(){vec3 c=texture2D(t,v).rgb;float z=vz(v);if(ak>0.){float a=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)a+=texture2D(ao,v+vec2(float(i),float(j))*px*2.).r;a/=9.;c*=mix(vec3(1.),mix(vec3(.24,.16,.4),vec3(1.),a),ak*smoothstep(75.,40.,z));}
if(dk>0.){float co=clamp((abs(z-fA)-fA*.32)/(fA*.95),0.,1.)*dk;c=mix(c,texture2D(so,v).rgb,smoothstep(0.,.85,co));}
c+=texture2D(bl,v).rgb*bk;c*=ex;c=neu(c);float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.22);vec2 q=v-.5;c*=1.-vg*dot(q,q)*1.5;c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{t:U(null),bl:U(null),so:U(null),ao:U(null),d:U(null),n:U(.3),f:U(400),px:U(new T.Vector2),fA:S.fA,dk:S.dk,bk:S.bk,sat:S.sat,vg:S.vg,ex:S.exp,ak:U(1)});
  const rt=(w,h,o={})=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,depthBuffer:false,...o});
  const run=(m,t)=>{q.material=m;rn.setRenderTarget(t);rn.render(qs,oc)};
  S.size=(w,h)=>{if(w===W&&h===H)return;W=w;H=h;[A,AO,...D,...B].forEach(x=>x&&x.dispose());A=rt(w,h,{depthBuffer:true,samples:phone?2:4,depthTexture:new T.DepthTexture(w|0,h|0,T.UnsignedIntType)});D=[];for(let i=1;i<7;i++)D.push(rt(w/2**i,h/2**i));B=[rt(w/2,h/2),rt(w/4,h/4),rt(w/8,h/8),rt(w/16,h/16),rt(w/32,h/32),rt(w/4,h/4),rt(w/4,h/4)];AO=rt(w/2,h/2,{type:T.UnsignedByteType})};
  S.render=(sc,cam)=>{const auto=rn.shadowMap.autoUpdate;const v=rn.getDrawingBufferSize(new T.Vector2);S.size(v.x,v.y);if(!S.q){rn.setRenderTarget(A);rn.render(sc,cam)}else{rn.setRenderTarget(A);rn.render(sc,cam)}
    const nd=rn.shadowMap.needsUpdate;let s=A.texture,sw=W,sh=H;for(let i=0;i<5;i++){down.uniforms.t.value=i?D[i-1].texture:s;down.uniforms.px.value.set(1/(W/2**i),1/(H/2**i));down.uniforms.th.value=i===0?S.th:0;run(down,D[i])}
    let u=D[4];for(let i=3;i>=0;i--){upm.uniforms.t.value=u.texture;upm.uniforms.b.value=D[i].texture;upm.uniforms.px.value.set(1/(W/2**(i+2)),1/(H/2**(i+2)));upm.uniforms.k.value=.85;run(upm,B[i]);u=B[i]}
    if(S.dof&&S.dk.value>0){down.uniforms.th.value=0;down.uniforms.t.value=A.texture;down.uniforms.px.value.set(2/W,2/H);run(down,B[5]);down.uniforms.t.value=B[5].texture;down.uniforms.px.value.set(5/W,5/H);run(down,B[6])}
    const T2=Math.tan(cam.fov*Math.PI/360),pr=[T2*cam.aspect,T2];for(const m of[aom,fin]){m.uniforms.d.value=A.depthTexture;m.uniforms.n.value=cam.near;m.uniforms.f.value=cam.far;m.uniforms.px.value.set(1/W,1/H)}
    if(S.ao){aom.uniforms.pr.value.set(...pr);aom.uniforms.px.value.set(1/W,1/H);run(aom,AO)}fin.uniforms.ak.value=S.ao?1:0;fin.uniforms.t.value=A.texture;fin.uniforms.bl.value=B[0].texture;fin.uniforms.so.value=S.dof?B[6].texture:A.texture;fin.uniforms.ao.value=AO.texture;const od=S.dk.value;if(!S.dof)S.dk.value=0;run(fin,null);S.dk.value=od};
  return S}
