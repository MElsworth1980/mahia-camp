import * as THREE from 'three';
import {Kit,ground,tex,normalFrom,solidBox,solidCircle,rng,Q,U,clamp} from './core.js';
import {PX} from './veg.js';
export const M={};export const lamps={mats:[],pos:[]};
const AB=(a,b)=>[a-50,70-b];// (E-2021600, N-5663000) -> world
export async function materials(){const [wd,wn,fd,fn]=await Promise.all([tex('tex/wood_d.jpg',{repeat:true}),tex('tex/wood_n.jpg',{repeat:true,srgb:false}),tex('tex/fence_d.jpg',{repeat:true}),tex('tex/fence_n.jpg',{repeat:true,srgb:false})]);
 const S=o=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
 const corr=normalFrom((u)=>Math.sin(u*6.2832)*.5,32,4,1.5);corr.repeat.set(1/.12,1);
 const board=normalFrom((u,v)=>v,4,64,6);board.repeat.set(1,1/.17);
 const vlap=normalFrom((u)=>u<.12?0:1,64,4,1.1);vlap.repeat.set(1/.3,1);
 const blk=normalFrom((u,v)=>{const r=Math.floor(v*2),x=(u+r*.5)%1;return(v*2%1<.07||x<.035)?0:1},96,64,1.2);blk.repeat.set(1/.4,1/.4);
 const weave=normalFrom((u,v)=>Math.sin(u*50.27)*.5+Math.sin(v*50.27)*.5,64,64,.35);weave.repeat.set(9,9);
 for(const t of[wd,wn])t.repeat.set(.5,.5);for(const t of[fd,fn])t.repeat.set(.5,.5);
 Object.assign(M,{wall:S({normalMap:board,roughness:.72}),vwall:S({normalMap:vlap,roughness:.7}),block:S({normalMap:blk,roughness:.88}),plain:S({roughness:.62}),matte:S({roughness:.95}),roof:S({normalMap:corr,roughness:.42,metalness:.25,side:THREE.DoubleSide}),glass:S({color:0xffffff,roughness:.06,metalness:.0,envMapIntensity:1.5}),wood:S({map:wd,normalMap:wn,roughness:.86}),fence:S({map:fd,normalMap:fn,roughness:.95}),metal:S({roughness:.32,metalness:.9}),galv:S({roughness:.5,metalness:.7}),plastic:S({roughness:.4}),rubber:S({roughness:.92}),conc:S({roughness:.95}),
 paint:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.42,metalness:.45,clearcoat:1,clearcoatRoughness:.05}),alloy:S({roughness:.36,metalness:.85}),
 canvas:S({normalMap:weave,normalScale:new THREE.Vector2(.25,.25),roughness:.8,side:THREE.DoubleSide}),pvc:new THREE.MeshPhysicalMaterial({color:0xaab4b4,transparent:true,opacity:.34,roughness:.08,side:THREE.DoubleSide,depthWrite:false}),
 mesh:new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.62,roughness:.9,side:THREE.DoubleSide,depthWrite:false}),
 chrome:S({roughness:.12,metalness:1}),red:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2,emissive:0x330000}),
 lamp:new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffd9a0,emissiveIntensity:0,roughness:.4}),win:null});
 for(const k of['pvc','mesh'])M[k].userData.noCast=true;M.canvas.shadowSide=THREE.DoubleSide;
 M.win=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.07,emissive:0xffb866,emissiveIntensity:0,envMapIntensity:1.4});lamps.mats.push([M.lamp,5],[M.win,.55]);return M}
// rectangular block with roof. o:{x,z,ry,w(along ridge),d,y,eave,ridge,hip,over,wall,wc,rc,win}
export function block(k,o){const{x,z,ry,w,d,eave,ridge}=o,y=o.y??Math.min(ground(x,z),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>{const c=Math.cos(ry),s=Math.sin(ry);return ground(x+a*w/2*c+b*d/2*s,z-a*w/2*s+b*d/2*c)}));const ov=o.over??.45,wm=o.wall||'wall',wc=o.wc||'#e9e6dc',rc=o.rc||'#5b6b80',T='#f4f3ee';k.push(x,y,z,ry);const b0=o.lift||0;
 const W=w/2,D=d/2;const q=(m,a,b,c,e,col)=>k.quad(m,a,b,c,e,col);
 q(wm,[-W,b0-.3,D],[W,b0-.3,D],[W,eave,D],[-W,eave,D],wc);q(wm,[W,b0-.3,-D],[-W,b0-.3,-D],[-W,eave,-D],[W,eave,-D],wc);q(wm,[W,b0-.3,D],[W,b0-.3,-D],[W,eave,-D],[W,eave,D],wc);q(wm,[-W,b0-.3,-D],[-W,b0-.3,D],[-W,eave,D],[-W,eave,-D],wc);
 const rz=o.off||0;const hp=o.hip?Math.min(D,W*.8):0;const slope=(ridge-eave)/D,ed=eave-slope*ov,RW=W+ov;const a=[-RW+(hp?hp+ov*0:0),ridge,rz],b=[RW-(hp||0),ridge,rz];
 const uvq=(p)=>null;const roofq=(p0,p1,p2,p3)=>{const L=new THREE.Vector3(...p0).distanceTo(new THREE.Vector3(...p1)),HH=new THREE.Vector3(...p1).distanceTo(new THREE.Vector3(...p2));k.quad('roof',p0,p1,p2,p3,rc,[[0,0],[L,0],[L,HH],[0,HH]])};
 roofq([-RW,ed,D+ov],[RW,ed,D+ov],b,a);roofq([RW,ed,-D-ov],[-RW,ed,-D-ov],a,b);
 if(hp){roofq([RW,ed,D+ov],[RW,ed,-D-ov],b,b);roofq([-RW,ed,-D-ov],[-RW,ed,D+ov],a,a)}else{for(const s of[1,-1]){const X=s*W;const p=s>0?[[X,eave,D],[X,eave,-D],[X,ridge-.06,rz]]:[[X,eave,-D],[X,eave,D],[X,ridge-.06,rz]];k.quad(wm,p[0],p[1],p[2],p[2],wc,[[0,0],[d,0],[d/2,ridge-eave],[d/2,ridge-eave]])}
  // barge boards
  for(const s of[1,-1])for(const t of[1,-1]){const A=[s*RW,ed-.02,t*(D+ov)],B=[s*RW,ridge-.02,rz];k.rod('plain',A,B,.055,o.trim||T,4)}}
 // fascia + gutter, soffit
 for(const t of[1,-1])k.box('plain',0,ed-.14,t*(D+ov-.02),2*RW,.15,.06,o.trim||T);k.rod('roof',a,b,.07,rc,5);
 k.quad('plain',[-RW,ed-.12,-D-ov],[RW,ed-.12,-D-ov],[RW,ed-.12,D+ov],[-RW,ed-.12,D+ov],'#d9d7cf');
 const nW=o.win??1;if(nW){for(const lv of o.levels||[0]){const wy=b0+lv+.95;if(wy+1>eave+.2)continue;const row=(len,put,s)=>{const n=Math.max(1,Math.round(len/3.1));for(let i=0;i<n;i++){const t=-len/2+(i+.5)*len/n;const door=lv===0&&i===(n>>1)&&s===0;put(t,door)}};
  const one=(t,door,f)=>{const ww=door?.95:1.45,hh=door?2:1.05,yy=door?b0+.02:wy;f(t,yy,ww,hh)};
  row(w,(t,dr)=>one(t,dr,(t,y,a,h)=>win(k,t,y,D+.015,a,h,0)),0);row(w,(t,dr)=>one(t,0,(t,y,a,h)=>win(k,t,y,-D-.015,a,h,Math.PI)),1);if(d>4){row(d,(t)=>one(t,0,(t,y,a,h)=>win(k,W+.015,y,t,a,h,Math.PI/2)),2);row(d,(t)=>one(t,0,(t,y,a,h)=>win(k,-W-.015,y,t,a,h,-Math.PI/2)),3)}}}
 k.pop();if(!o.nosolid)solidBox(x,z,W,D,ry,ridge,y);return y}
function win(k,x,y,z,w,h,ry){k.push(x,y,z,ry);k.quad('win',[-w/2,0,.012],[w/2,0,.012],[w/2,h,.012],[-w/2,h,.012],'#27323a');const t=.05,c='#f3f3f0';k.box('plain',0,-t,0,w+2*t,t,.06,c).box('plain',0,h,0,w+2*t,t,.06,c).box('plain',-w/2-t/2,0,0,t,h,.06,c).box('plain',w/2+t/2,0,0,t,h,.06,c).box('plain',0,0,.004,.035,h,.04,c);k.pop()}
export function obb(p){let best=null;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];const t=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(t),s=Math.sin(t);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of p){const u=q[0]*c+q[1]*s,v=-q[0]*s+q[1]*c;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}const A=(x1-x0)*(y1-y0);if(!best||A<best.A){const u=(x0+x1)/2,v=(y0+y1)/2;best={A,x:u*c-v*s,z:u*s+v*c,w:x1-x0,d:y1-y0,ry:-t}}}if(best.d>best.w){[best.w,best.d]=[best.d,best.w];best.ry+=Math.PI/2}return best}
const area=p=>Math.abs(p.reduce((a,q,i)=>{const n=p[(i+1)%p.length];return a+q[0]*n[1]-n[0]*q[1]},0)/2);
const CAMPIDS=new Set([372661158,675885310,675885311,675885312,675885313,675885314,675885315]);
const hex=c=>'#'+c.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
export async function buildTown(scene){const L=await(await fetch('data/buildings.json')).json();const k=new Kit(),r=rng(9);const walls=['#ece8de','#f3f2ec','#dcd9cf','#c9d3d6','#d8cfbd','#aeb9ae','#e6dcc6','#8f9a9e'];
 for(const b of L){if(CAMPIDS.has(b.id))continue;const o=obb(b.p);if(o.w<2||o.d<1.8)continue;const cc=b.c.map(v=>v*1.12+8);const two=b.e>4.4;const lo=o.w*o.d<34;const m={x:o.x,z:o.z,ry:o.ry,w:o.w-.7,d:Math.max(1.6,o.d-.7),eave:Math.max(2.1,b.e-.1),ridge:Math.max(b.r,b.e+.35,2.5),rc:hex(cc),wc:walls[Math.floor(r()*walls.length)],wall:['wall','wall','vwall','block'][Math.floor(r()*4)],over:lo?.2:.4,hip:r()<.25,levels:two?[0,2.6]:[0],win:lo?0:1};
  if(area(b.p)/o.A<.74&&o.w*o.d>90){// split L shapes into two gables along the long axis
   const h=m.w/2;for(const s of[1,-1]){const cx=o.x+Math.cos(o.ry)*h/2*s,cz=o.z-Math.sin(o.ry)*h/2*s;block(k,{...m,x:cx,z:cz,w:h,d:m.d*(s>0?.95:.6),ridge:m.ridge-(s>0?0:.4)})}}else block(k,m)}
 const g=k.build(M);scene.add(g);return g}
const rect=(pts)=>obb(pts.map(p=>AB(...p)));const prect=pts=>obb(pts.map(p=>PX(...p)));
function deck(k,pts,h,rail,col='#c9a26c'){const o=prect(pts);const y=ground(o.x,o.z);k.push(o.x,y,o.z,o.ry);k.box('wood',0,-.1,0,o.w,h+.1,o.d,col);if(rail)for(const[a,b,l,t]of[[0,o.d/2,o.w,0],[0,-o.d/2,o.w,0],[o.w/2,0,o.d,1],[-o.w/2,0,o.d,1]]){if(rail.includes&&!rail.includes([0,1,2,3][[[0,o.d/2],[0,-o.d/2],[o.w/2,0],[-o.w/2,0]].findIndex(q=>q[0]===a&&q[1]===b)]))continue;k.push(a,h,b,t?Math.PI/2:0);railing(k,l,col);k.pop()}k.pop();return y+h}
function railing(k,l,col){k.box('wood',0,.95,0,l,.06,.12,col);k.box('wood',0,.12,0,l,.05,.05,col);const n=Math.round(l/.13);for(let i=0;i<=n;i++)k.box('wood',-l/2+i*l/n,.14,0,.035,.82,.03,col);for(let i=0;i<=Math.ceil(l/1.8);i++)k.box('wood',-l/2+i*l/Math.ceil(l/1.8),0,0,.09,1,.09,col)}
function fenceLine(k,pts,h,col='#cfc8bb',wire){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2.4)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,x0=a[0]+(b[0]-a[0])*t0,z0=a[1]+(b[1]-a[1])*t0,x1=a[0]+(b[0]-a[0])*t1,z1=a[1]+(b[1]-a[1])*t1,y0=ground(x0,z0),y1=ground(x1,z1),L=l/n;if(wire){k.box('fence',x0,y0-.1,z0,.1,h+.1,.1,j%4?'#8f877a':'#a39a8a');for(const q of[.3,.55,.8,1.05])k.rod('galv',[x0,y0+q*h/1.15,z0],[x1,y1+q*h/1.15,z1],.004,'#aaa',3)}
  else{const nx=Math.sin(ry)*.02,nz=Math.cos(ry)*.02;const u0=j*L*1.0,uv=[[0,u0],[0,u0+L],[h,u0+L],[h,u0]];for(const s of[1,-1]){const A=[x0+nx*s,y0,z0+nz*s],B=[x1+nx*s,y1,z1+nz*s],C=[x1+nx*s,y1+h,z1+nz*s],D=[x0+nx*s,y0+h,z0+nz*s];s>0?k.quad('fence',A,B,C,D,col,uv):k.quad('fence',B,A,D,C,col,[uv[1],uv[0],uv[3],uv[2]])}k.box('fence',x0,y0-.1,z0,.11,h+.12,.11,'#b5ad9d',ry);k.rod('fence',[x0,y0+h,z0],[x1,y1+h,z1],.035,'#c8c0b0',4)}}
  if(h>.9)solidBox((a[0]+b[0])/2,(a[1]+b[1])/2,l/2,.08,ry,h)}}
function tank(k,px,r,h,col='#dfe5dc'){const[x,z]=PX(...px),y=ground(x,z);k.cyl('plastic',x,y+h/2,z,r,r,h,col,26);for(let i=1;i<6;i++)k.geo('plastic',new THREE.TorusGeometry(r+.005,.025,5,26),col,k.at(x,y+h*i/6,z,Math.PI/2));k.cyl('plastic',x,y+h+.18,z,r,.35,.36,col,26);k.cyl('plastic',x,y+h+.4,z,.3,.3,.1,'#cfd6cc',14);solidCircle(x,z,r,h)}
export function picnic(k,x,z,ry,col='#b9b2a6'){k.push(x,ground(x,z),z,ry);for(let i=0;i<5;i++)k.box('wood',0,.72,-.3+i*.15,1.8,.04,.135,col);for(const s of[-1,1]){for(let i=0;i<2;i++)k.box('wood',0,.43,s*(.66+i*.13),1.8,.04,.12,col);k.box('wood',s*.65,.66,0,.06,.07,.72,col);k.box('wood',s*.65,.36,0,.06,.08,1.6,col);for(const t of[-1,1])k.rod('wood',[s*.65,0,t*.66],[s*.65,.72,t*.26],.04,col,4)}k.pop()}
export async function buildCamp(scene){const k=new Kit();const BL='#4d6687',LB='#4a9fcb',CR='#efece2',GR='#6d7f96';
 // laundry & showers block behind the 164-168 hedge
 {const o=rect([[61.1,75.5],[71.4,62.5],[61.6,54.8],[51.4,67.8]]);block(k,{...o,w:o.w-.9,d:o.d-.9,eave:2.5,ridge:4.35,rc:'#8593ad',wc:'#ddd8c9',wall:'block',over:.5});}
 // yard fence around it
 fenceLine(k,[[47,77.3],[59,84.8],[66.8,90.2],[70.2,88.8],[76.6,79]].map(p=>AB(...p)),1.7);fenceLine(k,[[76.6,79],[70.2,74.8]].map(p=>AB(...p)),1.7);fenceLine(k,[[70.3,74.8],[76.2,66.6],[71.3,62.6]].map(p=>AB(...p)),1.7);fenceLine(k,[[47,77.3],[54.8,68.6]].map(p=>AB(...p)),1.7);
 for(const p of[[1205,1024],[935,956],[557,1073],[1050,1675],[1129,628]])tank(k,p,p[0]===1129?1.9:1.65,p[0]===1129?2.5:2.2,p[0]===1129?'#5c7d69':'#dfe5dc');tank(k,[704,1637],1.6,2.4,'#b9cbb7');
 // two smaller toilet blocks with clear roof strips
 for(const[p,s]of[[[[107.8,115.9],[104.5,110],[112.5,105.5],[115.8,111.4]],1],[[[121.6,64.5],[124.3,58.5],[115.7,54.7],[113,60.7]],2]]){const o=rect(p);const y=block(k,{...o,w:o.w-.5,d:o.d-.5,eave:2.35,ridge:3.35,rc:'#7d90ab',wc:'#f1f0ea',wall:'block',over:.3});k.push(o.x,y,o.z,o.ry);for(const q of[-1.6,1.6])for(const t of[1,-1]){const e=t*(o.d/2+.02);k.quad('plain',t>0?[q-.4,2.36,e]:[q+.4,2.36,e],t>0?[q+.4,2.36,e]:[q-.4,2.36,e],[q+.4*t,3.36,0],[q-.4*t,3.36,0],'#e4dfcf')}k.pop()}
 // motel units 1-4, long brick-style wing with hipped end
 block(k,{...rect([[66.6,-11.6],[76.2,-10.5],[78.7,-30],[69,-31]]),eave:2.6,ridge:4.5,rc:'#6b7f9f',wc:CR,wall:'wall',over:.7,off:0});block(k,{...rect([[68.7,-29],[82,-27.6],[82.6,-36.8],[69.9,-38.4]]),eave:2.6,ridge:4.6,rc:'#6b7f9f',wc:CR,hip:1,over:.6});
 {const o=rect([[66.6,-11.6],[76.2,-10.5],[78.7,-30],[69,-31]]);k.push(o.x,ground(o.x,o.z),o.z,o.ry);k.box('conc',-o.w/2-.35,0,-.9,.9,4.9,1.4,'#c9b6a2');k.pop()}
 // lounge, dining & TV building with wide verandah roof
 {const o=rect([[39.6,51.8],[44.6,35.1],[21.8,28.4],[16.7,45.6]]);const y=block(k,{...o,w:o.w-5,d:o.d-5.4,eave:2.9,ridge:5.3,rc:'#5f789c',wc:'#c7ccd0',wall:'vwall',hip:1,over:2.6});k.push(o.x,y,o.z,o.ry);const W=o.w/2-.5,D=o.d/2-.5;for(let i=0;i<=6;i++)for(const t of[-1,1])k.box('plain',-W+i*W/3,0,t*D,.12,2.15,.12,'#eceae2');for(let i=1;i<5;i++)for(const t of[-1,1])k.box('plain',t*W,0,-D+i*D*2/5,.12,2.15,.12,'#eceae2');k.box('conc',0,-.02,0,o.w-.6,.1,o.d-.6,'#a9a7a0');
  k.quad('roof',[-4.6,5.0,1.4],[4.6,5.0,1.4],[4.6,5.75,0],[-4.6,5.75,0],LB);k.quad('roof',[4.6,5.0,-1.4],[-4.6,5.0,-1.4],[-4.6,5.75,0],[4.6,5.75,0],LB);k.pop()}
 block(k,{...rect([[21.9,47.1],[28.8,49],[28.5,55.4],[20.2,53]]),eave:2.6,ridge:3.8,rc:'#5f789c',wc:'#e6e6e0'});
 // white cabin with sun deck
 {deck(k,[[550,968],[655,960],[662,1035],[556,1042]],.45,[1,2]);const o=prect([[556,985],[622,978],[628,1030],[562,1037]]);block(k,{...o,y:ground(o.x,o.z)+.45,eave:2.5,ridge:3.9,rc:'#3b4048',wc:'#f4f4f1',over:.35,lift:0})}
 // little cabins 23 & 24
 for(const p of[[[597,1295],[627,1291],[632,1333],[602,1337]],[[606,1359],[636,1355],[641,1402],[611,1406]]]){const o=prect(p);const y=ground(o.x,o.z)+.35;block(k,{...o,y,eave:2.3,ridge:2.75,rc:GR,wc:CR,over:.35,win:1})}
 // two-storey motel (units 5-12) with west balcony and three stairs
 {const o=rect([[27.5,-.4],[37,1.4],[40.2,-14.7],[30.6,-16.5]]);const y=block(k,{...o,w:o.w,d:8.6,eave:5.3,ridge:6.9,rc:BL,wc:'#f3f1ea',wall:'vwall',levels:[0,2.7],over:.7});
  k.push(o.x,y,o.z,o.ry);const s=1;// find which side faces west
  const wx=Math.sin(o.ry);const sd=wx>0?-1:1;const zz=sd*(4.3+.85);k.box('wood',0,2.62,zz,o.w,.14,1.7,'#caa36c');k.push(0,2.76,sd*(4.3+1.65),0);railing(k,o.w,'#d8b47c');k.pop();for(let i=0;i<=6;i++)k.cyl('conc',-o.w/2+.3+i*(o.w-.6)/6,1.3,zz+sd*.7,.11,.11,2.6,'#ddd8cb',10);k.box('conc',0,-.05,zz,o.w,.12,1.9,'#b5b1a6');
  for(let q=0;q<3;q++){const x=-o.w/2+2.4+q*5;for(let i=0;i<13;i++)k.box('wood',x,2.55-i*.2,sd*(6.1+i*.27),1,.05,.27,'#caa36c');for(const e of[-.5,.5]){k.rod('wood',[x+e,2.65,sd*6],[x+e,.05,sd*9.5],.06,'#d8b47c',4);k.rod('wood',[x+e,3.65,sd*6],[x+e,1.05,sd*9.5],.05,'#d8b47c',4)}}k.pop()}
 block(k,{...rect([[38.6,-13],[47,-11.4],[48,-20.4],[39.4,-22]]),eave:5,ridge:6.2,rc:LB,wc:'#f0eee6',wall:'vwall',levels:[0,2.6],over:.45});
 block(k,{...rect([[37.5,1],[49.6,2.7],[52.4,-13],[40.4,-15]]),eave:2.9,ridge:4.5,rc:'#4f6f9d',wc:'#e4dcc9',wall:'block',over:.6});
 // reception + Tides Cafe
 {const o=rect([[39.2,-27.5],[48.7,-25.9],[51.3,-41],[42.1,-42.2]]);block(k,{...o,eave:5,ridge:6.4,rc:'#4b87b8',wc:'#f3f1ea',levels:[0,2.6],over:.5})}
 {const o=rect([[48.7,-26.4],[56.4,-27],[57.9,-35.6],[51,-41]]);block(k,{x:PX(805,1672)[0],z:PX(805,1672)[1],ry:rect([[39.2,-27.5],[48.7,-25.9],[51.3,-41],[42.1,-42.2]]).ry,w:14.5,d:8,eave:2.8,ridge:4,rc:'#55698c',wc:'#5a5f63',wall:'vwall',over:.6})}
 // cafe deck with umbrellas
 {const y=deck(k,[[768,1540],[820,1536],[822,1580],[770,1584]],.35);for(const p of[[785,1553],[805,1556],[782,1572]]){const[x,z]=PX(...p);k.cyl('metal',x,y+1.2,z,.03,.03,2.4,'#222');k.geo('canvas',new THREE.ConeGeometry(1.35,.55,8,1,true),'#1b2350',k.at(x,y+2.35,z));}picnic(k,...PX(797,1572),.3)}
 // sign at entrance
 {const[x,z]=PX(893,1748);const y=ground(x,z);signBoard(scene,x,y,z,Math.PI*.02,'MAHIA BEACH RESORT','Tides Cafe  ·  Reception')}
 // perimeter fences
 fenceLine(k,[[1552,530],[1530,740],[1500,1010],[1470,1290],[1437,1640]].map(p=>PX(...p)),1.75,'#b9b1a3');fenceLine(k,[[895,1727],[1080,1702],[1240,1690]].map(p=>PX(...p)),1.35);fenceLine(k,[[428,1428],[470,1570],[515,1717],[560,1742],[600,1747]].map(p=>PX(...p)),1.35);fenceLine(k,[[660,1742],[715,1737]].map(p=>PX(...p)),1.35);
 fenceLine(k,[[165,440],[200,600],[235,780],[290,1040],[345,1310],[420,1420]].map(p=>PX(...p)),1.15,0,1);fenceLine(k,[[160,440],[448,378]].map(p=>PX(...p)),1.2);
 playground(k);
 for(const p of[[1055,1053,.3],[430,1218,.1],[1300,700,.4],[1030,1605,0],[1052,1601,.05]])picnic(k,...PX(p[0],p[1]),p[2]);
 // sheds along the east fence
 for(const p of[[[1442,1205],[1468,1205],[1468,1278],[1442,1278]],[[1400,1310],[1452,1306],[1455,1358],[1403,1362]]]){const o=prect(p);block(k,{...o,eave:2.1,ridge:2.5,rc:'#8d979c',wc:'#59626a',wall:'vwall',win:0,over:.1})}
 const g=k.build(M);scene.add(g);
 posts(scene);poles(scene);return g}
function playground(k){const[x,z]=PX(905,1322);const y=ground(x,z);k.push(x,y,z,.35);k.cyl('matte',0,.02,0,5,5,.05,'#7d6a50',28);const P='#7a5a3a';for(const a of[-1.2,1.2])for(const b of[-1.2,1.2])k.cyl('wood',a,1.7,b,.08,.08,3.4,P,8);k.box('wood',0,1.35,0,2.6,.08,2.6,'#a17a4d');k.quad('plain',[-1.6,2.9,1.6],[1.6,2.9,1.6],[1.6,3.8,0],[-1.6,3.8,0],'#2f8f4e');k.quad('plain',[1.6,2.9,-1.6],[-1.6,2.9,-1.6],[-1.6,3.8,0],[1.6,3.8,0],'#2f8f4e');k.surf('plastic',(u,v)=>{const a=u*Math.PI;return[-Math.cos(a)*.33,1.4*(1-v)**1.3+.12-Math.sin(a)*.16+.12,1.3+v*3]},8,14,'#e8b91c');k.surf('plastic',(u,v)=>{const a=u*Math.PI;return[-Math.cos(a)*.34,1.4*(1-v)**1.3+.1-Math.sin(a)*.17+.12,1.3+v*3]},8,14,'#e8b91c',{flip:true});for(let i=0;i<5;i++)k.rod('wood',[-1.4,.25+i*.27,-.5],[-1.4,.25+i*.27,.5],.03,'#caa36c');k.pop();
 k.push(x-1,y,z+5.4,.35);for(const s of[-2.2,2.2])for(const t of[-1,1])k.rod('wood',[s,2.5,0],[s,0,t*1.1],.06,P,7);k.rod('wood',[-2.3,2.5,0],[2.3,2.5,0],.07,P,7);for(const s of[-1,1]){for(const t of[-.22,.22])k.rod('galv',[s+t,2.45,0],[s+t,.5,0],.008,'#aaa',4);k.box('rubber',s,.46,0,.5,.03,.2,'#222')}k.pop();
 {const[a,b]=PX(873,1393);k.push(a,ground(a,b),b,.15);dinghy(k,'#e3c414');k.pop()}solidBox(x,z,1.4,1.4,.35,3)}
export function dinghy(k,col){k.surf('plastic',(u,v)=>{const w=.75*Math.pow(Math.sin(Math.min(1,v*1.25+.12)*Math.PI/2),.6)*(v>.75?1-.1*(v-.75)*4:1),a=(u-.5)*Math.PI;return[Math.sin(a)*w,.62-Math.cos(a)*.5+(.25*(1-v)**3),-1.8+v*3.4]},14,18,col);k.surf('plastic',(u,v)=>{const w=.7*Math.pow(Math.sin(Math.min(1,v*1.25+.12)*Math.PI/2),.6),a=(u-.5)*Math.PI;return[Math.sin(a)*w,.64-Math.cos(a)*.46+(.25*(1-v)**3),-1.75+v*3.3]},14,18,col,{flip:true});k.box('wood',0,.45,.2,1.35,.04,.25,'#b58b57')}
export function signBoard(scene,x,y,z,ry,a,b){const c=document.createElement('canvas');c.width=1024;c.height=384;const g=c.getContext('2d');g.fillStyle='#fbfaf5';g.fillRect(0,0,1024,384);g.fillStyle='#17637e';g.fillRect(0,300,1024,84);g.fillStyle='#e58a2c';g.beginPath();g.arc(140,150,88,0,7);g.fill();g.fillStyle='#15374a';g.font='700 78px system-ui,sans-serif';g.fillText(a.split(' ').slice(0,2).join(' '),265,140);g.fillText(a.split(' ').slice(2).join(' '),265,225);g.fillStyle='#fff';g.font='500 44px system-ui,sans-serif';g.fillText(b,60,357);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,roughness:.5,side:THREE.DoubleSide});const q=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.98),m);q.position.set(x,y+1.75,z);q.rotation.y=ry;q.castShadow=true;scene.add(q);const k=new Kit();for(const s of[-1.2,1.2])k.box('wood',x+s*Math.cos(ry),y,z-s*Math.sin(ry)-.05,.1,2.3,.1,'#b8a58a');scene.add(k.build(M))}
// white bollard lights that carry the power outlets
function posts(scene){const k=new Kit();const P=[[65.6,91.5],[72.6,87.9],[79.4,76.9],[67.6,112.6],[78.8,104],[90.1,95.3],[101.4,86.6],[49.6,97.5],[59,99.3],[93.3,113.8],[108.8,103.4]].map(p=>AB(...p)).concat([[530,970],[560,860],[620,870],[720,900],[805,1100],[640,1270],[250,850],[380,960],[330,1180],[1180,890],[1290,840],[1130,1130],[1240,1180],[960,1210],[1200,1500],[1330,1500],[470,1350],[850,1200],[560,640],[420,560],[1100,360],[1330,480]].map(p=>PX(...p)));for(const[x,z]of P){const y=ground(x,z);k.cyl('plain',x,y+.75,z,.055,.05,1.5,'#f4f4f0',10);k.box('plain',x+.07,y+.75,z,.1,.2,.13,'#dfe3e4');k.cyl('lamp',x,y+1.58,z,.07,.09,.16,'#fffdf6',10);k.cyl('plain',x,y+1.71,z,.15,.02,.12,'#f7f7f3',12);lamps.pos.push([x,y+1.6,z]);solidCircle(x,z,.07,1.7)}const g=k.build(M);scene.add(g)}
function poles(scene){const k=new Kit();const P=[[222,1372],[60,560],[118,820],[-6,250],[365,1660],[850,1800],[1290,1790],[1547,620],[1490,1160],[1452,1380],[1590,280]].map(p=>PX(...p));for(const[x,z]of P){const y=ground(x,z);k.cyl('wood',x,y+4,z,.15,.11,8,'#a89b88',9);k.path('galv',[[x,y+7.6,z],[x+.5,y+8.2,z],[x+1.5,y+8.35,z]],.035,'#999');k.box('lamp',x+1.7,y+8.28,z,.5,.08,.18,'#fff');solidCircle(x,z,.16)}scene.add(k.build(M))}
