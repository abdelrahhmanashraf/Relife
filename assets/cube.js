(() => {
'use strict';
const box=document.querySelector('#cube');if(!box)return;const canvas=box.querySelector('canvas'),texture=new Image(),textureURL=new URL('cube-surface.webp',document.currentScript.src).href,controls=box.parentElement.querySelector('.cube-controls'),help=controls.querySelector('.cube-help'),ar=document.documentElement.lang==='ar',reduce=matchMedia('(prefers-reduced-motion: reduce)');
let gl,program,buffer,vertices=0,locations,ctx,mesh=[],soft=false,lastDraw=0,frame=0,textureReady=false,visible=false,initialised=false,failed=false,drag=false,px=0,py=0,rx=.31,ry=.52,tx=rx,ty=ry,hx=0,hy=0,hover=false,last=0,settled=false;
function fallback(){failed=true;box.classList.remove('ready');box.dataset.mode='image';canvas.hidden=true;controls.querySelectorAll('button').forEach(b=>b.hidden=true);help.textContent=ar?'تصوّر للمواد المستردة • عرض ثابت':'Recovered materials illustration • static view';cancelAnimationFrame(frame);frame=0}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function init(){if(initialised||failed||!textureReady)return;try{
if(location.protocol==='file:'){initSoftware();return}
gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl){initSoftware();return}
const vs=shader(gl.VERTEX_SHADER,`precision mediump float;attribute vec3 aPos;attribute vec3 aNormal;attribute vec3 aColor;attribute float aShine;attribute vec2 aUV;varying vec2 vUV;uniform mat4 uRot;uniform mat4 uProjection;uniform vec3 uShift;varying vec3 vN;varying vec3 vC;varying vec3 vP;varying float vS;void main(){vec3 pos=(uRot*vec4(aPos,1.0)).xyz+uShift;vN=normalize((uRot*vec4(aNormal,0.0)).xyz);vP=pos;vC=aColor;vS=aShine;vUV=aUV;gl_Position=uProjection*vec4(pos,1.0);}`);
const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vN;varying vec3 vC;varying vec3 vP;varying float vS;varying vec2 vUV;uniform sampler2D uTexture;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 eye=normalize(-vP);vec3 key=normalize(vec3(.65,1.2,1.3));vec3 rim=normalize(vec3(-1.0,-.10,-.15));float d=max(dot(n,key),0.0);float r=max(dot(n,rim),0.0);float spec=pow(max(dot(n,normalize(key+eye)),0.0),mix(12.0,40.0,vS))*(.13+.72*vS);float edge=pow(1.0-max(dot(n,eye),0.0),2.6);vec3 photo=texture2D(uTexture,clamp(vUV,0.001,0.999)).rgb;vec3 base=mix(photo,vC,.09);vec3 c=base*(.64+.43*d)+vec3(.025,.20,.25)*r*.44+vec3(.77,.92,1.0)*spec*.10+vec3(.09,.30,.32)*edge*.10;gl_FragColor=vec4(pow(clamp(c,0.0,1.0),vec3(.88)),1.0);}`);
program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
const geo=geometry();vertices=geo.length/12;buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geo),gl.STATIC_DRAW);[['aPos',3,0],['aNormal',3,3],['aColor',3,6],['aShine',1,9],['aUV',2,10]].forEach(([n,s,o])=>{const loc=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,s,gl.FLOAT,false,48,o*4)});
const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,texture);gl.uniform1i(gl.getUniformLocation(program,'uTexture'),0);locations={rot:gl.getUniformLocation(program,'uRot'),projection:gl.getUniformLocation(program,'uProjection'),shift:gl.getUniformLocation(program,'uShift')};gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);initialised=true;box.dataset.mode='webgl';box.dataset.vertices=String(vertices);resize();draw(0);box.classList.add('ready');wake();
}catch(e){console.warn('ReLife 3D fallback',e.message);fallback()}}
function geometry(low=false){
let seed=893147;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rng(),out=[];let U=[1,0,0],V=[0,1,0];
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=x=>{let d=Math.hypot(...x)||1;return x.map(v=>v/d)};
function tri(a,b,c,col,shine){const n=norm(cross(sub(b,a),sub(c,a)));for(const v of [a,b,c])out.push(...v,...n,...col,shine,.5+(v[0]*U[0]+v[1]*U[1]+v[2]*U[2])*.49,.5+(v[0]*V[0]+v[1]*V[1]+v[2]*V[2])*.49)}
// Six rough, densely packed surfaces. Each flake is actual folded polygonal geometry.
const mats=[
[[.64,.72,.72],.67,25],[[.88,.91,.88],.78,24],[[.27,.36,.38],.43,10],[[.025,.46,.52],.72,19],[[.075,.23,.40],.67,8],[[.46,.36,.24],.26,8],[[.38,.54,.55],.58,6]];
function material(){let n=rng()*100,mat=mats[0];for(let m of mats){mat=m;n-=m[2];if(n<=0)break}const f=rr(.71,1.20);return [mat[0].map(v=>Math.min(.96,v*f)),mat[1]]}
const faces=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
for(const [n,u,v] of faces){U=u;V=v;
function place(x,y,z){let edge=Math.max(0,Math.abs(x)-.86,Math.abs(y)-.86);let h=z-edge*.24;return n.map((k,i)=>k*h+u[i]*x+v[i]*y)}
// Underlying compressed material, uneven mosaic rather than a smooth solid face.
const g=low?8:15;for(let i=0;i<g;i++)for(let j=0;j<g;j++){let x=-1+i*2/g,y=-1+j*2/g,s=2/g;let [col,k]=material();col=col.map(v=>v*.67);let a=place(x,y,.90),b=place(x+s,y,.90),c=place(x+s,y+s,.90),d=place(x,y+s,.90);tri(a,b,c,col,k*.5);tri(a,c,d,col,k*.5)}
// Stratified random packing with multiple sheets across each face. The separate shards overlap and fold at varied angles.
for(let layer=0;layer<3;layer++){const g=low?(layer===2?9:10):(layer===2?13:18);for(let i=0;i<g;i++)for(let j=0;j<g;j++){
if(layer===2&&rng()<.21)continue;let x=-1+(i+.5)*2/g+rr(-.06,.06),y=-1+(j+.5)*2/g+rr(-.06,.06),z=.955+layer*.024+rr(-.013,.022),angle=rr(0,Math.PI*2),r1=rr(.055,.142)*(layer===2?1.3:1),r2=r1*rr(.48,1.15),len=4+Math.floor(rng()*4),pts=[],tiltX=rr(-.32,.32),tiltY=rr(-.32,.32);let [col,sh]=material();for(let p=0;p<len;p++){let a=p*Math.PI*2/len+rr(-.25,.25),dx=Math.cos(a)*r1*rr(.68,1.18),dy=Math.sin(a)*r2*rr(.68,1.18);let x2=dx*Math.cos(angle)-dy*Math.sin(angle),y2=dx*Math.sin(angle)+dy*Math.cos(angle);pts.push(place(x+x2,y+y2,z+dx*tiltX+dy*tiltY+rr(-.012,.025)))}
let center=place(x+rr(-.015,.015),y+rr(-.015,.015),z+rr(.003,.023));for(let p=0;p<len;p++){let c=col.map(v=>Math.min(1,v*rr(.82,1.17)));tri(center,pts[p],pts[(p+1)%len],c,sh);if(layer===2&&!low){let a=pts[p],b=pts[(p+1)%len],depth=rr(.006,.017),a2=a.map((v,i)=>v-n[i]*depth),b2=b.map((v,i)=>v-n[i]*depth);tri(a,a2,b,c.map(v=>v*.63),sh*.7);tri(a2,b2,b,c.map(v=>v*.7),sh*.7)}}
}}
}
return out}
function rot(x,y){let a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y);return new Float32Array([c,b*d,-a*d,0,0,a,b,0,d,-b*c,a*c,0,0,0,0,1])}
function projection(ratio){const f=1/Math.tan(38*Math.PI/360),near=.1,far=30;return new Float32Array([f/ratio,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])}
function initSoftware(){
try{ctx=canvas.getContext('2d',{alpha:true});if(!ctx){fallback();return}soft=true;
const faces=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]],g=9;
function noise(x,y,z){return Math.sin(x*31.7+y*49.3+z*73.1)*Math.cos(x*71+y*41+z*27)}
function node(n,u,v,x,y){const p=n.map((k,i)=>k+u[i]*x+v[i]*y);let edge=Math.max(Math.abs(x),Math.abs(y));const r=noise(...p)*.027;return p.map((a,i)=>a*(1+r-(edge>.99?.008:0)))}
for(let fi=0;fi<6;fi++){const [n,u,v]=faces[fi];let points=[];for(let y=0;y<=g;y++)for(let x=0;x<=g;x++){const a=x/g,b=y/g;points.push({p:node(n,u,v,a*2-1,1-b*2),uv:[fi%2?1-a:a,fi===2||fi===3?1-b:b]})}for(let y=0;y<g;y++)for(let x=0;x<g;x++){let a=points[y*(g+1)+x],b=points[y*(g+1)+x+1],c=points[(y+1)*(g+1)+x+1],d=points[(y+1)*(g+1)+x];mesh.push({p:[a,b,c],n},{p:[a,c,d],n})}}
vertices=mesh.length*3;initialised=true;box.dataset.mode='software-3d';box.dataset.vertices=String(vertices);resize();draw(0);box.classList.add('ready');wake();
}catch(e){console.warn('ReLife software graphics fallback',e.message);fallback()}}
function drawSoftware(now){
const w=canvas.width,h=canvas.height,m=rot(rx,ry),f=h*.5/Math.tan(38*Math.PI/360),cy=h*.5-(reduce.matches?0:Math.sin(now*.0012)*h*.014),cx=w*.5,paths=[];
const transform=v=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];
for(const tr of mesh){const n=transform(tr.n);let p=tr.p.map(v=>transform(v.p));const z=(p[0][2]+p[1][2]+p[2][2])/3;if(n[2]<=.02)continue;const lam=Math.max(0,n[0]*.30+n[1]*.70+n[2]*.64);const pts=p.map(v=>[cx+v[0]*f/(5.55-v[2]),cy-v[1]*f/(5.55-v[2])]);paths.push([z,pts,tr.p.map(a=>[a.uv[0]*texture.width,a.uv[1]*texture.height]),.16*(1-lam),Math.max(0,-n[0])*.16])}
paths.sort((a,b)=>a[0]-b[0]);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
for(const [z,p,uv,shade,rim] of paths){
const [[x1,y1],[x2,y2],[x3,y3]]=p,[[u1,v1],[u2,v2],[u3,v3]]=uv;
const den=u1*(v2-v3)+u2*(v3-v1)+u3*(v1-v2);if(Math.abs(den)<.0001)continue;
const a=(x1*(v2-v3)+x2*(v3-v1)+x3*(v1-v2))/den,b=(y1*(v2-v3)+y2*(v3-v1)+y3*(v1-v2))/den,c=(x1*(u3-u2)+x2*(u1-u3)+x3*(u2-u1))/den,d=(y1*(u3-u2)+y2*(u1-u3)+y3*(u2-u1))/den,e=(x1*(u2*v3-u3*v2)+x2*(u3*v1-u1*v3)+x3*(u1*v2-u2*v1))/den,ff=(y1*(u2*v3-u3*v2)+y2*(u3*v1-u1*v3)+y3*(u1*v2-u2*v1))/den;
// Slightly overlap adjacent microtriangles to avoid antialias cracks.
const x=(x1+x2+x3)/3,y=(y1+y2+y3)/3,ext=p.map(([px,py])=>{const len=Math.hypot(px-x,py-y)||1;return [px+(px-x)*.65/len,py+(py-y)*.65/len]});
ctx.save();ctx.beginPath();ctx.moveTo(...ext[0]);ctx.lineTo(...ext[1]);ctx.lineTo(...ext[2]);ctx.closePath();ctx.clip();ctx.setTransform(a,b,c,d,e,ff);ctx.drawImage(texture,0,0);ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(3,17,23,'+shade+')';ctx.fillRect(0,0,w,h);if(rim>.01){ctx.fillStyle='rgba(0,194,211,'+rim+')';ctx.fillRect(0,0,w,h)}ctx.restore()
}
}
function resize(){if(!initialised)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,soft?1.15:1.6);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(!soft){gl.viewport(0,0,canvas.width,canvas.height);gl.uniformMatrix4fv(locations.projection,false,projection(w/h));}draw(performance.now())}
function draw(now){if(!initialised||failed)return;if(soft){drawSoftware(now);box.dataset.rotation=rx.toFixed(3)+','+ry.toFixed(3);return}const bob=reduce.matches?0:Math.sin(now*.0012)*.055;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(locations.rot,false,rot(rx,ry));gl.uniform3f(locations.shift,0,bob,-5.55);gl.drawArrays(gl.TRIANGLES,0,vertices);box.dataset.rotation=rx.toFixed(3)+','+ry.toFixed(3)}
function tick(now){frame=0;if(!initialised||failed||!visible||document.hidden)return;const dt=last?Math.min(34,now-last):16;last=now;const ease=1-Math.exp(-dt*.011);if(!drag&&!hover&&!reduce.matches)ty+=dt*.00012;const x=tx+(hover&&!drag?hy:0),y=ty+(hover&&!drag?hx:0);rx+=(x-rx)*ease;ry+=(y-ry)*ease;if(!soft||now-lastDraw>42||reduce.matches){draw(now);lastDraw=now}settled=Math.abs(rx-x)+Math.abs(ry-y)<.001;if(!reduce.matches||!settled||drag)frame=requestAnimationFrame(tick)}
function wake(){if(initialised&&!frame&&visible&&!document.hidden&&!failed){last=0;frame=requestAnimationFrame(tick)}}
function stop(){cancelAnimationFrame(frame);frame=0;last=0}
canvas.hidden=false;canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;wake()}});canvas.addEventListener('pointermove',e=>{if(drag){let dx=e.clientX-px,dy=e.clientY-py;ty+=dx*.009;tx=Math.max(-1.28,Math.min(1.28,tx+dy*.009));px=e.clientX;py=e.clientY;wake()}else if(e.pointerType==='mouse'){let r=canvas.getBoundingClientRect();hx=(e.clientX-r.left-r.width/2)/r.width*.8;hy=(e.clientY-r.top-r.height/2)/r.height*.55;wake()}});
canvas.addEventListener('pointerleave',()=>{hover=false;hx=hy=0;wake()});canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=true;hx=hy=0;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId);wake()});function release(){drag=false;wake()}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home'){tx=.31;ty=.52}else if(e.key==='ArrowLeft')ty-=.35;else if(e.key==='ArrowRight')ty+=.35;else tx=Math.max(-1.28,Math.min(1.28,tx+(e.key==='ArrowUp'?-.3:.3)));wake()}});
controls.querySelectorAll('[data-rotate]').forEach(b=>b.addEventListener('click',()=>{ty+=Number(b.dataset.rotate)*.65;wake()}));controls.querySelector('[data-reset]').addEventListener('click',()=>{tx=.31;ty=.52;hx=hy=0;wake()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());reduce.addEventListener('change',wake);
if('ResizeObserver'in window)new ResizeObserver(resize).observe(box);else addEventListener('resize',resize);
texture.onload=()=>{textureReady=true;if(visible){init();wake()}};texture.onerror=fallback;texture.src=textureURL;
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){init();wake()}else stop()},{rootMargin:'80px'}).observe(box);else{visible=true;init()}
})();
