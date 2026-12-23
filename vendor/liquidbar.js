/* Liquid Glass tab bar, built on liquid-glass by Dimitry Kozlov (github.com/Dm-code-prog/liquid-glass).
MIT License

Copyright (c) 2026 Dimitry Kozlov

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var LiquidBar=(()=>{var vt=Object.defineProperty;var On=Object.getOwnPropertyDescriptor;var _n=Object.getOwnPropertyNames;var zn=Object.prototype.hasOwnProperty;var Hn=(t,n)=>{for(var e in n)vt(t,e,{get:n[e],enumerable:!0})},Gn=(t,n,e,o)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of _n(n))!zn.call(t,r)&&r!==e&&vt(t,r,{get:()=>n[r],enumerable:!(o=On(n,r))||o.enumerable});return t};var Wn=t=>Gn(vt({},"__esModule",{value:!0}),t);var co={};Hn(co,{createTabBar:()=>In,glassOf:()=>Bn});var Ie;function Gt(t){if(Ie===void 0){let r=document.createElement("canvas");r.width=r.height=1,Ie=r.getContext("2d",{willReadFrequently:!0})}if(!Ie)return[0,0,0];Ie.fillStyle="#000",Ie.fillStyle=t,Ie.fillRect(0,0,1,1);let[n,e,o]=Ie.getImageData(0,0,1,1).data;return[n/255,e/255,o/255]}var qe=t=>t==="transparent"||/rgba\([^)]*,\s*0\)$/.test(t)||/\/\s*0\)$/.test(t);var Wt=new Set;function Ut(t){if(!Wt.has(t)){Wt.add(t);try{let n=new CSSStyleSheet;n.replaceSync(t),document.adoptedStyleSheets=[...document.adoptedStyleSheets,n]}catch{let n=document.createElement("style");n.textContent=t,document.head.append(n)}}}var yt=(t,n)=>t.left<n.right&&t.right>n.left&&t.top<n.bottom&&t.bottom>n.top;function Un(t,n,e){let o=n.match(/^linear-gradient\((.*)\)$/)?.[1];if(!o)return null;let r=[],l=0,a=0;for(let u=0;u<o.length;u++)o[u]==="("?l++:o[u]===")"?l--:o[u]===","&&l===0&&(r.push(o.slice(a,u).trim()),a=u+1);if(r.push(o.slice(a).trim()),/^(to |-?[\d.]+(deg|grad|rad|turn)|in )/.test(r[0])){let u=r[0].replace(/\s*\bin\s.*$/,"");if(u&&u!=="to bottom"&&u!=="180deg")return null;r.shift()}let s=t.createLinearGradient(0,e.top,0,e.bottom);try{r.forEach((u,g)=>{let b=u.match(/\s(-?[\d.]+(?:%|px))$/)?.[1],x=b?u.slice(0,-b.length).trim():u,f=r.length>1?g/(r.length-1):0;b?.endsWith("%")?f=parseFloat(b)/100:b?.endsWith("px")&&(f=parseFloat(b)/Math.max(1,e.height)),s.addColorStop(Math.min(1,Math.max(0,f)),x)})}catch{return null}return s}function Vn(t){if(t.crossOrigin!==null)return!0;try{let n=new URL(t.currentSrc||t.src,document.baseURI);return n.origin===location.origin||n.protocol==="data:"}catch{return!1}}var Vt=new WeakSet,ze=null;function $n(t){if(Vt.has(t)||(ze??(ze=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!ze))return!1;try{return ze.drawImage(t,0,0,1,1,0,0,1,1),ze.getImageData(0,0,1,1),!0}catch{return Vt.add(t),ze=null,!1}}function Xn(t,n,e){if(!n.complete||!n.naturalWidth||!Vn(n))return;let o=getComputedStyle(n).objectFit,{width:r,height:l}=e;if(o==="cover"||o==="contain"){let g=(o==="cover"?Math.max:Math.min)(e.width/n.naturalWidth,e.height/n.naturalHeight);r=n.naturalWidth*g,l=n.naturalHeight*g}t.save(),t.beginPath(),t.rect(e.left,e.top,e.width,e.height),t.clip(),t.drawImage(n,e.left+(e.width-r)/2,e.top+(e.height-l)/2,r,l);let a=getComputedStyle(n).filter,s=Number(a.match(/grayscale\(([\d.]+)\)/)?.[1]??0),u=Number(a.match(/brightness\(([\d.]+)\)/)?.[1]??1);t.fillStyle="#000",s>0&&(t.globalCompositeOperation="saturation",t.globalAlpha=Math.min(1,s),t.fillRect(e.left,e.top,e.width,e.height)),u<1&&(t.globalCompositeOperation="source-over",t.globalAlpha=1-Math.max(0,u),t.fillRect(e.left,e.top,e.width,e.height)),t.restore()}function jn(t,n,e,o){let r=n.data;if(!r.trim())return!1;t.font=`${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`,t.fillStyle=e.color,t.textBaseline="middle",t.textAlign="left";let l=document.createRange(),a=/\S+/g;for(let s=a.exec(r);s;s=a.exec(r)){l.setStart(n,s.index),l.setEnd(n,s.index+s[0].length);let u=l.getBoundingClientRect();!u.width||!yt(u,o)||t.fillText(s[0],u.left,u.top+u.height/2,u.width+1)}return!0}function $t(t,n,e){let o=Math.min(parseFloat(e.borderTopLeftRadius)||0,n.width/2,n.height/2);t.beginPath(),o>.5&&"roundRect"in t?t.roundRect(n.left,n.top,n.width,n.height,o):t.rect(n.left,n.top,n.width,n.height)}var rt=new Map,me=(t,n)=>parseFloat(t.getAttribute(n)||"0")||0;function Kn(t,n,e){for(let o of n.querySelectorAll("path,line,polyline,polygon,circle,rect,text")){if(o.closest("mask,defs,clipPath"))continue;let r=o.getBoundingClientRect();if(!yt(r,e))continue;let l=o.getScreenCTM();if(!l)continue;let a=getComputedStyle(o);if(a.display==="none"||a.visibility==="hidden")continue;if(t.save(),t.globalAlpha*=Number(a.opacity),o.localName==="text"){t.font=`${a.fontWeight} ${a.fontSize} ${a.fontFamily}`,t.fillStyle=a.fill,t.textBaseline="middle",t.textAlign="left",t.fillText((o.textContent||"").trim(),r.left,r.top+r.height/2),t.restore();continue}t.transform(l.a,l.b,l.c,l.d,l.e,l.f);let s;if(o.localName==="path"){let u=o.getAttribute("d")||"";s=rt.get(u)??new Path2D(u),rt.size>400&&rt.clear(),rt.set(u,s)}else s=new Path2D,o.localName==="circle"?s.arc(me(o,"cx"),me(o,"cy"),me(o,"r"),0,7):o.localName==="line"?(s.moveTo(me(o,"x1"),me(o,"y1")),s.lineTo(me(o,"x2"),me(o,"y2"))):o.localName==="rect"?s.rect(me(o,"x"),me(o,"y"),me(o,"width"),me(o,"height")):((o.getAttribute("points")||"").trim().split(/\s+/).forEach((u,g)=>{let[b,x]=u.split(",").map(Number);g?s.lineTo(b,x):s.moveTo(b,x)}),o.localName==="polygon"&&s.closePath());if(a.fill!=="none"&&!qe(a.fill)&&!a.fill.startsWith("url")){let u=t.globalAlpha;t.globalAlpha=u*Number(a.fillOpacity||1),t.fillStyle=a.fill,t.fill(s),t.globalAlpha=u}a.stroke!=="none"&&!qe(a.stroke)&&!a.stroke.startsWith("url")&&(t.strokeStyle=a.stroke,t.lineWidth=parseFloat(a.strokeWidth)||1,t.lineCap=a.strokeLinecap,t.lineJoin=a.strokeLinejoin,t.setLineDash(a.strokeDasharray==="none"?[]:a.strokeDasharray.split(/[ ,]+/).map(parseFloat)),t.stroke(s)),t.restore()}}function Xt(t,n,e,o,r,l,a,s){t.setTransform(o,0,0,o,-n.left*o,-n.top*o),t.clearRect(n.left,n.top,n.width,n.height),l&&(t.fillStyle=l,t.fillRect(n.left,n.top,n.width,n.height));let u={left:n.left-24,top:n.top-24,right:n.right+24,bottom:n.bottom+24},g=[document.documentElement,document.body],b=0,x=(f,E)=>{if(f===r||a&&!a.has(f))return;let v=f.getBoundingClientRect(),w=yt(v,u);if(!w&&!f.firstElementChild)return;let p=getComputedStyle(f);if(p.visibility==="hidden"||p.display==="none"||Number(p.opacity)===0)return;(p.position==="fixed"||p.position==="sticky")&&(E=!1);let i=()=>{s&&!E&&(s.rigid=!1)},h=v.left<=n.left&&v.top<=n.top&&v.right>=n.right&&v.bottom>=n.bottom;if(f instanceof SVGSVGElement){if(w&&v.width){let D=Number(p.opacity);t.globalAlpha*=D,Kn(t,f,u),t.globalAlpha/=D,i()}return}let y=p.overflow!=="visible"&&!g.includes(f)&&v.height>0,L=Number(p.opacity),A=t.globalAlpha;if(L<1&&(t.globalAlpha=A*L),y){if(!w)return;h||i(),t.save(),b++,$t(t,v,p),t.clip()}if(w){if(qe(p.backgroundColor)||(t.fillStyle=p.backgroundColor,$t(t,v,p),t.fill(),h||i()),p.backgroundImage.startsWith("linear-gradient")&&p.backgroundSize==="auto"){let D=Un(t,p.backgroundImage,v);D&&(t.fillStyle=D,t.fillRect(v.left,v.top,v.width,v.height),i(),s&&p.backgroundAttachment==="fixed"&&(s.rigid=!1))}f instanceof HTMLImageElement?(Xn(t,f,v),i()):f instanceof HTMLCanvasElement&&f.width&&$n(f)&&(t.drawImage(f,v.left,v.top,v.width,v.height),i())}for(let D of f.childNodes)D.nodeType===Node.TEXT_NODE?w&&p.color&&!qe(p.color)&&jn(t,D,p,u)&&i():D instanceof Element&&x(D,E||f===s?.scroller);y&&(t.restore(),b--),t.globalAlpha=A};try{for(let f of e){let E=s?.scroller;x(f,!E||f!==E&&E.contains(f))}}finally{for(;b-- >0;)t.restore()}}function jt(t,n,e){let o=t.canvas.height,r=Math.max(1,Math.min(e,t.canvas.width-n)),{data:l}=t.getImageData(n,0,r,o),a=new Float64Array(o+1),s=new Uint32Array(o+1);for(let u=0;u<o;u++){let g=0,b=0;for(let x=u*3%7;x<r;x+=7){let f=(u*r+x)*4;g+=.2126*l[f]+.7152*l[f+1]+.0722*l[f+2],b++}a[u+1]=a[u]+g,s[u+1]=s[u]+b}return(u,g)=>{let b=Math.min(o,Math.max(0,Math.round(u))),x=Math.min(o,Math.max(b,Math.round(u+g))),f=s[x]-s[b];return f?(a[x]-a[b])/f:0}}function Kt(t,n){let e=[],o=null,r=null,l=null,a=null,s=new Set,u=new Set,g=null,b=!1,x=!1,f=(h,y)=>{if(h===t||t.contains(h))return;let L=document.createTreeWalker(h,NodeFilter.SHOW_ELEMENT,A=>A===t?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT);for(let A=h;A;A=L.nextNode())y(A)},E=h=>{o?.observe(h),u.add(h)},v=h=>{o?.unobserve(h),s.delete(h),u.delete(h)},w=new MutationObserver(h=>{if(o){for(let y of h){for(let L of y.removedNodes)L instanceof Element&&f(L,v);for(let L of y.addedNodes)L instanceof Element&&L.isConnected&&f(L,E)}g=null}});function p(h){for(let y of h)u.delete(y.target),y.isIntersecting&&y.target.isConnected?s.add(y.target):s.delete(y.target);g=null}function i(){if(a=null,x=!0,o?.disconnect(),o=null,r=null,s.clear(),u.clear(),g=null,b||!l||typeof IntersectionObserver>"u")return;let h={left:l.left-n,top:l.top-n,right:l.right+n,bottom:l.bottom+n},y=[-h.top,h.right-innerWidth,h.bottom-innerHeight,-h.left].map(L=>`${Math.round(L)}px`).join(" ");try{o=new IntersectionObserver(p,{root:document,rootMargin:y})}catch{return}r={part:h,width:innerWidth,height:innerHeight};for(let L of e)f(L,E)}return{observe(h){e=[...h],w.disconnect();for(let y of e)w.observe(y,{subtree:!0,childList:!0});a===null&&l&&(a=setTimeout(i,0))},within(h){let y=n/2;if(!(r&&r.part.left<=h.left-y&&r.part.top<=h.top-y&&r.part.right+innerWidth-r.width>=h.right+y&&r.part.bottom+innerHeight-r.height>=h.bottom+y))return l={left:h.left,top:h.top,right:h.right,bottom:h.bottom},a!==null&&clearTimeout(a),a=setTimeout(i,r||x?300:0),null;if(u.size>2e3)return null;if(!g){let A=new Set,D=R=>{for(let _=R;_&&!A.has(_);_=_.parentElement)A.add(_)};s.forEach(D),u.forEach(D),g=A}return g},stop(){b=!0,a!==null&&clearTimeout(a),w.disconnect(),o?.disconnect(),o=null,r=null,s.clear(),u.clear(),g=null}}}function Yt(t,n){let e=new MutationObserver(l=>{l.some(a=>!n.contains(a.target))&&t()}),o=l=>t(l.target??void 0),r=()=>t();return addEventListener("scroll",o,{capture:!0,passive:!0}),addEventListener("resize",r),addEventListener("load",r,!0),{observe(l){e.disconnect();for(let a of l)e.observe(a,{subtree:!0,childList:!0,characterData:!0,attributes:!0});for(let a of[document.documentElement,document.body])l.some(s=>s.contains(a))||e.observe(a,{attributes:!0})},stop(){e.disconnect(),removeEventListener("scroll",o,{capture:!0}),removeEventListener("resize",r),removeEventListener("load",r,!0)}}}function ee(t,n,e,o){if(o<=0)return;let r=2*Math.PI/e.response,l=e.damping,a=t.value-n,s=t.velocity;if(l<1){let u=r*Math.sqrt(1-l*l),g=Math.exp(-l*r*o),b=Math.cos(u*o),x=Math.sin(u*o),f=(s+l*r*a)/u;t.value=n+g*(a*b+f*x),t.velocity=g*((f*u-l*r*a)*b-(a*u+l*r*f)*x)}else{let u=Math.exp(-r*o),g=s+r*a;t.value=n+u*(a+g*o),t.velocity=u*(g-r*(a+g*o))}}function He(t,n,e){return Math.abs(t.value-n)<e&&Math.abs(t.velocity)<e*20}var J={height:62,margin:21,swell:14,lean:3.5,widen:3.4},H={edge:4,least:42,pad:40,equal:5,short:8,five:14,clear:4,floorPad:8,near:10,tight:32,most:20,few:3,floor:94,lap:8},Jt={reach:10},V={height:54,lift:8.2,tallest:77,magnify:1.16,overrun:6,caught:7.25,sunk:.2,half:.66,pause:.03,dip:4.2,hang:.0036},at={base:.207,tab:.0132,least:.008},wt={place:.06,light:.002},ie={pull:35e-6,wide:3,thin:3,fly:154e-7,far:.0654,near:3e-4,most:.35,flown:[1.93,.485],kept:[1.96,1.68]},xe={regular:{height:34+1/3,pad:12},large:{height:50+1/3,pad:20},icon:20,gap:7+2/3,font:17,baseline:6+1/6,swell:15.6,blur:1.86},pe={content:[10.93,7.24,.1835,.363],chroma:[.5405,11.84,1.458],hues:[1.45,2.79,2.545],backdrop:[3.57,6.92,14.4,38],shallow:[.35,5,1.6],bend:.92,fan:[1.57,8.4,1.78,.09],bar:[8,-32,1],blur:14.5},Qt=[.07,.6,.03,1],it=[.8,.12,.42],Zt=.7,en=[.75,1,.8,.09],xt={light:11/255,chroma:.1},tn=[.035,5],Re={grey:184/255,inside:.126,rim:.092,depth:12,outside:.083,reach:42,power:1.5},O={press:{response:.225,damping:.9},release:{response:.385,damping:.64},lift:{response:.243,damping:1},sink:{response:.25,damping:1},quench:{response:.03,damping:1},fill:{response:.1,damping:1},refill:{response:.08,damping:1},glow:{response:.06,damping:1},fade:{response:.36,damping:1},follow:{response:.1,damping:.85},travel:{response:.35,damping:.96},jelly:{response:1.09,damping:.377},wobble:{response:.268,damping:.133},bounce:{response:.46,damping:.04},poise:{response:.67,damping:1},settle:{response:.43,damping:.22},lean:{response:.37,damping:1},dip:{response:.17,damping:1},breadth:{response:.18,damping:1},broaden:{response:.38,damping:1},flip:{response:.45,damping:1}};var Et={sigma:17.5,drop:8.5,dark:.037,light:[[45,.197],[225,.137]],pale:[228,240,.5]};function nn(t){let n=t.length;if(!n||n>H.few)return;let e=Math.max(Math.max(...t)+H.pad,H.floor);return 2*H.edge+n*e-(n-1)*H.lap}function on(t,n){let e=n.length;if(!e)return[];let o=t-2*H.edge;if(e<=H.few){let w=(o+(e-1)*H.lap)/e;return n.map((p,i)=>({x:H.edge+i*(w-H.lap),width:w}))}let r=w=>e>1?(w.reduce((p,i)=>p+i,0)-o)/(e-1):0,l=w=>{let p=r(w),i=H.edge;return w.map(h=>{let y={x:i,width:h};return i+=h-p,y})},a=n.map(w=>Math.max(w,H.least)),s=n.every(w=>w<=H.least),u=t/e,g=Math.max(...a)+H.pad;if(r(a.map(()=>g))<=H.most){let w=s?u+(e>4?H.five:H.short):Math.max(g,u+H.equal);return l(a.map(()=>w))}let b=a.reduce((w,p)=>w+p,0),x=((o-b)/(e-1)-H.clear)/(e/(e-1)-.5);if(x<H.tight)return l(a.map(w=>w+Math.max(H.floorPad,x)));let f=a.map(w=>w+H.pad);if(r(f)<=H.near)return l(f);let E=a.map(w=>w+H.tight);if(r(E)<=H.most)return l(E);let v=(o+H.most*(e-1)-a.reduce((w,p)=>w+p,0))/e;return l(a.map(w=>w+v))}function rn(t){let n=e=>t[e].x+t[e].width;return t.map((e,o)=>{let r=o>0?n(o-1):null,l=o<t.length-1?t[o+1].x:null,a=r!==null?r-e.x:l!==null?n(o)-l:0,s=l!==null?n(o)-l:a;return{middle:e.x+e.width/2,from:e.x+a/2,to:n(o)-s/2}})}var Yn={dark:{tone:[.1246,.4933,-.1978],chroma:[.6401,-.2006],edge:[.345,.061,2,.7],ink:[1,1,1],inkAlpha:.97,tintBias:0,pill:[.86,-.06745098039215686,1.22],shadow:.037},light:{tone:[.7697,.3291,-.0882],chroma:[.4051,.0584],edge:[.95,.5,2,.2],ink:[0,0,0],inkAlpha:.902,tintBias:-.5,pill:[1.124,-.1952941176470588,1.196],shadow:.05}};function $e(t,n,e){return t}function an(t,n,e){let{dark:o,light:r}=Yn,l=(s,u)=>s+(u-s)*e,a=(s,u)=>s.map((g,b)=>l(g,u[b]));return{tone:a(o.tone,r.tone),chroma:a(o.chroma,r.chroma),edge:a(o.edge,r.edge),ink:a(o.ink,r.ink),inkAlpha:l(o.inkAlpha,r.inkAlpha),tintBias:l(o.tintBias,r.tintBias),pill:a(o.pill,r.pill),shadow:l(o.shadow,r.shadow)}}var G=(t,n,e)=>Math.min(e,Math.max(n,t));function ln(t,n,e,o=()=>{}){let{width:r,buttons:l}=t,a=t.swell??J.swell,s=()=>l.length-1,u=k=>l[k].x+l[k].width/2,g=()=>s()>0?(u(s())-u(0))/s():r,b=(k,C)=>{if(s()<1)return C(0);let q=G(Math.floor(k),0,s()-1);return C(q)+(C(q+1)-C(q))*(k-q)},x=k=>b(k,u),f=k=>b(k,C=>l[C].width),E=k=>{if(s()<1)return 0;let C=0;for(;C<s()-1&&k>u(C+1);)C++;return C+(k-u(C))/(u(C+1)-u(C))},v=G(n,0,s()),w=v,p=!1,i=0,h=0,y=!1,L=!1,A=0,D=!1,R=!1,_=0,le=0,re=0,he=-1,te=0,K=0,W=!1,B={value:u(v),velocity:0},d=B.value,S={value:l[v].width,velocity:0},m=S.value,F={value:0,velocity:0},I={value:0,velocity:0},N={value:0,velocity:0},$={value:1,velocity:0},ae={value:0,velocity:0},ge={value:0,velocity:0},ce={value:0,velocity:0},be={value:0,velocity:0},ne={value:0,velocity:0},oe={value:0,velocity:0};te=K=B.value;let De=()=>1+(a*F.value+J.widen*Math.abs(ne.value))/r,ve=(k,C=w)=>{let q=P=>{let Y=l[P];return Math.max(Y.x-k,k-Y.x-Y.width,0)};if(C>=0&&q(C)===0)return C;let X=0;for(let P=1;P<=s();P++)q(P)<q(X)&&(X=P);return X},Se=k=>ve(r/2+(k-r/2-J.lean*ne.value)/De()),ke=k=>{let C=u(0),q=u(s()),X=k<C?k-C:k>q?k-q:0,P=V.overrun*(1-Math.exp(-Math.abs(X)/40))*Math.sign(X);return G(k,C,q)+P};function Ge(k){W=!1,p=!0,R=!0,le=_,te=B.value,K=G(k,0,r),w=v;let C=Math.abs(k-B.value)<=S.value/2;i=(C?B.value:u(Se(K)))-k,y=L=!C,A=k,d=ke(k+i),h=d}function je(k){p&&(W=!1,K=G(k,0,r),d=ke(k+i),Math.abs(k-A)>V.caught&&(L=!1))}function ye(){let k=Math.abs(d-te)/g();re=Math.max(_+at.least,le+at.base+at.tab*k)}function Fe(k){if(!p)return;W=!1,p=!1,k!==void 0&&(K=G(k,0,r));let C=Se(K);d=u(C),m=l[C].width,ye(),C!==v?(v=C,e(C)):o(C)}function se(){p&&(W=!1,p=!1,y=!1,d=u(v),m=l[v].width,ye())}function fe(k,C){let q=G(k,0,s()),X=Math.round(q),P=Math.abs(q-X)<.001;if(p){P&&(v=X);return}let Y=x(q);if(P){if(X===v&&(R||Math.abs(d-Y)<.001))return;w=v,v=X}d=Y,m=f(q),W=!1,C&&P?(R=!0,le=_,te=K=B.value,ye()):(R=!1,B.value=Y,B.velocity=0,S.value=m,S.velocity=0)}function Ke(k){W=!1;let C=E(B.value),q=E(d);({width:r,buttons:l}=k),a=k.swell??J.swell,v=G(v,0,s()),w=G(w,0,s()),B.value=x(G(C,0,s())),d=x(G(q,0,s())),S.value=f(G(C,0,s())),m=f(G(q,0,s()))}function Ye(k){let C=Math.min(k,.1);for(;C>1e-6;){let P=Math.min(C,.008333333333333333);C-=P,_+=P;let Y=B.velocity;ee(B,d,p&&!y?O.follow:O.travel,P),y&&!L&&Math.abs(B.value-d)<V.caught&&(y=!1),!p&&R&&_>=re&&(R=!1,he=_);let we=L||!p,Me=we?G((Y-B.velocity)/P*ie.fly,-ie.near,ie.far):G((B.velocity-Y)/P*ie.pull,-ie.thin,ie.wide),Ne=p&&Math.abs(B.value-d)<1&&Math.abs(B.velocity)<30;(!we||!Ne)&&(D=!1);let de=R?we?D?O.poise:O.wobble:O.jelly:O.settle,[ft,ue]=we?ie.flown:ie.kept,Ze=ce.velocity;ee(ce,R?Me:0,de,P),Ne&&Ze*ce.velocity<=0&&(D=!0);let We=de===O.wobble?O.bounce:de;ee(be,R?Me*(Me>0?ft:ue):0,We,P),ee(F,p?1:0,p?O.press:O.release,P),ee(I,R?1:0,R?O.lift:O.sink,P),ee(N,R?1:0,R?O.lift:O.quench,P);let Oe=R||_<he+V.pause,et=Math.abs(d-te)>V.caught;ee(ge,Oe?1:0,Oe?O.fill:O.sink,P),ee($,Oe?0:I.value>V.sunk?V.half:1,R?et?O.fill:O.lift:O.refill,P),ee(ae,p?1:0,p?O.glow:O.fade,P),ee(oe,we&&R?Math.min(V.dip,Math.abs(B.velocity)*V.hang):0,O.dip,P),ee(ne,p?G((d-h)/r,-1,1):0,O.lean,P);let Ue=R&&(!p||y||L),Ee=p?l[Se(K)].width:m,Ve=Ue?Math.min(Ee,l[ve(B.value,-1)].width):Ee;ee(S,Ve,Ue&&Ve>S.value?O.broaden:O.breadth,P)}let q=(P,Y,we)=>He(P,Y,wt.place/we),X=(P,Y)=>He(P,Y,wt.light);W=!p&&!R&&q(B,d,1)&&q(S,m,.5)&&q(ce,0,m/2)&&q(be,0,V.height/2)&&q(I,0,V.lift)&&q(oe,0,1)&&q(F,0,J.swell/2)&&q(ne,0,J.lean+J.widen/2)&&X(F,0)&&X(N,0)&&X($,1)&&X(ae,0)&&X(ge,0),W&&(B.value=d,S.value=m,S.velocity=0,B.velocity=F.value=F.velocity=I.value=I.velocity=0,N.value=N.velocity=ae.value=ae.velocity=$.velocity=0,$.value=1,ge.value=ge.velocity=0,ce.value=ce.velocity=ne.value=ne.velocity=0,be.value=be.velocity=0,oe.value=oe.velocity=0)}function Je(){B.value=d,S.value=p?l[Se(K)].width:m,S.velocity=0,p||(R=!1),B.velocity=F.velocity=I.velocity=ce.velocity=ne.velocity=0,N.velocity=$.velocity=ae.velocity=0,F.value=ae.value=p?1:0,I.value=N.value=ge.value=R?1:0,ge.velocity=0,$.value=R?0:1,ce.value=ne.value=be.value=be.velocity=0,oe.value=oe.velocity=0,W=!p}function Qe(){let k=G(I.value,0,1.2),C=G(ce.value,-ie.most,ie.most),q=(S.value/2+V.lift*k)*(1+C),X=1-G(be.value,-ie.most,ie.most);return{scale:De(),lean:J.lean*ne.value,press:G(F.value,0,1),x:B.value,halfWidth:q,halfHeight:Math.min(Math.max((V.height/2+V.lift*k)*X,V.height/2+.3*V.lift*k),V.tallest/2),dip:oe.value,wide:S.value,lift:G(I.value,0,1),glass:G(ge.value,0,1),bend:(()=>{let P=G(R?(I.value-.1)/.4:(I.value-.72)/.26,0,1);return P*P*(3-2*P)})(),rim:G(N.value,0,1),fill:G($.value,0,1),glowAt:K,glow:G(ae.value,0,1)}}return{down:Ge,move:je,up:Fe,cancel:se,follow:fe,resize:Ke,advance:Ye,settle:Je,frame:Qe,get still(){return W}}}var Jn=`
precision highp float;
uniform sampler2D uSource;
uniform vec2 uSize;
uniform vec2 uStep;
uniform float uSigma;
uniform vec4 uPart;
vec4 source(vec2 uv) {
return texture2D(uSource, uPart.xy + uv * uPart.zw);
}
void main() {
vec2 uv = gl_FragCoord.xy / uSize;
vec4 sum = source(uv);
float weight = 1.0;
for (int i = 1; i <= 22; i++) {
float x = float(i);
float w = exp(-0.5 * x * x / (uSigma * uSigma));
sum += (source(uv + uStep * x) + source(uv - uStep * x)) * w;
weight += 2.0 * w;
}
gl_FragColor = sum / weight;
}`;function sn(t){let{gl:n}=t,e=t.link(Jn),o=[0,1].map(()=>({texture:t.texture(),buffer:n.createFramebuffer()})),r={width:0,height:0};return{texture:o[1].texture,blur(l,a,s,u,g=[0,0,1,1]){let b=Math.max(1,Math.round(a)),x=Math.max(1,Math.round(s));if(r.width!==b||r.height!==x){r={width:b,height:x};for(let f of o)t.clear(f.texture,b,x),n.bindFramebuffer(n.FRAMEBUFFER,f.buffer),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,f.texture,0)}e.use(),e.set("uSize",b,x),e.set("uSigma",u),e.bind("uSource",0,l),e.set("uPart",...g),e.set("uStep",1/b,0),t.fill(b,x,o[0].buffer),e.bind("uSource",0,o[0].texture),e.set("uPart",0,0,1,1),e.set("uStep",0,1/x),t.fill(b,x,o[1].buffer),n.bindFramebuffer(n.FRAMEBUFFER,null)}}}var un=`
attribute vec2 aCorner;
void main() {
gl_Position = vec4(aCorner, 0.0, 1.0);
}`,cn=`
float capsule(vec2 p, vec2 halves) {
float r = min(halves.x, halves.y);
vec2 q = abs(p) - (halves - r);
return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
const float SMOOTH = 0.72;
vec3 shape(vec2 p, vec2 halves) {
float r = min(halves.x, halves.y);
vec2 a = abs(p);
vec2 q = a - (halves - r);
float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
vec2 n = q.x > 0.0 && q.y > 0.0 ? normalize(q) : (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
float xi = min(SMOOTH, (halves.x - r) / r);
if (xi > 0.01) {
float beta = radians(45.0 * xi);
float from = halves.x - a.x;
float leave = (1.0 + xi) * r;
float join = r - r * sin(beta);
if (from > join && from < leave) {
float span = leave - join;
float k = r * tan(beta * 0.5) * cos(beta) / span;
float at = (leave - from) / span;
float t = at;
for (int i = 0; i < 4; i++) {
float f = (1.0 - k) * (2.0 * t - t * t - t * t * t) + t * t * t - at;
float df = (1.0 - k) * (2.0 - 2.0 * t - 3.0 * t * t) + 3.0 * t * t;
t = clamp(t - f / df, 0.0, 1.0);
}
float deep = r * (1.0 - cos(beta));
float slope = 3.0 * deep * t * t /
(span * ((1.0 - k) * (2.0 - 2.0 * t - 3.0 * t * t) + 3.0 * t * t));
float level = inversesqrt(1.0 + slope * slope);
float eased = (deep * t * t * t - (halves.y - a.y)) * level;
if (eased > sd) {
sd = eased;
n = vec2(slope * level, level);
}
}
}
return vec3(sd, n * sign(p + vec2(1e-6)));
}
vec3 box(vec2 p, vec2 halves, float r) {
vec2 q = abs(p) - (halves - r);
float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
float side = clamp(0.5 + (q.x - q.y) / (2.0 * r), 0.0, 1.0);
vec2 n = q.x > 0.0 && q.y > 0.0 ? normalize(q) : normalize(vec2(side, 1.0 - side));
return vec3(sd, n * sign(p + vec2(1e-6)));
}`,fn=`
float blurred(float x) {
float a = abs(x) * 0.70710678;
float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
float erf = 1.0 - 1.0 / (t * t * t * t);
return 0.5 * (1.0 + sign(x) * erf);
}`,dn=`
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);`;function mn(t){let n=t.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(!n)throw new Error("WebGL is not available");let e=n,o=(f,E)=>{let v=e.createShader(f);if(e.shaderSource(v,E),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS)&&!e.isContextLost())throw new Error(e.getShaderInfoLog(v)??"The shader did not compile");return v};function r(f){let E=e.createProgram();if(e.attachShader(E,o(e.VERTEX_SHADER,un)),e.attachShader(E,o(e.FRAGMENT_SHADER,f)),e.bindAttribLocation(E,0,"aCorner"),e.linkProgram(E),!e.getProgramParameter(E,e.LINK_STATUS)&&!e.isContextLost())throw new Error(e.getProgramInfoLog(E)??"The shader did not link");let v=new Map,w=p=>{let i=v.get(p);return i===void 0&&v.set(p,i=e.getUniformLocation(E,p)),i};return{use:()=>e.useProgram(E),set(p,...i){let h=w(p);i.length===1?e.uniform1f(h,i[0]):i.length===2?e.uniform2f(h,i[0],i[1]):i.length===3?e.uniform3f(h,i[0],i[1],i[2]):e.uniform4f(h,i[0],i[1],i[2],i[3])},setEach(p,i){e.uniform3fv(w(`${p}[0]`),i)},bind(p,i,h){e.activeTexture(e.TEXTURE0+i),e.bindTexture(e.TEXTURE_2D,h),e.uniform1i(w(p),i)}}}function l(){let f=e.createTexture();return e.bindTexture(e.TEXTURE_2D,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),f}function a(f,E){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,f),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,E)}function s(f,E,v){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,f),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,E,v,0,e.RGBA,e.UNSIGNED_BYTE,null)}function u(f,E,v=null){e.bindFramebuffer(e.FRAMEBUFFER,v),e.viewport(0,0,f,E),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let g=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,g),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,1),e.disable(e.BLEND),e.disable(e.DEPTH_TEST);let b=new Uint8Array(4);function x(){e.finish(),e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,b)}return{gl:e,link:r,texture:l,upload:a,clear:s,fill:u,finish:x,get lost(){return e.isContextLost()},release(){e.getExtension("WEBGL_lose_context")?.loseContext()}}}var Ce=6,pn=`
precision highp float;
const int TABS = ${Ce};
uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uBar;
uniform vec3 uPlatter;
uniform vec4 uLens;
uniform float uLift;
uniform float uBend;
uniform float uLensOn;
uniform float uFill;
uniform vec4 uGlow;
uniform vec3 uTabs[TABS];
uniform float uCount;
uniform sampler2D uPage;
uniform sampler2D uFrost;
uniform vec4 uPageRect;
uniform vec3 uPagePart;
uniform sampler2D uItems;
uniform sampler2D uItemsSelected;
uniform sampler2D uItemsLarger;
uniform float uHasPage;
uniform vec3 uTone;
uniform vec2 uChroma;
uniform vec4 uEdge;
uniform vec3 uInk;
uniform float uInkAlpha;
uniform vec3 uTint;
uniform float uTintBias;
uniform vec3 uPill;
uniform vec3 uShadow;
uniform vec4 uLensContent;
uniform vec4 uLensBackdrop;
uniform vec3 uLensChroma;
uniform vec3 uSpectrum[13];
uniform float uLensHue;
uniform float uMagnify;
uniform vec4 uLensLight;
uniform vec3 uLensRing;
uniform vec4 uLensGlint;
uniform vec3 uLensShallow;
uniform float uLensBend;
uniform vec4 uLensFan;
uniform vec2 uPress;
uniform vec2 uLensShade;
uniform vec4 uVeil;
uniform vec3 uVeilReach;
${dn}
${cn}
${fn}
float slope(float depth) {
float t = clamp(1.0 - depth / uLensContent.x, 0.0, 1.0);
return uLensContent.y * t / sqrt(1.0 + uLensContent.z - t * t);
}
vec2 toScreen(vec2 q) {
vec2 middle = uBar.xy + uBar.zw * 0.5;
return middle + (q - middle) * uPlatter.x + uPlatter.yz;
}
vec2 toPlatter(vec2 p) {
vec2 middle = uBar.xy + uBar.zw * 0.5;
return middle + (p - uPlatter.yz - middle) / uPlatter.x;
}
vec2 pageUv(vec2 p) {
return (p - uPageRect.xy) / uPageRect.zw;
}
vec3 page(vec2 p) {
vec2 uv = clamp(pageUv(p), 0.0, 1.0);
uv.y = uPagePart.x + clamp(uv.y, uPagePart.z, 1.0 - uPagePart.z) * uPagePart.y;
return texture2D(uPage, uv).rgb;
}
float lit(vec2 way) {
return abs(way.x + way.y);
}
float lit_ = 1.0;
vec3 glass(vec2 q, vec3 edge) {
float depth = -edge.x;
vec3 behind = texture2D(uFrost, clamp(pageUv(toScreen(q)), 0.0, 1.0)).rgb;
float luma = dot(behind, LUMA);
vec3 colour = clamp(uTone.x + luma * (uTone.y + luma * uTone.z) + (uChroma.x + uChroma.y * luma + uPress.y) * (behind - luma) + uPress.x, 0.0, 1.0);
float up = abs(edge.z);
float in_ = max(0.0, depth);
float line = in_ < 1.0 ? uEdge.x * (1.0 - 0.69 * in_) * pow(up, 2.4) : uEdge.y * exp(-(in_ - 1.17) / uEdge.z) * pow(up, 8.0);
colour += lit_ * line * (1.0 - colour);
return colour;
}
float veil(float away) {
if (away < 0.0) return mix(uVeil.z, uVeil.y, smoothstep(0.0, uVeilReach.x, -away));
return uVeil.w * exp(-pow(away / uVeilReach.y, uVeilReach.z));
}
float glowEdge(vec2 q) {
return capsule(q - vec2(uGlow.x, uBar.y + uBar.w * 0.5), uGlow.yz);
}
vec3 bare(vec2 q) {
vec2 halves = uBar.zw * 0.5;
vec3 edge = shape(q - (uBar.xy + halves), halves);
float on = clamp(0.5 - edge.x * uDpr * uPlatter.x, 0.0, 1.0);
vec3 colour = uHasPage > 0.5 ? page(toScreen(q)) : vec3(0.0);
if (on > 0.0) colour = mix(colour, glass(q, edge), on);
return colour;
}
vec4 through(vec2 q) {
vec2 halves = uBar.zw * 0.5;
vec3 edge = shape(q - (uBar.xy + halves), halves);
float on = clamp(0.5 - edge.x * uDpr * uPlatter.x, 0.0, 1.0);
vec3 colour = (uHasPage > 0.5 ? page(toScreen(q)) : vec3(0.0)) * uLensLight.w;
if (on > 0.0) colour = mix(colour, glass(q, edge), on);
return vec4(colour, on);
}
float ink(vec2 q, float magnify, float chosen) {
vec2 local = q - uBar.xy;
if (magnify != 1.0) {
vec3 tab = uTabs[0];
for (int i = 1; i < TABS; i++) {
if (float(i) < uCount && local.x >= uTabs[i].y) tab = uTabs[i];
}
vec2 middle = vec2(tab.x, uBar.w * 0.5);
local = middle + (local - middle) / magnify;
if (local.x < tab.y || local.x > tab.z) return 0.0;
}
vec2 uv = local / uBar.zw;
if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
if (chosen < 0.5) return texture2D(uItems, uv).a;
return magnify != 1.0 ? texture2D(uItemsLarger, uv).a : texture2D(uItemsSelected, uv).a;
}
vec3 selected(vec3 under) {
return clamp(uTint + 0.5 * under + uTintBias, 0.0, 1.0);
}
void main() {
vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
vec2 q = toPlatter(p);
float px = uDpr * uPlatter.x;
vec2 barHalves = uBar.zw * 0.5;
vec2 barLocal = q - (uBar.xy + barHalves);
vec3 barShape = shape(barLocal, barHalves);
float onBar = clamp(0.5 - barShape.x * px, 0.0, 1.0);
vec2 lensLocal = q - uLens.xy;
vec3 lensShape = shape(lensLocal, uLens.zw);
float onLens = clamp(0.5 - lensShape.x * px, 0.0, 1.0);
vec3 colour = vec3(0.0);
float alpha = 0.0;
float shade = capsule(barLocal - vec2(0.0, uShadow.z), barHalves);
alpha = uShadow.x * (1.0 - blurred(shade / uShadow.y));
if (onBar > 0.0) {
vec3 bar = glass(q, barShape);
float away = max(lensShape.x, 0.0);
bar = mix(bar, vec3(uVeil.x), veil(glowEdge(q)) * uGlow.w);
bar *= 1.0 - uLensShade.x * exp(-away / uLensShade.y) * uLift;
bar = mix(bar, uInk, ink(q, 1.0, 0.0) * uInkAlpha);
colour = mix(colour, bar, onBar);
alpha = mix(alpha, 1.0, onBar);
}
{
float ring = clamp(0.5 + (barShape.x + 0.2) * px, 0.0, 1.0) * clamp(0.5 + (0.47 - barShape.x) * px, 0.0, 1.0) * uEdge.w * barShape.y * barShape.y;
colour *= 1.0 - ring;
alpha = mix(alpha, 1.0, ring);
}
if (onLens > 0.0) {
float depth = -lensShape.x;
vec2 way = lensShape.yz;
vec2 oval = normalize(lensLocal / (uLens.zw * uLens.zw) + vec2(1e-6));
vec3 flat_ = vec3(0.0);
if (uLift < 1.0) {
vec3 under = bare(q);
under = mix(under, vec3(uVeil.x), veil(glowEdge(q)) * uGlow.w * onBar);
float grey = dot(under, LUMA);
flat_ = mix(under, grey * uPill.x + uPill.y + (under - grey) * uPill.z, uFill);
}
vec3 lifted = vec3(0.0);
if (uLift > 0.0) {
vec3 boxed = box(lensLocal, uLens.zw, min(uLensBackdrop.w, min(uLens.z, uLens.w)));
vec2 outward = normalize(mix(boxed.yz, oval, uLensBend));
float deep = -boxed.x;
float risen = smoothstep(0.0, 1.0, pow(clamp(deep / uLensShallow.y, 0.0, 1.0), uLensShallow.z));
float out_ = mix(uLensShallow.x, uLensBackdrop.x, risen) * (1.0 - smoothstep(uLensBackdrop.y, uLensBackdrop.z, deep));
vec2 back = q + outward * out_;
vec2 along = vec2(outward.y, -outward.x) * uLensFan.z;
float fan = clamp(uLensFan.x - depth / uLensFan.y, 0.0, 1.3) * smoothstep(0.0, 0.5, out_);
vec3 seen = vec3(0.0);
if (fan > 0.0) {
seen += vec3(0.1108, 0.0363, 0.0000) * through(back - 2.0 * along).rgb;
seen += vec3(0.1398, 0.0544, 0.0277) * through(back - 1.5 * along).rgb;
seen += vec3(0.1689, 0.0725, 0.0554) * through(back - 1.0 * along).rgb;
seen += vec3(0.1807, 0.1865, 0.1240) * through(back - 0.5 * along).rgb;
seen += vec3(0.1240, 0.1865, 0.1807) * through(back + 0.5 * along).rgb;
seen += vec3(0.0554, 0.0725, 0.1689) * through(back + 1.0 * along).rgb;
seen += vec3(0.0277, 0.0544, 0.1398) * through(back + 1.5 * along).rgb;
seen += vec3(0.0000, 0.0363, 0.1108) * through(back + 2.0 * along).rgb;
seen *= fan;
}
vec3 middle = vec3(1.0) - fan * vec3(0.8074, 0.6995, 0.8074);
vec2 part = outward * out_ * uLensFan.w;
lit_ = step(0.0, out_);
vec4 straight = through(back);
seen += middle * vec3(through(back + part).r, straight.g, through(back - part).b);
lit_ = 1.0;
lifted = seen;
lifted = mix(lifted, vec3(uVeil.x), veil(glowEdge(q)) * uGlow.w * straight.a);
float tone = dot(lifted, LUMA);
lifted = mix(lifted, tone * uPill.x + uPill.y + (lifted - tone) * uPill.z, uFill);
}
vec3 lens = mix(flat_, lifted, uLift);
float magnify = 1.0 + (uMagnify - 1.0) * uLift;
float apart = uLensChroma.x * clamp(1.0 - depth / uLensChroma.y, 0.0, 1.0) * uBend;
vec3 marks = vec3(0.0);
if (apart > 0.0) {
vec2 aim = normalize(mix(way, normalize(lensLocal + vec2(1e-6)), uLensContent.w));
vec2 pace = (aim + vec2(0.0, -uLensChroma.z)) * apart;
for (int i = 0; i < 13; i++) {
vec2 from = lensLocal + float(i - 6) * pace;
vec3 there = shape(from, uLens.zw);
if (there.x < 0.0) {
vec2 inward = normalize(mix(there.yz, normalize(from + vec2(1e-6)), uLensContent.w));
marks += uSpectrum[i] * ink(uLens.xy + from - inward * slope(-there.x) * uBend, magnify, 1.0);
}
}
} else {
vec2 inward = normalize(mix(way, normalize(lensLocal + vec2(1e-6)), uLensContent.w));
marks = vec3(ink(q - inward * slope(depth) * uBend, magnify, 1.0));
}
marks *= mix(1.0, smoothstep(0.4, mix(1.6, 7.0, smoothstep(31.0, 34.5, uLens.w)), depth), uBend * smoothstep(0.75, 1.0, abs(way.y)));
lens = mix(lens, selected(lens), marks);
float line = exp(-pow((depth - uLensLight.y) / 0.38, 2.0));
float upright = way.y * way.y;
vec3 glint = mix(vec3(1.0), uLensGlint.rgb, upright);
float lightness = uLensLight.x * lit(way) + uLensLight.z + uLensGlint.a * upright;
vec3 lacking = max(lens.r, max(lens.g, lens.b)) - lens;
lens = mix(lens, vec3(1.0) - uLensHue * lacking, uLensOn * line * lightness * glint);
lens *= 1.0 - uLensOn * uLensRing.x * exp(-pow((depth - uLensRing.y) / uLensRing.z, 2.0)) * way.x * way.x;
colour = mix(colour, lens, onLens);
alpha = mix(alpha, 1.0, onLens);
}
gl_FragColor = vec4(colour, alpha);
}`;var Tt=.5,hn=["uItems","uItemsSelected","uItemsLarger"];function Qn([t,n,e]){let o=[],r=[0,0,0];for(let l=-6;l<=6;l++)[-t,0,n].forEach((a,s)=>{let u=Math.exp(-(((l-a)/e)**2));o.push(u),r[s]+=u});return o.map((l,a)=>l/r[a%3])}function gn(t){let n=mn(t),e=n.link(pn),o=sn(n),r=n.texture(),l=hn.map(()=>{let i=n.texture();return n.upload(i,new ImageData(1,1)),i}),a=!1,s={width:1,height:1,above:0,below:0,rows:1},u=[0,1,0],g=1,b=pe.blur;function x(i,h,y){g=y;let L=Math.max(1,Math.round(i*y)),A=Math.max(1,Math.round(h*y));(t.width!==L||t.height!==A)&&(t.width=L,t.height=A)}function f(i){i.forEach((h,y)=>n.upload(l[y],h))}function E(i,h,y,L=0,A=0){n.upload(r,i),a=!0,s={width:h,height:y,above:L,below:A,rows:i.height},w(0)}function v(i){i!==b&&(b=i,w(0))}function w(i){if(!a)return;let h=s.above+s.height+s.below,y=(s.above+Math.min(s.below,Math.max(-s.above,i)))/h,L=s.height/h;u=[y,L,.5/Math.max(1,s.rows*L)],o.blur(r,s.width*Tt,s.height*Tt,b*Tt,[0,y,1,L])}function p(i){let{look:h}=i;e.use(),e.set("uRes",t.width,t.height),e.set("uDpr",g),e.set("uBar",...i.bar),e.set("uPlatter",i.scale,i.shift,0),e.set("uLens",...i.lens),e.set("uLift",i.lift),e.set("uBend",i.bend),e.set("uLensOn",i.rim),e.set("uFill",i.fill),e.set("uGlow",i.glow[0],i.glow[2]/2+V.lift,V.height/2+V.lift,i.glow[1]),e.setEach("uTabs",i.tabs),e.set("uCount",i.count),e.set("uPageRect",...i.page),e.set("uPagePart",...u),e.set("uHasPage",a?1:0),e.set("uTone",...h.tone),e.set("uChroma",...h.chroma),e.set("uEdge",...h.edge),e.set("uInk",...h.ink),e.set("uInkAlpha",h.inkAlpha),e.set("uTint",...i.tint),e.set("uTintBias",h.tintBias),e.set("uPill",...h.pill),e.set("uShadow",h.shadow,Et.sigma,Et.drop),e.set("uPress",i.press*xt.light,i.press*xt.chroma),e.set("uLensContent",...pe.content),e.set("uLensBackdrop",...pe.backdrop),e.set("uLensShallow",...pe.shallow),e.set("uLensChroma",...pe.chroma),e.setEach("uSpectrum",Qn(pe.hues)),e.set("uLensBend",pe.bend),e.set("uLensFan",...pe.fan),e.set("uMagnify",V.magnify),e.set("uLensHue",Zt),e.set("uLensLight",...Qt),e.set("uLensGlint",...en),e.set("uLensRing",it[0]*Math.min(1,h.edge[3]/.7),it[1],it[2]),e.set("uLensShade",...tn),e.set("uVeil",Re.grey,Re.inside,Re.rim,Re.outside),e.set("uVeilReach",Re.depth,Re.reach,Re.power),e.bind("uPage",0,r),e.bind("uFrost",1,o.texture),hn.forEach((y,L)=>e.bind(y,2+L,l[L])),n.fill(t.width,t.height)}return{resize:x,setItems:f,setPage:E,setBlur:v,slide:w,draw:p,finish:n.finish,get lost(){return n.lost},release:()=>n.release()}}function Zn(t,n,e){let o=n+t.x-t.halfWidth,r=Math.round(o*e)/e,l=Math.min(1,t.lift*4);return t.x+(r-o)*(1-l)}function bn(t,n){let e=null;try{e=gn(t)}catch{}let o=null,r=null,l=new Float32Array(3*Ce),a="dark",s="dark",u=[0,0,0],g=0,b={value:0,velocity:0},x={value:0,velocity:0},f=!1,E=!1,v=!1,w=1e3/120,p=!1,i=0,h=0,y=!1,L=!1,A={frames:0,spent:0,worst:0},D=!1,R=!1,_=()=>performance.now();function le(m){let{bar:F,buttons:I}=o,N=o.lens!==!1,$=an(a,b.value,Math.min(1,Math.max(0,x.value)));return{bar:F,count:Math.min(I.length,Ce),scale:m.scale,shift:m.lean,lens:N?[F[0]+Zn(m,F[0],o.dpr),F[1]+F[3]/2+m.dip,m.halfWidth,m.halfHeight]:[-1e4,-1e4,1,1],lift:N?m.glass:0,bend:N?m.bend:0,rim:N?m.rim:0,fill:N?m.fill:0,glow:[F[0]+m.glowAt,m.glow,m.wide],press:m.press,look:N?$:{...$,inkAlpha:1},tint:u,page:[0,0,o.width,o.height],tabs:l}}function re(){R||(R=!0,n({type:"lost"}))}t.addEventListener("webglcontextlost",re);function he(){if(R||!e||!o||!r||!f)return;if(e.lost)return re();let m=_();e.draw(le(r.frame())),A.frames++,A.spent+=_()-m,y=!1}let te=()=>He(b,g,.5)&&He(x,s==="light"?1:0,.002);function K(m){return r?(E?r.settle():r.advance(m),s=$e(a,g,s),ee(b,g,O.flip,E?10:m),ee(x,s==="light"?1:0,O.flip,E?10:m),!(r.still&&te())):!1}function W(){if(D||R){p=!1;return}let m=_();L&&(A.worst=Math.max(A.worst,m-i)),L=!0;let F=K((m-i)/1e3);i=m,he(),F?B():(p=!1,n({type:"moving",moving:!1}))}function B(){v||typeof requestAnimationFrame>"u"?(h=Math.max(h+w,_()),setTimeout(W,h-_())):requestAnimationFrame(W)}function d(){D||R||p||!r||!e||(p=!0,L=!1,i=h=_(),n({type:"moving",moving:!0}),B())}function S(m){if(R)return;switch(m.type){case"count":n({type:"counts",...A}),A.frames=A.spent=A.worst=0;return;case"stage":{o=m,e?.resize(m.width,m.height,m.dpr),e?.setBlur(m.blur??pe.blur);let I={width:m.bar[2],buttons:m.buttons,swell:m.swell};rn(m.buttons).slice(0,Ce).forEach((N,$)=>l.set([N.middle,N.from,N.to],3*$)),r?r.resize(I):r=ln(I,m.selected,N=>n({type:"select",index:N}),N=>n({type:"reselect",index:N})),y=!0;break}case"items":e?.setItems(m.pictures);for(let I of m.pictures)"close"in I&&I.close();y=!0;break;case"page":o&&(e?.setPage(m.picture,o.width,o.height,m.above,m.below),g=m.mean,f||(f=!0,b.value=g,s=$e(a,g,a),b.velocity=0,x.value=s==="light"?1:0),y=!0),"close"in m.picture&&m.picture.close();break;case"slide":if(!f)break;e?.slide(m.by),g=m.mean,y=!0;break;case"look":a=m.scheme,u=m.tint,f||(s=a,x.value=s==="light"?1:0),y=!0;break;case"calm":E=m.calm;break;case"pace":v=m.timer,w=1e3/(m.hz??120);break;case"down":r?.down(m.at);break;case"move":r?.move(m.at);break;case"up":r?.up(m.at);break;case"cancel":r?.cancel();break;case"follow":r?.follow(m.position,m.animate&&!E),y=!0;break}if(!r)return;!(r.still&&te())||m.type==="down"||!r.still?d():y&&!p&&(K(0),he())}return{receive:S,get drawing(){return e!==null},end(){R=!0,t.removeEventListener("webglcontextlost",re),e?.release()},advance:K,draw:he,stop(){D=!0},frame:()=>r?.frame()??null,finish:()=>e?.finish()}}var Le={symbol:{width:40,height:30,top:9},baseline:48.67,exact:{plain:{font:"510 10px system-ui, -apple-system, sans-serif",tracking:0},selected:{font:"590 10px system-ui, -apple-system, sans-serif",tracking:0}},named:{plain:{font:"500 10px system-ui, -apple-system, sans-serif",tracking:.012},selected:{font:"600 10px system-ui, -apple-system, sans-serif",tracking:-.012}}},lt;function eo(){if(lt)return lt;let t=document.createElement("canvas");t.width=240,t.height=48;let n=t.getContext("2d",{willReadFrequently:!0}),e=o=>{if(!n)return 0;n.setTransform(4,0,0,4,0,0),n.clearRect(0,0,60,12),n.font=o,n.fillText("Hamburg",1,10);let r=n.getImageData(0,0,240,48).data,l=0;for(let a=3;a<r.length;a+=4)l+=r[a];return l};return lt=e(Le.exact.plain.font)>1.07*e(Le.named.plain.font)?Le.named:Le.exact,lt}var vn=(t,n)=>Math.ceil(t*n-.001)/n;function yn(t,n,e){let o=document.createElement("canvas").getContext("2d");return o?(o.font=Le.exact[e?"selected":"plain"].font,t.map(r=>vn(o.measureText(r.label).width,n))):t.map(()=>0)}var st=(t,n)=>yn(t,n,!1),Lt=new Map;function wn(t){let n=Lt.get(t);return n||(n=new Promise(e=>{let o=new Image;o.crossOrigin="anonymous",o.decoding="async",o.onload=()=>e(o),o.onerror=()=>{Lt.delete(t),e(null)},o.src=t}),Lt.set(t,n)),n}async function ut(t,n,e,o,r,l=!1,a=r){let s=await Promise.all(n.map(E=>wn(E.icon.src)));t.width=Math.round(o*r),t.height=Math.round(J.height*r);let u=t.getContext("2d");if(!u)return;u.setTransform(t.width/o,0,0,t.height/J.height,0,0),u.clearRect(0,0,o,J.height),u.fillStyle="#000";let g=eo()[l?"selected":"plain"];u.font=g.font,u.textAlign="left",u.textBaseline="alphabetic","letterSpacing"in u&&(u.letterSpacing=`${g.tracking}px`);let b=(Math.round(Le.baseline*r)-.25)/r,x=E=>Math.floor(E+.5+.001),f=yn(n,a,l);n.forEach((E,v)=>{let{x:w,width:p}=e[v],i=s[v];if(i?.naturalWidth&&i.naturalHeight){let{symbol:y}=Le,L=Math.max(i.naturalWidth/y.width,i.naturalHeight/y.height),A=i.naturalWidth/L,D=i.naturalHeight/L,R=E.icon.align??A,_=Math.floor((A-R)/2*L+.001)/L;u.drawImage(i,w+x((p-R)/2)-_,y.top+(y.height-D)/2,A,D)}let h=Math.min(p,f[v]);u.fillText(E.label,w+x((p-h)/2),b,p)})}var xn=`400 ${xe.font}px system-ui, -apple-system, sans-serif`;function to(t,n){let e=document.createElement("canvas").getContext("2d");return!e||!t?0:(e.font=xn,vn(e.measureText(t).width,n))}async function En(t,n,e,o,r,l){let a=e?await wn(e.src):null;t.width=Math.round(o*l),t.height=Math.round(r*l);let s=t.getContext("2d");if(!s)return;s.setTransform(t.width/o,0,0,t.height/r,0,0),s.clearRect(0,0,o,r),s.fillStyle="#000",s.font=xn,s.textAlign="left",s.textBaseline="alphabetic";let u=to(n,l),g=a?.naturalWidth&&a.naturalHeight?a:null,b=g?xe.icon+(n?xe.gap:0):0,x=v=>Math.round(v*l)/l,f=x((o-b-u)/2);if(g){let v=Math.max(g.naturalWidth,g.naturalHeight)/xe.icon,w=g.naturalWidth/v,p=g.naturalHeight/v;s.drawImage(g,f+(xe.icon-w)/2,x((r-p)/2),w,p)}let E=(Math.round((r/2+xe.baseline)*l)-.25)/l;n&&s.fillText(n,x(f+b),E)}var Q={side:32,above:44,below:34},Pe=2,Ae={ahead:240,behind:60},St=400,Tn=160,Ln=8,no=700,oo=5,ro=6e4,ao=4e3,Sn={frames:0,spent:0,worst:0};function kn(t){let{host:n}=t,e=t.tabs,o=t.scheme,r=t.tint,l=t.selected,a=!1,s=0,u=-1/0,g=null,b=null,x=null,f=()=>{},E=!1,v=null,w=120,p=-1/0,i={left:0,top:0,width:0,height:0},h=1,y=[],L=typeof OffscreenCanvas>"u"?document.createElement("canvas"):new OffscreenCanvas(1,1),A=L.getContext("2d",{willReadFrequently:!0}),D=[],R=()=>n.dataset.liquidGlass==="on";function _(){le(),g?.remove(),g=null,n.dataset.liquidGlass="off",D.splice(0).forEach(c=>c(Sn)),dt.stop(),nt.stop(),mt.disconnect()}function le(){b?.terminate(),b=null,x?.end(),x=null,f=()=>{}}function re(c){if(!a)if(c.type==="select")l=c.index,t.onSelect(c.index);else if(c.type==="reselect")t.onReselect(c.index);else if(c.type==="moving")E=c.moving,E&&S();else if(c.type==="lost")I();else if(c.type==="counts"){let T={frames:c.frames,spent:c.spent,worst:c.worst};D.splice(0).forEach(M=>M(T))}else c.type==="ready"&&!c.drawing&&F(!1)}function he(){g?.remove();let c=document.createElement("canvas");return c.setAttribute("aria-hidden","true"),Object.assign(c.style,{color:r,position:"absolute",left:`${-Q.side}px`,top:`${-Q.above}px`,width:`calc(100% + ${2*Q.side}px)`,height:`calc(100% + ${Q.above+Q.below}px)`,pointerEvents:"none",visibility:e.length?"":"hidden"}),n.prepend(c),g=c}let te="";function K(){te=g?getComputedStyle(g).color:"",f({type:"look",scheme:o,tint:Gt(te)})}function W(){g&&getComputedStyle(g).color!==te&&K()}let B=()=>(v??(typeof CSS<"u"&&CSS.supports("-webkit-touch-callout","none")))&&b!==null;function d(){f({type:"pace",timer:B(),hz:w})}function S(){let c=performance.now();if(!B()||c-p<ao)return;p=c;let T=[],M=0,z=0,U=j=>{if(a)return;if(M&&T.push(j-M),M=j,T.length<6)return void requestAnimationFrame(U);let Z=T.filter(Te=>Te>30&&Te<37).length>=5,Be=T.filter(Te=>Te<25).length>=5;if(!Z&&!Be){T=[],++z<4?requestAnimationFrame(U):p=-1/0;return}w!==(Z?60:120)&&(w=Z?60:120,d())};requestAnimationFrame(U)}function m(c){if(typeof Worker>"u"||typeof OffscreenCanvas>"u"||!("transferControlToOffscreen"in c))return null;try{let T=URL.createObjectURL(new Blob([`(()=>{function D(o,i,e,a){if(a<=0)return;let n=2*Math.PI/e.response,s=e.damping,f=o.value-i,l=o.velocity;if(s<1){let p=n*Math.sqrt(1-s*s),M=Math.exp(-s*n*a),E=Math.cos(p*a),k=Math.sin(p*a),v=(l+s*n*f)/p;o.value=i+M*(f*E+v*k),o.velocity=M*((v*p-s*n*f)*E-(f*p+s*n*v)*k)}else{let p=Math.exp(-n*a),M=l+n*f;o.value=i+p*(f+M*a),o.velocity=p*(M-n*(f+M*a))}}function ae(o,i,e){return Math.abs(o.value-i)<e&&Math.abs(o.velocity)<e*20}var j={height:62,margin:21,swell:14,lean:3.5,widen:3.4};var R={height:54,lift:8.2,tallest:77,magnify:1.16,overrun:6,caught:7.25,sunk:.2,half:.66,pause:.03,dip:4.2,hang:.0036},se={base:.207,tab:.0132,least:.008},de={place:.06,light:.002},H={pull:35e-6,wide:3,thin:3,fly:154e-7,far:.0654,near:3e-4,most:.35,flown:[1.93,.485],kept:[1.96,1.68]},mt={regular:{height:34+1/3,pad:12},large:{height:50+1/3,pad:20},icon:20,gap:7+2/3,font:17,baseline:6+1/6,swell:15.6,blur:1.86},W={content:[10.93,7.24,.1835,.363],chroma:[.5405,11.84,1.458],hues:[1.45,2.79,2.545],backdrop:[3.57,6.92,14.4,38],shallow:[.35,5,1.6],bend:.92,fan:[1.57,8.4,1.78,.09],bar:[8,-32,1],blur:14.5},Re=[.07,.6,.03,1],ce=[.8,.12,.42],Pe=.7,Be=[.75,1,.8,.09],ve={light:11/255,chroma:.1},Ae=[.035,5],K={grey:184/255,inside:.126,rim:.092,depth:12,outside:.083,reach:42,power:1.5},y={press:{response:.225,damping:.9},release:{response:.385,damping:.64},lift:{response:.243,damping:1},sink:{response:.25,damping:1},quench:{response:.03,damping:1},fill:{response:.1,damping:1},refill:{response:.08,damping:1},glow:{response:.06,damping:1},fade:{response:.36,damping:1},follow:{response:.1,damping:.85},travel:{response:.35,damping:.96},jelly:{response:1.09,damping:.377},wobble:{response:.268,damping:.133},bounce:{response:.46,damping:.04},poise:{response:.67,damping:1},settle:{response:.43,damping:.22},lean:{response:.37,damping:1},dip:{response:.17,damping:1},breadth:{response:.18,damping:1},broaden:{response:.38,damping:1},flip:{response:.45,damping:1}};var be={sigma:17.5,drop:8.5,dark:.037,light:[[45,.197],[225,.137]],pale:[228,240,.5]};function _e(o){let i=e=>o[e].x+o[e].width;return o.map((e,a)=>{let n=a>0?i(a-1):null,s=a<o.length-1?o[a+1].x:null,f=n!==null?n-e.x:s!==null?i(a)-s:0,l=s!==null?i(a)-s:f;return{middle:e.x+e.width/2,from:e.x+f/2,to:i(a)-l/2}})}var lt={dark:{tone:[.1246,.4933,-.1978],chroma:[.6401,-.2006],edge:[.345,.061,2,.7],ink:[1,1,1],inkAlpha:.97,tintBias:0,pill:[.86,-.06745098039215686,1.22],shadow:.037},light:{tone:[.7697,.3291,-.0882],chroma:[.4051,.0584],edge:[.95,.5,2,.2],ink:[0,0,0],inkAlpha:.902,tintBias:-.5,pill:[1.124,-.1952941176470588,1.196],shadow:.05}};function ge(o,i,e){return o}function Fe(o,i,e){let{dark:a,light:n}=lt,s=(l,p)=>l+(p-l)*e,f=(l,p)=>l.map((M,E)=>s(M,p[E]));return{tone:f(a.tone,n.tone),chroma:f(a.chroma,n.chroma),edge:f(a.edge,n.edge),ink:f(a.ink,n.ink),inkAlpha:s(a.inkAlpha,n.inkAlpha),tintBias:s(a.tintBias,n.tintBias),pill:f(a.pill,n.pill),shadow:s(a.shadow,n.shadow)}}var T=(o,i,e)=>Math.min(e,Math.max(i,o));function Ie(o,i,e,a=()=>{}){let{width:n,buttons:s}=o,f=o.swell??j.swell,l=()=>s.length-1,p=u=>s[u].x+s[u].width/2,M=()=>l()>0?(p(l())-p(0))/l():n,E=(u,c)=>{if(l()<1)return c(0);let g=T(Math.floor(u),0,l()-1);return c(g)+(c(g+1)-c(g))*(u-g)},k=u=>E(u,p),v=u=>E(u,c=>s[c].width),S=u=>{if(l()<1)return 0;let c=0;for(;c<l()-1&&u>p(c+1);)c++;return c+(u-p(c))/(p(c+1)-p(c))},b=T(i,0,l()),z=b,m=!1,r=0,d=0,w=!1,B=!1,q=0,J=!1,x=!1,U=0,ie=0,re=0,oe=-1,$=0,G=0,O=!1,L={value:p(b),velocity:0},A=L.value,C={value:s[b].width,velocity:0},t=C.value,_={value:0,velocity:0},F={value:0,velocity:0},P={value:0,velocity:0},V={value:1,velocity:0},Q={value:0,velocity:0},Z={value:0,velocity:0},X={value:0,velocity:0},ee={value:0,velocity:0},Y={value:0,velocity:0},te={value:0,velocity:0};$=G=L.value;let we=()=>1+(f*_.value+j.widen*Math.abs(Y.value))/n,Le=(u,c=z)=>{let g=h=>{let N=s[h];return Math.max(N.x-u,u-N.x-N.width,0)};if(c>=0&&g(c)===0)return c;let I=0;for(let h=1;h<=l();h++)g(h)<g(I)&&(I=h);return I},ue=u=>Le(n/2+(u-n/2-j.lean*Y.value)/we()),Ee=u=>{let c=p(0),g=p(l()),I=u<c?u-c:u>g?u-g:0,h=R.overrun*(1-Math.exp(-Math.abs(I)/40))*Math.sign(I);return T(u,c,g)+h};function Xe(u){O=!1,m=!0,x=!0,ie=U,$=L.value,G=T(u,0,n),z=b;let c=Math.abs(u-L.value)<=C.value/2;r=(c?L.value:p(ue(G)))-u,w=B=!c,q=u,A=Ee(u+r),d=A}function Ye(u){m&&(O=!1,G=T(u,0,n),A=Ee(u+r),Math.abs(u-q)>R.caught&&(B=!1))}function me(){let u=Math.abs(A-$)/M();re=Math.max(U+se.least,ie+se.base+se.tab*u)}function je(u){if(!m)return;O=!1,m=!1,u!==void 0&&(G=T(u,0,n));let c=ue(G);A=p(c),t=s[c].width,me(),c!==b?(b=c,e(c)):a(c)}function $e(){m&&(O=!1,m=!1,w=!1,A=p(b),t=s[b].width,me())}function Ke(u,c){let g=T(u,0,l()),I=Math.round(g),h=Math.abs(g-I)<.001;if(m){h&&(b=I);return}let N=k(g);if(h){if(I===b&&(x||Math.abs(A-N)<.001))return;z=b,b=I}A=N,t=v(g),O=!1,c&&h?(x=!0,ie=U,$=G=L.value,me()):(x=!1,L.value=N,L.velocity=0,C.value=t,C.velocity=0)}function Je(u){O=!1;let c=S(L.value),g=S(A);({width:n,buttons:s}=u),f=u.swell??j.swell,b=T(b,0,l()),z=T(z,0,l()),L.value=k(T(c,0,l())),A=k(T(g,0,l())),C.value=v(T(c,0,l())),t=v(T(g,0,l()))}function Qe(u){let c=Math.min(u,.1);for(;c>1e-6;){let h=Math.min(c,.008333333333333333);c-=h,U+=h;let N=L.velocity;D(L,A,m&&!w?y.follow:y.travel,h),w&&!B&&Math.abs(L.value-A)<R.caught&&(w=!1),!m&&x&&U>=re&&(x=!1,oe=U);let ne=B||!m,pe=ne?T((N-L.velocity)/h*H.fly,-H.near,H.far):T((L.velocity-N)/h*H.pull,-H.thin,H.wide),Se=m&&Math.abs(L.value-A)<1&&Math.abs(L.velocity)<30;(!ne||!Se)&&(J=!1);let fe=x?ne?J?y.poise:y.wobble:y.jelly:y.settle,[tt,nt]=ne?H.flown:H.kept,rt=X.velocity;D(X,x?pe:0,fe,h),Se&&rt*X.velocity<=0&&(J=!0);let ot=fe===y.wobble?y.bounce:fe;D(ee,x?pe*(pe>0?tt:nt):0,ot,h),D(_,m?1:0,m?y.press:y.release,h),D(F,x?1:0,x?y.lift:y.sink,h),D(P,x?1:0,x?y.lift:y.quench,h);let he=x||U<oe+R.pause,at=Math.abs(A-$)>R.caught;D(Z,he?1:0,he?y.fill:y.sink,h),D(V,he?0:F.value>R.sunk?R.half:1,x?at?y.fill:y.lift:y.refill,h),D(Q,m?1:0,m?y.glow:y.fade,h),D(te,ne&&x?Math.min(R.dip,Math.abs(L.velocity)*R.hang):0,y.dip,h),D(Y,m?T((A-d)/n,-1,1):0,y.lean,h);let Te=x&&(!m||w||B),Me=m?s[ue(G)].width:t,ke=Te?Math.min(Me,s[Le(L.value,-1)].width):Me;D(C,ke,Te&&ke>C.value?y.broaden:y.breadth,h)}let g=(h,N,ne)=>ae(h,N,de.place/ne),I=(h,N)=>ae(h,N,de.light);O=!m&&!x&&g(L,A,1)&&g(C,t,.5)&&g(X,0,t/2)&&g(ee,0,R.height/2)&&g(F,0,R.lift)&&g(te,0,1)&&g(_,0,j.swell/2)&&g(Y,0,j.lean+j.widen/2)&&I(_,0)&&I(P,0)&&I(V,1)&&I(Q,0)&&I(Z,0),O&&(L.value=A,C.value=t,C.velocity=0,L.velocity=_.value=_.velocity=F.value=F.velocity=0,P.value=P.velocity=Q.value=Q.velocity=V.velocity=0,V.value=1,Z.value=Z.velocity=0,X.value=X.velocity=Y.value=Y.velocity=0,ee.value=ee.velocity=0,te.value=te.velocity=0)}function Ze(){L.value=A,C.value=m?s[ue(G)].width:t,C.velocity=0,m||(x=!1),L.velocity=_.velocity=F.velocity=X.velocity=Y.velocity=0,P.velocity=V.velocity=Q.velocity=0,_.value=Q.value=m?1:0,F.value=P.value=Z.value=x?1:0,Z.velocity=0,V.value=x?0:1,X.value=Y.value=ee.value=ee.velocity=0,te.value=te.velocity=0,O=!m}function et(){let u=T(F.value,0,1.2),c=T(X.value,-H.most,H.most),g=(C.value/2+R.lift*u)*(1+c),I=1-T(ee.value,-H.most,H.most);return{scale:we(),lean:j.lean*Y.value,press:T(_.value,0,1),x:L.value,halfWidth:g,halfHeight:Math.min(Math.max((R.height/2+R.lift*u)*I,R.height/2+.3*R.lift*u),R.tallest/2),dip:te.value,wide:C.value,lift:T(F.value,0,1),glass:T(Z.value,0,1),bend:(()=>{let h=T(x?(F.value-.1)/.4:(F.value-.72)/.26,0,1);return h*h*(3-2*h)})(),rim:T(P.value,0,1),fill:T(V.value,0,1),glowAt:G,glow:T(Q.value,0,1)}}return{down:Xe,move:Ye,up:je,cancel:$e,follow:Ke,resize:Je,advance:Qe,settle:Ze,frame:et,get still(){return O}}}var it=\`
precision highp float;
uniform sampler2D uSource;
uniform vec2 uSize;
uniform vec2 uStep;
uniform float uSigma;
uniform vec4 uPart;
vec4 source(vec2 uv) {
return texture2D(uSource, uPart.xy + uv * uPart.zw);
}
void main() {
vec2 uv = gl_FragCoord.xy / uSize;
vec4 sum = source(uv);
float weight = 1.0;
for (int i = 1; i <= 22; i++) {
float x = float(i);
float w = exp(-0.5 * x * x / (uSigma * uSigma));
sum += (source(uv + uStep * x) + source(uv - uStep * x)) * w;
weight += 2.0 * w;
}
gl_FragColor = sum / weight;
}\`;function ze(o){let{gl:i}=o,e=o.link(it),a=[0,1].map(()=>({texture:o.texture(),buffer:i.createFramebuffer()})),n={width:0,height:0};return{texture:a[1].texture,blur(s,f,l,p,M=[0,0,1,1]){let E=Math.max(1,Math.round(f)),k=Math.max(1,Math.round(l));if(n.width!==E||n.height!==k){n={width:E,height:k};for(let v of a)o.clear(v.texture,E,k),i.bindFramebuffer(i.FRAMEBUFFER,v.buffer),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,v.texture,0)}e.use(),e.set("uSize",E,k),e.set("uSigma",p),e.bind("uSource",0,s),e.set("uPart",...M),e.set("uStep",1/E,0),o.fill(E,k,a[0].buffer),e.bind("uSource",0,a[0].texture),e.set("uPart",0,0,1,1),e.set("uStep",0,1/k),o.fill(E,k,a[1].buffer),i.bindFramebuffer(i.FRAMEBUFFER,null)}}}var qe=\`
attribute vec2 aCorner;
void main() {
gl_Position = vec4(aCorner, 0.0, 1.0);
}\`,Ce=\`
float capsule(vec2 p, vec2 halves) {
float r = min(halves.x, halves.y);
vec2 q = abs(p) - (halves - r);
return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
const float SMOOTH = 0.72;
vec3 shape(vec2 p, vec2 halves) {
float r = min(halves.x, halves.y);
vec2 a = abs(p);
vec2 q = a - (halves - r);
float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
vec2 n = q.x > 0.0 && q.y > 0.0 ? normalize(q) : (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
float xi = min(SMOOTH, (halves.x - r) / r);
if (xi > 0.01) {
float beta = radians(45.0 * xi);
float from = halves.x - a.x;
float leave = (1.0 + xi) * r;
float join = r - r * sin(beta);
if (from > join && from < leave) {
float span = leave - join;
float k = r * tan(beta * 0.5) * cos(beta) / span;
float at = (leave - from) / span;
float t = at;
for (int i = 0; i < 4; i++) {
float f = (1.0 - k) * (2.0 * t - t * t - t * t * t) + t * t * t - at;
float df = (1.0 - k) * (2.0 - 2.0 * t - 3.0 * t * t) + 3.0 * t * t;
t = clamp(t - f / df, 0.0, 1.0);
}
float deep = r * (1.0 - cos(beta));
float slope = 3.0 * deep * t * t /
(span * ((1.0 - k) * (2.0 - 2.0 * t - 3.0 * t * t) + 3.0 * t * t));
float level = inversesqrt(1.0 + slope * slope);
float eased = (deep * t * t * t - (halves.y - a.y)) * level;
if (eased > sd) {
sd = eased;
n = vec2(slope * level, level);
}
}
}
return vec3(sd, n * sign(p + vec2(1e-6)));
}
vec3 box(vec2 p, vec2 halves, float r) {
vec2 q = abs(p) - (halves - r);
float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
float side = clamp(0.5 + (q.x - q.y) / (2.0 * r), 0.0, 1.0);
vec2 n = q.x > 0.0 && q.y > 0.0 ? normalize(q) : normalize(vec2(side, 1.0 - side));
return vec3(sd, n * sign(p + vec2(1e-6)));
}\`,De=\`
float blurred(float x) {
float a = abs(x) * 0.70710678;
float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
float erf = 1.0 - 1.0 / (t * t * t * t);
return 0.5 * (1.0 + sign(x) * erf);
}\`,Ue=\`
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);\`;function Ge(o){let i=o.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(!i)throw new Error("WebGL is not available");let e=i,a=(v,S)=>{let b=e.createShader(v);if(e.shaderSource(b,S),e.compileShader(b),!e.getShaderParameter(b,e.COMPILE_STATUS)&&!e.isContextLost())throw new Error(e.getShaderInfoLog(b)??"The shader did not compile");return b};function n(v){let S=e.createProgram();if(e.attachShader(S,a(e.VERTEX_SHADER,qe)),e.attachShader(S,a(e.FRAGMENT_SHADER,v)),e.bindAttribLocation(S,0,"aCorner"),e.linkProgram(S),!e.getProgramParameter(S,e.LINK_STATUS)&&!e.isContextLost())throw new Error(e.getProgramInfoLog(S)??"The shader did not link");let b=new Map,z=m=>{let r=b.get(m);return r===void 0&&b.set(m,r=e.getUniformLocation(S,m)),r};return{use:()=>e.useProgram(S),set(m,...r){let d=z(m);r.length===1?e.uniform1f(d,r[0]):r.length===2?e.uniform2f(d,r[0],r[1]):r.length===3?e.uniform3f(d,r[0],r[1],r[2]):e.uniform4f(d,r[0],r[1],r[2],r[3])},setEach(m,r){e.uniform3fv(z(\`\${m}[0]\`),r)},bind(m,r,d){e.activeTexture(e.TEXTURE0+r),e.bindTexture(e.TEXTURE_2D,d),e.uniform1i(z(m),r)}}}function s(){let v=e.createTexture();return e.bindTexture(e.TEXTURE_2D,v),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),v}function f(v,S){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,v),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,S)}function l(v,S,b){e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,v),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,S,b,0,e.RGBA,e.UNSIGNED_BYTE,null)}function p(v,S,b=null){e.bindFramebuffer(e.FRAMEBUFFER,b),e.viewport(0,0,v,S),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let M=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,M),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,1),e.disable(e.BLEND),e.disable(e.DEPTH_TEST);let E=new Uint8Array(4);function k(){e.finish(),e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,E)}return{gl:e,link:n,texture:s,upload:f,clear:l,fill:p,finish:k,get lost(){return e.isContextLost()},release(){e.getExtension("WEBGL_lose_context")?.loseContext()}}}var le=6,Ne=\`
precision highp float;
const int TABS = \${le};
uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uBar;
uniform vec3 uPlatter;
uniform vec4 uLens;
uniform float uLift;
uniform float uBend;
uniform float uLensOn;
uniform float uFill;
uniform vec4 uGlow;
uniform vec3 uTabs[TABS];
uniform float uCount;
uniform sampler2D uPage;
uniform sampler2D uFrost;
uniform vec4 uPageRect;
uniform vec3 uPagePart;
uniform sampler2D uItems;
uniform sampler2D uItemsSelected;
uniform sampler2D uItemsLarger;
uniform float uHasPage;
uniform vec3 uTone;
uniform vec2 uChroma;
uniform vec4 uEdge;
uniform vec3 uInk;
uniform float uInkAlpha;
uniform vec3 uTint;
uniform float uTintBias;
uniform vec3 uPill;
uniform vec3 uShadow;
uniform vec4 uLensContent;
uniform vec4 uLensBackdrop;
uniform vec3 uLensChroma;
uniform vec3 uSpectrum[13];
uniform float uLensHue;
uniform float uMagnify;
uniform vec4 uLensLight;
uniform vec3 uLensRing;
uniform vec4 uLensGlint;
uniform vec3 uLensShallow;
uniform float uLensBend;
uniform vec4 uLensFan;
uniform vec2 uPress;
uniform vec2 uLensShade;
uniform vec4 uVeil;
uniform vec3 uVeilReach;
\${Ue}
\${Ce}
\${De}
float slope(float depth) {
float t = clamp(1.0 - depth / uLensContent.x, 0.0, 1.0);
return uLensContent.y * t / sqrt(1.0 + uLensContent.z - t * t);
}
vec2 toScreen(vec2 q) {
vec2 middle = uBar.xy + uBar.zw * 0.5;
return middle + (q - middle) * uPlatter.x + uPlatter.yz;
}
vec2 toPlatter(vec2 p) {
vec2 middle = uBar.xy + uBar.zw * 0.5;
return middle + (p - uPlatter.yz - middle) / uPlatter.x;
}
vec2 pageUv(vec2 p) {
return (p - uPageRect.xy) / uPageRect.zw;
}
vec3 page(vec2 p) {
vec2 uv = clamp(pageUv(p), 0.0, 1.0);
uv.y = uPagePart.x + clamp(uv.y, uPagePart.z, 1.0 - uPagePart.z) * uPagePart.y;
return texture2D(uPage, uv).rgb;
}
float lit(vec2 way) {
return abs(way.x + way.y);
}
float lit_ = 1.0;
vec3 glass(vec2 q, vec3 edge) {
float depth = -edge.x;
vec3 behind = texture2D(uFrost, clamp(pageUv(toScreen(q)), 0.0, 1.0)).rgb;
float luma = dot(behind, LUMA);
vec3 colour = clamp(uTone.x + luma * (uTone.y + luma * uTone.z) + (uChroma.x + uChroma.y * luma + uPress.y) * (behind - luma) + uPress.x, 0.0, 1.0);
float up = abs(edge.z);
float in_ = max(0.0, depth);
float line = in_ < 1.0 ? uEdge.x * (1.0 - 0.69 * in_) * pow(up, 2.4) : uEdge.y * exp(-(in_ - 1.17) / uEdge.z) * pow(up, 8.0);
colour += lit_ * line * (1.0 - colour);
return colour;
}
float veil(float away) {
if (away < 0.0) return mix(uVeil.z, uVeil.y, smoothstep(0.0, uVeilReach.x, -away));
return uVeil.w * exp(-pow(away / uVeilReach.y, uVeilReach.z));
}
float glowEdge(vec2 q) {
return capsule(q - vec2(uGlow.x, uBar.y + uBar.w * 0.5), uGlow.yz);
}
vec3 bare(vec2 q) {
vec2 halves = uBar.zw * 0.5;
vec3 edge = shape(q - (uBar.xy + halves), halves);
float on = clamp(0.5 - edge.x * uDpr * uPlatter.x, 0.0, 1.0);
vec3 colour = uHasPage > 0.5 ? page(toScreen(q)) : vec3(0.0);
if (on > 0.0) colour = mix(colour, glass(q, edge), on);
return colour;
}
vec4 through(vec2 q) {
vec2 halves = uBar.zw * 0.5;
vec3 edge = shape(q - (uBar.xy + halves), halves);
float on = clamp(0.5 - edge.x * uDpr * uPlatter.x, 0.0, 1.0);
vec3 colour = (uHasPage > 0.5 ? page(toScreen(q)) : vec3(0.0)) * uLensLight.w;
if (on > 0.0) colour = mix(colour, glass(q, edge), on);
return vec4(colour, on);
}
float ink(vec2 q, float magnify, float chosen) {
vec2 local = q - uBar.xy;
if (magnify != 1.0) {
vec3 tab = uTabs[0];
for (int i = 1; i < TABS; i++) {
if (float(i) < uCount && local.x >= uTabs[i].y) tab = uTabs[i];
}
vec2 middle = vec2(tab.x, uBar.w * 0.5);
local = middle + (local - middle) / magnify;
if (local.x < tab.y || local.x > tab.z) return 0.0;
}
vec2 uv = local / uBar.zw;
if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
if (chosen < 0.5) return texture2D(uItems, uv).a;
return magnify != 1.0 ? texture2D(uItemsLarger, uv).a : texture2D(uItemsSelected, uv).a;
}
vec3 selected(vec3 under) {
return clamp(uTint + 0.5 * under + uTintBias, 0.0, 1.0);
}
void main() {
vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
vec2 q = toPlatter(p);
float px = uDpr * uPlatter.x;
vec2 barHalves = uBar.zw * 0.5;
vec2 barLocal = q - (uBar.xy + barHalves);
vec3 barShape = shape(barLocal, barHalves);
float onBar = clamp(0.5 - barShape.x * px, 0.0, 1.0);
vec2 lensLocal = q - uLens.xy;
vec3 lensShape = shape(lensLocal, uLens.zw);
float onLens = clamp(0.5 - lensShape.x * px, 0.0, 1.0);
vec3 colour = vec3(0.0);
float alpha = 0.0;
float shade = capsule(barLocal - vec2(0.0, uShadow.z), barHalves);
alpha = uShadow.x * (1.0 - blurred(shade / uShadow.y));
if (onBar > 0.0) {
vec3 bar = glass(q, barShape);
float away = max(lensShape.x, 0.0);
bar = mix(bar, vec3(uVeil.x), veil(glowEdge(q)) * uGlow.w);
bar *= 1.0 - uLensShade.x * exp(-away / uLensShade.y) * uLift;
bar = mix(bar, uInk, ink(q, 1.0, 0.0) * uInkAlpha);
colour = mix(colour, bar, onBar);
alpha = mix(alpha, 1.0, onBar);
}
{
float ring = clamp(0.5 + (barShape.x + 0.2) * px, 0.0, 1.0) * clamp(0.5 + (0.47 - barShape.x) * px, 0.0, 1.0) * uEdge.w * barShape.y * barShape.y;
colour *= 1.0 - ring;
alpha = mix(alpha, 1.0, ring);
}
if (onLens > 0.0) {
float depth = -lensShape.x;
vec2 way = lensShape.yz;
vec2 oval = normalize(lensLocal / (uLens.zw * uLens.zw) + vec2(1e-6));
vec3 flat_ = vec3(0.0);
if (uLift < 1.0) {
vec3 under = bare(q);
under = mix(under, vec3(uVeil.x), veil(glowEdge(q)) * uGlow.w * onBar);
float grey = dot(under, LUMA);
flat_ = mix(under, grey * uPill.x + uPill.y + (under - grey) * uPill.z, uFill);
}
vec3 lifted = vec3(0.0);
if (uLift > 0.0) {
vec3 boxed = box(lensLocal, uLens.zw, min(uLensBackdrop.w, min(uLens.z, uLens.w)));
vec2 outward = normalize(mix(boxed.yz, oval, uLensBend));
float deep = -boxed.x;
float risen = smoothstep(0.0, 1.0, pow(clamp(deep / uLensShallow.y, 0.0, 1.0), uLensShallow.z));
float out_ = mix(uLensShallow.x, uLensBackdrop.x, risen) * (1.0 - smoothstep(uLensBackdrop.y, uLensBackdrop.z, deep));
vec2 back = q + outward * out_;
vec2 along = vec2(outward.y, -outward.x) * uLensFan.z;
float fan = clamp(uLensFan.x - depth / uLensFan.y, 0.0, 1.3) * smoothstep(0.0, 0.5, out_);
vec3 seen = vec3(0.0);
if (fan > 0.0) {
seen += vec3(0.1108, 0.0363, 0.0000) * through(back - 2.0 * along).rgb;
seen += vec3(0.1398, 0.0544, 0.0277) * through(back - 1.5 * along).rgb;
seen += vec3(0.1689, 0.0725, 0.0554) * through(back - 1.0 * along).rgb;
seen += vec3(0.1807, 0.1865, 0.1240) * through(back - 0.5 * along).rgb;
seen += vec3(0.1240, 0.1865, 0.1807) * through(back + 0.5 * along).rgb;
seen += vec3(0.0554, 0.0725, 0.1689) * through(back + 1.0 * along).rgb;
seen += vec3(0.0277, 0.0544, 0.1398) * through(back + 1.5 * along).rgb;
seen += vec3(0.0000, 0.0363, 0.1108) * through(back + 2.0 * along).rgb;
seen *= fan;
}
vec3 middle = vec3(1.0) - fan * vec3(0.8074, 0.6995, 0.8074);
vec2 part = outward * out_ * uLensFan.w;
lit_ = step(0.0, out_);
vec4 straight = through(back);
seen += middle * vec3(through(back + part).r, straight.g, through(back - part).b);
lit_ = 1.0;
lifted = seen;
lifted = mix(lifted, vec3(uVeil.x), veil(glowEdge(q)) * uGlow.w * straight.a);
float tone = dot(lifted, LUMA);
lifted = mix(lifted, tone * uPill.x + uPill.y + (lifted - tone) * uPill.z, uFill);
}
vec3 lens = mix(flat_, lifted, uLift);
float magnify = 1.0 + (uMagnify - 1.0) * uLift;
float apart = uLensChroma.x * clamp(1.0 - depth / uLensChroma.y, 0.0, 1.0) * uBend;
vec3 marks = vec3(0.0);
if (apart > 0.0) {
vec2 aim = normalize(mix(way, normalize(lensLocal + vec2(1e-6)), uLensContent.w));
vec2 pace = (aim + vec2(0.0, -uLensChroma.z)) * apart;
for (int i = 0; i < 13; i++) {
vec2 from = lensLocal + float(i - 6) * pace;
vec3 there = shape(from, uLens.zw);
if (there.x < 0.0) {
vec2 inward = normalize(mix(there.yz, normalize(from + vec2(1e-6)), uLensContent.w));
marks += uSpectrum[i] * ink(uLens.xy + from - inward * slope(-there.x) * uBend, magnify, 1.0);
}
}
} else {
vec2 inward = normalize(mix(way, normalize(lensLocal + vec2(1e-6)), uLensContent.w));
marks = vec3(ink(q - inward * slope(depth) * uBend, magnify, 1.0));
}
marks *= mix(1.0, smoothstep(0.4, mix(1.6, 7.0, smoothstep(31.0, 34.5, uLens.w)), depth), uBend * smoothstep(0.75, 1.0, abs(way.y)));
lens = mix(lens, selected(lens), marks);
float line = exp(-pow((depth - uLensLight.y) / 0.38, 2.0));
float upright = way.y * way.y;
vec3 glint = mix(vec3(1.0), uLensGlint.rgb, upright);
float lightness = uLensLight.x * lit(way) + uLensLight.z + uLensGlint.a * upright;
vec3 lacking = max(lens.r, max(lens.g, lens.b)) - lens;
lens = mix(lens, vec3(1.0) - uLensHue * lacking, uLensOn * line * lightness * glint);
lens *= 1.0 - uLensOn * uLensRing.x * exp(-pow((depth - uLensRing.y) / uLensRing.z, 2.0)) * way.x * way.x;
colour = mix(colour, lens, onLens);
alpha = mix(alpha, 1.0, onLens);
}
gl_FragColor = vec4(colour, alpha);
}\`;var xe=.5,Oe=["uItems","uItemsSelected","uItemsLarger"];function ut([o,i,e]){let a=[],n=[0,0,0];for(let s=-6;s<=6;s++)[-o,0,i].forEach((f,l)=>{let p=Math.exp(-(((s-f)/e)**2));a.push(p),n[l]+=p});return a.map((s,f)=>s/n[f%3])}function He(o){let i=Ge(o),e=i.link(Ne),a=ze(i),n=i.texture(),s=Oe.map(()=>{let r=i.texture();return i.upload(r,new ImageData(1,1)),r}),f=!1,l={width:1,height:1,above:0,below:0,rows:1},p=[0,1,0],M=1,E=W.blur;function k(r,d,w){M=w;let B=Math.max(1,Math.round(r*w)),q=Math.max(1,Math.round(d*w));(o.width!==B||o.height!==q)&&(o.width=B,o.height=q)}function v(r){r.forEach((d,w)=>i.upload(s[w],d))}function S(r,d,w,B=0,q=0){i.upload(n,r),f=!0,l={width:d,height:w,above:B,below:q,rows:r.height},z(0)}function b(r){r!==E&&(E=r,z(0))}function z(r){if(!f)return;let d=l.above+l.height+l.below,w=(l.above+Math.min(l.below,Math.max(-l.above,r)))/d,B=l.height/d;p=[w,B,.5/Math.max(1,l.rows*B)],a.blur(n,l.width*xe,l.height*xe,E*xe,[0,w,1,B])}function m(r){let{look:d}=r;e.use(),e.set("uRes",o.width,o.height),e.set("uDpr",M),e.set("uBar",...r.bar),e.set("uPlatter",r.scale,r.shift,0),e.set("uLens",...r.lens),e.set("uLift",r.lift),e.set("uBend",r.bend),e.set("uLensOn",r.rim),e.set("uFill",r.fill),e.set("uGlow",r.glow[0],r.glow[2]/2+R.lift,R.height/2+R.lift,r.glow[1]),e.setEach("uTabs",r.tabs),e.set("uCount",r.count),e.set("uPageRect",...r.page),e.set("uPagePart",...p),e.set("uHasPage",f?1:0),e.set("uTone",...d.tone),e.set("uChroma",...d.chroma),e.set("uEdge",...d.edge),e.set("uInk",...d.ink),e.set("uInkAlpha",d.inkAlpha),e.set("uTint",...r.tint),e.set("uTintBias",d.tintBias),e.set("uPill",...d.pill),e.set("uShadow",d.shadow,be.sigma,be.drop),e.set("uPress",r.press*ve.light,r.press*ve.chroma),e.set("uLensContent",...W.content),e.set("uLensBackdrop",...W.backdrop),e.set("uLensShallow",...W.shallow),e.set("uLensChroma",...W.chroma),e.setEach("uSpectrum",ut(W.hues)),e.set("uLensBend",W.bend),e.set("uLensFan",...W.fan),e.set("uMagnify",R.magnify),e.set("uLensHue",Pe),e.set("uLensLight",...Re),e.set("uLensGlint",...Be),e.set("uLensRing",ce[0]*Math.min(1,d.edge[3]/.7),ce[1],ce[2]),e.set("uLensShade",...Ae),e.set("uVeil",K.grey,K.inside,K.rim,K.outside),e.set("uVeilReach",K.depth,K.reach,K.power),e.bind("uPage",0,n),e.bind("uFrost",1,a.texture),Oe.forEach((w,B)=>e.bind(w,2+B,s[B])),i.fill(o.width,o.height)}return{resize:k,setItems:v,setPage:S,setBlur:b,slide:z,draw:m,finish:i.finish,get lost(){return i.lost},release:()=>i.release()}}function st(o,i,e){let a=i+o.x-o.halfWidth,n=Math.round(a*e)/e,s=Math.min(1,o.lift*4);return o.x+(n-a)*(1-s)}function Ve(o,i){let e=null;try{e=He(o)}catch{}let a=null,n=null,s=new Float32Array(3*le),f="dark",l="dark",p=[0,0,0],M=0,E={value:0,velocity:0},k={value:0,velocity:0},v=!1,S=!1,b=!1,z=1e3/120,m=!1,r=0,d=0,w=!1,B=!1,q={frames:0,spent:0,worst:0},J=!1,x=!1,U=()=>performance.now();function ie(t){let{bar:_,buttons:F}=a,P=a.lens!==!1,V=Fe(f,E.value,Math.min(1,Math.max(0,k.value)));return{bar:_,count:Math.min(F.length,le),scale:t.scale,shift:t.lean,lens:P?[_[0]+st(t,_[0],a.dpr),_[1]+_[3]/2+t.dip,t.halfWidth,t.halfHeight]:[-1e4,-1e4,1,1],lift:P?t.glass:0,bend:P?t.bend:0,rim:P?t.rim:0,fill:P?t.fill:0,glow:[_[0]+t.glowAt,t.glow,t.wide],press:t.press,look:P?V:{...V,inkAlpha:1},tint:p,page:[0,0,a.width,a.height],tabs:s}}function re(){x||(x=!0,i({type:"lost"}))}o.addEventListener("webglcontextlost",re);function oe(){if(x||!e||!a||!n||!v)return;if(e.lost)return re();let t=U();e.draw(ie(n.frame())),q.frames++,q.spent+=U()-t,w=!1}let $=()=>ae(E,M,.5)&&ae(k,l==="light"?1:0,.002);function G(t){return n?(S?n.settle():n.advance(t),l=ge(f,M,l),D(E,M,y.flip,S?10:t),D(k,l==="light"?1:0,y.flip,S?10:t),!(n.still&&$())):!1}function O(){if(J||x){m=!1;return}let t=U();B&&(q.worst=Math.max(q.worst,t-r)),B=!0;let _=G((t-r)/1e3);r=t,oe(),_?L():(m=!1,i({type:"moving",moving:!1}))}function L(){b||typeof requestAnimationFrame>"u"?(d=Math.max(d+z,U()),setTimeout(O,d-U())):requestAnimationFrame(O)}function A(){J||x||m||!n||!e||(m=!0,B=!1,r=d=U(),i({type:"moving",moving:!0}),L())}function C(t){if(x)return;switch(t.type){case"count":i({type:"counts",...q}),q.frames=q.spent=q.worst=0;return;case"stage":{a=t,e?.resize(t.width,t.height,t.dpr),e?.setBlur(t.blur??W.blur);let F={width:t.bar[2],buttons:t.buttons,swell:t.swell};_e(t.buttons).slice(0,le).forEach((P,V)=>s.set([P.middle,P.from,P.to],3*V)),n?n.resize(F):n=Ie(F,t.selected,P=>i({type:"select",index:P}),P=>i({type:"reselect",index:P})),w=!0;break}case"items":e?.setItems(t.pictures);for(let F of t.pictures)"close"in F&&F.close();w=!0;break;case"page":a&&(e?.setPage(t.picture,a.width,a.height,t.above,t.below),M=t.mean,v||(v=!0,E.value=M,l=ge(f,M,f),E.velocity=0,k.value=l==="light"?1:0),w=!0),"close"in t.picture&&t.picture.close();break;case"slide":if(!v)break;e?.slide(t.by),M=t.mean,w=!0;break;case"look":f=t.scheme,p=t.tint,v||(l=f,k.value=l==="light"?1:0),w=!0;break;case"calm":S=t.calm;break;case"pace":b=t.timer,z=1e3/(t.hz??120);break;case"down":n?.down(t.at);break;case"move":n?.move(t.at);break;case"up":n?.up(t.at);break;case"cancel":n?.cancel();break;case"follow":n?.follow(t.position,t.animate&&!S),w=!0;break}if(!n)return;!(n.still&&$())||t.type==="down"||!n.still?A():w&&!m&&(G(0),oe())}return{receive:C,get drawing(){return e!==null},end(){x=!0,o.removeEventListener("webglcontextlost",re),e?.release()},advance:G,draw:oe,stop(){J=!0},frame:()=>n?.frame()??null,finish:()=>e?.finish()}}var We=o=>self.postMessage(o),ye=null;self.onmessage=({data:o})=>{o.type==="canvas"?(ye=Ve(o.canvas,We),We({type:"ready",drawing:ye.drawing})):ye?.receive(o)};})();
`],{type:"text/javascript"})),M=new Worker(T);return setTimeout(()=>URL.revokeObjectURL(T),5e3),M}catch{return null}}function F(c){le();let T=he(),M=c&&t.worker?m(T):null;if(M){let z=(j,Z=[])=>M.postMessage(j,Z);b=M,M.onmessage=j=>{b===M&&re(j.data)},M.onerror=()=>{b===M&&F(!1)};let U=T.transferControlToOffscreen();z({type:"canvas",canvas:U},[U]),f=z}else{let z=bn(T,U=>{x===z&&re(U)});if(!z.drawing)return _();x=z,f=U=>z.receive(U)}n.dataset.liquidGlass="on",P=null,d(),f({type:"calm",calm:tt.matches}),K(),i={left:0,top:0,width:0,height:0},N(),f({type:"follow",position:l,animate:!1}),de()}function I(){if(a)return;let c=performance.now();if(c-u>ro&&(s=0),u=c,s++>=oo)return _();F(!0)}function N(){let c=n.getBoundingClientRect();if(!c.width)return;let T=Math.min(devicePixelRatio||1,3),M=c.width!==i.width||c.height!==i.height||T!==h;i={left:c.left,top:c.top,width:c.width,height:c.height},h=T,M&&$()}function $(){g&&(g.style.visibility=e.length?"":"hidden"),!(!i.width||!e.length)&&(y=t.button?[{x:0,width:i.width}]:on(i.width,st(e,h)),f({type:"stage",width:i.width+2*Q.side,height:i.height+Q.above+Q.below,dpr:h,bar:[Q.side,Q.above,i.width,i.height],buttons:y,selected:Math.round(l),...t.button?{lens:!1,swell:xe.swell,blur:xe.blur}:{}}),t.onLayout(y),ce())}let ae=0,ge=0;async function ce(){if(!i.width)return;let c=++ae,T=h,M=T*V.magnify*(1+J.swell/i.width),z=[0,1,2].map(()=>document.createElement("canvas")),U=t.button?.();if(U?await Promise.all(z.map(j=>En(j,U.label,U.icon,i.width,i.height,T))):await Promise.all([ut(z[0],e,y,i.width,T),ut(z[1],e,y,i.width,T,!0),ut(z[2],e,y,i.width,M,!0,T)]),!(c!==ae||a)){if(b){let j=await Promise.all(z.map(Z=>createImageBitmap(Z)));if(c!==ae||a)return j.forEach(Z=>Z.close());f({type:"items",pictures:j},j)}else f({type:"items",pictures:z});ge=c}}function be(c){let T=c instanceof Document?c.scrollingElement:c;return T instanceof Element?[T.scrollLeft,T.scrollTop]:null}let ne=!0,oe=new Set,De=!1,ve=null,Se=[0,0],ke=0,Ge=!1,je=-1/0,ye=0,Fe=Ln,se=null,fe=null,Ke=0,Ye=0,Je=0;function Qe(){fe!==null&&clearTimeout(fe),fe=setTimeout(()=>{fe=null,De=!0,Ne()},Tn)}function k(){Me=0;let c=ne,T=oe.size===1?[...oe][0]:null,M=De&&!c&&!oe.size;if(oe.size>1&&(ve=null),ne=De=!1,oe.clear(),a||!R()||(N(),!i.width))return;let z=c||!M,U=T&&be(T);if(T&&U){if(ve===T){let j=U[0]-Se[0],Z=U[1]-Se[1];Z&&(ke=Math.sign(Z)),Ge=j!==0,z=c||Math.abs(j)>St/2||Math.abs(Z)>St/2}else Ge=!1;if(ve=T,Se=U,je=performance.now(),!c&&C(T,U))return}q(z,M)}function C(c,T){let M=se;if(!M||M.target!==c||!M.rigid||i.left!==M.box.left||i.top!==M.box.top||i.width!==M.box.width||i.height!==M.box.height)return!1;let z=T[1]-M.at[1];if(T[0]!==M.at[0]||z<-M.above||z>M.below)return!1;let U=M.band(M.sensed[0]+z*Pe,M.sensed[1]);return X(U),f({type:"slide",by:z,mean:U}),M.moved=!0,Fe=Ln,Je++,Qe(),!0}function q(c,T){ve instanceof Element&&!ve.isConnected&&(ve=null);let M=ve,z=M&&be(M),U=!T&&z!==null&&performance.now()-je<Tn;se&&se.above+se.below>0&&se.rigid&&!se.moved&&(ye=Fe,Fe=Math.min(64,Fe*2)),T&&(ye=0);let j=U&&!Ge&&ye<=0&&se!==null&&se.target===M&&se.rigid;!j&&ye>0&&ye--;let Z=(Ae.ahead+Ae.behind)/2,Be=j?ke<0?Ae.ahead:ke>0?Ae.behind:Z:0,Te=j?ke>0?Ae.ahead:ke<0?Ae.behind:Z:0,pt=i.width+2*Q.side,ht=i.height+Q.above+Q.below,At=Math.round(pt*Pe),Bt=Math.round((ht+Be+Te)*Pe);(L.width!==At||L.height!==Bt)&&(L.width=At,L.height=Bt);let _e=new DOMRect(i.left-Q.side,i.top-Q.above,pt,ht),gt=new DOMRect(_e.left,_e.top-Be,pt,ht+Be+Te);W();let qn=we(),Dn=U||T?nt.within({left:_e.left,top:_e.top-Ae.ahead,right:_e.right,bottom:_e.bottom+Ae.ahead}):null,It={scroller:M instanceof Element?M:null,rigid:!0},qt=c?null:Dn;Xt(A,gt,qn,Pe,n,t.ground(),qt,It),A.setTransform(1,0,0,1,0,0),Ke++,qt&&Ye++;let ot=Math.min(Jt.reach,Q.side,Q.above,Q.below),Dt=Math.max(0,i.left-ot),Ft=Math.max(0,i.top-ot),Fn=Math.min(innerWidth,i.left+i.width+ot),Nn=Math.min(innerHeight,i.top+i.height+ot),Nt=jt(A,Math.round((Dt-gt.left)*Pe),Math.round((Fn-Dt)*Pe)),Ot=[(Ft-gt.top)*Pe,(Nn-Ft)*Pe],bt=Nt(...Ot),_t=M!==null&&It.rigid;se={box:{...i},above:Be,below:Te,target:M,at:z??[0,0],rigid:_t,moved:!1,band:Nt,sensed:Ot},j&&!_t&&(ye=1/0),X(bt);let zt=j?{above:Be,below:Te}:{};if(b&&"transferToImageBitmap"in L){let Ht=L.transferToImageBitmap();f({type:"page",picture:Ht,mean:bt,...zt},[Ht])}else f({type:"page",picture:L,mean:bt,...zt});j?Qe():fe!==null&&(clearTimeout(fe),fe=null)}function X(c){let T=$e(o,c,P??o);T!==P&&(P=T,n.style.setProperty("--liquid-glass-ink",`rgb(${(T==="dark"?[255,255,255]:[0,0,0]).join(" ")})`))}let P=null,Y=[];function we(){let c=t.backdrop();return(c.length!==Y.length||c.some((T,M)=>T!==Y[M]))&&(Y=[...c],dt.observe(c),nt.observe(c)),c}let Me=0;function Ne(){!Me&&!a&&(Me=requestAnimationFrame(k))}function de(){ne=!0,Ne()}function ft(c){c?oe.add(c):ne=!0,Ne()}let ue=null,Ze=-1/0,We=c=>c.clientX-i.left;function Oe(c){if(!(!R()||!e.length||ue!==null||!c.isPrimary||c.button>0)&&!(c.metaKey||c.ctrlKey||c.shiftKey||c.altKey)&&!(t.button&&n.matches(":disabled"))){if(ue=c.pointerId,N(),t.button)n.addEventListener("pointerleave",Ee,{once:!0});else try{n.setPointerCapture(c.pointerId)}catch{n.addEventListener("pointerleave",Ee,{once:!0})}f({type:"down",at:We(c)})}}function et(c){c.pointerId===ue&&f({type:"move",at:We(c)})}function Ue(c){if(c.pointerId===ue){if(ue=null,Ze=performance.now(),t.button){let T=n.getBoundingClientRect();if(c.clientX<T.left||c.clientX>T.right||c.clientY<T.top||c.clientY>T.bottom)return f({type:"cancel"})}f({type:"up",at:We(c)})}}function Ee(c){c.pointerId===ue&&(ue=null,f({type:"cancel"}))}function Ve(c){R()&&!t.button&&c.cancelable&&c.preventDefault()}let Rt=c=>c.preventDefault(),tt=matchMedia("(prefers-reduced-motion: reduce)"),Ct=()=>f({type:"calm",calm:tt.matches}),Pt=()=>{document.visibilityState==="visible"&&(K(),de())},dt=Yt(ft,n),nt=Kt(n,St),mt=new ResizeObserver(de);return n.addEventListener("pointerdown",Oe),n.addEventListener("pointermove",et),n.addEventListener("pointerup",Ue),n.addEventListener("pointercancel",Ee),n.addEventListener("lostpointercapture",Ee),n.addEventListener("touchstart",Ve,{passive:!1}),n.addEventListener("dragstart",Rt),document.addEventListener("visibilitychange",Pt),tt.addEventListener("change",Ct),mt.observe(n),F(!0),{follow(c,T){l=c,f({type:"follow",position:c,animate:T})},setTabs(c){e=c,$(),de()},watch(){let c=Y;we(),Y!==c&&de()},setLook(c,T){o=c,r=T,g&&(g.style.color=r),K(),de()},repaint:de,tap(){!R()||ue!==null||(N(),f({type:"down",at:i.width/2}),setTimeout(()=>{ue===null&&f({type:"up"})},90))},get handled(){return ue!==null||performance.now()-Ze<no},get mode(){return R()?b?"worker":"page":"plain"},get engine(){return x},get moving(){return E},get copied(){return{copies:Ke,pruned:Ye,slides:Je}},get inked(){return ae>0&&ge===ae},counts(){return R()?new Promise(c=>{D.push(c),f({type:"count"})}):Promise.resolve(Sn)},setBeat(c){v=c,d()},destroy(){a=!0,cancelAnimationFrame(Me),fe!==null&&clearTimeout(fe),dt.stop(),nt.stop(),mt.disconnect(),n.removeEventListener("pointerdown",Oe),n.removeEventListener("pointermove",et),n.removeEventListener("pointerup",Ue),n.removeEventListener("pointercancel",Ee),n.removeEventListener("lostpointercapture",Ee),n.removeEventListener("touchstart",Ve),n.removeEventListener("dragstart",Rt),document.removeEventListener("visibilitychange",Pt),tt.removeEventListener("change",Ct),le(),g?.remove(),delete n.dataset.liquidGlass,n.style.removeProperty("--liquid-glass-ink"),n.getAttribute("style")||n.removeAttribute("style")}}}var{height:Mn,margin:Xe}=J,{symbol:kt}=Le,Rn="(100% - var(--liquid-glass-width, 100%)) / 2",Cn=`(round(up, ${Rn}, 1px) - ${Rn})`,Pn=`
/* Apple's bar is ${Xe} points from the screen's sides and its foot: on an
   iPhone that is 13 into the strip the screen keeps for the home bar. With
   up to three tabs it is only as wide as they need, in the middle. */
:where(.liquid-glass-tab-bar) {
	position: fixed;
	inset: auto ${Xe}px
		var(--liquid-glass-bottom, max(${Xe}px, env(safe-area-inset-bottom) - 13px));
	width: var(--liquid-glass-width, auto);
	max-width: 26rem;
	margin: 0 auto;
}

@supports (left: round(up, 1px, 1px)) {
	:where(.liquid-glass-tab-bar) {
		left: calc(${Xe}px + ${Cn});
		right: calc(${Xe}px - ${Cn});
	}
}

.liquid-glass-tab-bar {
	box-sizing: border-box;
	/* The tabs are drawn for this height and no other. */
	height: ${Mn}px;
	padding: 0 9px;
	/* The first tab is on the left, as it is drawn, whichever way the page's language runs. */
	direction: ltr;
	display: grid;
	grid-auto-flow: column;
	grid-auto-columns: 1fr;
	border-radius: ${Mn/2}px;
	-webkit-user-select: none;
	user-select: none;
	/* The bar answers every touch itself: a finger on it moves the lens. */
	touch-action: none;
	-webkit-touch-callout: none;
	-webkit-tap-highlight-color: transparent;
}

/* The tabs are read aloud and reached by keyboard; the glass over them is what is seen. */
.liquid-glass-tab-bar > .liquid-glass-tab {
	position: relative;
	display: grid;
	place-items: end center;
	box-sizing: border-box;
	min-width: 0;
	margin: 0;
	border: 0;
	border-radius: 27px;
	padding: 0 0 7px;
	background: none;
	color: transparent;
	font: 500 10px/12px system-ui, -apple-system, sans-serif;
	text-decoration: none;
	cursor: pointer;
	touch-action: none;
	-webkit-touch-callout: none;
	-webkit-user-drag: none;
}

.liquid-glass-tab-bar > .liquid-glass-tab > span {
	max-width: 100%;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.liquid-glass-tab-bar > .liquid-glass-tab:focus-visible {
	outline: 2px solid var(--liquid-glass-ink, CanvasText);
	outline-offset: -6px;
}

.liquid-glass-tab-bar[data-liquid-glass='on'] > .liquid-glass-tab {
	position: absolute;
	top: 0;
	left: var(--liquid-glass-tab-x);
	width: var(--liquid-glass-tab-width);
	height: 100%;
	/* Where a system puts its own colours on every page, the names stay
	   the canvas's to draw: they are not to show twice. */
	forced-color-adjust: none;
}

/* Without glass: a plain bar in the page's own colours. */
.liquid-glass-tab-bar[data-liquid-glass='off'] {
	background: var(--liquid-glass-plain, Canvas);
	box-shadow:
		inset 0 0 0 1px var(--liquid-glass-plain-selected, rgb(128 128 128 / 0.24)),
		0 8px 28px rgb(0 0 0 / 0.16);
}

.liquid-glass-tab-bar[data-liquid-glass='off'] > .liquid-glass-tab {
	margin: 4px 0;
	padding-bottom: 3px;
	color: CanvasText;
}

.liquid-glass-tab-bar[data-liquid-glass='off'] > .liquid-glass-tab[aria-current] {
	background: var(--liquid-glass-plain-selected, rgb(128 128 128 / 0.24));
}

.liquid-glass-tab-bar[data-liquid-glass='off'] > .liquid-glass-tab::before {
	content: '';
	position: absolute;
	top: 5px;
	left: calc(50% - ${kt.width/2}px);
	width: ${kt.width}px;
	height: ${kt.height}px;
	background: currentColor;
	-webkit-mask: var(--liquid-glass-tab-icon) center / contain no-repeat;
	mask: var(--liquid-glass-tab-icon) center / contain no-repeat;
}
`;var io="#0598fa",Mt=new WeakMap,Bn=t=>Mt.get(t),An=new WeakMap;function lo(t){if(typeof t=="number")return Number.isFinite(t)?`${t}px`:void 0;if(t)return typeof CSS>"u"||CSS.supports("bottom",t)?t:void 0}function so(t){if(typeof document>"u"||!t)return;let n=nn(st(t,Math.min(devicePixelRatio||1,3)));if(n!==void 0)return`min(${+n.toFixed(3)}px, 100% - ${2*J.margin}px)`}var ct=t=>typeof t.icon=="string"?{src:t.icon}:t.icon,uo=(t,n)=>t.length===n.length&&t.every((e,o)=>{let r=n[o],[l,a]=[ct(e),ct(r)];return e.label===r.label&&e.href===r.href&&l.src===a.src&&l.align===a.align});function In(t,n){Ut(Pn);let e={...n},o=!1,r=matchMedia("(prefers-color-scheme: dark)"),l=[],a=-1,s=0,u=()=>e.tabs.slice(0,Ce),g=()=>Math.max(0,u().length-1),b=(d,S)=>Number.isFinite(d)?d:S,x=()=>Math.min(g(),Math.max(0,Math.round(b(e.selected,0)))),f=()=>u().map(d=>({label:d.label,icon:ct(d)})),E=()=>{let d=e.tint;return d&&CSS.supports("color",d)?d:io},v=()=>{let d=e.scheme??"auto";return d==="auto"?r.matches?"dark":"light":d};function w(){let d=e.backdrop;return d?typeof d=="function"?d():d instanceof Element?[d]:d:[document.documentElement]}function p(){for(let d of[document.body,document.documentElement]){let S=getComputedStyle(d).backgroundColor;if(!qe(S))return S}return v()==="dark"?"#000":"#fff"}function i(){u().forEach((S,m)=>{let F=S.href===void 0?"button":"a",I=l[m];if(I?.localName!==F){let $=document.createElement(F);$.className="liquid-glass-tab",$.draggable=!1,$.append(document.createElement("span")),I?I.replaceWith($):t.append($),l[m]=I=$}I instanceof HTMLAnchorElement?I.href=S.href:I.setAttribute("type","button"),I.firstElementChild.textContent=S.label;let N=new URL(ct(S).src,document.baseURI).href;I.style.setProperty("--liquid-glass-tab-icon",`url(${JSON.stringify(N)})`)}),l.splice(u().length).forEach(S=>S.remove()),a=-1,h();let d=so(u());d?t.style.setProperty("--liquid-glass-width",d):t.style.getPropertyValue("--liquid-glass-width")&&t.style.removeProperty("--liquid-glass-width")}function h(){let d=x();d!==a&&(a=d,l.forEach((S,m)=>{m===d?S.setAttribute("aria-current","page"):S.removeAttribute("aria-current")}))}function y(d){d.forEach((S,m)=>{l[m]?.style.setProperty("--liquid-glass-tab-x",`${S.x}px`),l[m]?.style.setProperty("--liquid-glass-tab-width",`${S.width}px`)})}function L(d){h();let S=Number.isFinite(e.position);if(S&&!d)return;let m=b(e.position,a);m!==s&&(s=m,W.follow(m,!S))}let A=d=>!e.onSelect&&l[d]instanceof HTMLAnchorElement,D=!1;function R(d,S=!1){if(An.get(B)?.(d),e.onSelect)return e.onSelect(d);if(!(S||!A(d))){D=!0;try{l[d].click()}finally{D=!1}}}function _(d,S=!1){if(d===a)return e.onReselect?.(d);e.selected=s=d,h(),W.follow(d,!0),R(d,S)}function le(d){let S=d.target instanceof Element?d.target.closest(".liquid-glass-tab"):null,m=l.indexOf(S);if(m<0||D||d.metaKey||d.ctrlKey||d.shiftKey||d.altKey)return;let F=d.detail!==0&&W.handled,I=!F&&m!==a&&A(m);I||d.preventDefault(),F||_(m,I)}let re=()=>W.setLook(v(),E()),he=t.hasAttribute("style");function te(){let d=lo(e.bottom);d?t.style.setProperty("--liquid-glass-bottom",d):t.style.getPropertyValue("--liquid-glass-bottom")&&t.style.removeProperty("--liquid-glass-bottom")}let K=t.classList.contains("liquid-glass-tab-bar");t.classList.add("liquid-glass-tab-bar"),te(),i(),s=b(e.position,a);let W=kn({host:t,tabs:f(),selected:s,scheme:v(),tint:E(),backdrop:w,ground:p,onSelect(d){e.selected=s=d,h(),R(d)},onReselect:d=>e.onReselect?.(d),onLayout:y,worker:e.worker??!0});t.addEventListener("click",le),r.addEventListener("change",re);let B={update(d){if(o)return;let S={...e};Object.assign(e,d),e.tabs??(e.tabs=S.tabs),e.selected??(e.selected=S.selected),uo(S.tabs,e.tabs)||(i(),W.setTabs(f())),(e.tint!==S.tint||e.scheme!==S.scheme)&&re(),e.backdrop!==S.backdrop&&W.watch(),e.bottom!==S.bottom&&(te(),W.repaint()),L(e.position!==S.position)},refresh:()=>W.repaint(),destroy(){o||(o=!0,Mt.delete(B),An.delete(B),W.destroy(),t.removeEventListener("click",le),r.removeEventListener("change",re),l.forEach(d=>d.remove()),l=[],K||t.classList.remove("liquid-glass-tab-bar"),t.style.removeProperty("--liquid-glass-bottom"),t.style.removeProperty("--liquid-glass-width"),!he&&t.getAttribute("style")===""&&t.removeAttribute("style"))}};return Mt.set(B,W),B}return Wn(co);})();
