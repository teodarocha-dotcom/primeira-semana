// Corpo e rosto das pessoas (vista de três quartos): formas, roupa, mãos, cabelo, expressão e poses.
// A cabeça e o tronco não se deformam, então ficam guardados prontos numa imagem e só os membros são desenhados a cada quadro.
'use strict';
const CORPO = (() => {
  const CAM = new Map(),
    d2 = (s) => {
      let p = CAM.get(s);
      if (!p) {
        CAM.set(s, (p = new Path2D(s)));
        p.s = s; // o motor 3D mede o traçado pelo texto
      }
      return p;
    };
  // preenche e/ou contorna um traçado SVG guardado
  const V = (g, f, d, st, lw) => {
    const p = d2(d);
    if (f) {
      g.fillStyle = f;
      g.fill(p);
    }
    if (st) {
      g.strokeStyle = st;
      g.lineWidth = lw;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.stroke(p);
    }
  };
  const quente = (c, k = 0.26) => mix(c, '#5e2430', k), // sombra da pele: puxa para o quente, não para o cinza
    frio = (c, k = 0.26) => mix(c, '#141226', k),
    luz = (c, k = 0.16) => mix(c, '#fff4e2', k);

  /* ---------- quem é quem: corpo, sapato e traços do rosto ---------- */
  const FEM = new Set(
      'lurdes bia dani cida helo day turB capV capD bandaV sonia nair iara lu cris neide kid sil maryjene marta beata p1 p3 bandaM3'.split(
        ' ',
      ),
    ),
    // traços próprios: nz nariz, qx queixo, ol olho, so sobrancelha, ca cabeça
    TRACO = {
      teo: { nz: 1.05, so: 1.25, iris: '#3b2416' },
      casa: { nz: 1.05, so: 1.25, iris: '#3b2416' },
      pij: { nz: 1.05, so: 1.25, iris: '#3b2416' },
      day: { nz: 0.82, iris: '#1d120e', cil: 1, lab: '#d43a6c' },
      kaikin: { nz: 1.12, qx: 1.12, so: 1.2 },
      anthrax: { nz: 1.15, qx: 1.05 },
      maryjene: { nz: 0.88, iris: '#4a6a58', cil: 1, lab: '#b2404e' },
      vinci: { nz: 1.12, iris: '#5a4a3a' },
      sil: { nz: 0.95, iris: '#1d120e', cil: 1 },
      lurdes: { nz: 1.05 },
      rafael: { nz: 0.95, iris: '#4a5a3a' },
      bia: { nz: 0.85, iris: '#4a7a5a', cil: 1 },
      marcos: { nz: 1.12, qx: 1.08 },
      joaquim: { nz: 1.25 },
      dani: { nz: 0.95, cil: 1 },
      iara: { nz: 1, cil: 1, lab: '#8f3038' },
      cris: { nz: 0.95, iris: '#4f6f86', cil: 1, lab: '#a83a52' },
      lu: { nz: 0.88, iris: '#4f7f86', cil: 1, lab: '#a83a62' },
      nair: { nz: 0.95, cil: 1 },
      pedrinho: { nz: 1.08 },
      russo: { nz: 1.2, iris: '#5f86a0', qx: 1.1 },
      seu: { nz: 1.2 },
      neide: { nz: 1.02 },
      kid: { nz: 0.62 },
      kid2: { nz: 0.62 },
    },
    CRIANCA = new Set(['kid', 'kid2']);
  const FORMAS = {};
  function forma(k, L) {
    if (FORMAS[k]) return FORMAS[k];
    const fem = FEM.has(k),
      kid = CRIANCA.has(k),
      velho = !!L.velho,
      m = L.gordo ? 1.2 : L.magro ? 0.86 : L.cheia ? 1.2 : velho && !fem ? 1.05 : 1;
    const F = {
      fem,
      kid,
      velho,
      magro: L.magro,
      tr: TRACO[k] || {},
      // meio-larguras do tronco: ombro de trás e da frente, peito, cintura e quadril (trás/frente)
      os: (fem ? -10 : -11.8) * m,
      of: (fem ? 7.8 : 9.4) * m,
      px: (fem ? 11 : 10.6) * m + (L.cheia ? 1.4 : L.gordo ? 1.6 : 0),
      py: fem ? -17.2 : -19.6,
      ct: (fem ? (L.cheia ? -9.4 : -7.6) : L.gordo ? -10.8 : -9.8) * m,
      cf: (fem ? (L.cheia ? 11.4 : 7) : L.gordo ? 15.4 : velho ? 11.2 : 9.2) * m,
      qt: (fem ? -10.4 : -9.9) * m,
      qf: (fem ? 9.2 : L.gordo ? 11 : 9.3) * m,
      coxa: (fem ? 5.7 : 5.5) * (L.magro ? 0.84 : L.cheia || L.gordo ? 1.2 : 1),
      braco: (fem ? 0.88 : 1) * (L.magro ? 0.86 : L.cheia || L.gordo ? 1.14 : 1) * (kid ? 0.9 : 1),
      cab: kid ? 1.04 : fem ? 0.8 : 0.82,
      sap: L.salto ? 'salto' : L.lona ? 'lona' : velho || L.ct == 'tatico' ? 'couro' : 'tenis',
    };
    if (kid) {
      F.os *= 0.86;
      F.of *= 0.86;
      F.px = 8.8;
      F.ct = -8;
      F.cf = 7.8;
      F.qt = -8.4;
      F.qf = 7.8;
    }
    return (FORMAS[k] = F);
  }

  /* ---------- imagens guardadas ---------- */
  const SPR = new Map();
  function guarda(g, id, x, y, w, h, faz) {
    const m = g.getTransform ? g.getTransform() : { a: 2, b: 0 },
      e = Math.min(7, Math.max(1, Math.ceil(Math.hypot(m.a, m.b) * 4.4) / 4)),
      key = id + '@' + e;
    let s = SPR.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = Math.ceil(w * e);
      s.height = Math.ceil(h * e);
      const q = s.getContext('2d');
      q.scale(e, e);
      q.translate(-x, -y);
      faz(q);
      if (SPR.size > 170) {
        let n = 60;
        for (const kk of SPR.keys()) {
          SPR.delete(kk);
          if (!--n) break;
        }
      }
      s.k3 = id;
      SPR.set(key, s);
    }
    g.drawImage(s, x, y, w, h);
  }

  /* ---------- membros: braço e perna que afinam, com junta arredondada ---------- */
  function membro(g, x0, y0, x1, y1, x2, y2, w0, w1, w2, f, kb = 1, inch = 0) {
    let ax = x1 - x0,
      ay = y1 - y0,
      bx = x2 - x1,
      by = y2 - y1;
    const al = Math.hypot(ax, ay) || 1,
      bl = Math.hypot(bx, by) || 1;
    ax /= al;
    ay /= al;
    bx /= bl;
    by /= bl;
    let mx = -ay - by,
      my = ax + bx;
    const ml = Math.hypot(mx, my);
    if (ml < 0.3) {
      mx = -ay;
      my = ax;
    } else {
      mx /= ml;
      my /= ml;
    }
    const lado = (s, q, volta) => {
      // s: lado da normal; q: largura desse lado
      const a0x = x0 - ay * w0 * q * s,
        a0y = y0 + ax * w0 * q * s,
        mdx = (x0 + x1) / 2 - ay * ((w0 + w1) / 2 + inch) * q * s,
        mdy = (y0 + y1) / 2 + ax * ((w0 + w1) / 2 + inch) * q * s,
        r = Math.min(4, al * 0.3, bl * 0.3),
        e1x = x1 - ax * r - ay * w1 * q * s,
        e1y = y1 - ay * r + ax * w1 * q * s,
        jx = x1 + mx * w1 * 1.05 * q * s,
        jy = y1 + my * w1 * 1.05 * q * s,
        e2x = x1 + bx * r - by * w1 * q * s,
        e2y = y1 + by * r + bx * w1 * q * s,
        ndx = x1 + bx * bl * 0.4 - by * ((w1 + w2) / 2 + inch) * q * s,
        ndy = y1 + by * bl * 0.4 + bx * ((w1 + w2) / 2 + inch) * q * s,
        fx = x2 - by * w2 * q * s,
        fy = y2 + bx * w2 * q * s;
      if (!volta) {
        g.moveTo(a0x, a0y);
        g.quadraticCurveTo(mdx, mdy, e1x, e1y);
        g.quadraticCurveTo(jx, jy, e2x, e2y);
        g.quadraticCurveTo(ndx, ndy, fx, fy);
      } else {
        g.lineTo(fx, fy);
        g.quadraticCurveTo(ndx, ndy, e2x, e2y);
        g.quadraticCurveTo(jx, jy, e1x, e1y);
        g.quadraticCurveTo(mdx, mdy, a0x, a0y);
      }
    };
    g.fillStyle = f;
    g.beginPath();
    lado(1, kb, 0);
    lado(-1, 1, 1);
    // topo arredondado (ombro ou quadril)
    g.quadraticCurveTo(x0 - ax * w0 * 1.25, y0 - ay * w0 * 1.25, x0 - ay * w0 * kb, y0 + ax * w0 * kb);
    g.closePath();
    g.fill();
  }

  /* ---------- mãos ---------- */
  // no eixo do antebraço: x para a ponta dos dedos, y negativo para o lado do polegar
  function mao(g, x, y, a, tipo, sk, esc, unha) {
    const so = quente(sk, 0.34);
    g.save();
    g.translate(x, y);
    g.rotate(a);
    if (esc != 1) g.scale(esc, esc);
    if (tipo == 'punho') {
      V(g, sk, 'M -1 -2 Q 1.6 -3.1 4.2 -2.7 Q 6.4 -2.1 6.3 .2 Q 6.2 2.6 3.8 2.9 Q 1 3 -1 2 Z');
      V(g, 0, 'M 4.6 -1.3 L 6 -1.2 M 4.5 .2 L 6.2 .2 M 4.2 1.6 L 5.7 1.5', so, 0.5);
      V(g, luz(sk, 0.1), 'M 1 -2.6 Q 3.4 -3.7 5 -2.4 Q 5.2 -1.2 3.8 -1.1 Q 2.2 -1.2 1 -1.6 Z', so, 0.35);
    } else if (tipo == 'aberta') {
      V(g, sk, 'M -1 -1.8 Q 1.5 -2.6 3.6 -2.2 L 3.9 2.2 Q 1.4 2.6 -1 1.9 Z');
      V(g, 0, 'M 3.2 -1.6 L 7.4 -2.5 M 3.5 -.4 L 8.1 -.6 M 3.5 .8 L 7.7 1.3 M 3 1.7 L 6.4 2.8', sk, 1.55);
      V(g, 0, 'M .9 -1.6 Q 2 -3.8 3.5 -4.6', sk, 1.8);
      V(g, 0, 'M 1.4 .9 Q 2.4 .4 3.2 -.6', so, 0.45);
    } else if (tipo == 'plana') {
      // pousada em cima da coxa ou da mesa
      V(g, sk, 'M -1 -1.9 Q 2 -2.7 4.6 -2 Q 7.4 -1.1 8 .1 Q 7.4 1.2 5 1.5 Q 2 2.2 -1 1.9 Z');
      V(g, 0, 'M 4.4 -.6 L 7 -.1 M 4.2 .5 L 6.6 .8', so, 0.45);
    } else {
      // solta ao lado do corpo: dedos juntos, um pouco dobrados, polegar para a frente
      V(g, sk, 'M -1 -1.9 Q 1.4 -2.7 3.8 -2.3 Q 6.2 -1.9 7.6 -.6 Q 8.3 .6 7 1.3 Q 5 2.3 2.6 2.3 Q .6 2.3 -1 1.8 Z');
      V(g, 0, 'M 4.3 .1 L 7 .1 M 4.1 1.1 L 6.2 1.2', so, 0.45);
      V(g, 0, 'M 1.3 -1.6 Q 2.9 -2.9 5 -2.2', luz(sk, 0.08), 1.6);
      V(g, 0, 'M 2 -1.1 Q 3.4 -1.7 4.8 -1.3', so, 0.4);
    }
    if (unha)
      V(
        g,
        0,
        tipo == 'aberta'
          ? 'M 7.4 -2.5 l .5 -.1 M 8.1 -.6 l .5 0 M 7.7 1.3 l .5 .1 M 6.4 2.8 l .4 .2'
          : tipo == 'punho'
            ? 'M 6 -1.3 L 6 1.6'
            : 'M 7.3 -.4 L 7 1',
        unha,
        1,
      );
    g.restore();
  }

  /* ---------- sapatos: origem no tornozelo, sola em y = 4.8 ---------- */
  function sapato(g, tipo, c, longe) {
    const cs = frio(c, 0.3),
      sola = tipo == 'couro' ? frio(c, 0.5) : longe ? '#d8d0c2' : '#f4eee2';
    if (tipo == 'lona') {
      V(
        g,
        longe ? cs : c,
        'M -4.6 -4.6 L 2.8 -4.6 Q 3.4 -1.6 5 -.4 L 9 1 Q 10.8 1.9 10.8 3.6 L -4.9 3.6 Q -5.3 -.6 -4.6 -4.6 Z',
      );
      V(g, sola, 'M 6.6 .5 Q 10.4 .8 11.2 3.6 L 6.5 3.6 Q 6.9 1.8 6.6 .5 Z');
      V(g, sola, 'M -5.2 3 L 11.3 3 Q 11.6 4.8 10.6 4.8 L -4.6 4.8 Q -5.4 4.6 -5.2 3 Z');
      V(g, 0, 'M 1 -3.6 L 3.4 -3.2 M 1.5 -2 L 4.1 -1.6 M 2.4 -.5 L 5 0 M 3.8 .7 L 6 1', '#f4eee2', 0.75);
      V(g, 0, 'M -4.8 3.9 L 11 3.9', '#1b1a1f55', 0.4);
      return;
    }
    if (tipo == 'salto') {
      V(
        g,
        longe ? cs : c,
        'M -4.4 -2.6 Q -2.6 -1.4 -1.4 .4 Q 2.4 .6 5 2 Q 8.8 2.4 10.8 4 Q 10.8 4.8 9.6 4.8 L 4.6 4.8 Q 1.4 3.4 -2.2 2 L -3.2 4.8 L -4.4 4.8 Q -4.8 1 -4.4 -2.6 Z',
      );
      V(g, 0, 'M 4.8 2.4 Q 8 2.8 9.8 3.8', '#ffffff66', 0.6);
      return;
    }
    if (tipo == 'couro') {
      V(
        g,
        longe ? cs : c,
        'M -4.7 -1.8 Q -1 -.8 2.6 -2 Q 4.4 0 8.2 .8 Q 11.4 1.7 11.2 3.6 L -5 3.6 Q -5.3 .6 -4.7 -1.8 Z',
      );
      V(g, sola, 'M -5.1 3.3 L 11.4 3.3 Q 11.4 4.8 10.4 4.8 L -.4 4.8 L -.8 4.2 L -1.4 4.8 L -5 4.8 Z');
      V(g, 0, 'M 7 1 Q 6.8 2.4 7.4 3.2', '#00000055', 0.6);
      V(g, 0, 'M -3 -.2 Q 1 .7 3.4 -.4', '#ffffff2e', 0.7);
      return;
    }
    V(
      g,
      longe ? cs : c,
      'M -4.8 -2 Q -1.2 -.6 2.4 -2.4 Q 4.2 -.2 7.8 .4 Q 11.3 1.2 11.4 3.4 L -5.2 3.4 Q -5.5 .4 -4.8 -2 Z',
    );
    V(g, longe ? cs : luz(c, 0.14), 'M -4.9 .2 Q -2 .4 -1 3.2 L -5.1 3.2 Z');
    V(g, 0, 'M 3 -1.3 L 5 .4 M 4.4 -.8 L 6.2 .7', luz(c, 0.62), 0.75);
    V(g, sola, 'M -5.4 2.9 Q 3 3.5 11.5 2.7 Q 12.1 4.8 10.6 4.8 L -4.5 4.8 Q -5.8 4.6 -5.4 2.9 Z');
    V(g, 0, 'M -5 4.1 L 11.4 4', '#00000022', 0.45);
  }

  /* ---------- tronco: origem no quadril ---------- */
  const N = (v) => +v.toFixed(2);
  function contorno(F, ex = 0) {
    const e = (v) => N(v + (v < 0 ? -ex : ex)),
      { os, of, px, py, ct, cf, qt, qf } = F;
    return `M -3.9 -31.2 Q ${e(os + 2)} -30.4 ${e(os)} -25 Q ${e(os - 0.7)} -17 ${e(ct)} -10 Q ${e(ct - 0.5)} -4 ${e(qt)} 3 Q 0 5.6 ${e(qf)} 3 Q ${e(cf + 0.5)} -4 ${e(cf)} -10 Q ${e(px + 0.6)} ${N(py + 5)} ${e(px)} ${N(py)} Q ${e(of + 1.6)} -28.6 5.6 -31 Q 1.4 -28.4 -3.9 -31.2 Z`;
  }
  function tronco(g, k, L, F, sent) {
    const c = L.c,
      c2 = L.c2 || c,
      cs = frio(c, 0.24),
      cl1 = luz(c, 0.13),
      sk = L.s,
      ss = quente(sk, 0.3),
      ct = L.ct,
      corpo = contorno(F);
    // capuz e gola que ficam atrás do pescoço
    if (ct == 'moletom') V(g, cs, 'M -11 -25 Q -13 -34 -6 -36 Q 1 -36.6 5 -31 L 2 -26 Z');
    if (ct == 'puf') V(g, frio(c, 0.4), 'M -8.6 -29 Q -9.4 -36.6 -4.4 -37.4 Q 2 -36.8 6.6 -33 L 5 -27 Z');
    // pescoço, com a sombra do queixo
    const nu = F.fem ? 0.6 : F.magro ? 0.2 : -0.4;
    V(g, sk, `M -4.6 -29 Q ${N(-3.2 + nu)} -32 ${N(-3.4 + nu)} -41.6 L 5.2 -38 Q 5 -32 6.6 -29.4 Q 2 -25.6 -4.6 -29 Z`);
    V(g, ss, `M ${N(-3.4 + nu)} -41.6 L 5.2 -38 Q 5 -33.4 5.8 -31.2 Q 1.6 -31.6 ${N(-3.2 + nu)} -37 Z`);
    if (!F.fem && !F.kid) V(g, 0, 'M 4.4 -34 Q 5.7 -33 5 -31.6', quente(sk, 0.42), 0.6);
    V(g, c, corpo);
    g.save();
    g.clip(d2(corpo));
    if (ct == 'puf') {
      // casaco acolchoado: gomos com volume, costura funda e brilho no alto de cada um
      R(g, 2.6, -32, 7.6, 40, 0, L.c2);
      V(g, frio(L.c2, 0.3), 'M 2.6 -32 L 5 -32 L 3.8 8 L 2.6 8 Z');
      V(g, c, 'M -16 -33 L 1.4 -31.4 Q 4.4 -24 4 -14 L 3.6 8 L -16 8 Z');
      V(g, c, 'M 16 -33 L 8.4 -31 Q 9.6 -22 9 -12 L 8.6 8 L 16 8 Z');
      for (let i = 0; i < 6; i++) {
        const y = -29.4 + i * 6.1;
        V(g, 0, `M -14 ${N(y + 0.6)} Q -5 ${N(y + 2.6)} 3.9 ${N(y + 1)}`, frio(c, 0.42), 1.1);
        V(g, 0, `M -11.6 ${N(y + 2.3)} Q -5 ${N(y + 4)} 2.6 ${N(y + 2.7)}`, luz(c, 0.24), 1);
        V(g, 0, `M 9 ${N(y + 1)} L 14 ${N(y + 0.4)}`, frio(c, 0.42), 1.1);
        V(g, 0, `M 9.4 ${N(y + 2.7)} L 13 ${N(y + 2.1)}`, luz(c, 0.24), 1);
      }
      V(g, 0, 'M 4 -28 Q 4.5 -14 3.8 6', '#c9d6e2', 0.9);
      V(g, 0, 'M 8.7 -28 Q 9.4 -14 8.6 6', '#8fa2b4', 0.7);
      V(g, 0, 'M -6.4 -4.6 L -1.6 -1.6', frio(c, 0.5), 1.1);
    } else if (ct == 'camisa' || ct == 'couro' || ct == 'blazer') {
      const fechada = ct == 'camisa' && c2 == c;
      if (!fechada) {
        // aberta por cima de uma camiseta
        V(g, c2, 'M 1.6 -32 L 9.6 -32 L 10.4 8 L 2 8 Z');
        V(g, frio(c2, 0.2), 'M 1.6 -32 L 4 -30 Q 5.6 -14 4.6 8 L 2 8 Z');
        V(g, 0, 'M 2.4 -29.6 Q 5 -27 8 -29.8', frio(c2, 0.25), 0.8);
        V(g, c, 'M -16 -33 L 1 -31.4 Q 5 -22 4.4 -12 L 3.8 8 L -16 8 Z');
        V(g, c, 'M 16 -34 L 8 -31.4 Q 9.8 -20 9.2 -10 L 9 8 L 16 8 Z');
        V(g, 0, 'M 1.4 -30 Q 4.8 -20 4.4 -10 L 3.8 6', cs, 0.9);
      } else {
        V(g, 0, 'M 5.4 -29 Q 7 -16 5.8 5', cs, 0.8);
        V(g, 0, 'M 3.6 -28.4 Q 5.2 -16 4 5', cl1, 0.6);
        for (let i = 0; i < 5; i++) O(g, 5 + (i < 3 ? i * 0.35 : 0.4), -25 + i * 6.2, 0.65, frio(c, 0.42));
        V(g, 0, 'M -3.6 -20 L 1.4 -19.6 L 1.2 -13.6 L -1.4 -12.4 L -3.8 -14 Z', cs, 0.7);
      }
    } else if (ct == 'xale') {
      V(g, L.c2, 'M 2 -32 L 9 -32 L 9.4 8 L 3 8 Z');
      V(g, c, 'M -16 -33 L 2 -31 Q 5 -20 4 8 L -16 8 Z');
      V(g, c, 'M 16 -33 L 8 -31 Q 9.6 -18 9 8 L 16 8 Z');
      for (let i = 0; i < 4; i++) O(g, 6.6, -24 + i * 6.6, 0.75, frio(L.c2, 0.4));
    } else if (ct == 'tatico') {
      const v = '#15161a',
        vl = '#34373f';
      V(
        g,
        v,
        'M -9 -31 L -3 -31 Q -1 -25 2 -24 Q 5.4 -25 7 -31 L 11 -30 Q 12 -24 13 -21 Q 19 -14 18.6 -4 L 18 .6 L -15 .6 L -15 -20 Q -10 -24 -9 -31 Z',
      );
      V(g, 0, 'M -13.6 -17 Q 2 -14.6 17 -17.4 M -14 -11.6 Q 2 -9 18.4 -12', vl, 0.9);
      // emblema da “operação”: garfo e faca cruzados, igual dos dois lados
      O(g, 6.6, -19.4, 4.5, '#f2efe6');
      O(g, 6.6, -19.4, 3.8, '#d8432f');
      Ln(g, 1, '#fff6e6', 4.6, -17.2, 8.6, -21.6);
      Ln(g, 1, '#fff6e6', 8.6, -17.2, 4.6, -21.6);
      Ln(g, 0.5, '#fff6e6', 4, -21, 5.2, -22.2);
      Ln(g, 0.5, '#fff6e6', 9.2, -21, 8, -22.2);
      // bolsos: guardanapo, sachê de ketchup e o papelzinho do pedido
      for (const [x, y, a] of [
        [-4.6, -8.6, 0],
        [2.4, -8, 1],
        [9.4, -8.6, 2],
      ]) {
        R(g, x, y, 6, 7.4, 1, vl);
        R(g, x - 0.3, y - 0.5, 6.6, 2.6, 0.8, '#24262c');
        O(g, x + 3, y + 1.6, 0.5, '#8d939d');
        if (a == 1) R(g, x + 1.6, y - 2.8, 2.6, 2.8, 0.4, '#d8432f');
        if (a == 2) R(g, x + 1.4, y - 3, 3.2, 3, 0.2, '#fff6e6');
      }
      R(g, -16, 0.6, 36, 3.2, 0.6, '#0e0f12');
      R(g, 4.4, 0.4, 4.4, 3.6, 0.6, '#8d939d');
      R(g, 5.4, 1.3, 2.4, 1.8, 0.3, '#0e0f12');
    } else if (ct == 'susp') {
      V(g, 0, 'M 5.6 -29 Q 7 -16 6 3', cs, 0.7);
      for (let i = 0; i < 4; i++) O(g, 5.7 + i * 0.12, -25 + i * 6.4, 0.6, frio(c, 0.4));
      V(g, 0, 'M -4.8 -31 Q -5.6 -16 -4.6 0 M 8.6 -30 Q 10.2 -16 8.8 0', L.c2, 2.1);
      V(g, frio(L.p, 0.12), 'M -16 -3.4 Q 0 -.4 16 -3.4 L 16 9 L -16 9 Z');
      O(g, -4.6, -2.2, 1, '#d9c27a');
      O(g, 8.8, -2.6, 0.9, '#d9c27a');
    } else if (ct == 'moletom') {
      V(g, cs, 'M -5.4 3 L -3 -6.6 Q 4 -5 10.6 -6.8 L 12 3 Z');
      V(g, 0, 'M -5.4 3 L -3 -6.6 Q 4 -5 10.6 -6.8', frio(c, 0.38), 0.8);
      V(g, 0, 'M 3.6 -29 Q 3.2 -24 3.6 -19 M 7.6 -29 Q 8 -24 7.6 -20', c2, 0.95);
      V(g, frio(c, 0.16), 'M -16 .2 Q 0 3 16 .2 L 16 9 L -16 9 Z');
    } else if (ct == 'polo') {
      V(g, cl1, 'M 4 -30 L 7.4 -30 L 7.6 -18 L 4.6 -18 Z');
      V(g, 0, 'M 4.4 -29 L 4.8 -18 L 7.6 -18', cs, 0.7);
      O(g, 6.1, -24, 0.6, '#f4eee2');
      O(g, 6.3, -20.6, 0.6, '#f4eee2');
    }
    // dobras do tecido: axila, cintura e o puxado do quadril
    if (ct != 'puf') {
      V(g, 0, `M ${N(F.os + 3)} -19 Q -5 -16.4 -2.6 -17.4`, cs, 0.8);
      V(g, 0, `M ${N(F.ct + 0.4)} -8.4 Q -4.6 -6.2 -1.4 -7.6 M ${N(F.ct + 0.8)} -4.4 Q -5 -2 -2.4 -2.8`, cs, 0.75);
      V(g, 0, `M ${N(F.cf - 0.6)} -8 Q 6.8 -6 4.8 -6.8`, cs, 0.7);
      if (F.fem)
        V(
          g,
          frio(c, 0.17),
          `M ${N(F.px - 6.6)} ${N(F.py + 2.6)} Q ${N(F.px - 1.6)} ${N(F.py + 6.6)} ${N(F.px + 1)} ${N(F.py + 1)} L 14 -8 L 3 -9 Z`,
        );
    }
    // luz e sombra: as costas escurecem, o peito recebe luz
    const sg = g.createLinearGradient(-14, 0, 13, 0);
    sg.addColorStop(0, '#120c2070');
    sg.addColorStop(0.34, '#120c2024');
    sg.addColorStop(0.6, '#120c2000');
    sg.addColorStop(1, '#fff2dc26');
    g.fillStyle = sg;
    g.fillRect(-20, -40, 40, 60);
    const vg = g.createLinearGradient(0, -31, 0, 5);
    vg.addColorStop(0, '#fff2dc14');
    vg.addColorStop(0.55, '#00000000');
    vg.addColorStop(1, '#120c2030');
    g.fillStyle = vg;
    g.fillRect(-20, -40, 40, 60);
    // estampas
    if (L.raio)
      V(
        g,
        '#f0921e',
        'M 6.4 -26 L 1.4 -15.6 L 4.9 -15.8 L 3 -8 L 9 -18 L 5.6 -17.8 L 8.6 -25.6 Z',
        frio('#f0921e', 0.3),
        0.4,
      );
    if (L.estampa) {
      // estampa de banda inventada: um rabisco claro no peito
      V(g, 0, 'M .8 -19.6 L 2.8 -23.4 L 4.4 -17.8 L 6.3 -23.8 L 8.6 -18.4', '#e9e4d6', 1.25);
      V(g, 0, 'M 1.8 -14.6 L 7.9 -14.8', '#e9e4d6bb', 0.9);
    }
    g.restore();
    // golas e aviamentos por cima
    if (ct == 'puf') {
      V(g, c, 'M -5 -30 Q -5.8 -34.6 -3.6 -35.4 L 1.8 -31.8 Q 3.4 -29.8 3.8 -27 Q -1 -26.8 -5 -30 Z');
      V(g, 0, 'M -4 -34.8 L 1.8 -31.2 Q 3.2 -29.4 3.7 -27.2', luz(c, 0.2), 0.8);
      V(g, frio(c, 0.14), 'M 9.4 -28 Q 9.4 -31.4 7.2 -33.4 L 5.8 -30.8 Q 7.6 -29.4 8.6 -27 Z');
      V(g, frio(c, 0.36), `M ${N(F.qt - 0.2)} .8 Q 0 3.4 ${N(F.qf + 0.2)} .8 L ${N(F.qf)} 3.4 Q 0 6 ${N(F.qt)} 3.4 Z`);
    } else if (ct == 'camisa' || ct == 'xale') {
      V(g, luz(c, 0.1), 'M -4.2 -31.4 Q -1.6 -34 -.4 -33.4 L 4.4 -28.4 L 1.2 -25 Q -3 -27.6 -4.2 -31.4 Z', cs, 0.5);
      V(g, c, 'M 5.4 -33 Q 7.4 -32.2 7.6 -30.8 L 7.4 -26 L 4.8 -28.6 Z', cs, 0.5);
    } else if (ct == 'polo') {
      V(
        g,
        c2 == c ? luz(c, 0.12) : c2,
        'M -4.2 -31.2 Q -2 -33.8 -.6 -33 L 4.6 -28.8 L 1.8 -25.8 Q -3 -28 -4.2 -31.2 Z',
        cs,
        0.45,
      );
      V(g, c2 == c ? c : c2, 'M 5.4 -32.6 L 7.8 -30.6 L 7.2 -26.6 L 4.8 -28.8 Z', cs, 0.45);
    } else if (ct == 'susp') {
      V(g, luz(c, 0.12), 'M -4.2 -31.2 Q -2 -33.8 -.6 -33 L 4.8 -28.8 L 1.8 -26 Q -3 -28 -4.2 -31.2 Z', cs, 0.45);
      V(g, c, 'M 5.4 -32.6 L 7.8 -30.6 L 7.2 -26.8 L 5 -28.8 Z', cs, 0.45);
    } else if (ct == 'tatico') {
      // gola alta da camisa e o rádio no ombro, que só recebe pedido
      V(
        g,
        luz(c, 0.08),
        'M -4.4 -30.6 Q -3.6 -34.4 -1 -34 L 4.4 -30.6 Q 6.6 -31 6.8 -33 Q 8.4 -31.6 7.6 -28.6 Q 3 -25.8 -4.4 -30.6 Z',
        cs,
        0.5,
      );
      R(g, -8.6, -31.6, 4, 6.4, 0.8, '#0e0f12');
      Ln(g, 0.9, '#0e0f12', -7.6, -31, -8.2, -38.6);
      O(g, -6.6, -29.6, 0.7, '#4fd08a');
      V(g, 0, 'M -6.4 -25.4 Q -4 -21 -8 -18', '#0e0f12', 0.6);
    } else if (ct == 'couro') {
      V(
        g,
        luz(c, 0.17),
        'M -4.4 -31.4 Q -2 -34 -.4 -33.4 L 2.6 -29.4 L 4.6 -20 L -.4 -23.6 L .4 -25.4 L -3 -26.6 Z',
        frio(c, 0.4),
        0.5,
      );
      V(g, luz(c, 0.09), 'M 6 -32.8 L 8.6 -30.4 L 11 -23.4 L 9 -20 L 7.8 -27 Z', frio(c, 0.4), 0.5);
      V(g, 0, 'M 4.5 -19 Q 4.6 -8 3.8 3', '#c9ced4', 0.8);
      V(g, 0, 'M -5.4 -8 L -.8 -9.6', '#c9ced4', 0.8);
      V(g, 0, `M ${N(F.qt + 0.4)} 1.4 Q -3 3.4 3.8 2.6`, luz(c, 0.2), 0.9);
    } else if (ct == 'blazer') {
      // alfaiataria: lapela larga, cintura marcada, bolso e botão dourado
      V(g, sk, 'M -2.8 -31 Q 3 -29.6 4.6 -23.4 Q 6 -28.6 6.6 -30.6 Q 2 -33.6 -2.8 -31 Z');
      V(
        g,
        luz(c, 0.16),
        'M -4.4 -31.6 Q -2.4 -34 -.8 -33.2 L 2.4 -28.8 L 4.8 -13.4 L -1.4 -20.4 L .2 -22.6 L -3.4 -24.4 Z',
        frio(c, 0.3),
        0.5,
      );
      V(g, luz(c, 0.08), 'M 6 -32.6 L 8.4 -30.4 L 10.4 -23 L 8 -14 L 6.8 -26 Z', frio(c, 0.3), 0.5);
      V(g, 0, 'M -6.4 -4.4 L -1.4 -5.6', frio(c, 0.4), 1);
      V(g, 0, 'M 4.8 -13.4 Q 4.6 -6 3.4 3.6', frio(c, 0.34), 0.8);
      O(g, 3, -10.4, 1, '#eebf4a');
      O(g, 2.7, -10.7, 0.35, '#fff6d8');
    } else if (ct == 'moletom') {
      V(
        g,
        cl1,
        'M -5.6 -30.6 Q -5 -34.6 -1.4 -34 Q 3 -31.4 5.4 -28.4 Q 7.6 -30.4 7 -32.8 Q 9.8 -31 9 -27.6 Q 6.4 -24.8 3.4 -25.4 Q -2.6 -27 -5.6 -30.6 Z',
        cs,
        0.5,
      );
    } else if (ct != 'avental') {
      // camiseta: gola careca
      const gc = L.c2 && L.c2 != c && ct == 'camiseta' ? L.c2 : cl1;
      V(g, 0, 'M -4 -31 Q .8 -26.6 6.4 -30.6', gc, 1.7);
      V(g, 0, 'M -4 -30 Q .8 -25.6 6.7 -29.6', cs, 0.45);
    }
    if (L.colar) {
      V(g, 0, 'M -2.6 -31.6 Q 3.4 -27 6 -31.6', L.colar, 0.8);
      O(g, 3.6, -28.8, 0.95, L.colar);
    }
    if (ct == 'avental') {
      V(g, 0, 'M -4 -31 Q .8 -26.8 6.4 -30.6', cl1, 1.6);
      const ab = sent ? 4 : 15,
        av = L.c2,
        as = frio(av, 0.26);
      V(g, 0, 'M -3.4 -31.6 Q -1.6 -27 .4 -23.6 M 6.2 -31.2 Q 8.6 -27.6 9.6 -23.6', av, 1.9);
      const pn = `M .2 -24.4 Q 5 -22.8 9.9 -24.4 Q 10.4 -17 ${N(F.cf + 0.4)} -11 L ${N(F.qf + 1.2)} 2 Q ${N(F.qf + 1.8)} ${N(ab * 0.7)} ${N(F.qf + 0.8)} ${ab} Q 1 ${N(ab + 2.4)} -8 ${N(ab - 1)} Q -9 ${N(ab * 0.4)} -8.4 -10 Q -1.6 -13.4 .2 -24.4 Z`;
      V(g, av, pn);
      g.save();
      g.clip(d2(pn));
      V(g, as, `M -10 -12 L -4.6 -11 Q -5.8 2 -5 20 L -12 20 Z`);
      V(g, 0, `M 7 0 Q 7.6 8 6.6 16 M 1 1 Q .4 8 1 16`, as, 0.7);
      V(g, luz(av, 0.13), 'M -2.6 -7.4 Q 3 -6.2 8 -7.6 L 7.8 .6 Q 3 1.8 -2.6 .8 Z', as, 0.6);
      g.restore();
      V(g, 0, `M ${N(F.ct - 0.2)} -10.6 Q -4 -8.6 .4 -9.4`, as, 1.5);
    }
    if (ct == 'xale') {
      V(g, '#f6b93b', 'M -12.4 -27 Q -8 -33 -3.6 -32 L 6 -28.6 Q 4 -18 -3 -11 Q -10.6 -15 -13 -22 Z', '#c98a2a', 0.5);
      for (let i = 0; i < 6; i++)
        V(g, 0, `M ${N(-11.4 + i * 2.6)} ${N(-28 + i * 0.4)} L ${N(-9 + i * 2)} ${N(-17 + i * 0.6)}`, '#d8432f', 0.7);
      for (let i = 0; i < 6; i++) V(g, 0, `M ${N(-11.6 + i * 1.75)} ${N(-18.4 + i * 1.5)} l -.7 2.8`, '#f6b93b', 0.8);
    }
    if (L.xadrez && !sent) {
      // camisa xadrez amarrada na cintura: o pano caindo atrás, a faixa e o nó com as mangas na frente
      const x = L.xadrez,
        xe = frio(x, 0.5),
        xl = luz(x, 0.3);
      const pano = `M ${N(F.qt - 1.4)} -3 L 0 -1 Q .8 9 -1.8 19 Q -7 21.6 -13 17.6 Q -13.4 6 ${N(F.qt - 1.4)} -3 Z`;
      V(g, x, pano);
      g.save();
      g.clip(d2(pano));
      for (let i = 0; i < 4; i++)
        V(
          g,
          0,
          `M ${N(-12 + i * 3.7)} -4 Q ${N(-13 + i * 3.7)} 8 ${N(-13.6 + i * 3.9)} 22`,
          i % 2 ? xl + '88' : xe,
          i % 2 ? 0.7 : 1.5,
        );
      for (let i = 0; i < 5; i++)
        V(
          g,
          0,
          `M -15 ${N(0.4 + i * 4.4)} Q -7 ${N(2.4 + i * 4.4)} 2 ${N(1 + i * 4.4)}`,
          i % 2 ? xl + '88' : xe,
          i % 2 ? 0.7 : 1.5,
        );
      V(g, '#120c2040', 'M -15 -4 L -9.6 -4 Q -11 8 -10 22 L -16 22 Z');
      g.restore();
      V(
        g,
        x,
        `M ${N(F.qt - 1)} -4.6 Q 0 -1.4 ${N(F.qf + 0.8)} -4.6 L ${N(F.qf + 0.8)} .4 Q 0 3.6 ${N(F.qt - 1)} .4 Z`,
        xe,
        0.5,
      );
      for (let i = 0; i < 5; i++) V(g, 0, `M ${N(-7.6 + i * 3.6)} ${N(-3.4 + (i == 2 ? 0.6 : 0))} l .2 4.6`, xe, 0.9);
      V(
        g,
        x,
        'M 5 0 Q 3.4 6 3 12 Q 5 13 6.6 12 Q 7.4 5 7 0 Z M 7.6 0 Q 9.6 5 11 9.6 Q 9.6 11 8 10.6 Q 6.6 6 6 0 Z',
        xe,
        0.5,
      );
      V(g, luz(x, 0.08), 'M 4.6 -3 Q 7 -4.6 9 -2.4 Q 9.4 .6 7 1.6 Q 4.4 1 4.6 -3 Z', xe, 0.5);
    }
  }
  // bolsa a tiracolo, com alça de corrente dourada
  function bolsa(g, c) {
    V(g, 0, 'M 3 -30 Q -7 -18 -11 -1', '#eebf4a', 1);
    for (let i = 0; i < 9; i++) O(g, 2.2 - i * 1.6, -28.6 + i * 3.1 + i * i * 0.02, 0.75, '#c9922e');
    V(g, c, 'M -17 -1.4 Q -11 -3.6 -4.6 -1.4 Q -3.6 5 -4.6 10.4 Q -11 12.4 -17.4 10.2 Q -18.4 4 -17 -1.4 Z');
    V(
      g,
      luz(c, 0.12),
      'M -17 -1.4 Q -11 -3.6 -4.6 -1.4 Q -4.6 2.6 -6.4 4.6 Q -11 7 -15.6 4.4 Q -17.4 2 -17 -1.4 Z',
      frio(c, 0.35),
      0.5,
    );
    V(g, 0, 'M -14 -2 L -8 4.6 M -10 -2.6 L -6 2 M -8 -2.4 L -14.4 4 M -12 -2.6 L -16.6 2', frio(c, 0.2), 0.45);
    R(g, -12.4, 3.6, 3, 2.6, 0.6, '#eebf4a');
  }
  function cracha(g) {
    V(g, 0, 'M -2.8 -30.4 Q 1.4 -22 5.4 -17 Q 7.6 -23 7.2 -30.4', '#f6b93b', 1.1);
    R(g, 1.9, -17.4, 7, 9.2, 1.2, '#ffffff');
    R(g, 3.4, -15.6, 4, 3.6, 0.8, '#0f6b68');
    V(g, 0, 'M 3.4 -10.4 L 7.4 -10.4', '#c9ced4', 0.8);
  }

  /* ---------- cabeça de três quartos: origem no meio do rosto, topo em -18, queixo em 14 ---------- */
  // e: expressão { m: humor -1..1, p: olho fechado, b: boca aberta 0..2, o: olhar baixo, h: capacete }
  function rosto(g, k, L, F, e) {
    const h = L.h,
      hs = L.hs,
      sk = L.s,
      s1 = quente(sk, 0.2),
      s2 = quente(sk, 0.42),
      sl = luz(sk, 0.2),
      hd = frio(h, 0.34),
      hl = luz(h, hs == 'fade' ? 0.12 : 0.18),
      fem = F.fem,
      tr = F.tr,
      careta = e.m < 0,
      claro = parseInt(hx6(h).slice(1, 3), 16) > 150;
    /* cabelo de trás */
    if (hs == 'afro') {
      V(g, h, 'M -4 13 Q -20 12 -20 -3 Q -21 -21 -3 -23 Q 14 -24 15 -9 L 6 6 Z');
      for (const [a, b, r] of [
        [-15, -11, 5],
        [-17, -2, 4.6],
        [-13, 7, 4.8],
        [-7, -18, 5],
        [3, -20, 4.6],
      ])
        O(g, a, b, r, h);
      V(g, 0, 'M -14 -14 Q -10 -19 -4 -19.6 M -16.6 -4 Q -17 -8 -14.6 -11', hl, 1.5);
    }
    if (hs == 'long') {
      V(g, hd, 'M -6 -14 Q -16 -8 -14.4 8 Q -14.6 18 -16 25 Q -8 28 -1 24 Q 1 14 0 4 Z');
      V(g, h, 'M -5 -15 Q -15.4 -10 -13.6 6 Q -13 16 -13.6 23.6 Q -9 26 -4 24 Q -4.6 12 -5 2 Z');
      V(g, 0, 'M -12 0 Q -11 12 -11.6 22 M -9.4 2 Q -8 12 -8.4 23', hd, 0.8);
    }
    if (hs == 'medio') {
      V(g, hd, 'M -6 -14 Q -16.4 -8 -14.8 6 Q -14.6 13 -15.4 16.6 Q -8 20.6 -1 17 Q 1.4 10 0 2 Z');
      V(g, h, 'M -5 -15 Q -15.6 -10 -14 5 Q -13.4 12 -13.8 16 Q -8 19 -3.4 17 Q -4.6 9 -5 1 Z');
      V(g, 0, 'M -11.8 -2 Q -11 8 -11.4 15.6 M -8.8 1 Q -7.6 9 -7.8 16.6', hd, 0.8);
      if (L.tiara) {
        // escova: volume e pontas viradas
        V(
          g,
          h,
          'M -12 -8 Q -17.6 0 -16 8 Q -18.6 13 -17.4 18.4 Q -14 21.6 -9.4 19 Q -5.4 21 -2.4 17.4 Q -4.8 10 -5 1 Z',
        );
        V(
          g,
          0,
          'M -13.4 -3 Q -14.8 5 -13.2 9.6 Q -15 14 -14 18 M -10 0 Q -11 7 -9.4 11 Q -10.6 15 -9.2 18',
          luz(h, 0.24),
          0.8,
        );
      }
    }
    if (hs == 'chanel') {
      V(g, hd, 'M -6 -14 Q -15.6 -8 -14 4 Q -13.6 9 -12.4 11.4 Q -6 13.6 -.6 11 Q 1.6 6 0 0 Z');
      V(g, h, 'M -5 -15 Q -15 -10 -13.4 3 Q -12.8 8 -11.4 10.6 Q -7 12.4 -3 11 Q -4.4 5 -5 0 Z');
    }
    if (hs == 'bun') {
      O(g, -10.6, -13.4, 6.6, h, 6.2);
      V(g, 0, 'M -14.6 -15 Q -11 -18.6 -7.4 -16 M -15.4 -12 Q -11 -15.4 -6.6 -12.6', hd, 0.8);
      V(g, 0, 'M -13.6 -16.6 Q -11.6 -18.4 -9.4 -17.6', hl, 1.1);
    }
    if (hs == 'rabo') {
      V(g, hd, 'M -8 -11 Q -21 -12 -20 1 Q -20.6 10 -16.6 17.6 Q -12.6 11 -12 3 Q -11.4 -4 -7 -5 Z');
      V(g, h, 'M -8 -12 Q -19.6 -12.6 -18.6 0 Q -18.8 8 -16.6 15 Q -14 8 -13.6 1 Q -13 -5 -7 -7 Z');
      V(g, 0, 'M -16.6 -5 Q -17.6 2 -16.6 9', hl, 1);
      O(g, -9.6, -8.6, 2, L.faixa || frio(h, 0.55), 2.6);
    }
    if (hs == 'tranca')
      for (let i = 0; i < 5; i++) {
        const x = -5 - i * 2,
          y = 17 - Math.abs(i - 2) * 1.6;
        V(g, 0, `M ${x + 1.6} -6 Q ${x - 2.4} 4 ${x - 0.6} ${y}`, i % 2 ? hl : h, 2.7);
        for (let q = 0; q < 6; q++) O(g, x - 0.8 + Math.sin(q) * 0.2, -1 + q * 3.2, 1.5, i % 2 ? h : hd, 0.5);
      }
    /* orelha de trás não aparece; crânio e rosto */
    const qx = tr.qx || (fem ? 0.92 : 1),
      face = fem
        ? `M -9.4 -2.4 C -11.4 -17.6 9.6 -19.4 11.6 -8.4 Q 12.6 -5.8 12.1 -3.6 Q 11.8 -2 12.6 .2 Q 13.1 3.2 12 6.2 Q 11 9.8 9.4 12 Q 7.8 14 5.6 13.8 Q ${N(1.2 * qx)} 12.8 -2.6 8.4 Q -4.8 5.6 -5.2 3 Q -8.8 2 -9.4 -2.4 Z`
        : `M -9.6 -2.4 C -11.6 -17.8 10 -19.6 12 -8.2 Q 13.1 -5.6 12.5 -3.4 Q 12.2 -1.8 13 .4 Q 13.5 3.4 12.6 6.4 Q 12.2 10 10.6 12.4 Q 8.8 14.7 5.4 14.5 Q ${N(-0.4 * qx)} 14 -3.6 9.6 Q -5 6.6 -5.3 3 Q -9 2 -9.6 -2.4 Z`;
    if (L.gordo) {
      // papada e bochecha cheia, por baixo do contorno do rosto
      V(g, s1, 'M -6.4 5 Q -5.6 15.6 4.4 17.2 Q 11.6 17 12.6 9 Z');
      O(g, 11.2, 5.6, 3.5, sk, 4.4);
      O(g, -1.6, 7.2, 5.4, sk, 5.6);
    }
    V(g, sk, face);
    g.save();
    g.clip(d2(face));
    // volume: sombra no maxilar e na têmpora, luz na testa e na maçã do rosto
    V(g, s1, 'M -12 -6 L -4.6 -4 Q -3.4 3 -.6 7.4 Q 2.6 11.4 9.6 12.6 L 9 17 L -8 16 Z');
    V(g, quente(sk, 0.1), 'M 9.6 -9 Q 14 -4 14 4 L 12.2 4.4 Q 12.8 -2 9.6 -9 Z');
    O(g, 3, -9.6, 5.4, sl + '66', 3);
    g.fillStyle = (fem ? '#e2574a' : '#d9604a') + (fem ? '38' : '26');
    g.beginPath();
    g.ellipse(2.6, 4.2, 3.2, 2.1, 0.1, 0, 7);
    g.ellipse(11.6, 4, 1.6, 1.8, 0, 0, 7);
    g.fill();
    if (L.sarda)
      for (const [a, b] of [
        [1.4, 3],
        [3, 4],
        [4.4, 2.9],
        [2.2, 5],
        [11, 3.2],
        [12, 4.2],
      ])
        O(g, a, b, 0.42, quente(sk, 0.34));
    if (F.velho) {
      V(
        g,
        0,
        'M 6.2 4.6 Q 4.6 6.6 4.9 8.8 M 2.2 2.4 Q 4 3.5 6 2.8 M 3.4 -10.6 Q 7 -11.4 10.4 -10.4 M 4.4 -12.6 Q 7.4 -13.2 9.8 -12.4 M .4 -1 L -1.6 -2 M .4 .2 L -1.6 .6',
        s2 + 'aa',
        0.55,
      );
    }
    if (L.olheira)
      V(
        g,
        quente(sk, 0.3) + 'aa',
        'M 1.4 1 Q 4 3 6.4 1.4 Q 4 2.1 1.4 1 Z M 9.6 1.1 Q 11 2.4 12.6 1.2 Q 11 1.7 9.6 1.1 Z',
      );
    g.restore();
    // orelha
    V(g, sk, 'M -4.4 -2.8 Q -7.6 -4.2 -8.2 -.8 Q -8.1 2.4 -5.8 4 Q -4.2 4 -4.3 1.6 Z');
    V(g, 0, 'M -5.2 -2 Q -7.2 -2.2 -6.9 .4 Q -6.6 2 -5.6 2.4 M -5.2 -.2 Q -6 .4 -5.4 1.6', s2, 0.6);

    /* barba */
    const bc = L.bc || h,
      bd = frio(bc, 0.3);
    if (L.bd == 'full') {
      V(
        g,
        bc,
        'M -6 -3.6 L -3.4 -3.4 Q -2.8 1.6 -.4 3.8 Q 2 5.6 4.6 5.4 Q 6.6 5 8.6 5.5 Q 10.8 4.9 12.9 5.2 Q 14 8 13.2 11.4 Q 11.8 16.2 6.4 17 Q -.6 17.2 -4 11 Q -6 6.4 -6 -3.6 Z',
      );
      V(
        g,
        0,
        'M -3.8 3 Q -2.4 10 2 13.6 M -1.4 6.4 Q .6 11.4 4.6 14.4 M 11.8 11 Q 10.4 14.4 7.4 15.2',
        luz(bc, 0.17),
        0.7,
      );
      V(g, 0, 'M -5.4 2 Q -4.6 9 -.6 13 M 3 8.6 Q 4 12.6 6.6 14 M 12.4 8 Q 12 11 10.6 13', bd, 0.7);
      V(g, 0, 'M 4.4 6.4 Q 6.6 5.4 8.5 6.2 Q 10.6 5.4 12.8 6.2', luz(bc, 0.12), 0.8);
    } else if (L.bd == 'curta' || L.bd == 'ralo') {
      g.globalAlpha = L.bd == 'ralo' ? 0.36 : 0.62;
      V(
        g,
        bc,
        'M -5.4 -3 L -3.8 -3 Q -3 3 -.4 5 Q 2.4 6.6 5 5.8 Q 8.6 4.8 12.6 5.6 Q 13.2 9 11.2 12.4 Q 9.2 15.2 5.4 15 Q -1 14.4 -4 9.6 Q -5.4 6 -5.4 -3 Z',
      );
      g.globalAlpha = 1;
      for (let i = 0; i < 60; i++) {
        // fios curtos salpicados, sempre dentro da área da barba
        const u = Math.abs(Math.sin(i * 12.99) * 437.58) % 1,
          v = Math.abs(Math.sin(i * 78.23) * 157.31) % 1,
          x = -2.6 + u * 14.2,
          y = 7 + v * 6.4 + (x < 1 ? -1.6 : 0) - (x > 10 ? v * 2 : 0);
        if (x > 6 && x < 12 && y > 7 && y < 9.8) continue;
        V(g, 0, `M ${N(x)} ${N(y)} l .25 .7`, bd + (L.bd == 'ralo' ? '55' : '88'), 0.36);
      }
    } else if (L.bd == 'cav')
      V(g, bc, 'M 5 6.2 Q 8.6 4.4 12.8 5.9 Q 13.4 9 12 12.4 Q 10 16.2 7 15.4 Q 4.8 13.4 5.4 10.4 Q 4.2 8.4 5 6.2 Z');
    else if (L.bd == 'bigode') {
      // bigode cheio, de ponta curta, que acompanha o sorriso
      V(
        g,
        bc,
        'M 3 7.8 Q 3.6 4.6 7.4 4.7 Q 8.6 4.4 9.4 4.8 Q 13.2 4.2 14.6 7 Q 13.6 8.2 12 7.4 Q 10.2 6.8 8.8 7.6 Q 6.6 7 5 8 Q 3.8 8.6 3 7.8 Z',
      );
      V(g, 0, 'M 4.4 7 Q 6 5.5 8 5.9 M 9.6 5.9 Q 12 5.4 13.6 6.6', luz(bc, 0.22), 0.55);
    } else if (L.bd == 'big') {
      V(g, bc, 'M 3.4 7.6 Q 4.6 4.6 8.6 5.2 Q 11.4 4.4 14 6 Q 14.4 7.6 13.4 8.4 Q 10.6 7 8.7 7.7 Q 5.8 7.6 3.4 7.6 Z');
      V(g, 0, 'M 4.8 7 Q 6.6 5.8 8.4 6.2 M 9.4 6.2 Q 11.6 5.7 13.4 6.8', bd, 0.5);
    }

    /* boca */
    const barbado = L.bd == 'full' || L.bd == 'cav',
      lab = tr.lab
        ? mix(sk, tr.lab, 0.62)
        : barbado
          ? '#a8574f'
          : fem
            ? mix(sk, '#b8404a', 0.4)
            : mix(sk, '#9a4038', 0.2),
      esc = barbado ? '#2a0f10' : quente(sk, 0.68),
      by = barbado ? 9 : 8.6,
      m = e.m;
    if (L.sorriso && m > -0.2) {
      const a = e.b == 2 ? 6.6 : e.b ? 5.4 : 4.4;
      V(g, '#4a1418', `M 4 8.7 Q 9 10 14 8.4 Q 13.2 ${N(8.6 + a)} 8.9 ${N(9 + a)} Q 5 ${N(8.6 + a)} 4 8.7 Z`);
      V(g, '#fffaf0', `M 4.5 8.9 Q 9 10.1 13.6 8.6 Q 13 ${N(10.8)} 9 11.7 Q 5.4 11.4 4.5 8.9 Z`);
      if (a > 4.6)
        V(
          g,
          '#c9605a',
          `M 6.6 ${N(7.6 + a)} Q 8.9 ${N(6.4 + a)} 11.4 ${N(7.5 + a)} Q 10.4 ${N(8.6 + a)} 8.9 ${N(8.6 + a)} Q 7.2 ${N(8.6 + a)} 6.6 ${N(7.6 + a)} Z`,
        );
      V(g, 0, 'M 3.4 7.9 Q 3.2 8.8 4 9.2 M 14.6 7.6 Q 14.8 8.4 14.1 8.9', s2, 0.7);
    } else if (e.b) {
      const a = e.b == 2 ? 3.5 : 1.9;
      V(
        g,
        '#4a1418',
        `M 6 ${N(by - 0.5)} Q 8.8 ${N(by - 1)} 11.5 ${N(by - 0.6)} Q 11.2 ${N(by + a)} 8.7 ${N(by + a + 0.3)} Q 6.3 ${N(by + a)} 6 ${N(by - 0.5)} Z`,
      );
      V(
        g,
        '#fbf4ea',
        `M 6.6 ${N(by - 0.5)} Q 8.8 ${N(by - 0.9)} 11 ${N(by - 0.5)} L 10.8 ${N(by + 0.5)} Q 8.8 ${N(by + 0.7)} 6.8 ${N(by + 0.5)} Z`,
      );
      V(g, 0, `M 6 ${N(by - 0.5)} Q 8.8 ${N(by - 1.2)} 11.6 ${N(by - 0.6)}`, lab, 0.9);
      V(g, 0, `M 6.6 ${N(by + a - 0.5)} Q 8.7 ${N(by + a + 1)} 10.9 ${N(by + a - 0.6)}`, lab, 1);
    } else {
      const c0 = N(by - m * 0.7),
        c1 = N(by + m * 1.5),
        lh = fem ? 1.25 : 0.95;
      V(
        g,
        lab,
        `M 5.9 ${c0} Q 7.6 ${N(by - 0.75 + m * 0.55)} 8.9 ${N(by - 0.25 + m * 0.65)} Q 10.3 ${N(by - 0.75 + m * 0.55)} 11.8 ${N(c0 - 0.1)} C 10.9 ${N(by + lh + m)} 9.9 ${N(by + lh + 0.35 + m * 0.9)} 8.8 ${N(by + lh + 0.35 + m * 0.9)} C 7.8 ${N(by + lh + 0.35 + m * 0.9)} 6.9 ${N(by + lh + m)} 5.9 ${c0} Z`,
      );
      V(g, 0, `M 5.4 ${c0} Q 8.8 ${c1} 12.2 ${N(c0 - 0.1)}`, esc, fem ? 0.75 : 0.95);
      if (m > 0.3) V(g, 0, `M 4.9 ${N(c0 - 0.9)} Q 4.6 ${N(c0 - 0.2)} 5.1 ${N(c0 + 0.5)}`, s2 + 'aa', 0.6);
      if (!barbado)
        V(g, 0, `M 7.4 ${N(by + 3.4 + m * 0.6)} Q 8.8 ${N(by + 4 + m * 0.6)} 10.2 ${N(by + 3.3 + m * 0.6)}`, s1, 0.7);
    }

    /* nariz */
    const nz = tr.nz || (F.kid ? 0.62 : fem ? 0.9 : 1.05);
    g.save();
    g.translate(9.6, 1);
    g.scale(nz, 0.55 + nz * 0.45);
    V(
      g,
      luz(sk, 0.07),
      'M -.7 -4.6 Q .8 -1 3.2 1.2 Q 4.3 2.7 2.7 3.5 Q .6 4.3 -1.3 3.5 Q -2.4 2.5 -1.5 1 Q -.7 -1.4 -.7 -4.6 Z',
    );
    V(g, s1, 'M -1.8 2.6 Q -.4 3.4 1 2.9 Q 2.6 3.2 3.6 2.2 Q 3.4 3.5 2.2 3.8 Q .2 4.4 -1.3 3.6 Z');
    V(g, 0, 'M .6 -3.4 Q 1.5 -.6 3.3 1.2 Q 4.2 2.6 2.8 3.4 M -1.7 1.2 Q -2.6 2.7 -1.2 3.5 Q -.5 3.8 .1 3.4', s2, 0.55);
    O(g, 0.2, 3.1, 0.55, quente(sk, 0.62), 0.34);
    O(g, 1.6, 0.6, 0.8, '#ffffff40', 0.6);
    g.restore();

    /* olhos: branco, íris, pálpebra e cílio */
    const cil = tr.cil || fem,
      iris = tr.iris || (sk < '#a' ? '#2a1812' : '#3f2a1c'),
      linha = claro && !fem ? '#4a3a34' : '#1c1212',
      ox = e.o ? -0.1 : 0.45,
      oy = e.o ? 0.75 : 0,
      ab = careta ? 0.8 : F.velho ? 0.9 : fem ? 1.12 : 1;
    if (!(L.gs && L.g)) {
      if (e.p) {
        V(g, 0, 'M 1.3 -.6 Q 3.9 1.1 6.6 -.5 M 9.5 -.7 Q 11.2 .8 12.8 -.7', linha, cil ? 1.25 : 1.05);
        if (cil) V(g, 0, 'M 1.5 -.4 L .7 .4 M 2.8 .3 L 2.3 1.2', linha, 0.6);
      } else {
        const p1 = `M 1.1 -.5 Q 3.4 ${N(-3.9 * ab)} 6.7 -.9 Q 4.9 1.7 3.4 1.5 Q 1.9 1.4 1.1 -.5 Z`,
          p2 = `M 9.3 -1 Q 10.7 ${N(-3.7 * ab)} 12.9 -1 Q 12.1 1.3 11 1.3 Q 9.9 1.3 9.3 -1 Z`;
        V(
          g,
          quente(sk, 0.16),
          `M .8 -1 Q 3.4 ${N(-4.6 * ab)} 7.2 -1.6 L 6.7 -.6 L 1 -.2 Z M 9 -1.6 Q 10.7 ${N(-4.4 * ab)} 13.1 -1.6 L 12.8 -.6 L 9.3 -.6 Z`,
        );
        for (const [p, cx, r] of [
          [p1, 3.9 + ox, 1.75],
          [p2, 11 + ox * 0.6, 1.5],
        ]) {
          V(g, '#fdfaf3', p);
          g.save();
          g.clip(d2(p));
          O(g, cx, -0.75 + oy, r, iris, r * 1.12);
          O(g, cx, -0.75 + oy, r * 0.52, '#0d0808');
          O(g, cx + 0.55, -1.5 + oy, 0.48, '#ffffff');
          V(g, 0, `M 0 -2.6 Q ${N(cx)} ${N(-3.4 * ab)} 14 -2.4`, '#2a1a1a44', 1.1);
          g.restore();
        }
        V(g, 0, `M 1 -.4 Q 3.4 ${N(-3.9 * ab)} 6.8 -.8 M 9.2 -.9 Q 10.7 ${N(-3.7 * ab)} 13 -.9`, linha, cil ? 1 : 0.85);
        if (cil) V(g, 0, 'M 1.4 -1 Q .8 -1.1 .3 -1.7', linha, 0.7);
        V(g, 0, 'M 2 1 Q 3.6 2 5.2 1.1 M 10 .9 Q 11 1.7 12 .8', s2 + '88', 0.45);
      }
    }

    /* cabelo da frente */
    if (hs == 'fade') {
      const fg = g.createLinearGradient(0, -8, 0, 4);
      fg.addColorStop(0, h);
      fg.addColorStop(1, h + (L.bd ? 'cc' : '88'));
      V(g, fg, 'M -10 -8 Q -10.2 -1 -8 3 Q -6.6 4.4 -5.6 2.4 L -5 -3.4 L -3 -3.4 Q -2.8 -6 -1.6 -8.8 Z');
      V(
        g,
        h,
        'M 11.9 -9.4 Q 12.6 -13 10 -15.2 Q 10.4 -17.4 7.6 -17.8 Q 5.6 -20.2 1.8 -19.4 Q -2 -20.8 -5 -18.4 Q -10.4 -17.4 -11 -10 Q -11.2 -6.6 -9.8 -4.4 Q -7 -6.4 -3.6 -6.4 L -2 -9 Q 1.6 -9 4.8 -11.6 Q 7.8 -9.8 11.9 -9.4 Z',
      );
      V(
        g,
        0,
        'M 9.6 -14 Q 5.4 -12.8 1.4 -11.4 M 7 -17 Q 2 -15.4 -2.6 -12 M 2 -18.6 Q -3.4 -17 -7 -11.6 M -4.6 -17.6 Q -8.4 -15 -9.6 -9.6',
        hl,
        0.75,
      );
      V(g, 0, 'M 10.4 -12 Q 7.4 -12.4 5.4 -13.4 M -2 -10.6 Q -6 -10 -9.4 -7', hd, 0.8);
    } else if (hs == 'curto') {
      V(
        g,
        h,
        'M 11.8 -8.8 Q 11.6 -14 8 -17 Q 2.4 -20 -4 -18.4 Q -10.8 -16 -10.8 -7 Q -10.6 -1 -8.6 2.6 Q -7 3.4 -6 1.6 L -5.4 -4 L -3.4 -6.6 Q -2.6 -8.4 -.8 -9.2 Q 5.6 -8.6 11.8 -8.8 Z',
      );
      V(
        g,
        0,
        'M 9.4 -11 Q 4 -11 .6 -13.6 M 8 -14.4 Q 2 -13.6 -3 -16 M -2 -11.4 Q -6.4 -9.4 -8.4 -4',
        claro ? hd : hl,
        0.75,
      );
      V(g, 0, 'M 4.6 -17.4 Q -2.6 -18.4 -7.4 -13', luz(h, 0.3), 1);
    } else if (hs == 'cap') {
      V(g, h, 'M -9.6 -6 Q -11 2 -8.6 6 Q -6.4 6.4 -5.8 2 L -5 -5 Z');
      bone(g, L.bone, 0);
    } else if (hs == 'boina') {
      V(g, h, 'M -9.8 -7 Q -11 1 -9 4.6 L -8 3.2 L -6.8 4.4 Q -5.9 1 -5.6 -1 L -4.4 -7 Z');
      V(g, 0, 'M -8.6 -5 Q -9 0 -8 2.6 M -6.8 -5 L -7 1.4', hd, 0.5);
      V(g, '#6b5a44', 'M -12.6 -7 C -14 -20 5 -22 13 -12.4 Q 15.4 -10 16.6 -8 Q 4 -11 -12.6 -7 Z');
      V(g, '#54462f', 'M 4.4 -10.6 Q 12 -10.6 17.6 -7.8 Q 16.6 -6 13 -6.6 Q 8 -8 4 -8.2 Z');
      V(g, 0, 'M -11 -9.4 Q -8 -16.4 1 -17 M 1 -17 Q 4 -14 4.6 -11', '#857257', 0.8);
      V(g, 0, 'M -12 -7.4 Q -2 -10.4 5 -10.2', '#3f3423', 0.8);
    } else if (hs == 'meio') {
      // curto e repartido no meio: nuca aparada, costeleta e as duas pontas da franja saindo do boné
      V(
        g,
        h,
        'M 6 -12 Q -6 -14 -10.4 -8 Q -11.2 -3 -9.4 2 Q -7.8 3 -6.2 .6 L -5.4 -4 L -4 -4.2 L -3.6 .8 L -2.6 -.4 L -2 -5.4 Q 0 -8 3 -8.4 Q 5.6 -7.6 7 -9.6 Q 8.6 -7.4 11 -6.6 Q 12.4 -7.6 11.6 -9.6 Z',
      );
      V(g, 0, 'M -8.6 -6 Q -9 -2 -8.2 .6 M -6.8 -6 L -6.8 -1.4', luz(h, 0.2), 0.6);
    } else if (hs == 'afro') {
      V(
        g,
        h,
        'M 12.4 -8.6 Q 13 -18 5 -21.4 Q -6 -23 -12.6 -15 Q -16 -7 -11 2 Q -7.6 3.6 -6 1 L -5 -5 Q -2 -9.6 3 -10 Q 8 -10 12.4 -8.6 Z',
      );
      for (const [a, b, r] of [
        [10.4, -12.6, 3.6],
        [6, -17.4, 4],
        [-1, -19, 4],
        [-8.6, -14, 4],
        [-12, -7, 3.6],
        [4.6, -11, 2.2],
        [-1, -9.8, 2.4],
      ])
        O(g, a, b, r, h);
      for (let i = 0; i < 16; i++) {
        const u = (i * 0.618) % 1,
          v = (i * 0.755) % 1;
        V(
          g,
          0,
          `M ${N(-11 + u * 20)} ${N(-19 + v * 9 + Math.abs(u - 0.5) * 4)} q 1.2 -1.2 2.2 0`,
          i % 3 ? hd : hl,
          0.7,
        );
      }
      if (L.faixa) {
        V(g, 0, 'M -13.4 -4.6 Q -2 -14.8 13 -10.4', L.faixa, 3.4);
        V(g, 0, 'M -13 -3.6 Q -2 -13.6 13 -9.2', frio(L.faixa, 0.3), 0.6);
      }
    } else {
      const preso = hs == 'bun' || hs == 'rabo' || hs == 'tranca',
        mc = claro ? mix(hd, h, 0.35) : luz(h, 0.15);
      if (preso) {
        // puxado para trás: linha do cabelo limpa e os fios correndo até o elástico
        V(
          g,
          h,
          'M 11.8 -8.2 Q 12.2 -14.6 7.4 -17.6 Q 1 -20.4 -5 -18 Q -11.6 -14.6 -10.8 -5 Q -10.4 -1.4 -8.4 1.2 Q -7 1.6 -6.2 -.6 Q -6.2 -4 -3.6 -5.6 Q -1.6 -10.4 3.4 -12.2 Q 8.4 -12.4 11.8 -8.2 Z',
        );
        V(
          g,
          0,
          'M 9.6 -12.6 Q 2 -16 -5.4 -10.6 M 6 -16.4 Q -2 -17.4 -7.6 -11.4 M -2.6 -8.4 Q -5.4 -8.6 -8 -7.4 M -5 -4 Q -7 -4.6 -8.6 -5',
          mc,
          0.7,
        );
        V(g, 0, 'M -4.6 -4 Q -4.8 -.6 -4 2.4', h, 0.7);
      } else if (hs == 'chanel') {
        // franja reta e desfiada
        V(
          g,
          h,
          'M 13 -4.8 Q 13.6 -14.4 7.6 -17.8 Q 1 -20.8 -5 -18.2 Q -11.8 -14.6 -11.2 -4 Q -11.6 4 -9.8 9 Q -5.6 10.2 -4.4 4 Q -4 -1 -2.4 -5.4 L -.4 -6.8 L 1.4 -5.8 L 4 -7 L 6.2 -6 L 8.6 -7 L 10.6 -5.8 L 13 -4.8 Z',
        );
        V(
          g,
          0,
          'M 2 -16 Q -.6 -11 -1 -7.4 M 5 -16.4 Q 4 -11 4.4 -7.6 M 8.4 -14.6 Q 8.4 -10.4 9 -7.4 M -3 -17 Q -7.4 -11 -7.8 -1 M -5.6 -2 Q -7 3 -6.6 8',
          mc,
          0.7,
        );
      } else {
        const fim = hs == 'long' ? 'Q -11.6 6 -9.6 12 Q -6 13 -4.8 4' : 'Q -11.4 4 -9.6 8.6 Q -6 9.6 -5 2';
        V(
          g,
          h,
          `M 12.6 -5.6 Q 13 -14.4 7.6 -17.8 Q 1 -20.8 -5 -18.2 Q -11.8 -14.6 -11.2 -5 ${fim} Q -4.6 -3.6 -2.6 -6.4 Q 1.6 -9.4 5.4 -14.4 Q 8.4 -11.4 10.6 -9 Q 12 -7.4 12.6 -5.6 Z`,
        );
        V(
          g,
          0,
          'M 4 -15 Q -.6 -9.6 -5 -6.4 M 2 -17.2 Q -5 -13.4 -8 -5 M -2 -18.2 Q -8 -15 -9.6 -7 M 7 -14.6 Q 9.8 -11.6 11.8 -8',
          mc,
          0.7,
        );
        V(g, 0, 'M -8.6 -3 Q -9 2 -7.6 7', hd, 0.7);
      }
      V(g, 0, 'M 6 -16.8 Q 1.6 -18.6 -2.6 -17.2', luz(h, 0.34), 0.9);
    }
    if (hs == 'meio' && L.bone) bone(g, L.bone, 1);
    else if (hs != 'cap' && hs != 'meio' && L.bone) bone(g, L.bone, 0);

    /* sobrancelha */
    const so = tr.so || (fem ? 0.75 : 1.05),
      cs = F.velho ? '#b9b2aa' : claro ? mix(h, '#6b4a2a', 0.45) : frio(h, 0.05),
      sb = e.m < 0 ? 1 : 0;
    {
      const ya = fem ? -0.5 : 0;
      V(
        g,
        0,
        `M 1 ${N(-4.7 + ya - sb * 1.2)} Q 3.4 ${N(-6.7 + ya + sb * 0.6)} 6.9 ${N(-5.4 + ya * 0.4 + sb * 1)}`,
        cs,
        1.35 * so,
      );
      V(
        g,
        0,
        `M 9.6 ${N(-5.4 + ya * 0.4 + sb * 1)} Q 11.2 ${N(-6.4 + ya + sb * 0.6)} 12.8 ${N(-5 + ya - sb * 1)}`,
        cs,
        1.2 * so,
      );
    }

    /* óculos */
    if (L.fundo) {
      // fundo de garrafa: a lente aumenta o olho e tem anéis de vidro grosso
      for (const [x, y, r, q] of [
        [3.6, -1, 5, 0],
        [11.6, -1, 3.9, 1],
      ]) {
        O(g, x, y, r, '#eaf5f7', r * 0.98);
        if (e.p)
          V(g, 0, `M ${N(x - r * 0.6)} ${N(y)} Q ${N(x)} ${N(y + 1.6)} ${N(x + r * 0.6)} ${N(y)}`, '#1c1212', 1.2);
        else {
          O(g, x + 0.3, y + (e.o ? 0.7 : 0), r * 0.62, '#fffdf6', r * 0.66);
          O(g, x + 0.7, y + (e.o ? 0.9 : 0), r * 0.42, '#3f2a1c');
          O(g, x + 0.7, y + (e.o ? 0.9 : 0), r * 0.22, '#0d0808');
          O(g, x + 1.4, y - 0.9, r * 0.13, '#ffffff');
        }
        g.strokeStyle = '#9fc3cc';
        g.lineWidth = 0.5;
        for (const k of [0.74, 0.88]) {
          g.beginPath();
          g.arc(x, y, r * k, 0, 7);
          g.stroke();
        }
        V(
          g,
          0,
          `M ${N(x - r * 0.62)} ${N(y - r * 0.3)} Q ${N(x - r * 0.4)} ${N(y - r * 0.7)} ${N(x)} ${N(y - r * 0.74)}`,
          '#ffffff',
          0.9,
        );
        g.strokeStyle = L.g;
        g.lineWidth = q ? 1.35 : 1.5;
        g.beginPath();
        g.ellipse(x, y, r, r * 0.98, 0, 0, 7);
        g.stroke();
      }
      V(g, 0, 'M 8.2 -2 Q 8.6 -2.8 8.9 -2', L.g, 1.3);
      V(g, 0, 'M -1.2 -2.2 L -5.8 -1.8', L.g, 1.4);
    } else if (L.g) {
      const G = L.g,
        l1 = 'M .1 -4.3 Q 3.8 -5.3 7.6 -4.4 Q 8.3 -1 7.2 1.8 Q 5.8 3.5 3.4 3.4 Q 1 3.2 .3 .9 Q -.4 -2 .1 -4.3 Z',
        l2 = 'M 9.2 -4.4 Q 11.8 -5.2 14.1 -4.2 Q 14.6 -1 13.7 1.6 Q 12.8 3 11.2 3 Q 9.7 2.8 9.2 .6 Q 8.8 -2 9.2 -4.4 Z';
      if (L.gs) {
        V(g, L.gs, l1);
        V(g, L.gs, l2);
        V(g, '#ffffff2c', 'M 1.4 -3.6 L 4.4 -4.2 L 2.2 1.8 L 1 .4 Z M 10 -3.6 L 11.6 -4 L 10.4 1 L 9.8 0 Z');
      } else {
        V(g, '#dff0f526', l1);
        V(g, '#dff0f526', l2);
        V(g, 0, 'M 1.7 1.3 L 4.2 -3 M 10.4 .8 L 11.8 -2.6', '#ffffff7a', 0.7);
      }
      V(g, 0, l1, G, 1.25);
      V(g, 0, l2, G, 1.15);
      V(g, 0, 'M 7.7 -2.4 Q 8.5 -3.4 9.2 -2.5', G, 1.2);
      V(g, 0, 'M .1 -3.2 L -5.6 -2.2', G, 1.25);
    }
    if (L.tiara) {
      V(
        g,
        L.tiara,
        'M -8.6 -3.6 Q -9.6 -14.6 -1.4 -18.8 Q 1.4 -20 3.4 -19.2 Q 3.8 -17.6 2.4 -16.8 Q -5 -13.4 -5.6 -3.6 Q -7 -2.4 -8.6 -3.6 Z',
        frio(L.tiara, 0.24),
        0.5,
      );
      V(g, 0, 'M -6.8 -8 Q -5.4 -14 0 -17.6', '#ffffffcc', 0.9);
    }
    if (L.argola) {
      g.strokeStyle = frio(L.argola, 0.3);
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(-5.8, 7, 2.1, 3.1, 0, 0, 7);
      g.stroke();
      g.strokeStyle = L.argola;
      g.lineWidth = 0.95;
      g.stroke();
    }
    if (L.brinco) {
      O(g, -5.8, 5.2, 1.25, L.brinco);
      O(g, -6.2, 4.8, 0.4, '#ffffffcc');
    }
    if (L.touca) {
      V(g, '#fdfaf3', 'M 12 -8.6 C 12.4 -22 -14.6 -23 -12.8 -4 Q -4 -11.6 12 -8.6 Z');
      V(g, 0, 'M 6 -16 Q 0 -13.6 -1 -9.8 M -2 -18 Q -7 -13 -7.4 -7.6', '#d9d2c4', 0.9);
      V(g, 0, 'M -12.6 -4 Q -3.4 -11.4 12.2 -8.4', '#3c6fb0', 2.1);
    }
    if (e.h) {
      V(
        g,
        '#25282f',
        'M 13.4 -9.4 C 10.6 -23.4 -15.4 -23 -14.6 -3 Q -14.4 6.4 -9.2 9.8 Q -5.4 10 -4.8 5.4 L -5 -5 Q 2 -9.8 13.4 -9.4 Z',
      );
      V(g, '#f0921e', 'M 11.4 -14 C 5 -20.6 -7 -19.6 -12.8 -10 Q -4 -16.8 11.4 -14 Z');
      V(g, '#ffffff2e', 'M -3 -19 Q -10.4 -16 -12.4 -8 Q -8 -14.4 -3 -19 Z');
      V(g, '#15171c', 'M 12.4 -11.6 Q 18 -10.8 18.6 -8.4 Q 12 -10 6 -9.4 Z');
      V(g, 0, 'M -6 8.4 Q -1 12 3.6 15.8', '#17191f', 1.4);
    }
  }
  // boné: copa em gomos, botão e aba curva
  function bone(g, c, baixo) {
    const y = baixo ? 0.8 : 0;
    g.save();
    g.translate(0, y);
    V(g, c, 'M -11.4 -5.6 C -13.4 -20.6 9 -23 12.4 -9.4 Q 0 -11.6 -11.4 -5.6 Z');
    V(g, frio(c, 0.2), 'M -11.2 -5.8 Q -11.4 -12 -6.4 -15.6 Q -8.8 -11 -6.6 -7.8 Z');
    V(g, 0, 'M 1 -18.2 Q 5.4 -15 6.4 -10.2 M 0 -18.2 Q -5.4 -15 -5.8 -8.2', frio(c, 0.32), 0.6);
    V(g, 0, 'M 3.4 -17 Q 7.8 -15.2 9.6 -11.4', luz(c, 0.24), 1);
    V(g, luz(c, 0.07), 'M 3.4 -10.4 Q 13 -12 20.2 -7.6 Q 21 -6.2 19.4 -6 Q 12 -8.8 4.4 -7.6 Z');
    V(g, 0, 'M 4.4 -7.6 Q 12 -8.8 19.4 -6', frio(c, 0.4), 0.7);
    O(g, 0.6, -18.6, 1.1, luz(c, 0.18), 0.8);
    g.restore();
  }

  /* ---------- quem está falando agora (para mexer a boca e a mão) ---------- */
  function falaAgora(k, x) {
    if (typeof BAL == 'undefined' || !BAL.length) return 0;
    const eu = k == 'teo' || k == 'casa' || k == 'pij';
    for (const b of BAL) {
      if (T < b.t0 || T > b.t0 + Math.min(b.d, 0.4 + b.s.length * 0.052)) continue;
      if (b.eu ? eu : !eu && b.k == k && Math.abs(b.fx() - x) < 46) return T - b.t0 + 0.01;
    }
    return 0;
  }
  // abre e fecha a boca em sílabas, com pausas
  const boca = (t) => {
    if (!t) return 0;
    const v = Math.sin(t * 17) + Math.sin(t * 10.3 + 1) * 0.8;
    return v > 0.7 ? 2 : v > -0.35 ? 1 : 0;
  };
  const humor = (m) => (m < -0.15 ? -1 : m < 0.35 ? 0 : m > 1.4 ? 1.3 : 0.75);
  function cabecaDe(g, k, L, F, o, x, fala) {
    const pisca = o.zz || (T + Math.abs(x) * 0.13) % 3.9 < 0.12 ? 1 : 0,
      m = humor(o.mood ?? 1),
      b = o.zz ? 0 : boca(fala),
      olho = o.ler || o.ag > 0.4 ? 1 : 0,
      h = o.helm ? 1 : 0;
    guarda(g, `c${k}|${m}|${pisca}|${b}|${olho}|${h}|${o.fone ? 1 : 0}`, -25, -28, 50, 58, (q) => {
      rosto(q, k, L, F, { m, p: pisca, b, o: olho, h });
      if (!o.fone) return;
      // fone de professora: arco por cima do cabelo, concha na orelha e o microfone perto da boca
      q.lineCap = 'round';
      q.strokeStyle = '#2b2d33';
      q.lineWidth = 2.3;
      q.beginPath();
      q.arc(-1.6, -3.2, 13.6, Math.PI * 1.02, Math.PI * 1.72);
      q.stroke();
      R(q, -6.4, -4.6, 6.2, 9.4, 3, '#2b2d33');
      R(q, -5.2, -3, 2, 6, 1, '#6b7079');
      q.lineWidth = 1.1;
      q.beginPath();
      q.moveTo(-3, 4);
      q.quadraticCurveTo(-1, 10.5, 6.6, 10.6);
      q.stroke();
      O(q, 7.4, 10.4, 1.7, '#2b2d33', 1.3);
    });
  }

  /* ---------- a pessoa inteira ---------- */
  function person(g, k, x, y, s, o = {}) {
    // quem toca é desenhado de frente, com o instrumento nas mãos certas
    if (o.show || o.guit) return PALCO.musico(g, k, x, y, s, { ...o, show: o.show || PALCO.solo(k) });
    const L = LOOK[k],
      F = forma(k, L),
      w = o.walk || 0,
      mv = !!o.mv,
      al = L.alt || 1,
      ct = L.ct,
      cor = L.c,
      sent = o.sit,
      fala = o.zz ? 0 : o.fala != null ? Math.max(0, o.fala) : falaAgora(k, x) || (o.canta ? T + 0.01 : 0),
      // postura: o tronco inclina em torno do quadril (positivo = para a frente); sentado, inclina menos
      inc = o.ride ? 0 : ((L.inc || 0) + (o.inc || 0)) * (sent ? 0.5 : 1) + (mv ? 0.035 : 0);
    g.save();
    g.translate(x, y);
    g.scale(s * (o.f || 1) * 0.97 * (0.5 + al / 2), s * al * 0.97);
    if (!o.air && !o.ride && !o.ns) {
      O(g, sent ? 5 : 1, 0.6, sent ? 24 : 20, '#0000001f', 4.4);
      O(g, sent ? 13 : 1, 0.4, sent ? 12 : 13, '#0000002b', 2.6);
    }
    const bob = mv ? Math.abs(Math.sin(w)) * 2.3 : Math.sin(T * 1.8 + x) * 0.45,
      hy = (sent ? -26 : mv ? -43 : -45.4) - (mv ? bob : 0) + (o.ag || 0) * 19,
      ty = -(mv ? 0 : bob * 0.6);

    /* pernas */
    // devolve [x do tornozelo, altura do pé, giro do pé (positivo = ponta para cima)]
    const pe = (ph, far) => {
      if (!mv) return o.air ? [far ? -7 : 8, far ? 9 : 4, -0.3] : [far ? 5 : -4.4, far ? 0.8 : 0, 0];
      const c = Math.cos(ph) * (L.saia ? 0.62 : 1),
        sn = Math.sin(ph);
      let q = ((ph % 6.2832) + 6.2832) % 6.2832;
      if (sn >= 0) {
        // apoio: bate o calcanhar, assenta e descola o calcanhar no fim
        const r = q < 0.7 ? 0.3 * (1 - q / 0.7) : q > 2.3 ? (-0.62 * (q - 2.3)) / 0.84 : 0;
        return [c * 13.8, r < 0 ? -r * 6.4 : r * 2, r];
      }
      q = (q - 3.1416) / 3.1416;
      return [c * 13.8, Math.max(4 * (1 - q) * (1 - q), Math.sin(q * 3.1416) * 7), -0.62 + 0.92 * q * (2 - q)];
    };
    const perna = (ph, far) => {
      const c = far ? frio(L.p, 0.3) : L.p,
        cs = frio(L.p, far ? 0.44 : 0.24),
        q0 = F.coxa * (far ? 0.95 : 1);
      let fx, l, r;
      if (sent) {
        fx = o.ride ? (far ? 15 : 12) : far ? 22 : 18.4;
        l = !o.ride && !far && (L.mania == 'inquieto' || L.mania == 'esquiva') ? Math.abs(Math.sin(T * 10)) * 1.5 : 0;
        r = l ? -l * 0.12 : 0;
      } else [fx, l, r] = pe(ph, far);
      const hx = sent ? (far ? 2 : -1) : far ? 3.6 : -3.2,
        h0 = sent ? hy - (far ? 0.6 : -0.6) : hy + 1,
        ay = -4.8 - l,
        [jx, jy] = junta(hx, h0, fx, ay, 20.3, 19.6, -1),
        saia = L.saia && !sent;
      if (L.pantalona) pisa(fx, ay, r, far);
      if (saia) {
        membro(g, jx, jy - 2, (jx + fx) / 2 - 0.6, (jy + ay) / 2, fx, ay, 3.4, 3.3, 2.2, far ? quente(L.s, 0.26) : L.s);
      } else {
        const j0 = L.pantalona ? 4.8 : F.fem ? 4.1 : 4.4,
          t0 = L.pantalona ? 5.6 : F.fem ? 3 : 3.7;
        const bx = L.pantalona ? 2.4 : 0.6;
        membro(g, hx, h0, jx, jy, fx - 0.3, ay + bx, q0, j0, t0, cs, 1, 0.3);
        membro(g, hx + 0.5, h0, jx, jy, fx - 0.3, ay + bx, q0 - 0.3, j0 - 0.1, t0 - 0.1, c, 0.42, 0.3);
        if (!far) {
          // dobra atrás do joelho, costura e barra da calça
          const dx = fx - jx,
            dy = ay - jy,
            dl = Math.hypot(dx, dy) || 1;
          if (L.pantalona) {
            // vinco de alfaiataria, do quadril à barra
            Pt(g, 0, ['M', hx + 2.4, h0 + 3, 'Q', jx + 2, jy, fx + 1.6, ay], cs, 0.7);
          } else if (ct == 'tatico') {
            g.save();
            g.translate(jx + 1, jy + 0.6);
            g.rotate(Math.atan2(fx - hx, ay - h0) * -0.9);
            R(g, -4.4, -5.4, 9, 10.6, 3.4, '#101114');
            R(g, -2.6, -3.6, 6.4, 6.6, 2.6, '#3a3d45');
            V(g, 0, 'M -1 -2 Q 1.4 -3 3 -1.6', '#6a6f7a', 0.7);
            Ln(g, 1.1, '#0b0c0e', -4.6, -3.6, 4.6, -3.6);
            Ln(g, 1.1, '#0b0c0e', -4.6, 3.6, 4.6, 3.6);
            g.restore();
          } else {
            Ln(g, 0.7, cs, jx - 3.2, jy + 0.6, jx + 1.2, jy + 1.6);
            Ln(g, 0.7, cs, jx - 2.6, jy + 3, jx + 0.6, jy + 3.4);
            Ln(g, 0.8, cs, fx - (dx / dl) * 1.6 - 3.2, ay - 1.4, fx - (dx / dl) * 1.6 + 3, ay - 1.2);
          }
        }
      }
      if (!L.pantalona) pisa(fx, ay, r, far);
    };
    const pisa = (fx, ay, r, far) => {
      g.save();
      g.translate(fx, ay);
      if (r) g.rotate(-r);
      // cano do coturno
      if (ct == 'tatico') {
        R(g, -4.6, -5.6, 9, 8.6, 1.6, far ? '#0c0c0f' : '#17181c');
        for (let i = 0; i < 3; i++) Ln(g, 0.6, '#5a5f69', 1.4, -4 + i * 2.2, 4, -4.4 + i * 2.2);
      }
      sapato(g, F.sap, L.sh || '#2a2321', far);
      g.restore();
    };

    /* braços */
    // um ponto do cenário, medido a partir dos pés dele, visto de dentro do tronco inclinado
    const noTronco = (dx, yy) => {
      const ca = Math.cos(inc),
        sa = Math.sin(inc),
        d = yy - hy;
      return [dx * ca + d * sa, hy - dx * sa + d * ca];
    };
    const curta = ct == 'tee' || ct == 'camiseta' || ct == 'polo' || ct == 'avental',
      grosso =
        ct == 'puf' ? 1.34 : ct == 'moletom' || ct == 'couro' || ct == 'tatico' ? 1.14 : ct == 'blazer' ? 1.08 : 1;
    const braco = (far) => {
      const sx = (far ? F.of - 3 : F.os + 6.4) + (sent && !far ? 0.4 : 0),
        sy = hy - (far ? 26.4 : 26) + ty,
        ph = far ? w : w + Math.PI,
        U = 14,
        A = 12.6;
      // braço solto: a é o ângulo do ombro (0 = caído, positivo = para a frente) e d a dobra do cotovelo
      const solto = (a, d) => {
        const ex = sx + Math.sin(a) * U,
          ey = sy + Math.cos(a) * U;
        return [ex, ey, ex + Math.sin(a + d) * A, ey + Math.cos(a + d) * A];
      };
      // leva a palma até um ponto: o punho para um pouco antes, e nunca além do braço
      const ate = (tx, tyy, k2 = 1) => {
        const d = Math.hypot(tx - sx, tyy - sy) || 1,
          q = Math.min(1, (U + A + 3.6) / d) - 3.6 / d,
          px = sx + (tx - sx) * Math.max(0.2, q),
          py = sy + (tyy - sy) * Math.max(0.2, q);
        if (k2 == 1) return [px, py];
        const r = solto(-0.06, 0.2);
        return [r[2] + (px - r[2]) * k2, r[3] + (py - r[3]) * k2];
      };
      let hx,
        hyy,
        jx,
        jy,
        tipo = 'solta',
        ang = null, // giro da mão, quando não segue o antebraço
        leva = null; // o que ele segura, desenhado entre o braço e os dedos
      const gs = !sent && !mv && !o.air && o.idle;
      if (o.arm == 'bar' && o.acena && far) {
        [hx, hyy] = ate(27, hy - 46 + Math.sin(T * 11) * 1.4);
        tipo = 'aberta';
        ang = -1.2 + Math.sin(T * 11) * 0.35;
      } else if (o.arm == 'bar') {
        [hx, hyy] = ate(far ? 28 : 25.4, hy - 16.6);
        tipo = 'punho';
      } else if (o.ler && !(o.gole && !far)) {
        [hx, hyy] = ate(far ? 20.5 : 12.6, hy - 27 + Math.sin(T * 1.1) * 0.4);
        tipo = 'punho';
      } else if (o.gole && !far) {
        [hx, hyy] = ate(13.6, hy - 36.6);
        tipo = 'punho';
        ang = 0;
        leva = () => {
          g.save();
          g.translate(14.4, hy - 38.8);
          g.rotate(-0.42);
          xic(g, 0, 0, o.gole, 0.8);
          g.restore();
        };
      } else if (o.mao && !far) {
        // o que comprou vai na mão: sacola pendurada, ou comida na altura do peito, que sobe até a boca a cada mordida
        if (o.mao[2]) {
          [hx, hyy, jx, jy] = [...ate(2.6, hy + 0.6), undefined, undefined];
          tipo = 'punho';
          leva = () => xic(g, 3.4, hy + 11, o.mao[0], 1);
        } else {
          const m = o.mao[1];
          [hx, hyy] = ate(14 - 1.6 * m, hy - 20.6 - 16.4 * m);
          tipo = 'punho';
          leva = () => xic(g, 15.2 - 1.5 * m, hy - 24.6 - 15.4 * m, o.mao[0], 0.82);
        }
      } else if (o.mira && !far) {
        // gesto de ação: a mão vai até a coisa (o bicho, a planta, a panela) e fica ali enquanto ele age
        [hx, hyy] = ate(...noTronco(o.mira[0], o.mira[1]), o.mira[2] ?? 1);
        tipo = 'plana';
      } else if (o.ag > 0.4 && far && !mv) {
        // agachado, a outra mão apoia no joelho
        [hx, hyy] = ate(...noTronco(12, -14), Math.min(1, o.ag));
        tipo = 'plana';
      } else if (o.taco && !far) {
        // taco de sinuca apoiado no chão, seguro na altura do peito
        [hx, hyy] = ate(14.6, hy - 14);
        tipo = 'punho';
        ang = -0.1;
        leva = () => {
          Ln(g, 2.5, '#8a5a34', 17, -1, 15.4, -48);
          Ln(g, 1.9, '#e0bb84', 15.4, -48, 13.4, -110);
          Ln(g, 2, '#f4eee2', 13.4, -110, 13.3, -113);
          O(g, 13.3, -114, 1, '#4a9bd8');
        };
      } else if (L.gatos) {
        // os dois braços fazem um berço na frente do peito, para os gatos
        [hx, hyy] = ate(far ? 18 : 13.4, hy - 17.4 - (far ? 1.5 : 0));
        ang = far ? 0.3 : 0.05;
        tipo = 'plana';
      } else if (o.chuva && !far) {
        [hx, hyy] = ate(18, hy - 17);
        tipo = 'punho';
        ang = -0.2;
      } else if (o.toca) {
        const q = o.toca,
          u = 35 - ((q.no * 5) % 13) * 1.25 + (q.l < 0.5 ? Math.sin(T * 34) * 0.5 : 0);
        [hx, hyy] = far
          ? ate(4 + u * 0.9, hy - 9 - u * 0.436)
          : ate(9.4 + 1.4 * Math.exp(-q.n * 8), hy - 16.5 + 7.5 * Math.exp(-q.n * 9));
        tipo = 'punho';
      } else if (o.bate) {
        // bateria: a mão de cá no chimbal e nos pratos, a de lá na caixa; o braço sobe antes de cada batida
        const q = o.bate,
          e = Math.exp(-(far ? q.s : Math.min(q.h, q.k)) * (far ? 7 : 12));
        [hx, hyy] = ate(far ? 17 : 14, hy - (far ? 27 : 25) + (far ? 15 : 8) * e);
        tipo = 'punho';
        ang = 0.15;
        leva = () => {
          Ln(g, 1.7, '#e6cd9a', hx - 2, hyy + 0.6, hx + 15, hyy - 9 + (far ? 13 : 8) * e);
          O(g, hx + 15, hyy - 9 + (far ? 13 : 8) * e, 1.3, '#f3e2bb');
        };
      } else if (o.palma) {
        // batendo palma ou de braço para cima
        const e = Math.exp(-o.palma.c * 10);
        [hx, hyy] = o.palma.alto
          ? ate(far ? 15 : 9, hy - 52 + Math.sin(T * 9 + x) * 2)
          : ate(far ? 17 - 2 * e : 12 + 3 * e, hy - 27);
        tipo = 'plana';
      } else if (o.guit) {
        [hx, hyy] = ate(far ? 25 : 9.4, far ? hy - 25 + Math.sin(T * 3) * 1.6 : hy - 13 + Math.sin(T * 15) * 2.4);
        tipo = 'punho';
      } else if (gs && gs[0] == 'alonga') {
        // espreguiçar: os dois braços sobem pela frente
        [jx, jy, hx, hyy] = solto(-0.06 + (far ? 2.75 : 3.02) * gs[1], 0.2 + 0.12 * gs[1]);
      } else if (gs && !far && (gs[0] == 'oculos' || gs[0] == 'barba')) {
        // ajeitar os óculos ou coçar a barba: a mão sobe até o rosto e volta
        [hx, hyy] = ate(
          gs[0] == 'oculos' ? 9.4 : 8.6,
          gs[0] == 'oculos' ? hy - 44.6 : hy - 34.6 + Math.sin(T * 9) * 0.9,
          gs[1],
        );
        tipo = gs[1] > 0.5 ? 'punho' : 'solta';
      } else if ((o.arm || (fala && !mv && !sent && Math.sin(fala * 1.7) > 0.1)) && (o.taco ? far : !far)) {
        // gesto de conversa: cotovelo junto ao corpo, antebraço para a frente, palma aberta
        const t = o.arm ? T * 6 + x : fala * 6;
        [hx, hyy] = ate(16.4, hy - 22 + Math.sin(t) * 2.6);
        tipo = 'aberta';
        ang = -0.35 + Math.sin(t) * 0.2;
      } else if (sent) {
        // mão pousada na coxa
        [hx, hyy] = ate(far ? 13 : 9, hy - (far ? 4.8 : 3.6));
        ang = 0.2;
        tipo = 'plana';
      } else if (o.guia && !far) {
        // segurando a guia da cachorra: mão fechada à frente do quadril, balançando pouco
        [hx, hyy] = ate(15.5, hy - 7 + (mv ? Math.sin(T * 9) * 1.2 : 0));
        tipo = 'punho';
        P.mg = [hx, hyy];
      } else if (mv) {
        // balanço da caminhada: quase reto atrás, dobrando ao vir para a frente
        const kk = Math.cos(ph);
        [jx, jy, hx, hyy] = solto(0.02 + kk * 0.34, 0.2 + (1 + kk) * 0.17);
      } else if (o.air) [jx, jy, hx, hyy] = far ? solto(1.15, 0.75) : solto(-0.55, 0.45);
      else [jx, jy, hx, hyy] = far ? solto(0.1, 0.16) : solto(-0.1, 0.24);
      if (jx === undefined) [jx, jy] = junta(sx, sy, hx, hyy, U, A, 1);

      const b = F.braco,
        sk = far ? quente(L.s, 0.2) : L.s,
        skd = quente(L.s, far ? 0.36 : 0.22),
        c = far ? frio(cor, 0.26) : cor,
        cd = frio(cor, far ? 0.42 : 0.24),
        a1 = Math.atan2(hyy - jy, hx - jx);
      // sombra do braço no corpo, para ele não sumir dentro da roupa
      if (!far) {
        g.save();
        g.translate(1.6, 1.2);
        membro(g, sx, sy, jx, jy, hx, hyy, 3.9 * b * grosso, 3.3 * b * grosso, 2.4 * b, '#120c2026');
        g.restore();
      }
      if (curta) {
        membro(g, sx, sy, jx, jy, hx, hyy, 3.2 * b, 2.75 * b, 1.95 * b, skd, 1, 0.35);
        membro(g, sx, sy, jx, jy, hx, hyy, 3.1 * b, 2.65 * b, 1.9 * b, sk, 0.4, 0.35);
        // manga: até a metade do braço, com a barra
        const q = 0.68,
          mx = sx + (jx - sx) * q,
          my = sy + (jy - sy) * q,
          dx = (jx - sx) / U,
          dy = (jy - sy) / U;
        membro(g, sx, sy, sx + (mx - sx) * 0.5, sy + (my - sy) * 0.5, mx, my, 4.2 * b, 4.1 * b, 3.9 * b, cd);
        membro(g, sx, sy, sx + (mx - sx) * 0.5, sy + (my - sy) * 0.5, mx, my, 4.2 * b, 4 * b, 3.8 * b, c, 0.4);
        Ln(
          g,
          0.7,
          cd,
          mx - dx - dy * -3.7 * b,
          my - dy + dx * -3.7 * b,
          mx - dx - dy * 3.7 * b,
          my - dy + dx * 3.7 * b,
        );
      } else if (ct == 'puf') {
        // manga acolchoada: gomos cheios, um depois do outro
        const T1 = [];
        for (let i = 0; i < 4; i++) T1.push([sx + (jx - sx) * (i / 3.6), sy + (jy - sy) * (i / 3.6), 5 - i * 0.12, 0]);
        for (let i = 0; i < 4; i++)
          T1.push([jx + (hx - jx) * (0.08 + i / 3.7), jy + (hyy - jy) * (0.08 + i / 3.7), 4.6 - i * 0.24, 1]);
        const r0 = Math.atan2(jy - sy, jx - sx);
        for (const [px, py, r, f] of T1) {
          g.save();
          g.translate(px, py);
          g.rotate(f ? a1 : r0);
          O(g, 0.2, 0, 3.1, cd, r * 0.98);
          O(g, 0.2, -r * 0.16, 2.8, c, r * 0.8);
          V(g, 0, `M -1.1 ${N(-r * 0.72)} Q .4 ${N(-r * 0.3)} -.6 ${N(r * 0.1)}`, luz(cor, far ? 0.04 : 0.22), 0.8);
          g.restore();
        }
        g.save();
        g.translate(hx, hyy);
        g.rotate(a1);
        R(g, -1.6, -2.9, 2.6, 5.8, 1, frio(cor, 0.44));
        g.restore();
      } else {
        membro(g, sx, sy, jx, jy, hx, hyy, 4.1 * b * grosso, 3.5 * b * grosso, 2.7 * b * grosso, cd, 1, 0.2);
        membro(g, sx, sy, jx, jy, hx, hyy, 4 * b * grosso, 3.4 * b * grosso, 2.6 * b * grosso, c, 0.4, 0.2);
        if (!far) {
          Ln(g, 0.7, cd, jx - 2.4, jy - 1.4, jx + 1.4, jy - 0.4);
          Ln(g, 0.7, cd, jx - 2, jy + 1, jx + 1.6, jy + 1.2);
        }
        // punho da manga
        g.save();
        g.translate(hx, hyy);
        g.rotate(a1);
        R(
          g,
          -2.2,
          -2.7 * b * grosso,
          2.4,
          5.4 * b * grosso,
          0.8,
          ct == 'moletom' ? cd : ct == 'camisa' ? luz(c, 0.12) : cd,
        );
        g.restore();
      }
      if (leva) leva();
      mao(g, hx, hyy, ang ?? a1, tipo, sk, (F.fem ? 0.86 : 0.98) * (F.kid ? 0.86 : 1), L.unha);
    };

    const inclina = () => {
      if (!inc) return;
      g.translate(0, hy);
      g.rotate(inc);
      g.translate(0, -hy);
    };
    // ordem: braço de trás, pernas, tronco, cabeça, braço da frente
    g.save();
    inclina();
    if (o.arm != 'cabo') braco(1);
    g.restore();
    perna(w + Math.PI, 1);
    const saia = L.saia && !sent;
    if (saia) {
      const p = L.p,
        b0 = mv ? Math.sin(w) * 1.6 : 0;
      Pt(g, p, [
        'M',
        F.qt,
        hy - 4,
        'L',
        F.qf,
        hy - 4,
        'Q',
        14,
        hy + 10,
        14.4 + b0,
        hy + 25,
        'Q',
        0,
        hy + 29,
        -12.8 + b0,
        hy + 25,
        'Q',
        -13,
        hy + 8,
        F.qt,
        hy - 4,
        'Z',
      ]);
    }
    perna(w, 0);
    if (saia) {
      const p = L.p,
        ps = frio(p, 0.3),
        b0 = mv ? Math.sin(w) * 1.6 : 0;
      Pt(g, p, [
        'M',
        F.qt,
        hy - 4,
        'L',
        F.qf - 1,
        hy - 4,
        'Q',
        12.4,
        hy + 10,
        12.6 + b0,
        hy + 23.6,
        'Q',
        0,
        hy + 27.4,
        -12.6 + b0,
        hy + 24,
        'Q',
        -13,
        hy + 8,
        F.qt,
        hy - 4,
        'Z',
      ]);
      for (const q of [-7, -1.4, 4.4])
        Pt(g, 0, ['M', q * 0.6, hy + 4, 'Q', q, hy + 14, q * 1.15 + b0, hy + 24.6], ps, 0.8);
    }
    g.save();
    inclina();
    g.save();
    g.translate(0, hy + ty);
    guarda(g, `t${k}${sent ? 's' : ''}`, -24, -42, 48, 66, (q) => tronco(q, k, L, F, sent));
    if (L.bolsa && !sent && S.sc != 'home') guarda(g, 'bolsa' + k, -20, -33, 28, 48, (q) => bolsa(q, L.bolsa));
    if (o.badge || L.cra) guarda(g, 'cracha', -6, -33, 18, 28, cracha);
    g.restore();
    if (L.gatos) gatosNoColo(g, hy, o.semFuzz || (typeof fuzzFora == 'function' && fuzzFora()));
    // cabeça
    g.save();
    g.translate(1.6, hy + ty - 44.6);
    if (mv) g.rotate(0.02);
    if (o.ler && !o.gole) g.rotate(0.14);
    if (fala) g.rotate(Math.sin(fala * 5.2) * 0.035);
    g.scale(F.cab, F.cab);
    cabecaDe(g, k, L, F, o, x, fala);
    g.restore();
    if (o.ler) {
      const bx = 13.6,
        by = hy - 30 + Math.sin(T * 1.1) * 0.4;
      if (o.ler == 'livro') {
        Pt(g, '#a8321f', [
          'M',
          bx - 7,
          by - 9,
          'L',
          bx + 3,
          by - 5,
          'L',
          bx + 13,
          by - 10,
          'L',
          bx + 13,
          by + 3.4,
          'L',
          bx + 3,
          by + 7.4,
          'L',
          bx - 7,
          by + 3.4,
          'Z',
        ]);
        Pt(g, '#fff6e6', [
          'M',
          bx - 6,
          by - 10,
          'Q',
          bx,
          by - 10,
          bx + 3,
          by - 6.4,
          'Q',
          bx + 7,
          by - 11,
          bx + 12,
          by - 11,
          'L',
          bx + 12,
          by + 1.4,
          'Q',
          bx + 7,
          by + 1,
          bx + 3,
          by + 5,
          'Q',
          bx,
          by + 1.4,
          bx - 6,
          by + 2,
          'Z',
        ]);
        Ln(g, 0.6, '#00000033', bx + 3, by - 6, bx + 3, by + 5);
        for (let i = 0; i < 4; i++) {
          Ln(g, 0.5, '#00000026', bx - 4.4, by - 7 + i * 2.4, bx + 1.6, by - 4.4 + i * 2.4);
          Ln(g, 0.5, '#00000026', bx + 4.6, by - 5 + i * 2.4, bx + 10.6, by - 8 + i * 2.4);
        }
      } else if (o.ler == 'cel') {
        g.save();
        g.translate(bx + 3.4, by - 0.4);
        g.rotate(0.35);
        R(g, -3.6, -6.8, 7.2, 13, 1.4, '#17171a');
        R(g, -2.8, -5.8, 5.6, 11, 0.8, '#9ad9e6');
        g.restore();
        O(g, 9.4, hy - 40, 8, '#bfeaf214', 7);
      }
    }
    if (o.guit) {
      g.save();
      g.translate(4, hy - 9);
      g.rotate(1.12);
      const bx = o.guit == 'baixo',
        cg = bx ? ['#8b6a2c', '#e2b657'] : ['#b5301f', '#d8432f'];
      if (bx) {
        R(g, -1.9, -61, 3.8, 14, 1, '#6b3d1c');
        g.translate(0, -8);
      }
      R(g, -2, -52, 4, 44, 1, '#c98a45');
      R(g, -1.6, -52, 1.3, 44, 0.6, '#e0a95e');
      for (let i = 0; i < 7; i++) R(g, -2, -48 + i * 5, 4, 0.7, 0, '#efe6d4');
      R(g, -3.2, -62, 6.6, 11, [4, 1, 1, 1], '#17171a');
      for (let i = 0; i < 3; i++) {
        O(g, -3.8, -60 + i * 3.2, 0.9, '#c9ced4');
        O(g, 4, -60 + i * 3.2, 0.9, '#c9ced4');
      }
      if (bx) g.translate(0, 8);
      V(g, cg[0], 'M -5 -13 Q -15 -16 -11 -3 Q -17 13 0 14 Q 17 13 11 -3 Q 15 -15 5 -11 Z');
      V(g, cg[1], 'M -5 -12 Q -13.6 -14.6 -10 -3 Q -15.4 11.4 0 12.6 Q 14.4 11.6 9.6 -3 Q 13 -13 5 -10 Z');
      V(g, '#ffffff2e', 'M -8.6 -11 Q -11.6 -10 -9 -3 Q -12.6 5 -8 8.4 Q -10 2 -7 -3 Q -8.6 -8 -5.4 -10.6 Z');
      R(g, -4.8, -6, 9.6, 13, 2.5, '#fff6e6');
      R(g, -3.4, -4, 6.8, 2, 1, '#17171a');
      R(g, -3.4, 1.4, 6.8, 2, 1, '#17171a');
      for (const q of [-1, 0, 1]) Ln(g, 0.35, '#e9edf0', q, -51, q, 8);
      R(g, -3.6, 8, 7.2, 1.8, 0.6, '#c9ced4');
      g.restore();
      Ln(g, 2, '#17171a', -5.6, hy - 29.6, -9.4, hy - 10);
    }
    if (o.arm != 'cabo') braco(0);
    if (o.chuva) guardaChuva(g, 18, hy - 29.6);
    g.restore();
    g.restore();
  }
  function guardaChuva(g, x, y) {
    Ln(g, 1.6, '#3b3b46', x, y + 13, x, y - 44);
    Pt(g, 0, ['M', x, y + 13, 'Q', x, y + 18, x + 3.4, y + 16.6], '#7a4a2a', 1.8);
    g.save();
    g.translate(x, y);
    V(g, '#b5301f', 'M -34 -30 Q -28 -58 0 -59 Q 28 -58 34 -30 Q 23 -36 12 -31 Q 0 -37 -12 -31 Q -23 -36 -34 -30 Z');
    V(
      g,
      '#d8432f',
      'M -34 -30 Q -28 -58 0 -59 Q -10 -52 -12 -31 Q -23 -36 -34 -30 Z M 12 -31 Q 10 -52 0 -59 Q 28 -58 34 -30 Q 23 -36 12 -31 Z',
    );
    V(g, '#ffffff24', 'M -27 -40 Q -20 -54 -4 -57.4 Q -14 -51 -18 -37 Z');
    V(g, 0, 'M 0 -59 L 0 -62.4', '#3b3b46', 1.6);
    g.restore();
  }
  // só a cabeça, para quem está deitado (a rede, a cama)
  function cabeca(g, L, o, x) {
    const k = Object.keys(LOOK).find((q) => LOOK[q] == L) || 'teo';
    cabecaDe(g, k, L, forma(k, L), o, x || 0, 0);
  }
  return {
    person,
    cabeca,
    cabecaDe,
    forma,
    fem: (k) => FEM.has(k),
    membro,
    sapato,
    mao,
    V,
    quente,
    frio,
    luz,
    guarda,
    limpa: () => SPR.clear(),
    n: () => SPR.size,
  };
})();
const person = (g, ...a) => (g.eh3 ? g.gente(a) : CORPO.person(g, ...a)),
  cabeca = CORPO.cabeca;
