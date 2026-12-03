import{$ as e,A as t,B as n,F as r,G as i,H as a,I as o,J as s,K as c,L as l,M as u,N as d,O as f,Q as p,R as m,S as h,W as g,X as _,Z as v,_ as y,_t as b,a as x,at as S,b as C,c as w,ct as T,d as E,et as ee,f as D,gt as O,i as te,j as k,k as A,l as j,lt as M,m as N,n as P,nt as F,o as I,ot as L,p as ne,pt as R,r as re,s as z,t as ie,u as B,ut as ae,vt as V,w as H,x as oe,xt as se,y as ce,yt as le,z as ue}from"./demo-DQvUTnNn.js";var U=se(),de=class extends u{constructor(t,n={}){super(t),this.isWater=!0;let r=this,a=n.textureWidth===void 0?512:n.textureWidth,s=n.textureHeight===void 0?512:n.textureHeight,c=n.clipBias===void 0?0:n.clipBias,u=n.alpha===void 0?1:n.alpha,d=n.time===void 0?0:n.time,f=n.waterNormals===void 0?null:n.waterNormals,m=n.sunDirection===void 0?new p(.70707,.70707,0):n.sunDirection,h=new B(n.sunColor===void 0?16777215:n.sunColor),g=new B(n.waterColor===void 0?8355711:n.waterColor),v=n.eye===void 0?new p(0,0,0):n.eye,y=n.distortionScale===void 0?20:n.distortionScale,b=n.side===void 0?0:n.side,x=n.fog!==void 0&&n.fog,S=new l,C=new p,w=new p,T=new p,E=new k,D=new p(0,0,-1),O=new e,A=new p,j=new p,M=new e,N=new k,P=new o,F=new ee(a,s),I={name:`MirrorShader`,uniforms:_.merge([te.fog,te.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new k},sunColor:{value:new B(8355711)},sunDirection:{value:new p(.70707,.70707,0)},eye:{value:new p},waterColor:{value:new B(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;
				uniform float time;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = ( uv / 103.0 ) + vec2(time / 17.0, time / 29.0);
					vec2 uv1 = uv / 107.0-vec2( time / -19.0, time / 31.0 );
					vec2 uv2 = uv / vec2( 8907.0, 9803.0 ) + vec2( time / 101.0, time / 97.0 );
					vec2 uv3 = uv / vec2( 1091.0, 1027.0 ) - vec2( time / 109.0, time / -113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = normalize( reflect( -sunDirection, surfaceNormal ) );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye-worldPosition.xyz;
					vec3 eyeDirection = normalize( worldToEye );
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					float distance = length(worldToEye);

					vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float rf0 = 0.3;
					float reflectance = rf0 + ( 1.0 - rf0 ) * pow( ( 1.0 - theta ), 5.0 );
					vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;
					vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>	
				}`},L=new i({name:I.name,uniforms:_.clone(I.uniforms),vertexShader:I.vertexShader,fragmentShader:I.fragmentShader,lights:!0,side:b,fog:x});L.uniforms.mirrorSampler.value=F.texture,L.uniforms.textureMatrix.value=N,L.uniforms.alpha.value=u,L.uniforms.time.value=d,L.uniforms.normalSampler.value=f,L.uniforms.sunColor.value=h,L.uniforms.waterColor.value=g,L.uniforms.sunDirection.value=m,L.uniforms.distortionScale.value=y,L.uniforms.eye.value=v,r.material=L,r.onBeforeRender=function(e,t,n){if(w.setFromMatrixPosition(r.matrixWorld),T.setFromMatrixPosition(n.matrixWorld),E.extractRotation(r.matrixWorld),C.set(0,0,1),C.applyMatrix4(E),A.subVectors(w,T),A.dot(C)>0)return;A.reflect(C).negate(),A.add(w),E.extractRotation(n.matrixWorld),D.set(0,0,-1),D.applyMatrix4(E),D.add(T),j.subVectors(w,D),j.reflect(C).negate(),j.add(w),P.position.copy(A),P.up.set(0,1,0),P.up.applyMatrix4(E),P.up.reflect(C),P.lookAt(j),P.far=n.far,P.updateMatrixWorld(),P.projectionMatrix.copy(n.projectionMatrix),N.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),N.multiply(P.projectionMatrix),N.multiply(P.matrixWorldInverse),S.setFromNormalAndCoplanarPoint(C,w),S.applyMatrix4(P.matrixWorldInverse),O.set(S.normal.x,S.normal.y,S.normal.z,S.constant);let i=P.projectionMatrix;M.x=(Math.sign(O.x)+i.elements[8])/i.elements[0],M.y=(Math.sign(O.y)+i.elements[9])/i.elements[5],M.z=-1,M.w=(1+i.elements[10])/i.elements[14],O.multiplyScalar(2/O.dot(M)),i.elements[2]=O.x,i.elements[6]=O.y,i.elements[10]=O.z+1-c,i.elements[14]=O.w,v.setFromMatrixPosition(n.matrixWorld);let a=e.getRenderTarget(),o=e.xr.enabled,s=e.shadowMap.autoUpdate;r.visible=!1,e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(F),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,P),r.visible=!0,e.xr.enabled=o,e.shadowMap.autoUpdate=s,e.setRenderTarget(a);let l=n.viewport;l!==void 0&&e.state.viewport(l)}}};function W(e){let t=e;return()=>(t=t*16807%2147483647)/2147483647}function fe(){let e=W(91),t=Array.from({length:46},()=>{let t=2+Math.floor(e()**1.6*24),n=e()*Math.PI*2;return{x:Math.round(Math.cos(n)*t),y:Math.round(Math.sin(n)*t),f:e()*6.28,h:1/(t+2)}}),n=new Uint8Array(262144);for(let e=0;e<256;e++)for(let r=0;r<256;r++){let i=0,a=0;for(let n of t){let t=Math.cos((r*n.x+e*n.y)/256*Math.PI*2+n.f)*n.h;i+=t*n.x,a+=t*n.y}let o=new p(-i*.17,-a*.17,1).normalize();n.set([(o.x*.5+.5)*255,(o.y*.5+.5)*255,(o.z*.5+.5)*255,255],(e*256+r)*4)}let r=new ne(n,256,256);return r.wrapS=r.wrapT=a,r.magFilter=f,r.minFilter=A,r.generateMipmaps=!0,r.needsUpdate=!0,r}function pe(){let e=new i({side:1,depthWrite:!1,uniforms:{alto:{value:new B},baixo:{value:new B},sol:{value:new p(0,1,0)},corSol:{value:new B},tempo:{value:0},noite:{value:0}},vertexShader:`varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      uniform vec3 alto, baixo, sol, corSol; uniform float tempo, noite; varying vec3 v;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * r(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(v);
        float y = max(d.y, 0.0);
        vec3 c = mix(baixo, alto, pow(min(1.0, y * 2.2), 0.6));
        float luz = max(0.0, dot(d, normalize(sol)));
        c += corSol * (pow(luz, 900.0) * 3.0 + pow(luz, 14.0) * 0.28);
        vec2 p = d.xz / (d.y + 0.16) * 1.35 + tempo * 0.006;
        float n = fbm(p + fbm(p * 1.7) * 0.6);
        float nuvem = smoothstep(0.46, 0.78, n) * smoothstep(0.02, 0.16, d.y);
        vec3 corNuvem = mix(baixo, vec3(1.0), 0.62) * (1.06 - smoothstep(0.6, 0.95, n) * 0.22) * mix(1.0, 0.22, noite) + corSol * pow(luz, 5.0) * 0.3;
        c = mix(c, corNuvem, nuvem * 0.85);
        vec2 e = d.xz / (d.y + 1.0) * 190.0;
        c += noite * step(0.996, h(floor(e))) * smoothstep(0.4, 0.0, length(fract(e) - 0.5)) * (1.0 - nuvem) * 0.45;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),t=new u(new s(3800,32,16),e);return t.frustumCulled=!1,t}function G(e,t){let n=e.index?e.toNonIndexed():e;n.deleteAttribute(`uv`);let r=n.getAttribute(`position`),i=new Float32Array(r.count*3);for(let e=0;e<r.count;e++)t(r.getX(e),r.getY(e),r.getZ(e)).toArray(i,e*3);return n.setAttribute(`color`,new z(i,3)),n}function K(e){let n=W(e),r=[],i=new B(`#8b7a62`),a=new B,o=8+n()*6;r.push(G(new D(.35,.75,o,6).translate(0,o/2,0),()=>i));let s=6+Math.floor(n()*3);for(let i=0;i<s;i++){let c=i/s*6.28+n(),l=i?2.6+n()*2.8:0,u=3+n()*2.2,[d,f,p]=[Math.cos(c)*l,o+(i?n()*3-1:2.6),Math.sin(c)*l],m=new h(1,2),g=m.getAttribute(`position`);for(let t=0;t<g.count;t++){let[n,r,a]=[g.getX(t),g.getY(t),g.getZ(t)],o=1+.16*Math.sin(n*7+e+i)*Math.sin(r*8+i)*Math.sin(a*7.5)+.1*Math.sin(n*15+a*13);g.setXYZ(t,n*o*u+d,r*o*u*.72+f,a*o*u+p)}let _=.27+n()*.06;r.push(G(m,(e,n)=>a.setHSL(_,.55,.045+.15*t.smoothstep(n,f-u*.7,f+u*.7)+Math.sin(e*9)*.012)))}return P(r)}function me(){let e=[],t=new B,n=new B(`#9b8c72`);e.push(G(new D(.2,.34,17,5).translate(0,8.5,0),()=>n));for(let n=0;n<9;n++){let r=new m(1.5,7,2,5).rotateX(-Math.PI/2).translate(0,0,3.5),i=r.getAttribute(`position`);for(let e=0;e<i.count;e++){let t=i.getZ(e)/7;i.setXYZ(e,i.getX(e)*Math.sin(Math.PI*Math.min(.97,t*.8+.2)),17+t*2.4-t*t*5.4-Math.abs(i.getX(e))*.5,i.getZ(e))}e.push(G(r.rotateY(n/9*Math.PI*2),(e,n)=>t.setHSL(.26,.5,.13+(n-13)*.02)))}let r=P(e);return r.computeVertexNormals(),r}function he(e){let t=[],n=(e,n,r,i,a,o,s)=>{let c=new B(e);t.push(G(new I(n,r,i).translate(a,o,s),()=>c))};for(let e of[-3.6,0,3.6])for(let t of[-2.6,2.6])n(`#5d4a38`,.3,4,.3,e,1,t);n(`#8d7355`,9.4,.3,7.6,0,3,.4),n(e,7.6,3,5,0,4.6,-.6),n(`#3c2f27`,1.1,2.1,.1,-1.6,4.2,1.95),n(`#e8eef0`,1.2,1.1,.1,1.5,4.8,1.95),n(`#7b6148`,1.3,.2,13,-1.6,2.4,9);for(let e of[6,10,14])n(`#5d4a38`,.25,4,.25,-1.6,.6,e);let r=new B(`#9a5a3f`);t.push(G(new E(6.4,2.6,4,1).rotateY(Math.PI/4).scale(1,1,.78).translate(0,7.4,0),()=>r));let i=new B(`#33566b`);t.push(G(new s(1,10,6,0,6.3,1.6,1.5).scale(3.2,.9,.6).translate(2.4,1.1,15),()=>i));let a=P(t);return a.computeVertexNormals(),a}var q=1500;function ge(e,t){let i=new C,a=W(e),o=t=>7*Math.sin(t/q*Math.PI*4+e)+4*Math.sin(t/q*Math.PI*14),s=new m(q*2,420,300,24).rotateX(-Math.PI/2).translate(0,0,-150),c=s.getAttribute(`position`),l=new Float32Array(c.count*3),d=new B;for(let e=0;e<c.count;e++){let t=c.getX(e),n=-(c.getZ(e)-o(t)),r=n<0?n*.09:n<16?n*.1:1.6+Math.min(5,(n-16)*.22);c.setY(e,r),d.set(n<15?`#cdb58a`:`#1d3a20`),d.toArray(l,e*3)}s.setAttribute(`color`,new z(l,3)),s.computeVertexNormals(),i.add(new u(s,new r({vertexColors:!0,roughness:1})));let f=new r({vertexColors:!0,roughness:.95,side:2}),h=f.clone();h.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vFolha;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vFolha = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vFolha;
        float hf(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float rf(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(hf(i), hf(i+vec3(1,0,0)), f.x), mix(hf(i+vec3(0,1,0)), hf(i+vec3(1,1,0)), f.x), f.y),
                     mix(mix(hf(i+vec3(0,0,1)), hf(i+vec3(1,0,1)), f.x), mix(hf(i+vec3(0,1,1)), hf(i+vec3(1,1,1)), f.x), f.y), f.z); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
float fo = rf(vFolha * 1.7) * 0.6 + rf(vFolha * 4.1) * 0.4; diffuseColor.rgb *= 0.35 + 1.25 * smoothstep(0.2, 0.8, fo);`)};let g=new k,_=new n,v=new p(0,1,0),y=(e,t,n,r,s,c)=>{let l=new H(e,h,t*2);for(let e=0;e<t;e++){let t=(a()-.5)*q,i=a()**1.4,u=n+(r-n)*i+o(t),f=s+(c-s)*a();_.setFromAxisAngle(v,a()*6.28),d.setHSL(.22+a()*.1,.3,.6+a()*.4);for(let n of[0,1])g.compose(new p(t+(n-.5)*q,1.4+i*5,u),_,new p(f,f*(.85+e%5*.08),f)),l.setMatrixAt(e*2+n,g),l.setColorAt(e*2+n,d)}l.frustumCulled=!1,i.add(l)};for(let n=0;n<3;n++)y(K(e*3+n*17+5),Math.round(210*t),-19,-150,.8,1.6);y(K(e+77),Math.round(420*t),-14,-30,.3,.6),y(me(),Math.round(90*t),-14,-48,.6,1.15);for(let[e,t]of[`#e9e2cf`,`#7fb3c4`,`#d9b25e`].entries()){let n=new H(he(t),f,4);for(let t=0;t<2;t++){let r=-520+e*130+t*560;for(let e of[0,1])n.setMatrixAt(t*2+e,g.makeScale(1.25,1.25,1.25).setPosition(r+(e-.5)*q,.2,-9+o(r)))}n.frustumCulled=!1,i.add(n)}return i}var _e=11.6,J=-42,Y=2.7,ve=.07,X=150,ye=420,be=-3*R,xe=new B(`#0a1830`),Z={alto:[new B(`#071226`),new B(`#5f7fb0`),new B(`#1c6fc0`)],baixo:[new B(`#15243c`),new B(`#f3b98a`),new B(`#bfe0f0`)],sol:[new B(`#3a4a6a`),new B(`#ff9a4d`),new B(`#fff1d6`)]};function Q(e,n,r){return n<.12?r.lerpColors(e[0],e[1],t.smoothstep(n,-.22,.12)):r.lerpColors(e[1],e[2],t.smoothstep(n,.12,.5))}var Se=class{caixa;cotas;render;cena=new g;camera=new o(30,1,1,6e3);controles;agua;ceu=pe();sol=new N(`#fff`,3);ambiente=new oe(`#fff`,`#4f6b55`,1.6);sw=ie();casco=new C;helices=[];margem=ge(5,1);cais=we();troncos=new C;leito;parede;vidro;farol;luzes=[];neblina=new ce(`#d9ecf2`,.0011);quadro=0;antes=0;andou=0;nivelVisto=0;tam={w:1,h:1};observador;calmo=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1;livre=!0;nivel=0;id;constructor(e,t,n){this.caixa=e,this.cotas=t,this.id=n,this.render=new x({antialias:!0,powerPreference:`high-performance`}),this.render.setPixelRatio(Math.min(1.75,window.devicePixelRatio)),this.render.toneMapping=4,this.render.shadowMap.enabled=!0,this.render.shadowMap.type=2,e.append(this.render.domElement),this.cena.fog=this.neblina,this.agua=new de(new m(5200,2600),{textureWidth:1024,textureHeight:512,waterNormals:fe(),sunDirection:new p(0,1,0),sunColor:16777215,waterColor:3103314,distortionScale:3,fog:!0}),this.agua.rotation.x=-Math.PI/2,this.agua.position.z=-1288.4,this.esteira(),this.sol.castShadow=!0,this.sol.shadow.mapSize.set(2048,2048),this.sol.shadow.bias=-6e-4,this.sol.shadow.normalBias=.3,Object.assign(this.sol.shadow.camera,{left:-90,right:90,top:60,bottom:-40,near:10,far:700}),this.margem.position.z=-165,this.leito=this.criarLeito();let r=(e,t)=>new i({transparent:t,depthWrite:!t,uniforms:{tempo:{value:0},luz:{value:1},desloc:{value:0}},vertexShader:`varying vec3 p; void main(){ p = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform float tempo, luz, desloc; varying vec3 p;
          float h(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
          float r(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
          void main(){ ${e}
            #include <colorspace_fragment>
          }`});this.parede=r(`float f = clamp(-p.y / 40.0, 0.0, 1.0);
       vec3 c = mix(vec3(0.07, 0.36, 0.42), vec3(0.008, 0.07, 0.13), pow(f, 0.7));
       float x = p.x + desloc * 0.4 + p.y * 0.5;
       float raio = r(vec2(x * 0.09, tempo * 0.25)) * r(vec2(x * 0.23 + 4.0, tempo * 0.3));
       c += vec3(0.16, 0.34, 0.32) * raio * (1.0 - f) * 1.3;
       gl_FragColor = vec4(c * luz, 1.0);`,!1),this.vidro=r(`float f = clamp(-p.y / 40.0, 0.0, 1.0);
       float linha = smoothstep(0.9, 0.0, -p.y);
       vec2 q = vec2(p.x + desloc, p.y + tempo * 0.4) * 0.42;
       float grao = step(0.985, h(floor(q))) * smoothstep(0.3, 0.05, length(fract(q) - 0.5)) * 0.35;
       vec3 c = mix(vec3(0.10, 0.45, 0.52), vec3(0.01, 0.09, 0.16), f) + linha * 0.5 + grao;
       gl_FragColor = vec4(c * luz, mix(0.12, 0.2, f) + linha * 0.6 + grao);`,!0);let a=new u(new m(1400,120).translate(0,-60,J),this.parede),o=new u(new m(1400,120).translate(0,-60,_e),this.vidro);o.renderOrder=5,this.sw.add(this.casco),this.montarCasco(),this.farol=new u(new E(8.5,190,32,1,!0).translate(0,-95,0).rotateZ(Math.PI/2),new d({color:`#ffe9b8`,transparent:!0,opacity:0,depthWrite:!1,side:2,blending:2,map:Ce()})),this.farol.position.set(-50,14.5,0),this.farol.rotation.z=-.02,this.sw.add(this.farol);for(let[e,t,n]of[[-52,9,7],[-38,13,12],[10,15,16]]){let r=new ue(`#ffd79a`,0,90,1.6);r.position.set(e,t,n),this.sw.add(r),this.luzes.push(r)}this.criarTroncos(),this.cena.add(this.ceu,this.sol,this.sol.target,this.ambiente,this.margem,this.cais,this.troncos,this.agua,this.leito,a,o,this.sw),this.controles=new re(this.camera,this.render.domElement),Object.assign(this.controles,{enablePan:!1,enableDamping:!0,minAzimuthAngle:-.75,maxAzimuthAngle:.75,minPolarAngle:1.12,maxPolarAngle:1.5}),this.controles.target.set(0,5,0),this.controles.addEventListener(`start`,()=>this.livre=!1),this.observador=new ResizeObserver(()=>this.medir()),this.observador.observe(e),this.medir(),this.quadro=requestAnimationFrame(this.animar)}esteira(){let e=this.agua.material;e.uniforms.desloc={value:0},e.uniforms.proa={value:1},e.uniforms.forca={value:1},e.fragmentShader=e.fragmentShader.replace(`uniform vec3 waterColor;`,`uniform vec3 waterColor; uniform float desloc, proa, forca;`).replace(`getNoise( worldPosition.xz * size )`,`getNoise( (worldPosition.xz + vec2(desloc, 0.0)) * size * 5.0 )`).replace(`vec3 outgoingLight = albedo;`,`
        vec2 s = vec2(worldPosition.x * proa, abs(worldPosition.z));
        vec2 q = worldPosition.xz + vec2(desloc, 0.0);
        float g1 = texture2D(normalSampler, q / 31.0).x, g2 = texture2D(normalSampler, q / 11.0 + 0.3).y;
        float grao = smoothstep(0.42, 0.72, g1 * 0.6 + g2 * 0.4);
        float atras = 44.0 - s.x;
        float v = smoothstep(2.6 + atras * 0.02, 0.0, abs(s.y - 11.0 - atras * 0.2)) * exp(-atras / 130.0) * step(0.0, atras);
        float costado = smoothstep(2.6, 0.0, abs(s.y - 10.9)) * step(-42.0, s.x) * step(s.x, 44.0);
        float fim = -66.0 - s.x;
        float rastro = smoothstep(7.0 + fim * 0.07, 1.0, s.y) * exp(-fim / 260.0) * step(0.0, fim);
        float espuma = clamp((v * 0.8 + costado * 0.7 + rastro * 0.95) * (0.25 + grao), 0.0, 1.0) * forca;
        vec3 outgoingLight = mix(albedo, (vec3(0.35) + sunColor * 0.55) * vec3(0.94, 0.97, 0.95), espuma * 0.85);`),e.needsUpdate=!0}montarCasco(){let e=new r({color:`#a8382c`,roughness:.75}),t=(e,t)=>new y(new c(e.map(([e,t])=>new v(e,t))),{depth:t,bevelEnabled:!1}).translate(0,0,-t/2),n=new u(t([[-40,-1],[35,-1],[41.9,.02],[-41.9,.02]],22),e),i=new u(t([[-64,-1],[-46,-1],[-43.2,.05],[-67,.05]],8.6),e);this.casco.add(n,i);let a=new r({color:`#d0a24a`,roughness:.4,metalness:.5});for(let e of[-2.4,2.4]){let t=new C;for(let e=0;e<4;e++){let n=new u(new I(.4,2,.8).translate(0,1.1,0),a);n.rotation.x=e*Math.PI/2,t.add(n)}t.position.set(-67,-3,e),this.sw.add(t),this.helices.push(t)}}criarLeito(){let e=new w;e.setAttribute(`position`,new z(new Float32Array(1812),3));let t=new Float32Array(1812),n=[],i=[`#3a2410`,`#b98a48`,`#f0cf8e`,`#4f7a70`].map(e=>new B(e));for(let e=0;e<=X;e++){for(let n=0;n<4;n++)i[n].toArray(t,(e*4+n)*3);if(e<X)for(let t of[0,2])n.push(e*4+t,e*4+4+t,e*4+1+t,e*4+4+t,e*4+5+t,e*4+1+t)}e.setAttribute(`color`,new z(t,3)),e.setIndex(n);let a=new u(e,new r({vertexColors:!0,roughness:1,side:2,flatShading:!0,fog:!1}));return a.frustumCulled=!1,a}moldarLeito(e,t){let n=this.leito.geometry.getAttribute(`position`);for(let r=0;r<=X;r++){let i=-420+r/X*ye*2,a=e-i*ve,o=-S(a,t)*Y+Math.sin(a*9)*.35+Math.sin(a*23)*.2;n.setXYZ(r*4,i,-110,11.5),n.setXYZ(r*4+1,i,o,11.5),n.setXYZ(r*4+2,i,o,11.5),n.setXYZ(r*4+3,i,o+2.6+Math.sin(a*14)*.8,J)}n.needsUpdate=!0}criarTroncos(){let e=W(33),t=new r({color:`#5b4633`,roughness:1});for(let n=0;n<16;n++){let r=new u(new D(.5+e()*.5,.9,9+e()*12,7).rotateZ(Math.PI/2),t);r.position.set((e()-.5)*q,.05,n%4?-24-e()*110:5-e()*3-22),r.rotation.y=e()*1.2-.6,r.userData.x=r.position.x,this.troncos.add(r)}}medir(){let e=this.caixa.clientWidth,t=this.caixa.clientHeight;if(!e||!t)return;this.tam={w:e,h:t},this.render.setSize(e,t),this.camera.aspect=e/t,this.camera.updateProjectionMatrix();let n=Math.max(178,168/(2*Math.tan(Math.PI/12)*this.camera.aspect));this.controles.minDistance=n*.55,this.controles.maxDistance=n*1.35,this.livre&&this.camera.position.set(n*.2,n*.13,n*.96)}iluminar(e,n){let r=(e+be)/R%24,i=Math.sin((r-6)/12*Math.PI),a=new p(Math.cos((r-6)/12*Math.PI)*.9,Math.max(i,.07),-.62).normalize(),o=t.smoothstep(-i,-.06,.2),s=this.ceu.material.uniforms;Q(Z.alto,i,s.alto.value),Q(Z.baixo,i,s.baixo.value),Q(Z.sol,i,s.corSol.value),s.sol.value.copy(a),s.noite.value=o;let c=this.agua.material.uniforms;c.sunDirection.value.copy(a),c.sunColor.value.copy(s.corSol.value).multiplyScalar(1-o*.6),c.waterColor.value.set(`#2f6f7c`).lerp(xe,o*.85),this.sol.position.set(a.x*150+40,110+i*80,130),this.sol.color.copy(s.corSol.value).lerp(new B(`#ffffff`),.25),this.sol.intensity=.5+(1-o)*2.9,this.ambiente.intensity=.65+(1-o)*1.5;let l=n?.startsWith(`Neblina`)&&(r<10||r>20);this.neblina.color.copy(s.baixo.value),this.neblina.density+=((l?.0042:95e-5)-this.neblina.density)*.05,this.farol.material.opacity=o*.5;for(let e of this.luzes)e.intensity=o*420;let u=1-o*.62;this.parede.uniforms.luz.value=this.vidro.uniforms.luz.value=u,this.leito.material.color.setScalar(.55+u*.45)}animar=e=>{this.quadro=requestAnimationFrame(this.animar);let t=Math.min(.1,(e-this.antes)/1e3);this.antes=e;let n=ae(V.t).find(e=>e.id===this.id);this.mover(n,t,e/1e3),this.iluminar(V.t,n.atraso>L?n.viagem.motivo:null),this.livre&&!this.calmo&&(this.camera.position.x+=Math.cos(e/9e3)*.035),this.controles.update(),this.cotar(n),this.render.render(this.cena,this.camera)};mover(e,t,n){let r=e.situacao===`navegando`,i=e.viagem.sentido===`sobe`?-1:1,a=!r||this.calmo?0:V.modo===`tocando`?42:6;this.andou+=a*t*i;let o=(this.andou%q+q)%q;this.margem.position.x=q/2-o,this.nivelVisto+=(this.nivel-this.nivelVisto)*.12,this.margem.position.y=-this.nivelVisto*1.9,this.cais.visible=!r,this.troncos.visible=r&&e.atraso>L&&!!e.viagem.motivo?.startsWith(`Troncos`);for(let e of this.troncos.children)e.position.x=((e.userData.x-this.andou*.8)%q+q*1.5)%q-q/2;this.sw.rotation.set(Math.sin(n*.5)*.003,i>0?0:Math.PI,Math.sin(n*.37)*.0022),this.sw.position.set(i*12,Math.sin(n*.6)*.1,0),this.casco.children[0].scale.y=e.viagem.calado*Y,this.casco.children[1].scale.y=1.75*Y;for(let e of this.helices)e.visible=!0,e.rotation.x+=a*t*1.2;let s=this.agua.material.uniforms;this.calmo||(s.time.value=n*.55),s.desloc.value=this.andou,s.proa.value=i,s.forca.value+=(+!!a-s.forca.value)*.05;for(let e of[this.parede,this.vidro])this.calmo||(e.uniforms.tempo.value=n),e.uniforms.desloc.value=this.andou;this.ceu.material.uniforms.tempo.value=this.calmo?0:n,this.moldarLeito(e.km,this.nivelVisto)}cotar(e){let t=(e,t)=>{let n=new p(t,e,_e).project(this.camera);return{x:(n.x*.5+.5)*this.tam.w,y:(-n.y*.5+.5)*this.tam.h}},n=e.viagem.calado*Y,r=S(e.km,this.nivelVisto)*Y,i=(e,n,r,i)=>{let a=t(-n,i);e.style.transform=`translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px)`,e.style.height=`${Math.max(0,t(-r,i).y-a.y).toFixed(1)}px`};i(this.cotas.casco,0,n,-61),i(this.cotas.folga,n,Math.max(n,r),0)}destruir(){cancelAnimationFrame(this.quadro),this.observador.disconnect(),this.controles.dispose(),this.render.dispose(),this.render.forceContextLoss(),this.render.domElement.remove()}};function Ce(){let e=document.createElement(`canvas`);e.width=4,e.height=128;let t=e.getContext(`2d`),n=t.createLinearGradient(0,0,0,128);return n.addColorStop(0,`#fff`),n.addColorStop(1,`#000`),t.fillStyle=n,t.fillRect(0,0,4,128),new j(e)}function we(){let e=new C,t=(t,n,i,a,o,s,c)=>{let l=new u(new I(n,i,a),new r({color:t,roughness:.9}));l.position.set(o,s,c),l.castShadow=l.receiveShadow=!0,e.add(l)};t(`#b9b7b0`,620,5,170,0,.4,-99);for(let e=-120;e<=120;e+=12)t(`#1c2226`,1.4,2.6,.8,e,1.2,-13.6),t(`#e6b422`,.8,.9,.8,e+6,3.3,-16);for(let e of[-150,0,150]){t(`#eef1f0`,128,15,44,e,10.4,-72),t(`#002866`,128.6,2,44.6,e,17.6,-72),t(`#007744`,128.7,.7,44.7,e,15.9,-72);for(let n=-5;n<=5;n++)t(`#8b979d`,6.5,8,.4,e+n*11,6.9,-49.8)}let n=[`#f4f6f7`,`#002866`,`#f4f6f7`,`#007744`,`#dfe5e8`];for(let e=0;e<12;e++)t(n[e%5],13,3,2.6,-170+e*31,5.2,-36-e%3*4);return e}var $=F(),Te=e=>`${e.toLocaleString(`pt-BR`,{minimumFractionDigits:1,maximumFractionDigits:1})} m`;function Ee({id:e,nivel:t}){let n=(0,U.useRef)(null),r=(0,U.useRef)(null),i=(0,U.useRef)(null),a=(0,U.useRef)(null),[o,s]=(0,U.useState)(!1),{t:c}=le(),l=M(e,c),u=S(l.km,t)-l.viagem.calado,d=l.viagem.sentido===`sobe`,f=l.situacao===`navegando`;return(0,U.useEffect)(()=>{try{a.current=new Se(n.current,{casco:r.current,folga:i.current},e)}catch{queueMicrotask(()=>s(!0));return}return()=>{a.current?.destruir(),a.current=null}},[e]),(0,U.useEffect)(()=>{a.current&&(a.current.nivel=t)},[t,e]),(0,$.jsxs)(`div`,{className:`viagem`,children:[(0,$.jsx)(`div`,{ref:n,className:`h-full w-full`}),(0,$.jsxs)(`div`,{className:`viagem-cotas`,hidden:o,children:[(0,$.jsx)(`div`,{ref:r,className:`cota`,"data-lado":`esquerda`,children:(0,$.jsxs)(`span`,{children:[Te(l.viagem.calado),` `,(0,$.jsx)(`i`,{children:`de casco na água`})]})}),(0,$.jsx)(`div`,{ref:i,className:`cota cota-folga`,"data-alerta":u<.5,children:(0,$.jsx)(`span`,{children:u>0?`${Te(u)} até o fundo`:`Sem água para passar`})})]}),(0,$.jsx)(`p`,{className:`viagem-ponta viagem-manaus`,children:f&&d?`Manaus em ${O(l.viagem.chegada-c)}`:`Manaus`}),(0,$.jsx)(`p`,{className:`viagem-ponta viagem-belem`,children:f&&!d?`Belém em ${O(l.viagem.chegada-c)}`:`Belém`}),f&&l.atraso>L&&l.viagem.motivo&&(0,$.jsxs)(`p`,{className:`viagem-motivo`,children:[(0,$.jsxs)(`b`,{children:[l.viagem.motivo,`.`]}),` Deve chegar a `,T(l.viagem),` `,O(l.atraso),` depois do programado.`]}),o&&(0,$.jsx)(`p`,{className:`aviso-mapa`,children:`A cena 3D não abriu neste navegador. A ficha ao lado tem os mesmos dados.`}),(0,$.jsxs)(`p`,{className:`creditos-mapa`,children:[b(c),` em Belém. Profundidade ampliada para a folga aparecer.`]})]})}export{Ee as default};