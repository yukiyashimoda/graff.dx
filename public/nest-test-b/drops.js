// ロゴの上を水滴がゆっくり転がり、くっつき、分かれる。水滴ごしのロゴは屈折する。
// 文章の所では数を減らして淡くなり、左右へ広がる。奥には小さくぼけた水滴がある。
// 水滴の高さを1枚の面として計算し（近い水滴はなめらかにつながる）、面の傾きで光を曲げてロゴを読む。
(()=>{
const box=document.getElementById('home'),cv=document.getElementById('drops'),mark=document.getElementById('mark');
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
const N=8,F=7,FS=`#version 300 es
precision highp float;
uniform vec2 S;uniform float px;uniform vec4 L;uniform float K;uniform vec4 B[${N}];uniform vec3 M[${N}];uniform vec4 G[${F}];uniform float A,Q,V;uniform sampler2D T;out vec4 o;
const vec3 INK=vec3(.112,.122,.262);
vec3 paper(vec2 p){return mix(vec3(.957,.96,.972),vec3(.885,.895,.922),clamp(p.y/S.y*.8+p.x/S.x*.2,0.,1.));}
float logo(vec2 p){vec2 u=(p-L.xy)/L.zw;float a=texture(T,u).a;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;return A*clamp((a-.5)/clamp(fwidth(a),.02,1.)+.5,0.,1.);}
// 奥の水滴：焦点の外にあるので、ふちも陰もぼける
vec3 back(vec2 p){vec3 c=paper(p);for(int i=0;i<${F};i++){vec2 e=(p-G[i].xy)/G[i].z;float d=length(e),w=G[i].w,s=.62-.38*e.y;if(d>1.+w*3.)continue;
 float z=(d-.93)/w,l=exp(-z*z)*.17*s+smoothstep(.45,1.,d)*smoothstep(1.+w,1.-w,d)*.10*s; // ぼけた細い輪郭と、縁の沈み
 vec3 v=c*(1.-l*vec3(1.,.95,.8))+.022*smoothstep(1.,.2,length(e-vec2(.1,.45)))*smoothstep(1.,.8,d);
 v+=.10*smoothstep(.34,0.,length((e-vec2(-.36,-.5))*vec2(.8,1.15)));c=mix(c,v,1.-(.6+.24*V)*Q);}return c;}
// 高さの2乗（xは値、yzは傾き）
vec3 field(vec2 p){float s=0.;vec2 g=vec2(0);float m=-1e9;float q[${N}];vec2 d[${N}];
 for(int i=0;i<${N};i++){vec2 e=p-B[i].xy;vec2 c=vec2(M[i].x*e.x+M[i].y*e.y,M[i].y*e.x+M[i].z*e.y);q[i]=B[i].z-dot(e,c);d[i]=c;m=max(m,q[i]);}
 for(int i=0;i<${N};i++){float w=exp((q[i]-m)/K);s+=w;g+=w*d[i];}
 return vec3(m+K*log(s),g/s);}
// まわりの明るさ（上に大きな窓、横は少し暗い）
float env(vec3 r){float up=-r.y;return mix(.60,1.04,smoothstep(-.25,.75,up))-.22*smoothstep(.5,1.,abs(r.x))+.12*smoothstep(.35,.95,-up);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,S.y/px*0.+gl_FragCoord.y)*px;p.y=S.y-p.y;
 vec3 f=field(p);float gl2=length(f.yz)*2.+1e-4,edge=clamp(f.x/gl2/px+.5,0.,1.);
 vec3 bg=back(p),b0=bg;
 vec3 fs=field(p-vec2(.006,.016)*S.y);float sh=smoothstep(-1.1*K,1.6*K,fs.x);
 vec3 col=mix(bg*(1.-.075*sh*vec3(1.,.96,.86)),INK,logo(p));
 float h=sqrt(max(f.x,0.)),r=length(vec3(f.yz,h));vec3 n=vec3(f.yz,h)/max(r,1e-3);
 float c=1.-n.z;
 // まん中は素直に、縁へ寄るほど強く曲げる（縁では裏返る）
 vec3 R=refract(vec3(0,0,-1),n,1./1.36);float t=(h*.75+r*(.12+2.1*c*c))/max(-R.z,.05);vec2 u=p+R.xy*t;
 float ink=logo(u)*(1.-smoothstep(.86,.97,c));
 vec3 body=back(u)*1.012;
 body*=1.-vec3(.30,.285,.235)*smoothstep(.25,1.,c)*(.62-.38*n.y);        // 縁へ向かって沈む
 body+=vec3(.05,.05,.045)*smoothstep(.15,.85,n.y+.25*n.x)*smoothstep(.05,.5,c); // 下側に光がたまる
 vec3 w=mix(body,INK*(.9+.35*c),ink);
 float fr=.02+.98*pow(c,4.6);w=mix(w,vec3(.955,.965,.99)*env(reflect(vec3(0,0,-1),n)),fr*.75);
 w*=1.-.42*smoothstep(.72,.985,c)*(.62-.38*n.y);                         // 細い輪郭
 vec2 q=vec2(dot(n,normalize(vec3(.83,-.56,0))),dot(n,normalize(vec3(-.46,-.68,.57))));
 float hl=smoothstep(.93,.965,q.y)*smoothstep(.42,.2,abs(q.x+.02));w=mix(w,vec3(1),hl*.62);
 col=mix(col,w,edge);col=mix(col,b0,Q*(.52+.32*V)*(1.-logo(p)));
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 o=vec4(col,1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log('描画の式の誤り',gl.getShaderInfoLog(x));return x};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;gl.useProgram(P);
const U={};for(const k of ['S','px','L','K','B','M','T','G','A','Q','V'])U[k]=gl.getUniformLocation(P,k);
let W,H,R0,dpr=Math.min(devicePixelRatio||1,2),ready=false,raf=0,t0=0,T=Number(new URLSearchParams(location.search).get('t'))||6,slow=0,cnt=0;
// 大きさ、通り道の広さ、速さ、ずれ
const D=[[.128,.24,.13,.105,.083,0,1.2],[.108,.30,.16,.088,.117,2.1,.3],[.090,.34,.12,.097,.094,4.0,2.6],[.070,.38,.22,.076,.109,1.0,4.4],[.056,.20,.15,.119,.121,5.2,.9],[.112,.36,.20,.071,.064,3.1,3.7],[.042,.31,.10,.113,.127,.6,5.5],[.034,.27,.18,.121,.102,2.8,2.0]];
// 文章の所での大きさの倍率、横と縦の広がり
const C=[[1.15,.46,.34],[0,.4,.3],[1,.5,.4],[0,.4,.3],[.9,.44,.42],[1.05,.52,.3],[0,.4,.3],[1,.42,.38]];
// 奥の水滴：横、縦、大きさ、ぼけ、速さ、ずれ
const E=[[.12,.24,.036,.1,.050,0],[.86,.16,.028,.13,.043,1.7],[.70,.80,.044,.085,.038,3.1],[.26,.84,.024,.15,.055,4.4],[.48,.12,.018,.18,.047,2.3],[.94,.58,.032,.11,.041,5.2],[.05,.62,.020,.17,.052,.8]];
const g=new Float32Array(F*4);let q=1-(window.nestA??1);
const b=new Float32Array(N*4),m=new Float32Array(N*3);
function size(){W=cv.clientWidth;H=cv.clientHeight;R0=Math.sqrt(W*H);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);gl.viewport(0,0,cv.width,cv.height);
 const c=cv.getBoundingClientRect(),r=mark.getBoundingClientRect(),y=mark.offsetTop;gl.uniform2f(U.S,W,H);gl.uniform1f(U.px,W/cv.width);gl.uniform4f(U.L,mark.offsetLeft,y,r.width,r.height);
 size.cy=y+r.height/2;const k=.033*R0;gl.uniform1f(U.K,k*k)}
function draw(){const ay=Math.min(H,W*1.6),l=(a,b)=>a+(b-a)*q;
 D.forEach((d,i)=>{const [s,x0,y0,w1,w2,p1,p2]=d,r=s*R0*l(1,C[i][0]),ax=l(x0,C[i][1]),by=l(y0,C[i][2]);
  const x=W/2+W*ax*(Math.sin(T*w1+p1)+.22*Math.sin(T*w1*2.3+p2)),y=size.cy+ay*by*(Math.sin(T*w2+p2)+.22*Math.sin(T*w2*1.9+p1));
  const a=T*.11+p1+p2,e=.13*Math.sin(T*.37+p1)+.05,co=Math.cos(2*a)*e,si=Math.sin(2*a)*e;
  b.set([x,y,r*r-R0*R0*.02*(C[i][0]?0:q*q),0],i*4);m.set([1+co,si,1-co],i*3)});
 E.forEach((e,i)=>g.set([W*(e[0]+.05*Math.sin(T*e[4]*1.6+e[5])),H*(e[1]+.05*Math.sin(T*e[4]*2+e[5]*2)),e[2]*R0,e[3]],i*4));
 gl.uniform4fv(U.G,g);gl.uniform1f(U.A,window.nestA??1);gl.uniform1f(U.Q,q);gl.uniform1f(U.V,window.nestV??0);gl.uniform4fv(U.B,b);gl.uniform3fv(U.M,m);gl.drawArrays(gl.TRIANGLES,0,3)}
const still=matchMedia('(prefers-reduced-motion:reduce)');
const off=()=>document.hidden||still.matches;
let odd=0;
function loop(t){raf=0;const dt=t0?t-t0:16;t0=t;T+=Math.min(dt,50)/1250;q+=(1-(window.nestA??1)-q)*(1-Math.exp(-Math.min(dt,50)/700));
 // 重い端末では描く細かさを下げる（省電力の毎秒30回では下げない）
 if(dt<200){slow+=dt;if(++cnt===45){if(slow/cnt>36&&dpr>.8){dpr=Math.max(.75,dpr*.75);size()}slow=cnt=0}}
 // 文章の所は動きが小さいので、描くのは2回に1回
 odd^=1;if(q<.9||odd)draw();if(!off())raf=requestAnimationFrame(loop)}
const go=()=>{if(ready&&!raf&&!off()){t0=0;slow=cnt=0;raf=requestAnimationFrame(loop)}};
// 動きを減らす設定の人には、ロゴの濃さだけを合わせて止まったまま描く
addEventListener('scroll',()=>{if(ready&&still.matches)requestAnimationFrame(()=>{q=0;draw()});else go()},{passive:true});document.addEventListener('visibilitychange',go);
addEventListener('resize',()=>{if(ready){size();draw()}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;cancelAnimationFrame(raf);box.classList.remove('on')});
const im=new Image();im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
 for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 ready=true;size();draw();box.classList.add('on');go()};im.src=cv.dataset.logo;
})();
