// Luz e matéria para o que é pintado em 2D por cima da cena: minijogos, retratos e cartões.
'use strict';
const TEX2 = {};
// uma das texturas do motor 3D, tingida: madeira, grama, reboco. Enquanto carrega (ou se não puder), devolve null
function tingida(nome, cor, ct = 1.25) {
  const ch = nome + cor + ct;
  if (ch in TEX2) return TEX2[ch];
  TEX2[ch] = null;
  const im = new Image();
  im.onload = () => {
    try {
      const q = document.createElement('canvas');
      q.width = q.height = 256;
      const z = q.getContext('2d');
      z.drawImage(im, 0, 0, 256, 256);
      const d = z.getImageData(0, 0, 256, 256),
        p = d.data,
        k = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
      for (let i = 0; i < p.length; i += 4) {
        const a = Math.pow(p[i] / 128, ct);
        for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, k[j] * a);
        p[i + 3] = 255;
      }
      z.putImageData(d, 0, 0);
      TEX2[ch] = q;
    } catch (e) {
      // aberto direto do arquivo, o navegador não deixa ler a imagem: fica a cor lisa
    }
  };
  im.src = 'mat/' + nome + '.webp';
  return null;
}
// prepara a cor de preenchimento com a textura, na escala pedida
function forro(g, nome, cor, esc = 0.5, ct) {
  const q = tingida(nome, cor, ct);
  if (!q) return cor;
  const p = g.createPattern(q, 'repeat');
  p.setTransform?.(new DOMMatrix([esc, 0, 0, esc, 0, 0]));
  return p;
}
// o lugar onde ele está, fora de foco, como fundo do jogo. Sem o motor 3D, um degradê na cor pedida
function fundoMg(m, bw, bh, cor, o = {}) {
  let q = null;
  if (typeof M3 != 'undefined' && M3.on)
    M3.foto((f) => {
      const sh = Math.min(f.height, (f.width * bh) / bw);
      q = desfoca(f, 0, cl(f.height * (o.y ?? 0.58) - sh * 0.6, 0, f.height - sh), f.width, sh, bw * 2, bh * 2, 40);
    });
  return (g) => {
    if (q) g.drawImage(q, 0, 0, bw, bh);
    else {
      const d = g.createLinearGradient(0, 0, 0, bh);
      d.addColorStop(0, aclara(cor, 0.12));
      d.addColorStop(1, esfria(cor, 0.25));
      g.fillStyle = d;
      g.fillRect(0, 0, bw, bh);
    }
    if (o.breu) {
      g.fillStyle = o.breu;
      g.fillRect(0, 0, bw, bh);
    }
  };
}
// gente com volume: desenha num papel à parte, aplica a luz e cola
const FIGS = {};
function figuras(g, m, luz, fria, f) {
  const q = (FIGS.q ??= document.createElement('canvas'));
  if (q.width != m.width || q.height != m.height) ((q.width = m.width), (q.height = m.height));
  const z = q.getContext('2d'),
    d = m.width / m.clientWidth;
  z.setTransform(1, 0, 0, 1, 0, 0);
  z.clearRect(0, 0, q.width, q.height);
  z.setTransform(d, 0, 0, d, 0, 0);
  f(z);
  // em aparelho lento a luz nas pessoas é a primeira coisa a sair
  const t0 = performance.now(),
    dt = t0 - (FIGS.t || 0);
  FIGS.t = t0;
  if (dt < 400) FIGS.m = (FIGS.m ?? 16) * 0.94 + dt * 0.06;
  if (!(FIGS.fora ||= FIGS.m > 42)) volume(z, luz, fria, 1);
  g.drawImage(q, 0, 0, m.clientWidth, m.height / d);
}
function esfera(g, x, y, r, cor, sombra = 1) {
  if (sombra) {
    const s = g.createRadialGradient(x + r * 0.35, y + r * 0.5, r * 0.3, x + r * 0.35, y + r * 0.5, r * 1.35);
    s.addColorStop(0, '#00000070');
    s.addColorStop(1, '#00000000');
    g.fillStyle = s;
    g.beginPath();
    g.arc(x + r * 0.35, y + r * 0.5, r * 1.35, 0, 7);
    g.fill();
  }
  const q = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
  q.addColorStop(0, aclara(cor, 0.75));
  q.addColorStop(0.28, aclara(cor, 0.16));
  q.addColorStop(0.72, cor);
  q.addColorStop(1, esfria(cor, 0.5));
  g.fillStyle = q;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}
// clarão redondo que soma luz
function clarao(g, x, y, r, cor, a = 1) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, cor + 'cc');
  q.addColorStop(0.35, cor + '55');
  q.addColorStop(1, cor + '00');
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
function vinheta(g, bw, bh, a = 'a0') {
  const q = g.createRadialGradient(
    bw / 2,
    bh * 0.45,
    Math.min(bw, bh) * 0.35,
    bw / 2,
    bh / 2,
    Math.hypot(bw, bh) * 0.58,
  );
  q.addColorStop(0, '#0d071400');
  q.addColorStop(1, '#0d0714' + a);
  g.fillStyle = q;
  g.fillRect(0, 0, bw, bh);
}
// letreiro de resultado no meio do jogo, com contorno de luz
function letra(g, s, x, y, tam, cor = '#fff6e6') {
  g.save();
  g.font = `700 ${tam}px "Baloo 2",sans-serif`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.strokeStyle = '#14101ccc';
  g.lineWidth = tam * 0.28;
  g.strokeText(s, x, y);
  g.fillStyle = cor;
  g.fillText(s, x, y);
  g.restore();
}
// o quadro do cartão: uma foto de verdade do lugar onde ele está. Devolve falso quando não há cena em 3D
const POSE = {};
function fotoViva(m) {
  if (typeof M3 == 'undefined' || !M3.on || m.dataset.v == 'luneta') return false;
  const w = m.clientWidth,
    h = m.clientHeight,
    d = Math.min(2, devicePixelRatio || 1);
  if (!w || !h) return false;
  m.width = w * d;
  m.height = h * d;
  const g = m.getContext('2d'),
    poe = (q, sx, sy, sw, sh) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingQuality = 'high';
      g.drawImage(q, sx, sy, sw, sh, 0, 0, m.width, m.height);
      g.setTransform(d, 0, 0, d, 0, 0);
      vinheta(g, w, h, '60');
    };
  if (m.dataset.v == 'estrada') {
    // o convite para a estrada: retrato dela, de dia ou de noite
    const k = nightK(S.t) > 0.5 ? 'noite' : 'dia',
      im = (POSE[k] ??= new Image()),
      ok = () => {
        const sh = Math.min(im.naturalHeight, (im.naturalWidth * h) / w),
          sw = (sh * w) / h;
        poe(im, (im.naturalWidth - sw) * 0.4, im.naturalHeight - sh, sw, sh);
      };
    if (im.complete && im.naturalWidth) return (ok(), true);
    im.addEventListener('load', ok, { once: true });
    im.addEventListener('error', () => vistaEstrada(m, 'estrada'), { once: true });
    if (!im.src) im.src = `mat/estrada-${k}.webp`;
    return true;
  }
  M3.foto((q) => {
    if (!m.isConnected) return;
    const e = q.width / innerWidth,
      [ux, uy] = M3.tela(E ? E.x : S.x, FL, 1.9),
      px = (ux - cam) * KZ,
      py = uy * KZ + KY,
      sw = Math.min(q.width, Math.max(q.height * 0.6 * (w / h), Math.min(q.width, 390 * e))),
      sh = Math.min(q.height, (sw * h) / w);
    poe(q, cl(px * e - sw * 0.42, 0, q.width - sw), cl(py * e - sh * 0.88, 0, q.height - sh), sw, sh);
  });
  return true;
}
// paisagem dos cartões: céu com sol e nuvens, serras com ar entre elas, tudo com luz
function ceuVista(g, w, h, px = 0.76, py = 0.26) {
  const s = sky(S.t),
    n = nightK(S.t),
    q = g.createLinearGradient(0, 0, 0, h * 0.75);
  q.addColorStop(0, s[0]);
  q.addColorStop(1, s[1]);
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  if (n > 0.45)
    for (let i = 0; i < 40; i++) O(g, (i * 83) % w, (i * 37) % (h * 0.5), 0.5 + (i % 3) * 0.35, '#ffffffb0');
  clarao(g, w * px, h * py, h * 0.7, n > 0.5 ? '#a9c4ff' : '#ffd890', n > 0.5 ? 0.4 : 0.42);
  O(g, w * px, h * py, h * 0.1, n > 0.5 ? '#f4f1e6' : '#fffbe8');
  g.save();
  g.globalAlpha = 0.85 - n * 0.6;
  for (const [x, y, k] of [
    [0.2, 0.2, 1],
    [0.52, 0.12, 0.7],
    [0.96, 0.4, 0.85],
  ])
    // primeiro a sombra da nuvem inteira, depois a parte clara, para as bolas virarem uma massa só
    for (const [cor, dy, e] of [
      [mix('#c3d2e4', '#5a5f86', n), 0.22, 1.12],
      [mix('#ffffff', '#7d82a8', n), 0, 1],
    ])
      for (let i = 0; i < 6; i++) {
        const r = h * k * (0.045 + 0.055 * Math.sin(((i + 0.7) / 6.4) * Math.PI));
        O(g, w * x + (i - 2.5) * h * 0.075 * k, h * y + r * dy - r * 0.3, r * e, cor, r * e * 0.92);
      }
  g.restore();
}
// uma serra: contorno de onda, luz no alto e ar azulado embaixo
function serra(g, w, h, y, a, f, cor, ph = 0, perto = 0) {
  const topo = (x) => y - a * Math.sin(x * f + ph) - a * 0.4 * Math.sin(x * f * 2.7 + ph * 2),
    tr = () => {
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w + 4; x += 4) g.lineTo(x, topo(x));
      g.lineTo(w, h);
      g.closePath();
    },
    q = g.createLinearGradient(0, y - a * 1.3, 0, y + a * 1.3 + h * 0.16);
  tr();
  g.fillStyle = perto ? forro(g, 'grama', cor, 0.3, 0.55) : cor;
  g.fill();
  q.addColorStop(0, '#ffffff3a');
  q.addColorStop(0.3, '#ffffff00');
  q.addColorStop(1, perto ? '#0d201850' : mix('#dfeef5', '#25405a', nightK(S.t)) + '80');
  g.fillStyle = q;
  g.fill();
  // copas de árvore na crista
  if (perto != 1) {
    g.fillStyle = esfria(cor, 0.16);
    for (let i = 0; i < w / 3; i++) {
      const x = i * 3 + hzn2(i + ph * 7) * 2,
        r = 1 + hzn2(i * 3 + ph) * 1.5;
      if (Math.sin(i * 0.11 + ph * 5) > -0.2) {
        g.beginPath();
        g.arc(x, topo(x) + 0.5, r, 0, 7);
        g.fill();
      }
    }
  }
}
const hzn2 = (i) => Math.abs((Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1);
// a cidade no vale: casario em fileiras, com telhado, sombra e janela acesa de noite, e a torre da Matriz
function vilarejo(g, w, h, y = 0.7, q = 1, x0 = 0, lw = w) {
  const n = nightK(S.t),
    N = (a, b) => mix(a, b, n * 0.78);
  for (let l = 0; l < 3; l++)
    for (let i = 0; i < 15; i++) {
      const u = (i + hzn2(i * 7 + l * 31)) / 15,
        k = (0.72 + l * 0.2) * q,
        x = x0 + lw * (0.1 - l * 0.03) + u * lw * (0.8 + l * 0.06),
        b = h * (y + l * 0.055 * q) + hzn2(i * 3 + l) * 3,
        a = (7 + hzn2(i * 5 + l * 11) * (l ? 9 : 20)) * k,
        v = (8 + hzn2(i + l * 5) * 5) * k,
        caps = l == 1 && i == 4;
      O(g, x + v / 2, b, v * 0.62, '#0d201850', 2 * q);
      R(
        g,
        x,
        b - a,
        v,
        a,
        0.6,
        N(caps ? '#ffc21a' : ['#f3ede2', '#f0d9b0', '#e8b79a', '#dfe6e2', '#cfe0dc'][(i * 3 + l) % 5], '#22405a'),
      );
      R(g, x + v * 0.62, b - a, v * 0.38, a, 0, '#2a14342e');
      if (a < 13 * q && !caps)
        Pt(g, N('#c0603f', '#3a2a38'), ['M', x - q, b - a, 'L', x + v / 2, b - a - 4 * k, 'L', x + v + q, b - a, 'Z']);
      for (let t = 0; t < a / (4.6 * q) - 1; t++)
        for (const c2 of [0.2, 0.58])
          if (n > 0.3 ? hzn2(i + l * 9 + t * 3 + c2) > 0.45 : 1)
            R(g, x + v * c2, b - a + (1.6 + t * 4.4) * q, 1.7 * q, 2.1 * q, 0, n > 0.3 ? '#ffd98a' : '#7f9aa6b0');
    }
  // a Matriz, azul-clara, com a agulha dourada
  const x = x0 + lw * 0.53,
    b = h * (y + 0.04);
  R(g, x - 5 * q, b - 14 * q, 19 * q, 14 * q, 0.5, N('#cdeaf6', '#35687a'));
  R(g, x, b - 26 * q, 9 * q, 26 * q, 0.5, N('#dcf1fa', '#3f7488'));
  R(g, x + 6 * q, b - 26 * q, 3 * q, 26 * q, 0, '#2a143426');
  O(g, x + 4.5 * q, b - 21 * q, 1.7 * q, n > 0.3 ? '#ffe9a8' : '#fffdf4');
  Pt(g, N('#e0b04a', '#7a6a42'), [
    'M',
    x - q,
    b - 26 * q,
    'L',
    x + 4.5 * q,
    b - 46 * q,
    'L',
    x + 10 * q,
    b - 26 * q,
    'Z',
  ]);
}
// o que a luneta mostra: a cidade, o gavião, a estrada entre os morros ou as voltas do rio
function vistaLuneta(g, w, h, k = 0) {
  const n = nightK(S.t),
    N = (a, b = '#17464c') => mix(a, b, n * 0.8),
    cx = w / 2,
    cy = h / 2,
    r = Math.min(w, h) * 0.47,
    X = (u) => cx + u * r,
    Y = (v) => cy + v * r;
  g.fillStyle = '#0c0912';
  g.fillRect(0, 0, w, h);
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, 7);
  g.clip();
  g.save();
  g.translate(cx - r, 0);
  ceuVista(g, r * 2, h, k == 1 ? 0.24 : 0.78, 0.22);
  g.restore();
  const alto = k == 1 ? 0.3 : 0;
  serra(g, w, h, h * (0.4 + alto), 15, 0.018, N('#a9c4d2', '#1f4a58'), 0.4);
  serra(g, w, h, h * (0.5 + alto), 13, 0.024, N('#86ac9c', '#1a4850'), 1.4);
  if (k == 0) {
    serra(g, w, h, h * 0.6, 5, 0.03, N('#84b266', '#163e3c'), 2, 1);
    vilarejo(g, w, h, 0.66, 1.5, cx - r * 1.1, r * 2.1);
    serra(g, w, h, h * 0.9, 4, 0.04, N('#5d9a4c', '#12383a'), 1, 1);
  } else if (k == 1) {
    serra(g, w, h, h * 0.92, 6, 0.03, N('#5d9a4c', '#12383a'), 1, 1);
    // gavião de asa aberta, visto de baixo
    const a = N('#5b4030', '#241c22'),
      b = N('#a07a55', '#3a2e34');
    g.save();
    g.translate(cx, Y(-0.1));
    g.rotate(-0.12);
    g.scale(r / 62, r / 62);
    for (const d of [-1, 1]) {
      Pt(g, a, [
        'M',
        d * 3,
        -3,
        'Q',
        d * 18,
        -14,
        d * 34,
        -9,
        'L',
        d * 47,
        -3,
        'L',
        d * 42,
        -1,
        'L',
        d * 46,
        3,
        'L',
        d * 39,
        3,
        'L',
        d * 41,
        7,
        'L',
        d * 33,
        5,
        'Q',
        d * 18,
        5,
        d * 3,
        8,
        'Z',
      ]);
      Pt(g, b, ['M', d * 4, -1, 'Q', d * 18, -9, d * 32, -5, 'L', d * 31, 1, 'Q', d * 17, 1, d * 4, 5, 'Z']);
      for (let i = 0; i < 5; i++) Ln(g, 0.8, a, d * (10 + i * 5), -5 + i * 0.5, d * (9 + i * 5.4), 3);
    }
    Pt(g, a, ['M', -4, 7, 'L', -9, 22, 'Q', 0, 26, 9, 22, 'L', 4, 7, 'Z']);
    for (let i = 0; i < 3; i++) Ln(g, 1.2, b, -5 - i, 12 + i * 3.6, 5 + i, 12 + i * 3.6);
    O(g, 0, 2, 5, b, 11);
    O(g, 0, -10, 4.2, a, 4.8);
    Pt(g, '#f0b23a', ['M', -1.4, -14, 'L', 1.4, -14, 'L', 0, -18, 'Z']);
    g.restore();
  } else if (k == 2) {
    serra(g, w, h, h * 0.62, 12, 0.03, N('#84b266', '#163e3c'), 2, 1);
    // a estrada aparece e some, cada vez mais larga
    for (const [a, b, u, v, l] of [
      [0.42, -0.02, 0.1, 0.06, 2.2],
      [-0.2, 0.18, 0.36, 0.3, 4.4],
    ]) {
      const p = ['M', X(a), Y(b), 'Q', X((a + u) / 2 + 0.24), Y((b + v) / 2 + 0.02), X(u), Y(v)];
      Pt(g, 0, p, N('#6c6a70', '#2a3440'), l);
      Pt(g, 0, p, '#ffd04a', l * 0.14);
    }
    serra(g, w, h, h * 0.76, 10, 0.036, N('#6fa552', '#143a3a'), 4.4, 1);
    Pt(g, forro(g, 'asfalto', N('#6c6a70', '#2a3440'), 0.3), [
      'M',
      X(0.02),
      Y(0.5),
      'Q',
      X(0.3),
      Y(0.66),
      X(-0.12),
      Y(1.05),
      'L',
      X(0.4),
      Y(1.05),
      'Q',
      X(0.52),
      Y(0.7),
      X(0.12),
      Y(0.5),
      'Z',
    ]);
    Pt(g, 0, ['M', X(0.07), Y(0.5), 'Q', X(0.42), Y(0.68), X(0.15), Y(1.05)], '#ffd04a', 1.6);
  } else {
    serra(g, w, h, h * 0.54, 4, 0.03, N('#84b266', '#163e3c'), 2, 1);
    // as duas voltas do rio fecham um coração no pasto
    const co = (s) => [
      'M',
      X(-1.05),
      Y(0.2),
      'C',
      X(-0.6),
      Y(0.1),
      X(-0.2),
      Y(0.5),
      X(0),
      Y(0.72 * s),
      'C',
      X(-0.62),
      Y(0.42),
      X(-0.44),
      Y(0.02),
      X(-0.18),
      Y(0.08),
      'Q',
      X(-0.03),
      Y(0.12),
      X(0),
      Y(0.26),
      'Q',
      X(0.03),
      Y(0.12),
      X(0.18),
      Y(0.08),
      'C',
      X(0.44),
      Y(0.02),
      X(0.62),
      Y(0.42),
      X(0.02),
      Y(0.72 * s),
      'C',
      X(0.3),
      Y(0.62),
      X(0.7),
      Y(0.44),
      X(1.05),
      Y(0.56),
    ];
    Pt(g, 0, co(1), N('#4f7f3a', '#10302e'), 9);
    Pt(g, 0, co(1), N('#6fb6cf', '#2a6070'), 6);
    Pt(g, 0, co(1), '#ffffff50', 1.2);
    for (let i = 0; i < 46; i++) {
      const u = hzn2(i * 3) * 1.8 - 0.9,
        v = 0.1 + hzn2(i * 7 + 2) * 0.8;
      if (Math.abs(u) < 0.6 && v < 0.74) continue;
      O(g, X(u) + 2, Y(v) + 3, 5, '#0d201850', 2);
      O(g, X(u), Y(v), 4.6, N('#3f7a35', '#123632'), 4);
      O(g, X(u) - 1.2, Y(v) - 1.3, 2.6, N('#7fb04e', '#1f4a44'), 2);
    }
  }
  // o vidro: borda escura, reflexo curvo e a mira fina
  const q = g.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
  q.addColorStop(0, '#0c091200');
  q.addColorStop(0.8, '#0c091238');
  q.addColorStop(1, '#0c0912e6');
  g.fillStyle = q;
  g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.strokeStyle = '#ffffff30';
  g.lineWidth = r * 0.07;
  g.beginPath();
  g.arc(cx, cy, r * 0.86, 3.5, 4.5);
  g.stroke();
  g.restore();
  g.strokeStyle = '#ffffff40';
  g.lineWidth = 1;
  g.beginPath();
  for (const [a, b] of [
    [1, 0],
    [0, 1],
  ])
    for (const d of [-1, 1])
      (g.moveTo(cx + a * d * r * 0.12, cy + b * d * r * 0.12), g.lineTo(cx + a * d * r * 0.3, cy + b * d * r * 0.3));
  g.stroke();
  const lt = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  lt.addColorStop(0, '#f3d9a0');
  lt.addColorStop(0.45, '#8a6a3c');
  lt.addColorStop(1, '#3a2a1e');
  g.strokeStyle = lt;
  g.lineWidth = 8;
  g.beginPath();
  g.arc(cx, cy, r, 0, 7);
  g.stroke();
}
