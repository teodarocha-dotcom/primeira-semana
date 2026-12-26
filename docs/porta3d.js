// A porta do Queens com o visual novo: cenário com luz, sombra e profundidade, reflexo no calçamento e andar livre.
// O cenário parado vem iluminado de casa (três vistas em imagem, projetadas na geometria de verdade); as pessoas são os
// desenhos do jogo, iluminados na hora. Sem WebGL 2, no modo TV ou em celular que não dá conta, vale a avenida de sempre.
'use strict';
const C3 = (() => {
  const PX = 0.72, // centro da porta, em metros
    UN = 71.4, // unidades do desenho por metro
    VISTAS = [-1.4, 0.35, 2.1],
    NL = 12,
    CH = 'rockpsi3d';
  let gl = null,
    cv3 = null,
    on = false,
    falhou = false,
    querer = true,
    base = null, // geometria, programas e texturas comuns
    var3 = '', // 'n' (noite) ou 'd' (dia)
    vistas = {}, // texturas de cada variante
    q3 = 2, // pontos por pixel da tela
    espelho = 1,
    med = 16,
    cont = 0,
    auto = true,
    antes = null, // como estava antes da última redução de qualidade
    W3 = 0,
    H3 = 0;
  try {
    querer = localStorage.getItem(CH) != '0';
  } catch {}

  /* ---------- contas de câmera ---------- */
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        let v = 0;
        for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k];
        o[i * 4 + j] = v;
      }
    return o;
  };
  const persp = (fv, asp, n, f) => {
    const t = 1 / Math.tan((fv * Math.PI) / 360),
      o = new Float32Array(16);
    o[0] = t / asp;
    o[5] = t;
    o[10] = (f + n) / (n - f);
    o[11] = -1;
    o[14] = (2 * f * n) / (n - f);
    return o;
  };
  const olha = (e, c) => {
    const n3 = (v) => {
        const l = Math.hypot(...v);
        return v.map((q) => q / l);
      },
      cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      z = n3([e[0] - c[0], e[1] - c[1], e[2] - c[2]]),
      x = n3(cr([0, 1, 0], z)),
      y = cr(z, x);
    return new Float32Array([
      x[0],
      y[0],
      z[0],
      0,
      x[1],
      y[1],
      z[1],
      0,
      x[2],
      y[2],
      z[2],
      0,
      -dt(x, e),
      -dt(y, e),
      -dt(z, e),
      1,
    ]);
  };
  // as três vistas de onde o cenário foi fotografado
  const VP = VISTAS.map((x) => mul(persp(56, 2048 / 1645, 2, 160), olha([x, 1.85, 11.1], [x, 2.32, 0])));

  const VL = mul(persp(32, 320 / 1280, 2, 160), olha([-0.6, 1.85, 11.1], [-1.66, 2.35, 2.15]));

  /* ---------- programas ---------- */
  const GRADE = `
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 grade(vec3 s){s*=mix(1.18,.82,dia);float l=dot(s,vec3(.3,.6,.1));s=mix(s,s*mix(vec3(.86,.97,1.22),vec3(.95,.99,1.08),dia)+mix(vec3(.004,.008,.022),vec3(.002,.003,.008),dia),1.-smoothstep(0.,.35,l));s=pow(aces(s),vec3(1./2.2));l=dot(s,vec3(.3,.6,.1));s=mix(vec3(l),s,1.1);return (s-.5)*1.05+.5;}`,
    FIM = `
vec3 fim(vec3 s){vec2 q=(gl_FragCoord.xy/tela-.5)*vec2(.85,1.05);s*=mix(1.-dot(q,q)*mix(.75,.4,dia),1.,esp);return s*tinta+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)*.014;}`,
    PEGA = `
uniform sampler2D A,B;uniform highp sampler2DShadow DA,DB;uniform float m;
vec4 pg(sampler2D t,highp sampler2DShadow d,vec4 p){vec3 q=p.xyz/p.w*.5+.5;float v=texture(d,vec3(q.xy,q.z-2.03*(.05+.004*p.w)/(p.w*p.w)));vec2 b=step(abs(q.xy-.5),vec2(.4985));return vec4(texture(t,vec2(q.x,1.-q.y)).rgb,smoothstep(.55,1.,v)*b.x*b.y);}
vec3 pega(vec4 a,vec4 b){vec4 x=pg(A,DA,a),y=pg(B,DB,b);float wa=(1.-m)*x.a+(1.-m)*.0004,wb=m*y.a+m*.0004;return (x.rgb*wa+y.rgb*wb)/(wa+wb);}`,
    SOMB = `
uniform sampler2D SH;vec3 smb(vec3 w){vec4 s=texture(SH,vec2((w.x+5.)/11.,(w.z+.5)/9.));float dp=distance(w.xz,vec2(.72,.6)),dl=distance(w.xz,vec2(-1.66,2.15));float a=s.r*mix(.62*smoothstep(6.,1.2,dp),0.,dia),b=s.g*mix(.6*smoothstep(4.6,1.,dl),0.,dia),c=s.b*mix(.6,.55,dia);return vec3(1.-a)*(1.-b)*(1.-c);}`,
    CAB = `#version 300 es
precision highp float;precision highp int;
`,
    COM = `uniform float dia,esp;uniform vec2 tela;uniform vec3 tinta;`;
  const FONTE = {
    // tudo o que não se mexe
    parado: [
      `layout(location=0) in vec3 p;uniform mat4 M,PA,PB;out vec3 w;out vec4 a,b;void main(){w=p*.004;vec4 q=vec4(w,1.);a=PA*q;b=PB*q;gl_Position=M*q;}`,
      `in vec3 w;in vec4 a,b;out vec4 o;${COM}${PEGA}${SOMB}${FIM}
void main(){if(esp>.5&&w.y<.004)discard;vec3 c=pega(a,b);if(w.y>.132&&w.y<.162&&w.z>0.&&w.z<2.1)c*=smb(w);o=vec4(fim(c),1.);}`,
    ],
    // o poste da frente tem foto própria: ele tapa o fundo de um jeito em cada vista
    poste: [
      `layout(location=0) in vec3 p;uniform mat4 M,PL;out vec3 w;out vec4 a;void main(){w=p*.004;vec4 q=vec4(w,1.);a=PL*q;gl_Position=M*q;}`,
      `in vec3 w;in vec4 a;out vec4 o;${COM}uniform sampler2D A;${FIM}
void main(){if(esp>.5&&w.y<.004)discard;vec2 q=a.xy/a.w*.5+.5;o=vec4(fim(texture(A,vec2(q.x,1.-q.y)).rgb),1.);}`,
    ],
    // fios, postes de longe e lâmpadas miúdas: finos demais para foto, vão em cor lisa que some na distância
    liso: [
      `layout(location=0) in vec3 p;uniform mat4 M;uniform vec3 olho;out float d;out float y;void main(){vec3 w=p*.004;d=distance(w,olho);y=w.y;gl_Position=M*vec4(w,1.);}`,
      `in float d;in float y;out vec4 o;${COM}uniform vec3 k,nv;uniform float n;${FIM}void main(){if(esp>.5&&y<.004)discard;o=vec4(fim(mix(k,nv,1.-exp(-d*d*n))),1.);}`,
    ],
    // só a profundidade, vista de cada uma das três câmeras
    fundo: [`layout(location=0) in vec3 p;uniform mat4 M;void main(){gl_Position=M*vec4(p*.004,1.);}`, `void main(){}`],
    // calçamento: a foto do chão seco mais o reflexo do que está acontecendo agora
    chao: [
      `layout(location=0) in vec2 p;uniform mat4 M,PA,PB;out vec3 w;out vec4 a,b;void main(){w=vec3(p.x,0.,p.y);vec4 q=vec4(w,1.);a=PA*q;b=PB*q;gl_Position=M*q;}`,
      `in vec3 w;in vec4 a,b;out vec4 o;${COM}uniform sampler2D E,H,PO;uniform vec3 olho;uniform float t,chv,temE;${PEGA}${SOMB}${FIM}
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
vec2 gota(vec2 p){vec2 r=vec2(0.);vec2 q=p*3.4,c=floor(q);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=c+vec2(i,j);float n=t*1.1+hs(g)*7.;float k=floor(n),f=fract(n);vec2 s=g+vec2(hs(g+k+3.),hs(g+k+5.))-q;float d=length(s);r+=normalize(s+1e-4)*sin((d-f*.9)*38.)*exp(-abs(d-f*.9)*16.)*(1.-f)*.9;}return r;}
void main(){vec3 c=pega(a,b);vec2 uv=w.xz/2.5;float h=texture(H,uv).r;float pz=texture(PO,vec2(w.x*.115+.13,1.-(w.z*.115+.42))).r;float pc=smoothstep(mix(.47,.6,dia),mix(.6,.7,dia),pz+(.42-h)*.16);
c=pow(max(c,0.),vec3(2.2))*smb(w);
if(temE>.5){vec2 e=1./vec2(textureSize(H,0))*1.5;vec2 g=vec2(texture(H,uv+vec2(e.x,0.)).r-texture(H,uv-vec2(e.x,0.)).r,texture(H,uv+vec2(0.,e.y)).r-texture(H,uv-vec2(0.,e.y)).r);
vec2 s=gl_FragCoord.xy/tela;vec2 ds=mix(g*vec2(-.05,.075)*.8,chv*gota(w.xz)*.014,pc);float sp=mix(.0165,.0016,pc);vec3 r=vec3(0.);float ws=0.;for(int i=-3;i<4;i++){float f=float(i)/3.;float k=1.-abs(f)*.75;vec3 q=texture(E,s+ds+vec2(f*f*sign(f)*sp*.3,f*sp)).rgb;float l=dot(q,vec3(.33));r+=pow(q,vec3(2.2))*(1.+1.7*l*l)*k;ws+=k;}r/=ws;
float ct=clamp(normalize(olho-w).y,0.,1.);float fr=.06+.94*pow(1.-ct,3.2);c+=r*fr*mix(.34*(.35+h),1.,pc)*mix(1.45,.8,dia);}
o=vec4(fim(pow(min(c,1.),vec3(1./2.2))),1.);}`,
    ],
    // gente: o desenho do jogo com volume tirado da silhueta, iluminado pelas lâmpadas da cena
    gente: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec4 q;uniform vec2 pe;uniform float giro;out vec2 u;out vec3 w;void main(){u=vec2(p.x+.5,1.-p.y);float x=p.x*q.w;w=vec3(q.x+x*cos(giro),q.y+(p.y-pe.y)*pe.x,q.z-x*sin(giro));gl_Position=M*vec4(w,1.);}`,
      `in vec2 u;in vec3 w;out vec4 o;${COM}uniform sampler2D c;uniform vec3 P[${NL}],C[${NL}],amb,nev,olho;uniform int nl;uniform float vol,luzp;${GRADE}${FIM}
float al(vec2 p,float l){return textureLod(c,p,l).a;}
void main(){vec4 a=texture(c,u);if(a.a<.3||(esp>.5&&w.y<.004))discard;vec2 e=1./vec2(textureSize(c,0));vec2 g=vec2(0.);
vec2 d=e*7.;g+=vec2(al(u-vec2(d.x,0.),3.)-al(u+vec2(d.x,0.),3.),al(u+vec2(0.,d.y),3.)-al(u-vec2(0.,d.y),3.))*.75;d=e*20.;g+=vec2(al(u-vec2(d.x,0.),4.4)-al(u+vec2(d.x,0.),4.4),al(u+vec2(0.,d.y),4.4)-al(u-vec2(0.,d.y),4.4))*.8;
vec3 N=normalize(vec3(-g*vol,.62));vec3 s=amb*(.8+.35*N.y),rim=vec3(0.);
for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 L=P[i]-w;float d2=dot(L,L);L/=sqrt(d2);vec3 k=C[i]/(d2+.35)*(i==3?luzp:1.);float fr=smoothstep(-.75,.35,L.z);float df=max(0.,(dot(N,normalize(vec3(L.xy,max(L.z,.12))))+.22)/1.22)*mix(.1,1.,fr);s+=k*df*.33;
float r=pow(1.-clamp(N.z,0.,1.),1.35);rim+=k*r*pow(max(0.,dot(normalize(N.xy+1e-4),normalize(L.xy+1e-4))),1.5)*mix(1.25,.25,fr);}
vec3 b=pow(a.rgb/max(a.a,.01),vec3(2.2));vec3 v=b*s+rim*mix(.32*b+.1,.12*b,dia);float z=distance(w,olho);v=mix(v,nev,(1.-exp(-z*z*.0009))*(1.-dia*.8));o=vec4(fim(grade(v))*a.a,a.a);}`,
    ],
    // sombra das pessoas no chão, vista de cima: vermelho é a luz da porta, verde é a do poste, azul é o contato do pé
    sombra: [
      `layout(location=0) in vec2 p;uniform vec4 q;uniform vec2 pe;uniform vec3 L;uniform float giro,tipo;out vec2 u;out float h;void main(){u=vec2(p.x+.5,1.-p.y);h=p.y;float x=p.x*q.w;vec3 w=vec3(q.x+x*cos(giro),max(0.,(p.y-pe.y)*pe.x),q.z-x*sin(giro));
if(tipo>1.5){vec2 g=vec2(q.x+p.x*1.15,q.z+(p.y-.5)*.5);gl_Position=vec4((g.x+5.)/11.*2.-1.,(g.y+.5)/9.*2.-1.,0.,1.);return;}
float k=max(L.y-w.y,.16);vec2 g=vec2(L.x*k+(w.x-L.x)*L.y,L.z*k+(w.z-L.z)*L.y);gl_Position=vec4((g+vec2(5.,.5)*k)/vec2(11.,9.)*2.-k,0.,k);}`,
      `in vec2 u;in float h;out vec4 o;uniform sampler2D c;uniform float tipo,forca;void main(){if(tipo>1.5){vec2 d=(u-.5)*2.;float a=max(0.,1.-dot(d,d));o=vec4(0.,0.,a*a*forca,1.);return;}float a=smoothstep(.2,.9,textureLod(c,u,mix(1.5,5.,h)).a)*mix(1.,.45,h)*forca;o=tipo<.5?vec4(a,0.,0.,1.):vec4(0.,a,0.,1.);}`,
    ],
    halo: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec4 q;uniform vec3 dir,cima;out vec2 u;void main(){u=p*2.-vec2(0.,1.);gl_Position=M*vec4(q.xyz+(dir*p.x+cima*(p.y-.5))*q.w,1.);}`,
      `in vec2 u;out vec4 o;uniform vec3 k;void main(){float r=length(u);float f=r<.12?mix(1.,.67,r/.12):r<.4?mix(.67,.18,(r-.12)/.28):mix(.18,0.,min(1.,(r-.4)/.6));o=vec4(k*f,0.);}`,
    ],
    chuva: [
      `layout(location=0) in vec4 p;layout(location=1) in vec2 k;uniform mat4 M;uniform float t;out float f;out vec3 w;void main(){float y=mod(p.y-t*(6.4+k.x*2.),8.2);f=k.x*(p.w>0.?.1:1.);w=vec3(p.x+p.w*.09,y+p.w,p.z);gl_Position=M*vec4(w,1.);gl_Position.x+=k.y*.0013*gl_Position.w;}`,
      `in float f;in vec3 w;out vec4 o;uniform float dia;void main(){float a=exp(-pow(distance(w.xy,vec2(-1.7,3.)),2.)*.22)*.9*(1.-dia),b=exp(-pow(distance(w.xy,vec2(.7,2.6)),2.)*.3)*.7*(1.-dia);o=vec4((mix(vec3(.32,.4,.6),vec3(.8,.86,.95),dia)*.5+vec3(1.,.7,.4)*a+vec3(1.,.3,.4)*b)*f*.42,0.);}`,
    ],
  };
  function programa(nome) {
    const p = gl.createProgram();
    FONTE[nome].forEach((s, i) => {
      const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(h, CAB + s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(nome + ': ' + gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(nome + ': ' + gl.getProgramInfoLog(p));
    const u = {};
    return { p, u: (n) => (u[n] === undefined ? (u[n] = gl.getUniformLocation(p, n)) : u[n]) };
  }
  const textura = (src, o = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const r = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  // superfície fora da tela: cor (e profundidade) para o espelho e para as sombras
  const alvo = (w, h, prof) => {
    const f = gl.createFramebuffer(),
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    let d = null;
    if (prof) {
      d = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, d);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { f, t, d, w, h };
  };
  const solta = (a) => {
    if (!a) return;
    gl.deleteFramebuffer(a.f);
    gl.deleteTexture(a.t);
    if (a.d) gl.deleteRenderbuffer(a.d);
  };
  const vbo = (dados, tam, tipo, passo = 0) => {
    const a = gl.createVertexArray(),
      b = gl.createBuffer();
    gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, tam, tipo, false, passo, 0);
    return a;
  };

  /* ---------- carregar ---------- */
  const img = (n) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(Error('imagem ' + n));
      i.src = 'porta/' + n;
    });
  const variante = () => (nightK(S.t) > 0.45 ? 'n' : 'd');
  async function comum() {
    if (base) return base;
    if (!cv3) {
      cv3 = $('cv3');
      gl = cv3.getContext('webgl2', {
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: !!C3.foto,
      });
      if (!gl) throw Error('sem WebGL 2');
      cv3.addEventListener('webglcontextlost', (e) => {
        // o celular tomou a placa de vídeo de volta: segue na avenida de sempre
        e.preventDefault();
        falhou = true;
        base = null;
      });
    }
    const [gb, ped, poc] = await Promise.all([
      fetch('porta/geo.bin').then((r) => {
        if (!r.ok) throw Error('geo ' + r.status);
        return r.arrayBuffer();
      }),
      img('pedra.webp'),
      img('poca.webp'),
    ]);
    // cabeçalho: vértices e índices de cada grupo (cenário, poste, finos e escuros, lâmpadas)
    const [nv, ...ng] = new Uint32Array(gb, 0, 5),
      ni = ng.reduce((a, v) => a + v, 0),
      b = { pr: {}, gr: [] };
    ng.reduce((a, v) => (b.gr.push([a, v]), a + v), 0);
    for (const k in FONTE) b.pr[k] = programa(k);
    b.geo = vbo(new Int16Array(gb, 20, nv * 4), 3, gl.SHORT, 8);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gb, 20 + nv * 8, ni), gl.STATIC_DRAW);
    b.chao = vbo(new Float32Array([-18, -44, 18, -44, -18, 10, 18, 10]), 2, gl.FLOAT);
    b.quad = vbo(new Float32Array([-0.5, 0, 0.5, 0, -0.5, 1, 0.5, 1]), 2, gl.FLOAT);
    // chuva: riscos espalhados pelo volume da rua
    {
      const n = 460,
        d = new Float32Array(n * 36);
      let s = 11,
        j = 0;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) {
        const z = -6 + r() * 13.5,
          x = -5 + r() * 10.5,
          y = r() * 8.2,
          l = 0.16 + r() * 0.26,
          q = 0.35 + r() * 0.65,
          v = 0.5 + r();
        for (const [a, h] of [
          [-1, 0],
          [1, 0],
          [1, l],
          [-1, 0],
          [1, l],
          [-1, l],
        ])
          d.set([x, y, z, h, q, a * v], j++ * 6);
      }
      b.chv = vbo(d, 4, gl.FLOAT, 24);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
      b.nchv = n * 6;
    }
    b.ped = textura(ped, { rep: 1, mip: 1 });
    b.poc = textura(poc, { rep: 1, mip: 1 });
    // o que cada câmera enxerga: guarda a distância, para não pintar um muro com a cor do poste que estava na frente
    b.prof = VP.map((m) => {
      const w = 1024,
        h = 823,
        t = gl.createTexture(),
        f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
      gl.drawBuffers([gl.NONE]);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(b.pr.fundo.p);
      gl.uniformMatrix4fv(b.pr.fundo.u('M'), false, m);
      gl.bindVertexArray(b.geo);
      // parede vista de raspão muda muito de distância de um ponto para o outro: a folga cresce com a inclinação
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(3, 4);
      gl.drawElements(gl.TRIANGLES, ng[0], gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(f);
      return t;
    });
    b.sb = alvo(512, 512);
    return (base = b);
  }
  // deixa pronta a variante pedida; devolve se deu certo
  let carga = {};
  function prepara(v = variante()) {
    if (!querer || falhou || TV || TX || !window.WebGL2RenderingContext || location.protocol == 'file:')
      return Promise.resolve(false);
    return (carga[v] =
      carga[v] ||
      Promise.all([comum(), Promise.all([0, 1, 2, 'p'].map((i) => img(v + i + '.webp')))])
        .then(([, l]) => {
          // só uma variante por vez na memória do celular
          for (const k in vistas)
            if (k != v && k != var3) {
              vistas[k].forEach((t) => gl.deleteTexture(t));
              delete vistas[k];
              delete carga[k];
            }
          vistas[v] = l.map((i) => textura(i));
          return true;
        })
        .catch((e) => {
          console.warn('Visual novo indisponível:', e.message);
          if (/WebGL|:/.test(e.message)) falhou = true;
          delete carga[v];
          return false;
        }));
  }

  /* ---------- luzes que caem nas pessoas ---------- */
  const LUZ = {
    n: [
      [-0.15, 3.75, 0.95, 13.0, 0.4, 1.6],
      [1.0, 3.75, 0.95, 11.0, 0.34, 1.36],
      [1.95, 3.35, 0.9, 0.16, 5.3, 5.0],
      [PX, 2.0, -2.3, 16.0, 4.05, 0.72],
      [-1.66, 3.95, 2.15, 17.0, 7.1, 1.8],
      [-3.2, 3.4, -6.5, 14, 6.1, 1.6],
      [PX, 1.7, -1.0, 6, 1.2, 0.18],
      [4.35, 2.65, 0.62, 7.5, 2.9, 0.72],
      [-1.6, 2.5, 7.6, 11, 5.2, 2.3],
      [2.8, 3.0, 7.8, 1.5, 2.2, 5.2],
    ],
    d: [
      [-60, 95, 80, 66000, 58000, 46000],
      [30, 40, 60, 5200, 6200, 7800],
      [PX, 1.2, -0.8, 1.6, 0.5, 0.15],
    ],
  };
  const HALOS = [
    [-1.66, 3.9, 2.45, 2.7, 0xffb262, 0.46, 1],
    [-3.69, 4.17, -7, 1.9, 0xffb262, 0.42, 1],
    [-3.69, 4.17, -15, 1.9, 0xffb262, 0.42, 1],
    [-2.29, 4.17, -11, 1.9, 0xffb262, 0.42, 1],
    [-2.29, 4.17, -20, 1.9, 0xffb262, 0.42, 1],
    [4.35, 2.9, 0.5, 1.3, 0xffb262, 0.36, 1],
    [-10.9, 31, -69, 20, 0x9ab4ff, 0.34, 1], // a lua
    // os que respiram com a banda lá embaixo e com o néon
    [PX, 1.3, 0.2, 4.2, 0xff5a28, 0.3, 2],
    [PX - 0.2, 0.55, 1.0, 3.4, 0xff6a30, 0.12, 2],
    [PX - 0.4, 3.6, 0.3, 5.2, 0xff2f63, 0.13, 3],
  ];
  const cor3 = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

  /* ---------- gente ---------- */
  let povo3 = [],
    eu = null;
  // cada pessoa é um desenho do jogo numa folha própria, refeita algumas vezes por segundo
  function boneco(k, x, z, o = {}) {
    const E = o.E || 3.4,
      L = o.L || 120,
      A = o.A || 150,
      c2 = document.createElement('canvas');
    c2.width = Math.round(L * E);
    c2.height = Math.round(A * E);
    return {
      k,
      x,
      z,
      y: 0,
      f: 1,
      w: 0,
      mv: 0,
      E,
      L,
      A,
      vel: 1.5,
      vis: 1,
      prox: 0,
      giro: 0,
      cv: c2,
      g: c2.getContext('2d'),
      tex: null,
      fase: Math.random() * 40,
      ...o,
    };
  }
  function largaGente() {
    for (const q of povo3) if (q.tex) gl.deleteTexture(q.tex);
    povo3 = [];
    eu = null;
  }
  function folha(q) {
    const g = q.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, q.cv.width, q.cv.height);
    g.setTransform(q.E, 0, 0, q.E, (q.L / 2 - q.fase) * q.E, (q.A - 5) * q.E);
    q.pinta(g, q);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    if (!q.tex) {
      q.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, q.tex);
      gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, q.cv.width, q.cv.height);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else gl.bindTexture(gl.TEXTURE_2D, q.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, q.cv);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  // quem está falando agora mexe a boca
  const falando3 = (q) => {
    for (const b of BAL) {
      if (T < b.t0 || T > b.t0 + Math.min(b.d, 0.4 + b.s.length * 0.052)) continue;
      if (b.eu ? q == eu : b.k == q.k && q != eu) return T - b.t0 + 0.01;
    }
    return 0;
  };
  const pessoa = (extra) => (g, q) =>
    person(g, q.k, q.fase, 0, 1, {
      f: q.f,
      walk: q.w,
      mv: q.mv,
      ns: 1,
      fala: falando3(q) || -1,
      mood: 1,
      arm: !q.mv && T < (q.aceno || 0) ? 1 : 0,
      chuva: chuva(),
      semFuzz: !!q.semFuzz,
      ...(extra ? extra(q) : 0),
    });
  // gato preto sentado ou andando, de rabo vivo
  function gato(g, q) {
    const f = q.f,
      x = q.fase,
      p = '#1f1d24',
      l = '#34313c',
      F = (k, d) => {
        g.fillStyle = k;
        g.fill(new Path2D(d));
      },
      R2 = (k, w, d) => {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.stroke(new Path2D(d));
      };
    g.save();
    g.translate(x, 0);
    g.scale(f * 0.92, 0.92);
    const cabe = (cx, cy) => {
      g.save();
      g.translate(cx, cy);
      F(p, 'M -7.6 -2 L -7.2 -10.4 L -2 -6.4 Q 0 -7 2 -6.4 L 7.2 -10.4 L 7.6 -2 Q 8 5.6 0 6 Q -8 5.6 -7.6 -2 Z');
      F('#6a4650', 'M -6.4 -4.6 L -6.2 -8.4 L -3.4 -6 Z M 6.4 -4.6 L 6.2 -8.4 L 3.4 -6 Z');
      const z = q.feliz > T || (T + x) % 4.3 < 0.14;
      for (const d of [-3.2, 3.2]) {
        if (z) R2('#f5d94c', 0.8, `M ${d - 1.7} 0 Q ${d} 1.5 ${d + 1.7} 0`);
        else {
          O(g, d, -0.4, 2, '#f5d94c', 1.8);
          O(g, d + 0.3, -0.4, 0.62, '#0c0b0e', 1.5);
          O(g, d - 0.5, -1, 0.4, '#fff');
        }
      }
      F('#c77f86', 'M -1 1.7 L 1 1.7 L 0 2.7 Z');
      R2('#77758299', 0.24, 'M -4 2.2 L -10 1.4 M -4 3 L -9.6 3.8 M 4 2.2 L 10 1.4 M 4 3 L 9.6 3.8');
      g.restore();
    };
    const rb = Math.sin(T * 2.1) * 2.4;
    if (q.mv) {
      const s = Math.sin(q.w),
        d = Math.cos(q.w);
      R2(p, 2.6, `M -13 -13 Q -20 -18 -18 ${-27 + rb}`);
      R2('#17161b', 2.9, `M -9 -9 L ${-9 - s * 5} -1 M 9 -9 L ${9 + s * 5} -1`);
      F(p, 'M -14 -12 Q -13 -18.4 -4 -17.4 Q 6 -18.6 12 -16 Q 15 -11 10 -7.6 Q 0 -5.4 -9 -7 Q -14 -8 -14 -12 Z');
      F(l, 'M -10 -15.4 Q -2 -17 6 -16 Q 0 -13.8 -10 -15.4 Z');
      R2(p, 3, `M -9.6 -9 L ${-9.6 + d * 5} -1 M 9.6 -9 L ${9.6 - d * 5} -1`);
      cabe(14.6, -20 + Math.abs(s) * 0.8);
    } else {
      R2(p, 3, `M 7 -3 Q 17 -1 16 -9 Q 15 ${-15 + rb} ${11 + rb * 0.6} -15`);
      F(p, 'M -9 0 Q -11 -13 -4.4 -20 Q 0 -23 4.4 -20 Q 11 -13 9.4 0 Z');
      F(l, 'M -6 -2 Q -7.6 -11 -3 -16 Q -4.6 -9 -3.6 -1 Z');
      F('#17161b', 'M -4.4 0 Q -5 -8 -2.6 -12 L 0 -12 Q 0.6 -5 0 0 Z M 1 0 Q 1 -6 2 -12 L 4.6 -11 Q 5.6 -5 5 0 Z');
      cabe(0, -23.6);
    }
    g.restore();
  }

  /* ---------- quem está na porta agora ---------- */
  const abertoPub = () => naHora(1080, 1440),
    // o x do jogo de sempre, para tudo que mede distância pela rua continuar valendo
    paraS = (x) => AV.pub + (x - PX) * 60;
  function monta() {
    largaGente();
    const dentro = !!S.done.qb,
      fz = S.mi?.fuzz?.e == 1,
      doPub = Math.abs(S.x - AV.pub) < 30;
    eu = boneco('teo', doPub ? PX : -2.5, doPub ? 0.95 : 3.7, { E: 4, f: doPub ? -1 : 1, vel: 2.1 });
    eu.pinta = pessoa(() => {
      const p = pose3 || poseTeo(0);
      return {
        mood: S.en < 25 || S.an < 20 ? -0.8 : 1,
        arm: (P.festa > T || P.aceno > T) && !eu.mv ? 1 : 0,
        mao: p.mao,
        idle: p.ge && p.ge.k != 'cel' ? [p.ge.k, p.env] : 0,
        ler: p.ge && p.ge.k == 'cel' && p.e0 > 0.4 ? 'cel' : 0,
        inc: S.en < 25 ? 0.07 : 0,
      };
    });
    povo3 = [eu];
    // o Fuzz só está na rua enquanto a Maryjene está: quando a turma desce, ele desce junto
    const gatoCa = !fz && !fuzzNaPousada() && turmaOn() && abertoPub() && !dentro;
    if (abertoPub() && !dentro) {
      if (turmaOn()) {
        povo3.push(
          boneco('kaikin', 0.86, 1.32, { f: -1, pinta: pessoa((q) => ({ taco: 0 })) }),
          boneco('maryjene', 1.52, 1.5, { f: -1, semFuzz: 1, pinta: pessoa((q) => ({ chuva: 0 })) }),
          boneco('anthrax', -0.34, 0.92, { f: 1, pinta: pessoa((q) => ({ mood: 0 })) }),
        );
      } else if (anthraxSo()) povo3.push(boneco('anthrax', -0.34, 0.92, { f: 1, pinta: pessoa((q) => ({ mood: 0 })) }));
      if (ondeDay() == 'queens') povo3.push(boneco('day', -1.02, 3.35, { f: -1, vel: 2.2, pinta: pessoa() }));
    }
    if (gatoCa)
      povo3.push(boneco('gato', 1.4, 3.05, { E: 4, L: 60, A: 44, f: -1, y0: 0, vel: 1.7, bicho: 1, pinta: gato }));
    for (const q of cameos()) {
      const cm = { cam: q.tp, anon: 1, r: 'gente', id: 'cm' + q.tp };
      if (q.tp == 'tur_queens') {
        povo3.push(
          boneco('turA', 2.72, 1.42, { f: -1, cm, pinta: pessoa((b) => ({ ler: b.mv ? 0 : 'cel' })) }),
          boneco('turB', 3.2, 1.3, { f: -1, cm, pinta: pessoa() }),
        );
      } else if (q.tp == 'fila') povo3.push(boneco('p3', -0.98, 1.35, { f: 1, cm, pinta: pessoa() }));
    }
    // a motinha, se ele a deixou ali na esquina
    if (Math.abs(S.moto.x - RUA.av) < 240)
      povo3.push(
        boneco('moto', -2.62, 1.75, {
          E: 3,
          L: 130,
          A: 96,
          giro: 0.7,
          fixo: 1,
          objeto: 1,
          pinta: (g, q) => moto(g, q.fase, 0, 1, 0, 0, 0),
        }),
      );
    prosa3 = { oiK: 0, dia: S.day };
    proxAnda = T + 5;
    trava = 0;
    pend = null;
    cam3 = null;
  }
  let proxT = 0,
    travaT = 0,
    pose3 = null,
    prosa3 = {},
    trava = 0, // cena combinada em andamento: ele anda sozinho
    pend = null, // aonde ele vai por causa de um toque na tela
    proxAnda = 0,
    cam3 = null,
    dir = { x: 0, y: 0 }, // direcional: -1 a 1
    tec = { u: 0, d: 0 },
    avisoP = 0,
    saiT = 0;
  const acha = (k) => povo3.find((q) => q.k == k && q != eu && !q.sumiu);

  /* ---------- andar ---------- */
  const DUROS = [
    [-1.66, 2.15, 0.34],
    [1.97, 1.2, 0.42],
  ];
  // empurra para fora do que não dá para atravessar: poste, cavalete, gente, parede e meio-fio de quina
  function cabe(q) {
    for (const [x, z, r] of DUROS) afasta(q, x, z, r + 0.2);
    if (q == eu)
      for (const p of povo3)
        if (p != eu && !p.sumiu && !p.vai && !p.segue && !p.bicho && !p.objeto && !p.passa) afasta(q, p.x, p.z, 0.46);
    if (q.x > 3.4) q.z = Math.max(q.z, 0.98);
    const porta = Math.abs(q.x - PX) < 0.5;
    q.x = cl(q.x, -3.45, 4.7);
    q.z = cl(q.z, porta ? 0.3 : 0.62, 5.1);
  }
  function afasta(q, x, z, r) {
    const dx = q.x - x,
      dz = q.z - z,
      d = Math.hypot(dx, dz);
    if (d < r) {
      const k = r / (d || 0.01);
      q.x = x + (dx || 0.01) * k;
      q.z = z + dz * k;
    }
  }
  const altura3 = (q) => (q.x > -1.36 && q.z < 1.98 && q.z > -0.2 ? 0.14 : 0);
  function anda(q, vx, vz, dt) {
    const v = Math.hypot(vx, vz);
    if (v < 0.02) {
      q.mv = 0;
      return;
    }
    const x0 = q.x,
      z0 = q.z;
    q.x += vx * dt;
    q.z += vz * 0.86 * dt;
    cabe(q);
    const d = Math.hypot(q.x - x0, q.z - z0);
    q.mv = d > 0.004 ? 1 : 0;
    q.w += d * (q.bicho ? 14 : 6.6);
    if (Math.abs(vx) > 0.12) q.f = Math.sign(vx);
  }
  // segue um caminho de pontos; devolve se chegou
  function caminho(q, dt) {
    const [x, z] = q.vai[0],
      dx = x - q.x,
      dz = z - q.z,
      d = Math.hypot(dx, dz);
    if (d < 0.09) {
      q.vai.shift();
      if (!q.vai.length) {
        q.vai = null;
        q.mv = 0;
        return true;
      }
      return false;
    }
    const v = Math.min(q.vel, d * 6);
    q.x += (dx / d) * v * dt;
    q.z += (dz / d) * v * dt;
    q.mv = 1;
    q.w += v * dt * (q.bicho ? 14 : 6.6);
    if (Math.abs(dx) > 0.06) q.f = Math.sign(dx);
    return false;
  }
  function entrar() {
    if (T < avisoP) return;
    avisoP = T + 2.6;
    if (!abertoPub()) {
      eu.z = 0.95;
      return entraQueens();
    }
    S.x = AV.pub;
    trava = 1;
    entraQueens().finally(() => (trava = 0));
  }
  function sair() {
    if (trava) return;
    trava = 1;
    go('street', RUA.av).finally(() => (trava = 0));
  }
  // o botão de saída: ele vai andando até a esquina e volta para a rua de casa
  function vaiEmbora() {
    if (!eu || mode != 'walk' || trava) return;
    fechaMenu();
    pend = null;
    trava = 1;
    eu.espera = 0;
    eu.vai = eu.z < 1.9 && eu.x > -1.9 ? [[Math.min(eu.x, -0.6), 2.9]] : [];
    eu.vai.push([-2.3, 3.3], [-3.5, 3.6]);
    eu.fim = () => {
      trava = 0;
      sair();
    };
  }
  // todo mundo desce junto: a turma vai na frente e ele atrás
  function descem() {
    const l = ['kaikin', 'maryjene', 'gato', 'anthrax'].map(acha).filter(Boolean),
      d = acha('day');
    trava = 1;
    l.forEach((q, i) => {
      q.espera = T + 0.25 + i * 0.55;
      q.vai = [
        [PX + 0.05, 0.95],
        [PX, 0.1],
      ];
      q.entra = 1;
    });
    if (d) {
      d.segue = 0;
      d.espera = T + 0.4 + l.length * 0.55;
      d.vai = [
        [PX - 0.2, 1.3],
        [PX, 0.1],
      ];
      d.entra = 1;
    }
    eu.espera = T + 0.7 + (l.length + (d ? 1 : 0)) * 0.55;
    eu.vai = [
      [PX, 1.35],
      [PX, 0.5],
    ];
    eu.fim = () => {
      trava = 0;
      avisoP = 0;
      entrar();
    };
  }
  function passo(dt) {
    if (!eu) return;
    // nenhuma cena combinada dura tanto: se algo a interrompeu, o controle volta para quem joga
    if (!trava) travaT = T;
    else if (T - travaT > 14 && mode == 'walk') {
      trava = 0;
      eu.vai = eu.fim = null;
    }
    let vx = 0,
      vz = 0;
    if (!trava && !P.ato) {
      vx = dir.x || (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
      vz = dir.y || tec.d - tec.u;
      const m = Math.hypot(vx, vz);
      if (m > 1) {
        vx /= m;
        vz /= m;
      }
      if (m > 0.02) {
        pend = null;
        if (MENU) fechaMenu();
      } else if (pend) {
        const dx = pend.x - eu.x,
          dz = pend.z - eu.z,
          d = Math.hypot(dx, dz);
        if (d < 0.1 || T > pend.ate) {
          const f = pend.f;
          pend = null;
          if (f) f();
        } else {
          const v = Math.min(1, d * 3);
          vx = (dx / d) * v;
          vz = (dz / d) * v;
        }
      }
    }
    if (eu.vai) {
      if (T > (eu.espera || 0) && caminho(eu, dt) && eu.fim) {
        const f = eu.fim;
        eu.fim = null;
        f();
      }
    } else {
      const v = S.en < 25 ? 1.45 : 2.05,
        pp = Math.floor(eu.w / Math.PI);
      anda(eu, vx * v, vz * v, dt);
      if (Math.floor(eu.w / Math.PI) != pp && eu.mv) snd(170, 0.04, 'triangle', 0.018);
    }
    pose3 = poseTeo(dt);
    P.f = eu.f;
    P.mv = !!eu.mv;
    P.w = eu.w;
    S.x = paraS(eu.x);
    // na boca da escada, andando para dentro, ele desce; no canto esquerdo, volta para a rua de casa
    if (!trava && !eu.vai) {
      if (eu.z < 0.5 && Math.abs(eu.x - PX) < 0.5 && (vz < -0.2 || pend)) entrar();
      saiT = eu.x < -3.38 && vx < -0.3 ? saiT + dt : 0;
      if (saiT > 0.25) sair();
    }
    for (const q of povo3) {
      if (q == eu || q.objeto) continue;
      if (q.vai) {
        if (T <= (q.espera || 0)) q.mv = 0;
        else if (caminho(q, dt)) {
          if (q.entra || q.passa) q.sumiu = 1;
          if (q.chegou) {
            const f = q.chegou;
            q.chegou = null;
            f();
          }
        }
        continue;
      }
      if (q.segue) {
        // a Day anda com ele, um passo atrás
        const ax = eu.x - 0.72 * (eu.f || 1),
          az = eu.z - 0.28,
          dx = ax - q.x,
          dz = az - q.z,
          d = Math.hypot(dx, dz);
        if (d > (q.mv ? 0.12 : 0.55)) anda(q, (dx / d) * Math.min(2.2, d * 2.6), (dz / d) * Math.min(2.2, d * 2.6), dt);
        else {
          q.mv = 0;
          q.f = Math.sign(eu.x - q.x) || q.f;
        }
        continue;
      }
      // quem está parado olha para o Téo quando ele chega perto
      const dx = eu.x - q.x;
      if (!q.passa && Math.hypot(dx, eu.z - q.z) < 2.6 && Math.abs(dx) > 0.2) q.f = Math.sign(dx);
    }
    for (const q of povo3) {
      const a = altura3(q);
      q.y += (a - q.y) * Math.min(1, dt * 14);
    }
    passantes();
    recebe();
  }
  // de vez em quando, alguém atravessa a rua
  function passantes() {
    for (let i = povo3.length - 1; i >= 0; i--)
      if (povo3[i].sumiu) {
        if (povo3[i].tex) gl.deleteTexture(povo3[i].tex);
        povo3.splice(i, 1);
      }
    if (T < proxAnda || calm) return;
    proxAnda = T + rnd(9, 18);
    if (povo3.some((q) => q.passa)) return;
    if (S.day >= 1 && Math.random() < 0.4) {
      const e = Math.random() < 0.5 ? -1 : 1,
        q = boneco('mike', 6.4 * e, 4.75, {
          f: -e,
          passa: 1,
          roda: 1,
          vel: 3.4,
          E: 3.4,
          L: 176,
          A: 130,
          pinta: (g2, b) => {
            motoMike(g2, b.fase, 0, b.f, b.w * 0.6);
            person(g2, 'mike', b.fase - 10 * b.f, -17, 0.95, {
              f: b.f,
              sit: 1,
              ride: 1,
              arm: 'bar',
              acena: T < (b.aceno || 0),
              helm: 1,
              mood: 1,
              fala: falando3(b) || -1,
            });
          },
        });
      q.vai = [[-6.4 * e, 4.75]];
      povo3.push(q);
      return;
    }
    const e = Math.random() < 0.5 ? -1 : 1,
      z = rnd(4.3, 4.9),
      k = ['p1', 'p2', 'p3', 'p4'][(Math.random() * 4) | 0],
      q = boneco(k, 5.6 * e, z, { f: -e, passa: 1, vel: rnd(1, 1.35), E: 4, pinta: pessoa() });
    q.vai = [[-5.6 * e, z]];
    povo3.push(q);
  }
  // o Mike passa buzinando e acenando
  function mikePassa() {
    const b = povo3.find((q) => q.roda);
    if (!b || b.deu || Math.abs(b.x - eu.x) > 1.9) return;
    b.deu = 1;
    b.aceno = T + 1.8;
    buzina(1.2);
    if (!falando()) balao(pt(b), gira(ACENO_B));
  }
  // a turma repara nele: o Kaikin grita, os outros respondem
  function recebe() {
    mikePassa();
    const d = acha('day');
    if (d && !d.segue && !d.vai && !trava && Math.hypot(d.x - eu.x, d.z - eu.z) < 1.9) {
      d.segue = 1;
      d.aceno = T + 1.4;
      balao(pt(d), gira(['Cheguei primeiro, love! Vamos?', 'Hi, love! Gostou do look? Vamos entrar.']));
    }
    if (prosa3.oiK || trava || falando() > 0) return;
    const k = acha('kaikin') || acha('anthrax');
    if (!k || Math.hypot(k.x - eu.x, k.z - eu.z) > 3.1) return;
    prosa3.oiK = 1;
    k.aceno = T + 2;
    if (k.k == 'kaikin') {
      let t =
        balao(
          pt(k),
          S.fe.kcol ? gira(['Eeeeeee! O doutor veio!', 'Téééo! Colega!']) : 'Eeeeeee! Meu colega psicólogo veio!',
        ).d * 0.8;
      S.fe.kcol = 1;
      if (d && d.segue) t += balao(pt(acha('maryjene')), 'E trouxe a Day! Olha que chique.', { t }).d * 0.8;
      balao(pt(acha('anthrax')), gira(['Lá vem mais um animado.', 'Chegou. Agora chove.']), { t: t + 0.2 });
      vib(12);
    } else balao(pt(k), 'Ah, é você. Tô tomando um ar. Tá ruim também.');
  }

  /* ---------- o que dá para fazer ---------- */
  const pt = (q) =>
    pes(q.k, () => paraS(q.x), q.cm || (q.passa && !q.roda ? { id: 'an3' + q.k, anon: 1, r: 'gente' } : {}));
  const diz3 = (q, s, t) => q && balao(pt(q), s, { t });
  function opsTurma(q) {
    const l = [];
    if (q.k == 'kaikin') {
      l.push(
        {
          t: 'Guardaram lugar?',
          fala: 1,
          f: () => {
            const b = balao('eu', 'Guardaram lugar?');
            diz3(q, 'Guardamos! Tem um gato em cada cadeira.', b.d * 0.6);
            diz3(acha('maryjene'), 'Dois gatos e a minha bolsa. O Fuzz veio tomar um ar.', b.d * 0.6 + 2.4);
          },
        },
        {
          t: 'Quem tá tocando?',
          fala: 1,
          f: () => {
            const b = balao('eu', 'Quem tá tocando?');
            diz3(q, `${showOn() ? 'A Fuzz da Serra' : 'O Trio Capivara'}! Tá na “${musAgora()}”. Eeeeeee!`, b.d * 0.6);
          },
        },
      );
    }
    if (q.k == 'kaikin' && S.done.ppkaikin)
      l.push({
        t: 'E os atendimentos, colega?',
        fala: 1,
        f: () => {
          const b = balao('eu', 'E os atendimentos, colega?');
          diz3(
            q,
            gira([
              'Hoje escutei cinquenta minutos sem interromper. Meu recorde era sete!',
              'A planta da sala cresceu. Acho que ela tá se sentindo acolhida.',
              'A supervisora falou que eu tô indo bem. Eeeeeee! Ela pediu pra eu não gritar.',
            ]),
            b.d * 0.6,
          );
          diz3(
            acha('anthrax'),
            gira(['Dois formados e o mundo piorando.', 'Falam de trabalho até na porta do bar.']),
            b.d * 0.6 + 3.6,
          );
        },
      });
    if (q.k == 'anthrax')
      l.push({
        t: 'E aí, tá bom o som?',
        fala: 1,
        f: () => {
          const b = balao('eu', 'E aí, tá bom o som?');
          diz3(q, gira(['Tá alto. Do lado de fora ainda dá pra sofrer com calma.', 'Já ouvi pior. Ontem.']), b.d * 0.6);
        },
      });
    if (q.k == 'maryjene')
      l.push({
        t: 'E o Fuzz, cadê?',
        fala: 1,
        f: () => {
          const b = balao('eu', 'E o Fuzz, cadê?');
          diz3(
            q,
            acha('gato')
              ? 'Ali, no meio da rua, fingindo que não me conhece.'
              : 'Foi passear. Ele sempre volta, com cara de quem não foi.',
            b.d * 0.6,
          );
        },
      });
    if (q.k == 'day' && !S.done.dayB3)
      l.push({
        t: 'Cê tá linda.',
        fala: 1,
        f: () => {
          S.done.dayB3 = 1;
          const b = balao('eu', 'Cê tá linda.');
          diz3(q, 'I know, love. Mas pode falar de novo.', b.d * 0.6);
          setTimeout(() => gasta(0, 0, 3), 1200);
        },
      });
    if (povo3.some((p) => ['kaikin', 'maryjene', 'anthrax'].includes(p.k)))
      l.push({
        t: 'Bora descer todo mundo!',
        fala: 1,
        go: 1,
        f: () => (balao('eu', 'Bora descer todo mundo!'), descem()),
      });
    return l;
  }
  function chamaGato() {
    const g = acha('gato');
    if (!g) return;
    snd(900, 0.05, 'sine', 0.05, 1500);
    setTimeout(() => snd(900, 0.05, 'sine', 0.05, 1500), 160);
    P.aceno = T + 0.9;
    const lado = Math.sign(g.x - eu.x) || 1;
    if (S.done.g3b >= 3) return toast('O Fuzz olha, pensa e decide que por hoje já foi muito carinho.', 3000);
    g.vai = [[eu.x + lado * 0.42, eu.z + 0.08]];
    g.chegou = () => {
      g.f = -lado;
      g.feliz = T + 3.4;
      P.aceno = T + 1.6;
      [0, 0.35, 0.7, 1.05].forEach((t) => setTimeout(() => snd(58, 0.3, 'triangle', 0.07, 66), t * 1000));
      S.done.g3b = (S.done.g3b || 0) + 1;
      if (S.done.g3b == 1) {
        gasta(3, 0, 5);
        toast('O Fuzz vem, se esfrega na sua perna e ronrona. Ânimo +5', 3400);
        diz3(acha('maryjene'), 'Olha! Comigo ele cobra em sachê.', 0.8);
      } else toast('O Fuzz encosta a cabeça na sua mão e fecha os olhos.', 2800);
    };
  }
  function pontos() {
    const l = [];
    for (const q of povo3) {
      if (q == eu || q.sumiu || q.roda || (q.vai && !q.passa) || q.objeto || q.k == 'gato') continue;
      const p = pt(q);
      if (p.anon) {
        // desconhecido ganha um oi; quem está passando para um instante para responder
        l.push({
          x3: q.x,
          z3: q.z,
          r: 1.05,
          q,
          x: paraS(q.x),
          l: 'Dar oi',
          solto: 1,
          f: () => {
            if (q.passa) q.espera = T + 4.6;
            eu.f = Math.sign(q.x - eu.x) || eu.f;
            q.f = -eu.f;
            oi(p);
          },
        });
        continue;
      }
      l.push({
        x3: q.x,
        z3: q.z,
        // a Day anda grudada nele: qualquer outra coisa por perto ganha a vez
        r: q.segue ? 0.86 : 1.25,
        q,
        x: paraS(q.x),
        l: 'Falar com ' + p.art,
        solto: 1,
        f: () => {
          const fala = () => {
            eu.f = Math.sign(q.x - eu.x) || eu.f;
            P.f = eu.f;
            falar({ x: paraS(q.x), p, solto: 1 }, p, [{ x: paraS(q.x), ops: () => opsTurma(q) }], 1);
          };
          // um não tapa o outro: antes de falar, ele chega para o lado
          if (Math.abs(q.x - eu.x) > 0.62 || q.segue) return fala();
          let lado = eu.x <= q.x ? -1 : 1;
          if (
            povo3.some(
              (o) =>
                o != q && o != eu && !o.passa && !o.sumiu && Math.hypot(o.x - q.x - lado * 0.8, o.z - q.z - 0.5) < 0.5,
            )
          )
            lado = -lado;
          pend = { x: q.x + lado * 0.8, z: Math.max(q.z + 0.4, 1.1), ate: T + 1.6, f: fala };
        },
      });
    }
    const g = acha('gato');
    if (g && !g.vai) l.push({ x3: g.x, z3: g.z, r: 1.05, q: g, l: 'Chamar o gato', solto: 1, f: chamaGato });
    l.push(
      { x3: PX, z3: 0.75, r: 0.95, alt: 2.5, l: 'Descer para o Queens', solto: 1, f: () => ((avisoP = 0), entrar()) },
      {
        x3: -0.75,
        z3: 0.6,
        r: 0.75,
        alt: 2.35,
        l: 'Ler o cartaz',
        solto: 1,
        f: () =>
          toast(
            showOn()
              ? `Fuzz da Serra, no porão. Agora, no palco: “${musAgora()}”.`
              : 'Fuzz da Serra: sexta, às 20h. Nas outras noites, o Trio Capivara.',
            4000,
            'nota',
          ),
      },
      {
        x3: 1.97,
        z3: 1.5,
        r: 0.85,
        alt: 1.15,
        l: 'Ler a lousa',
        solto: 1,
        f: () => toast('Hoje: caldo de feijão e chope gelado. Gato entra de graça.', 3600, 'nota'),
      },
      {
        x3: 4.4,
        z3: 0.9,
        r: 0.8,
        alt: 1.3,
        l: 'Sentar um pouco',
        solto: 1,
        f: () => {
          if (!once('bco3', 'O banco já ajudou hoje. A banda está lá embaixo.')) return;
          gasta(10, 3, 4);
          toast('Cinco minutos no banco, ouvindo o bumbo subir pela escada. Energia +3, ânimo +4', 4000);
        },
      },
      { x3: -3.2, z3: 3.6, r: 0.75, rz: 3, alt: 1.6, l: 'Voltar para a rua de casa', solto: 1, f: sair },
    );
    return l;
  }
  function perto() {
    if (trava || !eu || P.ato) return null;
    let m = null,
      bd = 1;
    for (const p of pontos()) {
      const d = Math.hypot(p.x3 - eu.x, (p.z3 - eu.z) / (p.rz || 1)) / p.r;
      if (d < bd) {
        bd = d;
        m = p;
      }
    }
    perto3 = m;
    return m;
  }
  let perto3 = null;

  /* ---------- câmera ---------- */
  let MP, MV, MR, olho, mi, mm;
  function camera(dt) {
    const deitado = W3 > H3,
      kx = cl(eu.x * 0.7 + 0.1, -1.35, 2.05),
      // chegando perto da porta, a câmera chega junto
      kz = (deitado ? 9.4 : 11.1) - cl((3.4 - eu.z) * 0.42, 0, 1.05) - (MENU ? 0.35 : 0),
      alvoC = { x: kx, z: kz, y: 1.85 };
    if (!cam3 || calm) cam3 = { ...alvoC };
    const e = Math.min(1, dt * 2.6);
    for (const k in alvoC) cam3[k] += (alvoC[k] - cam3[k]) * e;
    olho = [cam3.x, cam3.y, cam3.z];
    const v = olha(olho, [cam3.x + (deitado ? 0 : 0.34), deitado ? 1.36 : 2.3, 0]);
    MV = v;
    MP = persp(deitado ? 34 : 50, W3 / H3, 0.5, 170);
    const esp = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const vp = mul(MP, v);
    MR = mul(vp, esp);
    const cx = cl(cam3.x, VISTAS[0], VISTAS[2]);
    mi = cx < VISTAS[1] ? 0 : 1;
    const u = (cx - VISTAS[mi]) / (VISTAS[mi + 1] - VISTAS[mi]);
    mm = u * u * (3 - 2 * u);
    return vp;
  }
  // de um ponto do mundo para a tela (em pixels do jogo)
  const projeta = (M, x, y, z) => {
    const w = M[3] * x + M[7] * y + M[11] * z + M[15];
    return [
      (((M[0] * x + M[4] * y + M[8] * z + M[12]) / w) * 0.5 + 0.5) * W3,
      (0.5 - ((M[1] * x + M[5] * y + M[9] * z + M[13]) / w) * 0.5) * H3,
      w,
    ];
  };

  /* ---------- pintar ---------- */
  let espT = null;
  function mede() {
    const w = $('game').clientWidth,
      h = $('game').clientHeight,
      d = Math.min(q3, devicePixelRatio || 1),
      pw = Math.round(w * d),
      ph = Math.round(h * d);
    W3 = w;
    H3 = h;
    if (cv3.width != pw || cv3.height != ph) {
      cv3.width = pw;
      cv3.height = ph;
      solta(espT);
      espT = null;
    }
    if (espelho && !espT) espT = alvo(Math.max(8, pw >> 1), Math.max(8, ph >> 1), 1);
  }
  const usa3 = (n) => {
    const p = base.pr[n];
    gl.useProgram(p.p);
    return p.u;
  };
  const tx3 = (u, n, i, t) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(u(n), i);
  };
  function comuns(u, esp, w, h) {
    gl.uniform1f(u('dia'), var3 == 'd' ? 1 : 0);
    gl.uniform1f(u('esp'), esp);
    gl.uniform2f(u('tela'), w, h);
    // fim de tarde: o dia esquenta antes de a luz da rua acender
    const k = var3 == 'd' ? cl((S.t - 930) / 170, 0, 1) : 0;
    gl.uniform3f(u('tinta'), 1 - 0.06 * k, 1 - 0.2 * k, 1 - 0.36 * k);
  }
  function fotos(u) {
    const v = vistas[var3];
    tx3(u, 'A', 0, v[mi]);
    tx3(u, 'B', 1, v[mi + 1]);
    tx3(u, 'DA', 2, base.prof[mi]);
    tx3(u, 'DB', 3, base.prof[mi + 1]);
    tx3(u, 'SH', 4, base.sb.t);
    gl.uniform1f(u('m'), mm);
    gl.uniformMatrix4fv(u('PA'), false, VP[mi]);
    gl.uniformMatrix4fv(u('PB'), false, VP[mi + 1]);
  }
  const lugar3 = (u, q) => {
    gl.uniform4f(u('q'), q.x, q.y, q.z, q.L / UN);
    gl.uniform2f(u('pe'), q.A / UN, 5 / q.A);
    gl.uniform1f(u('giro'), q.giro);
  };
  function gente3(M, esp, w, h, ordem) {
    const u = usa3('gente');
    comuns(u, esp, w, h);
    gl.uniformMatrix4fv(u('M'), false, M);
    const L = LUZ[var3],
      p = new Float32Array(NL * 3),
      c = new Float32Array(NL * 3);
    L.forEach((l, i) => {
      p.set(l.slice(0, 3), i * 3);
      c.set(l.slice(3), i * 3);
    });
    gl.uniform3fv(u('P'), p);
    gl.uniform3fv(u('C'), c);
    gl.uniform1i(u('nl'), L.length);
    gl.uniform1f(u('vol'), 1.25);
    gl.uniform1f(u('luzp'), var3 == 'n' ? 1 + pulso * 0.5 : 1);
    if (var3 == 'd') gl.uniform3f(u('amb'), 0.62, 0.68, 0.78);
    else gl.uniform3f(u('amb'), 0.15, 0.185, 0.33);
    if (var3 == 'd') gl.uniform3f(u('nev'), 0.485, 0.65, 0.79);
    else gl.uniform3f(u('nev'), 0.008, 0.0144, 0.0423);
    gl.uniform3fv(u('olho'), olho);
    gl.bindVertexArray(base.quad);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const q of ordem) {
      if (!q.tex) continue;
      tx3(u, 'c', 5, q.tex);
      lugar3(u, q);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
  }
  function parado3(M, esp, w, h) {
    const u = usa3('parado');
    comuns(u, esp, w, h);
    fotos(u);
    gl.uniformMatrix4fv(u('M'), false, M);
    gl.bindVertexArray(base.geo);
    const grupo = (i) => gl.drawElements(gl.TRIANGLES, base.gr[i][1], gl.UNSIGNED_SHORT, base.gr[i][0] * 2);
    grupo(0);
    {
      const u = usa3('poste');
      comuns(u, esp, w, h);
      tx3(u, 'A', 0, vistas[var3][3]);
      gl.uniformMatrix4fv(u('PL'), false, VL);
      gl.uniformMatrix4fv(u('M'), false, M);
      grupo(1);
    }
    const n = usa3('liso'),
      d = var3 == 'd';
    comuns(n, esp, w, h);
    gl.uniformMatrix4fv(n('M'), false, M);
    gl.uniform3fv(n('olho'), olho);
    gl.uniform3fv(n('nv'), d ? [0.75, 0.85, 0.92] : [0.09, 0.14, 0.3]);
    gl.uniform1f(n('n'), d ? 0.00012 : 0.0011);
    gl.uniform3fv(n('k'), d ? [0.13, 0.13, 0.16] : [0.025, 0.03, 0.055]);
    grupo(2);
    gl.uniform1f(n('n'), 0);
    gl.uniform3fv(n('k'), d ? [0.86, 0.83, 0.74] : [1, 0.9, 0.68]);
    grupo(3);
  }
  let pulso = 0,
    qdr = 0;
  function pinta(dt) {
    mede();
    // o bumbo lá embaixo faz a luz da escada pulsar
    pulso = calm || !abertoPub() ? 0 : Math.exp(-Som.faz('k') * 7) * (Som.banda(noPalco()).fase == 'toca' ? 1 : 0.2);
    const vp = camera(dt),
      ordem = povo3.filter((q) => !q.sumiu).sort((a, b) => a.z - b.z);
    // folhas: quem se mexe é redesenhado mais vezes por segundo
    let n = 0;
    qdr++;
    for (const q of ordem) {
      const cad = q == eu ? (q.mv ? 0 : 0.05) : q.fixo ? 1e9 : q.mv || falando3(q) ? 0.04 : 0.09;
      if (q.tex && T < q.prox) continue;
      if (q.tex && q != eu && n >= 2) continue; // no máximo duas pessoas além dele por quadro
      if (q != eu) n++;
      q.prox = T + cad;
      folha(q);
    }
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    // 1. sombras no chão, vistas de cima
    {
      const u = usa3('sombra');
      gl.bindFramebuffer(gl.FRAMEBUFFER, base.sb.f);
      gl.viewport(0, 0, 512, 512);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(base.quad);
      for (const q of ordem) {
        tx3(u, 'c', 5, q.tex);
        lugar3(u, q);
        gl.uniform1f(u('forca'), 1);
        if (var3 == 'n')
          for (const [i, l] of [
            [0, [PX, 2.0, -1.2]],
            [1, [-1.66, 3.95, 2.15]],
          ]) {
            // colado na lâmpada a sombra explode: some aos poucos
            const d = Math.hypot(q.x - l[0], q.z - l[2]);
            if (d < 0.5) continue;
            gl.uniform1f(u('tipo'), i);
            gl.uniform3fv(u('L'), l);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
        gl.uniform1f(u('tipo'), 2);
        gl.uniform1f(u('forca'), q.bicho ? 0.7 : 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    // 2. a rua de cabeça para baixo, para o reflexo
    if (espelho) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, espT.f);
      gl.viewport(0, 0, espT.w, espT.h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      parado3(MR, 1, espT.w, espT.h);
      gente3(MR, 1, espT.w, espT.h, ordem);
    }
    // 3. a cena
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const w = cv3.width,
      h = cv3.height;
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    parado3(vp, 0, w, h);
    {
      const u = usa3('chao');
      comuns(u, 0, w, h);
      fotos(u);
      gl.uniformMatrix4fv(u('M'), false, vp);
      gl.uniform1f(u('temE'), espelho);
      if (espelho) tx3(u, 'E', 5, espT.t);
      tx3(u, 'H', 6, base.ped);
      tx3(u, 'PO', 7, base.poc);
      gl.uniform3fv(u('olho'), olho);
      gl.uniform1f(u('t'), T % 600);
      gl.uniform1f(u('chv'), chuva() ? 1 : 0);
      gl.bindVertexArray(base.chao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // o halo de cada lâmpada só à noite; o da escada respira com a banda e o do néon treme de leve
    gente3(vp, 0, w, h, ordem);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    if (var3 == 'n') {
      const u = usa3('halo');
      gl.uniformMatrix4fv(u('M'), false, vp);
      gl.uniform3f(u('dir'), MV[0], MV[4], MV[8]);
      gl.uniform3f(u('cima'), MV[1], MV[5], MV[9]);
      gl.bindVertexArray(base.quad);
      const treme = calm ? 1 : 0.9 + 0.1 * Math.sin(T * 47) * Math.sin(T * 13.7);
      for (const [x, y, z, s, k, i, tp] of HALOS) {
        const c = cor3(k),
          v = i * (tp == 2 ? 0.62 * (1 + pulso * 1.5) : tp == 3 ? 0.8 * treme : 0.62);
        gl.uniform4f(u('q'), x, y, z, s);
        gl.uniform3f(u('k'), c[0] * v, c[1] * v, c[2] * v);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    if (chuva()) {
      const u = usa3('chuva');
      gl.uniformMatrix4fv(u('M'), false, vp);
      gl.uniform1f(u('t'), T % 600);
      gl.uniform1f(u('dia'), var3 == 'd' ? 1 : 0);
      gl.bindVertexArray(base.chv);
      gl.drawArrays(gl.TRIANGLES, 0, base.nchv);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    return vp;
  }

  /* ---------- interface por cima ---------- */
  const UI = {};
  const poeUI = (k, v, f) => {
    if (UI[k] !== v) {
      UI[k] = v;
      f(v);
    }
  };
  // hora, lugar, dinheiro e os dois anéis do retrato: verde é energia, âmbar é ânimo
  function topo(m) {
    const p = poeUI;
    p('t', `${DAYS[wd()]}, ${hm(S.t)}`, (v) => ($('h3t').textContent = v));
    p(
      'm',
      (S.en < 25 ? 'Energia baixa' : S.an < 20 ? 'Ânimo baixo' : m) + ' · R$ ' + Math.round(S.m),
      (v) => ($('h3m').textContent = v),
    );
    p('b', S.en < 25 || S.an < 20, (v) => $('h3m').classList.toggle('baixo', v));
    p('e', Math.round(S.en), (v) => ($('h3e').style.strokeDasharray = `${v * 0.72} 200`));
    p('a', Math.round(S.an), (v) => ($('h3a').style.strokeDasharray = `${v * 0.72} 200`));
    p('n', recados() > (S.done.rc || 0), (v) => $('c3cel').classList.toggle('novo', v));
  }
  function painel(vp) {
    const p = poeUI;
    topo(abertoPub() ? `${showOn() ? 'Fuzz da Serra' : 'Trio Capivara'} no palco` : 'O Queens abre às 18h');
    p('s', mode == 'walk' && !trava && !MENU, (v) => ($('c3sai').hidden = !v));
    // balões: grudados na cabeça de quem fala, sem sair da tela
    const cx = $('c3bal'),
      vis3 = [];
    for (let i = BAL.length - 1; i >= 0; i--) {
      const b = BAL[i],
        a = T - b.t0;
      if (a > b.d || b.sc != S.sc) {
        if (b.el) b.el.remove();
        BAL.splice(i, 1);
        continue;
      }
      if (a < 0) continue;
      const q = b.eu ? eu : acha(b.k);
      if (!q) {
        b.d = 0;
        continue;
      }
      if (!b.el) {
        b.el = document.createElement('div');
        b.el.className = 'b3' + (b.eu ? ' eu' : '');
        const n = b.eu ? S.nm : (VOC[b.k] && VOC[b.k][0]) || '';
        b.el.innerHTML = (n && n != 'amor' ? `<em>${esc(n)}</em>` : b.k == 'day' ? '<em>Day</em>' : '') + esc(b.s);
        cx.append(b.el);
        b.lw = b.el.offsetWidth;
        b.lh = b.el.offsetHeight;
        vozBalao(b);
      }
      vis3.push([b, q]);
    }
    const postos = [];
    for (const [b, q] of vis3) {
      const [px, py] = projeta(vp, q.x, q.y + (q.bicho ? 0.6 : 1.78), q.z),
        x = cl(px, b.lw / 2 + 8, W3 - b.lw / 2 - 8);
      let y = Math.max(84, py - 12);
      for (const r of postos)
        if (Math.abs(r.x - x) < (r.w + b.lw) / 2 + 4 && y > r.y - r.h - 6 && y - b.lh < r.y + 2) y = r.y - r.h - 8;
      postos.push({ x, y, w: b.lw, h: b.lh });
      b.el.style.transform = `translate(${Math.round(x - b.lw / 2)}px,${Math.round(y - b.lh)}px)`;
      b.el.style.setProperty('--r', cl(px - x + b.lw / 2, 16, b.lw - 16) + 'px');
      b.el.style.opacity = cl((b.d - (T - b.t0)) * 5, 0, 1);
    }
    // seta sobre quem (ou o que) o botão vai usar
    const al = $('c3al'),
      n = mode == 'walk' && !MENU && !falando() ? perto3 : null;
    al.hidden = !n;
    if (n) {
      const q = n.q,
        [px, py] = projeta(vp, q ? q.x : n.x3, q ? q.y + (q.bicho ? 0.62 : 1.86) : n.alt || 1.8, q ? q.z : n.z3 - 0.3);
      al.style.transform = `translate(${Math.round(px)}px,${Math.round(py + (calm ? 0 : Math.sin(T * 4.4) * 3))}px)`;
    }
    // quem mede posição pela câmera de sempre (números que sobem, brilhos) acerta a cabeça dele
    const [ex, ey] = projeta(vp, eu.x, eu.y + 1.7, eu.z);
    KZ = 1.6;
    cam = S.x - ex / KZ;
    KY = ey - (FL - 118) * KZ;
  }
  function retrato() {
    const r = $('c3ret'),
      d = 3;
    r.width = r.height = 46 * d;
    const g = r.getContext('2d');
    g.setTransform(d * 1.06, 0, 0, d * 1.06, 23 * d, 0);
    person(g, 'teo', 0, 118, 1.06, { f: 1, mood: 1, ns: 1, fala: -1 });
  }

  /* ---------- ligar, desligar, ritmo ---------- */
  function vale() {
    return (
      querer &&
      !falhou &&
      !!base &&
      !TV &&
      !TX &&
      S.sc == 'avenida' &&
      mode != 'title' &&
      !V &&
      !D &&
      !E &&
      !!vistas[on ? var3 : variante()]
    );
  }
  function liga() {
    on = true;
    var3 = variante();
    monta();
    $('game').classList.add('c3');
    cv3.hidden = false;
    $('c3ui').hidden = false;
    UI.t = null;
    retrato();
    med = 16;
    cont = -40;
  }
  function desliga() {
    on = false;
    largaGente();
    for (const b of BAL) if (b.el) b.el.remove();
    $('c3bal').innerHTML = '';
    $('game').classList.remove('c3');
    if (cv3) cv3.hidden = true;
    $('c3ui').hidden = true;
    dir = { x: 0, y: 0 };
    $('c3jo').style.transform = '';
    trava = 0;
    cam = -1e4;
    size();
  }
  function quadro(dt, bruto) {
    try {
      painel(pinta(dt));
    } catch (e) {
      console.warn('Visual novo parou:', e.message);
      falhou = true;
      return desliga();
    }
    // celular que não acompanha: menos pontos, depois sem reflexo e, por fim, volta a avenida de sempre
    if (!auto || !(bruto > 0 && bruto < 250)) return;
    med = med * 0.95 + bruto * 0.05;
    if (++cont < 80) return;
    cont = 0;
    // a última redução não ajudou: o limite é da tela (modo de economia, 30 quadros), não do desenho
    if (antes && med > antes.med * 0.9 && med < 40) {
      q3 = antes.q3;
      espelho = antes.espelho;
      auto = false;
      return;
    }
    if (med <= 25) return (antes = null);
    antes = { med, q3, espelho };
    if (q3 > 1.1) q3 = Math.max(1, Math.min(q3, devicePixelRatio || 1) - 0.5);
    else if (espelho) espelho = 0;
    else if (med > 45) {
      falhou = true;
      desliga();
    } else antes = null;
  }
  const troca = (v) => {
    querer = v;
    if (v) falhou = false;
    try {
      localStorage.setItem(CH, v ? '1' : '0');
    } catch {}
    if (v) prepara();
  };

  /* ---------- toque ---------- */
  function toques() {
    $('c3sai').onclick = () => {
      click();
      vaiEmbora();
    };
    const j = $('c3jy'),
      m = $('c3jo'),
      R3 = 40;
    let id = null,
      ox = 0,
      oy2 = 0;
    const poe = (x, y) => {
      let dx = x - ox,
        dy = y - oy2;
      const d = Math.hypot(dx, dy);
      if (d > R3) {
        dx *= R3 / d;
        dy *= R3 / d;
      }
      m.style.transform = `translate(${dx}px,${dy}px)`;
      const f = d < 7 ? 0 : 1;
      dir.x = (dx / R3) * f;
      dir.y = (dy / R3) * f;
    };
    const larga = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      dir.x = dir.y = 0;
      m.style.transform = '';
      j.style.translate = '';
      j.classList.remove('on');
    };
    const comeca3 = (e, solto) => {
      if (id != null || mode != 'walk') return;
      e.preventDefault();
      id = e.pointerId;
      const r = j.getBoundingClientRect(),
        cx = r.left + r.width / 2,
        cy = r.top + r.height / 2;
      // o direcional nasce debaixo do dedo
      if (solto) j.style.translate = `${e.clientX - cx}px ${e.clientY - cy}px`;
      ox = solto ? e.clientX : cx;
      oy2 = solto ? e.clientY : cy;
      j.classList.add('on');
      poe(e.clientX, e.clientY);
    };
    j.addEventListener('pointerdown', (e) => comeca3(e, 0));
    addEventListener('pointermove', (e) => e.pointerId === id && poe(e.clientX, e.clientY));
    addEventListener('pointerup', larga);
    addEventListener('pointercancel', larga);
    addEventListener('blur', () => id != null && larga({ pointerId: id }));
    $('cv3').addEventListener('pointerdown', (e) => {
      if (mode != 'walk' || !eu) return;
      if (MENU) return fechaMenu();
      const r = cv3.getBoundingClientRect(),
        px = e.clientX - r.left,
        py = e.clientY - r.top;
      if (px < W3 * 0.42 && py > H3 * 0.66 && e.pointerType != 'mouse') return comeca3(e, 1);
      if (trava) return;
      tocou(px, py);
    });
    addEventListener(
      'keydown',
      (e) => {
        if (!(on || M3.on) || mode != 'walk' || MENU || e.target.tagName == 'INPUT') return;
        const k = e.key.toLowerCase();
        if (k == 'arrowup' || k == 'w') tec.u = 1;
        else if (k == 'arrowdown' || k == 's') tec.d = 1;
        else return;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true,
    );
    addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k == 'arrowup' || k == 'w') tec.u = 0;
      if (k == 'arrowdown' || k == 's') tec.d = 0;
    });
  }
  // tocar numa pessoa ou coisa: vai até lá e usa; tocar no chão: anda até o ponto
  function tocou(px, py) {
    const vp = mul(MP, MV);
    let m = null,
      bd = 1e9;
    for (const p of pontos()) {
      const q = p.q,
        x = q ? q.x : p.x3,
        z = q ? q.z : p.z3 - 0.3,
        h = q ? (q.bicho ? 0.6 : 1.8) : p.alt || 1.8,
        a = projeta(vp, x, q ? q.y : 0.1, z),
        b = projeta(vp, x, h, z),
        l = Math.max(26, (a[1] - b[1]) * (q ? 0.24 : 0.3));
      if (px > a[0] - l && px < a[0] + l && py > b[1] - 14 && py < a[1] + 12) {
        const d = Math.abs(px - a[0]) - z * 4;
        if (d < bd) {
          bd = d;
          m = p;
        }
      }
    }
    if (m) {
      const q = m.q,
        lado = Math.sign(eu.x - m.x3) || -1;
      if (Math.hypot(m.x3 - eu.x, m.z3 - eu.z) < m.r * 0.92) return (click(), m.f());
      pend = {
        x: cl(q ? m.x3 + lado * (q.bicho ? 0.9 : 0.84) : m.x3, -3.2, 4.6),
        z: q ? m.z3 + 0.28 : m.z3 + 0.15,
        ate: T + 5,
        f: () => {
          const n = pontos().find((p) => p.l == m.l && (!q || p.q == q));
          if (n && Math.hypot(n.x3 - eu.x, (n.z3 - eu.z) / (n.rz || 1)) < n.r * 1.25) (click(), n.f());
        },
      };
      return;
    }
    // raio do dedo até o chão
    const deit = MP[0],
      dx = (px / W3) * 2 - 1,
      dy = 1 - (py / H3) * 2,
      cx = dx / deit,
      cy = dy / MP[5],
      r = [0, 1, 2].map((i) => MV[i * 4] * cx + MV[i * 4 + 1] * cy - MV[i * 4 + 2]);
    if (r[1] > -0.03) return;
    const k = -olho[1] / r[1];
    pend = { x: cl(olho[0] + r[0] * k, -3.45, 4.7), z: cl(olho[2] + r[2] * k, 0.62, 5.1), ate: T + 5 };
  }
  addEventListener('DOMContentLoaded', toques);
  if (document.readyState != 'loading') toques();

  return {
    foto: 0,
    get on() {
      return on;
    },
    get quer() {
      return querer && !falhou;
    },
    get eu() {
      return eu;
    },
    get gente() {
      return povo3;
    },
    // acerta o estado antes de cada quadro: liga ao chegar na avenida, desliga ao sair dela
    tick() {
      const v = vale();
      if (v && !on) liga();
      else if (!v && on) desliga();
      // jogo salvo na avenida, ou anoiteceu com ele na porta: busca a versão que falta e troca quando chegar
      if (S.sc == 'avenida' && mode != 'title' && variante() != (on ? var3 : '') && T > proxT) {
        const k = variante();
        proxT = T + 8;
        prepara(k).then((ok) => {
          if (!ok || !on || k != variante() || k == var3) return;
          if (!calm) cv3.animate([{ opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }], { duration: 900 });
          setTimeout(() => on && vistas[k] && (var3 = k), calm ? 0 : 440);
        });
      }
      return on;
    },
    get dir() {
      return dir;
    },
    get tec() {
      return tec;
    },
    topo,
    retrato,
    prepara,
    passo,
    perto,
    quadro,
    troca,
    variante,
    firme(q, e = 1) {
      auto = false;
      q3 = q;
      espelho = e;
    },
    estado: () => ({ on, falhou, var3, q3, espelho, med: Math.round(med), trava, pronto: !!base }),
    leva(x, z) {
      eu.x = x;
      eu.z = z;
      cam3 = null;
    },
  };
})();
