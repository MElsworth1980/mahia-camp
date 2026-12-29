import * as THREE from 'three';
import {NEAR,FAR,U,Q,tex} from './core.js';
import {T,SHORE} from './terrain.js';
import {SKYFN,skyU} from './sky.js';
export async function buildWater(scene){const wn=await tex('tex/wave_n.jpg',{srgb:false,repeat:true});
 const n=Q.water,p=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const f=t=>{t=t*2-1;return Math.sign(t)*(Math.abs(t)*60+Math.pow(Math.abs(t),6)*21000)};p.push(f(i/n),0,f(j/n))}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:true,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),vertexShader:/* glsl */`
#include <fog_pars_vertex>
uniform float uTime,uSea;uniform sampler2D hN,hF;varying vec3 vW;varying float vS;varying vec2 vF;uniform vec2 uC;
${SHORE}
float gh(vec2 p){vec2 a=(p-vec2(${NEAR.x0}.,${NEAR.z0}.))/vec2(${NEAR.w}.,${NEAR.h}.);if(a.x>0.&&a.y>0.&&a.x<1.&&a.y<1.)return textureLod(hN,(a*vec2(800.,1600.)+.5)/vec2(801.,1601.),0.).r;vec2 b=(p-vec2(${FAR.x0}.,${FAR.z0}.))/vec2(2000.,3000.);if(b.x>0.&&b.y>0.&&b.x<1.&&b.y<1.)return textureLod(hF,(b*vec2(500.,750.)+.5)/vec2(501.,751.),0.).r;return -9.;}
void main(){vec3 P=position;P.xz+=uC;float g=gh(P.xz);float dep=uSea-g;float s=shoreOff(dep);
 float jit=sin(P.z*.018)*7.+sin(P.z*.047+1.3)*3.+sin(P.z*.0061)*11.;float ph=(s+jit)/26.+uTime*.115;float c=fract(ph);
 float env=smoothstep(2.,22.,s)*(1.-smoothstep(70.,190.,s));float br=.55+.45*sin(P.z*.031+floor(ph)*2.1);
 float crest=pow(max(0.,1.-abs(c-.28)/(c<.28?.28:.5)),2.6);
 float h=crest*env*.62*br;h+=(sin(P.x*.11+uTime*.9)+sin(P.z*.13+P.x*.05-uTime*.7))*.05*smoothstep(20.,120.,s);
 h+=swash(P.xz,uTime)*(1.-smoothstep(5.,40.,s));
 P.y=uSea+h;vS=s;vF=vec2(c,env*br);vW=P;vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:/* glsl */`
#include <common>
#include <fog_pars_fragment>
uniform float uTime,uSea;uniform sampler2D hN,hF,tW;uniform vec3 uSun,uSunC;varying vec3 vW;varying float vS;varying vec2 vF;
${SKYFN}${T.NOISE}${SHORE}
float gh(vec2 p){vec2 a=(p-vec2(${NEAR.x0}.,${NEAR.z0}.))/vec2(${NEAR.w}.,${NEAR.h}.);if(a.x>0.&&a.y>0.&&a.x<1.&&a.y<1.)return textureLod(hN,(a*vec2(800.,1600.)+.5)/vec2(801.,1601.),0.).r;vec2 b=(p-vec2(${FAR.x0}.,${FAR.z0}.))/vec2(2000.,3000.);if(b.x>0.&&b.y>0.&&b.x<1.&&b.y<1.)return textureLod(hF,(b*vec2(500.,750.)+.5)/vec2(501.,751.),0.).r;return -9.;}
void main(){float g=gh(vW.xz);float th=vW.y-g;if(th<.004)discard;
 vec3 V=cameraPosition-vW;float D=length(V);V/=D;
 vec2 p=vW.xz;float t=uTime;
 vec3 n1=texture2D(tW,p*.11+vec2(t*.030,t*.012)).xyz*2.-1.,n2=texture2D(tW,p.yx*.037-vec2(t*.011,t*.016)).xyz*2.-1.,n3=texture2D(tW,p*.0071+vec2(t*.003,-t*.004)).xyz*2.-1.;
 float cal=smoothstep(.05,1.2,th);float fd=exp(-D*.0016);
 vec2 nx=(n1.xy*.55*exp(-D*.02)+n2.xy*.75*mix(.35,1.,exp(-D*.005))+n3.xy*.8)*mix(.25,1.,cal);
 vec3 dd=cross(dFdx(vW),dFdy(vW));dd=normalize(dd);if(dd.y<0.)dd=-dd;dd=mix(vec3(0.,1.,0.),dd,exp(-D*.01));
 vec3 N=normalize(vec3(nx.x*.55*mix(.45,1.,fd),1.,nx.y*.55*mix(.45,1.,fd))+vec3(dd.x,0.,dd.z)*.9);
 float ndv=max(dot(N,V),.02);float F=.02+.98*pow(1.-ndv,5.);F*=mix(1.,.72,smoothstep(80.,1500.,D));
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.015;vec3 sky=skyCol(normalize(R),mix(1.5,3.5,smoothstep(20.,400.,D)));
 float lit=.25+.75*max(uSun.y,0.);vec3 amb=skyCol(vec3(0.,1.,0.),6.)*.75+uSunC*.09*lit;
 vec3 deep=vec3(.006,.105,.150),mid=vec3(.028,.27,.29),shal=vec3(.19,.33,.27);
 float cloud=vn(p*.012+t*.01)*.5+vn(p*.035)*.5;
 vec3 body=mix(shal,mid,smoothstep(.2,1.7,th+cloud*.6));body=mix(body,deep,smoothstep(1.6,6.5,th+cloud*1.2-.6));
 vec3 c=body*amb;
 c+=mid*uSunC*.22*vF.y*smoothstep(.1,.28,vF.x)*smoothstep(.45,.28,vF.x);
 vec3 Hh=normalize(V+uSun);float sp=pow(max(dot(N,Hh),0.),mix(900.,160.,smoothstep(10.,900.,D)));
 c=mix(c,sky,F)+uSunC*sp*mix(1.6,.55,smoothstep(10.,900.,D))*smoothstep(-.02,.05,uSun.y);
 // foam: breaking crest face, trailing lace, swash edge
 float lace=vn(p*1.1+n2.xy*1.5)*.55+vn(p*3.3-t*.15)*.3+vn(p*9.)*.15;
 float cr=smoothstep(.13,.27,vF.x)*smoothstep(.40,.29,vF.x);float tr=smoothstep(.27,.33,vF.x)*pow(max(0.,1.-(vF.x-.3)/.7),2.2);
 float brk=vF.y*(1.-smoothstep(45.,95.,vS+vn(vec2(p.y*.05,floor(t*.1)))*50.-20.));
 float foam=clamp(cr*brk*1.5*smoothstep(.12,.5,lace+.18),0.,1.)+tr*brk*smoothstep(.44,.68,lace)*.85;
 foam+=smoothstep(.11,.0,th)*smoothstep(.34,.62,lace+.18*(1.-th/.11))*.8;
 foam=clamp(foam,0.,1.);
 vec3 fc=(amb*1.05+uSunC*.27*max(uSun.y,.12))*(.75+.35*lace);
 c=mix(c,fc,foam);
 float a=mix(1.-exp(-th*2.6),1.,F*.9);a=max(a*smoothstep(0.,.05,th),foam);
 gl_FragColor=vec4(c,a);
 #include <fog_fragment>
}`});
 Object.assign(m.uniforms,{uTime:U.time,uSea:U.sea,hN:{value:T.hNear},hF:{value:T.hFar},tW:{value:wn},uSun:U.sunDir,uSunC:U.sunCol,uC:{value:new THREE.Vector2()},...skyU});
 const w=new THREE.Mesh(g,m);w.frustumCulled=false;w.renderOrder=5;scene.add(w);
 return cam=>{const s=60*2/Q.water;m.uniforms.uC.value.set(Math.round(cam.x/s)*s,Math.round(cam.z/s)*s)}}
