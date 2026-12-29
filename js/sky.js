import * as THREE from 'three';
import {U,Q,tex} from './core.js';
// az = compass bearing of the sun at Mahia; u/elev measured from the source HDRI
export const PRESETS={
 morning:{name:'Morning',sky:'morning',u:.6005,az:72,el:36,sun:[1,.95,.86],I:4.2,env:.95,exp:.92,fog:[.62,.72,.84],fd:.000075,gain:1,lamps:0},
 day:{name:'Afternoon',sky:'day',u:.5952,az:312,el:52,sun:[1,.965,.9],I:4.6,env:1,exp:.88,fog:[.60,.70,.82],fd:.00006,gain:1,lamps:0},
 golden:{name:'Golden hour',sky:'golden',u:.6004,az:262,el:14,sun:[1,.74,.46],I:4.3,env:.72,exp:.98,fog:[.80,.68,.54],fd:.00009,gain:.95,lamps:.25},
 sunset:{name:'Sunset',sky:'sunset2',u:.6045,az:243,el:3.2,sun:[1,.47,.22],I:2.4,env:.55,exp:1.0,fog:[.78,.48,.36],fd:.00011,gain:.62,lamps:1},
 night:{name:'Night',sky:'night',u:.558,az:330,el:42,sun:[.55,.68,1],I:.32,env:.075,exp:1.35,fog:[.012,.018,.032],fd:.00012,gain:.06,tint:[.42,.72,1.5],lamps:1.6}};
const cache={};let dome,envScene,envDome,pm,rt;
export const SKYFN=/* glsl */`uniform sampler2D tSky;uniform float uRot,uGain;uniform vec3 uTint;uniform vec3 uGround;
vec3 skyCol(vec3 d,float lod){float u=fract(atan(d.z,d.x)/6.2831853+uRot);float v=acos(clamp(d.y,-1.,1.))/1.5707963;vec3 e=textureLod(tSky,vec2(u,clamp(v,.002,.9965)),lod).rgb;return (exp2(e*9.002815)-1.)/8.*uGain*uTint;}`;
export const skyU={tSky:{value:null},uRot:{value:0},uGain:{value:1},uTint:{value:new THREE.Color(1,1,1)},uGround:{value:new THREE.Color(.2,.19,.13)}};
function mk(env){return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:!env,fog:false,uniforms:{...skyU,uSun:U.sunDir,uSC:{value:new THREE.Color()},uDisc:{value:1}},vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}`,fragmentShader:`varying vec3 d;uniform vec3 uSun,uSC;uniform float uDisc;${SKYFN}
void main(){vec3 n=normalize(d);vec3 c=skyCol(n,0.);${env?'if(n.y<0.)c=mix(c,uGround*uGain,(1.-smoothstep(-.12,0.,n.y)));':'float s=dot(n,uSun);c+=uSC*(smoothstep(.99994,.99997,s)*40.+pow(max(s,0.),1800.)*3.)*uDisc;'}gl_FragColor=vec4(min(c,vec3(60.)),1.);}`})}
export function buildSky(scene,renderer){dome=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),mk(false));dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);envScene=new THREE.Scene();envDome=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),mk(true));envDome.frustumCulled=false;envScene.add(envDome);pm=new THREE.PMREMGenerator(renderer);return dome}
export async function loadSky(k){const p=PRESETS[k];if(!cache[k]){const t=await tex(`sky/${p.sky}.jpg`,{srgb:false,max:Q.sky});t.wrapS=THREE.RepeatWrapping;cache[k]=t}return p}
export function sunVec(p){const a=p.az*Math.PI/180,e=p.el*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e))}
export async function setSky(k,scene,renderer){const p=await loadSky(k);const s=sunVec(p);U.sunDir.value.copy(s);U.sunCol.value.setRGB(...p.sun).multiplyScalar(p.I);skyU.tSky.value=cache[k];skyU.uGain.value=p.gain;skyU.uTint.value.setRGB(...(p.tint||[1,1,1]));const want=Math.atan2(s.z,s.x)/(2*Math.PI);skyU.uRot.value=p.u-want;dome.material.uniforms.uSC.value.setRGB(...p.sun).multiplyScalar(p.I*.5);dome.material.uniforms.uDisc.value=k==='night'?.25:1;
 const old=rt;rt=pm.fromScene(envScene,.02,.1,100);scene.environment=rt.texture;scene.environmentIntensity=p.env/Math.max(p.gain,.3)*Math.max(p.gain,.3);old?.dispose();
 scene.fog??=new THREE.FogExp2(0xffffff,.0001);scene.fog.color.setRGB(...p.fog);scene.fog.density=p.fd;return p}
