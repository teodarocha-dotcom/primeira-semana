// Nitidez: a cena em 3D é pintada num quadro à parte e entregue no tamanho exato da tela, com as bordas realçadas.
// Quando o celular aperta, o que cede primeiro é o que menos aparece; e, passado o aperto, a imagem volta a subir.
'use strict';
const NITIDO = (() => {
  // amplia sem borrar: curva que respeita as bordas, realce preso às cores vizinhas (sem auréola)
  const FRAG = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D c;uniform vec2 px;uniform float k;
float lu(vec3 v){return dot(v,vec3(.3,.59,.11));}
void main(){vec2 s=u/px-.5,f=fract(s),b=(floor(s)+.5)*px;
vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),wm=w1+w2,p0=b-px,p3=b+2.*px,pm=b+px*w2/wm;
vec3 n=texture(c,vec2(pm.x,p0.y)).rgb,l=texture(c,vec2(p0.x,pm.y)).rgb,m=texture(c,pm).rgb,r=texture(c,vec2(p3.x,pm.y)).rgb,t=texture(c,vec2(pm.x,p3.y)).rgb;
vec4 q=vec4(wm.x*w0.y,w0.x*wm.y,w3.x*wm.y,wm.x*w3.y);float qm=wm.x*wm.y;
vec3 v=(n*q.x+l*q.y+r*q.z+t*q.w+m*qm)/(q.x+q.y+q.z+q.w+qm);
vec3 x=texture(c,u+vec2(px.x,0.)).rgb,y=texture(c,u-vec2(px.x,0.)).rgb,z=texture(c,u+vec2(0.,px.y)).rgb,w=texture(c,u-vec2(0.,px.y)).rgb;
vec3 mn=min(min(x,y),min(z,min(w,m))),mx=max(max(x,y),max(z,max(w,m)));
// realça menos onde já há muito contraste, e quase nada no liso, para não acender o grão
vec3 g=mx-mn;float d=max(g.r,max(g.g,g.b)),a=k*smoothstep(.02,.1,d)*(1.-.55*smoothstep(.35,.9,d));
v=clamp(v+(v-(x+y+z+w)*.25)*a,mn,mx);
// escadinha no contorno: onde a claridade dá um salto, mistura ao longo da borda, e não através dela
if(d>.16){vec2 h=px*.5;float A=lu(texture(c,u+vec2(-h.x,h.y)).rgb),B=lu(texture(c,u+h).rgb),C=lu(texture(c,u-h).rgb),D=lu(texture(c,u+vec2(h.x,-h.y)).rgb),M=lu(m);
vec2 g2=vec2(-(A+B-C-D),A+C-B-D);float rd=max((A+B+C+D)*.03,.008),q2=1./(min(abs(g2.x),abs(g2.y))+rd);vec2 j=clamp(g2*q2,-6.,6.)*px;
vec3 p1=.5*(texture(c,u-j*.1667).rgb+texture(c,u+j*.1667).rgb),p2=p1*.5+.25*(texture(c,u-j*.5).rgb+texture(c,u+j*.5).rgb);float lp=lu(p2),l0=min(M,min(min(A,B),min(C,D))),l1=max(M,max(max(A,B),max(C,D)));
vec3 s2=lp<l0||lp>l1?p1:p2;v=mix(v,s2,smoothstep(.16,.36,d)*.85);}
o=vec4(v,1.);}`;
  const VERT = `#version 300 es
layout(location=0) in vec2 p;out vec2 u;void main(){u=vec2(p.x+.5,p.y);gl_Position=vec4(p.x*2.,p.y*2.-1.,0.,1.);}`;
  // o passo final de um motor: (textura da cena, tamanho dela) → tela
  function passe(gl) {
    const p = gl.createProgram();
    [VERT, FRAG].forEach((s, i) => {
      const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error('nitido: ' + gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('nitido: ' + gl.getProgramInfoLog(p));
    const u = ['c', 'px', 'k'].map((n) => gl.getUniformLocation(p, n));
    return (t, w, h, k) => {
      gl.useProgram(p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u[0], 0);
      gl.uniform2f(u[1], 1 / w, 1 / h);
      gl.uniform1f(u[2], k);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  }

  // escolha de quem joga, na aba Música do celular: 'auto', 'max' (sempre nítida) ou 'leve'
  const CHN = 'rockpsi-imagem',
    MODOS = ['auto', 'max', 'leve'];
  let modo = 'auto';
  try {
    modo = MODOS.find((m) => m == localStorage.getItem(CHN)) || 'auto';
  } catch {}
  function troca() {
    modo = MODOS[(MODOS.indexOf(modo) + 1) % 3];
    try {
      localStorage.setItem(CHN, modo);
    } catch {}
  }

  /* quem decide a qualidade. níveis: do melhor para o mais simples, cada um { q: pontos por pixel, ... }.
     muda(n) aplica o nível; desiste() é o último recurso */
  function regulador({ niveis, comeco = 0, muda, desiste }) {
    let n = comeco,
      lugar = null,
      folga = 1.5, // segundos sem medir: ao entrar num lugar, tudo é desenhado pela primeira vez
      am = [],
      med = 16,
      bons = 0,
      ref = null, // como estava antes de começar a descer
      prova = 0, // acabou de tentar subir
      espera = 20,
      sobeEm = 0,
      trava = 0,
      castigo = 90,
      aposta = false,
      calmo = 0; // até quando o degrau do meio aceita trinta quadros por segundo
    const vai = (k) => {
      n = Math.max(0, Math.min(niveis.length - 1, k));
      am = [];
      folga = 0.4;
      bons = 0;
      muda(n);
    };
    // com a imagem ainda bem nítida, vale trocar um pouco dela por movimento liso; dali para baixo, só se engasgar.
    // no degrau do meio, uma aposta: se o próximo devolver o movimento liso, fica nele; se não, volta
    const parte = (k) => niveis[k].q / niveis[0].q,
      meio = () => parte(n) <= 0.79 && parte(n) > 0.7,
      limite = (t) => (parte(n) > 0.79 || (meio() && t > calmo) ? 24 : 36);
    return {
      get nivel() {
        return n;
      },
      get med() {
        return med;
      },
      volta: () => vai(comeco),
      quadro(ms, onde) {
        if (modo != 'auto') {
          const k = modo == 'max' ? 0 : niveis.length - 2;
          if (n != k) vai(k);
          return;
        }
        if (onde !== lugar) {
          lugar = onde;
          folga = 1.5;
          am = [];
        }
        if (!(ms > 0 && ms < 250)) return void (am = []);
        if (folga > 0) return void (folga -= ms / 1e3);
        am.push(ms);
        if (am.length < 70) return;
        // os tropeços soltos (uma folha nova, o aparelho ocupado) não contam: vale o ritmo do resto
        am.sort((a, b) => a - b);
        const m = Math.floor(am.length * 0.88);
        med = am.slice(0, m).reduce((a, b) => a + b, 0) / m;
        am = [];
        const t = performance.now() / 1e3;
        if (prova) {
          prova = 0;
          if (med > limite(t)) {
            sobeEm = t + espera;
            espera = Math.min(900, espera * 3);
            return vai(n + 1);
          }
        }
        // desceu bastante e nada mudou: o limite é da tela ou do aparelho (economia de bateria), não do desenho
        if (ref && med > ref.med * 0.92 && (n - ref.n > 3 || n == niveis.length - 1)) {
          if (ref.med > 62) return desiste();
          const k = ref.n;
          ref = null;
          aposta = false;
          trava = sobeEm = t + castigo;
          castigo = Math.min(1800, castigo * 4);
          return vai(k);
        }
        if (aposta) {
          aposta = false;
          if (med > 24) {
            calmo = t + 600;
            return vai(n - 1);
          }
        }
        if (med > limite(t)) {
          bons = 0;
          if (t < trava) return;
          if (n < niveis.length - 1) {
            ref = ref || { n, med };
            aposta = meio() && med <= 36;
            return vai(n + 1);
          }
          if (med > 62) desiste();
          return;
        }
        ref = null;
        if (med > 19) bons = 0;
        else if (n > 0 && t > sobeEm && ++bons > 2) {
          prova = 1;
          vai(n - 1);
        }
      },
    };
  }
  // os níveis para esta tela: primeiro saem luzes pequenas, depois um pouco dos pontos e, só então, o reflexo
  function niveis() {
    const d = Math.min(2.5, Math.max(1, (window.devicePixelRatio || 1) * (typeof ESC == 'number' ? ESC : 1))),
      f = (q, leve, espelho) => ({ q: Math.max(0.72, +(d * q).toFixed(3)), leve, espelho }),
      l = [f(1, 0, 1), f(1, 1, 1), f(0.88, 1, 1), f(0.78, 1, 1), f(0.68, 1, 0), f(0.58, 1, 0)];
    return d > 2.2
      ? { niveis: [l[0], f(0.84, 0, 1), f(0.84, 1, 1), ...l.slice(3)], comeco: 1 }
      : { niveis: l, comeco: 0 };
  }
  return {
    passe,
    regulador,
    niveis,
    troca,
    get modo() {
      return modo;
    },
  };
})();
