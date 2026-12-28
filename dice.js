/* The dice: a red glass die, thrown out of its button by the laws of motion. When it has come to rest it springs up, turns over and is the cover of the title that it picked.
   Everything is worked out here, with nothing loaded from outside. app.js starts it, and opens the title at once where a browser cannot draw it */
const glass = (() => {
  /* The picture of the die. For every point of the screen a line of sight is followed: into the glass, bent, colored by the way it goes, thrown back
     inside, and out again to the lamps of the room or to the table. The table gets a shadow with the red light in it, and a mirror picture */
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 uMid,uRad;uniform float uFoc,uFloor,uCard,uShine,uSig,uStage;uniform vec3 uC,uX,uB;uniform mat3 uV,uM,uK;uniform sampler2D uTex;
const vec3 SIG=vec3(.10,2.15,1.75),KEY=vec3(-.4657,.8467,-.2540);
float sat(float x){return clamp(x,0.,1.);}
float sd(vec3 p){vec2 q=abs(p.xy)-uB.xy+uRad.x;float a=length(max(q,0.))+min(max(q.x,q.y),0.)-uRad.x;vec2 w=vec2(a,abs(p.z)-uB.z)+uRad.y;return min(max(w.x,w.y),0.)+length(max(w,0.))-uRad.y;}
vec3 nrm(vec3 p,float w){vec2 e=vec2(1.,-1.)*max(.002,w*.8);return normalize(e.xyy*sd(p+e.xyy)+e.yyx*sd(p+e.yyx)+e.yxy*sd(p+e.yxy)+e.xxx*sd(p+e.xxx));}
vec2 slab(vec3 o,vec3 d,vec3 b){vec3 m=1./d,n=m*o,k=abs(m)*b,a=-n-k,c=k-n;return vec2(max(max(a.x,a.y),a.z),min(min(c.x,c.y),c.z));}
float box(vec2 p,vec2 c,vec2 s,float e){vec2 q=abs(p-c)-s;return smoothstep(e,-e,max(q.x,q.y));}
vec3 room(vec3 d,float k){
vec3 c=vec3(.010,.011,.015)+vec3(.050,.055,.070)*sat(d.y*.6+.4);
if(d.y>.03){vec2 u=d.xz/d.y;float b=box(u,vec2(-.62,-1.16),vec2(.62,.50),.03+k);vec2 w=abs(fract(u*vec2(2.42,3.)+vec2(0.,.48))-.5);b*=1.-.85*(1.-smoothstep(.02,.05+k,min(w.x,w.y)));c+=vec3(1.,.97,.94)*b*(2.1+1.5*sat(.5-u.x));c+=vec3(.86,.92,1.)*1.7*box(u,vec2(1.45,.35),vec2(.13,.85),.05+k);c+=vec3(1.,.96,.9)*26.*mix(1.,.22,sat(k*5.))*smoothstep(.10+k,.05,length(u-vec2(.55,.30)));}
if(d.x<-.03){vec2 u=d.zy/-d.x;c+=vec3(1.,.95,.92)*2.5*box(u,vec2(.45,.70),vec2(.17,.62),.05+k);}
if(d.x>.03){vec2 u=d.zy/d.x;c+=vec3(.80,.89,1.)*2.2*box(u,vec2(.15,.62),vec2(.13,.62),.05+k);}
if(d.z>.03){vec2 u=d.xy/d.z;c+=vec3(1.,.95,.92)*.55*box(u,vec2(-.35,.75),vec2(.75,.12),.08+k);}
if(d.z<-.03){vec2 u=d.xy/-d.z;c+=vec3(1.,.93,.9)*1.5*box(u,vec2(.25,.34),vec2(1.1,.09),.06+k);}
return c;}
float pips(vec3 p,float px){vec3 k=uK*p,a=abs(uK*(p/uB));vec2 u;float n;
if(a.x>a.y&&a.x>a.z){u=k.yz;n=k.x>0.?1.:6.;}else if(a.y>a.z){u=k.zx;n=k.y>0.?2.:5.;}else{u=k.xy;n=k.z>0.?3.:4.;}
const float G=.47;float d=9.;if(mod(n,2.)>.5)d=length(u);
if(n>1.5)d=min(d,min(length(u-G),length(u+G)));if(n>3.5)d=min(d,min(length(u-vec2(G,-G)),length(u-vec2(-G,G))));if(n>5.5)d=min(d,min(length(u-vec2(G,0.)),length(u+vec2(G,0.))));
return smoothstep(px,-px,d-.178);}
vec3 through(vec3 q){vec3 o=(q-uX)*uM,d=KEY*uM,m=1./abs(d),a=-o*sign(d),n=(a-uB)*m,f=(a+uB)*m;float in_=max(max(n.x,n.y),n.z),out_=min(min(f.x,f.y),f.z);if(out_<0.)return vec3(1.);
vec3 g=(n-f.yzx)/(m+m.yzx),k=(n-f.zxy)/(m+m.zxy);float s=max(max(max(g.x,g.y),g.z),max(max(k.x,k.y),k.z)),e=.035+.085*max(0.,min(in_,out_));if(s>e)return vec3(1.);
float w=max(out_-in_,0.),sp=max(pips(o+d*max(in_,0.),.03+e),pips(o+d*out_,.03+e)),far=smoothstep(.15,.36,e),v=mix(.30,1.,smoothstep(.0,.5,w))+.45*smoothstep(.35,.62,w)*smoothstep(1.05,.70,w); // far: high above the table all of it runs together
return mix(vec3(1.),exp(-SIG*uSig*(w*.8+.12))*mix(v*(1.-.75*sp),.82,far),smoothstep(e,-e,s));}
float pool(vec3 q){vec2 u=(q.xz-vec2(-.6,-1.2))*vec2(.115,.105);return .10+.90*exp(-dot(u,u)*2.1);}
vec3 table(vec3 T,float m){return vec3(.046,.047,.052)*m*T+vec3(.60,.018,.016)*(1.-T.g)*T.r*m*.36;}
vec3 meets(vec3 p,vec3 d,float k){vec3 w=uX+uM*p,v=uM*d;if(v.y>-.002)return room(v,k);
float t=-w.y/v.y;vec3 q=w+v*t;float near=exp(-1.3*max(0.,length(q.xz-uX.xz)-.6));return 2.4*table(through(q),pool(q))+vec3(.60,.022,.02)*near*.24;}
float fres(float c){float x=1.-c;return .040+.96*x*x*x*x*x;}
vec3 glass(vec3 p,vec3 d,vec3 n,float px,bool rich){
float c=sat(-dot(d,n)),f=fres(c),flat_=smoothstep(.94,.995,max(max(abs(n.x),abs(n.y)),abs(n.z)));vec3 r=refract(d,n,.671),acc=vec3(0.),thr=vec3(1.),q=p;
vec3 nw=uM*n;float lit=sat(dot(nw,KEY)),m=pips(p,px)*flat_,in_=max(-dot(r,n),.2);
vec3 spot=vec3(.98,.965,.95)*(.20+.80*lit+.16*sat(nw.z)+.10*sat(nw.x));
float wall=pips(p+r*(min(.085,uB.z*.5)/in_),px)*flat_;
for(int i=0;i<3;i++){if(i>0&&!rich)break;
vec3 k=(sign(r)*uB-q)/r;float t=min(k.x,min(k.y,k.z));vec3 e=q+r*t,o=k.x<=t+1e-4?vec3(sign(r.x),0.,0.):k.y<=t+1e-4?vec3(0.,sign(r.y),0.):vec3(0.,0.,sign(r.z));
thr*=exp(-SIG*uSig*t);float b=pips(e,px*1.7);acc+=thr*b*vec3(1.,.95,.92)*(.30+.62*sat(dot(uM*o,KEY)*.5+.5));thr*=1.-b;
vec3 u=smoothstep(uB-.15,uB,abs(e));float g2=max(min(u.x,u.y),max(min(u.y,u.z),min(u.x,u.z)));thr*=1.-.62*smoothstep(.10,.55,g2)*(1.-.75*smoothstep(.62,1.,g2));
vec3 x=refract(r,-o,1.49);float g=dot(x,x)<.01?1.:fres(sat(dot(x,o)));if(g<.999)acc+=thr*(1.-g)*meets(e,x,.04);thr*=g;r=reflect(r,-o);q=clamp(e,-uB,uB)*.9995;}
acc+=thr*vec3(.30,.010,.012);
vec3 body=acc+vec3(.050,.0015,.002);
body=mix(body,vec3(.80,.50,.48)*(.22+.55*lit),wall*(1.-m)*.85);
body=mix(body,spot,m);return rich?mix(body,meets(p,reflect(d,n),.22*(1.-flat_)),f):body;}
vec3 film(vec3 c){float m=max(max(c.r,c.g),max(c.b,1e-4)),t=m*.95;t=(t*(2.51*t+.03))/(t*(2.43*t+.59)+.14);t=min(t,1.);vec3 h=c/m;h=mix(h,vec3(1.),.7*smoothstep(3.,11.,m));return pow(h*t,vec3(1./2.2));}
float march(vec3 o,vec3 d,float px,out float cov){cov=0.;vec2 h=slab(o,d,uB+px*2.);if(h.x>h.y||h.y<0.)return -1.;float t=max(h.x,0.),best=9.,tb=t;
for(int i=0;i<26;i++){float s=sd(o+d*t)/px;if(s<best){best=s;tb=t;}if(s<.1){cov=1.;return t;}t+=s*px;if(t>h.y+px)break;}
cov=sat(1.-best);return cov>0.?tb:-1.;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
vec2 p=gl_FragCoord.xy-uMid;vec3 rd=normalize(uV*vec3(p,uFoc));vec3 o=(uC-uX)*uM,d=rd*uM;float px=length(uC-uX)/uFoc,cov;
vec3 col=vec3(0.);float al=0.;float t=march(o,d,px,cov);
if(cov<.999){
if(rd.y<-.01){vec3 q=uC-rd*(uC.y/rd.y);float m=pool(q);vec3 l=vec3(.046,.047,.052)*m,v=q-uX;
if(uFloor>0.){vec3 T=vec3(1.);if(length(v.xz+KEY.xz*(uX.y/KEY.y))<2.3+.1*uX.y)T=mix(T,through(q),uFloor);
float near=length(v.xz);if(near<4.)l=table(T,m)*mix(1.-uFloor*.85*exp(-1.9*max(0.,sd(v*uM)))*sat(1.5-.42*(uX.y-1.)),1.,.35*(1.-T.g));else l=table(T,m);
vec3 r=vec3(rd.x,-rd.y,rd.z),c=cross(v,r);if(dot(c,c)<3.2&&uX.y<3.6){float mc;vec3 oo=v*uM,dd=r*uM;float tt=march(oo,dd,px*1.5,mc);if(tt>0.){vec3 h=oo+dd*tt,n=nrm(h,px*2.);float hh=(uX+uM*h).y,fl=smoothstep(.94,.998,max(max(abs(n.x),abs(n.y)),abs(n.z)));l=mix(l,glass(h,dd,n,px*1.6,false),mc*fl*uFloor*exp(-hh*.95)*(.12+.9*fres(-rd.y)));}}}
col=film(l)*uStage;al=uStage;}
else{col=film(vec3(.0046,.0047,.0052))*uStage;al=uStage;}
col+=(hash(gl_FragCoord.xy)-.5)/255.*uStage;}
if(cov>0.){vec3 h=o+d*t,n=nrm(h,px);vec3 g=film(glass(h,d,n,px,true));
if(uCard>0.){float front=smoothstep(.25,.7,n.z),c=sat(-dot(d,n));vec2 u=h.xy/uB.xy*.5+.5;vec3 tx=texture2D(uTex,vec2(u.x,1.-u.y)).rgb;
if(uShine>0.){vec3 r=uM*reflect(d,n)*uV;r.xy/=max(-r.z,.05);float w=r.x*.9+r.y*.45,b=(smoothstep(.040,.022,abs(w-.44))+.6*smoothstep(.014,.006,abs(w-.515)))*smoothstep(.985,.999,n.z); // two bands of light run over the glass as it turns
vec3 lin=pow(tx,vec3(2.2))*mix(1.,.3+.7*c*c,uShine)+(vec3(.36,.355,.34)*b+meets(h,reflect(d,n),.25)*fres(c)*.5)*uShine;tx=mix(tx,pow(min(lin,1.),vec3(1./2.2)),smoothstep(0.,.05,uShine));}g=mix(g,tx,uCard*front);}
col=mix(col,g,cov);al=mix(al,1.,cov);}
gl_FragColor=vec4(col,al);}`;
  /* A cube of half size 1 with round corners, thrown on a table. Every corner is a small ball, every touch gives a push with friction. The inertia of a cube is
     the same around every axis. Only + - * / and square roots are used here, so every browser works out the very same roll */
  function toss([x, y, z, vx, vy, vz, wx, wy, wz, a, b, c, d], G, E, MU) {
    const R = .1, L = .9, I = 2 / 3, H = 1 / 480, C = [], P = [], hits = []; for (let i = 0; i < 8; i++) C.push([i & 1 ? L : -L, i & 2 ? L : -L, i & 4 ? L : -L]); let still = 0, last = -99, n = Math.sqrt(a * a + b * b + c * c + d * d); a /= n; b /= n; c /= n; d /= n;
    for (let s = 0; s < 1400; s++) {
      if (s % 4 === 0) P.push([x, y, z, a, b, c, d]); vy -= G * H; const T = []; let hard = 0;
      const m = [1 - 2 * (c * c + d * d), 2 * (b * c - a * d), 2 * (b * d + a * c), 2 * (b * c + a * d), 1 - 2 * (b * b + d * d), 2 * (c * d - a * b), 2 * (b * d - a * c), 2 * (c * d + a * b), 1 - 2 * (b * b + c * c)];
      for (const l of C) {
        const q = m[3] * l[0] + m[4] * l[1] + m[5] * l[2], D = y + q - R; if (D > .004) continue; const p = m[0] * l[0] + m[1] * l[1] + m[2] * l[2], t = m[6] * l[0] + m[7] * l[1] + m[8] * l[2], ey = q - R, un = vy + wz * p - wx * t;
        T.push({ x: p, y: ey, z: t, j: 0, fx: 0, fz: 0, b: (un < -1.6 ? -E * un : 0) + Math.min(6, Math.max(0, -D - .004) * 60) }); if (un < hard) hard = un
      }
      for (let k = 0; k < 10; k++) for (const t of T) { // the push up, then the friction
        let u = vy + wz * t.x - wx * t.z, K = 1 + (t.x * t.x + t.z * t.z) / I, was = t.j; t.j = Math.max(0, was + (t.b - u) / K); let j = t.j - was; vy += j; wx -= t.z * j / I; wz += t.x * j / I;
        const ux = vx + wy * t.z - wz * t.y, uz = vz + wx * t.y - wy * t.x, sp = Math.sqrt(ux * ux + uz * uz); if (sp < 1e-6) continue; const f = ux / sp, g = uz / sp, X = t.y * g, Y = t.z * f - t.x * g, Z = -t.y * f, Kt = 1 + (X * X + Y * Y + Z * Z) / I;
        let fx = t.fx - f * sp / Kt, fz = t.fz - g * sp / Kt; const l = Math.sqrt(fx * fx + fz * fz), lim = MU * t.j; if (l > lim) { fx *= lim / l; fz *= lim / l } const gx = fx - t.fx, gz = fz - t.fz; t.fx = fx; t.fz = fz; vx += gx; vz += gz; wx += t.y * gz / I; wy += (t.z * gx - t.x * gz) / I; wz -= t.y * gx / I
      }
      if (hard < -3 && s - last > 24) { hits.push([s / 480, -hard]); last = s }
      const f = 1 - .25 * H, h = H / 2; wx *= f; wy *= f; wz *= f; x += vx * H; y += vy * H; z += vz * H;
      const A = a - h * (wx * b + wy * c + wz * d), B = b + h * (wx * a + wy * d - wz * c), e = c + h * (wy * a + wz * b - wx * d), g = d + h * (wz * a + wx * c - wy * b); n = Math.sqrt(A * A + B * B + e * e + g * g); a = A / n; b = B / n; c = e / n; d = g / n;
      still = T.length > 3 && vx * vx + vy * vy + vz * vz < .1 && wx * wx + wy * wy + wz * wz < .2 ? still + 1 : 0; if (still > 14) return { P, hits, t: s / 480 }
    }
    return null
  }
  /* throws that are good to watch, picked from a million: where it starts, how it flies and turns, then gravity, bounce and grip. Each ends in suspense, on a corner or on an edge */
  const THROWS = [
    [0, 4.524, 0, 11.837, -0.94, 0, 8.877, -10.13, -28.125, -0.911, 0.247, 0.198, 0.266, 67.6, 0.44, 0.24],
    [0, 3.516, 0, 12.088, -0.932, 0, -3.858, 12.347, -24.788, -0.45, 0.516, 0.639, -0.351, 77.2, 0.49, 0.28],
    [0, 4.357, 0, 8.061, 0.84, 0, 6.596, -8.716, -23.739, -0.189, -0.781, 0.577, -0.146, 61.6, 0.53, 0.27],
    [0, 3.705, 0, 9.157, 1.496, 0, -4.458, 10.721, -21.5, 0.938, 0.075, 0.256, 0.222, 72.3, 0.56, 0.33],
    [0, 4.398, 0, 11.913, -1.238, 0, 7.807, -11.938, -28.38, 0.58, 0.016, 0.207, 0.787, 70.3, 0.43, 0.35],
    [0, 3.523, 0, 9.711, 1.861, 0, 9.005, 2.263, -27.561, -0.301, 0.143, -0.824, -0.459, 70.4, 0.44, 0.32],
    [0, 3.806, 0, 11.674, 0.078, 0, -2.389, -9.068, -28.216, 0.449, -0.479, -0.313, -0.687, 76.5, 0.43, 0.33],
    [0, 4.451, 0, 7.921, 0.561, 0, -2.808, 11.85, -27.632, -0.031, -0.83, 0.503, -0.237, 74.8, 0.48, 0.34],
    [0, 3.719, 0, 7.863, -2.195, 0, -0.587, 5.411, -27.078, -0.209, 0.933, -0.036, -0.29, 75.8, 0.46, 0.27],
    [0, 4.156, 0, 7.884, -4.661, 0, -1.359, -10.031, -23.166, -0.906, 0.35, 0.141, 0.192, 76.8, 0.51, 0.25],
    [0, 3.488, 0, 8.541, -0.257, 0, 4.322, -10.319, -27.56, -0.719, -0.267, 0.24, -0.595, 74.2, 0.44, 0.41],
    [0, 4.111, 0, 12.555, 0.344, 0, -1.675, -1.912, -26.132, 0.325, 0.702, 0.274, 0.571, 64.8, 0.45, 0.43],
    [0, 4.395, 0, 8.391, 2.293, 0, -7.908, 11.106, -26.144, -0.519, -0.411, -0.169, 0.73, 71.7, 0.45, 0.45],
    [0, 4.004, 0, 10.364, 1.917, 0, 5.895, -7.786, -23.367, 0.04, 0.084, 0.752, 0.652, 68.6, 0.49, 0.3],
    [0, 4.412, 0, 7.886, -3.148, 0, -8.228, 8.105, -28.523, 0.723, 0.263, 0.093, -0.632, 61.7, 0.46, 0.24],
    [0, 4.072, 0, 11.306, 0.512, 0, -5.942, -2.314, -29.49, 0.449, -0.384, 0.265, 0.762, 67.9, 0.43, 0.27],
    [0, 4.578, 0, 8.386, -0.077, 0, -1.024, -12.472, -26.006, 0.092, -0.727, 0.118, 0.67, 71.4, 0.45, 0.3],
    [0, 4.436, 0, 8.002, -1.481, 0, -4.286, -11.482, -28.631, 0.832, -0.465, 0.165, 0.255, 76, 0.46, 0.32]
  ];

  /* ---------- small tools ---------- */
  const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => (t = clamp(t), t * t * (3 - 2 * t)), HALF = Math.PI / 2;
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  /* 3 x 3, column after column, as the graphics chip wants it */
  const mat = ([a, b, c, d]) => [1 - 2 * (c * c + d * d), 2 * (b * c + a * d), 2 * (b * d - a * c), 2 * (b * c - a * d), 1 - 2 * (b * b + d * d), 2 * (c * d + a * b), 2 * (b * d + a * c), 2 * (c * d - a * b), 1 - 2 * (b * b + c * c)];
  const by = (a, b) => [0, 1, 2].flatMap(c => [0, 1, 2].map(r => a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2])), flip = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  const about = (x, y, z, a) => { const s = Math.sin(a / 2); return [Math.cos(a / 2), x * s, y * s, z * s] };

  /* ---------- the drawing board ---------- */
  let cv, gl, prog, U, stop = null, no = false; // stop: ends the roll that is running. no: this browser cannot draw it
  /* warm() hands the program to the graphics chip and does not wait for it, so it can run while the page is used. When the chip has it, boot() makes everything ready.
     A press on the dice calls boot() too, in case it comes earlier */
  function warm() {
    if (no || gl && !gl.isContextLost()) return; cv = document.createElement('canvas'); cv.width = cv.height = 1; U = null; gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false }); if (!gl) return no = true;
    cv.addEventListener('webglcontextlost', () => stop?.()); prog = gl.createProgram(); // the phone took the drawing board away
    for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(prog, x) } gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); gl.flush();
    const x = gl.getExtension('KHR_parallel_shader_compile'), look = () => { if (U || gl.isContextLost()) return; if (!x || gl.getProgramParameter(prog, x.COMPLETION_STATUS_KHR)) boot(); else setTimeout(look, 200) }; setTimeout(look, x ? 200 : 2500)
  }
  function boot() {
    warm(); if (no) return false; if (U) return true; if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { no = !gl.isContextLost(); return false } gl.useProgram(prog); const [P, C] = [gl.TEXTURE_2D, gl.CLAMP_TO_EDGE];
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (let i = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(prog, i).name; U[n] = gl.getUniformLocation(prog, n) }
    gl.bindTexture(P, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]]) gl.texParameteri(P, k, v);
    gl.texImage2D(P, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.clearColor(0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); return true // the first drawing makes the browser get the rest ready
  }

  /* ---------- the way of the die ---------- */
  const D = 13, PH = 58 * Math.PI / 180, sn = Math.sin(PH), cs = Math.cos(PH); // the eye: how far away it is and how steep it looks down on the table
  /* A throw is turned around so that it comes from the button, and moved so that it ends in the middle. It may be mirrored too, and it ends a little askew, so two sides show.
     Of all these ways the one is taken that stays on the screen best. dx, dz: where the button is. room: how far the screen reaches from the middle to a side, up and down */
  function path(o, dx, dz, room) {
    const r = toss(o, o[13], o[14], o[15]), P = r.P, e = P[P.length - 1], turn = a => about(0, -1, 0, a), near = v => v - Math.round(v / HALF) * HALF; let best;
    const yaw = q => { const m = mat(q); let k = 0; for (const i of [1, 2]) if (Math.abs(m[i * 3 + 1]) > Math.abs(m[k * 3 + 1])) k = i; const j = (k + 1) % 3 * 3; return Math.atan2(m[j + 2], m[j]) };
    for (const s of [1, -1]) for (const askew of [.42, -.42, .27, -.27, .57, -.57]) {
      const q = s > 0 ? p => p.slice(3) : p => [p[3], -p[4], -p[5], p[6]], to = Math.atan2(-dz, -dx) - Math.atan2((e[2] - P[0][2]) * s, e[0] - P[0][0]), a = to + askew - near(yaw(mul(turn(to), q(e)))), c = Math.cos(a), i = Math.sin(a);
      const go = p => { const x = p[0] - e[0], z = (p[2] - e[2]) * s; return [x * c - z * i, p[1], x * i + z * c] }; let out = 0;
      for (let n = 24; n < P.length; n += 3) { const [x, y, z] = go(P[n]), k = D / (D - (y - .9) * sn - z * cs), u = (y - .9) * cs - z * sn; out = Math.max(out, (Math.abs(x) + 1.4) * k - room[0], (u + 1.4) * k - room[1], (1.4 - u) * k - room[2]) }
      const bad = out * 2 + .4 * Math.abs(a - to); if (!best || bad < best.bad) best = { bad, out, go, q, t: turn(a) }
    }
    const way = P.map(p => [...best.go(p), ...mul(best.t, best.q(p))]), f = way[way.length - 1], off = p => 1 - Math.abs(p[3] * f[3] + p[4] * f[4] + p[5] * f[5] + p[6] * f[6]); let n = way.length - 1; while (n > 0 && off(way[n]) < 5e-5 && Math.abs(way[n][1] - 1) < .02) n--; // the last trembling is too small to see
    return { way, end: (n + 1) / 120, hits: r.hits, out: best.out }
  }
  const at = ({ way }, t) => { const u = Math.max(0, Math.min(way.length - 1.001, t * 120)), i = u | 0, f = u - i, a = way[i], b = way[i + 1], s = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -f : f, q = [3, 4, 5, 6].map(k => a[k] * (1 - f) + b[k] * s), n = Math.hypot(...q); return [[0, 1, 2].map(k => mix(a[k], b[k], f)), q.map(v => v / n)] };

  /* from: the middle of the button and half the width of its picture. slot(): where the cover belongs on the title page, asked when the page comes up.
     tap: a light tap for each hard knock. dark: nothing behind the roll shows any more. page: the title page may come up. done: the die has gone. The answer ends the roll at once, or sends the cover */
  let prev = 99;
  function roll({ box, from: [bx, by0, br], tap, dark, page, slot, done, pick }) {
    const W = innerWidth, H = innerHeight, DEEP = 120, mx = W / 2, my = H * .46, S = Math.min(W * .148, H * .088, 84);
    const F = [0, -sn, -cs], Up = [0, cs, -sn], V = [1, 0, 0, ...Up, 0, sn, cs]; // the eye looks down on the table. V: right, up, toward the viewer
    let K = Math.min(3, devicePixelRatio || 1); const size = () => { cv.width = Math.round(W * K); cv.height = Math.round((H + DEEP) * K); K = gl.drawingBufferWidth / W; gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight) }; // the board reaches below the page: an iPhone shows a strip there
    cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H + DEEP}px`; box.append(cv); size();
    let plan; for (let i = 0; i < 5 && !(plan?.out < .05); i++) { let n = pick ?? Math.random() * (THROWS.length - 1) | 0; if (pick == null && n >= prev) n++; const p = path(THROWS[n], (bx - mx) / S, (by0 - my) / S / sn, [mx / S, my / S, (H - my) / S]); if (!plan || p.out < plan.out) plan = { ...p, n } } prev = plan.n; // not the same throw twice in a row
    const T0 = Math.min(.27, plan.hits[0][0] - .01), REST = plan.end, UP = REST + .13; let PAGE = UP + .56, END = PAGE + .52;
    /* the card's own axes: x to the right, y toward the viewer and z down while it lies on the table. same: how they sit on the die */
    const [, q1] = at(plan, 99), m1 = mat(q1), yaw = [0, 1, 2].map(i => Math.atan2(-m1[i * 3], m1[i * 3 + 2])).filter((v, i) => Math.abs(m1[i * 3 + 1]) < .7).flatMap(v => [v, v > 0 ? v - Math.PI : v + Math.PI]).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
    const lie = by(mat(about(0, 1, 0, -yaw)), [1, 0, 0, 0, 0, 1, 0, -1, 0]), same = by(flip(m1), lie).map(Math.round), odd = (() => { let q = mat([1, 0, 0, 0]); for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) q = by(mat(about(...v, HALF * (Math.random() * 4 | 0))), q); return q.map(Math.round) })(), spots = by(odd, same);
    let sent = 0, raf = 0, t0 = 0, last = 0, dim = false, paged = false, over = false, sl = null;
    const send = c => { if (!over) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); sent = 1 } };
    /* what moves on springs once the die has come to rest: place and size on the screen, the turn, the shape */
    const sp = {}, spring = (k, v, to, w, z) => sp[k] = { v, to, w, z, d: sp[k]?.d || 0 }, run = dt => { for (const k in sp) { const s = sp[k]; s.d += (s.w * s.w * (s.to - s.v) - 2 * s.z * s.w * s.d) * dt; s.v += s.d * dt } };
    const see = (X, f, eye) => { const r = X.map((v, i) => v - eye[i]), z = r[0] * F[0] + r[1] * F[1] + r[2] * F[2]; return [mx + r[0] * f / z, my - (r[1] * Up[1] + r[2] * Up[2]) * f / z, f / z] }; // where a point of the room is on the screen, and how large one unit is there
    const put = (x, y, k, f, eye) => { const z = f / k, a = (x - mx) / k, b = (my - y) / k; return [0, 1, 2].map(i => eye[i] + F[i] * z + Up[i] * b + (i ? 0 : a)) };
    let up = false;
    function draw(t) {
      const u = clamp(t / REST), T = [0, .9, 0], f = S * D * (.94 + .10 * ease(u)), eye = T.map((v, i) => v - F[i] * D); let X, M, B = [1, 1, 1], R = [.1, .1], sig = 1, card = 0, shine = 1, floor = 1, st = ease(t / .24);
      if (t < UP) {
        const [x, q] = at(plan, t); X = x; M = by(mat(q), same);
        if (t < T0) { const e = 1 - (1 - (t / T0) ** 1.5) ** 2.5, [a, b, k] = see(X, f, eye); floor = e ** 5; X = put(mix(bx, a, e), mix(by0, b, e), mix(br, k, e), f, eye) } // out of the button: small at first, then on its way
      } else {
        if (!up) { up = true; const [a, b, k] = see([0, 1, 0], f, eye), big = Math.min(W * .28, H * .15, 150); spring('x', a, W / 2, 11, 1); spring('y', b, H * .42, 11, 1); spring('k', k, big, 11, 1); spring('a', Math.PI - (HALF - PH), 0, 10.4, .82); spring('b', yaw, 0, 10, 1); spring('m', 0, 1, 14, 1); spring('l', 0, 0, 17, 1); last = UP }
        while (last < Math.min(t, END + .1)) { if (last >= PAGE && !sl) { sl = slot(); if (sl) { spring('x', sp.x.v, sl.x + sl.w / 2, 12.5, 1); spring('y', sp.y.v, sl.y + sl.h / 2, 12.5, 1); spring('k', sp.k.v, sl.w / 2, 12.5, 1) } } sp.l.to = Math.max(-.5, Math.min(.5, sp.x.d * .0009)); run(1 / 480); last += 1 / 480 } // it leans the way it flies
        const g = clamp((t - PAGE) / (END - PAGE)), z = ease((g - .32) / .68), v = n => sp[n].v, m = clamp(v('m')); let [x, y, k] = [v('x'), v('y'), v('k')]; if (sl && z) { x = mix(x, sl.x + sl.w / 2, z); y = mix(y, sl.y + sl.h / 2, z); k = mix(k, sl.w / 2, z) }
        X = put(x, y, k, f, eye); M = by(V, mat(mul(mul(about(1, 0, 0, v('a') * (1 - z)), about(0, 1, 0, v('l') * (1 - z))), about(0, 0, 1, v('b') * (1 - z)))));
        B = [1, 1 + .5 * m, mix(1, .055, m)]; B[2] = mix(B[2], .012, z); R = [mix(.1, sl ? sl.r / sl.w * 2 : .238, m), mix(.1, .045, m)]; R[1] = mix(R[1], .008, z); sig = 1 / mix(1, .13, m); card = sent; shine = 1 - ease((g - .45) / .5); st = 1 - ease(g / .62)
      }
      gl.uniform2f(U.uMid, mx * K + .0137, gl.drawingBufferHeight - my * K + .0171); gl.uniform1f(U.uFoc, f * K); gl.uniform1f(U.uFloor, floor); gl.uniform1f(U.uSig, sig); gl.uniform1f(U.uCard, card); gl.uniform1f(U.uShine, shine); gl.uniform1f(U.uStage, st);
      gl.uniform3fv(U.uC, eye); gl.uniform3fv(U.uX, X); gl.uniform3fv(U.uB, B); gl.uniform2fv(U.uRad, R); gl.uniformMatrix3fv(U.uV, false, [1, 0, 0, ...Up, ...F]); gl.uniformMatrix3fv(U.uM, false, M); gl.uniformMatrix3fv(U.uK, false, spots); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    let knock = 0, n = 0, tn = 0; const frame = now => {
      if (over) return; raf = requestAnimationFrame(frame); t0 = t0 || now; const t = (now - t0) / 1000;
      if (n++ % 9 === 1) { if (tn && now - tn > 205 && K > 1.5) { K = Math.max(1.5, K * .6); size() } tn = now } // a slow phone gets a coarser picture instead of a jerky one
      while (knock < Math.min(3, plan.hits.length) && t > plan.hits[knock][0]) { knock++; tap() }
      if (t > .3 && !dim) { dim = true; dark() } if (t >= PAGE && !paged) { paged = true; PAGE = t; END = t + .52; page() } draw(t); // the cover and the page arrive together, also when this picture came late
      if (t >= END) end(true)
    };
    const end = whole => { if (over) return; over = true; stop = null; removeEventListener('resize', cut); cancelAnimationFrame(raf); if (!paged) page(); done(whole) };
    const cut = stop = () => end(false); addEventListener('resize', cut); raf = requestAnimationFrame(frame); return { end: cut, send }
  }
  const rest = () => { cv.remove(); cv.width = cv.height = 1 }; // the board is large: it is given back between two rolls
  return { warm, boot, roll, rest }
})();
