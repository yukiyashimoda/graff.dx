// 地のグラデーション。くすんだ青・藤色・淡い緑・水色がゆっくり溶け合う。
// 送るにつれて色の帯がずれ、文章の所（nestD）では白い字が読めるよう同じ色みのまま深くなる。
(()=>{
const cv=document.getElementById('grad');if(!cv)return;const no=b=>document.documentElement.classList.toggle('nogl',b);
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return no(true);
const FS=`#version 300 es
precision highp float;uniform vec2 S;uniform float t,Y,D;out vec4 o;
const int N=8;
// 上から下への色。淡い所（3・4番目）は、左が緑、右が藤色に分かれる
const vec3 A[N]=vec3[N](vec3(.384,.537,.604),vec3(.470,.580,.632),vec3(.600,.680,.722),vec3(.765,.785,.815),vec3(.715,.755,.745),vec3(.455,.580,.612),vec3(.505,.695,.745),vec3(.445,.620,.680));
const vec3 B[N]=vec3[N](vec3(.318,.482,.570),vec3(.370,.494,.580),vec3(.438,.505,.605),vec3(.500,.500,.590),vec3(.430,.515,.560),vec3(.300,.492,.565),vec3(.285,.540,.615),vec3(.295,.508,.595));
vec3 at(int i,float d,float x){i=(i+N*4)%N;vec3 a=A[i],b=B[i];if(i==3||i==4){a=mix(vec3(.735,.790,.735),vec3(.800,.752,.800),x);b=mix(vec3(.395,.530,.515),vec3(.560,.478,.585),x);if(i==4){a=mix(a,A[4],.45);b=mix(b,B[4],.45);}}return mix(a,b,d);}
// 隣の色とのつなぎ目に段が出ないよう、4点でなめらかに補う
vec3 ramp(float v,float d,float x){v*=float(N);float k=floor(v),f=v-k;int i=int(k);vec3 p=at(i-1,d,x),q=at(i,d,x),r=at(i+1,d,x),s=at(i+2,d,x);
 float g=f*f,h=g*f;return p*(1.-f)*(1.-f)*(1.-f)/6.+q*(3.*h-6.*g+4.)/6.+r*(-3.*h+3.*g+3.*f+1.)/6.+s*h/6.;}
void main(){vec2 u=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y)/S;float a=S.x/S.y;vec2 q=vec2((u.x-.5)*min(a,1.5),u.y);
 float w=sin(q.x*1.5+t*.10+1.1*sin(q.y*1.7-t*.07)),z=sin(q.y*2.0+q.x*1.1-t*.085);
 float v=u.y*.80-.085+.060*w+.035*z+Y;
 vec3 c=ramp(v,D,smoothstep(-.55,.55,q.x+.22*z));
 // 肌のような、あたたかい色をひとつだけ置く
 vec2 h=q-vec2(.34+.06*sin(t*.07),.70+.05*cos(t*.09));float g=exp(-dot(h*vec2(1.7,2.6),h*vec2(1.7,2.6))*2.6);
 c=mix(c,mix(vec3(.840,.752,.710),vec3(.585,.500,.545),D),g*.42);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
 o=vec4(c,1);}`;
const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log('描画の式の誤り',gl.getShaderInfoLog(x));return x};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return no(true);gl.useProgram(P);
const U={};for(const k of ['S','t','Y','D'])U[k]=gl.getUniformLocation(P,k);
let T=Number(new URLSearchParams(location.search).get('t'))||4,raf=0,t0=0,y=null,d=null,odd=0;
const tgt=()=>[window.nestY||0,window.nestD||0];
function size(){const s=Math.min(1,1100/Math.max(cv.clientWidth,cv.clientHeight));cv.width=Math.round(cv.clientWidth*s);cv.height=Math.round(cv.clientHeight*s);gl.viewport(0,0,cv.width,cv.height)}
function draw(){gl.uniform2f(U.S,cv.width,cv.height);gl.uniform1f(U.t,T);gl.uniform1f(U.Y,y);gl.uniform1f(U.D,d);gl.drawArrays(gl.TRIANGLES,0,3)}
const still=matchMedia('(prefers-reduced-motion:reduce)');
function loop(n){raf=0;const dt=t0?Math.min(n-t0,60):16;t0=n;T+=dt/1000;const [a,b]=tgt(),k=1-Math.exp(-dt/380),mv=Math.abs(a-y)+Math.abs(b-d)>.002;y+=(a-y)*k;d+=(b-d)*k;
 odd^=1;if(mv||odd)draw();if(!document.hidden&&!still.matches)raf=requestAnimationFrame(loop)}
const go=()=>{if(!raf&&!document.hidden&&!still.matches){t0=0;raf=requestAnimationFrame(loop)}};
[y,d]=tgt();size();draw();cv.style.opacity=1;go();
addEventListener('resize',()=>{size();draw()});document.addEventListener('visibilitychange',go);
addEventListener('scroll',()=>{if(still.matches){requestAnimationFrame(()=>{[y,d]=tgt();draw()})}else go()},{passive:true});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=1;cv.style.opacity=0;no(true)});
})();
