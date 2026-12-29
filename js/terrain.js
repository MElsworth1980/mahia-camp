import * as THREE from 'three';
import {NEAR,FAR,REG,CAMP,H,U,Q,tex,texArray,heightTexture,ground} from './core.js';
export const T={};
const lin=c=>c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
const MEAN=[[.311,.241,.083],[.592,.515,.35],[.668,.652,.609],[.509,.449,.359],[.355,.352,.332],[.676,.56,.458]].map(lin);
export const SHORE=/* glsl */`
float shoreOff(float depth){return depth*55.;}
float swash(vec2 p,float t){float a=p.y*.021+sin(p.y*.013)*1.3;return .10*sin(t*.55+a)+.05*sin(t*.83+a*2.3+1.);}
`;
const NOISE=/* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
T.NOISE=NOISE;
export async function loadTerrain(){const m=Q.texMax;const [camp,near,far,mask]=await Promise.all([tex('data/camp.jpg',{max:m}),tex('data/near.jpg',{max:m}),tex('data/far.jpg',{max:m}),tex('data/mask.png',{srgb:false})]);Object.assign(T,{camp,near,far,mask});const n=['grass','lush','gravel','sand','asphalt','cliff'];[T.d,T.n]=await Promise.all([texArray(n.map(k=>`tex/${k}_d.jpg`),Q.detail,true),texArray(n.map(k=>`tex/${k}_n.jpg`),Math.min(512,Q.detail),false)]);T.hNear=heightTexture(H.near);T.hFar=heightTexture(H.far)}
function material(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tCamp:{value:T.camp},tNear:{value:T.near},tFar:{value:T.far},tMask:{value:T.mask},tD:{value:T.d},tN:{value:T.n},uTime:U.time,uSea:U.sea,uMean:{value:MEAN.map(v=>new THREE.Vector3(...v))}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vWN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;
varying vec3 vW;varying vec3 vWN;uniform sampler2D tCamp,tNear,tFar,tMask;uniform sampler2DArray tD,tN;uniform float uTime,uSea;uniform vec3 uMean[6];
${NOISE}${SHORE}
vec3 gN;float gR;
vec3 dt(float l,vec2 uv){vec3 a=texture(tD,vec3(uv,l)).rgb;return a;}
`).replace('#include <map_fragment>',/* glsl */`
{vec2 p=vW.xz;float dist=length(vW-cameraPosition);
 vec2 un=(p-vec2(${NEAR.x0}.,${NEAR.z0}.))/vec2(${NEAR.w}.,${NEAR.h}.),uf=(p-vec2(${FAR.x0}.,${FAR.z0}.))/vec2(2000.,3000.),uc=(p-vec2(${CAMP.x0}.,${CAMP.z0}.))/vec2(${CAMP.w}.,${CAMP.h}.);
 float inN=step(0.,min(min(un.x,un.y),min(1.-un.x,1.-un.y)));
 float eF=min(min(uf.x,uf.y),min(1.-uf.x,1.-uf.y));
 vec3 mac=texture2D(tFar,uf).rgb;
 float slope=1.-normalize(vWN).y;
 vec4 mk=vec4(0.);
 if(inN>.5){mac=texture2D(tNear,un).rgb;mk=texture2D(tMask,un);
  float eC=min(min(uc.x,uc.y),min(1.-uc.x,1.-uc.y));vec3 cc=texture2D(tCamp,clamp(uc,0.,1.)).rgb;mac=mix(mac,cc,smoothstep(0.,.03,eC));}
 else{float g=smoothstep(.0,.05,mac.g-max(mac.r,mac.b)*.92);mk.b=smoothstep(2.4,1.2,vW.y)*step(vW.y,2.4)*step(p.x,-180.);}
 // region beyond imagery
 float reg=1.-smoothstep(0.,.01,eF);
 float nz=vn(p*.004)*.5+vn(p*.021)*.3+vn(p*.11)*.2;
 vec3 hill=mix(vec3(.105,.125,.045),vec3(.035,.062,.022),smoothstep(.42,.6,nz+slope*.5));
 mac=mix(mac,hill,reg);
 float gw=1.-clamp(mk.r+mk.g+mk.b,0.,1.);
 // grade: LINZ aerial is flat; lift and warm the grass, brighten sand
 float L=dot(mac,vec3(.3,.6,.1));
 vec3 grassC=mac*vec3(1.0,1.24,.70)*1.06;grassC=mix(vec3(dot(grassC,vec3(.3,.6,.1))),grassC,1.08);
 vec3 sandC=mix(mac,vec3(.36,.325,.265),.45)*1.15;
 vec3 macG=mix(mac*1.35,grassC,gw*(1.-reg));macG=mix(macG,sandC,mk.b);macG=mix(macG,vec3(.115,.115,.12)*(.8+.5*nz),mk.r*.75);macG=mix(macG,mac*vec3(1.25,1.18,1.08),mk.g);
 // tiled detail relative to its own mean
 float n1=vn(p*.31),n2=vn(p*1.7);
 vec2 w2=p+vec2(n1,n2)*.05;
 vec3 g1=dt(0.,w2*.42)/uMean[0],g2=dt(1.,w2*.55+.3)/uMean[1];g1=mix(vec3(dot(g1,vec3(.35,.5,.15))),g1,.35);
 vec3 dG=mix(g1,g2,smoothstep(.35,.65,n1*.6+n2*.4));
 vec3 dV=dt(2.,p*.5)/uMean[2],dS=dt(3.,p*.45)/uMean[3],dA=dt(4.,p*.5)/uMean[4];
 dG=mix(dG,dt(0.,w2*.11).ggg/uMean[0].g,.25);
 vec3 det=dG*gw+dV*mk.g+dS*mk.b+dA*mk.r;det/=max(gw+mk.g+mk.b+mk.r,.001);
 float k=mix(.95,.22,smoothstep(12.,140.,dist))*(1.-smoothstep(300.,900.,dist)*.9);
 vec3 c=macG*mix(vec3(1.),clamp(det,0.,3.),k);
 // cliffs, triplanar
 float cl=smoothstep(.30,.5,slope+ (nz-.5)*.18)*step(6.,vW.y+slope*8.)*(1.-reg*.7);
 if(cl>.01){vec3 a=abs(normalize(vWN));a/=a.x+a.z+.001;vec3 cd=dt(5.,vW.zy*.055)*a.x+dt(5.,vW.xy*.055)*a.z;cd=mix(cd,dt(5.,vW.zy*.21+.4)*a.x+dt(5.,vW.xy*.21)*a.z,.4);float g=dot(cd,vec3(.33));vec3 cc=mix(vec3(g),cd,.25)*vec3(1.5,1.46,1.34)*(.75+.5*vn(vec2(vW.y*.35,(p.x+p.y)*.05)));float veg=smoothstep(.52,.72,vn(p*.06)*.6+vn(p*.23)*.5);c=mix(c,mix(cc,c*.9,veg*.75),cl);}
 // wetness from the running swash
 float wl=uSea+swash(p,uTime);float wet=mk.b*(1.-smoothstep(.02,.55+.1*n1,vW.y-uSea-.08));float film=mk.b*(1.-smoothstep(.0,.10,vW.y-wl));
 c*=mix(1.,.42,wet);
 diffuseColor.rgb=c;
 gR=mix(mix(.96,.88,mk.b),.86,mk.r);gR=mix(gR,.32,wet*.8);gR=mix(gR,.08,film);
 // detail normals
 float nk=(1.-smoothstep(10.,70.,dist));vec3 nn=vec3(0.);
 if(nk>.01){vec3 a=texture(tN,vec3(w2*.42,0.)).xyz*gw+texture(tN,vec3(p*.5,2.)).xyz*mk.g+texture(tN,vec3(p*.45,3.)).xyz*mk.b+texture(tN,vec3(p*.5,4.)).xyz*mk.r;nn=(a*2.-1.)*nk*vec3(.9,.9,1.)*(1.-film);}
 gN=nn;
}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>',`{vec3 wn=normalize(vWN);wn=normalize(wn+vec3(gN.x,0.,gN.y)*.8);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);
 };m.customProgramCacheKey=()=>'terrain5';return m}
const CH=50;let mat;const chunks=[];
function chunkGeo(cx,cz,step){const n=CH/step,N=n+3,p=new Float32Array(N*N*3),no=new Float32Array(N*N*3);const x0=NEAR.x0+cx*CH,z0=NEAR.z0+cz*CH;const h=H.near,hh=(i,j)=>h.d[Math.max(0,Math.min(h.h-1,j))*h.w+Math.max(0,Math.min(h.w-1,i))];let k=0;for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++){const a=Math.max(0,Math.min(n,i)),b=Math.max(0,Math.min(n,j)),I=cx*CH+a*step,J=cz*CH+b*step,sk=(i!==a||j!==b)?-.6*step-.3:0;p[k]=x0+a*step;p[k+1]=hh(I,J)+sk;p[k+2]=z0+b*step;const s=Math.max(1,step>>1);const nx=(hh(I-s,J)-hh(I+s,J))/(2*s),nz=(hh(I,J-s)-hh(I,J+s))/(2*s),l=Math.hypot(nx,1,nz);no[k]=nx/l;no[k+1]=1/l;no[k+2]=nz/l;k+=3}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setIndex(index(n));g.computeBoundingSphere();return g}
const ic={};function index(n){if(ic[n])return ic[n];const N=n+3,a=[];for(let j=0;j<n+2;j++)for(let i=0;i<n+2;i++){const q=j*N+i;a.push(q,q+N,q+1,q+1,q+N,q+N+1)}return ic[n]=new THREE.BufferAttribute(new Uint16Array(a),1)}
function grid(g,x0,z0,s,step,skip,sink){const nx=Math.floor((g.w-1)/step)+1,nz=Math.floor((g.h-1)/step)+1,p=new Float32Array(nx*nz*3),no=new Float32Array(nx*nz*3);const hh=(i,j)=>g.d[Math.max(0,Math.min(g.h-1,j))*g.w+Math.max(0,Math.min(g.w-1,i))];let k=0;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const I=i*step,J=j*step,x=x0+I*s,z=z0+J*s;p[k]=x;p[k+1]=hh(I,J)-sink;p[k+2]=z;const a=(hh(I-1,J)-hh(I+1,J))/(2*s),b=(hh(I,J-1)-hh(I,J+1))/(2*s),l=Math.hypot(a,1,b);no[k]=a/l;no[k+1]=1/l;no[k+2]=b/l;k+=3}const ix=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=x0+i*step*s,z=z0+j*step*s,e=step*s;if(x>=skip[0]&&z>=skip[1]&&x+e<=skip[2]&&z+e<=skip[3])continue;const q=j*nx+i;ix.push(q,q+nx,q+1,q+1,q+nx,q+nx+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(no,3));G.setIndex(ix);return G}
export function buildTerrain(scene){mat=material();for(let j=0;j<NEAR.h/CH;j++)for(let i=0;i<NEAR.w/CH;i++){const m=new THREE.Mesh(chunkGeo(i,j,10),mat);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);chunks.push({m,i,j,x:NEAR.x0+(i+.5)*CH,z:NEAR.z0+(j+.5)*CH,lod:10,g:{10:m.geometry}})}
 const f=new THREE.Mesh(grid(H.far,FAR.x0,FAR.z0,FAR.s,Q.farStep,[NEAR.x0+4,NEAR.z0+4,NEAR.x0+NEAR.w-4,NEAR.z0+NEAR.h-4],.12),mat);f.receiveShadow=true;scene.add(f);
 const s=2*REG.e/(REG.n-1);const r=new THREE.Mesh(grid(H.reg,-REG.e,-REG.e,s,1,[FAR.x0-10,FAR.z0-10,FAR.x0+2010,FAR.z0+3010],3),mat);scene.add(r);T.meshes=[f,r]}
export function updateTerrain(cam,all){let n=0;for(const c of chunks){const d=Math.max(0,Math.hypot(cam.x-c.x,cam.z-c.z)-CH*.7)+Math.max(0,cam.y-20)*.8;const q=Q.lod;const w=d<60*q?1:d<150*q?2:d<360*q?5:10;if(w===c.lod)continue;if(!c.g[w]){if(n++>(all?999:3))continue;c.g[w]=chunkGeo(c.i,c.j,w)}c.m.geometry=c.g[w];c.lod=w}}
