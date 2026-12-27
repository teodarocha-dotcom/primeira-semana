// Motor do visual novo: pega o que cada cena do jogo desenha e monta em três dimensões.
// A cena continua a mesma por baixo (toques, balões e missões não mudam). O que ela risca é gravado, separado em parede,
// móvel, chão, luz e gente, e cada peça ganha espessura, sombra e a luz das lâmpadas da própria cena.
'use strict';
const M3 = (() => {
  const UN = 71.4, // unidades do desenho por metro
    NL = 12, // luzes que contam ao mesmo tempo
    OLHO = 1.72, // altura da câmera, em metros
    real = c, // o papel de verdade: balões, marcas e números que sobem continuam nele
    lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
    hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255),
    hexL = (h) => hex(h).map(lin),
    // aceita cor longa (#rrggbbaa) e curta (#rgba)
    alfa = (h) => (h.length > 7 ? parseInt(h.slice(7, 9), 16) / 255 : h.length == 5 ? parseInt(h[4], 16) / 15 : 1);

  /* ---------- gravador: finge ser o papel e anota tudo ---------- */
  const NADA = {
    fs: '#000000',
    ss: '#000000',
    lw: 1,
    lc: 'butt',
    lj: 'miter',
    ga: 1,
    go: 'source-over',
    fo: '10px sans-serif',
    ta: 'start',
    tb: 'alphabetic',
    ld: null,
    cl: null,
  };
  // degradê que sabe se comparar com outro igual
  const GRADS = new Map();
  class Degrade {
    constructor(k, a) {
      this.k = k + a.map((v) => Math.round(v * 4)).join();
      this.t = k;
      this.a = a;
      this.p = [];
    }
    addColorStop(o, cor) {
      this.p.push([o, cor]);
      this.k += '|' + o + cor;
    }
    get vero() {
      let g = GRADS.get(this.k);
      if (!g) {
        if (GRADS.size > 900) GRADS.clear();
        g = this.t == 'l' ? real.createLinearGradient(...this.a) : real.createRadialGradient(...this.a);
        for (const [o, k] of this.p) g.addColorStop(o, k);
        GRADS.set(this.k, g);
      }
      return g;
    }
  }
  const PONTOS = new Map(); // caixa de cada traçado em texto
  const caixaTr = (p) => {
    let b = PONTOS.get(p);
    if (b) return b;
    b = [1e9, 1e9, -1e9, -1e9];
    const n = (p.s || '').match(/-?\d*\.?\d+/g) || [];
    for (let i = 0; i + 1 < n.length; i += 2) {
      const x = +n[i],
        y = +n[i + 1];
      if (x < b[0]) b[0] = x;
      if (x > b[2]) b[2] = x;
      if (y < b[1]) b[1] = y;
      if (y > b[3]) b[3] = y;
    }
    PONTOS.set(p, b);
    return b;
  };
  class Gravador {
    constructor() {
      this.eh3 = 1;
      this.zera();
    }
    zera() {
      this.st = NADA;
      this.m = [1, 0, 0, 1, 0, 0];
      this.pilha = [];
      this.p = [];
      this.b = [1e9, 1e9, -1e9, -1e9];
      this.lista = [];
      this.grupo = null;
      this.luzes = [];
      this.fachos = [];
      this.pisos = [];
      this.cartas = [];
      this.pista = null;
      this.cru = 0;
      this.astro = null;
      this.mudo = 0;
      this.salta = 0;
      this.sala = null;
      this.ceu = null;
    }
    poe(k, v) {
      if (this.st[k] !== v) this.st = { ...this.st, [k]: v };
    }
    save() {
      this.pilha.push([this.st, this.m]);
    }
    restore() {
      const q = this.pilha.pop();
      if (q) [this.st, this.m] = q;
    }
    transform(a, b, d, e, x, y) {
      const m = this.m;
      this.m = [
        m[0] * a + m[2] * b,
        m[1] * a + m[3] * b,
        m[0] * d + m[2] * e,
        m[1] * d + m[3] * e,
        m[0] * x + m[2] * y + m[4],
        m[1] * x + m[3] * y + m[5],
      ];
    }
    translate(x, y) {
      this.transform(1, 0, 0, 1, x, y);
    }
    scale(x, y) {
      this.transform(x, 0, 0, y, 0, 0);
    }
    rotate(a) {
      const s = Math.sin(a),
        k = Math.cos(a);
      this.transform(k, s, -s, k, 0, 0);
    }
    setTransform() {}
    getTransform() {
      const [a, b, d, e, x, y] = this.m,
        k = this.dens || 1; // quem guarda imagem pronta usa isto para saber a nitidez
      return { a: a * k, b: b * k, c: d * k, d: e * k, e: x, f: y };
    }
    v(x, y) {
      const b = this.b;
      if (x < b[0]) b[0] = x;
      if (x > b[2]) b[2] = x;
      if (y < b[1]) b[1] = y;
      if (y > b[3]) b[3] = y;
    }
    beginPath() {
      this.p = [];
      this.b = [1e9, 1e9, -1e9, -1e9];
    }
    closePath() {
      this.p.push('z');
    }
    moveTo(x, y) {
      this.p.push('m', x, y);
      this.v(x, y);
    }
    lineTo(x, y) {
      this.p.push('l', x, y);
      this.v(x, y);
    }
    quadraticCurveTo(a, b, x, y) {
      this.p.push('q', a, b, x, y);
      this.v(a, b);
      this.v(x, y);
    }
    bezierCurveTo(a, b, d, e, x, y) {
      this.p.push('b', a, b, d, e, x, y);
      this.v(a, b);
      this.v(d, e);
      this.v(x, y);
    }
    rect(x, y, w, h) {
      this.p.push('r', x, y, w, h);
      this.v(x, y);
      this.v(x + w, y + h);
    }
    roundRect(x, y, w, h, r) {
      this.p.push('u', x, y, w, h, Array.isArray(r) ? r : +r || 0);
      this.v(x, y);
      this.v(x + w, y + h);
    }
    arc(x, y, r, a, b, s) {
      this.p.push('a', x, y, r, a, b, !!s);
      this.v(x - r, y - r);
      this.v(x + r, y + r);
    }
    arcTo(a, b, x, y, r) {
      this.p.push('t', a, b, x, y, r);
      this.v(a, b);
      this.v(x, y);
    }
    ellipse(x, y, r, q, g, a, b, s) {
      this.p.push('e', x, y, r, q, g, a, b, !!s);
      const k = g ? Math.max(r, q) : 0;
      this.v(x - (k || r), y - (k || q));
      this.v(x + (k || r), y + (k || q));
    }
    caixa(b, f = 0) {
      if (b[0] > b[2] || b[1] > b[3]) return [0, 0, 0, 0]; // traçado vazio não ocupa lugar nenhum
      const m = this.m,
        o = [1e9, 1e9, -1e9, -1e9];
      for (let i = 0; i < 4; i++) {
        const x = b[i & 1 ? 2 : 0],
          y = b[i & 2 ? 3 : 1],
          X = m[0] * x + m[2] * y + m[4],
          Y = m[1] * x + m[3] * y + m[5];
        if (X < o[0]) o[0] = X;
        if (X > o[2]) o[2] = X;
        if (Y < o[1]) o[1] = Y;
        if (Y > o[3]) o[3] = Y;
      }
      if (f) {
        const q = f * Math.hypot(m[0], m[1]);
        o[0] -= q;
        o[1] -= q;
        o[2] += q;
        o[3] += q;
      }
      const k = this.st.cl;
      if (k) {
        o[0] = Math.max(o[0], k.bb[0]);
        o[1] = Math.max(o[1], k.bb[1]);
        o[2] = Math.min(o[2], k.bb[2]);
        o[3] = Math.min(o[3], k.bb[3]);
      }
      return o;
    }
    anota(t, p, bb) {
      if (!(bb[2] > bb[0] && bb[3] > bb[1]) || this.st.ga < 0.02) return;
      if (this.mudo && !this.grupo) return;
      const o = { t, p, m: this.m, st: this.st, bb };
      if (this.salta) o.pr = this.salta;
      this.grupo ? this.grupo.ops.push(o) : this.lista.push(o);
    }
    fill(p) {
      p && p.s ? this.anota('F', p, this.caixa(caixaTr(p))) : this.anota('f', this.p, this.caixa(this.b));
    }
    stroke(p) {
      const l = this.st.lw / 2;
      p && p.s ? this.anota('S', p, this.caixa(caixaTr(p), l)) : this.anota('s', this.p, this.caixa(this.b, l));
    }
    clip(p) {
      const ps = p && p.s ? p : this.p,
        bb = this.caixa(p && p.s ? caixaTr(p) : this.b);
      this.poe('cl', { p: ps, m: this.m, bb, ant: this.st.cl });
    }
    fillRect(x, y, w, h) {
      this.anota(
        'f',
        ['r', x, y, w, h],
        this.caixa([Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)]),
      );
    }
    strokeRect(x, y, w, h) {
      this.anota('s', ['r', x, y, w, h], this.caixa([x, y, x + w, y + h], this.st.lw / 2));
    }
    clearRect() {}
    fillText(s, x, y, mx) {
      const z = parseFloat(this.st.fo.match(/([\d.]+)px/)[1]),
        w = this.measureText(s).width,
        l = this.st.ta == 'center' ? x - w / 2 : this.st.ta == 'right' || this.st.ta == 'end' ? x - w : x;
      this.anota('x', [s, x, y, mx], this.caixa([l, y - z, l + w, y + z * 0.35]));
    }
    strokeText() {}
    measureText(s) {
      if (real.font != this.st.fo) real.font = this.st.fo;
      return real.measureText(s);
    }
    drawImage(i, ...a) {
      const [x, y, w, h] = a.length > 4 ? a.slice(4) : a;
      this.anota('i', [i, ...a], this.caixa([x, y, x + (w ?? i.width), y + (h ?? i.height)]));
    }
    createLinearGradient(...a) {
      return new Degrade('l', a);
    }
    createRadialGradient(...a) {
      return new Degrade('r', a);
    }
    createPattern(...a) {
      return real.createPattern(...a);
    }
    setLineDash(a) {
      this.poe('ld', a.length ? a : null);
    }
    getLineDash() {
      return this.st.ld || [];
    }
  }
  for (const [n, k] of Object.entries({
    fillStyle: 'fs',
    strokeStyle: 'ss',
    lineWidth: 'lw',
    lineCap: 'lc',
    lineJoin: 'lj',
    globalAlpha: 'ga',
    globalCompositeOperation: 'go',
    font: 'fo',
    textAlign: 'ta',
    textBaseline: 'tb',
  }))
    Object.defineProperty(Gravador.prototype, n, {
      get() {
        return this.st[k];
      },
      set(v) {
        this.poe(k, v);
      },
    });
  const G = new Gravador();

  // risca num papel de verdade o que foi anotado
  function traco(g, p) {
    g.beginPath();
    for (let i = 0; i < p.length;) {
      const k = p[i++];
      if (k == 'm') g.moveTo(p[i++], p[i++]);
      else if (k == 'l') g.lineTo(p[i++], p[i++]);
      else if (k == 'q') g.quadraticCurveTo(p[i++], p[i++], p[i++], p[i++]);
      else if (k == 'b') g.bezierCurveTo(p[i++], p[i++], p[i++], p[i++], p[i++], p[i++]);
      else if (k == 'r') g.rect(p[i++], p[i++], p[i++], p[i++]);
      else if (k == 'u') g.roundRect(p[i++], p[i++], p[i++], p[i++], p[i++]);
      else if (k == 'a') g.arc(p[i++], p[i++], p[i++], p[i++], p[i++], p[i++]);
      else if (k == 't') g.arcTo(p[i++], p[i++], p[i++], p[i++], p[i++]);
      else if (k == 'e') g.ellipse(p[i++], p[i++], p[i++], p[i++], p[i++], p[i++], p[i++], p[i++]);
      else g.closePath();
    }
  }
  const mult = (g, B, m) =>
    g.setTransform(B[0] * m[0], B[0] * m[1], B[0] * m[2], B[0] * m[3], B[0] * m[4] + B[1], B[0] * m[5] + B[2]);
  function risca(g, B, o, cor) {
    const s = o.st;
    g.save();
    for (let k = s.cl; k; k = k.ant) {
      mult(g, B, k.m);
      if (k.p.s) g.clip(k.p);
      else {
        traco(g, k.p);
        g.clip();
      }
    }
    mult(g, B, o.m);
    const f = cor || (s.fs.vero ? s.fs.vero : s.fs);
    if (!cor) {
      g.globalAlpha = s.ga;
      if (s.go != 'multiply') g.globalCompositeOperation = s.go;
    }
    if (o.t == 'f' || o.t == 'F') {
      g.fillStyle = f;
      o.t == 'F' ? g.fill(o.p) : (traco(g, o.p), g.fill());
    } else if (o.t == 's' || o.t == 'S') {
      g.strokeStyle = cor || (s.ss.vero ? s.ss.vero : s.ss);
      g.lineWidth = s.lw;
      g.lineCap = s.lc;
      g.lineJoin = s.lj;
      if (s.ld) g.setLineDash(s.ld);
      o.t == 'S' ? g.stroke(o.p) : (traco(g, o.p), g.stroke());
    } else if (o.t == 'x') {
      g.fillStyle = f;
      g.font = s.fo;
      g.textAlign = s.ta;
      g.textBaseline = s.tb;
      g.fillText(o.p[0], o.p[1], o.p[2]);
    } else if (o.t == 'i') cor ? (g.fillStyle = f) : g.drawImage(...o.p);
    g.restore();
  }
  // impressão digital do desenho, sem contar onde ele está: quem só mudou de lugar não é redesenhado
  const NOMES = new Map();
  const num = (s) => {
    let n = NOMES.get(s);
    if (n == null) NOMES.set(s, (n = NOMES.size * 7919 + 13));
    return n;
  };
  function assina(ops, ox, oy) {
    let h = ops.length;
    const j = (v) => (h = Math.imul(h ^ (v | 0), 16777619));
    for (const o of ops) {
      const s = o.st,
        m = o.m;
      for (let i = 0; i < 4; i++) j(m[i] * 512);
      j((m[4] - ox) * 6 + 0.31);
      j((m[5] - oy) * 6 + 0.31);
      j(s.ga * 40);
      j(num(typeof s.fs == 'string' ? s.fs : s.fs.k || 'p'));
      if (o.t == 's' || o.t == 'S') {
        j(num(typeof s.ss == 'string' ? s.ss : s.ss.k || 'p'));
        j(s.lw * 16);
      }
      if (o.p.s) j(num(o.p.s));
      else if (o.t == 'i') j(num(o.p[0].k3 || 'img') + o.p[1] * 7);
      else
        for (const v of o.p)
          typeof v == 'number'
            ? j((v + (Math.abs(m[4]) < 1e-6 ? -ox * 0 : 0)) * 6 + 0.31)
            : typeof v == 'string' && j(num(v));
    }
    return h;
  }

  /* ---------- o que cada peça do jogo vira ---------- */
  // nome da função que desenha: [z da frente, espessura] em metros, ou o que fazer com ela
  const PECAS = {
      cadeira: [1.5, 0.42],
      cadeiraPub: [1.5, 0.42],
      cadeiraBar: [1.5, 0.42],
      mesa2: [1.62, 0.62],
      mesaPub: [1.62, 0.62],
      mesaBar: [1.62, 0.62],
      banqueta: [1.42, 0.34],
      plant: [0.62, 0.4],
      violao: [0.4, 0.12],
      // fincados no chão (1): ninguém que passa os empurra para a frente
      poste: [1.12, 0.09, 1],
      orelhao: [0.9, 0.4, 1],
      bancoPraca: [1.0, 0.42],
      lampiao: [1.1, 0.1, 1],
      lanternaJardim: [0.9, 0.12, 1],
      fonte: [1.1, 0.9],
      coreto: [1.2, 1.0],
      barraca: [1.0, 0.8],
      mesinha: [1.5, 0.5],
    },
    BICHOS = ['cat', 'gatoPreto', 'cadela', 'pipoca', 'carro', 'moto', 'motoMike'];
  let embrulhou = 0,
    NK = 0;
  const CENA = () => (E ? 'trilha' : D ? 'sonho' : naPista() ? 'estrada' : S.sc),
    SALA = () => !(LUGAR[CENA()] || {}).fora;
  const comGrupo = (o, f) => {
    if (G.grupo) return f();
    G.grupo = Object.assign({ ops: [] }, o);
    try {
      f();
    } finally {
      const q = G.grupo;
      G.grupo = null;
      G.lista.push(q);
    }
  };
  function embrulha() {
    if (embrulhou++) return;
    const w = window,
      troca = (n, f) => {
        const v = w[n];
        if (typeof v == 'function') w[n] = (...a) => (c === G ? f(v, a) : v(...a));
      };
    troca('room', (v, [larg, par, base, chao, tr = '#fff6e6', tipo = 'taco']) => {
      G.sala = { larg, par, base, chao, tr, tipo };
    });
    troca('faixas', (v, [id, y, h, q, faz, l = 384]) => {
      const lg = /^morro|^casario/.test(id);
      for (let i = Math.floor((cam - 20) / l); i * l < cam + vw + 20; i++)
        lg
          ? comGrupo({ tp: 'longe', nome: id + '_' + i, x0: i * l, l, cam: G.m[4] }, () => faz(i * l, l))
          : faz(i * l, l);
    });
    // céu, chão e fachadas da cidade
    troca('fundoCidade', (v, a) => {
      G.mudo = 1;
      const r = v(...a);
      G.mudo = 0;
      return r;
    });
    troca('ceuAberto', (v, a) => {
      G.mudo = 1;
      v(...a);
      G.mudo = 0;
    });
    troca('solLua', (v, [x, y]) => {
      G.astro = [x, y];
    });
    troca('nuvem', (v, a) => comGrupo({ tp: 'nuvem', nome: 'nuvem' + a[3] }, () => v(...a)));
    troca('chaoRua', () => {});
    troca('bloquete', (v, a) => {
      G.pisos.push({ x: a[0] + G.m[4], w: a[1], z0: -2, z1: 2.5, m: ['mosaico', 1.5, 0.9, 0.7, a[5] || '#d3c8b6'] });
    });
    troca('pousa', () => {});
    troca('cercaBambu', (v, a) =>
      comGrupo({ tp: 'fixa', nome: 'bambu', sol: 1, pe: 0, zf: -1.6, d: 0.06 }, () => v(...a)),
    );
    troca('chale', (v, a) =>
      comGrupo({ tp: 'predio', nome: 'chale' + a[0], zf: 0.42, d: 0.42, fundo: 0.9 }, () => v(...a)),
    );
    troca('saoTome', () => {});
    troca('calcadaoChao', () => {
      // calçadão de parede a parede; dali em diante, a avenida com calçada e rua
      G.pisos.push({ x: -600, w: CALC.av + 600, z0: -3, z1: 9, liso: 1, m: ['mosaico', 1.6, 0.9, 0.8, '#cbb799'] });
    });
    troca('vitral', (v, a) => {
      const cs = a[4],
        k = Math.floor(a[0]) % 2;
      G.luzes.push({
        x: a[0],
        y: a[1] - a[3] * 0.4,
        r: 95,
        cor: cs[k].slice(0, 7),
        a: 0.34 * (1 - NK) + 0.05,
        z: 0.9,
        so: 1,
      });
      comGrupo({ tp: 'janela', d: 0.1, sem: 1 }, () => v(...a));
    });
    // à noite as cores continuam as de dia: quem escurece é a luz
    troca('noite', (v, a) => a[0]);
    troca('vidro', (v, a) => {
      const [x, y, w, h, , ace] = a;
      if (ace && !SALA() && NK > 0.3 && y + h > FL - 80 && w > 16) {
        const m = G.m;
        G.luzes.push({
          x: m[0] * (x + w / 2) + m[4],
          y: y + h / 2 + m[5],
          r: 60 + w * 0.8,
          cor: '#ffa64d',
          a: 0.34 * NK,
          z: 1.35,
          so: 1,
        });
      }
      v(...a);
    });
    troca('sky', (v, a) => {
      G.semMix = 1;
      const r = v(...a);
      G.semMix = 0;
      return r;
    });
    troca('mix', (v, a) => (!G.semMix && a[2] === NK ? a[0] : v(...a)));
    const predio = (n, fundo, ex) =>
      troca(n, (v, a) =>
        comGrupo(
          {
            tp: 'predio',
            nome: n + Math.round((typeof a[0] == 'number' ? a[0] : 0) + G.m[4]),
            zf: 0.62,
            d: 0.62,
            fundo,
            ...ex,
          },
          () => v(...a),
        ),
      );
    for (const n of [
      'shop',
      'botecoFachada',
      'culturaFachada',
      'cafeFachada',
      'armarinhoFachada',
      'pousadaFachada',
      'predioMural',
      'queensFachada',
      'lojaRua',
    ])
      predio(n, 3);
    predio('muro', 0.2, { zf: 0.3, d: 0.3 });
    predio('matriz', 0);
    // as que são construção têm corpo; o resto do que a cena guarda pronto é peça solta
    const BLOCOS = {
      ppele: { tp: 'predio', zf: -1.4, d: 0.3, fundo: 1.5 },
      bocacalc: { zf: -0.05, d: 0.05 },
      bocaluz: { zf: 0.5, d: 0.14, pe: 1 },
      estatua: { zf: 1.0, d: 0.74, pe: 1 },
    };
    troca('bloco', (v, a) =>
      SALA()
        ? a[6]()
        : comGrupo(
            {
              tp: 'predio',
              nome: a[0],
              zf: 0.62,
              d: 0.62,
              fundo: 3,
              sol: 1,
              ...(BLOCOS[a[0]] ? { tp: 'fixa', fundo: 0, ...BLOCOS[a[0]] } : 0),
            },
            a[6],
          ),
    );
    // quanto cada pedaço da fachada sai da parede, em metros
    for (const [n, k] of [
      ['toldo', 0.6],
      ['letreiro', 0.16],
      ['telhado', 0.34],
      ['janela', 0.07],
      ['door', 0.08],
    ])
      troca(n, (v, a) => {
        const s = G.salta;
        G.salta = k;
        v(...a);
        G.salta = s;
      });
    for (const [n, z] of [
      ['arvore', 0.95],
      ['palmeira', 0.95],
      ['pinho', 0.8],
      ['coqueiro', 0.8],
      ['ipe', 0.95],
      ['moita', 0.7],
      ['mato', 0.6],
    ])
      troca(n, (v, a) =>
        SALA() ? v(...a) : comGrupo({ tp: 'bicho', nome: n + Math.round(a[0] + G.m[4]), y: FL, z }, () => v(...a)),
      );
    troca('cobre', () => {});
    troca('caiado', (v, a) =>
      SALA()
        ? 0
        : comGrupo({ tp: 'bicho', nome: 'caiado' + Math.round(a[0] + G.m[4]), y: FL, z: 0.956 }, () => v(...a)),
    );
    troca('glow', (v, [x, y, r, cor, a = 1]) => {
      if (a <= 0.01) return;
      const m = G.m;
      G.luzes.push({
        x: m[0] * x + m[2] * y + m[4],
        y: m[1] * x + m[3] * y + m[5],
        r: r * Math.hypot(m[0], m[1]),
        cor,
        a: Math.min(1, a) * alfa(cor) * G.st.ga,
        g: G.grupo,
      });
    });
    troca('lamp', (v, a) => {
      // o fio é fino e a canopla fica no forro; a cúpula é que tem corpo
      const tt = M3.teto(),
        [x, y] = a;
      if (y - tt > 16)
        comGrupo({ tp: 'movel', nome: 'fio' + Math.round(x), sol: 1, pe: 2, zf: 1.25, d: 0.02 }, () =>
          R(c, x - 0.6, tt, 1.2, y - 3 - tt, 0, '#2b2320'),
        );
      comGrupo({ tp: 'movel', nome: 'canopla' + Math.round(x), sol: 1, pe: 2, zf: 1.31, d: 0.14 }, () =>
        R(c, x - 5, tt, 10, 3.4, 1.4, '#2b2320'),
      );
      comGrupo({ tp: 'lamp', x, y }, () => v(...a));
    });
    troca('win', (v, a) => {
      G.luzes.push({ jan: 1, x: a[0], y: a[1], w: a[2], h: a[3] });
      comGrupo({ tp: 'janela', d: 0.09, sem: 1 }, () => v(...a));
    });
    troca('tapete', (v, a) => comGrupo({ tp: 'chao' }, () => v(...a)));
    for (const n in PECAS)
      troca(n, (v, a) =>
        comGrupo({ tp: 'movel', nome: n, zf: PECAS[n][0], d: PECAS[n][1], sol: PECAS[n][2] }, () => v(...a)),
      );
    for (const n of BICHOS)
      troca(n, (v, a) => {
        const pl = typeof a[0] == 'number',
          q = !pl && a[0] && !a[0].eh3 ? a[0] : null;
        if (!pl && a[0] && a[0] !== G && !q) return v(...a);
        const y = pl ? (a[1] ?? FL) : q ? (a[1] ?? FL + 138) : a[2];
        comGrupo({ tp: 'bicho', nome: n, x: pl ? a[0] : q ? q.x : a[1], y: typeof y == 'number' ? y : FL }, () =>
          v(...a),
        );
      });
  }
  // person() num gravador só guarda quem é e como está
  G.gente = (a) => {
    if (G.cru) return CORPO.person(G, a[0], a[1], a[2], a[3] ?? 1, { ...(a[4] || {}), ns: 1 });
    const [k, x, y, s = 1, o = {}] = a,
      m = G.m;
    if (G.st.cl && G.grupo) return CORPO.person(G, k, x, y, s, { ...o, ns: 1 });
    if (G.st.cl)
      return comGrupo({ tp: 'janela', nome: 'vidraca', zf: 0.035, d: 0.02 }, () =>
        CORPO.person(G, k, x, y, s, { ...o, ns: 1 }),
      );
    G.lista.push({ tp: 'gente', k, x: m[0] * x + m[4], y: m[3] * y + m[5], s: s * Math.abs(m[3]), o, inv: m[0] < 0 });
  };

  /* ---------- ajustes de cada lugar ---------- */
  // par/base/chao: [material, metros por repetição, relevo, brilho]; alto: altura do teto; clima: luz do ambiente
  const LUGAR = {
    estrada: { fora: 1, alto: 14, pista: 1 },
    parada: { fora: 1, alto: 14, pista: 1 },
    trilha: { fora: 1, alto: 14, pista: 1 },
    // o sonho não tem chão: é céu, nuvem e ilha boiando
    sonho: { fora: 1, alto: 14, vazio: 1 },
    capa: {
      fora: 1,
      alto: 14,
      calc: ['mosaico', 1.9, 0.9, 0.8, '#b79c79'],
      rua: ['asfalto', 1.7, 0.7, 1, '#55534f'],
    },
    street: {
      fora: 1,
      alto: 12,
      quintal: ['grama', 1.5, 1.2, 0.25, '#7f9a55'],
      calc: ['mosaico', 1.9, 0.9, 0.7, '#c2a884'],
      rua: ['asfalto', 1.7, 0.7, 0.9, '#55534f'],
    },
    praca: {
      fora: 1,
      alto: 12,
      calc: ['mosaico', 1.6, 0.9, 0.7, '#c9b596'],
      rua: ['asfalto', 1.7, 0.7, 0.9, '#55534f'],
    },
    feira: {
      fora: 1,
      alto: 12,
      quintal: ['grama', 1.5, 1.2, 0.25, '#7f9a55'],
      calc: ['mosaico', 1.9, 0.9, 0.7, '#c2a884'],
      rua: ['asfalto', 1.7, 0.7, 0.9, '#55534f'],
    },
    pousada: {
      refl: 0.4,
      fora: 1,
      plano: 1,
      soNoite: 1,
      alto: 12,
      calc: ['ladrilho', 3.1, 1.1, 0.7, '#cdb987'],
      // luzes do quintal, só à noite: recepção, chalés, varal do deck
      extra: [
        [306, 2.2, 1.3, 9, 5.8, 2.6],
        [600, 2, 1.4, 6, 3.8, 1.8],
        [905, 2.3, 1.7, 10, 6.4, 3],
        [1000, 2.3, 1.7, 9, 5.8, 2.7],
      ],
    },
    mirante: { refl: 0.3, fora: 1, plano: 1, z0: -0.05, alto: 12, calc: ['tabua', 1.6, 1, 0.75, '#8a6242'] },
    praia: { seco: 1, refl: 0, fora: 1, plano: 1, alto: 12, calc: ['grama', 1.1, 0.35, 0.35, '#d8bc88'] },
    cafeserra: { chao: ['tabua', 1.6, 1, 0.7], alto: 3.5, forro: ['tabua', 1.9, 1, 0.4], teto: '#8a5a38' },
    matriz: {
      alto: 5.7,
      hb: 0.92,
      chao: ['marmore', 1.6, 0.4, 0.62],
      soNoite: 1,
      extra: [
        [265, 1.2, 0.95, 9, 4.8, 1.8, [1.3, '#ffb35c', 0.35]],
        [415, 3.6, 1.8, 10, 6.6, 3.4],
        [715, 1.7, 1.3, 14, 9, 4.2, [2.2, '#ffc27a', 0.3]],
        [100, 2.6, 1.8, 7, 4.6, 2.4],
      ],
      par: ['reboco', 3.6, 0.2, 0.4],
      base: ['reboco', 3, 0.2, 0.5],
      amb: [0.13, 0.15, 0.32],
    },
    home: {
      chao: ['tabua', 1.7, 0.8, 0.72],
      forro: ['lambri', 1.5, 0.9, 0.35],
      teto: '#efe3d2',
      alto: 3.3,
      amb: [0.1, 0.11, 0.26],
      z: [[915, 1088, 0.44, 0.4, 1]],
    },
    caps: { alto: 3.5, forro: ['azulejo', 6.2, 0.7, 0.2], teto: '#e9e4d6' },
    cafe: { alto: 3.9, forro: ['lambri', 1.5, 0.9, 0.35] },
    padaria: { base: ['azulejo', 1.5, 1, 1], alto: 3.55, forro: ['lambri', 1.5, 0.8, 0.35] },
    discos: { alto: 3.5, forro: ['lambri', 1.5, 0.9, 0.35], teto: '#2c4a52' },
    cultura: { alto: 3.9, forro: ['lambri', 1.5, 0.9, 0.4], teto: '#a87a4e' },
    boteco: {
      refl: 0.2,
      base: ['azulejo', 1.5, 1, 1],
      forro: ['lambri', 1.5, 0.7, 0.4],
      alto: 3.4,
      amb: [0.15, 0.16, 0.24],
      extra: [
        [120, 2.7, 1.2, 6, 5.6, 4.3],
        [360, 2.7, 1.6, 8, 6.2, 3.7],
        [590, 2.6, 1.4, 9, 6.6, 3.6],
      ],
    },
    bar: {
      refl: 1,
      par: ['tijolo', 1.3, 1.5, 0.5, '#5e2f2c'],
      base: ['lambri', 1.1, 1, 0.8, '#231a1e'],
      chao: ['cimento', 3.2, 0.8, 1.15, '#4c444a'],
      teto: '#3a2622',
      forro: ['lambri', 1.6, 1, 0.5],
      alto: 2.95,
      amb: [0.09, 0.09, 0.24],
      ambD: [0.13, 0.12, 0.27],
      bateD: [0.12, 0.08, 0.13],
      // fita de néon no encontro da parede com o teto: rosa nas mesas, azul no balcão
      extra: [
        [60, 2.6, 0.5, 7, 1.6, 4.4],
        [330, 2.6, 0.5, 1.6, 3, 8.5],
        [560, 2.7, 0.6, 9, 1.5, 4],
        [760, 2.6, 0.5, 8, 2.2, 1.2],
        [960, 2.4, 2.4, 9, 2, 7],
        [1140, 2.4, 2.4, 9, 5, 1.6],
      ],
    },
  };

  /* ---------- da lista gravada para as peças ---------- */
  const cruza = (a, b, f = 0) => a[0] < b[2] + f && a[2] > b[0] - f && a[1] < b[3] + f && a[3] > b[1] - f;
  const junta = (a, b) => {
    if (b[0] < a[0]) a[0] = b[0];
    if (b[1] < a[1]) a[1] = b[1];
    if (b[2] > a[2]) a[2] = b[2];
    if (b[3] > a[3]) a[3] = b[3];
  };
  const FAIXA = 1.9; // onde o Téo anda, em metros da parede
  const ZG = (y) => {
    const d = y - FL;
    return d <= 48 ? 1.9 + (d - 9) / 30 : 3.2 + (d - 48) / 50;
  };
  const zGente = (y) => (SALA() ? cl(FAIXA + (y - (FL + 9)) * 0.046, 0.55, 5.5) : cl(ZG(y), 0.5, 5.6));
  const sombra2d = (o) => {
    // sombras e clarões pintados na cena velha: a luz nova faz o serviço
    const f = o.t == 's' || o.t == 'S' ? o.st.ss : o.st.fs;
    if (o.t == 'x' || o.t == 'i') return false;
    const l = o.bb[2] - o.bb[0],
      a = o.bb[3] - o.bb[1];
    if (typeof f != 'string')
      return !!(
        f.p &&
        (f.p.every((q) => /^#(1a1020|101820)/.test(q[1])) || f.p.every((q) => q[1].length > 7 && alfa(q[1]) < 0.3))
      );
    if (/^#(1a1020|0c0a10|000000)/.test(f) && f.length > 7 && alfa(f) < 0.5) return true;
    if (/^#000.$/.test(f) && alfa(f) < 0.5) return true;
    return (alfa(f) * o.st.ga < 0.2 && a > 60) || o.st.go == 'multiply';
  };
  function monta() {
    const itens = [],
      chao = { tp: 'chao', ops: [], bb: [1e9, 1e9, -1e9, -1e9] },
      gente3 = [],
      L = LUGAR[CENA()] || {};
    const teto = FL - (L.alto || 3.2) * UN;
    let i = 0;
    const poe = (ops, o) => {
      const bb = [1e9, 1e9, -1e9, -1e9],
        l = ops.filter((q) => !sombra2d(q));
      for (const q of l) junta(bb, q.bb);
      if (o.tp != 'longe' && o.tp != 'nuvem') bb[1] = Math.max(bb[1], teto);
      else if (o.tp == 'longe') bb[3] = Math.min(bb[3], (o.lin || FL) + 40);
      if (o.fundo) {
        let m = null,
          am = 0;
        for (const q of l) {
          const a =
            q.t == 'f' &&
            q.p[0] != 'm' &&
            typeof q.st.fs == 'string' &&
            alfa(q.st.fs) > 0.9 &&
            q.st.ga > 0.9 &&
            q.bb[1] >= bb[1] - 4 &&
            q.bb[3] > FL - 40
              ? (q.bb[2] - q.bb[0]) * (q.bb[3] - q.bb[1])
              : 0;
          if (a > am * 1.02) ((am = a), (m = q));
        }
        if (m && am > 1500) {
          o.corpo = [m.bb[0] / UN, 0, m.bb[2] / UN, (FL - m.bb[1]) / UN];
          o.cor3 = hexL(m.st.fs);
        } else o.fundo = 0;
      }
      if (l.length && bb[3] > bb[1]) itens.push({ ops: l, bb, n: i, ...o });
    };
    const vt = L.vista;
    if (vt) {
      const topo = FL - vt[2] * UN,
        corte = {
          p: ['r', vt[0], topo, vt[1] - vt[0], 900],
          m: [1, 0, 0, 1, 0, 0],
          bb: [vt[0], topo, vt[1], FL + 900],
          ant: null,
        },
        ceu = [];
      G.luzes.push({ jan: 1, x: vt[0] + 8, y: topo, w: vt[1] - vt[0] - 16, h: vt[2] * UN - 8 });
      G.lista = G.lista.filter((e) => {
        if (e.tp || e.bb[0] < vt[0] - 9 || e.bb[1] > FL - 30) return true;
        if (e.bb[3] < topo + 4) return false;
        if (e.bb[1] < topo) {
          e.st = { ...e.st, cl: { ...corte, ant: e.st.cl } };
          e.bb = [Math.max(e.bb[0], vt[0]), topo, Math.min(e.bb[2], vt[1]), Math.min(e.bb[3], FL)];
        }
        if (e.bb[3] - e.bb[1] < 120) return true;
        ceu.push(e);
        return false;
      });
      if (ceu.length) poe(ceu, { fixo: 1, pe: 0, tp: 'janela', zf: 0.03, d: 0.03 });
    }
    for (const e of G.lista) {
      i++;
      if (e.tp == 'gente') {
        gente3.push({
          ...e,
          n: i,
          z: (e.o.z3 ?? zGente(e.y)) + (e.k == 'teo' || e.k == 'casa' ? P.z3 || 0 : 0),
          bb: [e.x - 20 * e.s, e.y - 118 * e.s, e.x + 20 * e.s, e.y],
        });
        continue;
      }
      if (e.tp == 'chao') {
        chao.ops.push(...e.ops);
        continue;
      }
      if (e.tp == 'longe' || e.tp == 'nuvem') {
        poe(e.ops, { tp: e.tp, nome: e.nome, lin: e.lin, fixo: 1, sol: 1, zf: -9, d: 0.1 });
        continue;
      }
      if (e.tp == 'bicho') {
        const bb = [1e9, 1e9, -1e9, -1e9],
          l = e.ops.filter((q) => !sombra2d(q));
        for (const q of l) junta(bb, q.bb);
        if (l.length) gente3.push({ ...e, ops: l, n: i, z: e.z ?? zGente(e.y), bb });
        continue;
      }
      if (e.tp) {
        const pe = e.pe ?? e.tp == 'movel';
        poe(e.ops, {
          fixo: 1,
          sol: e.sol || e.tp == 'predio',
          fundo: e.fundo,
          pe,
          tp: e.tp,
          nome: e.nome,
          zf: e.tp == 'lamp' ? 1.45 : e.zf,
          d: e.tp == 'lamp' ? 0.42 : e.d,
          x: e.x,
        });
        continue;
      }
      if (sombra2d(e)) continue;
      const b = e.bb,
        w = b[2] - b[0],
        h = b[3] - b[1];
      if ((w > 700 && h > 90) || b[3] < teto || h > 560) continue; // teto e paredões de cor lisa: a sala nova já tem os dela
      if (b[1] > FL - (L.fora ? 9 : 5)) {
        chao.ops.push(e);
        continue;
      }
      // o que desce do teto (ventilador, letreiro) fica no meio da sala, não na parede
      const pe = b[3] >= FL - 12;
      let q = null;
      for (let k = itens.length - 1; k >= 0; k--) {
        const o = itens[k];
        if (o.fixo || !cruza(o.bb, b, 1.2) || (pe && !o.pe)) continue;
        // alguém entrou entre um traço e outro: o que vem depois fica na frente da pessoa
        if (gente3.some((p) => p.n > o.n && cruza(p.bb, b, -4))) continue;
        if (q && o.pe != q.pe) continue;
        if (q) {
          // o traço liga dois grupos: viram um só
          o.ops.push(...q.ops);
          junta(o.bb, q.bb);
          itens.splice(itens.indexOf(q), 1);
        }
        q = o;
      }
      if (!q) itens.push((q = { ops: [], bb: [...b], pe, n: i }));
      q.ops.push(e);
      q.n = i;
      junta(q.bb, b);
    }
    for (const q of itens) if (q.tp != 'longe' && q.tp != 'nuvem') q.bb[1] = Math.max(q.bb[1], teto);
    // profundidade de cada um: na ordem em que a cena pinta, quem vem depois fica na frente
    const tudo = [...itens, ...gente3].sort((a, b) => a.n - b.n),
      antes = [];
    for (const q of tudo) {
      const eh = q.tp == 'gente' || q.tp == 'bicho';
      if (eh) {
        for (const o of antes)
          if (o.pe && !o.eh && !o.sol && cruza(o.bb, q.bb, -8)) {
            // quem senta puxa a cadeira para a mesma distância
            if (q.o && q.o.sit && o.bb[2] - o.bb[0] < 84) o.zf = q.z - 0.03;
            else q.z = Math.max(q.z, o.zf + 0.08);
          }
      } else {
        const aj = (L.z || []).find(
            (r) => q.bb[0] >= r[0] && q.bb[2] <= r[1] && (r[4] == null || (q.pe ? 1 : 0) == r[4]),
          ),
          h = q.bb[3] - q.bb[1],
          w = q.bb[2] - q.bb[0];
        if (!q.pe && !q.fixo)
          for (let k = antes.length - 1; k >= 0; k--) {
            const o = antes[k],
              m = (q.bb[0] + q.bb[2]) / 2;
            if (o.eh || !o.pe || m < o.bb[0] - 3 || m > o.bb[2] + 3) continue;
            if (q.bb[3] < o.bb[1] - 3 || q.bb[1] > o.bb[3] || w > (o.bb[2] - o.bb[0]) * 1.1) continue;
            q.d = Math.min(o.d, 0.22);
            q.zf = o.zf - (o.d - q.d) / 2 + 0.02;
            q.pe = 2;
            break;
          }
        // porta, portal e painel alto são planos, colados na parede
        q.d ??= q.pe ? (h > 140 ? 0.09 : cl(w * 0.006, 0.12, 0.46)) : w > 24 && h < 14 ? 0.24 : 0.05;
        q.zf ??= q.pe ? q.d + 0.04 : q.d;
        if (aj) {
          q.zf = aj[2];
          q.d = aj[3];
        }
        if (q.tp == 'movel' && !q.sol)
          for (const o of antes)
            if (!o.eh && o.pe && o.tp != 'movel' && o.bb[2] - o.bb[0] > 60 && cruza(o.bb, q.bb, -4))
              q.zf = Math.max(q.zf, o.zf + q.d);
        if (q.pe && q.pe != 2 && !q.sol)
          for (const o of antes) {
            if (o.eh && o.n < q.n && o.z < q.zf + 1.3 && cruza(o.bb, q.bb, -5))
              q.zf = Math.max(q.zf, o.z + 0.1 + Math.min(q.d, 0.3));
          }
      }
      if (q.tp == 'predio')
        for (const o of antes)
          if (!o.eh && !o.tp && cruza(o.bb, q.bb) && o.bb[3] - o.bb[1] > 100) o.zf = Math.min(o.zf, -0.4);
      antes.push(Object.assign(q, { eh }));
    }
    // piloto e moto são uma coisa só: mesma distância e mesmo chão, aconteça o que acontecer em volta
    for (const q of gente3) {
      if (!q.o || !q.o.ride) continue;
      const m = gente3
        .filter((v) => /^moto/.test(v.nome || '') && v.n < q.n && Math.abs(v.x - q.x) < 40)
        .sort((a, b) => b.n - a.n)[0];
      if (m) ((q.z = m.z + 0.02), (q.yb = m.y));
    }
    const x0 = cam - vw * 0.3 - 40,
      x1 = cam + vw * 1.3 + 40,
      perto3 = (q) => q.bb[2] > x0 && q.bb[0] < x1;
    // peça comprida vai em pedaços: nitidez boa e só se refaz o pedaço que mudou
    const LP3 = 300;
    for (let k = itens.length - 1; k >= 0; k--) {
      const q = itens[k];
      if (q.bb[2] - q.bb[0] < 460 || q.tp == 'longe') continue;
      const mg = 14 + (q.fundo || 0) * 22,
        l = [];
      for (let a = Math.floor(q.bb[0] / LP3); a * LP3 < q.bb[2]; a++) {
        const A = Math.max(q.bb[0], a * LP3),
          B = Math.min(q.bb[2], (a + 1) * LP3),
          bb = [Math.max(q.bb[0], A - mg), q.bb[1], Math.min(q.bb[2], B + mg), q.bb[3]],
          ops = q.ops.filter((o) => cruza(o.bb, bb));
        if (ops.length)
          l.push({ ...q, ops, bb, pd: a, lim: [A <= q.bb[0] ? -1e4 : A / UN, B >= q.bb[2] ? 1e4 : B / UN] });
      }
      itens.splice(k, 1, ...l);
    }
    return {
      itens: itens.filter(perto3),
      chao,
      cartas: G.cartas,
      pisos: G.pisos,
      astro: G.astro,
      gente: gente3.filter(perto3),
      sala: G.sala,
      luzes: G.luzes,
    };
  }

  /* ---------- folhas: o desenho vira textura (cor de um lado, espessura e relevo do outro) ---------- */
  let gl = null,
    cvm = null,
    base = null,
    on = false,
    falhou = false,
    q3 = 2, // pontos por pixel com que a cena é pintada (o tamanho entregue é sempre o da tela)
    espelho = 1,
    leve = 0, // poucas luzes, para celular mais simples
    auto = true,
    regua = null; // quem sobe e desce a qualidade
  const FOL = new Map(), // chave da peça → textura
    rc = document.createElement('canvas'),
    rp = document.createElement('canvas'),
    GG = [0, 1, 2, 3].map(() => {
      const k = document.createElement('canvas');
      return [k, k.getContext('2d')];
    }),
    gc = rc.getContext('2d', { willReadFrequently: true }),
    gp = rp.getContext('2d', { willReadFrequently: true });
  const GUARDA = new Map(); // desenhos guardados das cartas
  let qdr = 0,
    feitas = 0, // folhas de objeto refeitas neste quadro
    feitasG = 0; // e as de gente, com cota própria: um não deixa o outro parado
  const novaTex = (w, h, n) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, n, gl.RGBA8, w, h);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, n > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    return t;
  };
  const sobe = (t, cv2) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv2);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  // o papel tem sempre o tamanho exato do desenho: há placa de celular que recorta errado um pedaço de papel maior
  const papel = (cv2, g, w, h) => {
    if (cv2.width != w || cv2.height != h) {
      cv2.width = w;
      cv2.height = h;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
  };
  const ACV = (f) => S.sc != 'matriz' || (typeof f == 'string' && f != '#ffffff');
  const ACESA = (f) => {
    // janela acesa, lâmpada, letreiro de luz: cor quente e bem clara
    if (f && f.p) f = f.p[0][1];
    if (typeof f != 'string' || f.length < 7) return 0;
    const [r, g, b] = hex(f);
    return r > 0.95 && g > 0.78 && b < 0.82 && r - b > 0.12 ? 1 : 0;
  };
  // sobe só o pedaço usado da folha de rascunho
  function carimba(f, cv2, w, h, qual) {
    if (!f[qual] || f['w' + qual] != w || f['h' + qual] != h) {
      if (f[qual]) gl.deleteTexture(f[qual]);
      f[qual] = novaTex(w, h, 1 + Math.floor(Math.log2(Math.max(w, h))));
      f['w' + qual] = w;
      f['h' + qual] = h;
    }
    gl.bindTexture(gl.TEXTURE_2D, f[qual]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv2);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function folha(q, chave, E, noite3) {
    const PAD = 3,
      bb = q.bb,
      x0 = bb[0] - PAD,
      y0 = bb[1] - PAD,
      W0 = bb[2] - bb[0] + 2 * PAD,
      H0 = bb[3] - bb[1] + 2 * PAD,
      e = Math.min(E, 2040 / W0, 2040 / H0),
      h = assina(q.ops, x0, y0) ^ Math.round(e * 64);
    let f = FOL.get(chave);
    if (!f) FOL.set(chave, (f = {}));
    f.u = qdr;
    q.f = f;
    // peça guardada: o desenho não muda, só o lugar
    if (q.pronta && !q.vivo && f.C && f.e == e) return;
    f.e = e;
    f.x0 = x0;
    f.y0 = y0;
    f.W0 = W0;
    f.H0 = H0;
    if (f.h === h) return;
    // peça que se mexe sem parar é refeita umas quinze vezes por segundo, e nunca todas no mesmo quadro
    if (f.C && (T < (f.prox || 0) || feitas > 3)) return;
    feitas++;
    f.prox = T + 0.06;
    f.h = h;
    f.vezes = (f.vezes || 0) + 1;
    f.px = W0 * H0 * e * e;
    const w = Math.max(4, Math.ceil(W0 * e)),
      a = Math.max(4, Math.ceil(H0 * e));
    papel(rc, gc, w, a);
    const B = [e, -x0 * e, -y0 * e];
    for (const o of q.ops) risca(gc, B, o);
    gc.setTransform(1, 0, 0, 1, 0, 0);
    carimba(f, rc, w, a, 'C');
    if (q.tp == 'bicho') return;
    // espessura (R), relevo (G) e luz própria (B), na metade do tamanho
    const e2 = e / 2,
      w2 = Math.max(4, Math.ceil(W0 * e2)),
      a2 = Math.max(4, Math.ceil(H0 * e2)),
      B2 = [e2, -x0 * e2, -y0 * e2],
      D = q.d * UN;
    papel(rp, gp, w2, a2);
    gp.fillStyle = '#000';
    gp.fillRect(0, 0, w2, a2);
    const pis = []; // placas já postas: [caixa, degrau]
    for (const o of q.ops) {
      const s = o.st,
        r = o.t == 's' || o.t == 'S',
        cor = r ? s.ss : s.fs,
        op = typeof cor == 'string' ? alfa(cor) * s.ga : s.ga;
      if (op < 0.55 || o.t == 'i') continue;
      const lw = o.bb[2] - o.bb[0],
        lh = o.bb[3] - o.bb[1],
        dep =
          q.tp == 'predio'
            ? Math.min(1, (o.pr || (r ? 0.02 : 0.03)) / q.d)
            : o.t == 'x'
              ? 0
              : r
                ? Math.min(1, (s.lw * 1.2) / D)
                : q.pe
                  ? lw > 26
                    ? 1
                    : cl((lw * 1.05) / D, 0.1, 1)
                  : lw > 24 && lh < 14
                    ? 1
                    : cl(4 / D, 0, 1),
        em =
          q.tp == 'janela' && q.nome != 'vista' && (s.cl || S.sc == 'matriz') && ACV(cor)
            ? 215
            : noite3 > 0.05 && ACESA(cor)
              ? Math.round(255 * noite3)
              : 0;
      // forma cheia tampa o que está atrás: some o relevo e a luz de lá, e ela fica um degrau acima de quem a segura
      const cheia =
        o.t != 'x' &&
        op > 0.94 &&
        (typeof cor == 'string' || cor.p.every((k) => alfa(k[1]) > 0.94)) &&
        s.go == 'source-over';
      if (cheia) {
        let g = 1;
        if (!r) {
          const mx = (o.bb[0] + o.bb[2]) / 2,
            my = (o.bb[1] + o.bb[3]) / 2;
          for (let i = pis.length - 1; i >= 0; i--) {
            const k = pis[i];
            if (mx > k[0] && mx < k[2] && my > k[1] && my < k[3]) {
              g = k[4] + 1;
              break;
            }
          }
          if (lw * lh > 60) pis.push([...o.bb, g]);
        } else g = 0;
        if (!r) {
          gp.globalCompositeOperation = 'multiply';
          risca2(B2, o, '#ff0000');
        }
        gp.globalCompositeOperation = 'lighten';
        risca2(B2, o, `rgb(${Math.round(dep * 255)},${em ? 0 : Math.min(250, g * 9)},${em})`);
        if (r && !em) {
          gp.globalCompositeOperation = 'lighter';
          risca2(B2, o, 'rgb(0,9,0)');
        }
        continue;
      }
      gp.globalCompositeOperation = 'lighten';
      if (dep || em) risca2(B2, o, `rgb(${Math.round(dep * 255)},0,${em})`);
      if (o.t != 'x' && !em && typeof cor == 'string') {
        gp.globalCompositeOperation = 'lighter';
        risca2(B2, o, 'rgb(0,9,0)');
      }
    }
    gp.globalCompositeOperation = 'source-over';
    gp.setTransform(1, 0, 0, 1, 0, 0);
    carimba(f, rp, w2, a2, 'P');
  }
  const risca2 = (B, o, cor) => {
    const go = gp.globalCompositeOperation;
    gp.save();
    risca(gp, B, o, cor);
    gp.restore();
    gp.globalCompositeOperation = go;
  };
  // gente: uma folha por pessoa, refeita algumas vezes por segundo
  const EG1 = 3.2,
    EG2 = 2.6;
  function folhaGente(q, chave) {
    let f = FOL.get(chave);
    if (!f) FOL.set(chave, (f = { w: 0 }));
    f.u = qdr;
    q.f = f;
    const o = q.o,
      larga = o.guit || o.toca || o.taco || o.mao || o.bate || o.show ? 1 : 0,
      L = larga ? 190 : 130,
      A = 150;
    f.x0 = q.x - (L / 2) * q.s;
    f.y0 = q.y - (A - 6) * q.s;
    f.W0 = L * q.s;
    f.H0 = A * q.s;
    const eu = q.k == 'teo' || q.k == 'casa';
    if (f.C && f.larga == larga && (T < f.prox || (!eu && feitasG > 2))) return;
    feitasG++;
    f.larga = larga;
    // no palco, o gesto tem de cair junto com a batida: refeito mais vezes por segundo
    f.prox = T + (o.show || o.guit ? 0.04 : o.mv ? (eu ? 0 : 0.03) : eu ? 0.045 : 0.09);
    // quem está mais longe da câmera não precisa de tanto ponto quanto o Téo
    const EG = eu ? EG1 : EG2;
    const w = Math.round(L * EG),
      a = Math.round(A * EG);
    const [rg, gg] = GG[larga + (eu ? 0 : 2)];
    papel(rg, gg, w, a);
    // a fase do desenho (respiração, piscada) depende do lugar: desenha no x de verdade
    gg.setTransform(EG * (q.inv ? -1 : 1), 0, 0, EG, (L / 2) * EG - q.x * EG * (q.inv ? -1 : 1), (A - 6) * EG);
    CORPO.person(gg, q.k, q.x, 0, 1, { ...o, ns: 1 });
    gg.setTransform(1, 0, 0, 1, 0, 0);
    carimba(f, rg, w, a, 'C');
  }
  function limpa(tudo) {
    for (const [k, f] of FOL)
      if (tudo || f.u < qdr - 240) {
        if (f.C) gl.deleteTexture(f.C);
        if (f.P) gl.deleteTexture(f.P);
        FOL.delete(k);
      }
  }
  /* ---------- programas ---------- */
  const COM = `uniform float dia,esp;uniform vec2 tela;uniform vec3 tinta;`,
    GRADE = `
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 grade(vec3 s){s*=mix(1.12,.92,dia);float l=dot(s,vec3(.3,.6,.1));s=mix(s,s*mix(vec3(.84,.96,1.24),vec3(.95,.99,1.07),dia)+mix(vec3(.004,.007,.02),vec3(.002,.003,.007),dia),1.-smoothstep(0.,.32,l));s=pow(aces(s),vec3(1./2.2));l=dot(s,vec3(.3,.6,.1));s=mix(vec3(l),s,1.12);return (s-.5)*1.05+.5;}`,
    FIM = `
vec3 fim(vec3 s){vec2 q=(gl_FragCoord.xy/tela-.5)*vec2(.85,1.02);s*=mix(1.-dot(q,q)*mix(.85,.4,dia),1.,esp);return s*tinta+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)*.014;}`,
    LUZ3 = `
uniform vec3 P[${NL}],C[${NL}],amb,bate,olho;uniform int nl,nj;uniform vec4 jan[4];uniform vec3 sol,solC;uniform sampler2D SC,SP;uniform float cx3;uniform vec2 smz;
vec4 smC(vec3 w){vec2 u=vec2((w.x-cx3)/12.+.5,(w.z+smz.x)/smz.y),m=step(abs(u-.5),vec2(.495));return texture(SC,u)*m.x*m.y;}
vec4 smP(vec3 w){vec2 u=vec2((w.x-cx3)/13.+.5,(w.y+.2)/4.4),m=step(abs(u-.5),vec2(.495));return texture(SP,u)*m.x*m.y;}
float solar(vec3 w){if(sol.z>-.01)return 0.;float t=w.z/-sol.z,s=0.;vec2 q=w.xy+sol.xy*t;float e=.015+.03*t;for(int i=0;i<4;i++){if(i>=nj)break;vec4 j=jan[i];vec2 a=smoothstep(j.xy-e,j.xy+e,q)*(1.-smoothstep(j.zw-e,j.zw+e,q));vec2 m=vec2((j.x+j.z)*.5,mix(j.y,j.w,.58));vec2 b=smoothstep(vec2(.012),vec2(.03)+e,abs(q-m));s=max(s,a.x*a.y*b.x*b.y);}return s*step(.02,w.z);}
vec3 ilumina(vec3 b,vec3 w,vec3 N,float br,vec3 sh,float ao){vec3 V=normalize(olho-w),s=mix(bate,amb,.5+.5*N.y)*ao,e=vec3(0.);float po=mix(5.,150.,br*br);
for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 L=P[i]-w;float d2=dot(L,L);L*=inversesqrt(d2);float k=1./(d2+.3);if(i<3)k*=1.-sh[i];if(i>=nl-2)k*=.42;float n=max(0.,dot(N,L));s+=C[i]*k*(n*.9+.1)*.33;vec3 h=normalize(L+V);e+=C[i]*k*n*pow(max(0.,dot(N,h)),po)*(po+8.)*.012*br;}
float so=solar(w);s+=solC*so*max(0.,dot(N,normalize(sol)))*1.;return b*s+e;}`,
    CAB = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
  const FONTE = {
    // paredes, chão e teto: material que se repete, com relevo e brilho de verdade
    plano: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec3 o,u,v;out vec3 w;void main(){w=o+u*(p.x+.5)+v*p.y;gl_Position=M*vec4(w,1.);}`,
      `in vec3 w;out vec4 o;${COM}uniform sampler2D A,B,D,E;uniform int tipo;uniform vec4 ma,mb;uniform vec3 ca,cb,ct;uniform float hb,alto,larg,temE,temD,umid,agua,tt,refl;uniform vec3 orla,raso;uniform vec4 ov;uniform vec3 cx2;uniform float xad;uniform vec4 cr;${GRADE}${LUZ3}${FIM}
vec2 GX,GY;vec3 rel(sampler2D t,vec2 u,float k,float z){vec2 e=vec2(1.4/512.),a=GX/z,b=GY/z;float x=textureGrad(t,u+vec2(e.x,0.),a,b).g-textureGrad(t,u-vec2(e.x,0.),a,b).g,y=textureGrad(t,u+vec2(0.,e.y),a,b).g-textureGrad(t,u-vec2(0.,e.y),a,b).g;return normalize(vec3(-vec2(x,y)*k*2.6,1.));}
vec3 rel1(sampler2D t,vec2 u,float k,float z,float g){float e=2./512.;vec2 a=GX/z,b=GY/z;return normalize(vec3((g-textureGrad(t,u+vec2(e,0.),a,b).g)*k*3.64,(g-textureGrad(t,u+vec2(0.,e),a,b).g)*k*3.64,1.));}
void main(){bool ch=tipo==1||tipo==4||tipo==6;vec2 q=ch||tipo==2?w.xz:tipo==3?w.zy:w.xy;GX=dFdx(q);GY=dFdy(q);if(esp>.5&&w.y<-.01)discard;if(ov.z>0.){vec2 v=(w.xz-ov.xy)/ov.zw;if(dot(v,v)>1.)discard;}vec3 m,n,b;float br,ao=1.,co=1.;vec3 sh=vec3(0.);
bool baixo=(tipo==0||tipo==3)&&w.y<hb;
if(baixo){vec2 u=q/mb.x;m=textureGrad(B,u,GX/mb.x,GY/mb.x).rgb;n=rel1(B,u,mb.y,mb.x,m.g);b=cb*pow(m.r*2.,mb.w);br=m.b*mb.z;}else{vec2 u=q/ma.x;m=textureGrad(A,u,GX/ma.x,GY/ma.x).rgb;n=rel1(A,u,ma.y,ma.x,m.g);b=ca*pow(m.r*2.,ma.w);br=m.b*ma.z;}
br=clamp(br,0.,.95);float poc=0.;if(tipo==1&&xad>.01){vec2 k=w.xz/xad,f=abs(fract(k)-.5);if(mod(floor(k.x)+floor(k.y),2.)>.5)b=cx2*pow(m.r*2.,1.5);b*=mix(1.,.55,smoothstep(.485,.5,max(f.x,f.y)));}
if(tipo==4||tipo==6){float pz=texture(B,w.xz/7.3+.13).b*.6+texture(B,w.xz/2.9).b*.4;poc=smoothstep(mix(.72,.5,umid),mix(.82,.6,umid),pz)*umid;if(tipo==4&&w.z>2.5&&abs(agua)<.5){b=ct;n=normalize(vec3(0.,(w.z-2.57)*5.,1.));br=.35;}
if(tipo==6){float fx=(1.-smoothstep(.028,.045,abs(w.z-4.35)))*step(fract(w.x/3.4),.5);b=mix(b,vec3(.62,.6,.5)*(.5+m.r),fx*.8);}
b*=mix(1.,.55,poc);n=mix(n,vec3(0.,0.,1.),poc);br=mix(br*mix(.22,1.,umid),.97,poc);}
if(agua>.5){vec2 u=w.xz/vec2(3.4,1.5);n=normalize(rel(B,u+vec2(tt*.02,tt*.013),1.6,2.)+rel(B,u*1.7-vec2(tt*.017,0.),1.2,1.2)+vec3(0.,0.,.6));float on=texture(B,w.xz*vec2(.3,.8)+vec2(tt*.021,tt*.012)).g+texture(B,w.xz*vec2(.47,1.21)-vec2(tt*.017,-tt*.014)).g;float es=0.;vec3 cw=ca;if(orla.x>.5){float p=orla.x<1.5?w.x:w.z,od=(orla.x<1.5?orla.y-w.z:w.x-orla.y+(w.z-1.2)*.55)+.15*sin(p*1.25+tt*.7)+.08*sin(p*2.9-tt*1.1)+(on-1.)*.22;if(od<0.)discard;cw=mix(ca,raso,exp(-od*.42));es=smoothstep(.36,.05,od)*(.7+.3*smoothstep(.8,1.2,on))+smoothstep(.16,0.,abs(od-1.15-.3*sin(p*.7+tt*.35)))*smoothstep(.95,1.2,on)*.8;}
b=cw*mix(.62,1.38,smoothstep(.75,1.25,on));b=mix(b,vec3(.72,.86,.88),smoothstep(1.12,1.34,on)*mix(.12,.42,dia));br=mix(.62,.42,dia);b=mix(b,vec3(.93,.96,.95),clamp(es,0.,1.));}
if(tipo==5||(tipo==4&&w.z>2.5&&abs(agua)<.5)){float jt=smoothstep(.004,.014,abs(fract(w.x*.9+.5)-.5));m=textureGrad(B,w.xy/.9+vec2(0.,w.z/.9),dFdx(w.xy)/.9,dFdy(w.xy)/.9+vec2(0.,dFdy(w.z)/.9)).rgb;b=ct*(tipo==5?.8:1.)*pow(m.r*2.,1.3)*mix(.62,1.,jt);br=.12;}
if((tipo==0||tipo==3)&&hb>0.){float f=(w.y-hb)/.065,r=w.y/.1,k=(alto-w.y)/.09;if(f>0.&&f<1.){b=ct;n=normalize(vec3(0.,(f-.5)*2.2,.8));br=.4;}else if(r<1.){b=ct*.8;n=normalize(vec3(0.,smoothstep(.75,1.,r)*1.4,.9));br=.4;}else if(k<1.&&k>0.){b=ct;n=normalize(vec3(0.,-(1.-k)*1.6,.8));br=.3;}
ao*=1.-.4*exp(-max(0.,hb-w.y)*24.)*step(w.y,hb);}
if(ch&&temD>.5){float dy=tipo==1?(w.z-.5)*11.6:w.z<3.2?9.+(w.z-1.9)*30.:48.+(w.z-3.2)*50.;vec2 u=vec2(w.x*${UN}-cr.x,${FL}.+dy-cr.y)/cr.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 d=texture(D,u);b=mix(b,pow(d.rgb/max(d.a,.01),vec3(2.2)),d.a);br*=1.-d.a*.9;}}
vec3 N=ch?vec3(n.x,n.z,n.y):tipo==2?vec3(n.x,-n.z,n.y):tipo==3?vec3(w.x<larg*.5?n.z:-n.z,n.y,n.x):n;
if(tipo==1){vec4 s=smC(w);sh=s.rgb;co*=1.-.62*s.a;ao*=1.-.5*exp(-w.z*3.2);}
else if(ch){vec4 s=smC(w);sh=s.rgb;co*=1.-.62*s.a;if(tipo==4)ao*=w.z<0.?.55:1.-.42*exp(-w.z*2.6);else ao*=1.-.5*exp(-(w.z-2.6)*4.5);}
else if(tipo==5)ao*=.6;
else if(tipo==0){vec4 s=smP(w);sh=s.rgb;co*=1.-.5*s.a;ao*=(1.-.45*exp(-w.y*4.))*(1.-.4*exp(-(alto-w.y)*3.));}
else if(tipo==3)ao*=(1.-.5*exp(-w.z*2.4))*(1.-.45*exp(-w.y*4.));else ao*=1.-.5*exp(-w.z*2.4);
float bd=min(w.x,larg-w.x);if(tipo<3)ao*=1.-.5*exp(-max(bd,0.)*2.6);
vec3 s=ilumina(b,w,N,br,sh*.9,ao)*co;
if(agua>.5&&temE<.5){float cs=normalize(olho-w).y;s+=mix(vec3(.02,.03,.1),vec3(.42,.66,.84),dia)*(.06+.62*pow(1.-clamp(cs,0.,1.),3.5))*(.75+n.y*.9);}
if(ch&&temE>.5){vec2 t=gl_FragCoord.xy/tela;float ru=mix(.045,.0045,br);vec3 r=vec3(0.);float ws=0.;for(int i=-3;i<4;i++){float f=float(i)/3.,k=1.-abs(f)*.7;vec3 c=texture(E,t+n.xy*vec2(.028,.04)*(1.2-br)+vec2(f*f*sign(f)*ru*.3,f*ru)).rgb;r+=pow(c,vec3(2.2))*k*(1.+1.4*dot(c,c)*.3);ws+=k;}r/=ws;float cs=normalize(olho-w).y,fr=.045+.95*pow(1.-clamp(cs,0.,1.),3.);s+=r*fr*br*mix(1.7*refl,.62,dia)*mix(co,1.,.5)*mix(1.,exp(-max(w.z-.6,0.)*.3),dia);}
o=vec4(fim(grade(s)),1.);}`,
    ],
    // móvel ou objeto: o desenho é a frente; o raio de cada ponto procura a lateral e o tampo na espessura da peça
    peca: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec4 rt;uniform vec2 lim,ic;uniform float zf,D,fundo;uniform vec3 olho;out vec3 w;void main(){float k=(olho.z-zf)/(olho.z-zf+D+fundo);vec2 a=rt.xy,b=rt.zw,c=olho.xy+(a-olho.xy)*k,d=olho.xy+(b-olho.xy)*k;vec2 e=min(a,c),f=max(b,d);e.x=max(e.x,lim.x);f.x=min(f.x,lim.y);float sb=abs(ic.y)*(f.x-e.x)*.5;e.y-=sb;f.y+=sb;w=vec3(mix(e,f,vec2(p.x+.5,p.y)),zf);gl_Position=M*vec4(w,1.);}`,
      `in vec3 w;out vec4 o;${COM}uniform sampler2D c,Pf,MT,MG;uniform vec4 rt,corpo;uniform vec3 cor3;uniform float zf,D,parede,fundo,chz,parte,deita;uniform vec2 ic;${GRADE}${LUZ3}${FIM}
vec2 uv(vec2 q){q.y-=(q.x-ic.x)*ic.y;return vec2((q.x-rt.x)/(rt.z-rt.x),1.-(q.y-rt.y)/(rt.w-rt.y));}
float al(vec2 u,float l){return textureLod(c,u,l).a;}
// onde a frente (x) e as costas (y) da peça ficam, no ponto v do desenho
vec2 fc(vec2 v){float p=textureLod(Pf,v,0.).r;return parede>.5?vec2(D*(1.-p),D):D*.5*vec2(1.-p,1.+p);}
void main(){vec2 tm=vec2(textureSize(c,0)),u0=uv(w.xy)*tm,gx=dFdx(w.xy),gy=dFdy(w.xy);float l0=max(0.,.5*log2(max(dot(dFdx(u0),dFdx(u0)),dot(dFdy(u0),dFdy(u0)))+1e-6)),l1=max(l0-.5,0.);vec2 d=(w.xy-olho.xy)/(olho.z-zf);
// o raio entra na peça: passos curtos até cruzar a superfície e depois a conta fina do ponto exato
vec2 u=uv(w.xy);float t=0.,lo=0.,am=0.;bool ach=false,la=false,liso=false;vec2 vam=u;
if(parte<.5||parte>1.5){float dt=length(d*D/vec2(rt.z-rt.x,rt.w-rt.y)*tm);int n=int(clamp(ceil(dt/(1.2*exp2(l0))),3.,esp>.5?8.:30.));bool fr0=false;
// parede lisa em volta: o encontro do raio sai direto da conta, sem procurar passo a passo
float lm=log2(max(dt*.5,1.))+.5,pq=textureLod(Pf,u,0.).r,tp=max(.012,.004/D),tq=max(fc(u).x,0.);vec2 vm=uv(w.xy+d*D*.5);if(textureLod(c,vm,lm+1.).a>.992&&abs(textureLod(Pf,vm,lm).r-pq)<tp&&abs(textureLod(Pf,uv(w.xy+d*tq),0.).r-pq)<tp){ach=liso=true;t=lo=tq;}else{
for(int i=0;i<=n;i++){float ti=D*float(i)/float(n);vec2 v=uv(w.xy+d*ti);if(v.x<0.||v.x>1.||v.y<0.||v.y>1.){if(fr0&&v.y>1.&&esp<.5)am=0.;lo=ti;fr0=false;continue;}float a=textureLod(c,v,l1).a;vec2 f=fc(v);bool na=a>=.5;
// passou pela frente e saiu por baixo sem encostar: ali se vê o chão, não a parede repetida
if(fr0&&!na&&esp<.5&&textureLod(c,v-vec2(0.,7./tm.y),l1).a>=.5){am=0.;fr0=false;lo=ti;continue;}
if(na&&ti>=f.x-.0015&&(ti<=f.y+.0015||fr0)){ach=true;t=ti;break;}if(a>am&&ti<=f.y+D*.1&&(parede>.5||esp>.5||ti>=f.x-D*.1)){am=a;vam=v;}fr0=na&&ti<f.x;lo=ti;}}
if(ach&&t>0.&&lo<t){float hi=t;for(int i=0;i<7;i++){float m=(lo+hi)*.5;vec2 v=uv(w.xy+d*m);if(textureLod(c,v,l1).a>=.5&&m>=fc(v).x-.0015)hi=m;else lo=m;}t=hi;}
if(ach){u=uv(w.xy+d*t);la=!liso&&t-fc(u).x>.004+D*.02;am=1.;}else{u=vam;am=esp<.5&&w.y+d.y*D*.5<chz+.03?0.:clamp(am*2.,0.,1.);}}
vec4 k=textureLod(c,u,l0);
// corpo da construção: uma caixa lisa atrás da fachada, cortada pelo raio com conta exata
vec4 cx=vec4(0.);
if(fundo>0.&&parte<1.5){vec2 p=w.xy+d*D;float tx=p.x<corpo.x?(d.x>1e-5?(corpo.x-w.x)/d.x:1e3):p.x>corpo.z?(d.x<-1e-5?(corpo.z-w.x)/d.x:1e3):D,ty=p.y>corpo.w?(d.y<-1e-5?(corpo.w-w.y)/d.y:1e3):D,tb=max(tx,ty);vec3 h=w+vec3(d*tb,-tb);float fim2=D+fundo,e=.012;
float cob=clamp((fim2-tb)/max(fwidth(tb),.004)+.5,0.,1.)*step(corpo.x-e,h.x)*step(h.x,corpo.z+e)*smoothstep(-.012,.0,corpo.w-h.y+.004)*step(chz-.01,h.y)*step(D+.0005,tb+(tx>D||ty>D?1.:0.));
vec3 fh=fwidth(h);if(cob>0.&&tb<900.&&am<1.){bool topo=ty>tx;vec3 N=topo?vec3(0.,1.,0.):vec3(p.x>corpo.z?1.:-1.,0.,0.);vec2 q=topo?h.xz:h.zy;vec2 dq=topo?fh.xz:fh.zy;float gr=textureLod(MG,q*.7,clamp(log2(max(dq.x,dq.y)*360.),0.,7.)).r*2.;vec3 b=cor3*mix(1.,gr,.45)*(topo?.9:h.y-chz<.2?.74:1.);float dz=(tb-D)/fundo;vec3 s=ilumina(b,h,normalize(N+vec3(0.,0.,.18)),.12,vec3(0.),(1.-.4*exp(-max(h.y-chz,0.)*5.))*mix(.82,.5,dz));cx=vec4(fim(grade(s)),1.)*cob;}}
if(am<.05&&cx.a<.02)discard;vec3 h=w+vec3(d*t,-t);if(esp>.5&&h.y<0.)discard;vec4 fr=vec4(0.);
if(am>=.05){vec2 e=1./vec2(textureSize(c,0));vec4 pf=textureLod(Pf,u,max(0.,l0-1.));vec3 b=pow(k.rgb/max(k.a,.01),vec3(2.2));vec3 N;
if(la){vec2 g=vec2(al(u-vec2(e.x*4.,0.),1.5)-al(u+vec2(e.x*4.,0.),1.5),al(u+vec2(0.,e.y*4.),1.5)-al(u-vec2(0.,e.y*4.),1.5)),f=2./vec2(textureSize(Pf,0));vec2 gp=vec2(textureLod(Pf,u-vec2(f.x,0.),0.).r-textureLod(Pf,u+vec2(f.x,0.),0.).r,textureLod(Pf,u+vec2(0.,f.y),0.).r-textureLod(Pf,u-vec2(0.,f.y),0.).r);g+=gp*step(length(g),.35);N=normalize(vec3(g+vec2(0.,.001),.1));
// a lateral pega a cor um pouco para dentro da borda, sem o serrilhado do contorno
vec4 kk=textureLod(c,u-vec2(N.x,-N.y)*e*6.,2.);if(kk.a>.4)b=pow(kk.rgb/kk.a,vec3(2.2));b*=.86;}
else{vec2 f=1./vec2(textureSize(Pf,0)),g=vec2(textureLod(Pf,u-vec2(f.x,0.),0.).g-textureLod(Pf,u+vec2(f.x,0.),0.).g,textureLod(Pf,u+vec2(0.,f.y),0.).g-textureLod(Pf,u-vec2(0.,f.y),0.).g)*5.;vec2 e2=e*3.;g+=vec2(al(u-vec2(e2.x,0.),1.)-al(u+vec2(e2.x,0.),1.),al(u+vec2(0.,e2.y),1.)-al(u-vec2(0.,e2.y),1.))*.55;N=normalize(vec3(g,1.));}
// veio de madeira no que é marrom, grão fino no resto
float ma=smoothstep(.02,.12,b.r-b.b)*step(b.b,b.g+.01)*(1.-smoothstep(.2,.34,b.g))*smoothstep(1.35,1.9,b.r/max(b.g,.01))*(1.-smoothstep(3.1,3.7,b.r/max(b.g,.004)))*(1.-smoothstep(.34,.46,b.r)*smoothstep(2.3,2.7,b.r/max(b.g,.01)))*step(-.5,deita);vec2 q=la&&abs(N.y)>.6?vec2(h.x,h.z*3.):h.xy,qm=deita>.5?q.yx:q,gm=deita>.5?gx.yx:gx,gn=deita>.5?gy.yx:gy;b*=mix(mix(1.,textureGrad(MG,q*1.3,gx*1.3,gy*1.3).r*2.,.35),pow(textureGrad(MT,qm*vec2(1.5,.9),gm*vec2(1.5,.9),gn*vec2(1.5,.9)).r*2.,1.25),ma*.9);
float ao=(1.-.42*exp(-max(h.y-chz,0.)*5.)*(1.-parede))*mix(1.,.62,t/D*(1.-parede));float em=pf.b*(la?0.:1.);
vec3 s=ilumina(b,h,N,mix(.24,.42,ma),fundo>0.&&!la?smP(h).rgb*.8:vec3(0.),ao);s=mix(s,b*(mix(vec3(2.3,1.9,1.35),vec3(1.15),dia)+1.4*b),em);fr=vec4(fim(grade(s)),1.)*am;}
o=fr+cx*(1.-fr.a);}`,
    ],
    // gente e bichos: volume tirado da silhueta
    gente: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec4 rt,gi;uniform float zf;out vec2 u;out vec3 w;void main(){u=vec2(p.x+.5,1.-p.y);w=vec3(mix(rt.xy,rt.zw,vec2(p.x+.5,p.y)),zf);vec2 r=w.xy-gi.xy;float s=sin(gi.z),k=cos(gi.z);w.xy=gi.xy+vec2(r.x*k-r.y*s,r.x*s+r.y*k+r.x*gi.w);gl_Position=M*vec4(w,1.);}`,
      `in vec2 u;in vec3 w;out vec4 o;${COM}uniform sampler2D c;uniform float vol,vej;${GRADE}${LUZ3}${FIM}
float al(vec2 p,float l){return textureLod(c,p,l).a;}
void main(){vec4 a=texture(c,u);if(a.a<.04||(esp>.5&&w.y<.0))discard;vec2 e=1./vec2(textureSize(c,0)),g,d=e*7.;g=vec2(al(u-vec2(d.x,0.),3.)-al(u+vec2(d.x,0.),3.),al(u+vec2(0.,d.y),3.)-al(u-vec2(0.,d.y),3.))*.75;d=e*20.;g+=vec2(al(u-vec2(d.x,0.),4.4)-al(u+vec2(d.x,0.),4.4),al(u+vec2(0.,d.y),4.4)-al(u-vec2(0.,d.y),4.4))*.8;
vec3 N=normalize(vec3(g*vol,.62)),s=mix(bate,amb,.5+.5*N.y)*1.35,rim=vec3(0.);
for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 L=P[i]-w;float d2=dot(L,L);L/=sqrt(d2);vec3 k=C[i]/(d2+.35);float fr=smoothstep(-.75,.35,L.z),df=max(0.,(dot(N,normalize(vec3(L.xy,max(L.z,.12))))+.22)/1.22)*mix(.1,1.,fr);s+=k*df*.33;float r=pow(1.-clamp(N.z,0.,1.),1.35);rim+=k*r*pow(max(0.,dot(normalize(N.xy+1e-4),normalize(L.xy+1e-4))),1.5)*mix(1.25,.25,fr);}
s+=solC*solar(w)*.5;vec3 b=pow(a.rgb/max(a.a,.01),vec3(2.2));vec3 v=b*s+rim*mix(.32*b+.08,.12*b,dia);o=vec4(fim(grade(v))*a.a,a.a)*vej;}`,
    ],
    // o céu: degradê, estrelas, lua ou sol
    ceu: [
      `layout(location=0) in vec2 p;void main(){gl_Position=vec4(p.x*2.,p.y*2.-1.,0.,1.);}`,
      `out vec4 o;${COM}uniform vec3 c0,c1,c2,ast;uniform float yh,t,noi,nub;${FIM}
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec2 q=vec2(gl_FragCoord.x,tela.y-gl_FragCoord.y);if(esp>.5)q.y=2.*yh-q.y;float v=clamp((yh-q.y)/yh,0.,1.);vec3 s=mix(c1,c0,pow(v,.62));s=mix(s,c2,exp(-v*7.)*.75);
float px=tela.x/390.;if(noi>.05){vec2 g=q/(17.*px),c=floor(g);float h=hs(c);if(h>.9){vec2 m=c+.2+.6*vec2(hs(c+3.),hs(c+7.));float d=length(g-m)*17.;s+=vec3(.8,.88,1.)*smoothstep(1.5,.2,d/(.5+h*1.1-.6))*(.55+.45*sin(t*1.7+h*90.))*noi*(1.-nub)*smoothstep(0.,.3,v);}}
if(ast.z>0.){float d=length(q-ast.xy)/ast.z;if(noi>.5){float cr=0.;for(int i=0;i<5;i++){vec2 a=vec2(hs(vec2(float(i),2.)),hs(vec2(float(i),5.)))*1.3-.65;cr+=smoothstep(.28,.1,length((q-ast.xy)/ast.z-a))*.1;}s+=vec3(.42,.5,.85)*exp(-max(d-1.,0.)*.75)*.42;s=mix(s,vec3(1.08,1.08,1.02)-cr,smoothstep(1.03,.95,d));}else{s+=vec3(1.,.82,.5)*exp(-max(d-1.,0.)*.55)*.42;s=mix(s,vec3(1.3,1.22,1.),smoothstep(1.12,.86,d));}}
o=vec4(fim(s),1.);}`,
    ],
    // morros, casario e nuvens: longe demais para ter lado, a névoa separa um plano do outro
    longe: [
      `layout(location=0) in vec2 p;uniform vec4 rp;out vec2 u;void main(){u=vec2(p.x+.5,1.-p.y);gl_Position=vec4(mix(rp.xy,rp.zw,vec2(p.x+.5,p.y)),0.,1.);}`,
      `in vec2 u;out vec4 o;${COM}uniform sampler2D c;uniform vec3 nev,sl;uniform float k,noi,alf;${FIM}
void main(){vec4 a=texture(c,u);if(a.a<.02)discard;vec3 b=a.rgb/max(a.a,.01);float em=smoothstep(.12,.3,b.r-b.b)*smoothstep(.72,.9,b.r)*noi;b=mix(b,(b*.72+.12)*sl,noi);b=mix(b,nev,k);b=mix(b,vec3(1.,.8,.46),em*.95);o=vec4(fim(b)*a.a,a.a)*alf;}`,
    ],
    // estrada: fita que acompanha o relevo; asfalto, faixas, acostamento e margem saem da distância até o eixo
    pista: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec4 fx,al[24],av[24];uniform vec3 ax;uniform vec4 qd;out vec3 w;out float cava;
float alt(vec4 a[24],float x){float i=clamp((x-ax.x)*ax.y,0.,94.99);int k=int(i);float h=a[k>>2][k&3];k++;return mix(h,a[k>>2][k&3],fract(i));}
void main(){float x=mix(fx.x,fx.y,p.x+.5);cava=ax.z>.5?0.:alt(av,x);if(qd.w>0.){w=vec3(x,alt(al,x)+qd.z-(1.-p.y)*qd.w,fx.z);}else{float z=mix(fx.z,fx.w,p.y),q=mix(qd.x,qd.y,p.y);w=vec3(x,alt(al,x)*q+(ax.z>.5?0.:alt(av,x)),z);}gl_Position=M*vec4(w,1.);}`,
      `in vec3 w;in float cava;out vec4 o;${COM}uniform sampler2D A,B,D;uniform vec3 vg,nev,pc,asf;uniform vec4 dz,vao,tun,pt,cr;uniform float umid,temD,areia,noi,nvo,terra;uniform int tipo;${GRADE}${LUZ3}${FIM}
void main(){if(cava<-2.05)discard;float d=(w.z-1.9)/dz.y+dz.x,x=w.x*${UN}+dz.z;vec2 gx=dFdx(w.xz),gy=dFdy(w.xz);float e=max(fwidth(d)*.7,.05);vec3 N0=normalize(cross(dFdx(w),dFdy(w)));if(N0.y<0.)N0=-N0;
vec3 ma=textureGrad(A,w.xz/2.6,gx/2.6,gy/2.6).rgb,mg=textureGrad(B,w.xz/1.7,gx/1.7,gy/1.7).rgb,mg2=textureGrad(B,w.xz/11.,gx/11.,gy/11.).rgb;vec3 b;float br=.12,ao=1.;
if(tipo==1){b=vec3(.62,.6,.56)*(.6+ma.r*.8);vec3 s=ilumina(b,w,vec3(0.,.12,.99),.15,vec3(0.),1.);o=vec4(fim(grade(s)),1.);return;}
float nz=(mg.r-.5)*mix(9.,3.,areia),ac=smoothstep(-60.-e,-60.+e,d+nz*step(d,-50.))*(1.-smoothstep(42.-e,42.+e,d+nz*step(30.,d)));
if(terra>.5){float nt=(mg.r-.5)*7.+(mg2.r-.5)*10.;ac=smoothstep(-36.,-30.,d+nt)*(1.-smoothstep(19.,25.,d+nt));}
vec3 verde=vg*mix(pow(mg.r*2.,1.5),.75+mg.r*.5,areia)*mix(.72+mg2.r*.56,1.,areia);
// tufos claros e terra na beira do asfalto
float bei=exp(-abs(d-46.)*.16)+exp(-abs(d+64.)*.16);verde=mix(verde,vec3(.36,.27,.17)*(.6+ma.r*.8),clamp(bei,0.,1.)*mix(.75,.25,areia)*(1.-terra));
if(pt.z>.5){float k=smoothstep(1.,.93,abs(x-pt.x)/pt.y+(mg.r-.5)*.04)*smoothstep(-190.,-176.,d);verde=mix(verde,pc*(.55+ma.r*.9),k*step(d,-55.));}
if(tun.z>.5){float k=smoothstep(tun.x-90.,tun.x+40.,x)*(1.-smoothstep(tun.y-40.,tun.y+90.,x));verde=mix(verde,vec3(.16,.145,.125)*(.45+ma.r*1.1)*(.7+mg2.r*.6),k);}
verde=mix(verde,vec3(.2,.15,.1)*(.5+ma.r),smoothstep(-.5,-1.7,cava)*.85);
vec3 as=asf*pow(ma.r*2.,1.35);float lado=step(d,-44.)+step(22.,d);as*=mix(1.,1.32,lado);
// trilho mais liso e escuro por onde as rodas passam
as*=1.-.13*(exp(-pow((d-3.)/7.,2.))+exp(-pow((d+27.)/7.,2.)));
float bc=smoothstep(1.1+e,1.1-e,abs(d+44.))+smoothstep(1.4+e,1.4-e,abs(d-22.));float am=smoothstep(1.4+e,1.4-e,abs(d+13.))*step(fract(x/96.),.48);
float son=step(fract(x/18.),.24)*(smoothstep(e,-e,abs(d+50.)-3.)+smoothstep(e,-e,abs(d-28.)-3.))*.45;float gas=.55+.75*ma.r;
as=mix(as,vec3(.86,.84,.78)*gas,clamp(bc,0.,1.)*.9);as=mix(as,vec3(.92,.62,.08)*gas,am*.92);as*=1.-.5*son;
if(terra>.5){as=mix(vec3(.31,.16,.075),vec3(.47,.28,.15),mg2.r)*(.45+ma.r*1.1);as*=1.-.36*(exp(-pow((d-3.)/4.5,2.))+exp(-pow((d+17.)/4.5,2.)));as=mix(as,verde,.6*exp(-pow((d+7.)/3.6,2.))*smoothstep(.35,.62,mg.r));}
b=mix(verde,as,ac);br=mix(.1,mix(ma.b*.5,.9,umid),ac*(1.-terra*.7));
vec2 rl=(textureGrad(A,w.xz/2.6+vec2(.003,0.),gx/2.6,gy/2.6).g-ma.g)*vec2(1.,0.)+(textureGrad(A,w.xz/2.6+vec2(0.,.003),gx/2.6,gy/2.6).g-ma.g)*vec2(0.,1.);vec3 N=normalize(N0+vec3(-rl.x,0.,-rl.y)*mix(1.2,3.,ac)*(1.-umid*.7));
if(temD>.5){vec2 u=vec2(w.x*${UN}-cr.x,${FL}.+d-cr.y)/cr.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 q=texture(D,u);b=mix(b,pow(q.rgb/max(q.a,.01),vec3(2.2)),q.a);br=mix(br,.55,q.a*.5);}}
vec4 sm=smC(w);float co=1.-.62*sm.a;if(tun.z>.5)ao*=mix(1.,.62,smoothstep(tun.x-60.,tun.x+60.,x)*(1.-smoothstep(tun.y-60.,tun.y+60.,x)));
vec3 s=ilumina(b,w,N,clamp(br,0.,.9),sm.rgb*.9,ao)*co;float cs=normalize(olho-w).y;s+=pow(nev,vec3(2.2))*(.03+.9*pow(1.-clamp(cs,0.,1.),4.))*br*umid*ac;
vec3 f=grade(s);float ds=olho.z-w.z;f=mix(f,nev,(1.-exp(-max(ds-16.,0.)/mix(75.,26.,nvo)))*mix(mix(.62,1.,nvo),.55,noi)*(1.-tun.w));o=vec4(fim(f),1.);}`,
    ],
    // sombras: a silhueta projetada pela lâmpada no chão (pl 0) ou na parede (pl 1); tp 3 é o contato
    sombra: [
      `layout(location=0) in vec2 p;uniform vec4 rt;uniform float zf,cx3,pl,tp;uniform vec2 smz;uniform vec3 L;out vec2 u;out float h;void main(){u=vec2(p.x+.5,1.-p.y);h=p.y;vec3 w=vec3(mix(rt.xy,rt.zw,vec2(p.x+.5,p.y)),zf);vec2 g;float k=1.;
if(tp>2.5){if(pl<.5){float lx=(rt.z-rt.x)*.5+.16;g=vec2((rt.x+rt.z)*.5+p.x*2.*lx,zf+(p.y-.5)*2.*L.x);}else g=w.xy+vec2(0.,-.035);}
else if(pl<.5){w.y=max(w.y,0.);k=max(L.y-w.y,.2);g=L.xz*k+(w.xz-L.xz)*L.y;}
else{k=max(L.z-w.z,.12);g=L.xy*k+(w.xy-L.xy)*L.z;}
gl_Position=pl<.5?vec4(((g.x-cx3*k)/12.)*2.,((g.y+smz.x*k)/smz.y)*2.-k,0.,k):vec4(((g.x-cx3*k)/13.)*2.,((g.y+.2*k)/4.4)*2.-k,0.,k);}`,
      `in vec2 u;in float h;out vec4 o;uniform sampler2D c;uniform float tp,pl,forca,des;void main(){float a;if(tp>2.5&&pl<.5){vec2 d=abs(u-.5)*2.;d=smoothstep(vec2(1.),vec2(.45),d);a=d.x*d.y;}else a=smoothstep(.12,.85,textureLod(c,u,tp>2.5?des:mix(1.5,4.6,pl<.5?h:.35)).a)*(pl<.5&&tp<2.5?mix(1.,.5,h):1.);a*=forca;o=tp<.5?vec4(a,0.,0.,0.):tp<1.5?vec4(0.,a,0.,0.):tp<2.5?vec4(0.,0.,a,0.):vec4(0.,0.,0.,a);}`,
    ],
    halo: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec4 q;out vec2 u;void main(){u=vec2(p.x*2.,p.y*2.-1.);gl_Position=M*vec4(q.x+p.x*q.w,q.y+(p.y-.5)*q.w,q.z,1.);}`,
      `in vec2 u;out vec4 o;uniform vec3 k;void main(){float r=length(u);float f=r<.12?mix(1.,.67,r/.12):r<.4?mix(.67,.18,(r-.12)/.28):mix(.18,0.,min(1.,(r-.4)/.6));o=vec4(k*f,0.);}`,
    ],
    // feixe de luz no ar: do abajur para baixo, ou da janela para o chão
    feixe: [
      `layout(location=0) in vec2 p;uniform mat4 M;uniform vec3 a,b,c,d;out vec2 u;void main(){u=vec2(p.x+.5,p.y);vec3 w=mix(mix(a,b,u.x),mix(c,d,u.x),u.y);gl_Position=M*vec4(w,1.);}`,
      `in vec2 u;out vec4 o;uniform vec3 k;uniform float t;void main(){float f=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*pow(1.-u.y,1.25);o=vec4(k*f,0.);}`,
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
  const alvo = (w, h) => {
    const f = gl.createFramebuffer(),
      t = novaTex(w, h, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { f, t, w, h };
  };

  /* ---------- carregar ---------- */
  const MAT = {};
  function material(n) {
    if (MAT[n]) return MAT[n];
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 60, 255]));
    const q = (MAT[n] = { t, ok: 0 }),
      i = new Image();
    i.onload = () => {
      if (!gl || gl.isContextLost()) return;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const x = gl.getExtension('EXT_texture_filter_anisotropic');
      if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 6);
      q.ok = 1;
    };
    i.src = 'mat/' + n + '.webp';
    return q;
  }
  function prepara() {
    if (base) return true;
    if (falhou || !window.WebGL2RenderingContext || location.protocol == 'file:') return false;
    try {
      cvm = $('cvm');
      gl = cvm.getContext('webgl2', {
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
      if (!gl) throw Error('sem WebGL 2');
      cvm.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        falhou = true;
        base = null;
      });
      const b = { pr: {}, nitido: NITIDO.passe(gl) };
      for (const k in FONTE) b.pr[k] = programa(k);
      b.quad = gl.createVertexArray();
      gl.bindVertexArray(b.quad);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, 0, 0.5, 0, -0.5, 1, 0.5, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      b.fita = gl.createVertexArray();
      gl.bindVertexArray(b.fita);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      const fi = [];
      for (let i = 0; i <= 95; i++) fi.push(i / 95 - 0.5, 0, i / 95 - 0.5, 1);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fi), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      b.sc = alvo(640, 420);
      b.sp = alvo(640, 220);
      base = b;
      const nv = NITIDO.niveis(),
        poe = (n) => ({ q: q3, leve, espelho } = nv.niveis[n]),
        CH = 'rockpsi-nivel';
      // começa perto de onde parou da última vez: sem repetir os mesmos engasgos a cada partida
      try {
        const g = localStorage.getItem(CH);
        if (g != null) nv.comeco = cl(+g - 1 || 0, 0, nv.niveis.length - 1);
      } catch {}
      regua = NITIDO.regulador({
        ...nv,
        muda(n) {
          poe(n);
          try {
            if (NITIDO.modo == 'auto') localStorage.setItem(CH, n);
          } catch {}
        },
        desiste: () => (falhou = true),
      });
      if (auto) poe(nv.comeco);
    } catch (e) {
      console.warn('Motor 3D indisponível:', e.message);
      falhou = true;
      return false;
    }
    embrulha();
    return true;
  }

  /* ---------- câmera: sempre de frente, para o toque e os balões continuarem no lugar ---------- */
  const K = { W: 0, H: 0, F: 1, zc: 9, cx: 0, yh: 0 };
  let espT = null, // o reflexo do chão
    telT = null; // a cena, antes de ir para a tela
  // refaz a superfície só quando o tamanho muda
  const cabe = (a, w, h) => {
    if (a && a.w == w && a.h == h) return a;
    if (a) (gl.deleteFramebuffer(a.f), gl.deleteTexture(a.t));
    return alvo(w, h);
  };
  // a nitidez dos desenhos não acompanha a da cena: se acompanhasse, cada troca refaria tudo
  const NIT = () => Math.min(2, devicePixelRatio || 1);
  function mede() {
    const w = W,
      h = H,
      n = Math.min(3, devicePixelRatio || 1),
      q = Math.min(q3, n),
      pw = Math.round(w * n),
      ph = Math.round(h * n);
    if (cvm.width != pw || cvm.height != ph) {
      cvm.width = pw;
      cvm.height = ph;
    }
    telT = cabe(telT, Math.round(w * q), Math.round(h * q));
    if (espelho) espT = cabe(espT, Math.max(8, Math.round(w * q * 0.42)), Math.max(8, Math.round(h * q * 0.42)));
    K.W = w;
    K.H = h;
    K.F = Math.max(h * 0.95, w * 0.86);
    // na moto, a câmera recua junto com ele para o meio da rua
    const zq = !SALA() && P.r ? 3.2 : FAIXA;
    K.fx = K.fx == null || calm || cam < -9e3 ? zq : K.fx + (zq - K.fx) * 0.08;
    const dl = K.F / (KZ * UN);
    K.zc = K.fx + dl;
    // na capa deitada o texto ocupa a esquerda: o centro da lente vai junto com a cena
    K.sx = mode == 'title' ? vitCx() : 0.5;
    K.cx = (cam + vw * K.sx) / UN;
    K.yh = KY + (FL + 9) * KZ - (OLHO * K.F) / dl;
    K.d = NIT();
    // perto da câmera a beirada da sala fica fora do quadro: na beira, ele volta para junto da parede (e das portas)
    // (só com a câmera parada no limite: enquanto ela corre atrás dele, ninguém é empurrado)
    const quieta = Math.abs(cam - (K.ca ?? 1e9)) < 0.3;
    K.ca = cam;
    if (quieta && mode == 'walk' && !P.r && !P.sit && !P.ato && !D && !E) {
      const m = 24 * KZ,
        dx = S.x / UN - K.cx,
        lim = dx < 0 ? m : w - m,
        px = (z) => w * K.sx + (K.F / (K.zc - FAIXA - z)) * dx,
        fora = (z) => (dx < 0 ? px(z) < lim : px(z) > lim);
      if (P.z3 > 0 && fora(P.z3)) P.z3 = cl(K.zc - FAIXA - (K.F * dx) / (lim - w * K.sx), 0, P.z3);
      if (fora(P.z3 || 0)) S.x = (K.cx + ((lim - w * K.sx) * (K.zc - FAIXA - (P.z3 || 0))) / K.F) * UN;
    }
  }
  function matriz(s = 1) {
    const { W: w, H: h, F, zc, cx, yh } = K,
      a = (2 * F) / w,
      b = (2 * F) / h,
      k = 1 - (2 * yh) / h;
    // colunas x, y, z, 1
    const j = 2 * K.sx - 1;
    return new Float32Array([a, 0, 0, 0, 0, b * s, 0, 0, -j, -k, 0, -1, j * zc - a * cx, k * zc - b * OLHO, 0, zc]);
  }
  const SMZ = () => (G.pista ? [7, 15] : [0.2, 8.2]);
  const usa3 = (n) => {
      const p = base.pr[n];
      gl.useProgram(p.p);
      return p.u;
    },
    tx3 = (u, n, i, t) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u(n), i);
    };

  /* ---------- luzes da cena ---------- */
  const LP = new Float32Array(NL * 3),
    LC = new Float32Array(NL * 3);
  let CL = null; // clima do quadro
  function luzes(ce) {
    const n = nightK(S.t),
      L = LUGAR[CENA()] || {},
      l = [],
      jan = [],
      halos = [];
    for (const g of ce.luzes) {
      const x = g.x / UN;
      if (g.jan) {
        const y1 = (FL - g.y) / UN,
          y0 = (FL - g.y - g.h) / UN;
        jan.push([x, y0, x + g.w / UN, y1]);
        // claridade do céu entrando pela janela
        l.push({
          p: [x + g.w / UN / 2, (y0 + y1) / 2, 0.75],
          c: n > 0.5 ? [0.5, 0.9, 2.0] : chuva() ? [2.4, 3, 3.4] : [4.6, 4.9, 4.8],
          f: 0.7,
        });
        continue;
      }
      const pend = g.g && g.g.tp == 'lamp',
        z = g.z ?? (pend ? 1.24 : g.g && g.g.zf ? g.g.zf + 0.12 : 0.42),
        y = (FL - g.y) / UN,
        cor = hexL(g.cor),
        m = Math.max(...cor, 0.05);
      if (!g.so)
        halos.push([
          x,
          y + (pend ? 0.02 : 0),
          z + 0.05,
          (g.r / UN) * (pend ? 1.5 : 1.7),
          g.cor,
          g.a * (pend ? 0.75 : 0.62),
        ]);
      if (g.r < 34) continue;
      const f = Math.min(
        L.fora ? 12 : 99,
        (pend ? 36 : L.fora ? 22 : 19) * (0.4 + 0.6 * n) * g.a * Math.pow(g.r / 100, 1.2),
      );
      l.push({ p: [x, y - (pend ? 0.05 : 0), z], c: cor.map((v) => (v / m) * f), f: f / 6, pend });
    }
    for (let [x, y, z, r, v, b, h] of L.extra || []) {
      if (L.soNoite) ((r *= n), (v *= n), (b *= n));
      l.push({ p: [x / UN, y, z], c: [r, v, b], f: Math.max(r, v, b) / 6, ex: 1 });
      if (h) halos.push([x / UN, y, z, h[0], h[1], h[2] * (L.soNoite ? n : 1)]);
    }
    if (L.fora) {
      // sol (ou lua): tão longe que a luz chega paralela; no fim da tarde ele desce e esquenta
      const h = cl((S.t - 420) / 700, 0, 1),
        ba = cl((S.t - 900) / 200, 0, 1),
        p = n > 0.5 ? [K.cx - 26, 60, 52] : [K.cx + 46 - 92 * h, 62 - 34 * ba, 46],
        d2 = (p[0] - K.cx) ** 2 + p[1] ** 2 + p[2] ** 2,
        f = chuva() ? 0.35 : 1,
        dg = Math.abs(n - 0.5) * 2; // no anoitecer, um apaga antes de o outro acender
      l.push({
        p,
        c: (n > 0.5 ? [0.32, 0.46, 1.15] : [4.7, 4.25 - 1.5 * ba, 3.4 - 2.2 * ba]).map((v) => v * d2 * f * dg),
        f: 1e6,
      });
    }
    // cores vindas de quem olha: uma quente de um lado, uma fria do outro, para o rosto nunca apagar
    const cx = K.cx;
    const dia3 = 1 - n;
    const fixas = [
      { p: [cx - 2.2, 2.6, K.fx + 4.5], c: [11, 6.4, 3.6].map((v) => v * (0.62 + dia3 * 0.5)) },
      { p: [cx + 2.6, 2.9, K.fx + 4.7], c: [2.4, 3.6, 8.2].map((v) => v * (0.85 + dia3 * 0.35)) },
    ];
    // as três que fazem sombra: as mais fortes perto do meio da tela
    const peso = (q) => (q.f > 1e5 ? 1e6 : q.f * Math.exp(-Math.pow((q.p[0] - cx) / 2.6, 2)));
    l.sort((a, b) => peso(b) - peso(a));
    const som3 = l.slice(0, 3);
    const l2 = [
      ...som3,
      ...l
        .slice(3)
        .filter((q) => q.f > 1e5 || Math.abs(q.p[0] - cx) < 7)
        .slice(0, leve ? 2 : NL - 5),
    ];
    while (l2.length < 3) l2.push({ p: [cx, 9, 3], c: [0, 0, 0], nula: 1 });
    l2.push(...fixas);
    LP.fill(0);
    LC.fill(0);
    l2.forEach((q, i) => {
      LP.set(q.p, i * 3);
      LC.set(q.c, i * 3);
    });
    // dentro do túnel, o sol não entra
    const breu = (G.pista && G.pista.breu) || 0;
    if (breu)
      l2.forEach((q, i) => {
        if (q.f > 1e5) for (let j = 0; j < 3; j++) LC[i * 3 + j] *= 1 - breu;
      });
    const fo = L.fora,
      mix3 = (a, b) => a.map((v, i) => v * n + b[i] * dia3),
      ch = chuva() ? 0.8 : 1;
    CL = {
      dia: dia3,
      n: l2.length,
      som3: som3.map((q) => (q.nula ? null : q.p)),
      jan: jan.sort((a, b) => Math.abs(a[0] - cx) - Math.abs(b[0] - cx)).slice(0, 4),
      halos,
      amb: mix3(
        L.amb || (fo ? [0.12, 0.15, 0.36] : [0.13, 0.15, 0.29]),
        (L.ambD || (fo ? [0.36, 0.45, 0.62] : [0.6, 0.62, 0.68])).map((v) => v * ch),
      ),
      bate: mix3(
        L.bate || (fo ? [0.09, 0.075, 0.15] : [0.1, 0.075, 0.12]),
        (L.bateD || (fo ? [0.27, 0.24, 0.24] : [0.42, 0.38, 0.36])).map((v) => v * ch),
      ),
      sol: [-0.42, 0.72, -0.56],
      solC: chuva() ? [0, 0, 0] : [5.2, 4.3, 2.9].map((v) => v * cl(dia3 * 1.2 - 0.2, 0, 1)),
    };
  }
  function comuns(u, esp, w, h, luz3) {
    gl.uniform1f(u('dia'), CL.dia);
    gl.uniform1f(u('esp'), esp);
    gl.uniform2f(u('tela'), w, h);
    gl.uniform3f(u('tinta'), 1, 1, 1);
    gl.uniform3f(u('olho'), K.cx, esp ? OLHO : OLHO, K.zc);
    if (!luz3) return;
    gl.uniform3fv(u('P'), LP);
    gl.uniform3fv(u('C'), LC);
    gl.uniform1i(u('nl'), CL.n);
    gl.uniform3fv(u('amb'), CL.amb);
    gl.uniform3fv(u('bate'), CL.bate);
    gl.uniform1i(u('nj'), CL.jan.length);
    if (CL.jan.length) gl.uniform4fv(u('jan'), CL.jan.flat());
    gl.uniform3fv(u('sol'), CL.sol);
    gl.uniform3fv(u('solC'), CL.solC);
    gl.uniform1f(u('cx3'), K.cx);
    gl.uniform2fv(u('smz'), SMZ());
    tx3(u, 'SC', 0, base.sc.t);
    tx3(u, 'SP', 1, base.sp.t);
  }
  const quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  function planos(M, esp, w, h, ce) {
    const u = usa3('plano'),
      s = ce.sala,
      L = LUGAR[CENA()] || {},
      lg = s.larg / UN,
      alto = L.alto || 3.2,
      mt = (v, pd) => [...(v || pd)];
    comuns(u, esp, w, h, 1);
    gl.uniformMatrix4fv(u('M'), false, M);
    const pa = mt(L.par, ['reboco', 3.6, 0.32, 0.5]),
      pb = mt(L.base, ['lambri', 1.2, 0.9, 0.7]),
      ch = mt(L.chao, [
        { xadrez: 'marmore', taco: 'tabua', tabua: 'tabua', ladrilho: 'ladrilho', cimento: 'cimento' }[s.tipo] ||
          'tabua',
        s.tipo == 'ladrilho' ? 2 : 1.5,
        1,
        0.9,
      ]),
      poe = (n, a, t) => {
        gl.uniform4f(u(n), a[1], a[2], a[3], a[0] == 'reboco' ? 0.45 : 1.5);
        tx3(u, t, 2 + (t == 'B'), material(a[0]).t);
      },
      cor = (n, k) => gl.uniform3fv(u(n), hexL(k)),
      face = (t, o, a, b) => {
        gl.uniform1i(u('tipo'), t);
        gl.uniform3fv(u('o'), o);
        gl.uniform3fv(u('u'), a);
        gl.uniform3fv(u('v'), b);
        quad();
      },
      zc = K.zc - 0.3;
    gl.uniform1f(u('hb'), L.hb ?? 0.868);
    gl.uniform1f(u('alto'), alto);
    gl.uniform1f(u('larg'), lg);
    gl.uniform1f(u('temE'), 0);
    gl.uniform1f(u('temD'), 0);
    gl.uniform1f(u('xad'), s.xad || 0);
    gl.uniform3fv(u('cx2'), hexL(s.escuro || '#33383f'));
    poe('ma', pa, 'A');
    poe('mb', pb, 'B');
    cor('ca', pa[4] || s.par);
    cor('cb', pb[4] || s.base);
    cor('ct', L.tr || s.tr);
    tx3(u, 'D', 4, material('reboco').t);
    tx3(u, 'E', 5, espT && !esp ? espT.t : material('reboco').t);
    gl.bindVertexArray(base.quad);
    face(0, [0, 0, 0], [lg, 0, 0], [0, alto, 0]);
    face(3, [0, 0, 0], [0, 0, zc], [0, alto, 0]);
    face(3, [lg, 0, 0], [0, 0, zc], [0, alto, 0]);
    gl.uniform1f(u('hb'), 0);
    poe('ma', L.forro || ['reboco', 4.2, 0.22, 0.3], 'A');
    cor('ca', L.teto || clareia(s.par));
    face(2, [0, alto, 0], [lg, 0, 0], [0, 0, zc]);
    if (esp) return;
    poe('ma', ch, 'A');
    cor('ca', ch[4] || s.chao);
    gl.uniform1f(u('temE'), espelho && espT ? 1 : 0);
    // dentro de casa o piso só brilha; espelhado mesmo, só o do pub
    gl.uniform1f(u('refl'), L.refl ?? 0.36);
    gl.uniform1f(u('temD'), 0);
    const f = ce.chao.f;
    if (f && f.C) {
      gl.uniform1f(u('temD'), 1);
      gl.uniform4f(u('cr'), f.x0, f.y0, f.W0, f.H0);
      tx3(u, 'D', 4, f.C);
    }
    face(1, [0, 0, 0], [lg, 0, 0], [0, 0, zc]);
  }
  function fora3(M, esp, w, h, ce) {
    // céu primeiro, depois as camadas distantes na ordem em que a cena as pinta
    let u = usa3('ceu');
    const n = 1 - CL.dia,
      ch = chuva(),
      S0 = (k, n0) => hex(k).map((v, i) => v * (1 - n) + n0[i] * n),
      [a, b] = sky(S.t),
      azul = (k, z, f) => {
        const q = hex(k);
        return (
          '#' +
          q
            .map((v, i) =>
              Math.round((v * (1 - f) + z[i] * f) * 255)
                .toString(16)
                .padStart(2, '0'),
            )
            .join('')
        );
      },
      tarde = 1 - cl((S.t - 880) / 130, 0, 1),
      c0 = S0(ch ? a : azul(a, [0.16, 0.5, 0.88], 0.5 * tarde), ch ? [0.07, 0.085, 0.15] : [0.05, 0.075, 0.25]),
      c1 = S0(ch ? b : azul(b, [0.8, 0.92, 1], 0.35 * tarde), ch ? [0.13, 0.15, 0.23] : [0.17, 0.18, 0.46]),
      c2 = S0(b, ch ? [0.18, 0.18, 0.24] : [0.42, 0.27, 0.5]),
      esc = w / K.W;
    if (G.ceu) for (const [i, q] of [c0, c1, c2].entries()) q.splice(0, 3, ...G.ceu[0][i]);
    CL.c1 = c1;
    comuns(u, esp, w, h);
    gl.uniform3fv(u('c0'), c0);
    gl.uniform3fv(u('c1'), c1);
    gl.uniform3fv(u('c2'), c2);
    gl.uniform1f(u('yh'), K.yh * esc);
    gl.uniform1f(u('t'), T % 600);
    gl.uniform1f(u('noi'), G.ceu ? G.ceu[1] : n);
    gl.uniform1f(u('nub'), ch && !G.ceu ? 1 : 0);
    const as = ce.astro;
    gl.uniform3f(
      u('ast'),
      as ? (as[0] - cam) * KZ * esc : 0,
      as ? Math.max(70, (as[1] * KZ + KY) * (K.W < K.H && !as[2] ? 0.8 : 1)) * esc : 0,
      as ? 21 * KZ * esc * (as[2] || 1) : 0,
    );
    gl.bindVertexArray(base.quad);
    quad();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    u = usa3('longe');
    comuns(u, esp, w, h);
    gl.uniform1f(u('noi'), n);
    gl.uniform3f(u('sl'), 0.24, 0.3, 0.66);
    // a linha do chão lá no fundo: onde a calçada encontra as fachadas
    const es = KZ * 0.86,
      y0 = K.yh + (OLHO * K.F) / (K.zc + 2.4);
    for (const q of [...ce.itens, ...ce.cartas]) {
      if ((q.tp != 'longe' && q.tp != 'nuvem') || !q.f || !q.f.C) continue;
      const f = q.f,
        dx = q.k ? (cam + (G.pista ? G.pista.ox : 0)) * q.k - (G.pista ? G.pista.ox : 0) : 0,
        nv = q.tp == 'nuvem',
        z = nv ? KZ : es,
        px = (x) => ((K.W * K.sx + (x - cam - vw * K.sx) * z) / K.W) * 2 - 1,
        py = (y) => {
          let r = nv ? KY + y * KZ : q.lin ? K.yh + (y - q.lin) * z : y0 + (y - FL) * z;
          if (esp) r = 2 * K.yh - r;
          return 1 - (r / K.H) * 2;
        },
        m =
          q.nev != null
            ? q.nev
            : /^morro-1/.test(q.nome)
              ? 0.62
              : /^morro0/.test(q.nome)
                ? 0.42
                : /^morro1/.test(q.nome)
                  ? 0.26
                  : /M?0_/.test(q.nome)
                    ? 0.3
                    : nv
                      ? 0.12
                      : 0.1;
      tx3(u, 'c', 2, f.C);
      gl.uniform3fv(u('nev'), nv ? c1 : c2.map((v, i) => v * 0.6 + c1[i] * 0.4));
      gl.uniform1f(u('k'), m);
      gl.uniform1f(u('alf'), q.alf ?? 1);
      gl.uniform4f(u('rp'), px(f.x0 + dx), py(f.y0 + f.H0), px(f.x0 + f.W0 + dx), py(f.y0));
      quad();
    }
    gl.disable(gl.BLEND);
    // calçada, meio-fio e rua
    u = usa3('plano');
    comuns(u, esp, w, h, 1);
    gl.uniformMatrix4fv(u('M'), false, M);
    if (G.pista) return pista3(M, w, h, ce, n, c1, c2);
    const L = LUGAR[CENA()],
      x0 = K.cx - 16,
      poe = (a) => {
        gl.uniform4f(u('ma'), a[1], a[2], a[3], 1.5);
        gl.uniform3fv(u('ca'), hexL(a[4]));
        tx3(u, 'A', 2, material(a[0]).t);
      },
      face = (t, o, a, b) => {
        gl.uniform1i(u('tipo'), t);
        gl.uniform3fv(u('o'), o);
        gl.uniform3fv(u('u'), a);
        gl.uniform3fv(u('v'), b);
        quad();
      };
    if (esp || L.vazio) return;
    gl.uniform1f(u('hb'), 0);
    gl.uniform1f(u('alto'), 99);
    gl.uniform1f(u('larg'), 1e4);
    gl.uniform1f(u('umid'), L.seco ? 0 : ch ? 1 : 0.78 * n);
    gl.uniform3fv(u('ct'), hexL('#d8cfbe'));
    tx3(u, 'B', 3, material(ch || n > 0.2 ? 'cimento' : 'pedra').t);
    tx3(u, 'E', 5, espT ? espT.t : material('reboco').t);
    gl.uniform1f(u('refl'), L.refl ?? (L.plano ? 0.5 : 1));
    gl.uniform1f(u('temE'), espelho && espT && (ch || n > 0.05) ? 1 : 0);
    const f = ce.chao.f;
    gl.uniform1f(u('temD'), f && f.C ? 1 : 0);
    tx3(u, 'D', 4, f && f.C ? f.C : material('reboco').t);
    if (f && f.C) gl.uniform4f(u('cr'), f.x0, f.y0, f.W0, f.H0);
    if (L.quintal) {
      poe(L.quintal);
      gl.uniform1f(u('agua'), -1);
      face(4, [x0, 0, -7], [32, 0, 0], [0, 0, 6.8]);
    }
    const zq = L.quintal ? -0.2 : (L.z0 ?? -7);
    poe(L.calc);
    gl.uniform1f(u('agua'), L.plano ? -1 : 0);
    face(4, [x0, 0, zq], [32, 0, 0], [0, 0, L.plano ? K.zc - 0.3 - zq : 2.64 - zq]);
    gl.uniform1f(u('agua'), 0);
    const pisa = (p) => {
      const L2 = p.mar ? 0.9 : p.liso ? -1 : 0;
      poe(p.m);
      gl.uniform1f(u('agua'), L2);
      if (p.orla) {
        gl.uniform3f(u('orla'), p.orla[0], p.orla[1], 0);
        gl.uniform3fv(u('raso'), hexL(p.raso || p.m[4]));
      }
      if (p.oval) gl.uniform4f(u('ov'), (p.x + p.w / 2) / UN, (p.z0 + p.z1) / 2, p.w / 2 / UN, (p.z1 - p.z0) / 2);
      face(4, [p.x / UN, 0.002, p.z0], [p.w / UN, 0, 0], [0, 0, p.z1 - p.z0]);
      if (p.oval) gl.uniform4f(u('ov'), 0, 0, 0, 0);
      if (p.orla) gl.uniform3f(u('orla'), 0, 0, 0);
      gl.uniform1f(u('agua'), 0);
    };
    gl.uniform1f(u('tt'), T % 600);
    for (const p of ce.pisos) if (p.z1 < 2.7) pisa(p);
    if (L.rua && !L.plano) {
      poe(L.rua);
      face(5, [x0, -0.14, 2.64], [32, 0, 0], [0, 0.14, 0]);
      face(6, [x0, -0.14, 2.64], [32, 0, 0], [0, 0, K.zc - 3]);
    }
    for (const p of ce.pisos) if (p.z1 > 2.7) pisa(p);
  }
  // estrada: água embaixo, depois as fitas de chão, do horizonte até a câmera
  function pista3(M, w, h, ce, n, c1, c2) {
    const p = G.pista,
      nev = c2.map((v, i) => v * 0.6 + c1[i] * 0.4),
      xa = K.cx - 30,
      n4 = 96;
    let u = usa3('plano');
    if (p.agua.length) {
      gl.uniform1f(u('hb'), 0);
      gl.uniform1f(u('alto'), 99);
      gl.uniform1f(u('larg'), 1e4);
      gl.uniform1f(u('umid'), 0);
      gl.uniform3f(u('ct'), 1, 1, 1);
      gl.uniform1f(u('temE'), 0);
      gl.uniform1f(u('temD'), 0);
      gl.uniform4f(u('ov'), 0, 0, 0, 0);
      gl.uniform1f(u('tt'), T % 600);
      gl.uniform1f(u('agua'), 0.9);
      tx3(u, 'A', 2, material('cimento').t);
      tx3(u, 'B', 3, material('cimento').t);
      tx3(u, 'D', 4, material('cimento').t);
      tx3(u, 'E', 5, material('cimento').t);
      gl.uniform4f(u('ma'), 2, 1, 1, 1);
      gl.bindVertexArray(base.quad);
      for (const a of p.agua) {
        gl.uniform3fv(u('ca'), hexL(a.cor));
        gl.uniform1i(u('tipo'), 4);
        gl.uniform3f(u('o'), a.x0 / UN, a.y, a.z0);
        gl.uniform3f(u('u'), (a.x1 - a.x0) / UN, 0, 0);
        gl.uniform3f(u('v'), 0, 0, a.z1 - a.z0);
        quad();
      }
      gl.uniform1f(u('agua'), 0);
    }
    u = usa3('pista');
    comuns(u, 0, w, h, 1);
    gl.uniformMatrix4fv(u('M'), false, M);
    const al = new Float32Array(n4),
      av = new Float32Array(n4);
    for (let i = 0; i < n4; i++) {
      const x = (xa + (i * 60) / 95) * UN;
      al[i] = p.h(x);
      av[i] = p.hv(x);
    }
    gl.uniform4fv(u('al'), al);
    gl.uniform4fv(u('av'), av);
    tx3(u, 'A', 2, material('asfalto').t);
    tx3(u, 'B', 3, material('grama').t);
    const f = ce.chao.f;
    gl.uniform1f(u('temD'), f && f.C ? 1 : 0);
    tx3(u, 'D', 4, f && f.C ? f.C : material('reboco').t);
    if (f && f.C) gl.uniform4f(u('cr'), f.x0, f.y0, f.W0, f.H0);
    gl.uniform3fv(u('vg'), hexL(p.vg));
    gl.uniform3fv(u('pc'), hexL(p.pc || '#8a8a88'));
    gl.uniform3fv(u('asf'), hexL('#5a5d66'));
    gl.uniform3fv(u('nev'), nev);
    gl.uniform4f(u('dz'), p.d0, p.dk, p.ox, 0);
    gl.uniform4f(u('tun'), p.tun ? p.tun[0] : 0, p.tun ? p.tun[1] : 0, p.tun ? 1 : 0, p.breu || 0);
    gl.uniform4f(u('pt'), ...(p.patio || [0, 1]), p.patio ? 1 : 0, 0);
    gl.uniform1f(u('umid'), chuva() && !p.breu ? 1 : 0);
    gl.uniform1f(u('areia'), p.areia || 0);
    gl.uniform1f(u('terra'), p.terra || 0);
    gl.uniform1f(u('noi'), n);
    gl.uniform1f(u('nvo'), p.nevoa || 0);
    gl.uniform1i(u('tipo'), 0);
    gl.bindVertexArray(base.fita);
    const fita = (z0, z1, q0, q1, road, lg = 30) => {
        gl.uniform4f(u('fx'), K.cx - lg, K.cx + lg, z0, z1);
        gl.uniform3f(u('ax'), xa, 95 / 60, road);
        gl.uniform4f(u('qd'), q0, q1, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 192);
      },
      { za, zb } = p,
      zf = p.zmar ?? -170,
      cam3 = K.zc - 0.4;
    if (zf < -40) fita(zf, -40, 0, 0.1, 0, 160);
    if (zf < -14) fita(Math.max(zf, -40), -14, 0.1, 0.55, 0, 70);
    if (za > -14) fita(Math.max(zf, -14), za, 0.55, 1, 0);
    fita(zb, cam3, 1, 1, 0);
    fita(za, zb, 1, 1, 1);
    if (p.ponte) {
      // a beirada de concreto da ponte, vista de frente
      gl.uniform1i(u('tipo'), 1);
      const a = Math.max(p.ponte[0] / UN, K.cx - 30),
        b = Math.min(p.ponte[1] / UN, K.cx + 30);
      if (a < b) {
        gl.uniform4f(u('fx'), a, b, zb, zb);
        gl.uniform3f(u('ax'), xa, 95 / 60, 1);
        gl.uniform4f(u('qd'), 0, 0, 0, 0.62);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 192);
      }
    }
    gl.bindVertexArray(base.quad);
  }
  const clareia = (k) => {
    const v = hex(k).map((q) => Math.round((q * 0.55 + 0.42) * 255));
    return '#' + v.map((q) => q.toString(16).padStart(2, '0')).join('');
  };
  // retângulo da folha em metros: x0, y0 (embaixo), x1, y1
  const ret = (q) => {
    if (q.pronta) {
      const f = q.f,
        e = q.esc || 1,
        b = (FL - q.y) / UN;
      return [
        (q.x + f.x0 * e) / UN,
        b + ((FL - f.y0 - f.H0) * e) / UN,
        (q.x + (f.x0 + f.W0) * e) / UN,
        b + ((FL - f.y0) * e) / UN,
      ];
    }
    const f = q.f,
      // quem está na rua pisa um degrau abaixo da calçada
      yr =
        (q.yb ?? (q.eh && q.y >= FL - 16 ? q.y : FL)) -
        (!SALA() && !LUGAR[CENA()].plano && q.eh && q.z > 2.6 ? 0.14 * UN : 0);
    if (q.nome == 'carro') {
      const e = 0.86,
        l = (v) => (q.x + (v - q.x) * e) / UN,
        b = -0.14;
      return [l(f.x0), b + ((q.y - f.y0 - f.H0) * e) / UN, l(f.x0 + f.W0), b + ((q.y - f.y0) * e) / UN];
    }
    return [f.x0 / UN, (yr - f.y0 - f.H0) / UN, (f.x0 + f.W0) / UN, (yr - f.y0) / UN];
  };
  function cartas(M, esp, w, h, ordem) {
    let atual = '',
      u;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const uma = (q, parte) => {
      if (!q.f || !q.f.C || q.longe) return;
      const pr = q.eh ? 'gente' : 'peca';
      if (pr != atual) {
        u = usa3((atual = pr));
        comuns(u, esp, w, h, 1);
        gl.uniformMatrix4fv(u('M'), false, M);
        if (pr == 'gente') gl.uniform1f(u('vol'), 1.25);
        else {
          tx3(u, 'MT', 4, material('veio').t);
          tx3(u, 'MG', 5, material('reboco').t);
        }
      }
      tx3(u, 'c', 2, q.f.C);
      gl.uniform4fv(u('rt'), q.rt);
      if (q.eh) {
        gl.uniform1f(u('zf'), q.z);
        // ônibus e carro na frente dele ficam translúcidos: ninguém perde o Téo de vista
        const hx3 = (CENA() == 'estrada' ? V.x : S.x) / UN,
          tapa =
            (q.nome == 'carro' || q.tapa) &&
            q.z > K.fx &&
            CENA() == 'estrada' &&
            q.rt[0] < hx3 + 0.5 &&
            q.rt[2] > hx3 - 0.5;
        q.f.vej = (q.f.vej ?? 1) + ((tapa ? 0.32 : 1) - (q.f.vej ?? 1)) * 0.12;
        gl.uniform1f(u('vej'), q.f.vej);
        gl.uniform4f(u('gi'), (q.x || 0) / UN, (FL - (q.pronta ? q.y : FL)) / UN, q.gira || 0, q.inc || 0);
      }
      if (!q.eh) {
        tx3(u, 'Pf', 3, q.f.P);
        gl.uniform1f(u('chz'), q.gh || 0);
        gl.uniform2f(u('ic'), (q.xm ?? q.x ?? 0) / UN, q.pronta ? q.inc || 0 : 0);
        gl.uniform1f(u('zf'), q.zf);
        gl.uniform1f(u('D'), q.d);
        gl.uniform1f(u('parede'), q.pe || q.tp == 'lamp' ? 0 : 1);
        gl.uniform1f(u('fundo'), q.fundo || 0);
        if (q.fundo) {
          gl.uniform4fv(u('corpo'), q.corpo);
          gl.uniform3fv(u('cor3'), q.cor3);
        }
        gl.uniform2fv(u('lim'), q.lim || [-1e4, 1e4]);
        gl.uniform1f(u('parte'), parte);
        gl.uniform1f(u('deita'), q.tp == 'janela' ? -1 : q.f.W0 > q.f.H0 * 0.85 ? 1 : 0);
      }
      quad();
    };
    // casas lado a lado: primeiro o corpo de todas, do mais longe do centro para o mais perto, depois as fachadas.
    // assim a lateral de uma nunca passa na frente da fachada da vizinha
    const meioX = (q) => Math.abs((q.rt[0] + q.rt[2]) / 2 - K.cx);
    let zc = null;
    for (const q of ordem) {
      if (!(q.fundo && q.tp == 'predio')) {
        uma(q, 0);
        continue;
      }
      if (zc == null || q.zf > zc + 0.6) {
        zc = q.zf;
        ordem
          .filter((o) => o.fundo && o.tp == 'predio' && o.zf >= zc && o.zf <= zc + 0.6)
          .sort((a, b) => meioX(b) - meioX(a))
          .forEach((o) => uma(o, 1));
      }
      uma(q, 2);
    }
    gl.disable(gl.BLEND);
  }
  function sombras(ordem) {
    const u = usa3('sombra');
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(base.quad);
    gl.uniform1f(u('cx3'), K.cx);
    gl.uniform2fv(u('smz'), SMZ());
    const PT = !!G.pista;
    for (const pl of [0, 1]) {
      const a = pl ? base.sp : base.sc;
      gl.bindFramebuffer(gl.FRAMEBUFFER, a.f);
      gl.viewport(0, 0, a.w, a.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u('pl'), pl);
      if (pl && PT) continue; // na estrada não há parede para receber sombra
      for (const q of ordem) {
        if (!q.f || !q.f.C || q.tp == 'janela' || q.longe || q.tp == 'predio' || q.semS) continue;
        const gh = q.gh || 0,
          rt = gh ? [q.rt[0], q.rt[1] - gh, q.rt[2], q.rt[3] - gh] : q.rt;
        const pe = q.eh || q.pe,
          zm = q.eh ? q.z : q.zf - q.d * 0.5;
        tx3(u, 'c', 2, q.f.C);
        gl.uniform4fv(u('rt'), rt);
        if (pe || q.tp == 'lamp' || pl) {
          gl.uniform1f(u('forca'), 1);
          CL.som3.forEach((l, i) => {
            if (!l || (q.tp == 'lamp' && Math.abs(l[0] - (q.x || 0) / UN) < 0.4)) return;
            // colada na lâmpada, a sombra explode
            if (Math.hypot((rt[0] + rt[2]) / 2 - l[0], zm - l[2]) < 0.16 && rt[3] > l[1] - 0.3) return;
            if (pl && l[2] - zm < 0.1) return;
            gl.uniform1f(u('tp'), i);
            gl.uniform3fv(u('L'), l);
            for (const z of q.eh || q.d < 0.2 ? [zm] : [q.zf, q.zf - q.d]) {
              gl.uniform1f(u('zf'), Math.max(PT ? -30 : 0.01, z));
              quad();
            }
          });
        }
        gl.uniform1f(u('tp'), 3);
        if (!pl && pe && rt[1] < 0.12) {
          gl.uniform1f(u('forca'), q.eh ? 0.8 : 0.9);
          gl.uniform1f(u('zf'), q.eh ? q.z : q.zf - q.d / 2);
          gl.uniform3f(u('L'), q.eh ? 0.22 : q.d / 2 + 0.14, 0, 0);
          if (q.eh) {
            const m = (q.rt[0] + q.rt[2]) / 2,
              l = q.tp == 'bicho' ? (q.rt[2] - q.rt[0]) * 0.36 : 0.16;
            gl.uniform4f(u('rt'), m - l, 0, m + l, 1);
          }
          quad();
        } else if (pl && zm < 0.7) {
          gl.uniform1f(u('forca'), 0.9 * (1 - zm));
          gl.uniform1f(u('des'), zm < 0.15 ? 3 : 5);
          gl.uniform1f(u('zf'), 0);
          quad();
        }
      }
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function brilhos(M) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(base.quad);
    let u = usa3('halo');
    gl.uniformMatrix4fv(u('M'), false, M);
    for (const [x, y, z, s, k, i] of CL.halos) {
      if (Math.abs(x - K.cx) > 7) continue;
      const q = hex(k),
        v = i * (0.35 + 0.65 * (1 - CL.dia));
      gl.uniform4f(u('q'), x, y, z, s);
      gl.uniform3f(u('k'), q[0] * v, q[1] * v, q[2] * v);
      quad();
    }
    if (G.fachos.length) {
      u = usa3('feixe');
      gl.uniformMatrix4fv(u('M'), false, M);
      for (const f of G.fachos) {
        const q = hex(f.cor),
          y1 = (FL - f.y) / UN,
          y0 = (FL - f.yb) / UN,
          v = f.k * 1.9;
        gl.uniform3f(u('a'), (f.x - 3) / UN, y1, f.z);
        gl.uniform3f(u('b'), (f.x + 3) / UN, y1, f.z);
        gl.uniform3f(u('c'), (f.xb - f.meia) / UN, y0, f.zb);
        gl.uniform3f(u('d'), (f.xb + f.meia) / UN, y0, f.zb);
        gl.uniform3f(u('k'), q[0] * v, q[1] * v, q[2] * v);
        quad();
      }
    }
    if (CL.solC[0] > 0.3) {
      // o sol atravessando a sala, da janela até o chão
      u = usa3('feixe');
      gl.uniformMatrix4fv(u('M'), false, M);
      const s = CL.sol,
        k = CL.solC[0] * 0.022;
      for (const j of CL.jan) {
        const ch = (x, y) => [x - (s[0] * y) / s[1], 0, (-s[2] * y) / s[1]];
        gl.uniform3f(u('a'), j[0], (j[1] + j[3]) / 2, 0.02);
        gl.uniform3f(u('b'), j[2], (j[1] + j[3]) / 2, 0.02);
        gl.uniform3fv(u('c'), ch(j[0], j[1]));
        gl.uniform3fv(u('d'), ch(j[2], j[1]));
        gl.uniform3f(u('k'), k, k * 0.86, k * 0.6);
        quad();
      }
    }
    gl.disable(gl.BLEND);
  }

  /* ---------- um quadro ---------- */
  let ordemU = [];
  function pinta() {
    mede();
    qdr++;
    feitas = 0;
    feitasG = 0;
    NK = nightK(S.t);
    const ce = monta(),
      FO = !SALA(),
      // na estrada a lente abre com a velocidade: a nitidez das peças fica fixa, para não refazer tudo
      E = cl((G.pista && CENA() == 'estrada' ? sk * 0.85 : KZ) * K.d * 0.96, 1.4, 3),
      nk = nightK(S.t);
    if (!ce.sala && !FO) return false;
    const sc = S.sc + ':',
      conta = {};
    ce.itens.forEach((q) => {
      const n =
        q.tp == 'longe' || q.tp == 'nuvem'
          ? q.nome
          : `${q.nome || q.tp || (q.pe ? 'pe' : 'pa')}${q.pd ?? ''}_${Math.round(q.bb[0] / 24)}_${Math.round(q.bb[1] / 24)}`;
      conta[n] = (conta[n] || 0) + 1;
      folha(q, sc + n + '#' + conta[n], E, nk);
    });
    for (const q of ce.cartas) folha(q, 'K' + q.ch, E * (q.nit || 1), nk);
    const ch = ce.chao;
    if (ch.ops.length) {
      const l = ch.ops.filter((o) => !sombra2d(o));
      if (l.length) {
        ch.ops = l;
        ch.d = 0.1;
        ch.tp = 'bicho';
        for (const o of l) junta(ch.bb, o.bb);
        if (!G.pista)
          ch.bb = [
            Math.max(ch.bb[0], FO ? cam - vw * 0.3 : 0),
            Math.max(ch.bb[1], FL - 6),
            Math.min(ch.bb[2], FO ? cam + vw * 1.3 : ce.sala.larg),
            Math.min(ch.bb[3], FL + (FO ? 170 : 76)),
          ];
        folha(ch, sc + 'chao', E, 0);
      }
    }
    // o Téo primeiro: a folha dele nunca espera; os outros, por ordem de quem está há mais tempo parado
    for (const q of ce.gente) {
      const n = q.k || q.nome;
      conta[n] = (conta[n] || 0) + 1;
      q.ch = sc + (q.tp == 'gente' ? 'g' : 'b') + n + conta[n];
      q.vez = n == 'teo' || n == 'casa' ? -1 : (FOL.get(q.ch) || 0).prox || 0;
    }
    for (const q of [...ce.gente].sort((a, b) => a.vez - b.vez))
      q.tp == 'gente' ? folhaGente(q, q.ch) : folha(Object.assign(q, { d: 0.1 }), q.ch, E, 0);
    if (qdr % 120 == 0) limpa();
    const ordem = [...ce.itens, ...ce.gente, ...ce.cartas].filter((q) => q.f && q.f.C);
    for (const q of ordem) {
      q.rt = ret(q);
      q.longe = q.tp == 'longe' || q.tp == 'nuvem';
    }
    const chz = (q) => (q.eh ? q.z : q.tp == 'predio' ? Math.min(0, q.zf - 0.62) : q.zf - (q.pe ? q.d * 0.5 : 0));
    ordem.sort((a, b) => chz(a) - chz(b));
    ordemU = ordem;
    luzes(ce);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    sombras(ordem);
    // na rua seca de dia e na estrada, nada reflete: nem se pinta o reflexo
    if (espelho && !(LUGAR[CENA()] || {}).vazio && (!FO || (!G.pista && (chuva() || CL.dia < 0.95)))) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, espT.f);
      gl.viewport(0, 0, espT.w, espT.h);
      // abaixo do rodapé nada é desenhado: sem limpar, sobrava ali um pedaço do lugar anterior
      gl.clearColor(0.05, 0.04, 0.07, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const M = matriz(-1);
      (FO ? fora3 : planos)(M, 1, espT.w, espT.h, ce);
      cartas(M, 1, espT.w, espT.h, ordem);
    }
    const { f, t, w, h } = telT;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.viewport(0, 0, w, h);
    // tudo vai ser pintado de novo: o celular não precisa buscar o quadro anterior na memória
    gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
    const M = matriz();
    (FO ? fora3 : planos)(M, 0, w, h, ce);
    cartas(M, 0, w, h, ordem);
    brilhos(M);
    // e daí para a tela, no tamanho exato dela
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cvm.width, cvm.height);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(base.quad);
    base.nitido(t, w, h, cl(0.45 + (cvm.width / w - 1) * 0.8, 0.45, 0.9));
    return true;
  }

  /* ---------- ligar e desligar ---------- */
  let larga = 0;
  const folga = (v) => {
    if (!!larga == !!v) return;
    const d = v ? vw * 0.2 : -larga;
    cam -= d;
    vw += 2 * d;
    larga = v ? d : 0;
  };
  let jyVe = null,
    piVe = false,
    ui = false;
  let FT = null,
    hReal = null;
  const NOME = {
    home: 'Em casa',
    caps: 'CAPS',
    cafe: 'Café do Pedrinho',
    padaria: 'Padaria Aurora',
    discos: 'Discos Lado B',
    cultura: 'Casa da Cultura',
    boteco: 'Bar do Russo',
    bar: 'Queens Pub',
    cafeserra: 'Café da Serra',
    matriz: 'Matriz',
    pousada: 'Pousada Bougainville',
    street: 'Três Corações',
    praca: 'Centro',
    feira: 'Feira livre',
    parada: 'Beira da estrada',
    estrada: 'Na estrada',
    mirante: 'Mirante',
    praia: 'Praia',
    avenida: 'Av. Rei Pelé',
  };
  const M3 = {
    foto: 0,
    // direcional: para os lados é o andar de sempre
    get lado() {
      return ui && mode == 'walk' && Math.abs(C3.dir.x) > 0.34 ? Math.sign(C3.dir.x) : 0;
    },
    // para cima e para baixo, ele se afasta ou chega mais perto da parede; quando vai fazer alguma coisa, volta à linha
    anda(dt) {
      if (!on) return;
      // montado, quem anda é a moto: o direcional só vale para os lados
      if (P.r || P.sit) return void (P.z3 = 0);
      const vaiZ = (P.ato && P.ato.z3) || 0;
      if (vaiZ) {
        P.z3 = (P.z3 || 0) + (vaiZ - (P.z3 || 0)) * Math.min(1, dt * 5);
        return;
      }
      const dy = P.ato || MENU ? 0 : Math.abs(C3.dir.y) > 0.3 ? C3.dir.y : C3.tec.d - C3.tec.u,
        z0 = P.z3 || 0;
      if (dy && !P.alvo) P.z3 = cl(z0 + dy * dt * 1.7, -0.2, 1.7);
      else if (P.ato || MENU || P.alvo || mode != 'walk')
        P.z3 = Math.abs(z0) < 0.02 ? 0 : z0 - Math.sign(z0) * Math.min(Math.abs(z0), dt * 3.6);
      const d = Math.abs(P.z3 - z0);
      if (d > 0.001 && !P.mv) {
        P.mv = true;
        P.w += d * 5.6;
      }
    },
    // de um ponto do desenho para onde ele aparece na tela, contando a distância (nas mesmas medidas do desenho)
    leva(x, y, quem) {
      if (!on || !K.F) return [x, y];
      let z = 0.45,
        ch = FL;
      if (quem) {
        const k = quem == 'eu' ? 'teo' : quem.k || quem,
          e = ordemU.find(
            (q) =>
              q.eh &&
              (q.k == k || q.nome == k || (k == 'teo' && q.k == 'casa')) &&
              (k == 'teo' || Math.abs(q.x - x) < 90),
          );
        z = e ? e.z : K.fx;
        ch = e && e.y >= FL - 16 ? e.y : FL + 9;
      }
      const e = K.F / (K.zc - z);
      return [cam + (K.W * K.sx + e * (x / UN - K.cx)) / KZ, (K.yh - e * ((ch - y) / UN - OLHO) - KY) / KZ];
    },
    // onde um ponto a uma distância z aparece, nas medidas do desenho (para o que vai no papel de cima)
    tela(x, y, z) {
      const e = K.F / (K.zc - z);
      return [
        cam + (K.W * K.sx + e * (x / UN - K.cx)) / KZ,
        (K.yh - e * ((FL - y) / UN - OLHO) - KY) / KZ,
        e / (KZ * UN),
      ];
    },
    // tem algum objeto do cenário na frente deste trecho, mais perto da câmera que z?
    tapado: (a, b, z) =>
      ordemU.some(
        (q) => !q.eh && q.pe && q.zf - (q.d || 0) / 2 > z + 0.05 && q.bb[0] < b && q.bb[2] > a && q.bb[1] < FL - 40,
      ),
    // quanto de rua cabe na tela a essa distância, para cada lado do centro
    meia: (z) => (K.F ? ((K.W / 2 / K.F) * (K.zc - z) + 0.4) * UN : vw),
    // a altura do teto, nas medidas do desenho
    teto: () => FL - ((LUGAR[CENA()] || {}).alto || 3.2) * UN,
    LUGAR,
    get on() {
      return on;
    },
    // chamado antes de a cena desenhar: devolve se este lugar vai pelo motor novo
    abre() {
      // o painel novo vale para o passeio inteiro; a cena em 3D, para os lugares que já foram montados
      const naTV = typeof TV == 'undefined' || TV || TX, // o modo TV carrega por último
        pode = !naTV && !C3.on && C3.quer && !falhou && prepara(),
        u = pode && mode != 'title' && !D && !E,
        v = pode && !!LUGAR[CENA()],
        pi = u && naPista();
      if (pi != piVe) $('game').classList.toggle('pista', (piVe = pi));
      if (u != ui || (u && !C3.on && $('c3ui').hidden)) {
        ui = u;
        $('game').classList.toggle('m3', ui);
        if (ui || !C3.on) $('c3ui').hidden = !ui;
        if (ui) C3.retrato();
        else {
          $('c3jy').hidden = false;
          jyVe = true;
        }
      }
      if (v != on) {
        on = v;
        if (cvm) cvm.hidden = !on;
        P.z3 = 0;
        if (!on && base) limpa(1);
      }
      if (ui) {
        C3.topo(NOME[CENA()] || '');
        const jy = mode == 'walk' && !MENU && !pi;
        if (jy != jyVe) $('c3jy').hidden = !(jyVe = jy);
      }
      if (hReal != null) ((S.t = hReal), (hReal = null));
      if (!on) return false;
      // no sonho é sempre fim de tarde; a hora de verdade volta quando o quadro fecha
      if (D) ((hReal = S.t), (S.t = 1046));
      G.zera();
      NK = nightK(S.t);
      G.dens = cl((CENA() == 'estrada' ? sk * 0.85 : KZ) * NIT() * 0.96, 1.4, 3);
      R.liso = true;
      c = G;
      folga(1);
      return true;
    },
    // daqui em diante, o que for desenhado vai por cima de tudo, no papel de sempre
    capa() {
      if (!on) return;
      c = real;
      folga(0);
    },
    cena() {
      if (!on) return;
      c = G;
      folga(1);
    },
    // terminou de gravar: monta e ilumina
    fecha(bruto) {
      c = real;
      folga(0);
      R.liso = false;
      try {
        pinta();
        if (FT) {
          const k = FT;
          FT = null;
          k(cvm);
        }
      } catch (e) {
        console.warn('Motor 3D parou:', e.message);
        falhou = true;
        cvm.hidden = true;
        return;
      } finally {
        if (hReal != null) ((S.t = hReal), (hReal = null));
      }
      if (auto) regua.quadro(bruto, CENA());
    },
    // chão diferente num trecho: água, asfalto de outra rua, grama
    piso: (o) => G.pisos.push({ ...o, x: o.x + G.m[4] }),
    sala: (o) => (G.sala = o),
    // um vão aberto na parede, por onde o sol entra
    vao: (x, y, w, h) => G.luzes.push({ jan: 1, x: x + G.m[4], y: y + G.m[5], w, h }),
    // céu inventado: três cores (alto, meio, horizonte), quanto de estrela e a lua grande
    ceu: (cs, noi, lua) => ((G.ceu = [cs.map(hex), noi]), (G.astro = lua)),
    lua: (x, y) => (G.astro = [x, y, 0.78]),
    // luz sem lâmpada desenhada: (x, y) do desenho, alcance, cor, força e distância da parede
    luz: (x, y, r, cor, a, z) => G.luzes.push({ x: x + G.m[4], y, r, cor, a, z, so: 1 }),
    brilho: (x, y, r, cor, a, z) => G.luzes.push({ x: x + G.m[4], y, r, cor, a, z }),
    pista: (o) => (G.pista = o),
    cru(f) {
      G.cru = 1;
      try {
        f();
      } finally {
        G.cru = 0;
      }
    },
    /* carta: peça desenhada uma vez na origem (0, FL) e reaproveitada em qualquer lugar.
       ch: chave do desenho; x, y: onde pisa; z: distância; tp: 'bicho' (chapa com volume), 'peca' (com espessura) ou 'longe' */
    carta(o, f) {
      let g = o.vivo ? null : GUARDA.get(o.ch);
      if (!g) {
        const v = [G.m, G.st, G.grupo, G.luzes, G.pilha, G.lista];
        G.m = [1, 0, 0, 1, 0, 0];
        G.st = NADA;
        G.pilha = [];
        G.luzes = [];
        G.lista = [];
        G.grupo = { ops: [] };
        try {
          M3.cru(f);
        } finally {
          const bb = [1e9, 1e9, -1e9, -1e9],
            ops = G.grupo.ops.filter((q) => !sombra2d(q));
          for (const q of ops) junta(bb, q.bb);
          if (o.tp == 'longe') bb[3] = Math.min(bb[3], o.lin + 40);
          if (o.corta) ((bb[0] = Math.max(bb[0], o.corta[0])), (bb[2] = Math.min(bb[2], o.corta[1])));
          g = { ops, bb, luz: G.luzes };
          [G.m, G.st, G.grupo, G.luzes, G.pilha, G.lista] = v;
        }
        if (!o.vivo) {
          if (GUARDA.size > 420) for (const [k, q] of GUARDA) if (q.u < qdr - 600) GUARDA.delete(k);
          GUARDA.set(o.ch, g);
        }
      }
      g.u = qdr;
      const e = o.esc || 1,
        x = o.x + (o.tp == 'longe' ? 0 : G.m[4]),
        y = o.y ?? FL;
      for (const l of g.luz)
        if (!l.jan)
          G.luzes.push({ ...l, x: x + l.x * e, y: y + (l.y - FL) * e, r: l.r * e, z: l.z ?? o.z + 0.3, g: null });
      if (!g.ops.length || !(g.bb[2] > g.bb[0] && g.bb[3] > g.bb[1])) return;
      const eh = o.tp == 'bicho';
      G.cartas.push({
        d: 0.1,
        ...o,
        x,
        y,
        ops: g.ops,
        bb: g.bb,
        pronta: 1,
        eh,
        zf: o.z,
        n: 0,
        k: o.k,
        nome: o.nome || o.ch,
      });
    },
    grupo: (o, f) => comGrupo({ tp: 'fixa', sol: 1, pe: 0, ...o }, f),
    // refletor: um facho colorido de (x, y) até (xb, yb), a luz dele em quem está embaixo e nada mais
    facho(x, y, xb, yb, meia, cor, k, z, zb) {
      const m = G.m;
      x += m[4];
      xb += m[4];
      G.fachos.push({ x, y, xb, yb, meia, cor, k, z, zb });
      // a luz vem do alto e da frente, para pegar o corpo todo sem estourar o rosto de quem está embaixo
      G.luzes.push({ x: xb * 0.8 + x * 0.2, y: yb - 118, r: 130, cor, a: k * 1.55, z: zb + 1.35, so: 1 });
    },
    firme(q, e = 1) {
      auto = false;
      q3 = q;
      espelho = e;
    },
    // entrega a próxima imagem da cena a quem pediu (o fundo desfocado das conversas)
    foto: (f) => (FT = f),
    // quem está em cena: nome, x, altura do chão, tamanho, distância e se está sentado
    gentes: () =>
      ordemU.filter((q) => q.tp == 'gente').map((q) => [q.k, q.x, q.y - FL, q.s, +q.z.toFixed(2), q.o.sit ? 1 : 0]),
    estado: () => ({
      on,
      falhou,
      q3,
      espelho,
      leve,
      nivel: regua && regua.nivel,
      med: regua && Math.round(regua.med),
      folhas: FOL.size,
      pecas: ordemU.map((q) => [
        q.nome || q.k || q.tp || (q.pe ? 'pe' : 'pa'),
        ...q.bb.map(Math.round),
        +(q.eh ? q.z : q.zf).toFixed(2),
        +(q.d || 0).toFixed(2),
      ]),
      vivas: [...FOL].filter(([, f]) => f.vezes > 1).map(([k, f]) => [k, f.vezes, Math.round(f.px / 1000)]),
      mat: Object.keys(MAT).filter((k) => MAT[k].ok),
    }),
  };
  // com a tela inicial parada, já deixa os programas prontos: a primeira cena entra sem engasgo
  addEventListener('load', () =>
    setTimeout(() => {
      if (typeof TV != 'undefined' && !TV && !TX && C3.quer && prepara())
        for (const m of ['reboco', 'lambri', 'tabua', 'cimento', 'mosaico', 'asfalto', 'veio', 'pedra']) material(m);
    }, 900),
  );
  return M3;
})();
