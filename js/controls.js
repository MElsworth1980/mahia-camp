import * as THREE from 'three';
import {ground,collide,clamp,SEA} from './core.js';
export class Controls{constructor(cv,cam){this.cam=cam;this.p=new THREE.Vector3();this.yaw=0;this.pitch=0;this.fly=false;this.run=true;this.k={};this.v=new THREE.Vector3();this.vy=0;this.eye=1.68;this.bob=0;this.on=false;this.st={x:0,y:0};this.ud=0;
 addEventListener('keydown',e=>{if(!this.on||e.target.closest?.('dialog,input'))return;this.k[e.code]=1;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!e.target.closest?.('button'))e.preventDefault();if(e.code==='KeyF')this.toggleFly()});addEventListener('keyup',e=>this.k[e.code]=0);addEventListener('blur',()=>this.k={});
 cv.addEventListener('pointerdown',e=>{if(!this.on)return;cv.setPointerCapture?.(e.pointerId);if(e.pointerType==='touch'){document.body.classList.add('touch');if(e.clientX<innerWidth*.42&&this.sid==null){this.sid=e.pointerId;this.so=[e.clientX,e.clientY];stick.style.left=e.clientX-62+'px';stick.style.top=e.clientY-62+'px';stick.style.bottom='auto'}else if(this.lid==null){this.lid=e.pointerId;this.lo=[e.clientX,e.clientY]}}else{this.lid=e.pointerId;this.lo=[e.clientX,e.clientY];if(!document.pointerLockElement)try{cv.requestPointerLock?.()?.catch?.(()=>{})}catch{}}});
 const stick=document.getElementById('stick'),nub=stick.firstElementChild;
 cv.addEventListener('pointermove',e=>{if(document.pointerLockElement===cv){this.look(e.movementX,e.movementY,.0021);return}if(e.pointerId===this.sid){let x=(e.clientX-this.so[0])/50,y=(e.clientY-this.so[1])/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}this.st={x,y};nub.style.transform=`translate(${x*38}px,${y*38}px)`}else if(e.pointerId===this.lid){this.look(e.clientX-this.lo[0],e.clientY-this.lo[1],e.pointerType==='touch'?.0052:.0035);this.lo=[e.clientX,e.clientY]}});
 const up=e=>{if(e.pointerId===this.sid){this.sid=null;this.st={x:0,y:0};nub.style.transform=''}if(e.pointerId===this.lid)this.lid=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{if(this.fly)this.p.y=Math.max(ground(this.p.x,this.p.z)+1.7,this.p.y+e.deltaY*.02*Math.max(1,this.h/20))},{passive:true})}
 look(x,y,s){this.yaw-=x*s;this.pitch=clamp(this.pitch-y*s,-1.5,1.5)}
 toggleFly(v){this.fly=v??!this.fly;if(this.fly&&this.h<4)this.lift=8;this.onfly?.(this.fly)}
 set(x,z,yaw,pitch=0,h=null){this.p.set(x,(h??this.eye)+Math.max(SEA-.9,ground(x,z)),z);this.yaw=yaw;this.pitch=pitch;this.v.set(0,0,0);this.lift=0;this.toggleFly(h!=null);this.lift=0;this.sync()}
 get h(){return this.p.y-ground(this.p.x,this.p.z)}
 sync(){this.cam.position.copy(this.p);this.cam.position.y+=Math.sin(this.bob)*.022;this.cam.rotation.set(this.pitch,this.yaw,0,'YXZ')}
 update(dt){const k=this.k;let f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-this.st.y,s=(k.KeyD?1:0)-(k.KeyA?1:0)+this.st.x;const tr=(k.ArrowLeft?1:0)-(k.ArrowRight?1:0);this.yaw+=tr*dt*1.7;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const run=!!this.run!==!!(k.ShiftLeft||k.ShiftRight);let sp=this.fly?(run?3:1)*clamp(5+this.h*.55,6,140):run?5.6:1.75;
  const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);const up=this.fly?Math.sin(this.pitch)*f:0,hz=this.fly?Math.cos(this.pitch):1;const tx=(-sy*f*hz+cy*s)*sp,tz=(-cy*f*hz-sy*s)*sp;const a=1-Math.exp(-dt*(this.fly?4:10));this.v.x+=(tx-this.v.x)*a;this.v.z+=(tz-this.v.z)*a;
  const ox=this.p.x,oz=this.p.z;this.p.x=clamp(this.p.x+this.v.x*dt,-3500,2500);this.p.z=clamp(this.p.z+this.v.z*dt,-4000,3500);
  let g=ground(this.p.x,this.p.z);
  if(this.fly){const vy=(up+(k.Space||k.KeyE?1:0)-(k.KeyC||k.KeyQ?1:0)+this.ud)*sp+(this.lift>0?7:0);if(this.lift>0)this.lift-=dt*7;this.v.y+=(vy-this.v.y)*a;this.p.y+=this.v.y*dt;this.p.y=clamp(this.p.y,Math.max(g,SEA)+1.2,900);if(this.h<9)collide(this.p,.35,this.p.y-1.2)}
  else{// wade no deeper than the waist, no walking up cliffs
   if(g<SEA-1.05||(g-ground(ox,oz)>Math.hypot(this.p.x-ox,this.p.z-oz)*1.25)){this.p.x=ox;this.p.z=oz;g=ground(ox,oz)}collide(this.p,.32,this.p.y-this.eye+.35);g=ground(this.p.x,this.p.z);const want=Math.max(g,SEA-1.1)+this.eye;if(k.Space&&this.p.y<want+.02)this.vy=3.6;this.vy-=9.8*dt;const y=this.p.y+this.vy*dt;if(y<=want){this.p.y+=(want-this.p.y)*(1-Math.exp(-dt*16));this.vy=0}else this.p.y=y;this.v.y=0;const d=Math.hypot(this.v.x,this.v.z);this.bob+=d*dt*(run?2.3:3.6)}
  this.sync()}}
