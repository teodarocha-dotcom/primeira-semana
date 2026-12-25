// Moto e cenários, tudo desenhado em canvas.
'use strict';
const $ = (i) => document.getElementById(i),
  cv = $('cv'),
  c = cv.getContext('2d'),
  rnd = (a, b) => a + Math.random() * (b - a),
  cl = (v, a, b) => Math.max(a, Math.min(b, v));
const FL = 250,
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let S,
  mode = 'title',
  W = 0,
  H = 0,
  sk = 1,
  oy = 0,
  cam = 0,
  vw = 300,
  keys = {},
  P = { f: 1, w: 0, mv: false, v: 0, r: false },
  T = 0,
  D = null,
  near = null;
/* moto elétrica própria do jogo: alta, pneu de trilha, disco nas duas rodas */
function moto(g, x, y, f = 1, roll = 0, on = 0, lean = 0) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  g.rotate(-lean);
  O(g, 1, 1, 44, '#0003', 4);
  for (const q of [-29, 31]) {
    O(g, q, -13, 13, '#1c1d20');
    for (let i = 0; i < 12; i++) {
      const a = roll + i * 0.5236;
      Ln(
        g,
        2.6,
        '#1c1d20',
        q + Math.cos(a) * 12.6,
        -13 + Math.sin(a) * 12.6,
        q + Math.cos(a) * 13.6,
        -13 + Math.sin(a) * 13.6,
      );
    }
    O(g, q, -13, 8.6, '#c9ced4');
    O(g, q, -13, 7, '#5d646d');
    for (let i = 0; i < 5; i++) {
      const a = roll + i * 1.2566;
      Ln(g, 1.8, '#c9ced4', q, -13, q + Math.cos(a) * 7.5, -13 + Math.sin(a) * 7.5);
    }
    O(g, q, -13, 4, '#f0921e');
    O(g, q, -13, 1.8, '#fff');
  }
  Ln(g, 4.5, '#30343a', -29, -13, -10, -19);
  Ln(g, 3, '#f0921e', -25, -17, -19, -34);
  for (let i = 0; i < 3; i++) Ln(g, 1.5, '#30343a', -26 + i * 1.6, -21 - i * 4, -20 + i * 1.6, -22 - i * 4);
  Ln(g, 4, '#8d949c', 31, -13, 22, -46);
  Ln(g, 5, '#30343a', 24, -38, 19, -58);
  g.fillStyle = '#30343a';
  g.beginPath();
  g.moveTo(-38, -34);
  g.lineTo(-10, -35);
  g.lineTo(-7, -20);
  g.lineTo(14, -20);
  g.lineTo(18, -28);
  g.lineTo(22, -26);
  g.lineTo(17, -14);
  g.lineTo(-13, -14);
  g.lineTo(-24, -26);
  g.closePath();
  g.fill();
  g.fillStyle = '#e9ebec';
  g.beginPath();
  g.moveTo(-41, -39);
  g.lineTo(-11, -37);
  g.lineTo(-13, -24);
  g.lineTo(-24, -28);
  g.closePath();
  g.fill();
  R(g, -22, -34, 9, 3, 1.5, '#f0921e');
  g.fillStyle = '#e9ebec';
  g.beginPath();
  g.moveTo(15, -24);
  g.lineTo(14, -54);
  g.lineTo(24, -56);
  g.lineTo(31, -40);
  g.lineTo(23, -28);
  g.closePath();
  g.fill();
  Ln(g, 2.4, '#f0921e', 18, -50, 25, -36);
  g.fillStyle = '#30343a';
  g.beginPath();
  g.moveTo(18, -27);
  g.quadraticCurveTo(34, -34, 46, -22);
  g.lineTo(42, -20);
  g.quadraticCurveTo(32, -28, 20, -23);
  g.fill();
  R(g, -37, -43, 31, 6, 3, '#17181b');
  Ln(g, 2.4, '#30343a', -36, -44, -46, -46, -46, -41);
  R(g, -45, -38, 4, 4, 1, '#d8432f');
  Ln(g, 3, '#17181b', 19, -57, 14, -63, 8, -62);
  O(g, 7.5, -62, 2.4, '#17181b');
  Ln(g, 1.6, '#30343a', 15, -63, 12, -72);
  O(g, 12, -74, 4, '#30343a', 3);
  R(g, 18, -64, 7, 5, 1.5, on ? '#8fe3d8' : '#30343a');
  R(g, 24, -54, 7, 6, 2, '#fff6d8');
  if (!on) Ln(g, 2.6, '#30343a', -8, -15, -13, -1);
  g.restore();
  if (on > 1 || (on && nightK(S.t) > 0.2)) {
    // on = 2 força o farol aceso, como dentro do túnel
    const n = on > 1 ? Math.max(0.85, nightK(S.t)) : nightK(S.t);
    // facho do farol: forte perto da lanterna, sumindo aos poucos
    const fa = c.createLinearGradient(x + f * 28, 0, x + f * 210, 0);
    fa.addColorStop(0, '#fff1c066');
    fa.addColorStop(0.5, '#fff1c026');
    fa.addColorStop(1, '#fff1c000');
    c.save();
    c.globalAlpha = n;
    c.fillStyle = fa;
    c.beginPath();
    c.moveTo(x + f * 28, y - 53);
    c.lineTo(x + f * 210, y - 86);
    c.lineTo(x + f * 210, y + 8);
    c.lineTo(x + f * 28, y - 47);
    c.fill();
    c.restore();
    glow(x + f * 29, y - 50, 20, '#fff1c0cc', n);
  }
}

/* céu e luz */
const SKY = [
  [300, '#0c3440', '#1f5a63'],
  [420, '#f7a072', '#ffe0b0'],
  [540, '#79c6d9', '#e6f4e6'],
  [960, '#79c6d9', '#fdf0cf'],
  [1070, '#e8684a', '#ffc77d'],
  [1150, '#7d3350', '#e8794f'],
  [1230, '#0c3440', '#1f5a63'],
  [1500, '#092530', '#17454f'],
];
const chuva = () => S.day == 2 || S.day == 8 || (S.day > 13 && (S.day * 5) % 9 == 2);
function sky(t) {
  let i = 0;
  while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
  const a = SKY[i],
    b = SKY[i + 1],
    k = cl((t - a[0]) / (b[0] - a[0]), 0, 1),
    z = chuva() ? 0.55 : 0;
  return [mix(mix(a[1], b[1], k), '#6f8790', z), mix(mix(a[2], b[2], k), '#a9b8b8', z)];
}
const nightK = (t) => (t < 420 ? 1 : cl((t - 1070) / 130, 0, 1));
function grad(y0, y1, a, b) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
const GLOW = {};
function glow(x, y, r, col, a = 1) {
  if (a <= 0) return;
  let s = GLOW[col];
  if (!s) {
    s = GLOW[col] = document.createElement('canvas');
    s.width = s.height = 128;
    const g = s.getContext('2d'),
      q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, col);
    q.addColorStop(1, col.slice(0, 7) + '00');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.min(1, a);
  c.drawImage(s, x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function win(x, y, w, h, fr = '#fff6e6') {
  const s = sky(S.t);
  R(c, x - 5, y - 5, w + 10, h + 10, 5, fr);
  c.fillStyle = grad(y, y + h, s[0], s[1]);
  c.fillRect(x, y, w, h);
  const n = nightK(S.t);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#0f4d5066';
    const q = 12 + ((i * 37) % 19);
    c.fillRect(x + (i * w) / 4, y + h - q, w / 4 - 2, q);
    if (n > 0.4) R(c, x + (i * w) / 4 + 4, y + h - q + 4, 3, 3, 0, '#ffd98a');
  }
  if (chuva())
    for (let i = 0; i < 9; i++)
      Ln(
        c,
        1,
        '#ffffff77',
        x + (i * w) / 9 + 3,
        y + ((T * 70 + i * 23) % (h - 8)),
        x + (i * w) / 9 + 2,
        y + ((T * 70 + i * 23) % (h - 8)) + 7,
      );
  c.fillStyle = fr;
  c.fillRect(x + w / 2 - 2, y, 4, h);
  c.fillRect(x, y + h / 2 - 2, w, 4);
  R(c, x - 9, y + h + 4, w + 18, 5, 2, fr);
  if (n < 0.9 && !chuva()) {
    c.save();
    c.globalAlpha = 0.16 * (1 - n);
    c.fillStyle = '#fff3c4';
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x + w, y + h);
    c.lineTo(x + w + 50, FL + 30);
    c.lineTo(x + 20, FL + 30);
    c.fill();
    c.restore();
  }
}
function plant(x, y, s = 1, lv = 5) {
  const sw = Math.sin(T + x) * 2;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  [-0.15, 0.3, -0.6, 0.75, -1.1, 1.15].slice(0, 1 + lv).forEach((a, i) => {
    c.save();
    c.translate(0, -18);
    c.rotate(a * 0.8 + sw * 0.012);
    O(c, 0, -17, 6, i % 2 ? '#2f7d5b' : '#3f9a6b', 17);
    Ln(c, 1, '#ffffff30', 0, -4, 0, -30);
    c.restore();
  });
  R(c, -12, -20, 24, 20, [2, 2, 7, 7], '#c8553d');
  R(c, -14, -22, 28, 6, 2, '#dd6b4f');
  R(c, -12, -16, 6, 16, 2, '#00000018');
  c.restore();
}
function lamp(x, y, on, col = '#d8432f') {
  c.fillStyle = '#2b2320';
  c.fillRect(x - 0.8, -900, 1.6, 900 + y);
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y + 14, 15, Math.PI, 0);
  c.fill();
  O(c, x, y + 15, 5, '#fff1c0');
  glow(x, y + 20, 120, '#ffcf7a55', on);
}
function txt(s, x, y, z, f, al = 'center') {
  c.fillStyle = f;
  c.font = '700 ' + z + 'px "Baloo 2",sans-serif';
  c.textAlign = al;
  c.fillText(s, x, y);
}
function room(w, wall, base, floor, tr = '#fff6e6') {
  c.fillStyle = wall;
  c.fillRect(-900, -900, w + 1800, FL + 900);
  c.fillStyle = grad(-250, FL - 60, '#00000030', '#00000000');
  c.fillRect(-900, -900, w + 1800, FL + 840);
  c.fillStyle = base;
  c.fillRect(-900, FL - 62, w + 1800, 62);
  c.fillStyle = tr;
  c.fillRect(-900, FL - 65, w + 1800, 4);
  c.fillStyle = '#0000001f';
  c.fillRect(-900, FL - 6, w + 1800, 6);
  c.fillStyle = floor;
  c.fillRect(-900, FL, w + 1800, 900);
  for (let i = 0; i < 9; i++) {
    const y = FL + 14 + i * i * 5 + i * 14;
    Ln(c, 2, '#0000001c', -900, y, w + 900, y);
    for (let j = -3; j < w / 90 + 4; j++)
      Ln(c, 1.5, '#00000016', j * 90 + (i % 2) * 45, y, j * 90 + (i % 2) * 45, y + 24 + i * 10);
  }
}
function door(x, col, sign) {
  R(c, x - 29, FL - 116, 58, 116, [8, 8, 0, 0], '#fff6e6');
  R(c, x - 24, FL - 111, 48, 111, [5, 5, 0, 0], col);
  R(c, x - 16, FL - 101, 32, 36, 3, '#ffffff40');
  R(c, x - 16, FL - 56, 32, 44, 3, '#00000014');
  O(c, x + 16, FL - 60, 3, '#f6b93b');
  if (sign) {
    R(c, x - 38, FL - 142, 76, 20, 6, '#2b2320');
    txt(sign, x, FL - 127, 13, '#fff');
  }
}
function cat(x, y = FL, zz, mimo) {
  O(c, x, y, 20, '#0003', 4);
  // ganhando carinho, ele se espicha contra a mão
  if (mimo) y -= Math.abs(Math.sin(T * 4.5)) * 1.6;
  O(c, x, y - 11 + (zz ? 2 : 0), 16, '#e08a3c', zz ? 9 : 11);
  for (const q of [-6, 0, 6]) Ln(c, 2, '#b9661f', x + q, y - 20 + (zz ? 3 : 0), x + q - 1, y - 14);
  const hy = zz ? 6 : 0;
  O(c, x + 13, y - 23 + hy, 9, '#e08a3c', 8.5);
  c.fillStyle = '#e08a3c';
  for (const q of [6, 13]) {
    c.beginPath();
    c.moveTo(x + q, y - 27 + hy);
    c.lineTo(x + q + (q > 6 ? 6 : 1), y - 37 + hy);
    c.lineTo(x + q + 7, y - 28 + hy);
    c.fill();
  }
  Ln(
    c,
    5,
    '#e08a3c',
    x - 13,
    y - 9,
    x - 23,
    y - 12,
    x - 24 + Math.sin(T * (mimo ? 7 : 2)) * 4,
    y - (zz ? 14 : mimo ? 36 : 30),
  );
  for (const q of [11, 17])
    zz
      ? Ln(c, 1.4, '#2b2320', x + q - 1.5, y - 18, x + q + 1.5, y - 18)
      : mimo
        ? Ln(c, 1.4, '#2b2320', x + q - 1.6, y - 24.6, x + q, y - 23.4, x + q + 1.6, y - 24.6)
        : O(c, x + q, y - 24, 1.4, '#2b2320', 2);
  O(c, x + 14.5, y - 20 + hy, 1.1, '#d8432f');
}
// barraca de feira: varas, quem vende atrás do balcão, a mercadoria e o toldo listrado com a plaquinha
function barraca(x, cor, nome, quem, tp, o = {}) {
  const W = 64,
    lg = (W * 2 + 16) / 8;
  O(c, x, FL + 6, W + 8, '#00000022', 7);
  for (const d of [-1, 1]) R(c, x + d * W - 2, FL - 150, 4, 154, 1, '#7b4a2f');
  person(c, quem, x + (o.dx || 0), FL - 4, 0.96, { f: o.f || 1, arm: o.arm ?? 0, mood: 1 });
  R(c, x - W, FL - 46, W * 2, 7, 2, '#a5773f');
  R(c, x - W + 3, FL - 39, W * 2 - 6, 39, [0, 0, 3, 3], o.pano || '#f3ead8');
  for (let i = 0; i < 7; i++) Ln(c, 1, '#00000014', x - W + 12 + i * 17, FL - 38, x - W + 12 + i * 17, FL - 2);
  if (tp == 'fruta') {
    ['#f0921e', '#d8432f', '#8cc152'].forEach((q, j) => {
      const bx = x - 56 + j * 38;
      for (let i = 0; i < 4; i++) O(c, bx + 6 + i * 7.5, FL - 62 - (i % 2) * 5, 5, q);
      R(c, bx, FL - 60, 34, 14, 2, '#c79a5e');
      Ln(c, 1.2, '#8a6d3f', bx + 2, FL - 53, bx + 32, FL - 53);
    });
    // penca de banana pendurada
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = '#f2c230';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(x + 52 - i * 2.5, FL - 112, 12 + i, 0.5, 1.9);
      c.stroke();
    }
    Ln(c, 1.5, '#7b4a2f', x + 54, FL - 124, x + 54, FL - 104);
  } else if (tp == 'tapioca') {
    // queijo, doce e café da roça: fôrmas de queijo, potes de doce de leite, goiabada e a garrafa térmica
    R(c, x - 46, FL - 57, 30, 11, 5, '#fff3cf');
    R(c, x - 42, FL - 67, 24, 11, 5, '#fbe9b4');
    Pt(c, '#f2d98c', ['M', x - 30, FL - 67, 'L', x - 18, FL - 67, 'L', x - 18, FL - 56, 'Z']);
    for (let i = 0; i < 3; i++) {
      R(c, x - 8 + i * 11, FL - 60, 9, 14, 2, '#c58a4a');
      R(c, x - 9 + i * 11, FL - 63, 11, 4, 1, i == 1 ? '#f6b93b' : '#d8432f');
    }
    R(c, x + 28, FL - 55, 18, 9, 1, '#b3262e');
    R(c, x + 28, FL - 55, 18, 2.4, 1, '#d24a50');
    R(c, x + 51, FL - 78, 12, 32, [4, 4, 2, 2], '#5b3a2e');
    R(c, x + 50, FL - 82, 14, 6, 2, '#2b2320');
    R(c, x + 62, FL - 68, 4, 3, 1, '#2b2320');
    for (let i = 0; i < 2; i++) {
      R(c, x + 66 + i * 8, FL - 53, 6, 7, [0, 0, 2, 2], '#fff6e6');
      O(c, x + 69 + i * 8 + Math.sin(T * 1.5 + i) * 1.2, FL - 60 - ((T * 9 + i * 8) % 14), 1.8, '#ffffff88');
    }
  } else if (tp == 'vinil') {
    R(c, x - 4, FL - 82, 30, 30, 2, '#8fe3d8');
    O(c, x + 28, FL - 64, 14, '#17181b');
    O(c, x + 28, FL - 64, 9, '#26282d');
    O(c, x + 28, FL - 64, 4.6, '#f6b93b');
    R(c, x + 34, FL - 80, 28, 28, 2, '#d8432f');
    O(c, x + 48, FL - 66, 8, '#fff6e6');
    for (let i = 0; i < 9; i++)
      R(
        c,
        x - 54 + i * 5,
        FL - 68 + (i % 3),
        4,
        20 - (i % 3),
        1,
        ['#3c6fb0', '#f6b93b', '#c2417a', '#2f7d5b', '#fff6e6'][i % 5],
      );
    R(c, x - 57, FL - 56, 50, 10, 2, '#5b3a2e');
  } else if (tp == 'croche') {
    Ln(c, 1, '#5b3a2e', x - W + 4, FL - 112, x + W - 4, FL - 110);
    ['#fff6e6', '#f6b93b', '#c2417a', '#8fe3d8', '#fff6e6', '#3c6fb0'].forEach((q, i) => {
      const bx = x - 56 + i * 19;
      R(c, bx, FL - 111, 16, 16, 2, q);
      O(c, bx + 8, FL - 103, 3.4, '#ffffffaa');
      for (const d of [3, 8, 13]) O(c, bx + d, FL - 94, 2.2, q);
    });
    for (const [dx, q] of [
      [-40, '#c2417a'],
      [-28, '#3c6fb0'],
      [-34, '#f6b93b'],
    ])
      O(c, x + dx, FL - 52 - (q == '#f6b93b' ? 8 : 0), 7, q);
    R(c, x + 16, FL - 56, 36, 10, 3, '#c79a5e');
    for (let i = 0; i < 3; i++) R(c, x + 19 + i * 10, FL - 60, 9, 6, 1, ['#fff6e6', '#8fe3d8', '#f4cfdc'][i]);
  } else if (tp == 'planta') {
    for (let i = 0; i < 6; i++) {
      const bx = x - 50 + i * 20,
        a = Math.sin(T * 1.3 + i) * 0.8;
      O(c, bx + a, FL - 66, 6.5, i % 2 ? '#4fae78' : '#3f9a6b');
      O(c, bx - 5 + a, FL - 61, 4.5, '#3f9a6b');
      O(c, bx + 5 + a, FL - 62, 4.5, '#5cbd86');
      R(c, bx - 6, FL - 58, 12, 12, [1, 1, 3, 3], i % 3 ? '#c8553d' : '#fff6e6');
      if (o.papel) R(c, bx + 3, FL - 72, 6, 8, 1, '#fffaf0');
    }
  }
  for (let i = 0; i < 8; i++) {
    R(c, x - W - 8 + i * lg, FL - 152, lg + 0.5, 26, 0, i % 2 ? '#fff6e6' : cor);
    c.fillStyle = i % 2 ? '#fff6e6' : cor;
    c.beginPath();
    c.arc(x - W - 8 + (i + 0.5) * lg, FL - 126, lg / 2, 0, Math.PI);
    c.fill();
  }
  R(c, x - W - 10, FL - 155, W * 2 + 20, 5, 2, esc2(cor, 0.25));
  c.fillStyle = '#00000018';
  c.fillRect(x - W - 8, FL - 126, W * 2 + 16, 3);
  R(c, x - 50, FL - 178, 100, 21, 6, '#fff6e6');
  R(c, x - 50, FL - 178, 100, 21, 6, '#00000010');
  txt(nome, x, FL - 163, 12, '#2b2320');
}
// mesas dos senhores no Café do Pedrinho: posição e quem senta de cada lado
const VELHOS = [
  [152, 'vel1', 'vel2'],
  [286, 'vel3', 'vel4'],
  [574, 'vel5', 'vel6'],
  [708, 'vel7', 'vel8'],
];
// Café do Pedrinho: imóvel antigo de parede amarela, platibanda e quatro portas altas de madeira, de duas folhas
function cafeFachada(n) {
  const x = 2150,
    w = 248,
    q = x - w / 2,
    H = 208,
    ab = S.t >= 480 && S.t < 1260,
    am = mix('#f0c23e', '#3b3a30', n * 0.55),
    am2 = mix('#dba92a', '#33342c', n * 0.55),
    br = mix('#fff3d6', '#4d5c58', n * 0.5),
    mar = mix('#6b3f24', '#2a201c', n * 0.45),
    mar2 = mix('#8a5632', '#35271f', n * 0.45);
  R(c, q, FL - H, w, H, 2, am);
  // platibanda reta, com cimalha e frisos
  R(c, q - 6, FL - H - 12, w + 12, 16, 2, br);
  R(c, q - 3, FL - H + 8, w + 6, 3, 0, am2);
  R(c, q - 3, FL - H + 14, w + 6, 2, 0, am2);
  for (const k of [q, q + w - 8]) R(c, k, FL - H + 4, 8, H - 4, 0, am2);
  // nome pintado na parede
  txt('Café do Pedrinho', x, FL - H + 48, 22, mar);
  R(c, x - 84, FL - H + 55, 168, 2.4, 1, mar);
  // barrado
  R(c, q, FL - 22, w, 22, 0, am2);
  for (let i = 0; i < 4; i++) {
    const dx = q + 22 + i * 56,
      dw = 36,
      dh = 124,
      aberta = ab && (i == 1 || i == 2);
    R(c, dx - 5, FL - dh - 24, dw + 10, dh + 24, [5, 5, 0, 0], br);
    R(c, dx, FL - dh - 19, dw, 16, 2, n > 0.4 && ab ? '#ffd98a' : mix('#bfe3e6', '#2a4a55', n));
    Ln(c, 1.5, mar, dx + dw / 2, FL - dh - 19, dx + dw / 2, FL - dh - 3);
    if (aberta) {
      c.fillStyle = grad(FL - dh, FL, n > 0.3 ? '#ffd98a' : '#b98a5e', n > 0.3 ? '#e0a455' : '#4a3426');
      c.fillRect(dx, FL - dh, dw, dh);
      // lá dentro: uma mesa e duas cabeças brancas em conversa
      R(c, dx + 11, FL - 42, 14, 3, 1, '#fff3d6');
      R(c, dx + 17, FL - 40, 2.4, 40, 0, '#5b3a2e');
      for (const k of [6, 30]) {
        O(c, dx + k, FL - 52, 5.4, i == 1 ? '#e2b693' : '#8a5a3c');
        O(c, dx + k, FL - 55.5, 5.2, '#eeebe6', 3);
        R(c, dx + k - 6, FL - 46, 12, 22, [4, 4, 0, 0], ['#7a8a9a', '#b9a27a', '#6b7fa0', '#8a9a7a'][(i + k) % 4]);
      }
      R(c, dx, FL - dh, 5, dh, 0, mar);
      R(c, dx + dw - 5, FL - dh, 5, dh, 0, mar);
    } else {
      R(c, dx, FL - dh, dw, dh, 0, mar);
      for (const k of [0, 1]) {
        const fx = dx + 3 + k * (dw / 2);
        R(c, fx, FL - dh + 5, dw / 2 - 6, 44, 1, n > 0.4 && ab ? '#ffd98a' : mix('#9cc4c8', '#28444e', n));
        R(c, fx, FL - dh + 54, dw / 2 - 6, 30, 1, mar2);
        R(c, fx, FL - 36, dw / 2 - 6, 30, 1, mar2);
      }
      Ln(c, 1.2, '#00000066', dx + dw / 2, FL - dh, dx + dw / 2, FL);
      for (const k of [-3, 3]) O(c, dx + dw / 2 + k, FL - 62, 1.6, '#d9a93a');
    }
    R(c, dx - 6, FL - 3, dw + 12, 3, 0, mix('#cfc8b6', '#3a5560', n * 0.6));
  }
  if (ab) glow(x, FL - 60, 130, '#ffcf7a55', n);
}
// Bar do Russo, o boteco da esquina: azulejo até meia parede, letreiro pintado à mão, porta de aço e mesa de ferro na calçada
function botecoFachada(n) {
  const x = 1945,
    q = x - 73,
    w = 146,
    ab = S.t >= 660 && S.t < 1440;
  R(c, q, FL - 172, w, 172, 3, mix('#efe6cc', '#2a2f3a', n * 0.55));
  // telhas no beiral
  R(c, q - 5, FL - 180, w + 10, 11, 3, mix('#b5523a', '#1c2530', n * 0.4));
  for (let i = 0; i < 13; i++) O(c, q + 1 + i * 12, FL - 169, 6, mix('#c8553d', '#1c2530', n * 0.4), 3);
  // letreiro pintado à mão, com faixa em cima e embaixo
  R(c, q + 7, FL - 160, w - 14, 40, 3, '#fff6e6');
  R(c, q + 7, FL - 160, w - 14, 5, [3, 3, 0, 0], '#d8432f');
  R(c, q + 7, FL - 125, w - 14, 5, [0, 0, 3, 3], '#f2c230');
  txt('Bar do Russo', x, FL - 132, 19, '#d8432f');
  // azulejo amarelo e branco até meia parede
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 5; j++) {
      const ax = q + 1 + i * 12,
        ay = FL - 60 + j * 12;
      if (ax > x - 44 && ax < x + 34) continue;
      R(c, ax, ay, 11.4, 11.4, 1, mix((i + j) % 2 ? '#fff6e6' : '#f2c84b', '#2a2f3a', n * 0.5));
    }
  R(c, q, FL - 64, 32, 4, 1, mix('#2f7d5b', '#1c2530', n * 0.4));
  R(c, x + 41, FL - 64, 32, 4, 1, mix('#2f7d5b', '#1c2530', n * 0.4));
  // vão da porta de aço
  R(c, x - 42, FL - 106, 84, 106, [4, 4, 0, 0], '#5b3a2e');
  if (ab) {
    c.fillStyle = grad(FL - 100, FL, n > 0.3 ? '#ffd98a' : '#8a6a4a', n > 0.3 ? '#e0a455' : '#3a2b22');
    c.fillRect(x - 38, FL - 102, 76, 102);
    // lá dentro: prateleira de garrafas, balcão e a luz fria
    R(c, x - 30, FL - 84, 60, 3, 1, '#5b3a2e');
    for (let i = 0; i < 8; i++)
      R(
        c,
        x - 28 + i * 7.4,
        FL - 96 + (i % 3) * 2,
        5,
        12 - (i % 3) * 2,
        [2, 2, 0, 0],
        ['#2f7d5b', '#8a4b1f', '#c9ced4', '#b5523a'][i % 4],
      );
    R(c, x - 38, FL - 44, 48, 44, 0, '#f3ead8');
    R(c, x - 38, FL - 48, 52, 6, 1, '#7b4a2f');
    R(c, x - 34, FL - 62, 18, 14, 2, '#ffffff99');
    for (let i = 0; i < 3; i++) O(c, x - 30 + i * 5, FL - 52, 2.2, '#e0872c');
    R(c, x - 20, -900, 40, 900 + FL - 104, 0, '#0000');
    R(c, x - 24, FL - 100, 48, 3, 1, '#f4f7f7');
    // porta de aço enrolada
    for (let i = 0; i < 3; i++) R(c, x - 42, FL - 106 + i * 4, 84, 3.4, 1, i % 2 ? '#8c9199' : '#a9aeb5');
  } else {
    for (let i = 0; i < 26; i++) R(c, x - 40, FL - 104 + i * 4, 80, 3.2, 0, i % 2 ? '#8c9199' : '#a9aeb5');
    R(c, x - 6, FL - 12, 12, 7, 2, '#5d6470');
  }
  // lousa com o prato do dia
  R(c, q + 6, FL - 100, 24, 32, 2, '#26302c');
  R(c, q + 6, FL - 100, 24, 32, 2, '#00000000');
  txt('PF', q + 18, FL - 87, 8, '#f6b93b');
  txt('R$ 18', q + 18, FL - 76, 6.5, '#f3ede2');
  // engradados empilhados
  for (let j = 0; j < 2; j++) {
    R(c, x + 46, FL - 16 - j * 15, 24, 14, 2, j ? '#d8432f' : '#f2c230');
    for (let i = 0; i < 3; i++) O(c, x + 51 + i * 7, FL - 17 - j * 15, 2.4, '#6b3d1c');
    Ln(c, 1, '#00000030', x + 47, FL - 9 - j * 15, x + 69, FL - 9 - j * 15);
  }
  if (ab) {
    // mesa de ferro dobrável na calçada, com a garrafa na camisinha e dois copos
    mesaBar(q + 20, 0, 0.82);
    glow(x, FL - 60, 120, '#ffcf7a66', n);
  }
}
// mesa de ferro amarela de boteco: tampo fino, pés em X, garrafa na camisinha de isopor, copo americano e o petisco
function mesaBar(x, st, s = 1) {
  c.save();
  c.translate(x, FL);
  c.scale(s, s);
  Ln(c, 2.6, '#8c9199', -22, -46, 20, 0);
  Ln(c, 2.6, '#8c9199', 22, -46, -20, 0);
  R(c, -29, -51, 58, 5, 2, '#f2c230');
  R(c, -29, -47.5, 58, 1.5, 0, '#c99a12');
  // garrafa de 600 na camisinha
  if (!st || st.xi != 'guarana') {
    R(c, -16.5, -85, 6, 16, [2.5, 2.5, 0, 0], '#6b3d1c');
    R(c, -16.5, -87, 6, 3, 1, '#f2c230');
    R(c, -19.5, -71, 12, 20, 2, '#e9eef0');
    R(c, -19.5, -65, 12, 5, 0, '#3c6fb0');
  } else {
    // guaraná: garrafinha de vidro
    R(c, -16, -72, 7, 21, [3, 3, 1, 1], '#7a3d16');
    R(c, -16, -62, 7, 6, 0, '#2f7d5b');
    R(c, -14.5, -75, 4, 4, 1, '#c9ced4');
  }
  if (!st || !st.gole) xic(c, 4, -58, st && st.xi == 'guarana' ? 'guarana' : 'cerveja');
  if (!st) xic(c, 17, -58, 'cerveja');
  if (st && st.com) {
    O(c, 17, -51.5, 10, '#fff', 2.2);
    if (st.com == 'torresmo')
      for (const [a, b] of [
        [12, -54],
        [17, -55.5],
        [22, -54],
        [15, -57.5],
        [20, -58],
      ])
        R(c, a - 2.6, b - 2, 5.4, 4, 1.4, a % 2 ? '#d99a4a' : '#c57f2c');
    else for (const a of [12, 17.5, 23]) O(c, a, -55, 3.3, '#b9742c');
  }
  c.restore();
}
// cadeira de ferro dobrável
function cadeiraBar(x, f = 1) {
  c.save();
  c.translate(x, 0);
  c.scale(f, 1);
  Ln(c, 2.4, '#8c9199', -12, FL - 30, 12, FL);
  Ln(c, 2.4, '#8c9199', 12, FL - 30, -10, FL);
  R(c, -14, FL - 32, 29, 5, 2, '#f2c230');
  Ln(c, 2.6, '#8c9199', -13, FL - 30, -15, FL - 68);
  R(c, -17.5, FL - 70, 5, 18, 2, '#f2c230');
  c.restore();
}
// Maya, a cadela da pousada: vira-lata preta, grande e magra, de perna comprida, barriga funda e rabo fino.
// pose: 'anda' (padrão, em pé), 'senta' ou 'deita'; w é a fase do passo; feliz abana o rabo e põe a língua de fora; zz dorme
function cadela(x, y, f = 1, o = {}) {
  const pr = '#1d1c22',
    lz = '#383641',
    tras = '#111015',
    pose = o.pose || 'anda',
    w = o.w || 0,
    ab = Math.sin(T * (o.feliz ? 15 : 2.6)) * (o.feliz ? 0.55 : 0.12),
    traco = (lw, cor, ...p) => {
      c.strokeStyle = cor;
      c.lineWidth = lw;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]);
      c.stroke();
    },
    // cabeça comprida, de focinho fino; orelha em pé com a ponta dobrada
    cab = (hx, hy, rot) => {
      c.save();
      c.translate(hx, hy);
      c.rotate(rot);
      Pt(c, pr, [
        'M',
        -5,
        -6,
        'Q',
        2,
        -8.6,
        7,
        -4.4,
        'L',
        17.4,
        -0.6,
        'Q',
        19.6,
        1.2,
        17.6,
        3.2,
        'L',
        6,
        5,
        'Q',
        -2,
        7.4,
        -6,
        2,
        'Z',
      ]);
      Pt(c, lz, ['M', 6.6, -3.6, 'L', 16.6, 0, 'L', 8, 0.4, 'Z']);
      if (o.feliz && !o.zz) Pt(c, '#e0707a', ['M', 11, 4, 'Q', 12.6, 10.6, 15, 3.6, 'Z']);
      O(c, 17.8, 0.9, 1.9, '#050506', 1.6);
      o.zz
        ? Ln(c, 1.2, '#4a4753', 3.6, -2.6, 6.6, -2.2)
        : (O(c, 5.2, -3, 1.7, '#c98f3c'), O(c, 5.6, -3, 0.9, '#0b0a0d'), O(c, 5.9, -3.5, 0.4, '#ffffffaa'));
      // orelha de trás e orelha da frente
      Pt(c, tras, ['M', -4.6, -4.6, 'L', -7.4, -13.6, 'L', -0.6, -6.8, 'Z']);
      Pt(c, pr, ['M', -3, -5.4, 'Q', -4.4, -12, -1.4, -15.4, 'Q', 2.6, -13, 3.6, -9.6, 'L', 1.2, -6.2, 'Z']);
      Pt(c, lz, ['M', -1.4, -15.4, 'Q', 2.6, -13, 3.6, -9.6, 'L', 0.6, -11.4, 'Z']);
      c.restore();
    },
    coleira = (x0, y0, x1, y1) => Ln(c, 2.2, '#e0a52a', x0, y0, x1, y1),
    pata = (cor, x0, y0, x1, y1, x2, y2) => {
      traco(3.7, cor, x0, y0, x1, y1, x1, y1);
      traco(3.1, cor, x1, y1, x2, y2, x2, y2);
      O(c, x2 + 1.6, y2 + 0.4, 2.7, cor, 1.7);
    };
  c.save();
  c.translate(x, y);
  c.scale(f, 1);
  O(c, pose == 'deita' ? 2 : 0, 1, pose == 'deita' ? 30 : 23, '#00000030', 3.8);
  if (pose == 'deita') {
    // de lado, patas da frente esticadas, a anca fazendo morro
    traco(2.8, pr, -24, -7, -34, -6 + ab * 3, -37, -1.6);
    Pt(c, tras, ['M', -20, -2, 'Q', -12, -7, -4, -2, 'Z']);
    Pt(c, pr, [
      'M',
      -26,
      -3,
      'Q',
      -27,
      -15,
      -15,
      -15.6,
      'Q',
      2,
      -15,
      13,
      -13.4,
      'Q',
      20,
      -11.6,
      20,
      -5,
      'Q',
      16,
      -0.6,
      6,
      -1,
      'L',
      -20,
      -0.8,
      'Q',
      -26,
      -0.6,
      -26,
      -3,
      'Z',
    ]);
    Pt(c, lz, ['M', -22, -12.6, 'Q', -12, -16.8, 6, -14.6, 'Q', -8, -13.6, -22, -12.6, 'Z']);
    for (let i = 0; i < 3; i++) traco(0.8, '#ffffff12', 1 + i * 4.2, -12.4, 2.6 + i * 4.2, -8, 1.6 + i * 4.2, -4.4);
    Pt(c, pr, ['M', -24, -4, 'Q', -20, -13, -11, -9, 'Q', -6, -3, -10, -0.6, 'L', -22, -0.6, 'Z']);
    pata(pr, -12, -2.4, -4, -1.6, 3, -1.4);
    pata(tras, 13, -4, 22, -2.2, 30, -1.6);
    pata(pr, 12, -3, 21, -1.4, 34, -1.2);
    Pt(c, '#dcd6cc', ['M', 17, -9, 'Q', 20.6, -6.6, 18.4, -3.4, 'Q', 15.6, -5.6, 17, -9, 'Z']);
    if (o.zz) {
      // dormindo: o queixo em cima das patas
      coleira(16.4, -12.4, 19.6, -6.4);
      cab(22, -5.6, 0.16);
    } else {
      Ln(c, 7.4, pr, 15, -9.6, 20.6, -17.4);
      coleira(15.2, -15, 21.4, -11.4);
      cab(22.4, -21, -0.08 + ab * 0.12);
    }
  } else if (pose == 'senta') {
    traco(2.8, pr, -15, -4, -26, -3 + ab * 4, -30, -8 + ab * 7);
    // anca no chão e perna de trás dobrada
    Pt(c, pr, ['M', -17, -1, 'Q', -20, -15, -9, -18, 'Q', 0, -15, 0, -5, 'L', 3, -0.8, 'L', -14, -0.6, 'Z']);
    O(c, 3.4, -1.2, 3, pr, 1.8);
    // tronco em pé, peito fundo e barriga funda
    Pt(c, pr, [
      'M',
      -13,
      -14,
      'Q',
      -8,
      -30,
      4,
      -40,
      'Q',
      13,
      -41,
      14.6,
      -32,
      'Q',
      15,
      -22,
      9,
      -17,
      'Q',
      4,
      -12,
      0,
      -6,
      'Q',
      -8,
      -8,
      -13,
      -14,
      'Z',
    ]);
    Pt(c, lz, ['M', -11, -17, 'Q', -6, -30, 4, -39, 'Q', -3, -29, -7, -17, 'Z']);
    for (let i = 0; i < 3; i++)
      traco(0.8, '#ffffff12', 2 + i * 2.6, -30 + i * 3, 5.4 + i * 2.6, -26 + i * 3, 6 + i * 2.2, -21 + i * 3);
    Pt(c, '#dcd6cc', ['M', 11.6, -33, 'Q', 15.4, -29, 12.6, -23.6, 'Q', 9.4, -28, 11.6, -33, 'Z']);
    pata(tras, 8, -22, 11, -10, 12, -1.2);
    pata(pr, 10, -24, 15, -11, 16.4, -1.2);
    Ln(c, 7.6, pr, 8.4, -36.6, 13, -46);
    coleira(6.6, -42.4, 14.6, -38.6);
    cab(15, -49.6, -0.1 + ab * 0.14);
  } else {
    const p = Math.sin(w),
      q = Math.cos(w),
      anda = o.w !== undefined;
    traco(2.8, pr, -21, -32, -31, -31 + ab * 9, -33, -17 + ab * 14);
    // pernas de trás (do lado de lá primeiro), com o jarrete dobrado para trás
    pata(tras, -15, -27, -21 + (anda ? -q * 3 : 0), -13, -17 + (anda ? -p * 7 : 2), -1.2);
    pata(tras, 14, -22, 15 + (anda ? -p * 3 : 0), -11, 14 + (anda ? -p * 8 : -2), -1.2);
    Pt(c, pr, [
      'M',
      -22,
      -30,
      'Q',
      -22,
      -36.4,
      -14,
      -36,
      'Q',
      0,
      -37.4,
      12,
      -36,
      'Q',
      20.4,
      -34.6,
      21,
      -26.4,
      'Q',
      19,
      -16.6,
      9,
      -17,
      'Q',
      -4,
      -19.6,
      -13,
      -24,
      'Q',
      -21,
      -25,
      -22,
      -30,
      'Z',
    ]);
    Pt(c, lz, ['M', -19, -34.4, 'Q', -4, -37.4, 12, -35, 'Q', -4, -34, -19, -32.4, 'Z']);
    for (let i = 0; i < 3; i++) traco(0.8, '#ffffff12', 2 + i * 4, -32.4, 3.6 + i * 4, -26, 2.6 + i * 4, -20.4);
    Pt(c, '#dcd6cc', ['M', 18.4, -28, 'Q', 21.4, -24, 18, -19.4, 'Q', 15.4, -23.6, 18.4, -28, 'Z']);
    pata(pr, -18, -27, -24 + (anda ? q * 3 : 0), -13, -20 + (anda ? p * 7 : 0), -1.2);
    pata(pr, 16, -22, 17 + (anda ? p * 3 : 0), -11, 17 + (anda ? p * 8 : 0), -1.2);
    // pescoço comprido e cabeça; cheirando o chão, ela baixa o focinho
    if (o.cheira) {
      Ln(c, 7.6, pr, 15, -30, 25, -23);
      coleira(17.4, -33, 22, -26);
      cab(28, -17, 0.62);
    } else {
      Ln(c, 7.6, pr, 15, -31, 22.4, -42);
      coleira(14.4, -37.4, 22.4, -34);
      cab(24.4, -45.6, -0.06 + ab * 0.12);
    }
  }
  c.restore();
}
// Fuzz, o gato preto da Maryjene: enrolado no sol, abre um olho amarelo para quem chega perto
function gatoPreto(x, y, olho) {
  const p = '#1f1d22',
    l = '#35323b';
  O(c, x, y + 1, 15, '#00000030', 3);
  c.strokeStyle = p;
  c.lineWidth = 3.2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 11, y - 4.4);
  c.quadraticCurveTo(x - 19, y + 1.6, x - 5 + Math.sin(T * 1.3) * 1.3, y - 0.4);
  c.stroke();
  O(c, x, y - 6.2, 12.6, p, 6.4);
  O(c, x - 3, y - 8.8, 7.6, l, 2.8);
  O(c, x + 10, y - 6.6, 5.7, p, 5.1);
  Pt(c, p, ['M', x + 5.6, y - 9.4, 'L', x + 6.6, y - 15.4, 'L', x + 10, y - 10.8, 'Z']);
  Pt(c, p, ['M', x + 14.4, y - 9.4, 'L', x + 13.6, y - 15.4, 'L', x + 10.2, y - 10.8, 'Z']);
  if (olho) {
    O(c, x + 8.2, y - 7.2, 1.35, '#f2d25a');
    O(c, x + 8.2, y - 7.2, 0.55, '#111013');
  } else Ln(c, 1, '#55525e', x + 7, y - 7, x + 9.4, y - 6.6);
  Ln(c, 1, '#55525e', x + 11, y - 6.6, x + 13.4, y - 7);
  O(c, x + 10.3, y - 4.7, 0.7, '#c9786c');
  O(c, x + 14.6, y - 1.5, 2.7, p, 1.7);
}
// Pipoca: vira-lata peludinha, creme com caramelo no lombo, franja na cara, orelha caída e focinho preto.
// pose: 'anda' (padrão), 'senta' ou 'deita'; w é a fase do passo; feliz abana mais e põe a língua de fora
function pipoca(x, y, f = 1, o = {}) {
  const cr = '#efdcb4',
    cla2 = '#faf0d8',
    cm = '#d39f62',
    ce = '#c08a4c',
    pose = o.pose || 'anda',
    w = o.w || 0,
    ab = Math.sin(T * (o.feliz || o.bate ? 17 : 4)) * (o.feliz || o.bate ? 0.5 : 0.14),
    // pelo fofo: uma fileira de bolinhas na borda
    fofo = (l, r, q) => l.forEach((p) => O(c, p[0], p[1], r * (p[2] || 1), q));
  c.save();
  c.translate(x, y);
  c.scale(f, 1);
  O(c, 0, 1, pose == 'deita' ? 17 : 14, '#00000030', 3.4);
  c.translate(0, -(o.pulo || 0));
  // cabeça, usada em todas as poses
  const cabeca = (hx, hy, rot) => {
    c.save();
    c.translate(hx, hy);
    c.rotate(rot);
    O(c, 0, 0, 8.4, cr, 8);
    fofo(
      [
        [-5.5, -5.5],
        [-1.5, -8, 1.1],
        [3, -7.4],
      ],
      3.2,
      cr,
    );
    // barba e bigode de pelo claro
    fofo(
      [
        [2, 5.8, 0.9],
        [5.6, 4.6, 1.15],
        [8.8, 3.4, 0.95],
        [4, 8, 0.7],
        [7, 7.2, 0.7],
      ],
      4,
      cla2,
    );
    if (o.feliz) Pt(c, '#e0707a', ['M', 7.2, 6.6, 'Q', 8.6, 12.4, 10.8, 6.6, 'Z']);
    O(c, 10.6, 1.6, 2.6, '#2b2320', 2.1);
    O(c, 9.9, 0.9, 0.8, '#ffffff77');
    o.zz ? Ln(c, 1.3, '#2b2320', 2.8, -1, 6, -0.6) : (O(c, 4.6, -1.4, 1.8, '#2b2320'), O(c, 5.2, -2, 0.6, '#fff'));
    // franja caindo por cima do olho
    fofo(
      [
        [-1.6, -6, 1.1],
        [2.2, -5.2],
        [5.6, -4.4, 0.8],
      ],
      3.1,
      cla2,
    );
    // orelha caída, de pelo comprido
    Pt(c, cm, ['M', -3.2, -6.6, 'Q', -11.6, -3, -9.4, 7.6, 'Q', -5, 9.6, -2.2, 0.8, 'Z']);
    fofo(
      [
        [-8.6, 7.6],
        [-6, 8.8],
        [-3.8, 6.4, 0.8],
      ],
      2.7,
      cm,
    );
    Ln(c, 1.2, ce, -6.4, -2, -7.2, 6);
    c.restore();
  };
  if (pose == 'deita') {
    // enrolada, com o focinho em cima das patas
    fofo(
      [
        [-15, -6],
        [-17, -9.5, 0.9],
        [-15.5 + ab * 3, -13, 0.8],
      ],
      3.4,
      cr,
    );
    O(c, -1, -7.5, 15, cr, 7.5);
    O(c, -3.5, -10, 11, cm, 5);
    fofo(
      [
        [-12, -13],
        [-7.5, -14.6],
        [-3, -15],
        [1.5, -14.4],
        [5.5, -12.6],
      ],
      3.2,
      cm,
    );
    Ln(c, 4.4, cla2, 8, -2.6, 17, -2);
    cabeca(11.5, -9, 0.34);
    c.restore();
    return;
  }
  if (pose == 'barriga') {
    // de barriga para cima: o rabo varre o chão, as patas pedalam no ar e a língua fica de fora
    const pd = Math.sin(T * 10);
    fofo(
      [
        [-15, -3.4],
        [-18.6 + ab * 5, -4.4, 0.9],
        [-21.6 + ab * 9, -5.6, 0.75],
      ],
      3.3,
      cr,
    );
    O(c, -1, -6.6, 14.5, cm, 6.4);
    O(c, 0, -9.4, 12.6, cla2, 5.2);
    fofo(
      [
        [-9.5, -12.4],
        [-4.5, -13.8],
        [0.5, -14.2],
        [5.5, -13.4],
      ],
      2.8,
      cla2,
    );
    // as quatro patas no ar
    [
      [-8.5, 1, cr],
      [-4, -1, ce],
      [4.5, 1, cr],
      [8.5, -1, ce],
    ].forEach(([px, k, q]) => {
      const tx = px + k * pd * 1.6 + 1.2,
        ty = -20.5 - (k > 0 ? Math.max(0, pd) : Math.max(0, -pd)) * 1.8;
      Ln(c, 3.8, q, px, -12, tx, ty);
      O(c, tx + 0.5, ty - 0.8, 2.5, cla2, 2.1);
    });
    cabeca(14, -8.6, -0.62);
    c.restore();
    return;
  }
  const sent = pose == 'senta';
  // rabo de pluma, abanando
  c.save();
  c.translate(-11, sent ? -6 : -15);
  c.rotate(-0.5 + ab);
  fofo(
    [
      [0, 0, 1.1],
      [-1.6, -3.6, 1.05],
      [-2.2, -7.4],
      [-1.4, -10.8, 0.85],
      [0.6, -13.4, 0.65],
    ],
    3.5,
    cr,
  );
  O(c, 0.2, -13.6, 1.8, cla2);
  c.restore();
  if (sent) {
    // sentada, peito estufado
    Ln(c, 4.6, cr, 6.5, -13, 7.6, -1.6);
    O(c, -5.5, -6.2, 8.8, cr, 6.8);
    O(c, -7.4, -7.6, 6.6, cm, 5.2);
    Ln(c, 4.4, cla2, -3, -1.6, 4.5, -1.5);
    c.save();
    c.translate(0, -12);
    c.rotate(-0.42);
    O(c, 0, 0, 8.8, cr, 11.5);
    O(c, -3.2, -0.6, 5.4, cm, 8.6);
    c.restore();
    fofo(
      [
        [-9.6, -16],
        [-9, -11.5],
        [-7.4, -19.6, 0.9],
      ],
      3.2,
      cm,
    );
    fofo(
      [
        [4.6, -15, 1.2],
        [5.6, -11],
        [6, -7.4, 0.9],
      ],
      3.6,
      cla2,
    );
    Ln(c, 4.6, cr, 9.6, -13, 10.6, -1.6);
    O(c, 11.4, -1.5, 3, cla2, 2);
  } else {
    // quatro patinhas trotando
    const pe = (px, ph, q) => {
      const a = o.mv ? Math.sin(w + ph) : 0,
        up = o.mv ? Math.max(0, Math.cos(w + ph)) * 2.2 : 0;
      Ln(c, 4.2, q, px, -9, px + a * 3.4, -1.8 - up);
      O(c, px + a * 3.4 + 0.8, -1.4 - up, 2.7, q == cr ? cla2 : cr, 1.9);
    };
    pe(-7.5, 3.14, ce);
    pe(7, 0, ce);
    O(c, 0, -13, 13, cr, 7.6);
    fofo(
      [
        [-8, -7],
        [-3.6, -6],
        [1, -6],
        [5.4, -7],
      ],
      3,
      cla2,
    );
    O(c, -2.6, -15.6, 10.6, cm, 4.8);
    fofo(
      [
        [-11, -17],
        [-7, -19.2],
        [-2.6, -20],
        [2, -19.4],
        [6, -17.6],
      ],
      3.2,
      cm,
    );
    fofo(
      [
        [8.6, -13.6, 1.1],
        [9.4, -9.6],
      ],
      3.8,
      cla2,
    );
    pe(-4.5, 0, cr);
    pe(10, 3.14, cr);
  }
  if (S.fe.band) {
    const bx = sent ? 5.5 : 9.5,
      by = sent ? -19.5 : -16;
    Pt(c, '#d8432f', ['M', bx - 5.5, by - 3, 'L', bx + 5.5, by - 2, 'L', bx + 1, by + 7, 'Z']);
    O(c, bx - 1, by + 0.4, 0.9, '#fff6e6');
    O(c, bx + 2.2, by - 0.4, 0.9, '#fff6e6');
  }
  cabeca(sent ? 9 : 13, (sent ? -27 : -23) + (o.mv ? Math.sin(w * 2) * 0.6 : 0), o.torce ? -0.24 : 0);
  c.restore();
}
// A Pipoca em casa: faz festa quando ele chega da rua, segue pela casa sem grudar e dorme na caminha
const PIP = { x: 735, f: 1, w: 0, T: -9, festa: 0 };
function pipCasa() {
  const chegou = T - PIP.T > 0.6,
    dt = Math.min(0.05, Math.max(0, T - PIP.T)),
    onde = ondePip();
  PIP.T = T;
  if (onde == 'fora') return;
  if (onde == 'cama') {
    PIP.x = 735;
    // dormindo, o carinho só faz o rabo bater na caminha
    return pipoca(735, FL - 6, -1, { pose: 'deita', zz: 1, bate: PIP.car ? 1 : 0 });
  }
  if (chegou) {
    // quem entra pela porta ganha festa; quem acorda encontra a Pipoca na caminha
    PIP.x = S.x < 200 ? 150 : 735;
    if (S.x < 200) {
      PIP.festa = T + 1.9;
      if (!S.done.pfe) {
        S.done.pfe = 1;
        S.an = cl(S.an + 3, 0, 100);
        pop('an', 3);
        toast('A Pipoca faz festa na porta, como se você tivesse passado um ano fora.', 3600);
      }
    }
  }
  const lado = S.x > PIP.x ? 1 : -1;
  if (PIP.car) {
    const u = (T - PIP.car.t0) / PIP.car.d;
    // de barriga para cima, ou sentada de olho fechado, empurrando a cabeça contra a mão
    if (PIP.car.b) return pipoca(PIP.x, FL + 6, lado, { pose: 'barriga', feliz: 1, zz: u > 0.25 });
    return pipoca(PIP.x, FL + 6, lado, {
      pose: 'senta',
      feliz: 1,
      zz: u > 0.12 && u < 0.94,
      pulo: Math.max(0, Math.sin(T * 7.5)) * 1.2,
    });
  }
  if (PIP.festa > T)
    return pipoca(PIP.x, FL + 6, lado, { feliz: 1, torce: 1, pulo: Math.abs(Math.sin((PIP.festa - T) * 9)) * 8 });
  // só anda quando ele se afasta, e para a um passo de distância: assim dá para chegar perto e fazer carinho
  const d = S.x - PIP.x;
  if (Math.abs(d) > (PIP.mv ? 44 : 84) && mode != 'ui' && !(PIP.fica > T)) {
    PIP.mv = 1;
    PIP.x += Math.sign(d) * Math.min(Math.abs(d), 118 * dt);
    PIP.f = Math.sign(d);
    PIP.w += dt * 17;
    pipoca(PIP.x, FL + 6, PIP.f, { mv: 1, w: PIP.w });
  } else {
    PIP.mv = 0;
    pipoca(PIP.x, FL + 6, lado, { pose: 'senta', feliz: Math.abs(d) < 70, torce: Math.abs(d) < 70 });
  }
}
// Na rua, de coleira: ela vai um passo à frente e senta quando ele para
function pipSegue(dt) {
  const p = S.pas;
  // trocou de lugar (ou ele apareceu longe): ela surge ao lado
  if (p.sc != S.sc || Math.abs(S.x - PIP.x) > 260) {
    p.sc = S.sc;
    PIP.x = S.x;
  }
  p.max = Math.max(p.max || 0, S.sc == 'street' ? S.x : 0);
  if (P.sit) return pipoca(MESA[S.sc].x - 6, FL + 5, 1, { pose: 'deita' });
  const alvo = S.x + 32 * P.f,
    d = alvo - PIP.x,
    // recebendo carinho (ou esperando ele chegar), ela não sai do lugar
    mv = Math.abs(d) > 6 && !PIP.car && !(PIP.fica > T);
  if (mv) {
    PIP.x += Math.sign(d) * Math.min(Math.abs(d), (P.mv ? 170 : 110) * dt);
    PIP.w += dt * 17;
  }
  const f = mv ? Math.sign(d) : P.f,
    mx = S.x + 3 * P.f,
    px = PIP.x + 6 * f;
  c.strokeStyle = '#d8432f';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(mx, FL - 30);
  c.quadraticCurveTo((mx + px) / 2, FL - 6, px, FL - (mv ? 16 : 20));
  c.stroke();
  const car = PIP.car;
  pipoca(
    PIP.x,
    FL + 6,
    car || PIP.fica > T ? Math.sign(S.x - PIP.x) || 1 : f,
    car
      ? { pose: car.b ? 'barriga' : 'senta', feliz: 1, zz: 1, pulo: car.b ? 0 : Math.max(0, Math.sin(T * 7.5)) * 1.2 }
      : mv
        ? { mv: 1, w: PIP.w, feliz: 1 }
        : { pose: 'senta', feliz: 1, torce: 1 },
  );
  // o que ela encontra pelo caminho
  if (mode != 'walk') return;
  const viu = (k, s) => {
    if (p[k]) return;
    p[k] = 1;
    toast(s, 4200);
  };
  if (S.sc == 'praca') {
    if (S.x > CALC.praca) p.praca = 1;
    if (POMBO.k > 0.6) viu('pb', 'A Pipoca espanta os pombos da praça inteira e volta se achando.');
    return;
  }
  if (S.sc != 'street') return;
  if (S.gato < 3 && Math.abs(PIP.x - RUA.gato) < 46)
    viu('g', '“Au!” A Pipoca descobre o gato. O gato finge que não descobriu a Pipoca.');
  else if (S.x > RUA.parque + 90 && S.x < RUA.parque + 310)
    viu('p', 'A Pipoca rola na grama do parque e levanta toda orgulhosa.');
  else if (Math.abs(S.x - RUA.patos) < 50) viu('d', 'A Pipoca late para os patos. Os patos respondem, do jeito deles.');
}
function tree(x, s, n, sd = 0) {
  R(c, x - 5 * s, FL - 80 * s, 10 * s, 80 * s, 2, '#5b3a2e');
  [
    [0, -106, 34],
    [-22, -90, 24],
    [22, -92, 25],
  ].forEach((a, i) => {
    const X = x + a[0] * s + Math.sin(T + i + x) * 1.5;
    O(c, X, FL + a[1] * s, a[2] * s, mix(i ? '#3f9a6b' : '#4fae78', '#14504a', n));
    O(c, X - 6 * s, FL + (a[1] - 8) * s, a[2] * 0.45 * s, '#ffffff14');
  });
}
function poste(x, n) {
  R(c, x - 2, FL - 130, 4, 130, 1, '#2b2320');
  R(c, x - 4, FL - 8, 8, 8, 1, '#2b2320');
  R(c, x - 2, FL - 132, 24, 4, 1, '#2b2320');
  O(c, x + 20, FL - 126, 6, '#fff1c0', 4);
  glow(x + 20, FL - 120, 95, '#ffcf7a88', n);
  if (n > 0.3) {
    c.save();
    c.globalAlpha = 0.1 * n;
    c.fillStyle = '#ffe2a0';
    c.beginPath();
    c.moveTo(x + 14, FL - 124);
    c.lineTo(x + 26, FL - 124);
    c.lineTo(x + 62, FL + 10);
    c.lineTo(x - 22, FL + 10);
    c.fill();
    c.restore();
  }
}
function shop(x, w, h, col, aw, nm, sub, dc, n, neon) {
  const q = x - w / 2;
  R(c, q, FL - h, w, h, 4, mix(col, '#2a2f3a', n * 0.55));
  R(c, q - 6, FL - h - 8, w + 12, 12, 3, mix(aw, '#1c2530', n * 0.4));
  for (let i = 0; i < Math.floor(w / 52); i++) {
    R(c, q + 18 + i * 52, FL - h + 20, 26, 34, 3, n > 0.4 && i % 2 ? '#ffd98a' : '#bfe3e6');
    R(c, q + 15 + i * 52, FL - h + 55, 32, 4, 1, '#ffffff66');
  }
  R(c, q + 8, FL - 156, w - 16, 32, 5, '#1f1a1c');
  txt(nm, x, FL - 133, 22, neon && n > 0.3 ? neon : '#fff6e6');
  if (neon) glow(x, FL - 118, 110, neon + '66', n);
  door(x, dc);
  for (const d of [-1, 1]) {
    const wx = x + d * (w / 4 + 8) - w / 8 + 2;
    R(c, wx, FL - 92, w / 4 - 4, 62, 4, '#fff6e6');
    R(c, wx + 4, FL - 88, w / 4 - 12, 54, 2, n > 0.3 ? '#ffd98a' : '#cfe6e2');
    sub(wx + w / 8 - 2, d);
  }
  for (let i = 0; i < w / 14 - 1; i++) {
    c.fillStyle = i % 2 ? '#fff6e6' : aw;
    c.beginPath();
    c.roundRect(q + 4 + i * 14, FL - 102, 14, 11, [0, 0, 6, 6]);
    c.fill();
  }
}
const vis = (x, m = 160) => x + m > cam && x - m < cam + vw;

/* Três Corações: o que dá a cara da cidade (Matriz, palmeiras, praça, corações) */
// coração simples, para o monumento e as placas da cidade
function coracao(g, x, y, r, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 1.55, y - r * 0.05, x - r * 0.8, y - r * 1.15, x, y - r * 0.38);
  g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.55, y - r * 0.05, x, y + r);
  g.fill();
}
// placa azul esmaltada, de rua ou de divisa; com cor = 1, leva os três corações
function placaAzul(x, y, w, s, z = 10, cor = 0) {
  R(c, x - w / 2, y - 12, w, 24, 5, '#2d5f9a');
  c.strokeStyle = '#fff6e6';
  c.lineWidth = 1.3;
  c.beginPath();
  c.roundRect(x - w / 2 + 2.5, y - 9.5, w - 5, 19, 3);
  c.stroke();
  txt(s, x - (cor ? 14 : 0), y + z * 0.34, z, '#fff6e6');
  if (cor) for (let i = 0; i < 3; i++) coracao(c, x + w / 2 - 31 + i * 9.5, y + 0.5, 3.3, '#ff9d8a');
}
// palmeira imperial de praça: tronco fino e alto, copa pequena lá em cima
function palmeira(x, s, n, y = FL - 6) {
  const tr = mix('#c2b199', '#2a4a50', n),
    f1 = mix('#3f9a6b', '#14504a', n),
    f2 = mix('#5cb583', '#185a50', n),
    H = 182 * s,
    ty = y - H - 14 * s,
    sw = Math.sin(T * 0.9 + x) * 2.2;
  Pt(c, tr, ['M', x - 4.4 * s, y, 'L', x + 4.4 * s, y, 'L', x + 2.6 * s, y - H, 'L', x - 2.6 * s, y - H, 'Z']);
  for (let i = 1; i < 8; i++) Ln(c, 1, '#0000001c', x - 3.6 * s, y - (i * H) / 8, x + 3.6 * s, y - (i * H) / 8 - 1);
  R(c, x - 3 * s, y - H - 18 * s, 6 * s, 20 * s, 2, f2);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.52,
      len = (i == 3 ? 30 : 46) * s,
      cai = Math.abs(i - 3) * 10 * s;
    Pt(
      c,
      0,
      [
        'M',
        x,
        ty,
        'Q',
        x + Math.cos(a) * len * 0.62 + sw * 0.4,
        ty + Math.sin(a) * len - 6 * s,
        x + Math.cos(a) * len + sw,
        ty + Math.sin(a) * len * 0.7 + cai,
      ],
      i % 2 ? f1 : f2,
      5.2 * s,
    );
  }
}
// Matriz: azul-clara e branca, torre única com relógio e agulha dourada. De longe (far), só o vulto por cima dos telhados
function matriz(x, y, s, n, far) {
  const A = far ? mix('#cfe3ec', '#21505c', n) : mix('#cdeaf6', '#35687a', n * 0.85),
    W = far ? mix('#f1f6f6', '#2c6470', n) : mix('#ffffff', '#86aeb8', n * 0.8),
    D = n > 0.4 ? (far ? '#e9c57a' : '#ffd98a') : far ? '#7f9db0' : '#5f8299',
    SP = mix('#b89a58', '#4d5b52', n),
    og = (k, yb, w, h) => {
      Pt(c, W, [
        'M',
        k - w - 2,
        yb,
        'L',
        k - w - 2,
        yb - h,
        'Q',
        k - w - 2,
        yb - h - w * 1.3,
        k,
        yb - h - w * 2 - 2.5,
        'Q',
        k + w + 2,
        yb - h - w * 1.3,
        k + w + 2,
        yb - h,
        'L',
        k + w + 2,
        yb,
        'Z',
      ]);
      Pt(c, D, [
        'M',
        k - w,
        yb - 1.5,
        'L',
        k - w,
        yb - h,
        'Q',
        k - w,
        yb - h - w * 1.2,
        k,
        yb - h - w * 2,
        'Q',
        k + w,
        yb - h - w * 1.2,
        k + w,
        yb - h,
        'L',
        k + w,
        yb - 1.5,
        'Z',
      ]);
    };
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // corpo, com o frontão subindo em degraus até a torre
  const deg = [-54, -84, -42, -84, -42, -96, -30, -96, -30, -108, 30, -108, 30, -96, 42, -96, 42, -84, 54, -84];
  c.fillStyle = A;
  c.beginPath();
  c.moveTo(-54, 0);
  for (let i = 0; i < deg.length; i += 2) c.lineTo(deg[i], deg[i + 1]);
  c.lineTo(54, 0);
  c.fill();
  Ln(c, 2.6, W, ...deg);
  R(c, -57, -84, 5, 84, 0, W);
  R(c, 52, -84, 5, 84, 0, W);
  if (!far) {
    for (const k of [-54, -42, 42, 54])
      Pt(c, W, [
        'M',
        k - 3,
        -84 - (Math.abs(k) < 50 ? 12 : 0),
        'L',
        k + 3,
        -84 - (Math.abs(k) < 50 ? 12 : 0),
        'L',
        k,
        -96 - (Math.abs(k) < 50 ? 12 : 0),
        'Z',
      ]);
    R(c, -54, -8, 108, 8, 0, mix('#b9cfd9', '#2c5866', n * 0.85));
  }
  og(-38, -24, 6, 24);
  og(38, -24, 6, 24);
  // torre
  R(c, -21, -198, 42, 198, 0, A);
  R(c, -24, -198, 5, 198, 0, W);
  R(c, 19, -198, 5, 198, 0, W);
  for (const yy of [-112, -158, -198]) R(c, -26, yy - 2, 52, 4.5, 1, W);
  // portal em ogiva
  Pt(c, W, ['M', -15, 0, 'L', -15, -30, 'Q', -15, -47, 0, -56, 'Q', 15, -47, 15, -30, 'L', 15, 0, 'Z']);
  Pt(c, mix('#7b4a2f', '#2c2424', n * 0.8), [
    'M',
    -10.5,
    0,
    'L',
    -10.5,
    -29,
    'Q',
    -10.5,
    -42,
    0,
    -49,
    'Q',
    10.5,
    -42,
    10.5,
    -29,
    'L',
    10.5,
    0,
    'Z',
  ]);
  Ln(c, 0.9, '#00000040', 0, 0, 0, -48);
  // rosácea
  O(c, 0, -84, 11.5, W);
  O(c, 0, -84, 8.4, D);
  if (!far) {
    for (let i = 0; i < 4; i++)
      Ln(
        c,
        1,
        W,
        -Math.cos(i * 0.785) * 8,
        -84 - Math.sin(i * 0.785) * 8,
        Math.cos(i * 0.785) * 8,
        -84 + Math.sin(i * 0.785) * 8,
      );
    O(c, 0, -84, 2.2, W);
  }
  // campanário, com a janela dupla
  og(-7.5, -122, 4.2, 18);
  og(7.5, -122, 4.2, 18);
  // relógio da torre: marca a hora do jogo
  O(c, 0, -178, 10.5, W);
  O(c, 0, -178, 8, '#fffdf4');
  if (!far) {
    const ah = ((S.t % 720) / 720) * 6.2832 - 1.5708,
      am = ((S.t % 60) / 60) * 6.2832 - 1.5708;
    Ln(c, 1.5, '#2b2320', 0, -178, Math.cos(ah) * 4.2, -178 + Math.sin(ah) * 4.2);
    Ln(c, 1, '#2b2320', 0, -178, Math.cos(am) * 6.4, -178 + Math.sin(am) * 6.4);
  } else O(c, 0, -178, 1.4, '#2b232088');
  for (const k of [-21.5, 21.5]) Pt(c, W, ['M', k - 4, -199, 'L', k + 4, -199, 'L', k, -218, 'Z']);
  // agulha e cruz
  Pt(c, SP, ['M', -15, -199, 'L', 0, -294, 'L', 15, -199, 'Z']);
  Pt(c, '#0000001c', ['M', 0, -199, 'L', 0, -294, 'L', 15, -199, 'Z']);
  Ln(c, 2, SP, 0, -294, 0, -309);
  Ln(c, 2, SP, -4.5, -303, 4.5, -303);
  c.restore();
}
// calçada de bloquete: peças de concreto com a junta desencontrada
function bloquete(L, V, y, h, n, cor = '#d3c8b6') {
  c.fillStyle = mix(cor, '#2b525c', n);
  c.fillRect(L, y, V, h);
  c.strokeStyle = '#0000001c';
  c.lineWidth = 1;
  c.beginPath();
  const rs = Math.ceil(h / 11);
  for (let r = 1; r < rs; r++) {
    c.moveTo(L, y + r * 11);
    c.lineTo(L + V, y + r * 11);
  }
  for (let r = 0; r < rs; r++)
    for (let i = Math.floor(L / 24) - 1; i * 24 < L + V; i++) {
      const x = i * 24 + (r & 1) * 12;
      c.moveTo(x, y + r * 11);
      c.lineTo(x, Math.min(y + r * 11 + 11, y + h));
    }
  c.stroke();
}
// piso xadrez em perspectiva, abrindo para a frente: é o da nave da Matriz
function xadrez(L, V, y0, claro, escuro) {
  const cx = cam + vw / 2;
  c.fillStyle = claro;
  c.fillRect(L, y0, V, 900);
  c.fillStyle = escuro;
  c.beginPath();
  for (let r = 0, ya = y0, ha = 18; r < 7; r++, ha *= 1.34) {
    const yb = ya + ha,
      ka = 1 + (ya - y0) * 0.0105,
      kb = 1 + (yb - y0) * 0.0105,
      meia = (V / 2 + 30) / ka + 26;
    for (let i = Math.floor((cx - meia) / 26); i * 26 < cx + meia; i++) {
      if ((i + r) & 1) continue;
      const a = i * 26 - cx,
        b = a + 26;
      c.moveTo(cx + a * ka, ya);
      c.lineTo(cx + b * ka, ya);
      c.lineTo(cx + b * kb, yb);
      c.lineTo(cx + a * kb, yb);
      c.closePath();
    }
    ya = yb;
  }
  c.fill();
}
// tronco caiado, como em toda praça do interior
const caiado = (x, n, w = 11, h = 30) => R(c, x - w / 2, FL - h, w, h, 2, mix('#f4f1e6', '#4d7079', n * 0.8));
// placa marrom de atrativo turístico, com seta opcional (d = 1 direita, -1 esquerda)
function placaTur(x, y, w, s, z = 10, d = 0) {
  R(c, x - w / 2, y - 12, w, 24, 4, '#7a4a2a');
  c.strokeStyle = '#fff6e6';
  c.lineWidth = 1.3;
  c.beginPath();
  c.roundRect(x - w / 2 + 2.5, y - 9.5, w - 5, 19, 2.5);
  c.stroke();
  txt(s, x - d * 7, y + z * 0.34, z, '#fff6e6');
  if (d) {
    const ax = x + d * (w / 2 - 12);
    Pt(c, '#fff6e6', [
      'M',
      ax - d * 5,
      y - 2,
      'L',
      ax + d * 1,
      y - 2,
      'L',
      ax + d * 1,
      y - 5.5,
      'L',
      ax + d * 7,
      y,
      'L',
      ax + d * 1,
      y + 5.5,
      'L',
      ax + d * 1,
      y + 2,
      'L',
      ax - d * 5,
      y + 2,
      'Z',
    ]);
  }
}
// placa de regulamentação: estacionamento permitido
function placaE(x, n) {
  R(c, x - 1.5, FL - 86, 3, 82, 1, mix('#8d949c', '#2f5560', n));
  O(c, x, FL - 96, 12, '#d8432f');
  O(c, x, FL - 96, 9.4, '#fff6e6');
  txt('E', x, FL - 91, 14, '#2b2320');
}
// vitral em ogiva: mosaico de vidro colorido com medalhão no meio
function vitral(x, yb, w, h, cs, n) {
  const og = (k) => [
    'M',
    x - w - k,
    yb,
    'L',
    x - w - k,
    yb - h,
    'Q',
    x - w - k,
    yb - h - w * 1.3,
    x,
    yb - h - w * 2 - k,
    'Q',
    x + w + k,
    yb - h - w * 1.3,
    x + w + k,
    yb - h,
    'L',
    x + w + k,
    yb,
    'Z',
  ];
  const e = (k) => mix(k, '#1d2c3c', n * 0.72);
  Pt(c, '#ffffff', og(5));
  c.save();
  Pt(c, 0, og(0));
  c.clip();
  const ph = (h + w * 2) / 10;
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = e(cs[(i + j * 2) % cs.length]);
      c.fillRect(x - w + (i * w) / 2, yb - (j + 1) * ph, w / 2 + 0.5, ph + 0.5);
    }
  O(c, x, yb - h * 0.6, w * 0.74, e('#fff3c4'));
  O(c, x, yb - h * 0.6, w * 0.5, e(cs[1]));
  O(c, x, yb - h * 0.6, w * 0.22, e('#fff3c4'));
  c.strokeStyle = '#2b232055';
  c.lineWidth = 1;
  c.beginPath();
  for (let j = 1; j < 10; j++) {
    c.moveTo(x - w, yb - j * ph);
    c.lineTo(x + w, yb - j * ph);
  }
  for (let i = 1; i < 4; i++) {
    c.moveTo(x - w + (i * w) / 2, yb);
    c.lineTo(x - w + (i * w) / 2, yb - h - w * 2);
  }
  c.stroke();
  c.restore();
}
// lampião de praça, de ferro, com dois globos
function lampiao(x, n) {
  const fe = mix('#2b2320', '#0d2229', n);
  R(c, x - 2.5, FL - 124, 5, 118, 1, fe);
  R(c, x - 6, FL - 14, 12, 8, 2, fe);
  Ln(c, 3, fe, x - 16, FL - 112, x + 16, FL - 112);
  Ln(c, 2, fe, x - 16, FL - 112, x - 16, FL - 118);
  Ln(c, 2, fe, x + 16, FL - 112, x + 16, FL - 118);
  for (const k of [-16, 16]) {
    O(c, x + k, FL - 125, 7, n > 0.3 ? '#fff3c4' : '#fbf6ea');
    glow(x + k, FL - 124, 70, '#ffcf7a77', n);
  }
  O(c, x, FL - 128, 3, fe);
}
// banco de praça, de cimento branco
function bancoPraca(x, n) {
  const b = mix('#f4efe2', '#4d7079', n * 0.8),
    s = mix('#cfc8b6', '#2f525c', n * 0.8);
  O(c, x, FL + 2, 36, '#0000001c', 4);
  R(c, x - 30, FL - 44, 60, 7, 2, b);
  R(c, x - 30, FL - 34, 60, 7, 2, b);
  R(c, x - 33, FL - 24, 66, 7, 2, b);
  R(c, x - 33, FL - 18, 66, 2.5, 0, s);
  for (const k of [-26, 20]) {
    R(c, x + k, FL - 17, 6, 17, 1, s);
    R(c, x + k, FL - 46, 6, 24, 1, s);
  }
}
// coreto: base de alvenaria, colunas finas e telhado de quatro águas. fase 0 desenha o fundo; fase 1, o gradil da frente
function coreto(x, n, fase) {
  const br = mix('#fff6e6', '#4b727b', n * 0.8),
    al = mix('#e7dcc6', '#2f5560', n * 0.8),
    te = mix('#c8553d', '#5a3038', n * 0.8),
    vd = mix('#2f7d5b', '#143f3c', n * 0.8);
  if (!fase) {
    O(c, x, FL + 2, 80, '#0000001c', 5);
    // telhado, lanternim e pináculo
    Pt(c, te, ['M', x - 80, FL - 108, 'L', x - 22, FL - 146, 'L', x + 22, FL - 146, 'L', x + 80, FL - 108, 'Z']);
    Pt(c, '#00000016', ['M', x, FL - 146, 'L', x + 22, FL - 146, 'L', x + 80, FL - 108, 'L', x, FL - 108, 'Z']);
    R(c, x - 14, FL - 158, 28, 13, 2, br);
    Pt(c, te, ['M', x - 19, FL - 157, 'L', x, FL - 174, 'L', x + 19, FL - 157, 'Z']);
    Ln(c, 2, mix('#2b2320', '#0d2229', n), x, FL - 174, x, FL - 184);
    O(c, x, FL - 186, 2.6, '#f6b93b');
    // lambrequim sob o beiral
    for (let i = 0; i < 16; i++) O(c, x - 75 + i * 10, FL - 106, 5, br, 4.4);
    R(c, x - 80, FL - 110, 160, 4, 1, br);
    // colunas do fundo e o teto por dentro
    for (const k of [-44, 44]) R(c, x + k - 2, FL - 106, 4, 72, 0, mix('#d9d2c2', '#35606a', n * 0.8));
    // base
    R(c, x - 66, FL - 32, 132, 28, 3, al);
    R(c, x - 70, FL - 36, 140, 6, 2, br);
    for (let i = 0; i < 6; i++)
      R(c, x - 56 + i * 22, FL - 24, 12, 14, [6, 6, 1, 1], mix('#cfc3a8', '#274a54', n * 0.8));
  } else {
    // colunas da frente
    for (const k of [-64, -22, 22, 64]) {
      R(c, x + k - 2.5, FL - 106, 5, 72, 1, vd);
      R(c, x + k - 4, FL - 40, 8, 5, 1, vd);
      R(c, x + k - 4, FL - 106, 8, 4, 1, vd);
    }
    // gradil, com a abertura da escada no meio
    for (const [a, b] of [
      [-64, -22],
      [22, 64],
    ]) {
      R(c, x + a, FL - 56, b - a, 3, 1, vd);
      for (let i = 1; i < 6; i++) R(c, x + a + ((b - a) * i) / 6 - 0.8, FL - 54, 1.6, 18, 0, vd);
    }
    // escada
    for (let i = 0; i < 3; i++)
      R(c, x - 14 - i * 4, FL - 28 + i * 8, 28 + i * 8, 8, 1, mix(i % 2 ? '#d6cab0' : '#e7dcc6', '#2f5560', n * 0.8));
  }
}
// pombos da praça: ciscam no chão e levantam voo quando alguém chega perto
const POMBO = { k: 0, T: 0 };
function pombos(x0, n) {
  // com pipoca na mão ninguém voa: eles vêm é fazer roda
  const milho = P.mao && P.mao.k == 'pipoca' && Math.abs(S.x - x0) < 110,
    perto = (!milho && Math.abs(S.x - x0) < 74) || (S.pas && Math.abs(PIP.x - x0) < 90),
    d = Math.min(0.05, Math.max(0, T - POMBO.T));
  POMBO.T = T;
  if (milho && !POMBO.m && mode == 'walk') {
    POMBO.m = 1;
    toast('Os pombos fazem roda em volta de você. Pipoca tem dessas coisas.', 3800);
  }
  POMBO.k = cl(POMBO.k + (perto ? d * 2.6 : -d * 0.45), 0, 1);
  const k = POMBO.k,
    e = k * k * (3 - 2 * k),
    cz = mix('#8b96a3', '#2a4a55', n),
    cz2 = mix('#6f7a88', '#203e48', n);
  for (let i = 0; i < 6; i++) {
    const f = i % 2 ? 1 : -1,
      bx = x0 - 46 + i * 19 + Math.sin(T * 0.6 + i * 2) * 5 + f * e * (40 + i * 16),
      by = FL + 2 + (i % 3) * 3 - e * (150 + i * 26) - (e > 0 ? 0 : Math.max(0, Math.sin(T * 5 + i * 1.7)) * 1.6),
      bica = e < 0.02 && Math.sin(T * 2.2 + i * 1.3) > 0.55;
    if (e < 0.02) O(c, bx, FL + 6, 6, '#00000018', 1.6);
    O(c, bx, by - 5, 6.4, i % 3 ? cz : cz2, 4.4);
    O(c, bx + f * 5, by - (bica ? 4 : 10), 3, i % 3 ? cz2 : cz);
    Ln(c, 1.4, '#f0921e', bx + f * 7.4, by - (bica ? 3 : 10), bx + f * 9.6, by - (bica ? 1.5 : 9.6));
    if (e > 0.02) {
      const a = Math.sin(T * 26 + i * 2) * 7;
      Ln(c, 2.2, cz2, bx - 9, by - 6 - a, bx, by - 6, bx + 9, by - 6 - a);
    } else Ln(c, 1.6, cz2, bx - f * 6, by - 5, bx - f * 9, by - 3);
  }
  return e;
}
// quem ele acompanha a pé (a Dona Lurdes, na missão do armarinho): vem atrás, no passo dela
const ACO = { x: 0, w: 0, sc: '', T: 0 };
function acoSegue(dt) {
  const a = S.aco,
    st = S.mi.la || {};
  if (ACO.sc != S.sc) {
    ACO.sc = S.sc;
    ACO.x = S.x - 30 * P.f;
  }
  const alvo = S.x - 36 * P.f,
    d = alvo - ACO.x,
    mv = Math.abs(d) > 8;
  if (mv) {
    ACO.x += Math.sign(d) * Math.min(Math.abs(d), 92 * dt);
    ACO.w += dt * 7.4;
  }
  person(c, a.k, ACO.x, FL + 3, 0.98, { f: mv ? Math.sign(d) : P.f, mv: mv ? 1 : 0, walk: ACO.w, mood: 1 });
  if (mode != 'walk') return;
  const viu = (k, s) => {
    if (a.f[k]) return;
    a.f[k] = 1;
    toast(s, 4600);
  };
  if (Math.abs(d) > 190 && T - ACO.T > 14) {
    ACO.T = T;
    toast('Dona Lurdes vem no passo dela. Acompanhar também é esperar.', 3400);
  } else if (S.sc == 'praca') viu('pr', '“Quanta gente… Devagar, doutor. Devagar eu vou.”');
  else if (S.sc == 'street' && st.p == 1) {
    if (ACO.x < RUA.calcadao + 90)
      viu('pa', '“Olha o Rei ali, de braço para cima. Eu estava na praça no dia em que tiraram o pano de cima dele.”');
    else if (ACO.x < RUA.cultura + 110)
      viu('pd', '“A Casa da Cultura já foi fórum. Gente entrava aí de cabeça baixa. Hoje entra para ver quadro.”');
    else if (ACO.x < RUA.matriz + 130)
      viu(
        'cp',
        '“Faz dois anos que eu não passava em frente à Matriz. O sino eu escuto de casa, mas ver é outra coisa.”',
      );
  } else if (S.sc == 'street' && st.p == 2 && ACO.x > RUA.matriz)
    viu('vt', '“Na volta o caminho é sempre mais curto. Repara.”');
}
const SINO = { h: -1, T: 0 },
  // carros parados no estacionamento da Matriz
  VAGAS = [
    { x: 250, t: 0, c: '#f3ede2', par: 1 },
    { x: 600, t: 0, c: '#3c6fb0', par: 1, inv: 1 },
    { x: 836, t: 0, c: '#8a8f98', par: 1 },
    { x: 1236, t: 0, c: '#d8432f', par: 1, inv: 1 },
    { x: 1070, t: 0, c: '#2f7d5b', par: 1 },
  ];

// céu, sol, nuvens, passarinhos, os morros e os prédios ao fundo: serve para a rua, a feira e a praça
function fundoCidade(semMatriz) {
  const n = nightK(S.t),
    s = sky(S.t),
    L = cam - 20,
    V = vw + 40;
  c.fillStyle = grad(-300, FL - 20, s[0], s[1]);
  c.fillRect(L, -900, V, FL + 900);
  if (n > 0.3 && !chuva())
    for (let i = 0; i < 60; i++)
      O(c, cam + ((i * 97) % 1300) - 10, -260 + ((i * 61) % 400), 1.1, '#ffffff' + ['66', 'aa', 'ee'][i % 3]);
  if (!chuva()) {
    const sx = cam + Math.min(vw * 0.65, 420),
      sy = n > 0.5 ? 20 : mode == 'title' ? 95 : cl(150 - (S.t - 420) * 0.5, -60, 150);
    O(c, sx, sy, 22, n > 0.5 ? '#fff6e6' : '#fff1b8');
    glow(sx, sy, 80, '#ffe9a855', 0.8);
  }
  for (let i = 0; i < 6; i++) {
    const x = cam + ((((i * 230 + T * 4 - cam * 0.06) % 1400) + 1400) % 1400) - 80,
      y = -30 + ((i * 31) % 90);
    c.globalAlpha = (chuva() ? 0.8 : 0.5) * (1 - n * 0.7);
    const q = chuva() ? '#8b9ca3' : '#fff';
    O(c, x, y, 30, q, 9);
    O(c, x + 16, y - 7, 18, q, 10);
    O(c, x - 12, y - 4, 14, q, 8);
    c.globalAlpha = 1;
  }
  if (n < 0.5 && !chuva())
    for (let i = 0; i < 3; i++) {
      const x = cam + ((T * (20 + i * 7) + i * 330) % (vw + 220)) - 110,
        y = -70 + i * 38 + Math.sin(T * 1.7 + i) * 7,
        a = Math.sin(T * 9 + i * 2) * 4.5;
      Ln(c, 1.7, '#2b232077', x - 7, y - a, x, y, x + 7, y - a);
    }
  // morros do Sul de Minas: a fileira de trás, azulada, com o cruzeiro e a antena; a da frente, com talhões de café
  for (let l = 0; l < 2; l++) {
    const off = cam * (l ? 0.74 : 0.86),
      hy = (u) =>
        FL -
        (l ? 130 : 178) -
        (l ? 40 : 46) * (0.6 * Math.sin(u * 0.0047 + l * 2.3) + 0.4 * Math.sin(u * 0.0113 + l + 0.6)),
      u0 = Math.floor((L - off) / 18) * 18;
    c.fillStyle = l ? mix('#86b98a', '#134448', n) : mix('#a8ccb9', '#185360', n);
    c.beginPath();
    c.moveTo(u0 + off, FL);
    for (let u = u0; u <= u0 + V + 36; u += 18) c.lineTo(u + off, hy(u));
    c.lineTo(u0 + off + V + 36, FL);
    c.fill();
    if (l) {
      c.fillStyle = mix('#4f8a63', '#0f3a3c', n);
      c.beginPath();
      for (let u = Math.floor((L - off) / 9) * 9; u <= L - off + V + 9; u += 9) {
        if (Math.sin(u * 0.0031 + 0.8) < 0.1) continue;
        for (let r = 0; r < 4; r++) c.rect(u + off + (r & 1) * 4.5, hy(u + (r & 1) * 4.5) + 6 + r * 8, 2.6, 2.6);
      }
      c.fill();
    } else {
      const a = 330 + off,
        b = 690 + off,
        q = mix('#f4f1e6', '#5d8a94', n);
      if (vis(a, 20)) {
        Ln(c, 2.2, q, a, hy(330), a, hy(330) - 17);
        Ln(c, 2.2, q, a - 5, hy(330) - 12, a + 5, hy(330) - 12);
      }
      if (vis(b, 20)) {
        Ln(c, 1.5, mix('#8d949c', '#2f5560', n), b - 4, hy(690), b, hy(690) - 36, b + 4, hy(690));
        O(c, b, hy(690) - 37, 2, n > 0.3 && Math.sin(T * 3) > 0 ? '#ff5a4d' : '#c9ced4');
      }
    }
  }
  for (let l = 0; l < 2; l++) {
    const off = cam * (l ? 0.35 : 0.6);
    for (let i = Math.floor((L - off) / 76) - 1; i * 76 + off < L + V; i++) {
      const h = (l ? 44 : 64) + ((i * i * 37 + l * 50) % (l ? 58 : 62)) + (!l && ((i % 9) + 9) % 9 == 4 ? 56 : 0),
        x = i * 76 + off;
      // a Matriz aparece por cima dos telhados, perto de casa
      if (l && !semMatriz && (i == 2 || i == 3)) {
        if (i == 2) matriz(x + 73, FL - 14, 0.9, n, 1);
        continue;
      }
      c.fillStyle = l ? mix('#c97a5f', '#143f49', n) : mix('#e3a583', '#19505a', n);
      c.fillRect(x, FL - h - 14, 70, h + 14);
      if (i % 3 == 0) Ln(c, 2, c.fillStyle, x + 20, FL - h - 14, x + 20, FL - h - 32, x + 12, FL - h - 28);
      if (l && (i % 4 == 1 || i % 4 == -3)) {
        R(c, x + 34, FL - h - 30, 20, 16, [4, 4, 1, 1], mix('#4f86b8', '#17455c', n));
        R(c, x + 32, FL - h - 31, 24, 4, 2, mix('#6a9fce', '#1d5068', n));
      }
      c.fillStyle = '#00000010';
      c.fillRect(x + 58, FL - h - 14, 12, h + 14);
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 3; b++) {
          c.fillStyle = n > 0.4 && (i + a * 3 + b) % 3 == 0 ? '#ffd98a' : '#ffffff2e';
          c.fillRect(x + 10 + a * 19, FL - h + b * 22, 10, 12);
        }
    }
  }
  return [n, L, V];
}
const DISC = [
  ['r1', 'Motor quieto', '#f0921e'],
  ['r2', 'Porão 77', '#d8432f'],
  ['r3', 'Estrada azul', '#3c6fb0'],
  ['r4', 'Trovão de garagem', '#c2417a'],
];
function vinil(x, y, r, col, sp = 0) {
  O(c, x, y, r, '#17181b');
  for (const k of [0.8, 0.62])
    Ln(
      c,
      0.6,
      '#ffffff30',
      x + Math.cos(sp) * r * k,
      y + Math.sin(sp) * r * k,
      x + Math.cos(sp + 0.9) * r * k,
      y + Math.sin(sp + 0.9) * r * k,
    );
  O(c, x, y, r * 0.36, col);
  O(c, x, y, 1, '#fff');
}

// Planta da cidade, inspirada no centro de Três Corações. A rua corre de oeste a leste: casa (na Av. Guarani), a esquina
// da Av. Rei Pelé (onde fica o Queens Pub), padaria, CAPS, Praça Pelé
// (o bronze, o Bar do Russo e a Casa da Cultura), Matriz, Ponte dos Boiadeiros, Parque Dondinho e a saída para a Fernão
// Dias. Da Praça Pelé sai o Calçadão da 18, que atravessa o comércio, chega à Av. Getúlio Vargas (o Café do Pedrinho, em
// frente ao Comercial Iabrudi) e termina na Praça Odilon Rezende, a do coreto.
const RUA = {
    casa: 82,
    pousada: 365,
    av: 546,
    padaria: 700,
    gato: 905,
    caps: 1140,
    pastel: 1500,
    boteco: 1650,
    estatua: 1810,
    calcadao: 1950,
    cultura: 2120,
    matriz: 2570,
    lurdes: 3010,
    feira: 3112,
    ponte: 3450,
    parque: 4120,
    corrida: 4263,
    banco: 4525,
    patos: 4650,
    pedal: 4785,
    mirante: 4930,
    divisa: 5092,
    estrada: 5300,
    fim: 5430,
  },
  // quanto as coisas da praça do coreto andaram para dar lugar ao calçadão e à avenida
  PRC = 1070,
  CALC = { volta: 40, discos: 240, armarinho: 427, av: 610, cafe: 880, praca: 1170, fim: 2390 },
  // Av. Rei Pelé, que sai da rua de casa rumo ao Peró: a volta para a rua, a porta do Queens Pub e o fim do trecho
  AV = { volta: 40, pub: 560, fim: 1180 },
  // dentro do pub: a mesa da turma, a sinuca e o palco
  QUEENS = { mesa: 540, sinuca: 710, palco: 1000 },
  // Pousada Bougainville, vista por dentro: portão, recepção, chalés, deck do café e a rede
  POU = { volta: 46, vinci: 196, porta: 246, sil: 306, bufe: 858, mesa: 950, rede: 1104, fim: 1222 },
  // o canto de sol onde o Fuzz dorme, ao lado do lugar da sesta da Maya
  FUZZX = 572;
// Jogos salvos antes da planta nova: leva uma posição da rua antiga para o lugar equivalente
function ruaAntiga(x) {
  for (const [ate, d] of [
    [330, 0],
    [760, 60],
    [1130, 200],
    [1420, 1760],
    [1880, 1810],
  ])
    if (x < ate) return x + d;
  if (x < 2600) return RUA.calcadao;
  return x + (x < 2990 ? 1140 : 1130);
}
// Desenha um trecho em coordenadas próprias, deslocado de dx: lá dentro, vis() e os números continuam os de sempre
function trecho(dx, fn) {
  c.save();
  c.translate(dx, 0);
  cam -= dx;
  try {
    fn(cam - 20);
  } finally {
    cam += dx;
    c.restore();
  }
}
// muro caiado entre um imóvel e outro, com a primavera caindo por cima e, se tiver, o portão de ferro
function muro(x, w, n, flor = '#c2417a', portao = 0) {
  if (!vis(x + w / 2, w / 2 + 40)) return;
  R(c, x, FL - 58, w, 58, 1, mix('#efe6d2', '#2f5560', n * 0.8));
  R(c, x, FL - 10, w, 10, 0, mix('#cfc3a8', '#274a54', n * 0.8));
  R(c, x - 3, FL - 63, w + 6, 7, 2, mix('#b5523a', '#3a2c34', n * 0.6));
  if (portao) {
    const g = x + portao;
    R(c, g - 21, FL - 66, 42, 66, [4, 4, 0, 0], mix('#3a2f2a', '#14262c', n));
    R(c, g - 17, FL - 61, 34, 61, [3, 3, 0, 0], mix('#cfe6e2', '#1d3b44', n));
    for (let i = 0; i < 6; i++)
      Ln(c, 1.8, mix('#3a2f2a', '#14262c', n), g - 15 + i * 6, FL - 60, g - 15 + i * 6, FL - 1);
    Ln(c, 1.8, mix('#3a2f2a', '#14262c', n), g - 17, FL - 34, g + 17, FL - 34);
  }
  if (flor)
    for (let i = 0; i < Math.floor(w / 24); i++) {
      const fx = x + 12 + i * 24,
        fy = FL - 66 - ((i * 7) % 3) * 4;
      if (portao && Math.abs(fx - x - portao) < 34) continue;
      O(c, fx, fy, 15, mix(i % 2 ? '#3f9a6b' : '#4fae78', '#14504a', n), 10);
      O(c, fx - 6, fy - 3, 3.2, mix(flor, '#3a2c44', n * 0.6));
      O(c, fx + 5, fy + 3, 2.8, mix(flor, '#3a2c44', n * 0.6));
      O(c, fx + 1, fy - 6, 2.4, mix(flor, '#3a2c44', n * 0.6));
    }
}
// orelhão: a concha laranja no poste
function orelhao(x, n) {
  if (!vis(x, 40)) return;
  R(c, x - 2, FL - 58, 4, 58, 1, mix('#6b727c', '#1d3a44', n));
  c.fillStyle = mix('#f0921e', '#5a4030', n * 0.6);
  c.beginPath();
  c.ellipse(x + 7, FL - 60, 16, 24, 0, Math.PI * 0.95, Math.PI * 2.05);
  c.fill();
  c.fillStyle = mix('#b5651a', '#3a2c2a', n * 0.6);
  c.beginPath();
  c.ellipse(x + 9, FL - 58, 11, 17, 0, Math.PI, Math.PI * 2);
  c.fill();
  R(c, x + 3, FL - 60, 9, 13, 2, '#2b2320');
  O(c, x + 7.5, FL - 51, 1.6, '#c9ced4');
}
// uma loja miúda do comércio: três janelas em cima, a faixa com o nome, vitrine e porta
function lojaRua(x, y0, h, cor, nome, n, i = 0) {
  if (!vis(x + 60, 90)) return;
  R(c, x, y0 - h, 120, h, 3, mix(cor, '#24414b', n * 0.6));
  R(c, x - 3, y0 - h - 5, 126, 8, 2, mix('#fff6e6', '#2c4d57', n * 0.6));
  for (let k = 0; k < 3; k++) {
    R(c, x + 13 + k * 36, y0 - h + 14, 22, 28, [8, 8, 1, 1], n > 0.4 && (i + k) % 2 ? '#ffd98a' : '#bfe3e6');
    R(c, x + 11 + k * 36, y0 - h + 42, 26, 3, 1, '#ffffff77');
  }
  R(c, x + 6, y0 - 58, 108, 15, 3, '#1f1a1c');
  txt(nome, x + 60, y0 - 47, 10, '#fff6e6');
  R(c, x + 10, y0 - 40, 100, 40, 2, n > 0.4 ? '#ffd98a' : '#cfe6e2');
  R(c, x + 52, y0 - 40, 16, 40, 1, mix('#5b3a2e', '#2a2626', n * 0.7));
}
// Casa da Cultura Godofredo Rangel: o sobrado amarelo de janelas azuis que já foi fórum, com o Museu Terra do Rei no térreo
function culturaFachada(n, y0) {
  const am = mix('#f2c95c', '#2c4a52', n * 0.6),
    br = mix('#fff6e6', '#3d6670', n * 0.6),
    az = mix('#2d5f9a', '#1c3550', n * 0.5),
    ab = S.t >= 540 && S.t < 1020 && wd() < 6;
  R(c, 1262, y0 - 156, 180, 156, 3, am);
  R(c, 1256, y0 - 164, 192, 12, 3, mix('#b5523a', '#3a2c34', n * 0.6));
  for (let i = 0; i < 16; i++) O(c, 1262 + i * 12, y0 - 153, 6, mix('#c8553d', '#42303a', n * 0.6), 3);
  R(c, 1262, y0 - 84, 180, 5, 0, br);
  for (const k of [1284, 1334, 1384]) {
    R(c, k - 3, y0 - 138, 34, 46, [16, 16, 0, 0], br);
    R(c, k, y0 - 135, 28, 43, [14, 14, 0, 0], n > 0.4 ? '#31506a' : '#bfe3e6');
    R(c, k + 13, y0 - 135, 2, 43, 0, az);
    R(c, k - 4, y0 - 94, 36, 5, 1, az);
  }
  for (const k of [1284, 1392]) {
    R(c, k - 3, y0 - 68, 34, 46, [16, 16, 0, 0], br);
    R(c, k, y0 - 65, 28, 43, [14, 14, 0, 0], n > 0.4 ? '#31506a' : '#bfe3e6');
    R(c, k + 13, y0 - 65, 2, 43, 0, az);
  }
  R(c, 1333, y0 - 72, 38, 72, [19, 19, 0, 0], br);
  R(c, 1337, y0 - 68, 30, 68, [15, 15, 0, 0], ab ? '#3a2b22' : az);
  if (ab) {
    R(c, 1337, y0 - 68, 8, 68, [15, 0, 0, 0], az);
    R(c, 1359, y0 - 68, 8, 68, [0, 15, 0, 0], az);
  } else Ln(c, 1, '#00000044', 1352, y0 - 66, 1352, y0);
  R(c, 1300, y0 - 86, 104, 15, 3, az);
  txt('Casa da Cultura', 1352, y0 - 75, 10, '#fff6e6');
  // no térreo, o museu do filho mais famoso da cidade
  R(c, 1378, y0 - 22, 62, 13, 2, mix('#8a7a4a', '#3a4238', n * 0.8));
  txt('Museu Terra do Rei', 1409, y0 - 12.6, 6, '#f3e3b0');
}
// armarinho do calçadão, com os novelos na vitrine
function armarinhoFachada(n, y0) {
  const br = mix('#fff6e6', '#3d6670', n * 0.6);
  // armarinho
  R(c, 1452, y0 - 112, 110, 112, 3, mix('#e7b3a1', '#24414b', n * 0.6));
  R(c, 1449, y0 - 118, 116, 8, 2, br);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? '#fff6e6' : '#c2417a';
    c.beginPath();
    c.roundRect(1454 + i * 13.4, y0 - 66, 13.4, 12, [0, 0, 6, 6]);
    c.fill();
  }
  R(c, 1458, y0 - 84, 98, 15, 3, '#1f1a1c');
  txt('Armarinho', 1507, y0 - 73, 10, '#fff6e6');
  R(c, 1460, y0 - 50, 54, 38, 2, n > 0.4 ? '#ffd98a' : '#fffaf0');
  for (let i = 0; i < 8; i++)
    O(
      c,
      1468 + (i % 4) * 12.5,
      y0 - 22 - Math.floor(i / 4) * 13,
      5.4,
      ['#3c6fb0', '#d8432f', '#f6b93b', '#2f7d5b', '#c2417a', '#17908b', '#fff6e6', '#7d6a94'][i],
    );
  R(c, 1522, y0 - 50, 30, 50, 2, mix('#5b3a2e', '#2a2626', n * 0.7));
}
// o que fica entre um imóvel e outro na rua: muros com primavera, portões, árvores, o orelhão e o banco
// chão de rua: calçada com juntas, meio-fio, asfalto e a faixa tracejada
function chaoRua(n, L, V) {
  c.fillStyle = mix('#d9c3a3', '#2f5a60', n);
  c.fillRect(L, FL - 8, V, 40);
  for (let i = Math.floor(L / 38); i * 38 < L + V; i++) Ln(c, 1.5, '#00000014', i * 38, FL - 4, i * 38 - 8, FL + 24);
  c.fillStyle = '#00000022';
  c.fillRect(L, FL + 22, V, 5);
  c.fillStyle = mix('#5d6470', '#12343c', n);
  c.fillRect(L, FL + 26, V, 900);
  c.fillStyle = '#ffffff88';
  for (let i = Math.floor(L / 60); i * 60 < L + V; i++) c.fillRect(i * 60, FL + 62, 30, 4);
  if (chuva())
    for (let i = Math.floor(L / 170); i * 170 < L + V; i++)
      O(c, i * 170 + 50, FL + 44 + (i % 3) * 12, 34, '#cfe6ec33', 5);
}
/* Pousada Bougainville: chalés amarelos de telha de barro, varanda de madeira, quintal de pedra São Tomé e primavera branca */
// telhado de barro visto de frente: as fiadas de telha, os canais e a cumeeira
function telhado(x, w, y, h, n, beiral = 12) {
  const t1 = mix('#bb5a3b', '#3a2c34', n * 0.6),
    t2 = mix('#9a452f', '#2f242c', n * 0.6),
    r = w * 0.15;
  Pt(c, t1, ['M', x - beiral, y, 'L', x + w + beiral, y, 'L', x + w - r, y - h, 'L', x + r, y - h, 'Z']);
  for (let i = 1; i < 4; i++) {
    const u = i / 4;
    Ln(c, 1.1, t2, x - beiral + (r + beiral) * u, y - h * u, x + w + beiral - (r + beiral) * u, y - h * u);
  }
  const k = Math.max(3, Math.round(w / 12));
  for (let i = 0; i <= k; i++) {
    const u = i / k;
    Ln(c, 0.9, '#0000001c', x - beiral + (w + 2 * beiral) * u, y, x + r + (w - 2 * r) * u, y - h);
  }
  R(c, x + r - 3, y - h - 3, w - 2 * r + 6, 5, 2, t2);
  R(c, x - beiral - 2, y - 2.5, w + 2 * beiral + 4, 5, 2, t2);
}
// primavera branca (a bougainville que dá nome à casa): maciço verde salpicado de flor
function primaveraBranca(x, y, w, h, n, sd = 0) {
  for (let i = 0; i < Math.ceil(w / 18); i++)
    O(
      c,
      x + 9 + i * 18,
      y + (((i + sd) * 7) % 3) * 4 - 3,
      15,
      mix((i + sd) % 2 ? '#3f9a6b' : '#4fae78', '#14504a', n),
      h,
    );
  for (let i = 0; i < Math.ceil(w / 6.5); i++) {
    const fx = x + 3 + i * 6.5 + ((i * 5 + sd) % 4),
      fy = y - h * 0.62 + (((i * 11 + sd * 3) % 9) / 9) * h * 1.2;
    O(c, fx, fy, 2.4 + (i % 3) * 0.5, mix('#fdf9f0', '#93adb3', n * 0.75));
    if (i % 3 == 0) O(c, fx + 0.6, fy + 0.3, 0.9, mix('#f2d98a', '#6a7a6a', n * 0.7));
  }
}
function bananeira(x, s, n) {
  if (!vis(x, 90)) return;
  const v1 = mix('#55b47c', '#14504a', n),
    v2 = mix('#3f9a6b', '#103f3c', n),
    y = FL - 8 - 66 * s,
    folha = (a, l, cor) => {
      c.save();
      c.translate(x, y);
      c.rotate(a + Math.sin(T * 0.8 + x + a * 3) * 0.025);
      Pt(c, cor, ['M', 0, 0, 'Q', l * 0.45 * s, -13 * s, l * s, -1 * s, 'Q', l * 0.5 * s, 11 * s, 0, 0, 'Z']);
      Ln(c, 1, '#ffffff26', 2, 0, l * s * 0.94, -0.8 * s);
      c.restore();
    };
  R(c, x - 4.4 * s, y, 8.8 * s, 66 * s, 3, mix('#93a561', '#2c4a44', n));
  R(c, x - 4.4 * s, y + 30 * s, 8.8 * s, 3, 0, '#00000014');
  folha(-2.62, 50, v2);
  folha(-0.5, 52, v2);
  folha(-2.05, 60, v1);
  folha(-1.1, 60, v1);
  folha(-3.05, 42, v1);
  folha(-0.08, 44, v1);
  folha(-1.56, 52, v2);
}
function lanternaJardim(x, n) {
  if (!vis(x, 90)) return;
  R(c, x - 1.7, FL - 80, 3.4, 74, 1, '#2b2320');
  R(c, x - 5.5, FL - 11, 11, 4.4, 1, '#2b2320');
  R(c, x - 6.5, FL - 96, 13, 17, 2, n > 0.3 ? '#ffe6ac' : '#f3ead8');
  Ln(c, 1, '#2b2320', x, FL - 96, x, FL - 79);
  R(c, x - 7.5, FL - 80.5, 15, 2.6, 1, '#2b2320');
  Pt(c, '#2b2320', ['M', x - 10, FL - 95, 'L', x + 10, FL - 95, 'L', x, FL - 105, 'Z']);
  glow(x, FL - 88, 72, '#ffcf7a77', n);
}
// o piso do quintal: lajes irregulares de pedra São Tomé, amareladas, com a junta mais escura
function saoTome(n, L, V) {
  const tons = ['#e8d9b0', '#dcc896', '#d2c095', '#ecdfbf', '#cdb986', '#dfcda0'].map((q) => mix(q, '#2c535b', n)),
    h = (a, b, k) => {
      const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453;
      return v - Math.floor(v);
    },
    cw = 46;
  c.fillStyle = mix('#a9966c', '#1f3f47', n);
  c.fillRect(L, FL - 8, V, 900);
  for (let j = 0, y0 = FL - 8; j < 7; j++) {
    const ah = 17 + j * 5.5,
      y1 = y0 + ah,
      off = (j % 2) * cw * 0.5;
    for (let i = Math.floor((L - off) / cw) - 1; i * cw + off < L + V + cw; i++) {
      const x0 = i * cw + off,
        r = (k) => h(i, j, k) - 0.5;
      Pt(c, tons[Math.floor(h(i, j, 9) * 6)], [
        'M',
        x0 + 2.5 + r(1) * 5,
        y0 + 1.6,
        'L',
        x0 + cw * 0.56 + r(2) * 12,
        y0 + 1.2 + (r(3) + 0.5) * 3,
        'L',
        x0 + cw - 2.4 + r(4) * 4,
        y0 + 2 + (r(5) + 0.5) * 3,
        'L',
        x0 + cw - 2 + r(6) * 5,
        y1 - 1.6,
        'L',
        x0 + cw * 0.42 + r(7) * 12,
        y1 - 1 - (r(8) + 0.5) * 3,
        'L',
        x0 + 2 + r(10) * 4,
        y1 - 2,
        'Z',
      ]);
    }
    y0 = y1;
  }
  if (chuva())
    for (let i = Math.floor(L / 190); i * 190 < L + V; i++)
      O(c, i * 190 + 70, FL + 30 + (i % 3) * 16, 36, '#cfe6ec33', 5);
}
// fundo do quintal: copas de árvore e a cerca de bambu
function cercaBambu(n, L, V) {
  for (let i = Math.floor(L / 110) - 1; i * 110 < L + V + 110; i++)
    O(c, i * 110 + 55, FL - 122 - (((i % 3) + 3) % 3) * 9, 78, mix(i % 2 ? '#3f9a6b' : '#368c62', '#14504a', n), 50);
  c.fillStyle = mix('#cdb372', '#3a4c4a', n * 0.85);
  c.fillRect(L, FL - 88, V, 82);
  for (let i = Math.floor(L / 8) - 1; i * 8 < L + V; i++) {
    Ln(c, 1, '#0000001f', i * 8, FL - 88, i * 8, FL - 8);
    if (((i % 7) + 7) % 7 == 3) R(c, i * 8 - 3, FL - 92, 6, 5, 2, mix('#cdb372', '#3a4c4a', n * 0.85));
  }
  for (const y of [72, 34]) R(c, L, FL - y, V, 3, 0, mix('#8f7a45', '#2c3c3c', n * 0.85));
}
// chalé: parede ocre, porta e janela de madeira escura, varanda com guarda-corpo e o telhado de barro
function chale(x, w, n, o = {}) {
  if (!vis(x + w / 2, w / 2 + 50)) return;
  const pa = mix('#e4aa3d', '#5a5340', n * 0.75),
    pa2 = mix('#cf9431', '#4a4536', n * 0.75),
    md = mix('#5a3a26', '#231c1e', n * 0.6),
    md2 = mix('#7d5437', '#2c2426', n * 0.6),
    h = o.h || 104,
    px = x + o.porta,
    acesa = o.luz && n > 0.4;
  R(c, x, FL - 8 - h, w, h, 2, pa);
  R(c, x, FL - 30, w, 22, 0, pa2);
  // porta de almofadas
  R(c, px - 18, FL - 88, 36, 74, [3, 3, 0, 0], md);
  R(c, px - 13.5, FL - 83, 27, 29, 2, md2);
  R(c, px - 13.5, FL - 49, 27, 31, 2, md2);
  O(c, px + 11, FL - 51, 1.9, '#e0a52a');
  for (const jx of o.jan) {
    const X = x + jx;
    R(c, X - 22, FL - 98, 44, 46, 2, md);
    R(c, X - 18, FL - 94, 36, 38, 1, acesa ? '#ffd98a' : mix('#cfe6e2', '#24414b', n));
    if (!acesa) {
      Pt(c, '#ffffffb0', ['M', X - 18, FL - 94, 'L', X - 5, FL - 94, 'Q', X - 8, FL - 74, X - 18, FL - 62, 'Z']);
      Pt(c, '#ffffffb0', ['M', X + 18, FL - 94, 'L', X + 5, FL - 94, 'Q', X + 8, FL - 74, X + 18, FL - 62, 'Z']);
    }
    Ln(c, 1.7, md, X, FL - 94, X, FL - 56);
    Ln(c, 1.7, md, X - 18, FL - 75, X + 18, FL - 75);
    R(c, X - 24, FL - 53, 48, 4, 1, md2);
    if (acesa) glow(X, FL - 75, 46, '#ffcf7a55', n);
  }
  if (o.recep) {
    R(c, px - 31, FL - 106, 62, 14, 3, md);
    txt('Recepção', px, FL - 95.6, 9, '#fff6e6');
    // samambaia pendurada na varanda
    Ln(c, 1, '#2b2320', x + w - 26, FL - 8 - h + 4, x + w - 26, FL - 96);
    R(c, x + w - 32, FL - 96, 12, 7, 2, md2);
    for (let i = 0; i < 6; i++)
      Pt(c, mix(i % 2 ? '#3f9a6b' : '#4fae78', '#14504a', n), [
        'M',
        x + w - 26,
        FL - 94,
        'Q',
        x + w - 26 + (i - 2.5) * 6,
        FL - 92,
        x + w - 26 + (i - 2.5) * 8 + Math.sin(T + i) * 0.6,
        FL - 78,
        'Q',
        x + w - 26 + (i - 2.5) * 4,
        FL - 86,
        x + w - 26,
        FL - 94,
        'Z',
      ]);
  }
  if (o.num) {
    R(c, px + 23, FL - 86, 15, 15, 3, md);
    txt(o.num, px + 30.5, FL - 74.6, 10, '#fff6e6');
  }
  telhado(x, w, FL - 8 - h + 5, o.th || 40, n);
  o.meio?.();
  // varanda: assoalho, pilares e guarda-corpo, com o vão da porta
  for (const q of [x - 6, x + w + 1]) R(c, q, FL - 8 - h + 7, 5, h - 9, 1, md);
  R(c, x - 9, FL - 15, w + 18, 7, 1, md2);
  const gc = (a, b) => {
    for (let i = a + 5; i < b - 3; i += 7) R(c, i, FL - 40, 2.3, 25, 0, md2);
    R(c, a, FL - 43, b - a, 3.6, 1, md);
    R(c, a, FL - 22, b - a, 2.6, 1, md);
    R(c, a - 1, FL - 45, 3.8, 31, 1, md);
    R(c, b - 2.8, FL - 45, 3.8, 31, 1, md);
  };
  gc(x - 5, px - 25);
  gc(px + 25, x + w + 5);
  R(c, px - 23, FL - 11, 46, 4.4, 1, mix('#b9a783', '#3a4a4e', n * 0.7));
}
// o portal da pousada: pilares caiados, telhadinho de barro, a tábua com o nome e o portão branco de ripas.
// de fora, pelo vão se vê o caminho de pedra e um chalé; de dentro, a calçada e o asfalto da avenida
function portalPousada(x, n, dentro) {
  const br = mix('#f7f0e1', '#3d5d66', n * 0.8),
    br2 = mix('#dcd2bc', '#2f4c55', n * 0.8),
    md = mix('#5a3a26', '#231c1e', n * 0.6),
    ab = S.t >= 420 && S.t < 1260;
  if (dentro) {
    R(c, x - 33, FL - 124, 66, 118, 0, mix('#bfe0e6', '#16323c', n));
    O(c, x + 8, FL - 104, 30, mix('#4fae78', '#14504a', n), 20);
    R(c, x - 33, FL - 82, 66, 40, 0, mix('#e98b6d', '#7a4540', n));
    R(c, x - 33, FL - 44, 66, 16, 0, mix('#5d6470', '#12343c', n));
    R(c, x - 33, FL - 28, 66, 22, 0, mix('#d9c3a3', '#2f5a60', n));
  } else {
    R(c, x - 33, FL - 124, 66, 118, 0, mix('#7fb88a', '#173f3c', n));
    R(c, x - 23, FL - 98, 46, 64, 1, mix('#e4aa3d', '#5a5340', n * 0.75));
    telhado(x - 23, 46, FL - 96, 15, n, 5);
    R(c, x - 7, FL - 76, 14, 42, 1, md);
    Pt(c, mix('#e8d9b0', '#2c535b', n), [
      'M',
      x - 31,
      FL - 6,
      'L',
      x + 31,
      FL - 6,
      'L',
      x + 9,
      FL - 34,
      'L',
      x - 9,
      FL - 34,
      'Z',
    ]);
    if (n > 0.3) glow(x, FL - 60, 44, '#ffcf7a55', n);
  }
  if (ab)
    for (const q of [-1, 1]) {
      R(c, x + q * 33 - (q > 0 ? 9 : 0), FL - 86, 9, 80, 1, br2);
      Ln(c, 1, '#00000026', x + q * 28.5, FL - 84, x + q * 28.5, FL - 8);
    }
  else {
    R(c, x - 33, FL - 86, 66, 80, [3, 3, 0, 0], br);
    for (let i = 0; i < 8; i++) Ln(c, 1.3, '#0000001f', x - 29 + i * 8.3, FL - 84, x - 29 + i * 8.3, FL - 8);
    R(c, x - 33, FL - 70, 66, 3, 0, br2);
    R(c, x - 33, FL - 26, 66, 3, 0, br2);
    Ln(c, 1.6, '#00000035', x, FL - 86, x, FL - 6);
  }
  for (const q of [-1, 1]) {
    R(c, x + q * 40 - 7, FL - 152, 14, 146, 2, br);
    R(c, x + q * 40 - 8.5, FL - 14, 17, 8, 1, br2);
  }
  telhado(x - 52, 104, FL - 150, 19, n, 6);
  R(c, x - 47, FL - 150, 94, 28, 3, md);
  txt(dentro ? 'Volte sempre' : 'Pousada', x, FL - 139, 8.4, '#f2d9a0');
  txt(dentro ? 'Av. Guarani' : 'Bougainville', x, FL - 127, 12, '#fff6e6');
}
// a frente da pousada na rua de casa: muro caiado com a primavera branca, o portal e os chalés lá dentro
function pousadaFachada(n) {
  const x = RUA.pousada;
  if (!vis(x, 200)) return;
  const pa = mix('#e4aa3d', '#5a5340', n * 0.75),
    md = mix('#5a3a26', '#231c1e', n * 0.6);
  for (const [a, w] of [
    [246, 76],
    [416, 72],
  ]) {
    R(c, a, FL - 122, w, 70, 2, pa);
    R(c, a + w / 2 - 14, FL - 108, 28, 30, 2, md);
    R(c, a + w / 2 - 11, FL - 105, 22, 24, 1, n > 0.4 ? '#ffd98a' : mix('#cfe6e2', '#24414b', n));
    Ln(c, 1.4, md, a + w / 2, FL - 105, a + w / 2, FL - 81);
    telhado(a, w, FL - 120, 28, n, 8);
  }
  bananeira(334, 0.92, n);
  bananeira(400, 0.8, n);
  muro(238, 254, n, '');
  primaveraBranca(242, FL - 64, 78, 10, n, 1);
  primaveraBranca(412, FL - 64, 78, 10, n, 4);
  portalPousada(x, n, 0);
  // no fim da tarde, a Maya deita na calçada para ver o movimento
  if (cadelaNaRua()) {
    const dx = x + 58,
      car = CAD.car && T < CAD.car.t0 + CAD.car.d;
    if (S.pas && !S.done.cadpip && Math.abs(PIP.x - dx) < 36 && !P.ato) {
      S.done.cadpip = 1;
      CAD.car = { t0: T, d: 3.4 };
      S.an = cl(S.an + 4, 0, 100);
      pop('an', 4);
      toast('A Pipoca e a Maya, a cadela da pousada, se cheiram de rabo abanando. Ânimo +4', 3800);
    }
    cadela(dx, FL - 4, -1, car ? { pose: 'senta', feliz: 1 } : { pose: 'deita' });
  }
}
// deck do café: assoalho de tábua, pergolado com a primavera por cima, fio de luz e o aparador
function deckPousada(n) {
  const x0 = 816,
    x1 = 1046;
  if (!vis((x0 + x1) / 2, 170)) return;
  const md = mix('#5a3a26', '#231c1e', n * 0.6),
    tb = mix('#a06f47', '#2c3c3e', n * 0.75),
    tb2 = mix('#84583a', '#243032', n * 0.75);
  c.fillStyle = tb;
  c.fillRect(x0, FL - 11, x1 - x0, 900);
  for (let j = 0, y = FL - 11; j < 9; j++) {
    const a = 10 + j * 2.6;
    Ln(c, 1, '#00000030', x0, y, x1, y);
    for (let i = 0; i < 4; i++)
      Ln(c, 1, '#0000001f', x0 + 34 + i * 58 + (j % 2) * 26, y, x0 + 34 + i * 58 + (j % 2) * 26, y + a);
    y += a;
  }
  R(c, x0 - 2, FL - 14, x1 - x0 + 4, 4.4, 1, tb2);
  for (const q of [x0 + 8, (x0 + x1) / 2, x1 - 8]) R(c, q - 3.6, FL - 158, 7.2, 148, 1, md);
  R(c, x0 - 8, FL - 163, x1 - x0 + 16, 7, 2, md);
  for (let i = 0; i < 10; i++) R(c, x0 + 2 + i * 25, FL - 169, 5, 8, 1, md);
  primaveraBranca(x0 - 6, FL - 172, x1 - x0 + 12, 12, n, 2);
  c.strokeStyle = '#2b2320';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(x0 + 8, FL - 150);
  c.quadraticCurveTo((x0 + x1) / 2, FL - 136, x1 - 8, FL - 150);
  c.stroke();
  for (let i = 1; i < 9; i++) {
    const u = i / 9,
      lx = x0 + 8 + (x1 - x0 - 16) * u,
      ly = FL - 150 + 28 * u * (1 - u) + 2.4;
    O(c, lx, ly, 2.7, n > 0.3 ? '#ffe6ac' : '#f3ead8');
    if (n > 0.3) glow(lx, ly, 17, '#ffcf7a66', n);
  }
  // aparador: de manhã, garrafa térmica, bolo de fubá e fruta; depois, só o vaso
  const ap = x0 + 26;
  R(c, ap + 3, FL - 50, 4, 40, 1, md);
  R(c, ap + 57, FL - 50, 4, 40, 1, md);
  R(c, ap, FL - 54, 64, 6, 2, tb2);
  R(c, ap - 2, FL - 57, 68, 4, 1, '#fbf7ee');
  for (let i = 0; i < 6; i++)
    Pt(c, '#fbf7ee', [
      'M',
      ap - 2 + i * 11.4,
      FL - 53,
      'L',
      ap + 9.4 + i * 11.4,
      FL - 53,
      'L',
      ap + 3.7 + i * 11.4,
      FL - 47,
      'Z',
    ]);
  if (S.t < 630) {
    R(c, ap + 5, FL - 79, 10, 22, 3, '#c9ced4');
    R(c, ap + 6.6, FL - 83, 6.8, 5, 2, '#2b2320');
    R(c, ap + 15, FL - 73, 4, 2.4, 1, '#2b2320');
    R(c, ap + 28.6, FL - 62, 2.6, 5, 0, '#fbf7ee');
    R(c, ap + 20, FL - 64, 20, 2.4, 1, '#fbf7ee');
    Pt(c, '#e9b949', ['M', ap + 22, FL - 64, 'Q', ap + 30, FL - 78, ap + 38, FL - 64, 'Z']);
    Pt(c, '#c98a2a', ['M', ap + 30, FL - 64, 'L', ap + 38, FL - 64, 'Q', ap + 36, FL - 70, ap + 32, FL - 72.4, 'Z']);
    O(c, ap + 52, FL - 60, 9.5, '#8a5a3a', 4.6);
    O(c, ap + 48, FL - 65, 4, '#f0921e');
    O(c, ap + 55, FL - 65.6, 3.8, '#d8432f');
    Pt(c, '#f2c230', ['M', ap + 45, FL - 68, 'Q', ap + 52, FL - 76, ap + 60, FL - 69, 'Q', ap + 52, FL - 71, 'Z'], 0);
  } else {
    R(c, ap + 28, FL - 68, 9, 11, 2, '#7fb2c9');
    for (const [a, b] of [
      [-4, -7],
      [3, -10],
      [9, -6],
    ]) {
      Ln(c, 1, '#3f9a6b', ap + 32.5, FL - 68, ap + 32.5 + a, FL - 68 + b);
      O(c, ap + 32.5 + a, FL - 68 + b, 2.6, '#fdf9f0');
    }
  }
}
// rede do quintal, entre o pergolado e a árvore. Com ele dentro, a barriga da rede desce:
// sobra a cabeça de um lado, a ponta dos pés do outro e um ronco baixinho
function redeQuintal(n) {
  const com = P.ato && P.ato.rede,
    a = [1041, FL - 99],
    b = [1170, FL - 97],
    p0 = [a[0] + 14, a[1] + 10],
    p1 = [b[0] - 14, b[1] + 10],
    mx = (p0[0] + p1[0]) / 2,
    my = (p0[1] + p1[1]) / 2,
    bob = com ? Math.sin(T * 1.7) * 1.5 : Math.sin(T * 0.9) * 0.5,
    fundo = FL - (com ? 37 : 55) + bob,
    borda = fundo - (com ? 23 : 6),
    pano = mix('#f3e9d2', '#44606a', n * 0.7),
    pano2 = mix('#dccfb1', '#3a545e', n * 0.7),
    lista = mix('#e0a52a', '#5a5a44', n * 0.7),
    cy = (y) => 2 * y - my,
    // altura de uma curva da rede no ponto u (0 = pergolado, 1 = árvore)
    em = (y, u) => (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * cy(y) + u * u * p1[1],
    curva = (lw, cor, y) => {
      c.strokeStyle = cor;
      c.lineWidth = lw;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(p0[0], p0[1]);
      c.quadraticCurveTo(mx, cy(y), p1[0], p1[1]);
      c.stroke();
    };
  if (!vis(mx, 110)) return;
  Ln(c, 1.3, '#8a7a5a', a[0], a[1], p0[0], p0[1] - 3);
  Ln(c, 1.3, '#8a7a5a', a[0], a[1], p0[0], p0[1] + 2);
  Ln(c, 1.3, '#8a7a5a', b[0], b[1], p1[0], p1[1] - 3);
  Ln(c, 1.3, '#8a7a5a', b[0], b[1], p1[0], p1[1] + 2);
  // a borda de lá
  curva(3.4, pano2, borda - (com ? 5 : 3));
  if (com) {
    const L = LOOK.teo,
      hx = p0[0] + (p1[0] - p0[0]) * 0.2,
      fx = p0[0] + (p1[0] - p0[0]) * 0.82;
    // ombro do casaco, cabeça no encosto do pano e a ponta dos tênis
    O(c, hx + 17, em(borda, 0.34) - 1, 17, mix(L.c, '#1d3a44', n * 0.5), 10);
    c.save();
    c.translate(hx, em(borda, 0.2) - 9);
    c.rotate(-0.42);
    cabeca(c, L, { zz: 1, mood: 1 }, 0);
    c.restore();
    for (const q of [0, 9]) {
      c.save();
      c.translate(fx + q, em(borda, 0.82) - 3 + q * 0.2);
      c.rotate(0.22);
      R(c, -4.6, -9, 9.2, 15, [4, 4, 1, 1], mix(L.sh || '#26262b', '#101a20', n * 0.5));
      R(c, -4.6, -9, 9.2, 3, [4, 4, 0, 0], '#ffffff2e');
      c.restore();
    }
    for (let i = 0; i < 2; i++) {
      const u = (T * 0.45 + i * 0.5) % 1;
      c.globalAlpha = 0.75 * Math.sin(u * Math.PI);
      txt('z', hx - 4 - u * 12 + i * 3, em(borda, 0.2) - 30 - u * 24, 9 + u * 5, '#fff6e6');
    }
    c.globalAlpha = 1;
  }
  Pt(c, pano, ['M', p0[0], p0[1], 'Q', mx, cy(fundo), p1[0], p1[1], 'Q', mx, cy(borda), p0[0], p0[1], 'Z']);
  curva(1.7, lista, fundo - (com ? 6 : 1.6));
  curva(1.7, lista, fundo - (com ? 14 : 3.8));
  curva(1.2, pano2, borda);
}
// esquina: a rua transversal some em perspectiva, com faixa de pedestre e as placas no poste
function esquinaRua(x, n, nome, tur) {
  const as = mix('#6b727c', '#16383f', n),
    pl = mix('#8d949c', '#2f5560', n);
  Pt(c, as, ['M', x - 46, FL - 8, 'L', x + 46, FL - 8, 'L', x + 15, FL - 78, 'L', x - 15, FL - 78, 'Z']);
  Pt(c, mix('#d9c3a3', '#2f5a60', n), [
    'M',
    x - 46,
    FL - 8,
    'L',
    x - 15,
    FL - 78,
    'L',
    x - 21,
    FL - 78,
    'L',
    x - 58,
    FL - 8,
    'Z',
  ]);
  Pt(c, mix('#d9c3a3', '#2f5a60', n), [
    'M',
    x + 46,
    FL - 8,
    'L',
    x + 15,
    FL - 78,
    'L',
    x + 21,
    FL - 78,
    'L',
    x + 58,
    FL - 8,
    'Z',
  ]);
  for (let i = 0; i < 4; i++) {
    const u = i / 4,
      y = FL - 16 - u * 56;
    R(c, x - 1.4 * (1 - u * 0.6), y - 7 * (1 - u * 0.5), 2.8 * (1 - u * 0.6), 9 * (1 - u * 0.5), 0, '#ffffff77');
  }
  for (let i = 0; i < 8; i++) R(c, x - 42 + i * 11, FL + 30, 7, 26, 1, '#ffffffaa');
  R(c, x + 62, FL - 118, 3, 114, 1, pl);
  placaAzul(x + 63.5, FL - 122, 92, nome, 10);
  if (tur) placaTur(x + 63.5, FL - 96, 92, tur, 9.4);
}
const esquinaAv = (x, n) => esquinaRua(x, n, 'Av. Rei Pelé', 'Queens Pub');
// Queens Pub visto da avenida: sobrado escuro de tijolo, letreiro aceso e a boca do porão, com a escada que desce
function queensFachada(x, n) {
  const q = x - 125,
    pa = mix('#51414e', '#231d2a', n * 0.7);
  R(c, q, FL - 232, 250, 232, 4, pa);
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 9; i++)
      if ((i * 5 + j * 3) % 4 == 0) R(c, q + 6 + i * 27 + (j % 2) * 13, FL - 226 + j * 16, 22, 6, 1, '#ffffff0c');
  R(c, q - 6, FL - 240, 262, 12, 3, mix('#7d2335', '#2f1622', n * 0.5));
  for (let i = 0; i < 3; i++) {
    R(c, q + 27 + i * 76, FL - 216, 44, 50, 3, '#1c171c');
    R(c, q + 31 + i * 76, FL - 212, 36, 42, 2, n > 0.4 && i != 1 ? '#ffd98a' : mix('#9fc3c9', '#2c4a58', n));
    Ln(c, 1.6, '#1c171c', q + 49 + i * 76, FL - 212, q + 49 + i * 76, FL - 170);
  }
  R(c, x - 98, FL - 156, 196, 42, 7, '#151117');
  c.strokeStyle = n > 0.3 ? '#ff6a4d' : '#7d2335';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(x - 94, FL - 152, 188, 34, 5);
  c.stroke();
  txt('Queens Pub', x, FL - 126, 25, n > 0.3 ? '#ffb39a' : '#fff6e6');
  glow(x, FL - 132, 130, '#ff6a4d66', n);
  // a boca do porão: arco, luz vermelha que sobe da escada, degraus e corrimão
  R(c, x - 42, FL - 100, 84, 100, [40, 40, 0, 0], '#0f0c11');
  R(c, x - 35, FL - 93, 70, 93, [35, 35, 0, 0], '#2a1820');
  glow(x, FL - 22, 62, '#d8432f66', 0.95);
  for (let i = 0; i < 5; i++)
    R(c, x - 31 + i * 3, FL - 30 + i * 6, 62 - i * 6, 6, 0, mix('#6a5a62', '#1a1418', i / 4.4));
  Ln(c, 2.4, '#c9ced4', x - 31, FL - 52, x - 12, FL - 20);
  Ln(c, 2, '#c9ced4', x - 31, FL - 52, x - 31, FL - 2);
  // cavalete da programação e cartaz
  R(c, x + 58, FL - 92, 54, 62, 3, '#fff6e6');
  txt('ROCK', x + 85, FL - 72, 12, '#7d2335');
  txt('AO VIVO', x + 85, FL - 59, 8.4, '#7d2335');
  txt('toda noite', x + 85, FL - 44, 7.6, '#2b2320');
  Pt(c, '#7d2335', ['M', x + 79, FL - 39, 'L', x + 91, FL - 39, 'L', x + 85, FL - 33, 'Z']);
  R(c, x - 112, FL - 96, 50, 66, 2, '#f6b93b');
  R(c, x - 108, FL - 92, 42, 26, 1, '#2b2320');
  O(c, x - 87, FL - 79, 8, '#f6b93b');
  O(c, x - 87, FL - 79, 2.4, '#2b2320');
  txt('SEX 20h', x - 87, FL - 54, 9, '#2b2320');
  txt('Fuzz da Serra', x - 87, FL - 42, 6.4, '#2b2320');
}
// o Téo sentado no Queens: na ponta de cá da mesa da turma, ou na banqueta ao lado do Anthrax, no balcão
function sentadoQueens(q) {
  const solo = q.o == 'anthrax',
    x = S.x,
    y = solo ? FL - 9 : FL + 8;
  if (!solo) {
    // a banqueta que o Kaikin puxou
    R(c, x - 2, y - 27, 4, 27, 1, '#8c9199');
    R(c, x - 9, y - 3, 18, 3.4, 1.7, '#8c9199');
    R(c, x - 11, y - 33, 22, 6.5, 3, '#2a1c18');
  }
  person(c, 'teo', x, y, 1, { sit: 1, f: 1, gole: q.gole ? q.xi : 0, mood: 1, air: 1 });
  if (!q.gole) xic(c, x + (solo ? 21 : 19), solo ? FL - 67 : FL - 60, q.xi || 'guarana');
  // colega de mesa da Maryjene ganha um gato no colo
  if (!solo && amNivel('maryjene') >= 1) {
    const gx = x + 13,
      gy = y - 37,
      cor = '#e0872c';
    O(c, gx, gy, 8, cor, 4.6);
    O(c, gx + 6.4, gy - 3.4, 3.9, cor, 3.5);
    Pt(c, cor, ['M', gx + 3.4, gy - 5.4, 'L', gx + 4.2, gy - 10, 'L', gx + 6.6, gy - 6.6, 'Z']);
    Pt(c, cor, ['M', gx + 9.6, gy - 5.4, 'L', gx + 9, gy - 10, 'L', gx + 6.8, gy - 6.6, 'Z']);
    Ln(c, 0.9, '#7a4a1c', gx + 4.8, gy - 3.6, gx + 6, gy - 3.3);
    Ln(c, 0.9, '#7a4a1c', gx + 7.6, gy - 3.3, gx + 8.8, gy - 3.6);
    Pt(c, 0, ['M', gx - 7, gy + 1, 'Q', gx - 12, gy + 3 + Math.sin(T * 1.4) * 1.2, gx - 9, gy + 5], cor, 2.2);
  }
}
// escada de concreto que desce da rua para o porão, com a porta lá em cima
function escadaPorao() {
  const nk = nightK(S.t);
  R(c, -8, 62, 46, 106, [0, 8, 0, 0], '#0f0e12');
  R(c, -4, 66, 38, 102, [0, 6, 0, 0], mix('#ffe9b8', '#2a3a52', nk));
  glow(16, 120, 70, mix('#ffe9b8', '#40557a', nk) + '55', 0.8);
  for (let i = 0; i < 7; i++) R(c, -10, FL - 84 + i * 12, 30 + i * 14, 12.5, 0, mix('#5a565e', '#2c2a31', i / 6));
  for (let i = 0; i < 7; i++) R(c, -10, FL - 84 + i * 12, 30 + i * 14, 2, 0, '#ffffff14');
  Ln(c, 2.6, '#c9ced4', 10, FL - 116, 112, FL - 30);
  for (const [a, b] of [
    [10, 116],
    [61, 73],
    [112, 30],
  ])
    Ln(c, 2, '#c9ced4', a, FL - b, a, FL - b + 30);
  R(c, 50, 80, 44, 18, 4, '#17161b');
  txt('Rua', 66, 93.5, 11, '#fff6e6');
  Pt(c, '#fff6e6', ['M', 80, 93, 'L', 86, 93, 'L', 83, 85, 'Z']);
}
function banqueta(x) {
  R(c, x - 1.6, FL - 34, 3.2, 34, 1, '#8c9199');
  R(c, x - 9, FL - 4, 18, 3.4, 1.7, '#8c9199');
  Ln(c, 1.6, '#8c9199', x - 6.5, FL - 13, x + 6.5, FL - 13);
  R(c, x - 10.5, FL - 40, 21, 6.5, 3, '#2a1c18');
}
function cadeiraPub(x, f = 1) {
  c.save();
  c.translate(x, 0);
  c.scale(f, 1);
  R(c, -13, FL - 29, 3.4, 29, 1, '#3a2019');
  R(c, 9.6, FL - 29, 3.4, 29, 1, '#3a2019');
  R(c, -14, FL - 33, 28, 5, 2, '#5a2f24');
  R(c, -15.4, FL - 70, 4, 40, 1.5, '#3a2019');
  R(c, -16.4, FL - 70, 6, 16, 2, '#5a2f24');
  c.restore();
}
function mesaPub(x) {
  R(c, x - 3, FL - 46, 6, 46, 1, '#2a1c18');
  R(c, x - 17, FL - 4, 34, 4, 2, '#2a1c18');
  R(c, x - 28, FL - 52, 56, 7, 2, '#7a3326');
  R(c, x - 28, FL - 52, 56, 2.2, 1, '#a34a36');
}
function ruaVaos(n) {
  pousadaFachada(n);
  muro(826, 196, n, '#f0921e');
  orelhao(1002, n);
  if (vis(1382, 90)) tree(1382, 1.05, n);
  if (vis(2272, 110)) {
    tree(2264, 1.1, n);
    bancoPraca(2318, n);
  }
  muro(2744, 158, n, '#c2417a', 80);
  muro(3690, 330, n, '#f0921e', 150);
  if (vis(4052, 90)) tree(4052, 1.1, n);
}
// Praça Pelé: o piso claro avança sobre a calçada
function pracaPeleChao(n) {
  if (vis(1830, 440)) bloquete(1440, 780, FL - 8, 30, n, '#d9cfbd');
}
// Praça Pelé: triangular, de canteiros baixos, com o comércio miúdo em volta e a boca do Calçadão da 18
function pracaPele(n) {
  if (!vis(1830, 440)) return;
  // do outro lado da praça, as lojas vistas de longe
  [
    [1727, '#f3e2bb', 62],
    [1783, '#9ad1c9', 74],
    [1839, '#e7b3a1', 66],
  ].forEach(([x, cor, h], i) => {
    const k = mix(mix(cor, '#dfe9e6', 0.35), '#2c5560', n * 0.7);
    R(c, x, FL - 8 - h, 54, h, 2, k);
    R(c, x - 2, FL - 12 - h, 58, 5, 1, mix('#fff6e6', '#35606a', n * 0.7));
    for (let j = 0; j < 2; j++)
      R(c, x + 8 + j * 24, FL - h + 2, 14, 16, [5, 5, 0, 0], n > 0.4 && (i + j) % 2 ? '#ffd98a' : '#cfe6ea');
    R(c, x + 5, FL - 34, 44, 26, 1, n > 0.4 ? '#f3d190' : '#d9ebe6');
    R(c, x + 4, FL - 40, 46, 7, 1, mix(['#d8432f', '#0f6b68', '#3c6fb0'][i], '#24414b', n * 0.5));
  });
  // o canteiro em cunha, que dá à praça o desenho de triângulo
  const gr = mix('#5e9f60', '#144640', n);
  Pt(c, mix('#efeadc', '#3a6670', n), ['M', 1716, FL - 7, 'L', 1810, FL - 37, 'L', 1904, FL - 7, 'Z']);
  Pt(c, gr, ['M', 1726, FL - 8, 'L', 1810, FL - 34, 'L', 1894, FL - 8, 'Z']);
  for (let i = 0; i < 9; i++)
    O(c, 1744 + i * 16.5, FL - 11 - (4 - Math.abs(i - 4)) * 4.6, 2.3, ['#fff6e6', '#f6b93b', '#c2417a'][i % 3]);
  palmeira(1462, 0.92, n);
  palmeira(1886, 0.86, n);
  lampiao(1566, n);
  lampiao(2016, n);
  R(c, 1738.5, FL - 74, 3, 68, 1, mix('#6b727c', '#1d3a44', n));
  placaAzul(1740, FL - 84, 74, 'Praça Pelé', 10.5);
  // boca do Calçadão da 18: a rua de pedestres some entre as lojas, debaixo dos varais de luz
  const a = 1895,
    b = 2005,
    m = 1950;
  Pt(c, mix('#e9894a', '#24414b', n * 0.6), [
    'M',
    a,
    FL,
    'L',
    a,
    FL - 146,
    'L',
    m - 13,
    FL - 108,
    'L',
    m - 13,
    FL - 92,
    'L',
    a + 6,
    FL - 8,
    'Z',
  ]);
  Pt(c, mix('#9ad1c9', '#24414b', n * 0.6), [
    'M',
    b,
    FL,
    'L',
    b,
    FL - 146,
    'L',
    m + 13,
    FL - 108,
    'L',
    m + 13,
    FL - 92,
    'L',
    b - 6,
    FL - 8,
    'Z',
  ]);
  R(c, m - 13, FL - 108, 26, 16, 0, mix('#f3e2bb', '#2c4d57', n * 0.6));
  Pt(c, mix('#ddd3c0', '#2b525c', n), [
    'M',
    a + 6,
    FL - 8,
    'L',
    m - 13,
    FL - 92,
    'L',
    m + 13,
    FL - 92,
    'L',
    b - 6,
    FL - 8,
    'Z',
  ]);
  for (let k = 1; k < 5; k++) {
    const u = k / 5;
    Ln(c, 1, '#00000018', a + 6 + (m - 13 - a - 6) * u, FL - 8 - 84 * u, b - 6 - (b - 6 - m - 13) * u, FL - 8 - 84 * u);
  }
  // toldos em fuga e a gente miúda lá no fundo
  Pt(c, mix('#d8432f', '#3a2c34', n * 0.5), [
    'M',
    a + 2,
    FL - 64,
    'L',
    m - 16,
    FL - 98,
    'L',
    m - 12,
    FL - 92,
    'L',
    a + 10,
    FL - 52,
    'Z',
  ]);
  Pt(c, mix('#0f6b68', '#17343a', n * 0.5), [
    'M',
    b - 2,
    FL - 64,
    'L',
    m + 16,
    FL - 98,
    'L',
    m + 12,
    FL - 92,
    'L',
    b - 10,
    FL - 52,
    'Z',
  ]);
  if (S.t > 480 && S.t < 1260)
    for (let i = 0; i < 3; i++) {
      const px = m - 9 + i * 9 + Math.sin(T * 0.6 + i * 2) * 2,
        py = FL - 80 + i * 9;
      R(c, px - 1.6, py - 9, 3.2, 9, 1.4, ['#3c6fb0', '#c2417a', '#2f7d5b'][i]);
      O(c, px, py - 11, 2, '#c98f6b');
    }
  for (let k = 0; k < 3; k++) {
    const u = k / 3,
      x1 = a + 5 + u * 30,
      x2 = b - 5 - u * 30,
      y = FL - 132 + u * 26;
    Pt(c, 0, ['M', x1, y, 'Q', m, y + 14 - u * 8, x2, y], '#5b3a2e', 0.9);
    for (let i = 1; i < 6; i++) {
      const v = i / 6;
      O(
        c,
        x1 + (x2 - x1) * v,
        y + (14 - u * 8) * 2 * v * (1 - v) + 1.5,
        1.9 - u * 0.6,
        n > 0.3 ? '#ffe9a8' : '#f6b93b',
      );
    }
  }
  R(c, a - 3, FL - 150, 5, 150, 1, '#2b2320');
  R(c, b - 2, FL - 150, 5, 150, 1, '#2b2320');
  R(c, a - 8, FL - 174, b - a + 16, 26, 5, '#0f6b68');
  R(c, a - 5, FL - 171, b - a + 10, 20, 3, '#ffffff22');
  txt('Calçadão da 18', m, FL - 156.5, 12.5, '#fff6e6');
  if (n > 0.3) glow(m, FL - 96, 92, '#ffcf7a66', n);
}
// largo da Matriz: a igreja com a escadaria, as palmeiras, o mastro e o piso de bloquete; o sino bate a hora cheia
function largoMatriz(n) {
  const hr = Math.floor(S.t / 60);
  if (T - SINO.T > 1.5) SINO.h = hr;
  SINO.T = T;
  if (hr != SINO.h) {
    SINO.h = hr;
    if (mode == 'walk' && Math.abs(S.x - RUA.matriz) < 760) sino(hr);
  }
  if (!vis(RUA.matriz, 300)) return;
  bloquete(RUA.matriz - 190, 380, FL - 8, 30, n, '#d9cfbd');
  trecho(RUA.matriz - 560, () => {
    const y0 = FL;
    // a Matriz, com a escadaria
    if (vis(560, 120)) {
      matriz(560, y0 - 8, 1.3, n);
      for (let i = 0; i < 3; i++)
        R(
          c,
          516 - i * 8,
          y0 - 9 + i * 3.6,
          88 + i * 16,
          4.4,
          1,
          mix(i % 2 ? '#d6cab0' : '#e9e0cc', '#2f5560', n * 0.8),
        );
      if (n > 0.3) glow(560, y0 - 150, 200, '#ffe2a044', n);
    }
    // mastro com a bandeira da cidade: azul, com a cruz amarela e vermelha
    if (vis(668, 60)) {
      R(c, 666.5, y0 - 156, 3, 156, 1, mix('#c9ced4', '#3a5a64', n));
      O(c, 668, y0 - 158, 3, '#f6b93b');
      for (let i = 0; i < 9; i++) {
        const fx = 670 + i * 4,
          fy = y0 - 154 + Math.sin(T * 3 - i * 0.7) * i * 0.38,
          m = i == 4;
        R(c, fx, fy, 4.3, 24, 0, mix(m ? '#f6c62e' : '#23308f', '#16224f', n * 0.6));
        if (!m) R(c, fx, fy + 9, 4.3, 6, 0, mix('#f6c62e', '#5a5a2a', n * 0.6));
        R(c, fx, fy + 11, 4.3, 2, 0, '#d8432f');
        if (m) {
          R(c, fx + 1.2, fy, 1.9, 24, 0, '#d8432f');
          O(c, fx + 2.1, fy + 12, 3.4, '#fff6e6');
        }
      }
    }
    for (const [x, s] of [
      [436, 0.9],
      [690, 0.9],
    ]) {
      palmeira(x, s, n);
      caiado(x, n, 10 * s, 26);
    }
    lampiao(396, n);
    lampiao(728, n);
  });
}
// fonte luminosa da praça: a bacia de pedra, a taça no meio e os jatos, que à noite trocam de cor
function fonte(x, n) {
  if (!vis(x, 90)) return;
  const pd = mix('#cfc8b6', '#2f525c', n * 0.8),
    pd2 = mix('#a79f8c', '#254650', n * 0.8),
    ag = mix('#8fd0d6', '#1b5663', n),
    cor = n > 0.3 ? ['#ff7a9c', '#6ad1ff', '#ffd86a', '#8cffb0'][Math.floor(T / 2.4) % 4] : '#ffffff';
  O(c, x, FL + 5, 76, '#0000001c', 5);
  R(c, x - 66, FL - 18, 132, 20, 6, pd2);
  R(c, x - 60, FL - 18, 120, 7, 3, ag);
  R(c, x - 7, FL - 52, 14, 36, 2, pd);
  R(c, x - 26, FL - 58, 52, 8, 4, pd2);
  R(c, x - 22, FL - 58, 44, 3, 2, ag);
  R(c, x - 3, FL - 76, 6, 20, 1, pd);
  if (n > 0.3) glow(x, FL - 60, 96, cor + '55', n);
  for (let i = 0; i < 7; i++) {
    const u = (T * 1.3 + i / 7) % 1;
    O(c, x + Math.sin(i * 2.1) * 1.5, FL - 76 - Math.sin(u * 3.14) * 30, 1.7, cor + 'cc');
  }
  for (const f of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const u = (T * 1.1 + i / 6) % 1;
      O(c, x + f * (22 + u * 26), FL - 56 + u * u * 38 - Math.sin(u * 3.14) * 10, 1.5, cor + 'aa');
    }
}
// prédio do mural: na parede, a camisa 10 de costas, a coroa e os três corações, pintados do tamanho do prédio
function predioMural(n, y0) {
  const x = 980,
    w = 240,
    h = 184;
  if (!vis(x + w / 2, w / 2 + 20)) return;
  const k = (col) => mix(col, '#1d3a44', n * 0.45),
    mx = x + 12,
    my = y0 - h + 12,
    mw = 136,
    mh = 108;
  R(c, x, y0 - h, w, h, 3, mix('#e9e4d8', '#2c4d57', n * 0.6));
  R(c, x - 3, y0 - h - 5, w + 6, 8, 2, mix('#b9b3a6', '#3a5a62', n * 0.7));
  R(c, mx, my, mw, mh, 2, k('#1f7a4a'));
  Pt(c, k('#23308f'), [
    'M',
    mx,
    my + mh,
    'L',
    mx,
    my + mh * 0.62,
    'Q',
    mx + mw / 2,
    my + mh * 0.36,
    mx + mw,
    my + mh * 0.62,
    'L',
    mx + mw,
    my + mh,
    'Z',
  ]);
  Pt(c, k('#f6c62e'), [
    'M',
    mx + 40,
    my + 40,
    'L',
    mx + 22,
    my + 54,
    'L',
    mx + 30,
    my + 68,
    'L',
    mx + 42,
    my + 62,
    'L',
    mx + 42,
    my + mh,
    'L',
    mx + 90,
    my + mh,
    'L',
    mx + 90,
    my + 62,
    'L',
    mx + 102,
    my + 68,
    'L',
    mx + 110,
    my + 54,
    'L',
    mx + 92,
    my + 40,
    'Q',
    mx + 66,
    my + 50,
    mx + 40,
    my + 40,
    'Z',
  ]);
  Pt(c, 0, ['M', mx + 52, my + 42, 'Q', mx + 66, my + 52, mx + 80, my + 42], k('#1f7a4a'), 3);
  txt('10', mx + 66, my + 96, 34, k('#1f7a4a'));
  Pt(c, k('#f6b93b'), [
    'M',
    mx + 50,
    my + 32,
    'L',
    mx + 48,
    my + 12,
    'L',
    mx + 58,
    my + 22,
    'L',
    mx + 66,
    my + 8,
    'L',
    mx + 74,
    my + 22,
    'L',
    mx + 84,
    my + 12,
    'L',
    mx + 82,
    my + 32,
    'Z',
  ]);
  for (let i = 0; i < 3; i++) coracao(c, mx + 121, my + 20 + i * 22, 7, k('#d8432f'));
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++)
      R(c, x + 162 + i * 38, y0 - h + 16 + j * 38, 24, 26, 2, n > 0.4 && (i + j) % 2 ? '#ffd98a' : '#bfe3e6');
  R(c, x + 6, y0 - 58, w - 12, 15, 3, '#1f1a1c');
  txt('Galeria do Comércio', x + w / 2, y0 - 47, 10, '#fff6e6');
  R(c, x + 10, y0 - 40, w - 20, 40, 2, n > 0.4 ? '#ffd98a' : '#cfe6e2');
  for (const dx of [70, 150]) R(c, x + dx, y0 - 40, 16, 40, 1, mix('#5b3a2e', '#2a2626', n * 0.7));
}
// floreira do calçadão, na frente de quem passa
function floreira(x, n) {
  O(c, x, FL + 58, 30, '#0000001c', 4);
  R(c, x - 24, FL + 36, 48, 22, 3, mix('#a98f70', '#28474e', n));
  R(c, x - 26, FL + 33, 52, 6, 2, mix('#8a7358', '#213f46', n));
  for (let i = 0; i < 4; i++)
    O(c, x - 17 + i * 11.5, FL + 30 - (i % 2) * 4, 9, mix(i % 2 ? '#3f9a6b' : '#4fae78', '#14504a', n), 8);
  for (let i = 0; i < 5; i++)
    O(c, x - 18 + i * 9, FL + 25 - (i % 3) * 3, 2.2, ['#c2417a', '#f6b93b', '#fff6e6'][i % 3]);
}
// mesinha de lanchonete na calçada, com o guarda-sol
function mesinha(x, n, cor = '#d8432f') {
  if (!vis(x, 50)) return;
  O(c, x, FL + 3, 24, '#0000001c', 3);
  R(c, x - 1.5, FL - 92, 3, 92, 1, '#5b3a2e');
  Pt(c, mix(cor, '#3a2c34', n * 0.5), ['M', x - 30, FL - 84, 'L', x, FL - 104, 'L', x + 30, FL - 84, 'Z']);
  Pt(c, '#fff6e6', ['M', x - 10, FL - 84, 'L', x, FL - 104, 'L', x + 10, FL - 84, 'Z']);
  R(c, x - 15, FL - 30, 30, 4, 2, mix('#fff6e6', '#35606a', n * 0.7));
  for (const f of [-1, 1]) {
    R(c, x + f * 23 - 6, FL - 20, 12, 3, 1, mix('#d8432f', '#3a2c34', n * 0.5));
    R(c, x + f * 28 - 1.5, FL - 38, 3, 38, 1, '#2b2320');
    R(c, x + f * 18 - 1.5, FL - 20, 3, 20, 1, '#2b2320');
  }
}
// chão do Calçadão da 18 (piso de pedestre de parede a parede, com o tapete de losangos) e, depois, o da avenida
function calcadaoChao(n, L, V) {
  const b = CALC.av,
    y = FL - 8;
  if (L + V > b) {
    c.save();
    c.beginPath();
    c.rect(b, -3000, 1e5, 6000);
    c.clip();
    chaoAvenida(n, L, V);
    c.restore();
  }
  if (L >= b) return;
  const w = Math.min(L + V, b) - L,
    ys = [0, 12, 28, 48, 74, 108, 152, 210, 290];
  c.save();
  c.beginPath();
  c.rect(L, y, w, 900);
  c.clip();
  c.fillStyle = mix('#ddd3c0', '#2b525c', n);
  c.fillRect(L, y, w, 900);
  c.strokeStyle = '#00000016';
  c.lineWidth = 1;
  c.beginPath();
  for (let r = 0; r < 8; r++) {
    const h = ys[r + 1] - ys[r],
      p = 40 + r * 9;
    c.moveTo(L, y + ys[r]);
    c.lineTo(L + w, y + ys[r]);
    for (let i = Math.floor(L / p) - 1; i * p < L + w + p; i++) {
      const x = i * p + (r & 1) * p * 0.5;
      c.moveTo(x, y + ys[r]);
      c.lineTo(x - h * 0.2, y + ys[r] + h);
    }
  }
  c.stroke();
  c.fillStyle = mix('#b5523a', '#3a2c34', n * 0.7);
  for (let i = Math.floor(L / 46) - 1; i * 46 < L + w + 46; i++) {
    const x = i * 46 + 23;
    c.beginPath();
    c.moveTo(x, y + 30);
    c.lineTo(x + 12, y + 38);
    c.lineTo(x, y + 46);
    c.lineTo(x - 12, y + 38);
    c.fill();
  }
  c.fillStyle = mix('#8f897c', '#2b4850', n * 0.8) + '99';
  c.fillRect(L, y + 27, w, 1.5);
  c.fillRect(L, y + 47.5, w, 1.5);
  c.restore();
}
// chão da avenida e da praça: calçada de bloquete, meio-fio caiado e as vagas pintadas no asfalto
function chaoAvenida(n, L, V) {
  const y0 = FL - 8;
  // calçada de bloquete; adiante, o meio-fio caiado e o estacionamento da Matriz, com as vagas pintadas
  bloquete(L, V, y0, 46, n);
  R(c, L, y0 + 46, V, 7, 0, mix('#efeadc', '#3a6670', n));
  c.fillStyle = '#00000022';
  c.fillRect(L, y0 + 53, V, 4);
  c.fillStyle = mix('#5d6470', '#12343c', n);
  c.fillRect(L, y0 + 56, V, 900);
  c.fillStyle = mix('#eef0f2', '#5d8590', n) + 'bb';
  for (let i = Math.floor(L / 236) - 1; i * 236 < L + V; i++) {
    c.fillRect(i * 236 + 10, y0 + 58, 4, 122);
    c.fillRect(i * 236 - 12, y0 + 178, 48, 4);
  }
  c.fillStyle = '#ffffff55';
  for (let i = Math.floor(L / 60); i * 60 < L + V; i++) c.fillRect(i * 60, y0 + 244, 30, 4);
}
// as lojas do calçadão e, na Getúlio Vargas, o Café do Pedrinho entre a farmácia e a lanchonete
function calcadaoLojas(n) {
  lojaRua(-10, FL, 118, '#9ad1c9', 'Ótica', n, 0);
  trecho(CALC.discos - 2430, () => {
    if (vis(2430))
      shop(
        2430,
        240,
        222,
        '#c2417a',
        '#26242a',
        'Discos Lado B',
        (x, d) => {
          c.save();
          vinil(x, FL - 60, 17, d > 0 ? '#f6b93b' : '#17908b', T);
          c.restore();
        },
        '#26242a',
        n,
      );
  });
  trecho(CALC.armarinho - 1507, () => {
    if (vis(1507, 80)) armarinhoFachada(n, FL);
  });
  lojaRua(490, FL, 136, '#f6c453', 'Calçados', n, 1);
  lojaRua(622, FL, 104, '#e7b3a1', 'Farmácia', n, 2);
  trecho(CALC.cafe - 2150, () => {
    if (vis(2150, 150)) cafeFachada(n);
  });
  lojaRua(1018, FL, 122, '#c9d7e8', 'Lanches', n, 3);
  R(c, 1140, FL - 96, 26, 96, 0, mix('#efe6d2', '#2f5560', n * 0.8));
  // varais de luz do calçadão, de um lado ao outro
  for (let k = 0; k < 4; k++) {
    const x0 = -30 + k * 160;
    if (!vis(x0 + 80, 100)) continue;
    Pt(c, 0, ['M', x0, FL - 158, 'Q', x0 + 80, FL - 128, x0 + 160, FL - 158], '#5b3a2e', 1);
    for (let i = 1; i < 9; i++) {
      const u = i / 9;
      O(
        c,
        x0 + u * 160,
        FL - 158 + 60 * u * (1 - u) + 2,
        2.2,
        n > 0.3 ? '#ffe9a8' : ['#f6b93b', '#d8432f', '#0f6b68'][i % 3],
      );
      if (n > 0.3 && i % 3 == 1) glow(x0 + u * 160, FL - 156 + 60 * u * (1 - u), 20, '#ffcf7a66', n);
    }
  }
  for (const x of [366, 614, 1154]) if (vis(x, 90)) lampiao(x, n);
  // a placa da avenida e as mesinhas da lanchonete
  if (vis(748, 70)) {
    R(c, 746.5, FL - 124, 3, 118, 1, mix('#6b727c', '#1d3a44', n));
    placaAzul(748, FL - 134, 104, 'Av. Getúlio Vargas', 8.6);
  }
  mesinha(1046, n);
  mesinha(1112, n, '#0f6b68');
  // de volta para a Praça Pelé
  R(c, 38, FL - 96, 4, 96, 1, '#5b3a2e');
  Pt(c, '#0f6b68', ['M', 14, FL - 108, 'L', 86, FL - 108, 'L', 86, FL - 86, 'L', 14, FL - 86, 'L', 4, FL - 97, 'Z']);
  txt('Praça Pelé', 50, FL - 92.8, 10.5, '#fff6e6');
}
// Praça Odilon Rezende Andrade, a do coreto: comércio em volta, cerca-viva, fonte luminosa, o mural e a meninada
function pracaOdilon(n, L, V) {
  const y0 = FL - 8;
  [108, 232, 356, 480, 604, 728, 852, 1228].forEach((x, i) =>
    lojaRua(
      x,
      y0,
      100 + ((i * 37) % 3) * 18,
      ['#e9894a', '#f3e2bb', '#9ad1c9', '#e7b3a1', '#f6c453', '#c9d7e8'][i % 6],
      ['Sorveteria', 'Relojoaria', 'Foto', 'Livraria', 'Barbearia', 'Papelaria', 'Lotérica', 'Barbearia'][i],
      n,
      i,
    ),
  );
  predioMural(n, y0);
  // canteiro com cerca-viva e flores
  c.fillStyle = mix('#5e9f60', '#144640', n);
  c.fillRect(L, y0 - 12, V, 13);
  for (let i = Math.floor(L / 22); i * 22 < L + V; i++)
    O(c, i * 22 + 11, y0 - 12, 12, mix(i & 1 ? '#5e9f60' : '#74b06c', '#164a44', n), 8);
  for (let i = Math.floor(L / 31); i * 31 < L + V; i++)
    O(c, i * 31 + 9, y0 - 14 - (((i % 3) + 3) % 3) * 3, 2.2, ['#fff6e6', '#f6b93b', '#c2417a'][((i % 3) + 3) % 3]);

  for (const x of [396, 780])
    if (vis(x, 90)) {
      tree(x, 1.05, n);
      caiado(x, n);
    }
  if (vis(1150, 90)) {
    R(c, 1145, FL - 84, 10, 84, 2, '#5b3a2e');
    caiado(1150, n);
    [
      [0, -110, 34],
      [-24, -92, 24],
      [24, -94, 26],
    ].forEach((a, i) =>
      O(c, 1150 + a[0] + Math.sin(T + i) * 1.5, FL + a[1], a[2], mix(i ? '#f0b51e' : '#f6c62e', '#5a5a2a', n)),
    );
    for (let i = 0; i < 9; i++) O(c, 1112 + ((i * 29) % 80), FL + 2 + (i % 3) * 4, 1.8, mix('#f6c62e', '#5a5a2a', n));
  }
  for (const [x, s] of [
    [236, 1],
    [486, 0.9],
    [634, 0.9],
    [940, 1],
  ])
    if (vis(x, 70)) {
      palmeira(x, s, n, y0 + 2);
      caiado(x, n, 10 * s, 26);
    }
  for (const x of [206, 1262]) if (vis(x, 30)) placaE(x, n);
  fonte(560, n);
  // pipoqueiro
  if (vis(150, 100)) {
    const x = 150;
    O(c, x, FL + 4, 42, '#0000001c', 4);
    R(c, x - 1.5, FL - 122, 3, 76, 1, '#5b3a2e');
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#fff6e6' : '#d8432f';
      c.beginPath();
      c.moveTo(x, FL - 142);
      c.lineTo(x - 45 + i * 15, FL - 116);
      c.lineTo(x - 30 + i * 15, FL - 116);
      c.fill();
    }
    R(c, x - 26, FL - 50, 52, 32, 4, '#d8432f');
    R(c, x - 22, FL - 45, 44, 10, 2, '#fff6e6');
    txt('PIPOCA', x, FL - 37, 8, '#d8432f');
    R(c, x - 23, FL - 86, 46, 36, 3, n > 0.4 ? '#ffe9b0dd' : '#e8f6f7cc');
    for (let i = 0; i < 18; i++)
      O(c, x - 18 + ((i * 7) % 37), FL - 54 - ((i * 5) % 14), 3.3, i % 3 ? '#fff8dc' : '#f7e7a8');
    for (let i = 0; i < 3; i++) {
      const u = (T * 1.7 + i * 0.37) % 1;
      O(c, x - 10 + i * 10, FL - 66 - Math.sin(u * 3.14) * 14, 2.3, '#fff8dc');
    }
    c.strokeStyle = '#8c9199';
    c.lineWidth = 1.6;
    c.strokeRect(x - 23, FL - 86, 46, 36);
    for (const k of [-16, 16]) {
      O(c, x + k, FL - 9, 9, '#2b2320');
      O(c, x + k, FL - 9, 3, '#c9ced4');
    }
    Ln(c, 3, '#5b3a2e', x + 26, FL - 46, x + 37, FL - 56);
    if (S.t >= 520 && S.t <= 1300) person(c, 'pipoq', x + 52, FL + 2, 0.98, { f: -1, arm: Math.sin(T * 0.8) > 0.4 });
    if (n > 0.3) glow(x, FL - 68, 64, '#ffcf7a88', n);
  }
  if (vis(300, 60)) bancoPraca(300, n);
  for (const x of [352, 968]) if (vis(x, 90)) lampiao(x, n);
  // monumento dos três corações, batendo cada um no seu tempo
  if (vis(440, 70)) {
    const x = 440,
      g1 = mix('#b9b3a6', '#3a5a62', n * 0.8),
      g2 = mix('#8f897c', '#2b4850', n * 0.8);
    O(c, x, FL + 3, 54, '#0000001c', 4);
    R(c, x - 46, FL - 12, 92, 12, 2, g2);
    R(c, x - 38, FL - 38, 76, 28, 3, g1);
    R(c, x - 32, FL - 32, 64, 15, 2, mix('#6d5a34', '#2a3a35', n * 0.8));
    txt('TRÊS CORAÇÕES', x, FL - 21.6, 7.4, '#f3e3b0');
    [
      [-22, 68, 12],
      [3, 98, 16],
      [27, 64, 11],
    ].forEach(([dx, h, r], i) => {
      Ln(c, 3, mix('#5d6470', '#1d343c', n), x + dx, FL - 38, x + dx, FL - h + r);
      const p = 1 + Math.max(0, Math.sin(T * 4.6 - i * 1.1)) * 0.07;
      coracao(c, x + dx, FL - h, r * p, mix('#d8432f', '#8a3040', n * 0.6));
      O(c, x + dx - r * 0.45, FL - h - r * 0.36, r * 0.2, '#ffffff66');
    });
  }
  // banco do senhor que dá milho aos pombos
  if (vis(736, 70)) {
    bancoPraca(736, n);
    if (S.t > 450 && S.t < 1085 && !chuva())
      person(c, 'vovo', 733, FL + 5, 0.98, { f: -1, sit: 1, ler: 'livro', mood: 1, air: 1 });
  }
  // coreto: no domingo de manhã, a banda toca lá dentro
  if (vis(850, 110)) {
    coreto(850, n, 0);
    if (bandaOn() || S.done.fst) {
      const bt = Math.abs(Math.sin(T * 3.3)) * 1.6;
      if (S.fe.pand) {
        person(c, 'rafael', 884, FL - 34 - bt, 0.9, { f: -1, arm: 1, mood: 1 });
        O(c, 868, FL - 92 + Math.sin(T * 13) * 2, 8, '#d99a4a');
        O(c, 868, FL - 92 + Math.sin(T * 13) * 2, 5.6, '#fff6e6');
      }
      ['bandaM', 'bandaM2', 'bandaM3'].forEach((k, i) => {
        const px = 810 + i * 40,
          py = FL - 34 - (i == 1 ? bt : 0);
        person(c, k, px, py, 0.9, { f: i == 2 ? -1 : 1, arm: 1, mood: 1 });
        if (i == 0) {
          O(c, px + 5, py - 64, 12, '#d9a93a');
          O(c, px + 5, py - 64, 8, '#8a6a1c');
          Pt(c, 0, ['M', px + 5, py - 52, 'Q', px + 19, py - 32, px + 7, py - 27], '#d9a93a', 4);
        } else if (i == 1) {
          Ln(c, 3, '#e3b545', px + 8, py - 57, px + 27, py - 59);
          Pt(c, '#e3b545', [
            'M',
            px + 25,
            py - 63,
            'L',
            px + 34,
            py - 66,
            'L',
            px + 34,
            py - 52,
            'L',
            px + 25,
            py - 55,
            'Z',
          ]);
        } else {
          O(c, px - 15, py - 30, 14, '#fff6e6');
          c.strokeStyle = '#d8432f';
          c.lineWidth = 3;
          c.beginPath();
          c.arc(px - 15, py - 30, 14, 0, 7);
          c.stroke();
          Ln(c, 2.4, '#5b3a2e', px - 4, py - 46, px - 13 + Math.sin(T * 6.6) * 3, py - 35);
        }
      });
      if (!calm && Math.random() < 0.05) part('nota', PRC + 815 + Math.random() * 70, FL - 100, 1, { s: 0.7 });
    }
    coreto(850, n, 1);
  }
  // a meninada batendo bola perto da estátua
  if (bolaNaPraca() && vis(1134, 90)) {
    const u = (Math.sin(T * 2.4) + 1) / 2;
    person(c, 'kid2', 1104, FL + 4, 0.66, { f: 1, mv: 1, walk: T * 9, mood: 1 });
    person(c, 'kid', 1166, FL + 4, 0.64, { f: -1, mv: 1, walk: T * 9 + 2, mood: 1 });
    O(c, 1117 + u * 36, FL + 6, 6, '#0002', 2);
    O(c, 1117 + u * 36, FL - 2 - Math.abs(Math.sin(T * 4.8)) * 20, 5.5, '#fff');
    O(c, 1117 + u * 36, FL - 3 - Math.abs(Math.sin(T * 4.8)) * 20, 2, '#2b2320');
  }
  // canteiro perto do ipê: terra nua, mudas, folhas e, por fim, os cravos com a plaquinha da horta
  if (vis(1206, 50)) {
    const ct = S.fe.cant || 0;
    O(c, 1206, FL + 3, 30, '#0000001c', 4);
    R(c, 1180, FL - 14, 52, 14, 3, mix('#cfc8b6', '#2f525c', n * 0.8));
    R(c, 1184, FL - 17, 44, 7, 3, mix('#7b4a2f', '#2a2626', n * 0.7));
    if (ct)
      for (let i = 0; i < 6; i++) {
        const fx = 1188 + i * 7.2,
          h = [0, 5, 8, 11, 12][ct] + (i % 2) * 2;
        Ln(c, 1.6, mix('#3f9a6b', '#14504a', n), fx, FL - 16, fx + Math.sin(T * 1.3 + i) * 0.8, FL - 16 - h);
        if (ct > 1) O(c, fx + 2, FL - 16 - h * 0.6, 2.2, mix('#4fae78', '#14504a', n), 1.3);
        if (ct > 2) O(c, fx, FL - 17 - h, 2.6, mix(['#d8432f', '#fff6e6', '#c2417a'][i % 3], '#3a4a50', n * 0.6));
      }
    if (ct > 3) {
      R(c, 1232, FL - 26, 2, 22, 0, '#5b3a2e');
      R(c, 1222, FL - 36, 22, 12, 2, '#fff6e6');
      txt('Horta', 1233, FL - 30.6, 5.4, '#2f7d5b');
      txt('do CAPS', 1233, FL - 25.6, 4.6, '#2f7d5b');
    }
  }
  // dia de festa do CAPS: bandeirinhas, as bancas e a cidade toda
  const fst = S.done.fst;
  if (fst || S.fe.festa) {
    const cs = ['#d8432f', '#f6b93b', '#0f6b68', '#fff6e6', '#c2417a', '#3c6fb0'];
    for (let k = Math.floor(L / 250) - 1; k * 250 < L + V; k++) {
      const x0 = k * 250;
      Pt(c, 0, ['M', x0, FL - 196, 'Q', x0 + 125, FL - 168, x0 + 250, FL - 196], '#5b3a2e', 1.3);
      for (let i = 0; i < 10; i++) {
        const u = (i + 0.5) / 10,
          bx = x0 + u * 250,
          by = FL - 196 + 56 * u * (1 - u) + Math.sin(T * 2 + i + k) * 0.8;
        Pt(c, cs[(((i + k) % 6) + 6) % 6], ['M', bx - 7, by, 'L', bx + 7, by, 'L', bx, by + 15, 'Z']);
      }
    }
  }
  if (fst) {
    barraca(700, '#3c6fb0', 'Toalhas da Lurdes', 'lurdes', 'croche', { f: -1, arm: 1, pano: '#3c6fb0' });
    barraca(968, '#2f7d5b', 'Bolinho de couve', 'joaquim', 'planta', { f: -1, papel: 1 });
    person(c, 'russo', 1090, FL + 3, 0.98, { f: -1, arm: 1, mood: 1 });
    R(c, 1058, FL - 62, 26, 5, 2, '#c9ced4');
    for (let i = 0; i < 4; i++) O(c, 1063 + i * 5.4, FL - 64, 2.6, '#c98a48');
    person(c, 'day', 560, FL + 4, 1, { f: 1, arm: Math.sin(T * 3.3) > 0.2, mood: 1 });
    pipoca(530, FL + 6, 1, { pose: 'senta', feliz: 1, torce: 1 });
    person(c, 'iara', 420, FL + 3, 0.98, { f: 1, mood: 1 });
    person(c, 'nair', 384, FL + 3, 0.98, { f: 1, arm: Math.sin(T * 0.9) > 0.5, mood: 1 });
    person(c, 'lu', 1240, FL + 3, 0.98, { f: -1, arm: 1, mood: 1 });
    R(c, 1262, FL - 40, 30, 40, 3, '#2b2320');
    O(c, 1277, FL - 26, 9, '#55585e');
    O(c, 1277, FL - 26, 3.4, '#2b2320');
  }
}
const SC = {
  home: {
    w: 940,
    mus: 'casa',
    draw() {
      room(940, '#e98b6d', '#c9624b', '#8a4b35');
      c.fillStyle = '#ffffff12';
      for (let i = -20; i < 48; i++) c.fillRect(i * 28, -900, 10, FL + 835);
      relogio(384, 58);
      tapete(560, '#0f6b68', '#f6b93b');
      door(46, '#0f6b68', 'Rua');
      R(c, 84, FL - 86, 4, 86, 1, '#5b3a2e');
      Ln(c, 3, '#5b3a2e', 86, FL - 84, 97, FL - 92);
      if (!P.r) {
        O(c, 98, FL - 86, 8, '#23262c');
        Ln(c, 2, '#f0921e', 91, FL - 90, 104, FL - 90);
      }
      win(118, 112, 62, 62);
      // prateleira com a caixinha do consultório: cada depósito sobe as moedas no vidro; o que ela já comprou fica ao lado
      {
        const k = cl((S.cx || 0) / 2000, 0, 1);
        R(c, 458, FL - 104, 62, 4, 1, '#5b3a2e');
        R(c, 463, FL - 100, 3, 8, 0, '#5b3a2e');
        R(c, 512, FL - 100, 3, 8, 0, '#5b3a2e');
        R(c, 464, FL - 128, 24, 24, [5, 5, 3, 3], '#ffffff66');
        if (k > 0) R(c, 466, FL - 106 - 19 * k, 20, 19 * k, 2, '#f6b93b');
        R(c, 464, FL - 131, 24, 5, 2, '#8d949c');
        R(c, 472, FL - 131.6, 8, 1.6, 0, '#2b2320');
        R(c, 462, FL - 119, 28, 8.6, 1, '#fff6e6');
        txt('consultório', 476, FL - 112.8, 4.4, '#2b2320');
        if (cxTem(1)) {
          Ln(c, 1.6, '#2b2320', 500, FL - 104, 500, FL - 120, 506, FL - 126);
          Pt(c, '#f6b93b', ['M', 502, FL - 124, 'L', 512, FL - 130, 'L', 511, FL - 120, 'Z']);
        }
        if (cxTem(2)) {
          R(c, 490, FL - 96, 30, 11, 1.5, '#b58a3a');
          txt('Psicólogo', 505, FL - 88, 5, '#3a2a12');
        }
      }
      R(c, 122, FL - 50, 96, 50, 4, '#fff6e6');
      R(c, 118, FL - 55, 104, 8, 3, '#5b3a2e');
      R(c, 172, FL - 44, 38, 38, 4, '#40566b');
      R(c, 178, FL - 34, 26, 22, 3, '#1d2b36');
      R(c, 182, FL - 40, 18, 2, 1, '#c9ced4');
      O(c, 192, FL - 60, 12, '#2b2320', 5);
      R(c, 180, FL - 68, 24, 10, 4, '#d8432f');
      for (let i = 0; i < 3; i++)
        O(c, 188 + i * 5 + Math.sin(T * 2 + i) * 2, FL - 78 - ((T * 14 + i * 9) % 26), 3, '#ffffff44');
      R(c, 130, FL - 65, 13, 10, [1, 1, 4, 4], '#7a9a86');
      R(c, 250, 96, 78, 7, 2, '#5b3a2e');
      ['#0f6b68', '#f6b93b', '#fff6e6', '#d8432f', '#2f4858', '#c2417a', '#7a9a86'].forEach((k, i) =>
        R(c, 254 + i * 10, 96 - 24 - ((i * 7) % 9), 8, 24 + ((i * 7) % 9), 1, k),
      );
      R(c, 236, FL - 54, 100, 8, 3, '#5b3a2e');
      R(c, 242, FL - 46, 6, 46, 1, '#5b3a2e');
      R(c, 324, FL - 46, 6, 46, 1, '#5b3a2e');
      R(c, 268, FL - 82, 40, 27, 3, '#2b2320');
      R(c, 271, FL - 79, 34, 21, 2, '#9ad1c9');
      txt('18h', 288, FL - 64, 11, '#0f4d50');
      R(c, 262, FL - 56, 52, 3, 1, '#6b6b6b');
      g_fone(322, FL - 60);
      glow(288, FL - 68, 60, '#9ad1c944', 0.4 + 0.6 * nightK(S.t));
      plant(364, FL, 1.05, 1 + Math.min(5, S.pl || 0));
      // lembranças da feira: o paninho da Dona Lurdes na mesa e o manjericão do Seu Joaquim na bancada
      if (S.fe.pano) {
        R(c, 240, FL - 56, 23, 4, 1, '#3c6fb0');
        for (let i = 0; i < 4; i++) {
          O(c, 243.5 + i * 5.4, FL - 50.5, 3.1, '#3c6fb0');
          O(c, 243.5 + i * 5.4, FL - 50.5, 1.1, '#fff6e6');
        }
      }
      if (S.fe.muda) {
        O(c, 150, FL - 73, 6, '#4fae78');
        O(c, 145, FL - 69.5, 4.4, '#3f9a6b');
        O(c, 155.5, FL - 70.5, 4.4, '#5cbd86');
        R(c, 144, FL - 67, 12, 12, [1, 1, 3, 3], '#c8553d');
        R(c, 154, FL - 80, 5, 7, 1, '#fffaf0');
      }
      // cartaz e vitrola
      for (let i = 0; i < 13; i++) {
        const x = 470 + i * 18,
          y = 28 + Math.sin((i / 12) * 3.14) * 16;
        if (i) Ln(c, 1, '#2b232088', x - 18, 28 + Math.sin(((i - 1) / 12) * 3.14) * 16, x, y);
        O(c, x, y + 4, 3, '#fff1c0');
      }
      R(c, 404, 76, 54, 72, 2, '#00000026');
      R(c, 400, 70, 50, 68, 2, '#1f1a1c');
      c.fillStyle = '#f0921e';
      c.beginPath();
      c.moveTo(430, 78);
      c.lineTo(412, 104);
      c.lineTo(423, 104);
      c.lineTo(417, 124);
      c.lineTo(438, 96);
      c.lineTo(427, 96);
      c.fill();
      txt('TROVÃO', 425, 134, 9, '#fff6e6');
      R(c, 398, FL - 46, 66, 46, 4, '#7b4a2f');
      for (let i = 0; i < 9; i++)
        R(
          c,
          403 + i * 6.4,
          FL - 34,
          5,
          30,
          1,
          ['#d8432f', '#f6b93b', '#0f6b68', '#fff6e6', '#3c6fb0', '#c2417a'][i % 6],
        );
      R(c, 402, FL - 54, 58, 9, 3, '#2b2320');
      vinil(426, FL - 58, 13, (DISC.find((d) => d[0] == S.fone) || DISC[0])[2], Som.TR[S.fone]?.rk ? T * 4 : 0);
      Ln(c, 2, '#c9ced4', 452, FL - 60, 438, FL - 62);
      // guitarra e amplificador
      R(c, 486, FL - 44, 40, 44, 4, '#26242a');
      R(c, 490, FL - 34, 32, 30, 2, '#5d5148');
      for (let i = 0; i < 5; i++) O(c, 494 + i * 6, FL - 39, 1.5, '#f0921e');
      guit(548, FL - 4, 0.13);
      win(588, 92, 66, 66);
      R(c, 572, FL - 34, 122, 20, 6, '#fff6e6');
      R(c, 568, FL - 18, 130, 14, 4, '#5b3a2e');
      R(c, 686, FL - 66, 10, 66, 3, '#5b3a2e');
      R(c, 648, FL - 48, 36, 16, 8, '#fff');
      R(c, 570, FL - 42, 84, 26, 8, '#0f6b68');
      R(c, 570, FL - 42, 84, 9, 5, '#17908b');
      const od = ondeDay();
      if (od == 'dorme') {
        // a Day dorme virada para a parede
        R(c, 592, FL - 52, 64, 16, 8, '#17908b');
        O(c, 668, FL - 54, 9.5, LOOK.day.h, 8.5);
        O(c, 663, FL - 52.5, 7.2, LOOK.day.s, 6.6);
        Ln(c, 1.2, '#2b2320', 658.5, -52.5 + FL, 661.5, FL - 52);
      }
      if (S.gato >= 3) cat(od == 'dorme' ? 584 : 600, FL - 40, 1);
      // canto da Day: quadro branco, estante de dicionários, mesa de trabalho, e a caminha e o pote da Pipoca
      {
        const aula = od == 'aula';
        // o quadro fica um palmo acima da cabeça dela, para o aviso de pedido caber entre os dois
        c.save();
        c.translate(0, -12);
        R(c, 774, 60, 108, 72, 4, '#c9ced4');
        R(c, 778, 64, 100, 64, 2, '#ffffff');
        if (aula) {
          txt('Present perfect', 828, 81, 10.5, '#3c6fb0');
          txt('I have lived here', 828, 97, 8.8, '#2b2320');
          txt('since 2019.', 828, 110, 8.8, '#d8432f');
          Ln(c, 1.4, '#d8432f', 802, 113.5, 854, 113.5);
        } else {
          if (S.fe.aprov) {
            txt('TURMA NOVA!', 828, 84, 12, '#2f7d5b');
            txt('conversação', 828, 101, 8.6, '#2b2320');
            txt('lista fechada', 828, 112, 8.6, '#2b2320');
            coracao(c, 828, 121, 3.4, '#d8432f');
          } else if (aulaAberta()) {
            txt('Aula aberta', 828, 80, 10.5, '#d8432f');
            txt('Roteiro  ✓', 828, 94, 8.2, '#2b2320');
            txt('Ensaio com o Téo', 828, 105.5, 8.2, '#2b2320');
            txt('Confiança: ' + confia() + '%', 828, 120, 9.2, '#0f6b68');
          } else {
            txt('Plano de aula', 828, 80, 10.5, '#d8432f');
            txt('Warm-up  ✓', 828, 94, 8.2, '#2b2320');
            txt('Listening', 828, 105.5, 8.2, '#2b2320');
            txt('Aluno-teste: Téo', 828, 120, 9.2, '#0f6b68');
          }
        }
        R(c, 800, 130, 56, 4, 2, '#9aa0a8');
        [
          [808, '#d8432f'],
          [819, '#3c6fb0'],
          [830, '#2f7d5b'],
        ].forEach((q) => R(c, q[0], 127, 8, 3.4, 1, q[1]));
        c.restore();
        R(c, 892, 112, 42, 5, 1, '#5b3a2e');
        ['#3c6fb0', '#d8432f', '#fff6e6', '#f6b93b'].forEach((q, i) =>
          R(c, 895 + i * 9.4, 112 - 27 + (i % 2) * 4, 8.4, 27 - (i % 2) * 4, 1, q),
        );
        O(c, 735, FL - 5, 26, '#c2417a', 8);
        O(c, 735, FL - 8, 19, '#f4cfdc', 5);
        R(c, 696, FL - 8, 16, 8, [1, 1, 4, 4], '#3c6fb0');
        R(c, 698, FL - 8, 12, 2.4, 1, '#8fd0d6');
        // a Day na cadeira, de fone quando dá aula
        if (aula || od == 'plano') {
          cadeira(796);
          person(c, 'day', 801, FL - 8, 1, { sit: 1, ler: aula ? 0 : 'livro', mood: 1, air: 1 });
          if (aula) {
            c.strokeStyle = '#2b2320';
            c.lineWidth = 2;
            c.beginPath();
            c.arc(802, FL - 69, 9.4, Math.PI * 1.08, Math.PI * 1.92);
            c.stroke();
            O(c, 801, FL - 67.5, 3.2, '#2b2320', 3.8);
            Ln(c, 1.3, '#2b2320', 802, FL - 64.5, 809, FL - 61.5);
          }
        }
        R(c, 772, FL - 54, 112, 8, 3, '#7b4a2f');
        R(c, 778, FL - 46, 6, 46, 1, '#5b3a2e');
        R(c, 872, FL - 46, 6, 46, 1, '#5b3a2e');
        R(c, 818, FL - 83, 38, 27, 3, '#6b6f76');
        R(c, 821, FL - 80, 32, 21, 2, aula ? '#8fbfe8' : '#fff6e6');
        if (aula) {
          O(c, 837, FL - 72, 4.6, '#c98f68');
          R(c, 830, FL - 67, 14, 8, [4, 4, 0, 0], '#2f7d5b');
        } else for (let i = 0; i < 4; i++) R(c, 824, FL - 77 + i * 4.4, 26 - (i % 2) * 8, 1.6, 0.8, '#9aa0a8');
        R(c, 812, FL - 57, 50, 3, 1, '#9aa0a8');
        ['#d8432f', '#f6b93b', '#3c6fb0'].forEach((q, i) => {
          R(c, 862 - (i % 2) * 2, FL - 61 - i * 7, 21, 7, 1, q);
          R(c, 863 - (i % 2) * 2, FL - 60 - i * 7, 17, 2, 0, '#fff6e6');
        });
        R(c, 777, FL - 64, 9, 10, 2, '#0f6b68');
        Ln(c, 2, '#f6b93b', 779.5, FL - 64, 778, FL - 72);
        Ln(c, 2, '#e0457a', 783.5, FL - 64, 785, FL - 71);
        // na aula, as palavras sobem da tela
        if (aula && !calm) {
          const ws = ['How are you?', 'Thursday', 'Though', 'I have been', 'World', 'Schedule', 'Thirty-three'],
            u = (T % 3) / 3;
          c.globalAlpha = Math.sin(u * Math.PI) * 0.85;
          txt(ws[Math.floor(T / 3) % ws.length], 840, FL - 92 - u * 26, 10, '#fff6e6');
          c.globalAlpha = 1;
        }
        // fora da mesa: tomando café na bancada ou lendo na beira da cama
        if (od == 'cafe')
          person(c, 'day', 206, FL - 2, 1, {
            f: S.x > 212 && S.x < 300 ? 1 : -1,
            gole: Math.sin(T * 0.9) > 0.35 ? 'media' : 0,
            mood: 1,
          });
        if (od == 'cama') person(c, 'day', 592, FL - 12, 1, { f: -1, sit: 1, ler: 'livro', mood: 1, air: 1 });
      }
      pipCasa();
      lamp(236, 34, 0.35);
      lamp(500, 34, 0.3);
      lamp(828, 34, 0.3);
    },
    luz: [
      [236, 54, 190],
      [500, 54, 190],
      [288, FL - 68, 70, '#9ad1c9'],
      [580, 46, 120],
      [828, 54, 190],
    ],
    spots: [
      { x: 46, l: 'Sair', h: -166, f: () => go('street', 90) },
      { x: 165, l: 'Cozinhar', f: () => cook() },
      { x: 288, l: 'Abrir o notebook', f: () => online() },
      { x: 362, l: 'Regar a planta', f: () => regar() },
      { x: 430, l: 'Pôr um disco', f: () => vitrola() },
      { x: 482, l: 'Ver a caixinha', h: -150, f: () => caixinha() },
      { x: 530, l: 'Tocar guitarra', f: () => guitar() },
      { x: 630, l: 'Ir para a cama', f: () => bed() },
      {
        get x() {
          return DAYX[ondeDay()] || -999;
        },
        l: 'Falar com a Day',
        p: 'day',
        get px() {
          return DAYPX[ondeDay()];
        },
        get py() {
          return ondeDay() == 'cafe' ? -118 : -104;
        },
        get h() {
          return ['aula', 'plano'].includes(ondeDay()) ? -89 : -150;
        },
        ops: () => dayOps(),
        if: () => DAYX[ondeDay()],
      },
      {
        get x() {
          return PIP.x;
        },
        get l() {
          return ondePip() == 'cama' ? 'Fazer carinho na Pipoca' : 'Chamar a Pipoca';
        },
        so: 1,
        ops: () => pipOps(),
        f: () => pipocaMenu(),
        if: () => ondePip() != 'fora',
      },
    ],
  },

  street: {
    w: RUA.fim,
    get mus() {
      return S.x > RUA.parque ? 'parque' : 'rua';
    },
    draw() {
      const [n, L, V] = fundoCidade(1);
      const G = mix('#d9c3a3', '#2f5a60', n),
        A = mix('#5d6470', '#12343c', n);
      c.fillStyle = G;
      c.fillRect(L, FL - 8, V, 40);
      for (let i = Math.floor(L / 38); i * 38 < L + V; i++)
        Ln(c, 1.5, '#00000014', i * 38, FL - 4, i * 38 - 8, FL + 24);
      c.fillStyle = '#00000022';
      c.fillRect(L, FL + 22, V, 5);
      c.fillStyle = A;
      c.fillRect(L, FL + 26, V, 900);
      c.fillStyle = '#ffffff88';
      for (let i = Math.floor(L / 60); i * 60 < L + V; i++) c.fillRect(i * 60, FL + 62, 30, 4);
      if (chuva())
        for (let i = Math.floor(L / 170); i * 170 < L + V; i++)
          O(c, i * 170 + 50, FL + 44 + (i % 3) * 12, 34, '#cfe6ec33', 5);

      pracaPeleChao(n);
      if (vis(80, 200)) {
        R(c, -10, FL - 190, 180, 190, 4, mix('#e98b6d', '#7a4540', n));
        for (let i = 0; i < 3; i++) {
          R(c, 8 + i * 54, FL - 176, 34, 34, 3, n > 0.4 ? '#ffd98a' : '#bfe3e6');
          R(c, 4 + i * 54, FL - 141, 42, 4, 1, '#fff6e6');
        }
        door(82, '#0f6b68', 'Casa');
        for (let i = 0; i < 3; i++) O(c, 130 + i * 13, FL - 6, 8, mix('#3f9a6b', '#14504a', n), 10);
      }
      for (let i = Math.floor((L - 200) / 300); i * 300 < L + V + 300; i++) {
        const x = i * 300 + 205,
          wc = mix('#3a3340', '#0f2a33', n);
        if (x > RUA.parque) break;
        if (Math.abs(x - RUA.ponte) < 250) continue;
        Ln(c, 4, wc, x, FL - 6, x, FL - 212);
        Ln(c, 3, wc, x - 16, FL - 203, x + 16, FL - 203);
        for (let k = 0; k < 3; k++) {
          c.strokeStyle = wc + 'aa';
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(x - 14 + k * 14, FL - 205);
          c.quadraticCurveTo(x + 150 - 14 + k * 14, FL - 186 + k * 5, x + 300 - 14 + k * 14, FL - 205);
          c.stroke();
        }
        if (i % 2) R(c, x - 6, FL - 190, 12, 18, 3, mix('#8d949c', '#23424c', n));
      }
      ruaVaos(n);
      trecho(RUA.padaria - 640, () => {
        if (vis(640))
          shop(
            640,
            220,
            214,
            '#efd29a',
            '#3c6fb0',
            'Padaria Aurora',
            (x, d) => {
              for (let i = 0; i < 3; i++) {
                O(c, x - 14 + i * 14, FL - 38, 6, '#c98a48', 4.6);
                O(c, x - 12 + i * 14, FL - 39.5, 3, '#e2ad6a', 1.6);
              }
              R(c, x - 20, FL - 34, 40, 3, 1, '#7b4a2f');
              for (let i = 0; i < 3; i++)
                Pt(
                  c,
                  0,
                  ['M', x - 14 + i * 14, FL - 48, 'Q', x - 17 + i * 14, FL - 54, x - 14 + i * 14, FL - 60],
                  '#ffffff99',
                  1.4,
                );
            },
            '#3c6fb0',
            n,
          );
      });
      trecho(RUA.gato - 800, () => {
        if (S.gato < 3 && vis(800)) cat(800, FL, 0, P.gato > T);
      });
      trecho(RUA.caps - 940, () => {
        const X = 940;
        if (vis(X + 40, 240)) {
          R(c, X - 100, FL - 150, 280, 150, 6, mix('#f6b93b', '#a8773a', n));
          R(c, X - 108, FL - 158, 296, 14, 4, '#0f6b68');
          txt('CAPS', X + 103, FL - 104, 42, '#fff6e6');
          txt('Centro de Atenção Psicossocial', X + 103, FL - 88, 9.6, '#2b2320');
          ['#d8432f', '#0f6b68', '#c2417a', '#fff6e6', '#3c6fb0'].forEach((k, i) => {
            c.save();
            c.translate(X - 66, FL - 104);
            c.rotate(i * 1.2566);
            O(c, 0, -15, 8, k, 13);
            c.restore();
          });
          O(c, X - 66, FL - 104, 7, '#2b2320');
          door(X, '#d8432f');
          R(c, X + 50, FL - 68, 46, 44, 4, n > 0.4 ? '#ffd98a' : '#bfe3e6');
          R(c, X + 112, FL - 68, 46, 44, 4, '#bfe3e6');
          for (let i = 0; i < 5; i++) O(c, X + 46 + i * 30, FL - 8, 14, mix('#3f9a6b', '#14504a', n), 11);
        }
      });
      pracaPele(n);
      trecho(RUA.boteco - 1945, () => {
        if (vis(1945, 200)) botecoFachada(n);
      });
      trecho(RUA.cultura - 1352, () => {
        if (vis(1352, 110)) culturaFachada(n, FL);
      });
      trecho(RUA.estatua - 1050, () => {
        // bronze do camisa 10 no espelho d'água: bola no pé e braço erguido
        if (vis(1050, 90)) {
          const x = 1050,
            gr = mix('#a9654f', '#4a3038', n * 0.8),
            gr2 = mix('#8c4f3d', '#3c2830', n * 0.8),
            bz = mix('#4d5f55', '#1c3034', n * 0.8);
          O(c, x, FL + 4, 72, '#0000001c', 5);
          R(c, x - 62, FL - 16, 124, 18, 4, gr2);
          R(c, x - 56, FL - 16, 112, 6, 3, mix('#8fd0d6', '#1b5663', n));
          for (const f of [-1, 1])
            for (let i = 0; i < 5; i++) {
              const u = (T * 1.4 + i * 0.2) % 1;
              O(c, x + f * (30 + u * 16), FL - 16 - Math.sin(u * 3.14) * 20, 1.5, '#ffffffaa');
            }
          Pt(c, gr, ['M', x - 24, FL - 16, 'L', x - 16, FL - 92, 'L', x + 16, FL - 92, 'L', x + 24, FL - 16, 'Z']);
          Pt(c, '#00000018', ['M', x, FL - 16, 'L', x, FL - 92, 'L', x + 16, FL - 92, 'L', x + 24, FL - 16, 'Z']);
          R(c, x - 20, FL - 97, 40, 6, 1, gr2);
          R(c, x - 11, FL - 72, 22, 26, 1, mix('#8a7a4a', '#3a4238', n * 0.8));
          txt('TERRA', x, FL - 61, 5.4, '#f3e3b0');
          txt('DO REI', x, FL - 53, 5.4, '#f3e3b0');
          O(c, x + 10, FL - 102, 5, bz);
          Ln(c, 5.4, bz, x - 4, FL - 99, x - 3, FL - 124);
          Ln(c, 5.4, bz, x + 9, FL - 108, x + 3, FL - 124);
          R(c, x - 8, FL - 148, 16, 27, 4, bz);
          O(c, x, FL - 156, 6.4, bz);
          Ln(c, 4.8, bz, x + 6, FL - 144, x + 16, FL - 168);
          O(c, x + 16.5, FL - 170, 3.4, bz);
          Ln(c, 4.8, bz, x - 6, FL - 144, x - 14, FL - 133, x - 7, FL - 126);
          Ln(c, 1.2, '#ffffff22', x - 5, FL - 146, x - 5, FL - 126);
        }
      });
      trecho(RUA.pastel - 417, () => {
        if (vis(417)) {
          if (S.t >= 450 && S.t <= 1200) person(c, 'seu', 446, FL, 1, { f: -1, arm: 1 });
          R(c, 386, FL - 42, 62, 32, 4, '#d8432f');
          R(c, 390, FL - 36, 54, 9, 2, '#fff6e6');
          txt('Pastel R$ 15', 417, FL - 29, 8, '#2b2320');
          O(c, 400, FL - 6, 7, '#2b2320');
          O(c, 436, FL - 6, 7, '#2b2320');
          R(c, 415, FL - 100, 3, 60, 1, '#5b3a2e');
          for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? '#fff6e6' : '#d8432f';
            c.beginPath();
            c.moveTo(416, FL - 122);
            c.lineTo(371 + i * 15, FL - 98);
            c.lineTo(386 + i * 15, FL - 98);
            c.fill();
          }
        }
      });
      largoMatriz(n);
      trecho(RUA.lurdes - 1250, () => {
        if (vis(1250, 130)) {
          R(c, 1170, FL - 120, 160, 120, 4, mix('#9ad1c9', '#33606a', n));
          c.fillStyle = mix('#c8553d', '#5a3038', n);
          c.beginPath();
          c.moveTo(1156, FL - 116);
          c.lineTo(1250, FL - 166);
          c.lineTo(1344, FL - 116);
          c.fill();
          door(1250, '#c2417a');
          for (const x of [1180, 1290]) {
            R(c, x, FL - 84, 30, 32, 3, n > 0.4 ? '#ffd98a' : '#fff6e6');
            R(c, x - 3, FL - 52, 36, 7, 2, '#5b3a2e');
            for (let i = 0; i < 4; i++) O(c, x + 3 + i * 8, FL - 55, 4, i % 2 ? '#d8432f' : '#f6b93b');
          }
        }
      });
      trecho(RUA.ponte - 1640, () => {
        // ponte
        if (vis(1640, 260)) {
          const wa = mix('#58ae92', '#0f3f42', n);
          c.fillStyle = grad(FL - 90, FL - 8, mix('#9ad8bd', '#18564f', n), wa);
          c.fillRect(1420, FL - 84, 440, 76);
          c.fillStyle = wa;
          c.fillRect(1420, FL + 84, 440, 900);
          for (let i = 0; i < 26; i++) {
            const y = i < 9 ? FL - 78 + i * 8 : FL + 96 + (i - 9) * 22;
            Ln(
              c,
              1.6,
              '#ffffff44',
              1440 + ((i * 83) % 380) + Math.sin(T + i) * 6,
              y,
              1462 + ((i * 83) % 380) + Math.sin(T + i) * 6,
              y,
            );
          }
          // capivaras atravessando o Rio Verde: a mãe na frente, o filhote atrás
          if (n < 0.6 && !chuva()) {
            const kx = 1462 + ((T * 9) % 360),
              ky = FL - 60 + Math.sin(T * 1.3) * 1.2,
              br = '#8a6240';
            c.globalAlpha = cl(Math.min(kx - 1462, 1822 - kx) / 30, 0, 1);
            for (const [dx, z] of [
              [0, 1],
              [-27, 0.62],
            ]) {
              Ln(c, 1, '#ffffff77', kx + dx - 11 * z, ky + 3 * z, kx + dx - 24 * z, ky + 5 * z);
              O(c, kx + dx, ky, 10 * z, br, 4.4 * z);
              O(c, kx + dx + 9 * z, ky - 2.6 * z, 5.2 * z, br, 3.7 * z);
              O(c, kx + dx + 6.6 * z, ky - 5.8 * z, 1.4 * z, '#6b4a30');
              O(c, kx + dx + 11 * z, ky - 3.4 * z, 0.75 * z, '#1c1412');
            }
            c.globalAlpha = 1;
          }
          // Ponte dos Boiadeiros, de 1924: guarda-corpo de concreto, balaústres torneados e os postes de ferro
          const pc = mix('#ebe4d2', '#2c4f58', n * 0.85),
            pc2 = mix('#cfc6b0', '#23434c', n * 0.85);
          for (let i = 0; i < 64; i++) R(c, 1421 + i * 6.9, FL - 38, 3.4, 30, 1.6, pc);
          for (let i = 0; i <= 8; i++) R(c, 1414 + i * 55.6, FL - 48, 9, 42, 1, pc2);
          R(c, 1412, FL - 46, 456, 6, 2, pc);
          R(c, 1412, FL - 12, 456, 5, 1, pc2);
          R(c, 1410, FL + 76, 460, 14, 2, mix('#a98f70', '#28474e', n));
          for (const x of [1528, 1752]) {
            R(c, x - 1.5, FL - 122, 3, 78, 1, '#2b2320');
            R(c, x - 5, FL - 124, 10, 3, 1, '#2b2320');
            O(c, x, FL - 130, 6, '#fff1c0', 7);
            glow(x, FL - 128, 70, '#ffcf7a88', n);
          }
          R(c, 1806.5, FL - 94, 3, 52, 1, mix('#6b727c', '#1d3a44', n));
          placaTur(1808, FL - 104, 112, 'Ponte dos Boiadeiros', 8.6);
          R(c, 1450.5, FL - 94, 3, 52, 1, mix('#6b727c', '#1d3a44', n));
          placaAzul(1452, FL - 104, 72, 'Rio Verde', 11);
        }
      });
      for (const x of [476, 850, 1385, 2250, 2790, 3196, 3708, 4020, 4430, 4830]) if (vis(x)) poste(x, n);
      trecho(RUA.feira - 1352, () => {
        // sábado e domingo de manhã: bandeirinhas e um cavalete apontam a rua da feira
        if (feiraOn() && vis(1352, 160)) {
          const cs = ['#d8432f', '#f6b93b', '#0f6b68', '#fff6e6', '#c2417a', '#3c6fb0'];
          Pt(c, 0, ['M', 1296, FL - 118, 'Q', 1340, FL - 92, 1380, FL - 128], '#5b3a2e', 1.3);
          for (let i = 0; i < 6; i++) {
            const u = (i + 0.5) / 6,
              bx = 1296 + u * 84,
              by = FL - 118 - 10 * u + 52 * u * (1 - u) + Math.sin(T * 2 + i) * 0.8;
            Pt(c, cs[i % 6], ['M', bx - 6, by, 'L', bx + 6, by, 'L', bx, by + 13, 'Z']);
          }
          Ln(c, 3, '#7b4a2f', 1338, FL - 4, 1346, FL - 52);
          Ln(c, 3, '#7b4a2f', 1366, FL - 4, 1358, FL - 52);
          R(c, 1328, FL - 58, 48, 40, 4, '#fff6e6');
          txt('FEIRA', 1352, FL - 40, 12.5, '#d8432f');
          Pt(c, '#0f6b68', [
            'M',
            1338,
            FL - 30,
            'L',
            1358,
            FL - 30,
            'L',
            1358,
            FL - 34,
            'L',
            1367,
            FL - 27,
            'L',
            1358,
            FL - 20,
            'L',
            1358,
            FL - 24,
            'L',
            1338,
            FL - 24,
            'Z',
          ]);
          R(c, 1392, FL - 12, 24, 12, 2, '#c79a5e');
          for (let i = 0; i < 3; i++) O(c, 1397 + i * 7, FL - 14, 4.5, '#f0921e');
        }
      });
      trecho(RUA.av - 546, () => {
        if (vis(546, 130)) esquinaAv(546, n);
      });
      trecho(RUA.parque - 2990, (L) => {
        // parque
        if (cam + vw > 2990) {
          const gr = mix('#7dbb6a', '#17504a', n);
          c.fillStyle = mix('#5e9f60', '#144640', n);
          {
            const v = c.fillStyle,
              v2 = mix('#74b06c', '#184d45', n);
            c.save();
            c.beginPath();
            c.rect(L, -900, V, 900 + FL - 6);
            c.clip();
            for (let i = 0; i < 8; i++) O(c, 3100 + i * 130, FL - 6, 115, i % 2 ? v : v2, 64 + (i % 3) * 18);
            c.restore();
          }
          c.fillStyle = gr;
          c.fillRect(3000, FL - 26, 1500, 24);
          c.fillStyle = grad(FL - 64, FL - 16, mix('#a8dbe0', '#1b5663', n), mix('#5fb0bd', '#123f4b', n));
          c.beginPath();
          c.ellipse(3560, FL - 38, 250, 26, 0, 0, 7);
          c.fill();
          for (let i = 0; i < 9; i++)
            Ln(
              c,
              1.5,
              '#ffffff55',
              3370 + i * 42 + Math.sin(T + i) * 5,
              FL - 50 + (i % 4) * 7,
              3388 + i * 42 + Math.sin(T + i) * 5,
              FL - 50 + (i % 4) * 7,
            );
          c.fillStyle = mix('#e8d3a6', '#3a6460', n);
          c.fillRect(3000, FL - 6, 1500, 28);
          for (let i = 0; i < 60; i++)
            Ln(c, 1.6, mix('#5e9f60', '#12403a', n), 3006 + i * 16, FL - 5, 3008 + i * 16, FL - 11 - ((i * 7) % 5));
          for (let i = 0; i < 3; i++) {
            const x = 3480 + i * 52 + Math.sin(T * 0.4 + i * 2) * 22,
              y = FL - 36 + i * 5;
            O(c, x, y, 10, '#fff', 6);
            O(c, x + 9, y - 8, 4.5, '#fff');
            Ln(c, 2.5, '#f0921e', x + 13, y - 8, x + 16, y - 7.5);
            O(c, x + 10, y - 9, 0.9, '#2b2320');
          }
          for (const x of [3070, 3230, 3850]) tree(x, 1.15, n);
          R(c, 3360, FL - 34, 70, 5, 2, '#7b4a2f');
          R(c, 3360, FL - 24, 70, 5, 2, '#7b4a2f');
          R(c, 3354, FL - 18, 82, 6, 2, '#5b3a2e');
          for (const x of [3362, 3422]) R(c, x, FL - 14, 5, 14, 1, '#2b2320');
          R(c, 3130, FL - 74, 5, 74, 1, '#5b3a2e');
          R(c, 3100, FL - 90, 66, 24, 4, '#0f6b68');
          txt('Pista de corrida', 3133, FL - 75, 8.5, '#fff');
          R(c, 3028, FL - 100, 4, 96, 1, '#5b3a2e');
          placaTur(3030, FL - 110, 112, 'Parque Dondinho', 10);
          R(c, 3800, FL - 78, 4, 78, 1, '#5b3a2e');
          placaTur(3802, FL - 88, 92, 'Mirante', 11.5, 1);
          for (let i = 0; i < 4; i++) {
            const bx = 3120 + i * 190 + Math.sin(T * 0.7 + i * 2) * 46,
              by = FL - 52 - (i % 2) * 22 + Math.sin(T * 1.9 + i) * 12;
            if (!vis(bx, 20)) continue;
            if (n < 0.5 && !chuva()) {
              const w = Math.abs(Math.sin(T * 13 + i)) * 4.6 + 1,
                q = ['#f6b93b', '#fff6e6', '#c2417a', '#f0921e'][i];
              O(c, bx - w * 0.6, by, w * 0.7, q, 3.6);
              O(c, bx + w * 0.6, by, w * 0.7, q, 3.6);
              O(c, bx, by, 0.9, '#2b2320', 3);
            } else if (n > 0.6)
              glow(bx, by + 12, 9 + Math.sin(T * 3 + i * 2) * 4, '#e8ff8acc', 0.5 + 0.5 * Math.sin(T * 2.3 + i * 1.7));
          }
          // pedalinho
          {
            // com ele a bordo, o cisne sai do cais, dá a volta no lago e volta
            const pa = P.ato && P.ato.ped ? Math.min(1, (T - P.ato.t0) / P.ato.d) : -1,
              vai = pa >= 0 ? Math.sin(pa * Math.PI) : 0,
              px = 3650 + Math.sin(T * 0.5) * 5 * (1 - vai) - vai * 80,
              py = pa >= 0 ? Math.sin(T * 5) * 0.8 - vai * 9 : 0;
            c.save();
            c.translate(px, py);
            c.scale(pa >= 0 && pa < 0.5 ? -1 : 1, 1);
            if (pa >= 0) {
              // a esteira na água
              for (let i = 1; i < 4; i++)
                Ln(c, 1.4, '#ffffff66', -22 - i * 9, FL - 23 + Math.sin(T * 6 + i) * 0.8, -28 - i * 9, FL - 23);
              person(c, 'teo', -5, FL - 28, 0.44, { sit: 1, f: 1, mood: 1, air: 1 });
            }
            R(c, -20, FL - 34, 42, 12, [2, 2, 9, 9], '#f6b93b');
            Ln(c, 5, '#fff', 16, FL - 34, 18, FL - 54, 22, FL - 56);
            O(c, 20, FL - 57, 5, '#fff');
            Ln(c, 3, '#f0921e', 24, FL - 57, 29, FL - 56);
            c.restore();
          }
          R(c, 3630, FL - 16, 60, 5, 1, '#7b4a2f');
          // placa de divisa, com os três corações
          R(c, 3960, FL - 100, 4, 96, 1, mix('#6b727c', '#1d3a44', n));
          placaAzul(3962, FL - 110, 118, 'Três Corações', 11, 1);
          // na beira da Fernão Dias, o bronze de doze metros que avisa quem passa: aqui é a terra do Rei
          {
            const x = 4040,
              bz = mix('#6f8078', '#24424a', n * 0.8);
            R(c, x - 15, FL - 74, 30, 68, 2, mix('#b9b3a6', '#3a5a62', n * 0.8));
            R(c, x - 19, FL - 78, 38, 6, 2, mix('#8f897c', '#2b4850', n * 0.8));
            Ln(c, 7, bz, x - 6, FL - 78, x - 5, FL - 112);
            Ln(c, 7, bz, x + 7, FL - 78, x + 5, FL - 112);
            R(c, x - 11, FL - 146, 22, 38, 6, bz);
            O(c, x, FL - 156, 8.4, bz);
            Ln(c, 6.4, bz, x + 9, FL - 140, x + 21, FL - 170);
            Ln(c, 6.4, bz, x - 9, FL - 140, x - 19, FL - 122);
            O(c, x + 23, FL - 177, 6.4, bz);
          }
          // saída da cidade: pórtico da estrada
          for (const x of [4062, 4272]) R(c, x, FL - 204, 8, 204, 2, mix('#6b727c', '#1d3a44', n));
          R(c, 4052, FL - 210, 238, 10, 3, mix('#6b727c', '#1d3a44', n));
          R(c, 4084, FL - 198, 172, 64, 6, mix('#1f7a4a', '#0f3f33', n * 0.6));
          c.strokeStyle = '#fff6e6';
          c.lineWidth = 2;
          c.beginPath();
          c.roundRect(4089, FL - 193, 162, 54, 4);
          c.stroke();
          txt('Fernão Dias', 4184, FL - 169, 17, '#fff6e6');
          R(c, 4094, FL - 187, 32, 22, [4, 4, 10, 10], '#fff6e6');
          txt('BR', 4110, FL - 177.5, 7, '#2b2320');
          txt('381', 4110, FL - 168.6, 9.4, '#2b2320');
          txt('S. Thomé · litoral', 4148, FL - 150, 10.5, '#cfe9d6');
          Pt(c, '#fff6e6', [
            'M',
            4212,
            FL - 158,
            'L',
            4230,
            FL - 158,
            'L',
            4230,
            FL - 164,
            'L',
            4242,
            FL - 154,
            'L',
            4230,
            FL - 144,
            'L',
            4230,
            FL - 150,
            'L',
            4212,
            FL - 150,
            'Z',
          ]);
          for (let i = 0; i < 6; i++) R(c, 4010 + i * 56, FL - 26, 5, 22, 1, mix('#c9ced4', '#27474f', n));
          R(c, 4004, FL - 24, 300, 6, 2, mix('#c9ced4', '#27474f', n));
        }
      });
      for (const q of gente) if (vis(q.x) && q.a) andante(q, FL - 5, 0.96, chuva());
    },
    frente() {
      for (const q of carros) if (vis(q.x, 270)) carro(q);
    },
    spots: [
      { x: RUA.casa, l: 'Entrar em casa', h: -166, f: () => (S.pas ? fimPasseio() : go('home', 60)) },
      { x: RUA.pousada, l: 'Entrar na Pousada Bougainville', h: -176, f: () => entraPousada() },
      {
        x: RUA.pousada + 58,
        l: 'Fazer carinho na Maya, da pousada',
        h: -52,
        solto: 1,
        if: () => cadelaNaRua(),
        f: () => carinhoCadela(),
      },
      { x: RUA.av, l: 'Ir para a Av. Rei Pelé', h: -150, f: () => irAvenida() },
      {
        x: RUA.padaria,
        l: 'Entrar na padaria',
        f: () => entra('padaria', 360, 1200, 'A Padaria Aurora abre das 6h às 20h.'),
      },
      { x: RUA.gato, l: 'Fazer carinho', f: () => petcat(), if: () => S.gato < 3 },
      { x: RUA.caps, l: 'Entrar no CAPS', f: () => enterCaps() },
      {
        x: RUA.pastel,
        px: RUA.pastel + 29,
        get l() {
          return this.p ? 'Falar com Seu Arnaldo' : 'Ver o carrinho de pastel';
        },
        get p() {
          return S.t >= 450 && S.t <= 1200 ? 'seu' : null;
        },
        ops: () => [{ t: 'Um pastel e um caldo de cana.', fala: 1, sub: 'R$ 15', f: () => snack() }],
        f: () => snack(),
      },
      {
        x: RUA.boteco,
        h: -196,
        l: 'Entrar no boteco',
        f: () => entra('boteco', 660, 1440, 'O Bar do Russo abre das 11h à meia-noite.'),
      },
      { x: RUA.estatua, l: 'Ver a estátua', h: -196, f: () => pracaEstatua() },
      { x: RUA.calcadao, l: 'Ir ao calçadão', h: -190, f: () => go('praca', 72) },
      { x: RUA.cultura, l: 'Entrar na Casa da Cultura', h: -176, f: () => entraCultura() },
      {
        x: RUA.matriz,
        l: 'Entrar na Matriz',
        h: -96,
        f: () => entra('matriz', 390, 1170, 'A Matriz abre das 6h30 às 19h30.'),
      },
      { x: RUA.lurdes, l: 'Visitar a Dona Lurdes', f: () => visita() },
      { x: RUA.ponte, l: 'Olhar o Rio Verde', f: () => rio() },
      {
        x: RUA.feira,
        l: 'Ir à feira',
        f: () => {
          S.done.feira = 1;
          go('feira', 78);
        },
        if: () => feiraOn(),
      },
      { x: RUA.corrida, l: 'Correr', f: () => correr() },
      { x: RUA.banco, l: 'Sentar no banco', f: () => banco() },
      { x: RUA.patos, l: 'Dar couve aos patos', f: () => patos() },
      { x: RUA.pedal, l: 'Andar de pedalinho', f: () => pedal() },
      { x: RUA.mirante, l: 'Subir a trilha do mirante', f: () => trilhaMoto() },
      { x: RUA.estrada, l: 'Pegar a estrada', f: () => pegaEstrada() },
    ],
  },
  caps: {
    w: 1240,
    mus: 'caps',
    draw() {
      room(1240, '#f6c65b', '#0f6b68', '#b8694a');
      for (let i = 0; i < 48; i++)
        R(c, i * 22 - 40, FL - 60, 18, 12, 2, ['#fff6e6', '#d8432f', '#f6b93b', '#17908b'][(i * 7) % 4]);
      bandeira(-40, 1010, 18);
      relogio(182, 56);
      door(50, '#d8432f', 'Saída');
      win(100, 96, 60, 58);
      R(c, 216, 70, 68, 64, 3, '#fff6e6');
      txt('Grade da semana', 250, 81, 7.6, '#d8432f');
      ['seg  arte', 'ter  música', 'qua  assembleia', 'qui  horta', 'sex  arte'].forEach((k, i) => {
        const hoje = S.day % 7 == i;
        if (hoje) R(c, 219, 85.5 + i * 9.2, 62, 9, 2, '#f6b93b');
        txt(k, 250, 92.4 + i * 9.2, 7.6, hoje ? '#2b2320' : '#0f6b68');
      });
      person(c, 'nair', 196, FL - 6, 1, { f: -1 });
      R(c, 160, FL - 46, 78, 46, 5, '#fff6e6');
      R(c, 155, FL - 52, 88, 9, 3, '#5b3a2e');
      txt('Recepção', 199, FL - 20, 13, '#0f6b68');
      R(c, 164, FL - 66, 18, 14, 2, '#2b2320');
      R(c, 308, 68, 74, 46, 3, '#fff6e6');
      txt('Aqui a gente', 345, 88, 10, '#d8432f');
      txt('escuta.', 345, 103, 14, '#0f6b68');
      const k = S.day % 7 < 5 && !S.done.acolh && !faltaHoje('caps') ? quem('caps') : null;
      for (const x of [312, 384]) {
        R(c, x - 20, FL - 58, 38, 50, 10, '#c2417a');
        R(c, x - 24, FL - 28, 46, 22, 8, '#d85a92');
        R(c, x - 18, FL - 8, 5, 8, 1, '#2b2320');
        R(c, x + 12, FL - 8, 5, 8, 1, '#2b2320');
      }
      R(c, 340, FL - 26, 16, 26, 3, '#5b3a2e');
      R(c, 343, FL - 34, 10, 8, 2, '#fff');
      if (k) person(c, k, 382, FL - 4, 1, { f: -1, sit: 1, mood: 0 });
      plant(424, FL, 0.9);
      win(470, 92, 86, 60);
      R(c, 470, FL - 44, 126, 8, 3, '#fff6e6');
      R(c, 480, FL - 36, 6, 36, 1, '#5b3a2e');
      R(c, 580, FL - 36, 6, 36, 1, '#5b3a2e');
      ['#3c6fb0', '#2f7d5b', '#f6b93b', '#d8432f', '#c2417a'].forEach((k, i) => {
        R(c, 480 + i * 22, FL - 56, 14, 13, 2, '#fff');
        R(c, 480 + i * 22, FL - 56, 14, 5, 2, k);
      });
      obras(596, 64, 1 + (S.b.grupo >= 10) + (S.b.grupo >= 26));
      R(c, 640, FL - 3, 140, 6, 3, '#c2417a');
      for (const x of [660, 756]) {
        R(c, x - 9, FL - 34, 18, 34, 3, '#8c3b2a');
        O(c, x, FL - 34, 12, '#fff6e6', 4);
      }
      violao(708, FL - 3);
      win(800, 96, 54, 50);
      R(c, 800, FL - 50, 70, 50, 4, '#fff6e6');
      R(c, 796, FL - 55, 78, 8, 3, '#5b3a2e');
      R(c, 806, FL - 82, 22, 28, 3, '#2b2320');
      R(c, 810, FL - 68, 14, 12, 2, '#5b3a2e');
      txt('Copa', 835, FL - 22, 13, '#0f6b68');
      R(c, 896, 66, 86, 54, 3, '#5b3a2e');
      R(c, 899, 69, 80, 48, 2, '#fff');
      txt('Projetos da equipe', 939, 81, 8.4, '#d8432f');
      for (let i = 0; i < 8; i++)
        R(
          c,
          904 + (i % 4) * 18.6,
          86 + ((i / 4) | 0) * 14,
          16,
          11,
          1,
          ['#f6e27a', '#9ad1c9', '#f4b6c8', '#c9e0a8'][(i * 3) % 4],
        );
      person(c, 'iara', 936, FL, 1, { f: -1 });
      // quintal
      const s = sky(S.t);
      R(c, 1006, -900, 260, 900 + FL, 0, '#0f6b68');
      c.fillStyle = grad(-200, FL, s[0], s[1]);
      c.fillRect(1014, -900, 1200, 900 + FL);
      R(c, 1014, FL - 70, 1200, 70, 0, '#c9826a');
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 4; j++) R(c, 1016 + i * 30 + (j % 2) * 14, FL - 68 + j * 17, 27, 14, 1, '#b86f58');
      R(c, 1014, FL - 2, 1200, 900, 0, '#6b8f52');
      for (let i = 0; i < 3; i++) {
        R(c, 1040 + i * 62, FL - 14, 54, 16, 2, '#7b4a2f');
        {
          const hg = Math.min(1, 0.38 + 0.16 * (S.hv || 0));
          for (let j = 0; j < 4; j++) {
            O(c, 1048 + i * 62 + j * 13, FL - 14 - 7 * hg, 7 * hg, j % 2 ? '#4fae78' : '#3f9a6b', 10 * hg);
            if (i == 1 && (S.hv || 0) >= 3) O(c, 1050 + i * 62 + j * 13, FL - 22, 2.8, '#d8432f');
          }
        }
      }
      for (const x of [250, 520, 790]) lamp(x, 6, 0.3);
    },
    luz: [
      [250, 26, 180],
      [520, 26, 180],
      [790, 26, 180],
    ],
    spots: [
      { x: 50, l: 'Sair do CAPS', h: -166, f: () => go('street', RUA.caps) },
      {
        x: 196,
        l: 'Falar com a Nair',
        p: 'nair',
        ops: () => [{ t: 'O que tem pra hoje, Nair?', fala: 1, f: () => nair() }],
      },
      {
        x: 345,
        get l() {
          const k = util() && quem('caps');
          return 'Começar o ' + (k && novoAqui(k) ? 'acolhimento' : k && S.alta[k] != null ? 'retorno' : 'atendimento');
        },
        f: () => session('caps'),
      },
      {
        x: 530,
        get l() {
          return ofPode('art') ? 'Entrar na oficina de arte' : 'Ver a sala de arte';
        },
        f: () => art(),
      },
      {
        x: 708,
        get l() {
          return !ofPode('mus')
            ? 'Ver a sala de música'
            : S.day % 7 == 2
              ? 'Participar da assembleia'
              : 'Entrar na roda de música';
        },
        f: () => (S.day % 7 == 2 ? assem() : music()),
      },
      { x: 826, l: 'Tomar um café', f: () => coffee() },
      {
        x: 924,
        px: 936,
        l: 'Falar com a Iara',
        p: 'iara',
        ops: () => [{ t: 'Tem um minuto pra supervisão?', fala: 1, f: () => superv() }],
      },
      {
        x: 1120,
        get l() {
          return ofPode('hor') ? 'Cuidar da horta' : 'Ver a horta';
        },
        f: () => horta(),
      },
    ],
  },

  // Café do Pedrinho: casarão antigo de parede amarela e quatro portas altas; lá dentro, quatro mesas de senhores em prosa sem fim
  cafe: {
    w: 900,
    mus: 'cafe',
    draw() {
      const n = nightK(S.t),
        mar = '#6b3f24',
        mar2 = '#8a5632';
      room(900, '#f6e3a4', '#8a5a3c', '#a8744e', '#fff3d6');
      // as quatro portas altas, de duas folhas, abertas para a rua
      for (let i = 0; i < 4; i++) {
        const x = 46 + i * 150;
        if (!vis(x, 60)) continue;
        R(c, x - 29, FL - 178, 58, 178, [5, 5, 0, 0], '#fff3d6');
        c.fillStyle = grad(FL - 172, FL, mix('#cfeaf0', '#16333f', n), mix('#f4e7c6', '#1d3b44', n));
        c.fillRect(x - 24, FL - 172, 48, 172);
        R(c, x - 24, FL - 172, 48, 22, 0, mix('#bfe3e6', '#234a58', n));
        Ln(c, 1.6, mar, x, FL - 172, x, FL - 150);
        // do outro lado da avenida, bem em frente, o Comercial Iabrudi: cada porta mostra um pedaço da fachada
        R(c, x - 15, FL - 147, 30, 97, 0, mix('#d9d2c2', '#1f3d47', n));
        for (let k = 0; k < 3; k++)
          for (let j = 0; j < 2; j++)
            R(
              c,
              x - 12 + j * 14,
              FL - 143 + k * 30,
              10,
              21,
              1,
              n > 0.4 && (i + j + k) % 3 ? '#ffd98a' : mix('#9cc4cf', '#16333f', n),
            );
        R(c, x - 15, FL - 54, 30, 13, 0, mix('#7d2335', '#2a1c24', n * 0.6));
        if (i == 1 || i == 2) txt(i == 1 ? 'Comercial' : 'Iabrudi', x, FL - 44.6, 5.6, '#fff6e6');
        R(c, x - 15, FL - 41, 30, 24, 0, mix('#3a4a52', '#101f26', n));
        R(c, x - 15, FL - 17, 30, 6, 0, mix('#cfc8b6', '#2f525c', n));
        R(c, x - 15, FL - 11, 30, 11, 0, mix('#5d6470', '#12343c', n));
        R(c, x - 24, FL - 151, 48, 4, 0, mar);
        R(c, x - 24, FL - 148, 9, 148, 0, mar);
        R(c, x + 15, FL - 148, 9, 148, 0, mar);
        R(c, x - 22, FL - 140, 5, 60, 1, mar2);
        R(c, x + 17, FL - 140, 5, 60, 1, mar2);
        R(c, x - 22, FL - 70, 5, 62, 1, mar2);
        R(c, x + 17, FL - 70, 5, 62, 1, mar2);
      }
      door(46, '#00000000', 'Rua');
      // relógio de parede, folhinha e os retratos antigos da cidade
      O(c, 121, 64, 17, mar);
      O(c, 121, 64, 14, '#fffdf4');
      Ln(
        c,
        1.8,
        '#2b2320',
        121,
        64,
        121 + Math.cos(((S.t % 720) / 720) * 6.2832 - 1.5708) * 7,
        64 + Math.sin(((S.t % 720) / 720) * 6.2832 - 1.5708) * 7,
      );
      Ln(
        c,
        1.2,
        '#2b2320',
        121,
        64,
        121 + Math.cos(((S.t % 60) / 60) * 6.2832 - 1.5708) * 11,
        64 + Math.sin(((S.t % 60) / 60) * 6.2832 - 1.5708) * 11,
      );
      R(c, 106, 96, 30, 38, 2, '#fff6e6');
      R(c, 106, 96, 30, 11, [2, 2, 0, 0], '#d8432f');
      txt(String(((S.day % 28) + 1) | 0), 121, 126, 15, '#2b2320');
      [270, 420, 574].forEach((x, i) => {
        R(c, x - 20, 60 + (i % 2) * 8, 40, 30, 2, mar);
        R(c, x - 17, 63 + (i % 2) * 8, 34, 24, 1, '#d9c39a');
        if (i == 1) {
          R(c, x - 3, 67 + (i % 2) * 8, 6, 20, 0, '#7a5c3a');
          Pt(c, '#7a5c3a', ['M', x - 4, 75, 'L', x, 65, 'L', x + 4, 75, 'Z']);
          R(c, x - 11, 78 + (i % 2) * 8, 22, 9, 0, '#7a5c3a');
        } else
          Pt(c, 0, ['M', x - 13, 82 + (i % 2) * 8, 'Q', x, 62 + (i % 2) * 8, x + 13, 82 + (i % 2) * 8], '#7a5c3a', 2);
      });
      // ventilador de teto
      for (const fx of [270, 640]) {
        if (!vis(fx, 60)) continue;
        R(c, fx - 2, -40, 4, 54, 0, '#5b3a2e');
        O(c, fx, 16, 7, '#5b3a2e');
        const a = T * 5;
        for (let k = 0; k < 3; k++)
          O(c, fx + Math.cos(a + k * 2.094) * 22, 16 + Math.sin(a + k * 2.094) * 3, 20, '#8a5a3c88', 3.4);
      }
      // balcão do Pedrinho: estufa, máquina, a lousa e as latas de café
      if (vis(826, 110)) {
        R(c, 770, 50, 88, 90, 3, mar);
        R(c, 775, 55, 78, 80, 2, '#26302c');
        txt('Hoje tem', 814, 72, 12, '#f3ede2');
        ['Espresso  9', 'Coado  7', 'Bolo de fubá  8', 'Pão na chapa  6'].forEach((k, i) =>
          txt(k, 814, 88 + i * 12.6, 8.6, i ? '#c9d3c6' : '#f6b93b'),
        );
        person(c, 'pedrinho', 828, FL - 6, 1, {});
        R(c, 768, FL - 48, 124, 48, 4, mar);
        R(c, 762, FL - 54, 136, 8, 3, '#d99a4a');
        R(c, 774, FL - 84, 34, 30, 4, '#c9ced4');
        R(c, 778, FL - 78, 26, 8, 2, '#2b2320');
        Ln(c, 3, '#2b2320', 786, FL - 70, 786, FL - 64);
        R(c, 850, FL - 80, 40, 26, 3, '#dff3f5cc');
        for (let i = 0; i < 5; i++) O(c, 857 + i * 6.5, FL - 60 - (i % 2) * 6, 4, '#e8bd72', 3.4);
        for (let i = 0; i < 4; i++) R(c, 816 + i * 8, FL - 62 - (i % 2) * 8, 7, 8, [1, 1, 3, 3], '#6d8a78');
        txt('Espresso R$ 9', 828, FL - 22, 12, '#fff6e6');
      }
      // as quatro mesas dos senhores: dois em cada uma, café na frente e assunto para a tarde inteira
      VELHOS.forEach(([tx, a, b], i) => {
        if (!vis(tx, 90)) return;
        const fala = Math.floor(T / 3.2 + i * 0.7) % 2,
          gesto = Math.sin(T * 2.2 + i) > 0.55;
        cadeira(tx - 38, 1);
        cadeira(tx + 38, -1);
        person(c, a, tx - 38, FL - 4, 1, {
          f: 1,
          sit: 1,
          mood: 1,
          arm: !fala && gesto,
          gole: fala && Math.sin(T * 0.7 + i) > 0.86 ? 'media' : 0,
        });
        person(c, b, tx + 38, FL - 4, 1, {
          f: -1,
          sit: 1,
          mood: 1,
          arm: fala && gesto,
          gole: !fala && Math.sin(T * 0.6 + i * 2) > 0.88 ? 'media' : 0,
        });
        mesa2(tx, '#fff3d6', 0);
        for (const k of [-12, 10]) {
          O(c, tx + k, FL - 51.5, 7, '#ffffff', 1.8);
          R(c, tx + k - 3.4, FL - 58, 6.8, 6, [0, 0, 3, 3], '#fff6e6');
        }
        if (i == 1) {
          R(c, tx - 7, FL - 55, 14, 3, 1, '#2b2320');
          for (let k = 0; k < 4; k++) O(c, tx - 5 + k * 3.4, FL - 53.5, 0.8, '#fff6e6');
        }
        // balãozinho de quem está com a palavra
        const bx = tx + (fala ? 38 : -38) + (fala ? -16 : 16),
          by = FL - 96 + Math.sin(T * 3 + i) * 1.5;
        R(c, bx - 13, by - 8, 26, 15, 7, '#ffffff');
        Pt(c, '#ffffff', ['M', bx - 3, by + 6, 'L', bx + (fala ? 7 : -7), by + 12, 'L', bx + 3, by + 6, 'Z']);
        for (let k = 0; k < 3; k++)
          O(c, bx - 6 + k * 6, by - 0.5, 1.7, Math.floor(T * 3) % 3 == k ? '#2b2320' : '#b9a582');
      });
      cadeira(388);
      if (!P.sit) mesa2(424, '#d99a4a', 0);
      for (const q of [152, 286, 424, 574, 708]) if (vis(q, 60)) lamp(q, 22, 0.3, '#a5432c');
    },
    luz: [
      [152, 44, 180],
      [424, 44, 200],
      [640, 44, 210],
      [826, 50, 170],
    ],
    spots: [
      { x: 46, l: 'Sair', h: -186, f: () => go('praca', CALC.cafe) },
      {
        x: 286,
        l: 'Falar com a turma da mesa',
        p: 'velhos',
        py: -104,
        ops: () => [{ t: 'Sentar perto e ouvir a prosa', f: () => prosaCafe() }],
      },
      { x: 402, l: 'Sentar', f: () => sentar() },
      {
        x: 828,
        l: 'Falar com o Pedrinho',
        p: 'pedrinho',
        ops: () => [{ t: 'Um espresso na xícara verde.', fala: 1, sub: 'R$ 9', f: () => espresso() }],
      },
    ],
  },

  padaria: {
    w: 620,
    mus: 'padaria',
    draw() {
      room(620, '#fbf0da', '#f3ede2', '#c08a5c', '#3c6fb0');
      for (let i = 0; i < 30; i++)
        for (let j = 0; j < 3; j++) {
          const x = i * 22 - 20,
            y = FL - 60 + j * 19;
          R(c, x, y, 20.6, 17.6, 1, '#fffaf0');
          if ((i + j) % 2)
            for (let q = 0; q < 4; q++) {
              const a = q * 1.571 + 0.785;
              O(c, x + 10.3 + Math.cos(a) * 4, y + 8.8 + Math.sin(a) * 3.7, 2.5, '#6f97cc');
            }
          else
            Pt(c, '#6f97cc', [
              'M',
              x + 10.3,
              y + 3,
              'L',
              x + 16,
              y + 8.8,
              'L',
              x + 10.3,
              y + 14.6,
              'L',
              x + 4.6,
              y + 8.8,
              'Z',
            ]);
          O(c, x + 10.3, y + 8.8, 1.5, '#fffaf0');
        }
      door(46, '#3c6fb0', 'Rua');
      relogio(108, 78);
      for (let j = 0; j < 2; j++) {
        R(c, 136, 84 + j * 34, 164, 5, 2, '#7b4a2f');
        for (let i = 0; i < 8; i++) {
          const x = 147 + i * 20,
            y = 80 + j * 34;
          if (j) {
            O(c, x, y - 2, 9, '#c98a48', 6.5);
            for (const q of [-3, 0, 3]) Ln(c, 1, '#8f5a2c', x + q - 1, y - 6, x + q + 1, y - 2);
          } else {
            Pt(c, '#d9a05c', [
              'M',
              x - 8,
              y + 3,
              'L',
              x - 6,
              y - 17,
              'Q',
              x,
              y - 22,
              x + 6,
              y - 17,
              'L',
              x + 8,
              y + 3,
              'Z',
            ]);
            Ln(c, 1, '#a86f32', x - 3, y - 14, x + 3, y - 10);
          }
        }
      }
      R(c, 316, 64, 86, 46, 3, '#26302c');
      txt('Pão quentinho', 359, 82, 11.5, '#f6b93b');
      txt('7h, 11h e 17h', 359, 98, 11, '#f3ede2');
      person(c, 'neide', 206, FL - 7, 1, { arm: P.sit ? 0 : 1 });
      R(c, 130, FL - 52, 186, 52, 3, '#fffaf0');
      R(c, 136, FL - 46, 174, 32, 2, '#cfe6e2');
      for (let j = 0; j < 2; j++) {
        R(c, 136, FL - 31 + j * 15, 174, 2, 1, '#8fa8a4');
        for (let i = 0; i < 9; i++) {
          const x = 147 + i * 19,
            y = FL - 35 + j * 15;
          if (i < 3) O(c, x, y, 6, '#e8bd72', 4.6);
          else if (i < 6) {
            O(c, x, y, 7, '#c98a48', 4.4);
            O(c, x - 1, y - 1.4, 3, '#e2ad6a', 1.2);
          } else {
            R(c, x - 6, y - 4, 12, 8, 2, ['#c2417a', '#7b4a2f', '#f6b93b'][i % 3]);
            R(c, x - 6, y - 4, 12, 3, 1, '#fff6e6');
          }
        }
      }
      R(c, 124, FL - 58, 198, 8, 3, '#7b4a2f');
      R(c, 136, FL - 46, 40, 32, 0, '#ffffff30');
      R(c, 142, FL - 84, 38, 27, 4, '#d8432f');
      R(c, 147, FL - 79, 28, 8, 2, '#2b2320');
      for (const q of [154, 168]) Ln(c, 3, '#2b2320', q, FL - 71, q, FL - 65);
      janelao(420, 72, 150, 104);
      cadeira(418);
      if (!P.sit) mesa2(454, '#fffaf0', 0);
      cadeira(540, -1);
      mesa2(576, '#fffaf0', 0);
      for (const q of [180, 270]) lamp(q, 14, 0.2, '#3c6fb0');
      lamp(456, 8, 0.3, '#3c6fb0');
    },
    luz: [
      [180, 34, 150],
      [270, 34, 150],
      [456, 28, 200],
    ],
    spots: [
      { x: 46, l: 'Sair', h: -166, f: () => go('street', RUA.padaria) },
      {
        x: 262,
        px: 206,
        l: 'Falar com Dona Neide',
        p: 'neide',
        ops: () => [{ t: 'Me vê um pão quentinho.', fala: 1, sub: 'R$ 5', f: () => paoLevar() }],
      },
      { x: 432, l: 'Sentar', f: () => sentar() },
    ],
  },

  discos: {
    w: 560,
    mus: 'r3',
    draw() {
      room(560, '#3d6f78', '#26242a', '#6b4a3a', '#f0921e');
      door(46, '#26242a', 'Rua');
      for (let i = 0; i < 8; i++) {
        const x = 110 + i * 52;
        R(
          c,
          x,
          60 + (i % 2) * 12,
          40,
          40,
          2,
          ['#d8432f', '#f6b93b', '#c2417a', '#fff6e6', '#0f6b68', '#f0921e', '#3c6fb0', '#7d2335'][i],
        );
        vinil(x + 20, 80 + (i % 2) * 12, 12, '#fff6e6', i);
      }
      for (const x of [110, 250]) {
        R(c, x, FL - 46, 120, 46, 3, '#7b4a2f');
        for (let i = 0; i < 18; i++)
          R(
            c,
            x + 6 + i * 6,
            FL - 60 - (i % 4) * 2,
            5,
            20,
            1,
            ['#d8432f', '#f6b93b', '#fff6e6', '#17908b', '#c2417a', '#3c6fb0'][(i * 5) % 6],
          );
        R(c, x + 30, FL - 34, 60, 16, 2, '#fff6e6');
        txt(x < 200 ? 'Rock' : 'Raridades', x + 60, FL - 22, 11, '#2b2320');
      }
      person(c, 'lu', 420, FL, 1, { f: -1 });
      R(c, 466, FL - 130, 64, 130, 4, '#26242a');
      R(c, 472, FL - 124, 52, 124, 2, '#7d2335');
      g_fone(498, FL - 76);
      txt('Cabine', 498, FL - 104, 11, '#fff6e6');
      lamp(180, 14, 0.4, '#f0921e');
      lamp(400, 14, 0.4, '#f0921e');
      tapete(330, '#7d2335', '#f0921e');
    },
    luz: [
      [180, 34, 190],
      [400, 34, 190],
    ],
    spots: [
      { x: 46, l: 'Sair', h: -166, f: () => go('praca', CALC.discos) },
      { x: 250, l: 'Garimpar discos', f: () => garimpo() },
      { x: 410, px: 420, l: 'Falar com a Lu', p: 'lu' },
      { x: 498, l: 'Ouvir na cabine', f: () => cabine() },
    ],
  },

  feira: {
    w: 1070,
    mus: 'rua',
    draw() {
      const [n, L, V] = fundoCidade(1);
      // rua fechada para a feira: as bancas ficam em cima do asfalto
      c.fillStyle = mix('#d9c3a3', '#2f5a60', n);
      c.fillRect(L, FL - 16, V, 12);
      c.fillStyle = mix('#7d828c', '#12343c', n);
      c.fillRect(L, FL - 8, V, 900);
      c.fillStyle = '#ffffff12';
      for (let i = Math.floor(L / 52); i * 52 < L + V; i++) c.fillRect(i * 52, FL - 8, 2, 60);
      c.fillStyle = '#ffffff66';
      for (let i = Math.floor(L / 60); i * 60 < L + V; i++) c.fillRect(i * 60, FL + 62, 30, 4);
      // bandeirinhas de ponta a ponta
      const cs = ['#d8432f', '#f6b93b', '#0f6b68', '#fff6e6', '#c2417a', '#3c6fb0'];
      for (let k = -1; k < 5; k++) {
        const x0 = k * 250;
        Pt(c, 0, ['M', x0, FL - 214, 'Q', x0 + 125, FL - 184, x0 + 250, FL - 214], '#5b3a2e', 1.3);
        for (let i = 0; i < 10; i++) {
          const u = (i + 0.5) / 10,
            bx = x0 + u * 250,
            by = FL - 214 + 60 * u * (1 - u) + Math.sin(T * 2 + i + k) * 0.8;
          Pt(c, cs[(i + k + 6) % 6], ['M', bx - 7, by, 'L', bx + 7, by, 'L', bx, by + 15, 'Z']);
        }
      }
      // placa de volta para a rua
      R(c, 38, FL - 96, 4, 96, 1, '#5b3a2e');
      Pt(c, '#0f6b68', [
        'M',
        14,
        FL - 108,
        'L',
        74,
        FL - 108,
        'L',
        74,
        FL - 86,
        'L',
        14,
        FL - 86,
        'L',
        4,
        FL - 97,
        'Z',
      ]);
      txt('Rua', 44, FL - 91, 13, '#fff6e6');
      const lur = lurdesNaFeira(),
        joa = joaquimNaFeira();
      barraca(170, '#d8432f', 'Frutas', 'p4', 'fruta', { f: -1 });
      barraca(340, '#f0921e', 'Queijo e café', 'p1', 'tapioca', { dx: -14 });
      barraca(510, '#7d6a94', 'Vinis usados', 'p2', 'vinil', { dx: -30 });
      barraca(680, lur ? '#3c6fb0' : '#c2417a', lur ? 'Lurdes' : 'Artesanato', lur ? 'lurdes' : 'nair', 'croche', {
        f: -1,
        arm: 1,
        pano: lur ? '#3c6fb0' : 0,
      });
      barraca(850, '#2f7d5b', joa ? 'Mudas do Joaquim' : 'Mudas e temperos', joa ? 'joaquim' : 'p3', 'planta', {
        f: -1,
        papel: joa,
      });
      // gente passando entre as bancas
      for (const q of povo.feira) if (q.a) andante(q, FL - 5, q.s, 0, 1);
      // o violeiro, com o amplificador de pilha e o chapéu no chão
      R(c, 1020, FL - 24, 26, 28, 3, '#2b2320');
      O(c, 1033, FL - 9, 8, '#55585e');
      O(c, 1033, FL - 9, 3, '#2b2320');
      person(c, 'musico', 992, FL + 2, 0.98, { f: -1, guit: 1, mood: 1 });
      O(c, 950, FL + 8, 11, '#5b3a2e', 3.4);
      O(c, 950, FL + 5, 6.5, '#7b4a2f', 4);
      for (const k of [-3, 2]) O(c, 950 + k, FL + 4, 1.5, '#f6b93b');
      if (!calm && Math.random() < 0.035) part('nota', 972, FL - 58, 1, { s: 0.7 });
    },
    spots: [
      { x: 40, l: 'Voltar para a rua', f: () => go('street', RUA.feira) },
      { x: 170, l: 'Comprar frutas', f: () => feiraFruta() },
      { x: 340, l: 'Provar queijo e café', f: () => feiraTapioca() },
      { x: 510, l: 'Olhar os vinis usados', f: () => feiraVinil() },
      {
        x: 680,
        get l() {
          return lurdesNaFeira() ? 'Ver a banca da Lurdes' : 'Ver o artesanato';
        },
        f: () => feiraCroche(),
      },
      {
        x: 850,
        get l() {
          return joaquimNaFeira() ? 'Ver as mudas do Joaquim' : 'Ver as mudas';
        },
        f: () => feiraPlanta(),
      },
      {
        x: 986,
        px: 992,
        l: 'Falar com o violeiro',
        p: 'musico',
        ops: () => [{ t: 'Parar para ouvir', f: () => feiraMusico() }],
      },
    ],
  },
  // Calçadão da 18, Av. Getúlio Vargas e Praça Odilon Rezende: o comércio a pé, o Café do Pedrinho e a praça do coreto
  praca: {
    w: CALC.fim,
    mus: 'parque',
    draw() {
      const [n, L, V] = fundoCidade(1);
      calcadaoChao(n, L, V);
      calcadaoLojas(n);
      c.save();
      c.beginPath();
      c.rect(CALC.praca, -3000, 1e5, 6000);
      c.clip();
      trecho(PRC, (L) => pracaOdilon(n, L, V));
      c.restore();
      // gente a pé pelo calçadão e pela praça
      const fst = S.done.fst;
      for (const q of povo.praca) if (q.a && vis(q.x, 40)) andante(q, FL - 5, q.s * 0.98, 0, 1);
      if (S.t > 380 && S.t < 1130 && !chuva() && !fst) pombos(700 + PRC, n);
    },
    frente() {
      const n = nightK(S.t);
      for (const x of [150, 330, 548]) if (vis(x, 60)) floreira(x, n);
      trecho(PRC, () => {
        for (const q of VAGAS) if (vis(q.x, 270)) carro(q, FL + 130);
      });
    },
    spots: [
      { x: CALC.volta, l: 'Voltar para a Praça Pelé', f: () => go('street', RUA.calcadao) },
      {
        x: CALC.discos,
        l: 'Entrar na loja',
        f: () => entra('discos', 600, 1200, 'A Discos Lado B abre das 10h às 20h.'),
      },
      { x: CALC.armarinho, l: 'Olhar a vitrine do armarinho', f: () => pracaArmarinho() },
      {
        x: CALC.cafe,
        l: 'Entrar no café',
        f: () => entra('cafe', 480, 1260, 'O Café do Pedrinho abre das 8h às 21h.'),
      },
      {
        x: 150 + PRC,
        px: 202 + PRC,
        get l() {
          return this.p ? 'Falar com o pipoqueiro' : 'Ver o carrinho de pipoca';
        },
        get p() {
          return S.t >= 520 && S.t <= 1300 ? 'pipoq' : null;
        },
        ops: () => [{ t: 'Um saquinho de pipoca.', fala: 1, sub: 'R$ 6', f: () => pracaPipoca() }],
        f: () => pracaPipoca(),
      },
      { x: 300 + PRC, l: 'Sentar no banco', f: () => pracaBanco() },
      { x: 440 + PRC, l: 'Ler a placa', f: () => pracaPlaca() },
      { x: 560 + PRC, l: 'Olhar a fonte', f: () => pracaFonte() },
      {
        x: 850 + PRC,
        get l() {
          return bandaOn() ? 'Ouvir a banda' : 'Ver o coreto';
        },
        f: () => pracaCoreto(),
      },
      { x: 1134 + PRC, l: 'Bater bola', f: () => baterBola(), if: () => S.fe.bola && bolaNaPraca() },
      { x: 1206 + PRC, l: 'Ver o canteiro', f: () => pracaCanteiro() },
    ],
  },
  // Dentro da Matriz: nave de arcos brancos, vitrais, piso xadrez, bancos de madeira e o altar ao fundo
  matriz: {
    w: 800,
    mus: '',
    draw() {
      const n = nightK(S.t),
        L = cam - 20,
        V = vw + 40,
        md = mix('#8a5a3c', '#3a2c2a', n * 0.5),
        me = mix('#6b4329', '#2c2220', n * 0.5);
      c.fillStyle = mix('#e6f0f4', '#5d7884', n * 0.7);
      c.fillRect(L, -900, V, FL + 900);
      c.fillStyle = grad(-320, FL - 60, '#0c2a3855', '#0c2a3800');
      c.fillRect(L, -900, V, FL + 840);
      // barrado azul e friso
      R(c, L, FL - 64, V, 64, 0, mix('#bcd9e6', '#46626e', n * 0.7));
      R(c, L, FL - 67, V, 4, 0, mix('#ffffff', '#8aa3ad', n * 0.7));
      // rosácea sobre o altar e os vitrais da nave
      const VT = [
        ['#d8432f', '#f6b93b', '#3c6fb0', '#f6c62e'],
        ['#3c6fb0', '#2f7d5b', '#f6c62e', '#c2417a'],
        ['#c2417a', '#3c6fb0', '#f6b93b', '#2f7d5b'],
      ];
      [265, 415, 565].forEach((x, i) => {
        if (vis(x, 60)) vitral(x, FL - 96, 22, 96, VT[i], n);
      });
      if (vis(715, 70)) {
        O(c, 715, FL - 218, 38, '#ffffff');
        for (let i = 0; i < 12; i++) {
          c.fillStyle = mix(['#d8432f', '#f6c62e', '#3c6fb0', '#2f7d5b'][i % 4], '#1d2c3c', n * 0.72);
          c.beginPath();
          c.moveTo(715, FL - 218);
          c.arc(715, FL - 218, 33, i * 0.5236, (i + 1) * 0.5236);
          c.fill();
        }
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.moveTo(715 - Math.cos(i * 0.5236) * 33, FL - 218 - Math.sin(i * 0.5236) * 33);
          c.lineTo(715 + Math.cos(i * 0.5236) * 33, FL - 218 + Math.sin(i * 0.5236) * 33);
          c.stroke();
        }
        O(c, 715, FL - 218, 9, mix('#fff3c4', '#33475a', n * 0.7));
      }
      // pilares e arcos em ogiva
      for (let i = 0; i < 6; i++) {
        const x = 40 + i * 150;
        if (!vis(x + 75, 170)) continue;
        if (i < 5)
          Pt(
            c,
            0,
            ['M', x, FL - 250, 'Q', x + 4, FL - 338, x + 75, FL - 384, 'Q', x + 146, FL - 338, x + 150, FL - 250],
            mix('#ffffff', '#93aab3', n * 0.7),
            6,
          );
        R(c, x - 8, FL - 252, 16, 252, 2, mix('#f8fbfc', '#7f98a2', n * 0.7));
        R(c, x - 12, FL - 260, 24, 9, 2, mix('#ffffff', '#93aab3', n * 0.7));
        R(c, x - 12, FL - 14, 24, 14, 2, mix('#d5e3e8', '#5a7682', n * 0.7));
      }
      // via-sacra: quadrinhos na parede
      for (let i = 0; i < 5; i++) {
        const x = 190 + i * 150 - 40;
        if (i == 4 || !vis(x, 20)) continue;
        R(c, x - 9, FL - 150, 18, 22, 2, me);
        R(c, x - 6, FL - 147, 12, 16, 1, mix('#e9d9b0', '#5a5648', n * 0.6));
      }
      // porta da rua, de madeira, com a luz de fora
      R(c, 14, FL - 150, 68, 150, [34, 34, 0, 0], mix('#ffffff', '#93aab3', n * 0.7));
      R(c, 20, FL - 143, 56, 143, [28, 28, 0, 0], n > 0.5 ? '#1c3340' : '#dff3ee');
      R(c, 20, FL - 143, 14, 143, [28, 0, 0, 0], me);
      R(c, 62, FL - 143, 14, 143, [0, 28, 0, 0], me);
      // piso xadrez
      xadrez(L, V, FL - 6, mix('#f3efe4', '#55707a', n * 0.7), mix('#33383f', '#18262c', n * 0.7));
      c.fillStyle = '#0000001c';
      c.fillRect(L, FL - 6, V, 5);
      // a luz dos vitrais cai colorida no piso
      if (n < 0.55)
        [265, 415, 565].forEach((x, i) => {
          if (!vis(x + 70, 150)) return;
          const g2 = c.createLinearGradient(x, FL - 190, x + 120, FL + 60);
          g2.addColorStop(0, VT[i][1] + '00');
          g2.addColorStop(0.35, VT[i][1] + '3a');
          g2.addColorStop(1, VT[i][0] + '2e');
          c.fillStyle = g2;
          c.globalAlpha = 1 - n * 1.8;
          Pt(c, g2, ['M', x - 22, FL - 96, 'L', x + 22, FL - 230, 'L', x + 168, FL + 70, 'L', x + 70, FL + 70, 'Z']);
          c.globalAlpha = 1;
        });
      // pia batismal, na entrada
      if (vis(130, 50)) {
        O(c, 130, FL + 3, 26, '#0000001c', 4);
        R(c, 122, FL - 34, 16, 34, 2, mix('#b9b3a6', '#4a5f66', n * 0.7));
        R(c, 116, FL - 6, 28, 6, 2, mix('#a39d90', '#3f545b', n * 0.7));
        Pt(c, mix('#cfc9bb', '#566b72', n * 0.7), [
          'M',
          106,
          FL - 52,
          'L',
          154,
          FL - 52,
          'Q',
          150,
          FL - 32,
          130,
          FL - 32,
          'Q',
          110,
          FL - 32,
          106,
          FL - 52,
          'Z',
        ]);
        O(c, 130, FL - 52, 24, mix('#e3ded2', '#6a7f86', n * 0.7), 4.6);
        O(c, 130, FL - 52, 19, mix('#9fd3da', '#35606a', n * 0.7), 3);
        R(c, 118, FL - 104, 24, 15, 1, mix('#8a7a4a', '#4a4a3a', n * 0.6));
        Ln(c, 1, '#f3e3b0', 122, FL - 99, 138, FL - 99);
        Ln(c, 1, '#f3e3b0', 122, FL - 95, 134, FL - 95);
      }
      // velário: fileiras de velas acesas
      if (vis(265, 60)) {
        O(c, 265, FL + 3, 30, '#0000001c', 4);
        for (const k of [-24, 22]) R(c, 265 + k, FL - 42, 3, 42, 1, '#2b2320');
        for (let j = 0; j < 2; j++) {
          R(c, 237, FL - 44 - j * 16, 56, 4, 1, '#2b2320');
          for (let i = 0; i < 6; i++) {
            const vx = 243 + i * 9 + j * 3,
              vy = FL - 44 - j * 16,
              ac = (i * 3 + j * 5) % 4 != 0 || (S.done.vela && i == 2 && j == 0);
            R(c, vx - 1.6, vy - 9, 3.2, 9, 1, '#fff6e6');
            if (ac) {
              O(c, vx, vy - 12 + Math.sin(T * 9 + i * 2 + j) * 0.5, 1.9, '#ffcf5a', 3);
              O(c, vx, vy - 11.4, 0.9, '#fff6d8', 1.6);
            }
          }
        }
        glow(265, FL - 56, 62, '#ffcf7a66', 0.5 + n * 0.5);
      }
      // bancos de madeira, em fila
      for (let i = 0; i < 6; i++) {
        const x = 330 + i * 46;
        if (!vis(x, 40)) continue;
        R(c, x + 24, FL - 38, 5, 38, [2, 2, 0, 0], me);
        R(c, x, FL - 20, 28, 5, 1, md);
        R(c, x + 1, FL - 15, 4, 15, 0, me);
        R(c, x + 24, FL - 42, 7, 4, 1, md);
        R(c, x + 6, FL - 6, 14, 3, 1, me);
      }
      // uma senhora quieta no banco da frente
      if (S.t > 400 && S.t < 1140 && vis(560, 50))
        person(c, 'beata', 574, FL + 6, 0.96, { f: 1, sit: 1, mood: 0, air: 1 });
      // presbitério: degraus, altar de toalha branca, castiçais, flores e a lâmpada do sacrário
      if (vis(715, 110)) {
        R(c, 632, FL - 10, 200, 10, [3, 0, 0, 0], mix('#e9e0cc', '#5a6f76', n * 0.7));
        R(c, 646, FL - 20, 200, 10, [3, 0, 0, 0], mix('#f3ecdc', '#667b82', n * 0.7));
        R(c, 648, FL - 20, 200, 3, 0, mix('#a51f2d', '#4a2030', n * 0.6));
        R(c, 676, FL - 60, 78, 40, 2, mix('#ffffff', '#9fb3ba', n * 0.7));
        R(c, 672, FL - 64, 86, 6, 2, mix('#ffffff', '#9fb3ba', n * 0.7));
        R(c, 676, FL - 34, 78, 4, 0, '#d9a93a');
        Ln(c, 2, '#d9a93a', 715, FL - 52, 715, FL - 40);
        Ln(c, 2, '#d9a93a', 710, FL - 48, 720, FL - 48);
        for (const k of [-30, 30]) {
          R(c, 715 + k - 1.6, FL - 86, 3.2, 22, 1, '#fff6e6');
          R(c, 715 + k - 5, FL - 66, 10, 3, 1, '#d9a93a');
          O(c, 715 + k, FL - 90 + Math.sin(T * 8 + k) * 0.5, 2.2, '#ffcf5a', 3.4);
          glow(715 + k, FL - 88, 26, '#ffcf7a55', 0.4 + n * 0.6);
        }
        for (const k of [-56, 56]) {
          R(c, 715 + k - 6, FL - 34, 12, 14, [1, 1, 4, 4], mix('#3c6fb0', '#243a52', n * 0.6));
          for (let i = 0; i < 5; i++)
            O(c, 715 + k - 8 + i * 4, FL - 40 - (i % 2) * 5, 3.6, ['#fff6e6', '#f6c62e', '#c2417a'][i % 3]);
        }
        Ln(c, 1, '#8a6a1c', 770, FL - 250, 770, FL - 150);
        O(c, 770, FL - 146, 4.6, '#d8432f');
        glow(770, FL - 146, 16, '#ff6a4d88', 0.6 + Math.sin(T * 2) * 0.2);
      }
      // poeira dançando na luz
      if (n < 0.5 && !calm)
        for (let i = 0; i < 14; i++) {
          const px = 250 + ((i * 97 + T * 6) % 430),
            py = FL - 200 + ((i * 53 + T * 9) % 190);
          if (vis(px, 4)) O(c, px, py, 1, '#fff8dc' + (i % 2 ? '88' : '55'));
        }
    },
    spots: [
      { x: 46, l: 'Sair', f: () => go('street', RUA.matriz) },
      { x: 130, l: 'Ver a pia batismal', f: () => matrizPia() },
      { x: 265, l: 'Acender uma vela', f: () => matrizVela() },
      { x: 430, l: 'Sentar um pouco', f: () => matrizBanco() },
      { x: 565, l: 'Olhar o vitral', h: -230, f: () => matrizVitral() },
    ],
  },
  // Casa da Cultura: a recepção da Marta, fotos antigas, a parede da exposição e a sala do futebol
  cultura: {
    w: 720,
    mus: 'cafe',
    draw() {
      room(720, '#f4e6c4', '#d9c79c', '#b98a5e');
      door(46, '#2d5f9a');
      win(118, 78, 50, 74);
      // faixa de boas-vindas
      R(c, 150, 34, 132, 26, 4, '#2d5f9a');
      txt('Casa da Cultura', 216, 52, 13, '#fff6e6');
      // a Marta, atrás do balcão, com o livro de visitas
      person(c, 'marta', 206, FL - 4, 1, { f: -1, arm: Math.sin(T * 0.7) > 0.8 });
      R(c, 150, FL - 50, 100, 50, [6, 6, 0, 0], '#8a5a3c');
      R(c, 146, FL - 54, 108, 7, 3, '#a5714a');
      R(c, 158, FL - 40, 84, 30, 3, '#7b4a2f');
      R(c, 166, FL - 62, 26, 8, 1, '#fff6e6');
      Ln(c, 1, '#2b232066', 179, FL - 62, 179, FL - 54);
      plant(270, FL, 0.9, 5);
      // fotos antigas, em sépia: o trem, a ponte e a Matriz
      const sp = '#d9c39a',
        st = '#7a5c3a';
      [296, 338, 380].forEach((x, i) => {
        R(c, x - 19, 92 - (i % 2) * 10, 38, 32, 2, '#5b3a2e');
        R(c, x - 16, 95 - (i % 2) * 10, 32, 26, 1, sp);
        const y = 118 - (i % 2) * 10;
        if (i == 0) {
          R(c, x - 11, y - 12, 16, 9, 1, st);
          R(c, x + 3, y - 16, 6, 13, 1, st);
          O(c, x - 7, y - 2, 3, st);
          O(c, x + 2, y - 2, 3, st);
          O(c, x - 9, y - 17, 3, '#b9a47c');
        } else if (i == 1) {
          Pt(c, 0, ['M', x - 14, y - 4, 'Q', x, y - 22, x + 14, y - 4], st, 2);
          Ln(c, 2, st, x - 15, y - 4, x + 15, y - 4);
        } else {
          R(c, x - 9, y - 12, 18, 11, 0, st);
          R(c, x - 3, y - 19, 6, 18, 0, st);
          Pt(c, st, ['M', x - 3.5, y - 19, 'L', x, y - 27, 'L', x + 3.5, y - 19, 'Z']);
        }
      });
      txt('Memória da cidade', 338, 142, 8.4, '#5b3a2e');
      // a parede da exposição: vazia, com ganchos, até a oficina do CAPS chegar
      R(c, 424, 66, 122, 84, 3, '#fffaf0');
      if (S.fe.expo) {
        const cs = ['#d8432f', '#3c6fb0', '#f6b93b', '#2f7d5b', '#c2417a', '#17908b'];
        for (let i = 0; i < 6; i++) {
          const x = 436 + (i % 3) * 37,
            y = 72 + Math.floor(i / 3) * 36;
          R(c, x - 2, y - 2, 30, 26, 1, '#2b2320');
          R(c, x, y, 26, 22, 0, mix(cs[i], '#ffffff', 0.25));
          if (i % 3 == 0) O(c, x + 13, y + 11, 6.5, cs[(i + 2) % 6]);
          else if (i % 3 == 1)
            Pt(c, cs[(i + 3) % 6], ['M', x + 3, y + 19, 'L', x + 13, y + 4, 'L', x + 23, y + 19, 'Z']);
          else for (let k = 0; k < 3; k++) R(c, x + 3 + k * 7, y + 4, 5, 14, 1, cs[(i + k + 1) % 6]);
          R(c, x + 6, y + 27, 14, 3, 0, '#e9e0cc');
        }
        txt('Oficina de arte · CAPS', 485, 62, 8.4, '#0f6b68');
      } else for (let i = 0; i < 6; i++) O(c, 449 + (i % 3) * 37, 82 + Math.floor(i / 3) * 36, 1.8, '#8d949c');
      // sala do futebol: a camisa 10, a bola de capotão e a taça, na vitrine
      R(c, 574, FL - 132, 92, 132, [6, 6, 0, 0], '#5b3a2e');
      R(c, 580, FL - 126, 80, 92, 3, '#dff3f5');
      Pt(c, '#f6c62e', [
        'M',
        603,
        FL - 112,
        'L',
        611,
        FL - 118,
        'L',
        629,
        FL - 118,
        'L',
        637,
        FL - 112,
        'L',
        643,
        FL - 100,
        'L',
        635,
        FL - 96,
        'L',
        633,
        FL - 76,
        'L',
        607,
        FL - 76,
        'L',
        605,
        FL - 96,
        'L',
        597,
        FL - 100,
        'Z',
      ]);
      Pt(c, 0, ['M', 613, FL - 118, 'Q', 620, FL - 111, 627, FL - 118], '#2f7d5b', 2.4);
      txt('10', 620, FL - 88, 13, '#2f7d5b');
      O(c, 600, FL - 46, 9, '#8a5a3c');
      Ln(c, 1, '#5b3a2e', 593, FL - 46, 607, FL - 46);
      Ln(c, 1, '#5b3a2e', 600, FL - 54, 600, FL - 38);
      R(c, 634, FL - 44, 6, 8, 0, '#d9a93a');
      Pt(c, '#e3b545', [
        'M',
        628,
        FL - 62,
        'L',
        646,
        FL - 62,
        'Q',
        646,
        FL - 46,
        637,
        FL - 44,
        'Q',
        628,
        FL - 46,
        628,
        FL - 62,
        'Z',
      ]);
      R(c, 630, FL - 37, 14, 3, 1, '#8a6a1c');
      R(c, 580, FL - 34, 80, 3, 0, '#ffffff99');
      R(c, 586, FL - 26, 68, 14, 2, '#8a7a4a');
      txt('Sala Terra do Rei', 620, FL - 16, 7.2, '#f3e3b0');
      Ln(c, 1.2, '#ffffff88', 586, FL - 120, 604, FL - 42);
    },
    luz: [
      [216, 90, 210, '#fff3d0'],
      [500, 90, 230, '#fff3d0'],
    ],
    spots: [
      { x: 46, l: 'Sair', f: () => go('street', RUA.cultura) },
      {
        x: 196,
        px: 206,
        l: 'Falar com a Marta',
        p: 'marta',
        ops: () => [{ t: 'Assinar o livro de visitas', f: () => culturaLivro() }],
      },
      { x: 338, l: 'Ver as fotos antigas', f: () => culturaFotos() },
      {
        x: 480,
        get l() {
          return S.fe.expo ? 'Ver a exposição do CAPS' : 'Olhar a parede vazia';
        },
        f: () => culturaParede(),
      },
      { x: 620, l: 'Ver a sala do futebol', f: () => culturaRei() },
    ],
  },
  boteco: {
    w: 700,
    mus: 'cafe',
    draw() {
      room(700, '#bfe0cf', '#f6efdc', '#a8442f', '#2f7d5b');
      // azulejo branco até meia parede, com um ou outro amarelo
      for (let i = -2; i < 48; i++)
        for (let j = 0; j < 4; j++) {
          Ln(c, 1, '#00000012', i * 15, FL - 62 + j * 15.5, i * 15 + 15, FL - 62 + j * 15.5);
          Ln(c, 1, '#00000012', i * 15, FL - 62 + j * 15.5, i * 15, FL - 46.5 + j * 15.5);
          if ((i * 7 + j * 5) % 11 == 0) R(c, i * 15 + 1, FL - 61 + j * 15.5, 13.4, 14, 1, '#f2c84b66');
        }
      door(46, '#8c9199', 'Rua');
      // folhinha, placa do fiado e flâmula
      R(c, 96, 76, 30, 40, 2, '#fff6e6');
      R(c, 96, 76, 30, 16, [2, 2, 0, 0], '#7fb8b0');
      O(c, 104, 86, 4, '#f6b93b');
      txt(String(((S.day % 28) + 1) | 0), 111, 111, 14, '#d8432f');
      R(c, 140, 62, 96, 26, 3, '#fff6e6');
      R(c, 140, 62, 96, 26, 3, '#00000010');
      txt('Fiado só amanhã', 188, 80, 10.5, '#d8432f');
      Pt(c, '#2f7d5b', ['M', 252, 60, 'L', 282, 60, 'L', 267, 96, 'Z']);
      O(c, 267, 71, 5, '#f6b93b');
      // prateleira de garrafas atrás do balcão
      R(c, 132, 112, 170, 4, 1, '#5b3a2e');
      for (let i = 0; i < 15; i++)
        R(
          c,
          136 + i * 11,
          92 + (i % 3) * 3,
          7,
          20 - (i % 3) * 3,
          [3, 3, 1, 1],
          ['#2f7d5b', '#8a4b1f', '#c9ced4', '#b5523a', '#e8cfa8'][i % 5],
        );
      R(c, 132, 146, 170, 4, 1, '#5b3a2e');
      for (let i = 0; i < 9; i++) R(c, 138 + i * 18, 134, 9, 12, [1, 1, 3, 3], '#ffffff88');
      person(c, 'russo', 236, FL - 6, 1, { arm: P.sit ? 0 : Math.sin(T * 0.6) > 0.5 });
      // balcão de azulejo com tampo de pedra, estufa de salgados e o vidro de ovo colorido
      R(c, 120, FL - 50, 196, 50, 3, '#f3ead8');
      for (let i = 0; i < 13; i++) Ln(c, 1, '#00000014', 120 + i * 15, FL - 50, 120 + i * 15, FL);
      for (let j = 1; j < 3; j++) Ln(c, 1, '#00000014', 120, FL - 50 + j * 17, 316, FL - 50 + j * 17);
      for (let i = 0; i < 13; i += 3) R(c, 121 + i * 15, FL - 33, 14, 16, 1, '#2f7d5b55');
      R(c, 114, FL - 56, 208, 8, 3, '#c9ced4');
      R(c, 114, FL - 50, 208, 2, 0, '#9aa0a8');
      R(c, 128, FL - 86, 58, 30, [5, 5, 1, 1], '#ffffffa8');
      R(c, 128, FL - 72, 58, 2, 0, '#c9ced4');
      for (let i = 0; i < 4; i++) {
        Pt(c, '#e0872c', ['M', 135 + i * 13, FL - 74, 'Q', 139 + i * 13, FL - 86, 143 + i * 13, FL - 74, 'Z']);
        O(c, 139 + i * 13, FL - 61, 4.4, i % 2 ? '#c57f2c' : '#d99a4a', 3.4);
      }
      R(c, 196, FL - 82, 20, 26, [6, 6, 2, 2], '#ffffff99');
      for (const [a, b, q] of [
        [202, -64, '#e0457a'],
        [210, -62, '#f6b93b'],
        [205, -72, '#e0457a'],
        [211, -73, '#8fe3d8'],
      ])
        O(c, a, FL + b, 4, q, 5);
      R(c, 194, FL - 86, 24, 5, 2, '#d8432f');
      R(c, 282, FL - 70, 22, 14, 2, '#5d6470');
      R(c, 285, FL - 78, 16, 9, 1, '#3a3d42');
      txt('Torresmo R$ 10', 218, FL - 20, 11.5, '#5b3a2e');
      // cervejeira e engradados
      R(c, 328, FL - 100, 58, 100, 4, '#e9eef0');
      R(c, 332, FL - 96, 50, 66, 3, '#2a3a44');
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++) {
          R(c, 336 + i * 9.4, FL - 92 + j * 21, 6, 17, [2.5, 2.5, 1, 1], '#6b3d1c');
          R(c, 336 + i * 9.4, FL - 84 + j * 21, 6, 5, 0, i % 2 ? '#f2c230' : '#fff6e6');
        }
      c.fillStyle = '#ffffff22';
      c.fillRect(332, FL - 96, 50, 66);
      R(c, 332, FL - 26, 50, 20, 2, '#3c6fb0');
      txt('Gelada', 357, FL - 12, 10.5, '#fff6e6');
      for (let j = 0; j < 3; j++) {
        R(c, 392, FL - 16 - j * 15, 26, 14, 2, j == 1 ? '#f2c230' : '#d8432f');
        Ln(c, 1, '#00000030', 393, FL - 9 - j * 15, 417, FL - 9 - j * 15);
      }
      for (let i = 0; i < 3; i++) O(c, 398 + i * 7, FL - 47, 2.4, '#6b3d1c');
      // relógio de parede, marcando a hora do jogo
      O(c, 356, 86, 17, '#5b3a2e');
      O(c, 356, 86, 14, '#fff6e6');
      {
        const hh = ((S.t / 60) % 12) * 0.5236,
          mm = (S.t % 60) * 0.10472;
        Ln(c, 2.2, '#2b2320', 356, 86, 356 + Math.sin(hh) * 7, 86 - Math.cos(hh) * 7);
        Ln(c, 1.4, '#2b2320', 356, 86, 356 + Math.sin(mm) * 11, 86 - Math.cos(mm) * 11);
        O(c, 356, 86, 1.6, '#d8432f');
      }
      // televisão de tubo no suporte: de noite tem jogo
      R(c, 482, 52, 8, 26, 1, '#5d6470');
      R(c, 446, 62, 80, 58, 7, '#3a3d42');
      const jogo = S.t >= 1140;
      R(c, 452, 68, 68, 46, 5, jogo ? '#3f9a6b' : '#3c6fb0');
      if (jogo) {
        Ln(c, 1, '#ffffff88', 486, 68, 486, 114);
        c.strokeStyle = '#ffffff88';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(486, 91, 8, 0, 7);
        c.stroke();
        for (let i = 0; i < 6; i++)
          O(
            c,
            458 + ((i * 17 + T * (6 + i)) % 56),
            74 + ((i * 11 + Math.sin(T + i) * 6 + 30) % 34),
            1.8,
            i % 2 ? '#fff6e6' : '#d8432f',
          );
        O(c, 486 + Math.sin(T * 1.3) * 26, 91 + Math.cos(T * 1.9) * 14, 1.8, '#fff');
      } else {
        O(c, 486, 86, 9, '#e8b793');
        R(c, 473, 95, 26, 19, [8, 8, 0, 0], '#2b2320');
        R(c, 452, 106, 68, 8, 0, '#d8432f');
      }
      c.fillStyle = '#ffffff18';
      c.fillRect(452, 68, 68, 14);
      // mesa do dominó, no fundo
      cadeiraBar(574);
      cadeiraBar(660, -1);
      person(c, 'ze', 582, FL - 4, 1, { sit: 1, f: 1, arm: Math.sin(T * 0.9) > 0.86, mood: 1 });
      person(c, 'p4', 652, FL - 4, 1, { sit: 1, f: -1, mood: 1 });
      mesaBar(617, { xi: 'x', gole: 1 });
      for (let i = 0; i < 5; i++) R(c, 618 + i * 6.4, FL - 54.5, 5.6, 3, 0.8, '#fffaf0');
      for (let i = 0; i < 5; i++) O(c, 620.8 + i * 6.4, FL - 53, 0.7, '#2b2320');
      xic(c, 604, FL - 58, 'cerveja');
      xic(c, 642, FL - 58, 'cerveja');
      // a mesa dele
      cadeiraBar(450);
      if (!P.sit) mesaBar(486, 0);
      // ventilador de teto e luz fria
      c.fillStyle = '#5d6470';
      c.fillRect(329, -900, 2, 900 + 26);
      O(c, 330, 28, 6, '#5d6470');
      for (let i = 0; i < 3; i++) {
        const a = (calm ? 0 : T * 5) + (i * Math.PI * 2) / 3,
          k = Math.cos(a);
        O(c, 330 + k * 22, 29 + Math.sin(a) * 3, Math.abs(k) * 20 + 3, '#8a6d55', 3.2);
      }
      for (const x of [190, 560]) {
        R(c, x - 36, 20, 72, 3, 1, '#9aa0a8');
        R(c, x - 34, 23, 68, 6, 3, '#f8fbfb');
        glow(x, 27, 34, '#f4fbfa66', 0.8);
      }
    },
    luz: [
      [190, 70, 230, '#f6ffe6'],
      [470, 70, 250, '#f6ffe6'],
    ],
    spots: [
      { x: 46, l: 'Sair', h: -166, f: () => go('street', RUA.boteco) },
      {
        x: 210,
        px: 236,
        l: 'Falar com o Russo',
        p: 'russo',
        ops: () => [{ t: 'O que tem pra hoje, Russo?', fala: 1, f: () => balcaoBar() }],
      },
      { x: 464, l: 'Sentar', f: () => sentar() },
      {
        x: 617,
        px: 582,
        py: -104,
        l: 'Falar com o Zé',
        p: 'ze',
        ops: () => [{ t: 'Falta um pra fechar a dupla?', fala: 1, f: () => domino() }],
      },
    ],
  },
  // Queens Pub: um porão comprido, escuro e de teto baixo. Da escada para o fundo: balcão com fita de luz azul e
  // banquetas, geladeira vermelha, fliperama, mesas de madeira junto à parede, sinuca, mesa de som e o palco de
  // cortina vermelha.
  bar: {
    w: 1240,
    // tem banda toda noite: o Trio Capivara muda de música a cada dia; na sexta de show, é a Fuzz da Serra
    get mus() {
      return showOn() ? 'r2' : ['r4', 'r1', 'r3'][S.day % 3];
    },
    draw() {
      const sh = showOn(),
        tur = turmaOn(),
        M = QUEENS.mesa,
        pulo = (i) => (calm ? 0 : Math.abs(Math.sin(T * 5.2 + i)) * 3);
      room(1240, '#302d36', '#25232b', '#3a3432', '#17161b');
      // teto baixo de laje, com vigas
      c.fillStyle = '#18171c';
      c.fillRect(-900, -900, 3040, 958);
      for (let i = -3; i < 13; i++) R(c, i * 112 + 30, 56, 16, 10, 0, '#111015');
      c.fillStyle = '#00000033';
      c.fillRect(-900, 58, 3040, 5);
      escadaPorao();
      // atrás do balcão: prateleira de garrafas, dois quadros e a geladeira vermelha
      R(c, 128, 110, 132, 4, 1, '#3a2a24');
      for (let i = 0; i < 12; i++)
        R(
          c,
          132 + i * 10.5,
          88 + (i % 3) * 3,
          7,
          22 - (i % 3) * 3,
          [3, 3, 1, 1],
          ['#17908b', '#f0921e', '#7a9a86', '#c2417a'][i % 4],
        );
      for (const [x, k] of [
        [136, '#f6b93b'],
        [166, '#8fe3d8'],
        [226, '#ff6a4d'],
      ]) {
        R(c, x, 122, 22, 28, 1, '#0e0d11');
        R(c, x + 2.5, 124.5, 17, 23, 0, k);
        O(c, x + 11, 136, 5, '#0e0d1166');
      }
      R(c, 264, FL - 130, 40, 76, 3, '#c8322c');
      R(c, 268, FL - 126, 32, 36, 2, '#6d1a18');
      for (let i = 0; i < 4; i++) R(c, 271 + i * 7, FL - 122, 4.5, 15, [2, 2, 1, 1], i % 2 ? '#f2c230' : '#6b3d1c');
      R(c, 299, FL - 112, 2, 22, 1, '#f1dcd8');
      person(c, 'cris', 196, FL - 6, 1, {});
      // balcão escuro, tampo de madeira e a fita de luz azul por baixo
      R(c, 118, FL - 50, 190, 50, 3, '#1d1b22');
      for (let i = 0; i < 7; i++) Ln(c, 1, '#ffffff0a', 130 + i * 27, FL - 46, 130 + i * 27, FL - 2);
      R(c, 112, FL - 57, 202, 8, 3, '#3a2420');
      R(c, 118, FL - 49, 190, 2.6, 1, '#55b4ff');
      glow(212, FL - 38, 120, '#3f8cff55', 0.9);
      for (const x of [142, 206, 262, 298]) banqueta(x);
      // fora das noites da turma, o Anthrax bebe a dele no balcão
      if (anthraxSo()) {
        person(c, 'anthrax', 262, FL - 9, 1, { sit: 1, f: -1, mood: 1 });
        xic(c, 244, FL - 64, 'cerveja');
      }
      // fliperama
      R(c, 314, FL - 104, 54, 104, [8, 8, 2, 2], '#0f6b68');
      R(c, 320, FL - 92, 42, 34, 3, '#0b1a20');
      for (let i = 0; i < 5; i++) O(c, 326 + i * 8, FL - 86 + ((T * 14 + i * 11) % 26), 1.6, '#ffd98a');
      c.fillStyle = '#8fe3d8';
      c.beginPath();
      c.moveTo(341, FL - 70);
      c.lineTo(337, FL - 62);
      c.lineTo(345, FL - 62);
      c.fill();
      R(c, 318, FL - 54, 46, 8, 2, '#f0921e');
      O(c, 330, FL - 58, 3, '#d8432f');
      O(c, 350, FL - 56, 2.5, '#fff');
      txt('METEORO', 341, FL - 96, 7, '#fff6e6');
      glow(341, FL - 76, 50, '#8fe3d844');
      // pilar com o extintor
      R(c, 398, 58, 18, FL - 58, 0, '#27252d');
      R(c, 400, FL - 124, 14, 11, 1, '#d8432f');
      R(c, 402, FL - 102, 10, 25, 3, '#d8432f');
      R(c, 405, FL - 108, 4, 7, 1, '#2b2320');
      Ln(c, 1.4, '#2b2320', 409, FL - 105, 414.5, FL - 97);
      // parede das mesas: arandelas, cartazes de bandas inventadas e o ar-condicionado
      for (const x of [452, 540, 628]) {
        R(c, x - 4, 108, 8, 12, 2, '#3a2a24');
        O(c, x, 107, 5, '#ffd98a');
        glow(x, 112, 48, '#ffcf7a66', 0.9);
      }
      for (const [x, k, a, b] of [
        [476, '#c2417a', 'FUZZ', 'da Serra'],
        [564, '#f6b93b', 'TRIO', 'Capivara'],
        [652, '#8fe3d8', 'PORÃO', '77'],
      ]) {
        R(c, x, 82, 40, 52, 1, '#0e0d11');
        R(c, x + 3, 85, 34, 46, 0, k);
        O(c, x + 20, 100, 9, '#0e0d1133');
        txt(a, x + 20, 119, 8.6, '#17161b');
        txt(b, x + 20, 128, 6.4, '#17161b');
      }
      R(c, 500, 66, 56, 15, 4, '#d9dde0');
      R(c, 504, 77, 48, 2, 1, '#9aa0a8');
      // luzes do teto: plafons azuis e cúpulas âmbar
      for (const [x, k] of [
        [330, '#ffa64d'],
        [470, '#4a9bff'],
        [610, '#ffa64d'],
        [820, '#4a9bff'],
      ]) {
        O(c, x, 61, 17, k, 4.4);
        glow(x, 66, 60, k + '55', 0.8);
      }
      // mesas de madeira escura
      // a mesa ao lado: terça senta o Pedrinho, quarta a Iara
      const viz = vizinhoQueens();
      cadeiraPub(432);
      cadeiraPub(476, -1);
      if (viz == 'pedrinho')
        person(c, 'pedrinho', 440, FL - 4, 1, { sit: 1, f: 1, mood: 1, arm: Math.sin(T * 0.8 + 2) > 0.85 });
      if (viz == 'iara') person(c, 'iara', 468, FL - 4, 1, { sit: 1, f: -1, mood: 1 });
      mesaPub(454);
      if (viz) xic(c, viz == 'pedrinho' ? 461 : 447, FL - 60, viz == 'pedrinho' ? 'cerveja' : 'guarana');
      // com ele sentado na ponta de cá, ou com a Day de pé atrás da mesa, os dois afastam um pouco as cadeiras
      const dq = tur && ondeDay() == 'queens',
        ab = (P.sit && P.sit.o == 'turma') || dq ? 12 : 0;
      cadeiraPub(M - 43 - ab);
      cadeiraPub(M + 43 + ab, -1);
      if (tur) {
        person(c, 'anthrax', M - 35 - ab, FL - 4, 1, { sit: 1, f: 1, mood: 1, arm: Math.sin(T * 0.7) > 0.8 });
        person(c, 'maryjene', M + 35 + ab, FL - 4, 1, { sit: 1, f: -1, mood: 1 });
        // sexta de show, a Day chega da aula e fica de pé atrás da mesa (dançando, ela sai para a frente: ver abaixo)
        if (dq && !(P.ato && P.ato.danca))
          person(c, 'day', dayQX(), FL - 7, 1, { f: 1, mood: 1, arm: Math.sin(T * 0.6 + 1) > 0.86 });
      }
      mesaPub(M);
      if (tur) {
        xic(c, M - 13, FL - 60, 'cerveja');
        xic(c, M + 3, FL - 60, 'cerveja');
        // a taça de gim da Maryjene
        Ln(c, 1.2, '#e8f0f2', M + 15, FL - 52, M + 15, FL - 58);
        O(c, M + 15, FL - 62, 4.6, '#e8f0f2aa', 4.2);
        O(c, M + 13.6, FL - 63, 1.5, '#f2e36a');
      } else {
        Pt(c, '#fff6e6', ['M', M - 8, FL - 52, 'L', M, FL - 61, 'L', M + 8, FL - 52, 'Z']);
        txt('turma', M, FL - 53.6, 4.6, '#2b2320');
      }
      // a dança: a Day sai de trás da mesa, vira para ele, levanta o braço e marca o compasso
      if (dq && P.ato && P.ato.danca)
        person(c, 'day', dayQX(), FL + 6 - Math.abs(Math.sin(T * 6.4)) * 3.4, 1, {
          f: Math.sign(S.x - dayQX()) || -1,
          mood: 1,
          arm: 1,
        });
      // sinuca: luminária verde, porta-tacos na parede e a mesa de pano verde
      const X = QUEENS.sinuca;
      Ln(c, 1.4, '#111015', X, 58, X, 94);
      Pt(c, '#1f6b4a', ['M', X - 26, 106, 'L', X + 26, 106, 'L', X + 16, 94, 'L', X - 16, 94, 'Z']);
      c.save();
      c.globalAlpha = 0.09;
      Pt(c, '#fff3c4', ['M', X - 22, 106, 'L', X + 22, 106, 'L', X + 60, FL - 50, 'L', X - 60, FL - 50, 'Z']);
      c.restore();
      R(c, X + 44, 116, 30, 4, 1, '#3a2a24');
      for (let i = 0; i < 3; i++) Ln(c, 1.7, '#d9b38a', X + 50 + i * 9, 120, X + 50 + i * 9, 196);
      R(c, X - 46, FL - 28, 9, 28, 1, '#2a1c18');
      R(c, X + 37, FL - 28, 9, 28, 1, '#2a1c18');
      R(c, X - 54, FL - 48, 108, 22, 4, '#5a2f24');
      R(c, X - 50, FL - 52, 100, 6.4, 2, '#2f8a5a');
      for (const d of [-52, 0, 52]) O(c, X + d, FL - 45, 3.6, '#111015');
      for (const [d, k] of [
        [-22, '#fff6e6'],
        [6, '#d8432f'],
        [14, '#f6b93b'],
        [27, '#2b2320'],
      ])
        O(c, X + d, FL - 54.6, 2.7, k);
      if (tur) {
        // o Kaikin, de pé com o taco, entre a mesa da turma e a sinuca
        Ln(c, 2, '#d9b38a', 650, FL - 1, 644, FL - 112);
        person(c, 'kaikin', 632, FL - 2, 1, { f: -1, mood: 1, arm: Math.sin(T * 0.9 + 2) > 0.82 });
      }
      // mesa de som, de frente para o palco, e a caixa pendurada
      R(c, 800, FL - 40, 4, 40, 1, '#2a2830');
      R(c, 852, FL - 40, 4, 40, 1, '#2a2830');
      R(c, 792, FL - 45, 72, 6, 1, '#1b1a1f');
      Pt(c, '#33313a', ['M', 796, FL - 45, 'L', 842, FL - 45, 'L', 839, FL - 60, 'L', 799, FL - 56, 'Z']);
      for (let i = 0; i < 8; i++) {
        O(c, 803 + i * 4.8, FL - 53.6 - i * 0.4, 1, ['#ff6a4d', '#8fe3d8', '#f6b93b'][i % 3]);
        Ln(c, 1, '#c9ced4', 803 + i * 4.8, FL - 47, 803 + i * 4.8, FL - 50.4 - (i % 3));
      }
      R(c, 845, FL - 60, 17, 14, 1, '#111015');
      R(c, 846.4, FL - 58.6, 14.2, 10.6, 0.5, '#8fb5ff');
      R(c, 866, 63, 26, 36, 3, '#17181b');
      O(c, 879, 75, 7, '#3a3d42');
      O(c, 879, 90, 5, '#3a3d42');
      // palco: cortina vermelha pregueada no fundo e na lateral
      R(c, 896, 58, 350, FL - 76, 0, '#8a1c2b');
      for (let i = 0; i < 39; i++)
        Ln(c, 2.6, i % 2 ? '#6d1220' : '#a8283a', 900 + i * 9, 62, 900 + i * 9 + Math.sin(i * 1.7) * 2, FL - 20);
      R(c, 896, 58, 13, FL - 76, 0, '#5a0f1b');
      R(c, 896, 58, 350, 13, 0, '#5a0f1b');
      trecho(440, () => {
        R(c, 460, FL - 18, 330, 18, 2, '#141317');
        R(c, 460, FL - 20, 330, 4, 1, '#2a2830');
        for (const x of [474, 740]) {
          R(c, x, FL - 74, 34, 55, 3, '#17181b');
          O(c, x + 17, FL - 58, 11, '#3a3d42');
          O(c, x + 17, FL - 34, 13, '#3a3d42');
        }
        // retornos na beira do palco
        for (const x of [538, 694])
          Pt(c, '#17181b', ['M', x - 13, FL - 20, 'L', x + 13, FL - 20, 'L', x + 9, FL - 31, 'L', x - 9, FL - 29, 'Z']);
        // a baterista (ou o baterista da Fuzz) marca o tempo com o braço
        person(c, sh ? 'bandaD' : 'capD', 652, FL - 24 - pulo(2) * 0.4, 0.95, {
          f: -1,
          arm: calm || Math.floor(T * (sh ? 6.6 : 5)) & 1,
          mood: 1,
        });
        O(c, 650, FL - 40, 19, '#d8432f');
        O(c, 650, FL - 40, 15, '#fff6e6');
        txt(sh ? 'FS' : 'TC', 650, FL - 35.4, 12.5, '#2b2320');
        for (const x of [624, 676]) O(c, x, FL - 52, 11, '#d8432f', 7);
        for (const x of [612, 690]) {
          Ln(c, 1.6, '#c9ced4', x, FL - 20, x, FL - 76);
          O(c, x, FL - 77, 13, '#f6b93b', 2.5);
        }
        Ln(c, 2, '#c9ced4', 560, FL - 20, 560, FL - 78);
        O(c, 561, FL - 81, 4, '#17181b');
        const hue = ['#ff6a4d', '#c45cff', '#4a9bff'];
        for (let i = 0; i < 3; i++) {
          const x = 520 + i * 90,
            a = Math.sin(T * 1.2 + i * 2) * 30;
          c.save();
          c.globalAlpha = (sh ? 0.24 : 0.19) + (calm ? 0 : Math.max(0, Math.sin(T * 5.2 + i * 2)) * (sh ? 0.14 : 0.09));
          c.fillStyle = hue[i];
          c.beginPath();
          c.moveTo(x - 4, 66);
          c.lineTo(x + 4, 66);
          c.lineTo(x + a + 46, FL - 20);
          c.lineTo(x + a - 46, FL - 20);
          c.fill();
          c.restore();
          R(c, x - 7, 58, 14, 13, 3, '#17181b');
        }
        if (sh) {
          // quem abre a noite depende do que ficou das sessões: o Caio, na primeira hora, e o Rafael no pandeiro
          const frente = brotou('caio', 7) && S.t < 1260 ? 'caio' : 'bandaV';
          if (brotou('banda', 3)) {
            const b = calm ? 0 : Math.sin(T * 7) * 3.4;
            person(c, 'rafael', 508, FL - 20 - pulo(3), 0.95, { f: -1, arm: 1, mood: 1 });
            O(c, 487, FL - 84 + b, 9, '#d99a4a');
            O(c, 487, FL - 84 + b, 6.4, '#fff6e6');
            for (let i = 0; i < 5; i++)
              O(c, 487 + Math.cos(i * 1.26 + T * 2) * 9, FL - 84 + b + Math.sin(i * 1.26 + T * 2) * 9, 1.5, '#c9ced4');
          }
          person(c, frente, 590, FL - 20 - pulo(0), 0.95, { f: -1, guit: 1, mood: 1 });
          person(c, 'bandaB', 716, FL - 20 - pulo(1), 0.95, { f: -1, guit: 1, mood: 1 });
          if (!calm && Math.random() < 0.06) part('nota', 520 + Math.random() * 200, FL - 96, 1, { s: 0.8 });
          // plateia colada no palco
          ['p1', 'p3', 'p2', 'p4'].forEach((k, i) =>
            person(c, k, 388 + i * 23, FL + 3 - pulo(i * 1.7), 0.97, {
              f: 1,
              arm: i % 2 == (Math.floor(T * 1.3) & 1),
              mood: 1,
            }),
          );
        } else {
          // nas outras noites, a banda da casa: guitarra e voz na frente, baixo do lado, e dois fregueses batendo o pé
          person(c, 'capV', 590, FL - 20 - pulo(0) * 0.5, 0.95, { f: -1, guit: 1, mood: 1 });
          person(c, 'capB', 716, FL - 20 - pulo(1) * 0.5, 0.95, { f: -1, guit: 1, mood: 1 });
          if (!calm && Math.random() < 0.035) part('nota', 520 + Math.random() * 200, FL - 96, 1, { s: 0.8 });
          ['p2', 'p4'].forEach((k, i) =>
            person(c, k, 372 + i * 68, FL + 3 - pulo(i * 1.7) * 0.3, 0.97, { f: 1, mood: 1 }),
          );
        }
      });
    },
    spots: [
      { x: 46, l: 'Subir para a rua', h: -166, f: () => go('avenida', AV.pub) },
      {
        x: 196,
        l: 'Falar com a Cris',
        p: 'cris',
        ops: () => [
          { t: 'O que tem pra beliscar?', fala: 1, f: () => petisco() },
          {
            t: 'Quem toca hoje?',
            fala: 1,
            f: () =>
              balao(
                pes('cris', 196),
                showOn()
                  ? 'Fuzz da Serra, uai. Escuta só o bumbo.'
                  : wd() == 4 && S.t < 1200
                    ? 'Agora é o Trio Capivara. Às oito entra a Fuzz da Serra.'
                    : [3, 5, 6].includes(wd())
                      ? 'O Trio Capivara, a banda da casa. E hoje o palco é aberto: quem subir, eles acompanham.'
                      : 'O Trio Capivara, a banda da casa. Toca toda noite, chova ou faça sol.',
              ),
          },
        ],
      },
      {
        x: 262,
        py: -108,
        l: 'Falar com o Anthrax',
        p: 'anthrax',
        if: () => anthraxSo(),
        ops: () => [
          {
            t: 'Hoje é só você no balcão?',
            fala: 1,
            f: () =>
              balao(
                pes('anthrax', 262, { y: -108 }),
                'A turma desce de quinta a sábado. Eu venho todo dia, que em casa é pior.',
              ),
          },
          { t: 'Do que você tá reclamando hoje?', fala: 1, f: () => reclama() },
          { t: 'Posso sentar aqui do lado?', fala: 1, f: () => sentaTurma() },
        ],
      },
      { x: 341, l: 'Jogar fliperama', f: () => arcade() },
      {
        x: QUEENS.mesa - 35,
        py: -104,
        l: 'Falar com o Anthrax',
        p: 'anthrax',
        if: () => turmaOn(),
        ops: () => [
          { t: 'Cabe mais um nessa mesa?', fala: 1, f: () => sentaTurma() },
          { t: 'Do que você tá reclamando hoje?', fala: 1, f: () => reclama() },
        ],
      },
      {
        x: QUEENS.mesa + 35,
        py: -100,
        l: 'Falar com a Maryjene',
        p: 'maryjene',
        if: () => turmaOn(),
        ops: () => [
          { t: 'Posso fazer um carinho neles?', fala: 1, f: () => gatosMary() },
          { t: 'Cabe mais um nessa mesa?', fala: 1, f: () => sentaTurma() },
        ],
      },
      {
        x: 632,
        l: 'Falar com o Kaikin',
        p: 'kaikin',
        if: () => turmaOn(),
        ops: () => [{ t: 'Bora uma sinuca?', fala: 1, sub: 'ficha: R$ 4', f: () => sinuca() }, ...convitesTurma()],
      },
      { x: QUEENS.sinuca, l: 'Jogar sinuca', f: () => sinuca() },
      {
        x: QUEENS.palco,
        get l() {
          return showOn()
            ? 'Assistir ao show'
            : [3, 5, 6].includes(wd()) && !S.done.pal
              ? 'Tocar no palco aberto'
              : 'Ouvir a banda';
        },
        f: () => palco(),
      },
    ],
  },
  // Pousada Bougainville: na rua do Téo, meia quadra antes da casa. Quem atende são o Vinci e a Sil;
  // quem manda é a Maya, a cadela preta, grande e magra.
  pousada: {
    w: POU.fim,
    mus: 'parque',
    draw() {
      const [n, L, V] = fundoCidade(1);
      cercaBambu(n, L, V);
      saoTome(n, L, V);
      if (vis(50, 170)) {
        muro(-14, 128, n, '');
        primaveraBranca(-10, FL - 64, 20, 10, n, 3);
        primaveraBranca(92, FL - 64, 22, 10, n, 5);
        portalPousada(POU.volta, n, 1);
      }
      chale(130, 236, n, { h: 114, th: 44, porta: 116, jan: [48, 188], luz: 1, recep: 1 });
      bananeira(398, 1.06, n);
      lanternaJardim(424, n);
      chale(448, 150, n, { porta: 60, jan: [112], num: '1', luz: S.day % 2 });
      chale(632, 150, n, {
        porta: 60,
        jan: [112],
        num: '2',
        luz: 1,
        // um hóspede lendo na varanda, de manhã e no fim da tarde
        meio: () =>
          (S.t < 660 || (S.t >= 960 && S.t < 1140)) &&
          person(c, 'p4', 742, FL - 16, 0.96, { sit: 1, f: -1, ler: 'livro', mood: 1, air: 1 }),
      });
      bananeira(800, 0.9, n);
      deckPousada(n);
      if (vis(1174, 110)) tree(1174, 1.1, n);
      lanternaJardim(1204, n);
      redeQuintal(n);
      if (vis(POU.vinci, 60)) person(c, 'vinci', POU.vinci, FL - 6, 1, { mood: 1, arm: Math.sin(T * 0.5) > 0.93 });
      if (vis(silX(), 60))
        person(c, 'sil', silX(), FL - 6, 1, { f: S.t < 630 ? 1 : -1, mood: 1, arm: Math.sin(T * 0.6 + 2) > 0.93 });
      if (!P.sit) mesa2(POU.mesa, '#fbf7ee', 0);
      if (fuzzNaPousada() && vis(FUZZX, 50)) gatoPreto(FUZZX, FL - 3, Math.abs(S.x - FUZZX) < 62);
      cadelaVive();
      if (cadelaFase() != 'rua' && vis(CAD.x, 60))
        cadela(CAD.x, FL - 3, CAD.f, {
          pose: CAD.pose,
          w: CAD.pose == 'anda' && CAD.mv ? CAD.w : undefined,
          feliz: CAD.feliz,
          zz: CAD.zz,
        });
    },
    spots: [
      { x: POU.volta, l: 'Sair para a rua', h: -168, f: () => go('street', RUA.pousada) },
      {
        x: POU.vinci,
        l: 'Falar com o Vinci',
        p: 'vinci',
        ops: () => [
          {
            t: 'Posso deitar na rede do quintal?',
            fala: 1,
            f: () =>
              balao(pes('vinci', POU.vinci), 'A rede é da casa, e vizinho é de casa. Só não ronca, que tem hóspede.'),
          },
        ],
      },
      {
        get x() {
          return silX();
        },
        l: 'Falar com a Sil',
        p: 'sil',
        ops: () =>
          S.t < 630
            ? [
                {
                  t: 'Tem café para quem não é hóspede?',
                  fala: 1,
                  f: () => balao(pes('sil', silX()), 'Para vizinho tem. Senta na mesa do deck, que eu levo.'),
                },
              ]
            : [
                ...(S.fe.rotok
                  ? [
                      {
                        t: 'E o roteiro, tem saído?',
                        fala: 1,
                        f: () =>
                          balao(
                            pes('sil', silX()),
                            hospedes()
                              ? `Tem. Agora mesmo tem hóspede ${ROTE[hospedes()].em}, com ele na mão.`
                              : 'Sai todo fim de semana. Já copiei de novo, de tanto que dobram.',
                          ),
                      },
                    ]
                  : []),
                ...(S.fe.fuzz
                  ? [
                      {
                        t: 'E o Fuzz, veio hoje?',
                        fala: 1,
                        f: () =>
                          balao(
                            pes('sil', silX()),
                            fuzzNaPousada()
                              ? 'Veio. Chega sozinho, deita no sol da Maya e some na quinta. Hóspede melhor não tem.'
                              : 'Hoje não. De quinta a sábado ele tem compromisso no Queens.',
                          ),
                      },
                    ]
                  : []),
              ],
      },
      // o gato preto no sol: durante a procura, dá para achar antes mesmo de perguntar na padaria
      {
        x: FUZZX,
        l: 'Olhar o gato preto',
        h: -40,
        if: () => S.mi.fuzz?.e == 1 && S.mi.fuzz.p == 0,
        f: () => achaFuzz(1),
      },
      {
        x: FUZZX,
        l: 'Fazer carinho no Fuzz',
        h: -40,
        solto: 1,
        if: () => fuzzNaPousada() && (S.fe.fuzz || S.mi.fuzz?.p == 2),
        f: () => carinhoFuzz(),
      },
      {
        get x() {
          return CAD.x;
        },
        l: 'Fazer carinho na Maya',
        h: -62,
        solto: 1,
        if: () => cadelaFase() != 'rua',
        f: () => carinhoCadela(),
      },
      { x: POU.mesa - 22, l: 'Sentar', if: () => S.t < 615, f: () => sentar() },
      { x: POU.rede, l: 'Deitar na rede', h: -96, f: () => rede() },
    ],
  },
  // Av. Rei Pelé: sai da rua de casa rumo ao Peró. No porão de um sobrado fica o Queens Pub.
  avenida: {
    w: AV.fim,
    mus: 'rua',
    draw() {
      const [n, L, V] = fundoCidade(1);
      chaoRua(n, L, V);
      // a esquina de volta para a rua de casa
      if (vis(AV.volta, 140)) {
        R(c, AV.volta + 40, FL - 118, 3, 114, 1, mix('#8d949c', '#2f5560', n));
        placaAzul(AV.volta + 41.5, FL - 122, 92, 'Av. Guarani', 10);
      }
      muro(150, 206, n, '#c2417a', 112);
      if (vis(392, 70)) tree(392, 0.92, n);
      if (vis(AV.pub, 200)) queensFachada(AV.pub, n);
      if (vis(742, 70)) tree(742, 1.02, n);
      muro(800, 180, n, '#f0921e', 60);
      if (vis(1040, 120)) {
        // oficina de bairro, de porta de aço baixada
        R(c, 990, FL - 128, 150, 128, 4, mix('#c9b38a', '#3a4a52', n * 0.8));
        R(c, 984, FL - 136, 162, 12, 3, mix('#3c6fb0', '#1c2f48', n * 0.5));
        R(c, 1004, FL - 96, 122, 96, 3, mix('#9aa0a8', '#2c4450', n * 0.8));
        for (let i = 0; i < 9; i++) Ln(c, 1.2, '#00000026', 1004, FL - 88 + i * 10, 1126, FL - 88 + i * 10);
        txt('Oficina do Tião', 1065, FL - 106, 10.5, '#2b2320');
      }
      for (const x of [300, 700, 1150]) if (vis(x)) poste(x, n);
      for (const q of povo.avenida) if (q.a && vis(q.x, 40)) andante(q, FL - 5, q.s * 0.98, 0, 1);
    },
    spots: [
      { x: AV.volta, l: 'Voltar para a rua de casa', h: -150, f: () => go('street', RUA.av) },
      {
        x: AV.pub,
        l: 'Descer para o Queens Pub',
        h: -150,
        f: () => entraQueens(),
      },
    ],
  },
};
function g_fone(x, y) {
  c.strokeStyle = '#f0921e';
  c.lineWidth = 2.6;
  c.beginPath();
  c.arc(x, y, 8, Math.PI, 0);
  c.stroke();
  R(c, x - 11, y - 2, 5, 9, 2, '#26242a');
  R(c, x + 6, y - 2, 5, 9, 2, '#26242a');
}
function guit(x, y, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  R(c, -3, -100, 6, 66, 1, '#d99a4a');
  R(c, -5, -114, 11, 16, [5, 2, 2, 2], '#17181b');
  c.fillStyle = '#d8432f';
  c.beginPath();
  c.moveTo(-6, -46);
  c.quadraticCurveTo(-20, -48, -15, -28);
  c.quadraticCurveTo(-20, -2, 0, 0);
  c.quadraticCurveTo(20, -2, 15, -28);
  c.quadraticCurveTo(18, -48, 7, -42);
  c.closePath();
  c.fill();
  R(c, -8, -30, 16, 18, 4, '#fff6e6');
  R(c, -5, -27, 10, 3, 1, '#17181b');
  R(c, -5, -19, 10, 3, 1, '#17181b');
  for (const q of [-1.2, 1.2]) Ln(c, 0.6, '#ffffffaa', q, -98, q, -14);
  c.restore();
}
function rain() {
  c.save();
  for (let i = 0; i < 70; i++) {
    const x = cam + ((((i * 53 + T * -60) % (vw + 40)) + vw + 40) % (vw + 40)) - 10,
      y = ((i * 91 + T * 560) % 900) - 500;
    Ln(c, 1, '#dff1f577', x, y, x - 3, y + 13);
  }
  c.restore();
}

/* gente na calçada e carros */
const gente = ['p1', 'p2', 'p3', 'p4', 'nair'].map((k, i) => ({
    k,
    x: 300 + i * 980,
    f: i % 2 ? 1 : -1,
    w: i,
    v: 48 + i * 7,
    a: 1,
  })),
  carros = [0, 1, 2, 3].map((i) => ({
    x: -600 + i * 1900,
    v: 200 + i * 16,
    t: i == 2 ? 1 : i == 3 ? 2 : 0,
    c: ['#3c6fb0', '#d8432f', '#0f6b68', '#f3ede2'][i],
  }));
// gente que passa no calçadão e na feira: cada um com seu passo, indo e voltando
const povo = {
  praca: ['p3', 'p1', 'recruta2', 'p4', 'kid', 'p2'].map((k, i) => ({
    k,
    i,
    x: i % 2 ? CALC.fim - 30 - ((i * 610) % (CALC.fim - 60)) : 30 + ((i * 610) % (CALC.fim - 60)),
    f: i % 2 ? -1 : 1,
    w: i,
    v: 22 + i * 7,
    s: i == 4 ? 0.64 : 0.96,
    min: 30,
    max: CALC.fim - 30,
    a: 1,
  })),
  avenida: ['p2', 'p4', 'p1'].map((k, i) => ({
    k,
    i,
    x: i % 2 ? AV.fim - 60 - i * 240 : 120 + i * 300,
    f: i % 2 ? -1 : 1,
    w: i,
    v: 24 + i * 7,
    s: 0.96,
    min: 30,
    max: AV.fim - 30,
    a: 1,
  })),
  feira: ['p3', 'kid', 'p2'].map((k, i) => ({
    k,
    i,
    x: i % 2 ? 1000 - ((i * 330) % 940) : 60 + ((i * 330) % 940),
    f: i % 2 ? -1 : 1,
    w: i,
    v: 24 + i * 8,
    s: i == 1 ? 0.64 : 0.95,
    min: 60,
    max: 1000,
    a: 1,
  })),
};
// quem parou para falar com o Téo: ajeita-se a um passo dele (tx) e fica; devolve se ainda está parado
function paradoComTeo(q, dt) {
  if (!(q.par > T)) {
    q.tx = null;
    q.ind = 0;
    return false;
  }
  const d = q.tx == null ? 0 : q.tx - q.x;
  q.ind = Math.abs(d) > 1 ? 1 : 0;
  if (q.ind) {
    q.x += Math.sign(d) * Math.min(Math.abs(d), 80 * dt);
    q.w += 80 * dt * 0.105;
  }
  return true;
}
// desenha quem passa: andando, ou parado e virado para o Téo enquanto os dois se falam
function andante(q, y, s, ch, mood) {
  const pr = q.par > T;
  const o = { f: pr ? q.vf || q.f : q.f, walk: q.w, mv: pr ? q.ind || 0 : 1, arm: pr && !q.ind ? 1 : 0, chuva: ch };
  if (pr || mood) o.mood = 1;
  person(c, q.k, q.x, y, s, o);
}
function vida(dt) {
  for (const q of gente) {
    q.a = q.k == 'nair' ? S.t > 1025 && S.t < 1140 && util() : S.t < 1320 || q.k == 'p2';
    // quem está de prosa com o Téo fica parado, virado para ele
    if (paradoComTeo(q, dt)) continue;
    // perto do Téo parado, quem passa diminui o passo: cidade pequena, todo mundo repara
    const dv = S.sc == 'street' && !P.r && !P.mv && Math.abs(q.x - S.x) < 70 ? 0.5 : 1;
    q.x += q.v * q.f * dt * dv;
    q.w += q.v * dt * 0.105 * dv;
    if (q.x > RUA.divisa - 60) q.f = -1;
    if (q.x < 20) q.f = 1;
  }
  for (const k of ['praca', 'feira', 'avenida'])
    if (S.sc == k)
      for (const q of povo[k]) {
        q.a = k == 'feira' || (S.t < (k == 'avenida' ? 1400 : 1320) && (q.i < 4 || S.done.fst));
        if (paradoComTeo(q, dt)) continue;
        const dv = !P.mv && Math.abs(q.x - S.x) < 70 ? 0.5 : 1;
        q.x += q.v * q.f * dt * dv;
        q.w += q.v * dt * 0.27 * dv;
        if (q.x > q.max) q.f = -1;
        if (q.x < q.min) q.f = 1;
      }
  for (const q of carros) {
    q.x += q.v * dt;
    if (q.x > RUA.fim + 500) {
      q.x = -700 - Math.random() * 1100;
    }
  }
}
// Trânsito na pista da frente, em proporção com a moto: carro com cerca de 200 de comprimento, ônibus com 420.
function carro(q, y = FL + 138, e = 1) {
  const n = nightK(S.t),
    // letreiro legível mesmo quando o veículo vem no sentido contrário
    letra = (s, x, yy, z, f) => {
      if (!q.inv) return txt(s, x, yy, z, f);
      c.save();
      c.translate(x, 0);
      c.scale(-1, 1);
      txt(s, 0, yy, z, f);
      c.restore();
    },
    vidro = n > 0.4 ? '#8fb0b0' : '#cfe6e2',
    luz = n > 0.4 ? '#ffe2a0' : '#cfe6e2',
    cor = mix(q.c, '#16303a', n * 0.45),
    esc = mix(cor, '#000000', 0.28),
    roda = (x, r) => {
      O(c, x, -r, r, '#1b1b1f');
      O(c, x, -r, r * 0.56, '#b9bfc6');
      O(c, x, -r, r * 0.2, '#5d646d');
      for (let i = 0; i < 5; i++) {
        const a = q.x / (r * 1.1) + i * 1.2566;
        Ln(c, 1.6, '#8d949c', x, -r, x + Math.cos(a) * r * 0.5, -r + Math.sin(a) * r * 0.5);
      }
    };
  c.save();
  c.translate(q.x, y);
  c.scale(q.inv ? -e : e, e);
  if (q.t == 1) {
    // ônibus
    O(c, 0, 2, 214, '#0003', 8);
    R(c, -210, -132, 420, 116, [14, 24, 8, 8], mix('#0f6b68', '#0c3a40', n * 0.6));
    R(c, -210, -62, 420, 13, 0, '#f6b93b');
    R(c, -210, -30, 420, 14, [0, 0, 8, 8], mix('#0b4f4d', '#082c30', n * 0.6));
    for (let i = 0; i < 8; i++) R(c, -196 + i * 44, -118, 38, 44, 5, luz);
    R(c, 160, -118, 40, 78, [5, 14, 4, 4], luz);
    R(c, 110, -116, 36, 86, 4, mix('#0b4f4d', '#082c30', n * 0.6));
    R(c, 114, -112, 13, 78, 2, luz);
    R(c, 129, -112, 13, 78, 2, luz);
    R(c, 44, -130, 104, 16, 4, '#1d1a1c');
    letra('CIRCULAR', 96, -117.5, 12, '#ffc55c');
    letra('Três Corações', -60, -52.2, 9.5, '#2b2320');
    R(c, 200, -52, 10, 12, 3, '#fff6d8');
    R(c, -210, -54, 6, 14, 2, '#d8432f');
    roda(-128, 21);
    roda(138, 21);
  } else if (q.t == 3) {
    // caminhão baú
    O(c, 0, 2, 152, '#0003', 8);
    R(c, -148, -128, 198, 108, 5, mix('#f3ede2', '#2a3a40', n * 0.5));
    for (let i = 1; i < 6; i++) Ln(c, 1.2, '#0000001a', -148 + i * 33, -126, -148 + i * 33, -22);
    R(c, -148, -34, 198, 14, [0, 0, 4, 4], esc);
    letra('CAFÉ DE MINAS', -49, -72, 15, mix('#3c6fb0', '#22384a', n * 0.5));
    Pt(c, cor, [
      'M',
      56,
      -20,
      'L',
      56,
      -98,
      'Q',
      56,
      -106,
      66,
      -106,
      'L',
      106,
      -106,
      'Q',
      130,
      -102,
      142,
      -68,
      'L',
      148,
      -46,
      'L',
      148,
      -20,
      'Z',
    ]);
    Pt(c, vidro, ['M', 102, -98, 'Q', 122, -94, 132, -68, 'L', 102, -68, 'Z']);
    Ln(c, 1.6, '#00000030', 96, -100, 96, -22);
    R(c, 138, -52, 10, 10, 3, '#fff6d8');
    R(c, -148, -54, 6, 14, 2, '#d8432f');
    roda(-100, 19);
    roda(-58, 19);
    roda(100, 19);
  } else if (q.t == 2) {
    // van de entregas
    O(c, 0, 2, 112, '#0003', 7);
    Pt(c, cor, [
      'M',
      -104,
      -18,
      'L',
      -104,
      -98,
      'Q',
      -104,
      -106,
      -96,
      -106,
      'L',
      40,
      -106,
      'Q',
      62,
      -104,
      78,
      -72,
      'Q',
      102,
      -66,
      104,
      -46,
      'L',
      104,
      -18,
      'Z',
    ]);
    Pt(c, vidro, ['M', 34, -96, 'Q', 52, -94, 66, -68, 'L', 34, -68, 'Z']);
    R(c, -96, -98, 122, 78, 4, esc + '55');
    Ln(c, 1.6, '#00000030', 28, -100, 28, -20);
    R(c, -92, -62, 110, 22, 4, '#fff6e6');
    letra('PÃO & CIA', -37, -46, 13, '#3c6fb0');
    R(c, 94, -52, 10, 10, 3, '#fff6d8');
    R(c, -104, -56, 6, 14, 2, '#d8432f');
    roda(-64, 18);
    roda(66, 18);
  } else {
    // carro de passeio
    O(c, 0, 2, 108, '#0003', 7);
    Pt(c, cor, [
      'M',
      -100,
      -20,
      'Q',
      -106,
      -46,
      -92,
      -49,
      'L',
      -64,
      -52,
      'Q',
      -44,
      -78,
      -16,
      -79,
      'L',
      22,
      -79,
      'Q',
      46,
      -76,
      62,
      -54,
      'Q',
      98,
      -50,
      103,
      -36,
      'L',
      104,
      -20,
      'Z',
    ]);
    Pt(c, esc, ['M', -100, -22, 'L', 104, -22, 'L', 104, -14, 'Q', 0, -10, -100, -14, 'Z']);
    Pt(c, vidro, ['M', -52, -53, 'Q', -38, -72, -16, -72, 'L', -3, -72, 'L', -3, -53, 'Z']);
    Pt(c, vidro, ['M', 4, -72, 'L', 20, -72, 'Q', 38, -70, 52, -53, 'L', 4, -53, 'Z']);
    Ln(c, 1.6, '#00000030', 0, -53, 0, -22);
    Ln(c, 1.6, '#00000030', -58, -50, -60, -24);
    R(c, 10, -46, 12, 3.5, 2, '#00000030');
    R(c, -40, -46, 12, 3.5, 2, '#00000030');
    R(c, 92, -44, 12, 9, 3, '#fff6d8');
    R(c, -103, -46, 7, 10, 2, '#d8432f');
    Pt(c, '#ffffff22', [
      'M',
      -60,
      -56,
      'Q',
      -42,
      -76,
      -16,
      -77,
      'L',
      20,
      -77,
      'Q',
      30,
      -76,
      38,
      -72,
      'L',
      -40,
      -70,
      'Z',
    ]);
    roda(-62, 17);
    roda(66, 17);
  }
  c.restore();
  if (n > 0.3)
    if (!q.par)
      glow(q.x + (q.inv ? -e : e) * (q.t == 1 ? 222 : q.t == 3 ? 158 : 112), y - 40 * e, 80 * e, '#fff1c088', n);
}

function relogio(x, y) {
  O(c, x, y, 15, '#2b2320');
  O(c, x, y, 12.6, '#fff6e6');
  const h = (S.t / 720) * 6.2832,
    m = (S.t / 60) * 6.2832;
  for (let i = 0; i < 12; i++) O(c, x + Math.sin(i * 0.5236) * 10.4, y - Math.cos(i * 0.5236) * 10.4, 0.8, '#2b2320');
  Ln(c, 2, '#2b2320', x, y, x + Math.sin(h) * 6, y - Math.cos(h) * 6);
  Ln(c, 1.4, '#2b2320', x, y, x + Math.sin(m) * 9, y - Math.cos(m) * 9);
  O(c, x, y, 1.4, '#d8432f');
}
function tapete(x, a, b) {
  c.save();
  c.translate(x, FL + 15);
  c.scale(1, 0.2);
  O(c, 0, 0, 64, a);
  O(c, 0, 0, 52, b);
  O(c, 0, 0, 45, a);
  O(c, 0, 0, 20, b);
  c.restore();
}
function bandeira(a, b, y) {
  const cs = ['#d8432f', '#0f6b68', '#fff6e6', '#c2417a', '#3c6fb0'];
  for (let x = a, i = 0; x < b; x += 20, i++) {
    const u = ((x - a) % 240) / 240,
      q = y + Math.sin(u * 3.1416) * 20,
      q2 = y + Math.sin(Math.min(1, u + 20 / 240) * 3.1416) * 20;
    Ln(c, 1, '#5b3a2e', x, q, x + 20, q2);
    Pt(c, cs[i % 5], [
      'M',
      x + 3,
      q + 1,
      'L',
      x + 17,
      q2 + 1,
      'L',
      x + 17,
      q2 + 17,
      'L',
      x + 10,
      (q + q2) / 2 + 11,
      'L',
      x + 3,
      q + 17,
      'Z',
    ]);
  }
}
function obras(x, y, n = 3) {
  const mo = (i, w, h, f) => {
    const X = x + i * 42,
      Y = y + (i % 2) * 9;
    R(c, X, Y, w, h, 2, '#7b4a2f');
    R(c, X + 2.5, Y + 2.5, w - 5, h - 5, 1, '#fff6e6');
    c.save();
    c.beginPath();
    c.rect(X + 2.5, Y + 2.5, w - 5, h - 5);
    c.clip();
    c.translate(X + w / 2, Y + h / 2);
    f();
    c.restore();
  };
  mo(0, 36, 44, () => {
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate(i * 0.785);
      O(c, 0, -8, 3.4, ['#d8432f', '#f6b93b', '#0f6b68', '#c2417a'][i % 4], 6.4);
      c.restore();
    }
    O(c, 0, 0, 3.4, '#2b2320');
  });
  n > 1 &&
    mo(1, 36, 44, () => {
      c.fillStyle = '#9ad1c9';
      c.fillRect(-20, -24, 40, 30);
      c.fillStyle = '#6b8f52';
      c.fillRect(-20, 6, 40, 20);
      R(c, -8, -4, 16, 12, 1, '#d8432f');
      Pt(c, '#5b3a2e', ['M', -11, -4, 'L', 0, -13, 'L', 11, -4, 'Z']);
      O(c, 11, -14, 4, '#f6b93b');
    });
  n > 2 &&
    mo(2, 36, 44, () => {
      O(c, 0, -2, 10, '#8f5b3c', 12);
      Pt(c, '#2b2320', ['M', -10, -2, 'C', -12, -20, 12, -20, 10, -2, 'Q', 0, -12, -10, -2, 'Z']);
      O(c, -4, 0, 1.2, '#2b2320');
      O(c, 4, 0, 1.2, '#2b2320');
      Pt(c, 0, ['M', -4, 5, 'Q', 0, 8, 4, 5], '#d8432f', 1.4);
    });
}
function violao(x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(0.1);
  O(c, 0, -14, 14, '#b8692c', 14);
  O(c, 0, -34, 10.4, '#b8692c', 10);
  R(c, -8, -34, 16, 14, 0, '#b8692c');
  O(c, 0, -15, 11.6, '#d99a4a', 11.6);
  O(c, 0, -34, 8, '#d99a4a', 7.6);
  R(c, -6, -34, 12, 14, 0, '#d99a4a');
  O(c, 0, -27, 4.4, '#3a2015');
  R(c, -6, -10, 12, 2.6, 1, '#3a2015');
  R(c, -2.2, -80, 4.4, 52, 1, '#3a2015');
  R(c, -4, -92, 8, 13, 2, '#5b3a2e');
  for (const q of [-1, 0, 1]) Ln(c, 0.4, '#fff6e6', q, -80, q, -9);
  c.restore();
}

/* trilha do mirante: relevo contínuo, a moto acompanha o terreno */
const EF = 6600,
  chao = (x) => {
    const k = cl(x / 500, 0, 1) * cl((EF - x) / 500, 0, 1);
    return 205 + k * (30 * Math.sin(x * 0.0062) + 17 * Math.sin(x * 0.0151 + 1) + 7 * Math.sin(x * 0.034));
  };
function drawTrilha(q) {
  const n = nightK(S.t),
    s = sky(S.t),
    L = cam - 20,
    V = vw + 40,
    sub = cl(q.x / EF, 0, 1);
  c.fillStyle = grad(-300, 260, s[0], s[1]);
  c.fillRect(L, -900, V, 1400);
  const sx = cam + vw * 0.72,
    sy = n > 0.5 ? 10 : 60;
  glow(sx, sy, 130, '#ffe9a866', 0.9);
  O(c, sx, sy, 25, n > 0.5 ? '#fff6e6' : '#fff3c4');
  // serra em camadas
  for (let l = 0; l < 4; l++) {
    const k = [0.92, 0.82, 0.66, 0.42][l],
      cor = [
        mix('#a9c9c4', '#1f5058', n),
        mix('#7fae9c', '#1a4850', n),
        mix('#5a9279', '#164246', n),
        mix('#3f7a58', '#12383a', n),
      ][l],
      b = [150, 172, 196, 222][l] + sub * 18;
    c.fillStyle = cor;
    c.beginPath();
    c.moveTo(L, 600);
    for (let x = L; x <= L + V + 14; x += 14) {
      const u = x - cam * k + l * 400,
        a = [62, 52, 34, 16][l];
      c.lineTo(
        x,
        b -
          a * (0.55 + 0.45 * Math.sin(u * 0.0075 + l)) -
          a * 0.45 * Math.sin(u * 0.019 + l * 2) -
          l * 2 * Math.sin(u * 0.06),
      );
    }
    c.lineTo(L + V + 14, 600);
    c.fill();
    if (l == 3)
      for (let i = Math.floor((L - cam * k) / 64) - 1; i * 64 + cam * k < L + V + 60; i++) {
        const x = i * 64 + cam * k,
          h = 44 + ((i * i * 31) % 34);
        const y = b - 6;
        Pt(c, mix('#2f6a49', '#0f3335', n), [
          'M',
          x,
          y - h,
          'L',
          x + 13,
          y - h * 0.55,
          'L',
          x + 7,
          y - h * 0.55,
          'L',
          x + 18,
          y + 8,
          'L',
          x - 18,
          y + 8,
          'L',
          x - 7,
          y - h * 0.55,
          'L',
          x - 13,
          y - h * 0.55,
          'Z',
        ]);
      }
  }
  // chão de terra
  c.fillStyle = mix('#6b9a4e', '#1a4238', n);
  c.beginPath();
  c.moveTo(L, 900);
  for (let x = L; x <= L + V + 8; x += 8) c.lineTo(x, chao(x) - 3);
  c.lineTo(L + V + 8, 900);
  c.fill();
  c.fillStyle = mix('#c98d57', '#4a4038', n);
  c.beginPath();
  c.moveTo(L, 900);
  for (let x = L; x <= L + V + 8; x += 8) c.lineTo(x, chao(x) + 2);
  c.lineTo(L + V + 8, 900);
  c.fill();
  c.fillStyle = mix('#a86f42', '#3a342f', n);
  c.beginPath();
  c.moveTo(L, 900);
  for (let x = L; x <= L + V + 8; x += 8) c.lineTo(x, chao(x) + 26);
  c.lineTo(L + V + 8, 900);
  c.fill();
  for (let i = Math.floor(L / 46); i * 46 < L + V; i++) {
    const x = i * 46;
    O(c, x, chao(x) + 38 + ((i * 37) % 120), 3 + ((i * 7) % 5), '#0000001c', 2 + ((i * 5) % 3));
  }
  for (let i = Math.floor(L / 20); i * 20 < L + V; i++) {
    const x = i * 20 + ((i * 13) % 9);
    Ln(
      c,
      1.7,
      mix('#5b8a40', '#17392f', n),
      x,
      chao(x) - 1,
      x - 2 + Math.sin(T * 2 + i) * 1.6,
      chao(x) - 7 - ((i * 7) % 6),
    );
  }
  for (let i = Math.floor(L / 150); i * 150 < L + V + 100; i++) {
    const x = i * 150 + 40;
    if (i % 5 == 2) {
      R(c, x, chao(x) - 34, 4, 34, 1, '#7b4a2f');
      R(c, x + 50, chao(x + 50) - 34, 4, 34, 1, '#7b4a2f');
      Ln(c, 3.4, '#8f5a3b', x - 8, chao(x) - 26, x + 62, chao(x + 50) - 26);
      Ln(c, 3.4, '#8f5a3b', x - 8, chao(x) - 14, x + 62, chao(x + 50) - 14);
    } else if (i % 5 == 4) {
      for (let k = 0; k < 5; k++) {
        const X = x + k * 9;
        Ln(c, 1.4, '#4f7a3a', X, chao(X), X + Math.sin(T * 1.6 + k) * 2, chao(X) - 15 - (k % 3) * 4);
        O(c, X + Math.sin(T * 1.6 + k) * 2, chao(X) - 17 - (k % 3) * 4, 3, ['#f6b93b', '#fff6e6', '#c2417a'][k % 3]);
      }
    }
  }
  for (const o of q.ob) {
    if (!vis(o.x, 60)) continue;
    const y = chao(o.x);
    if (o.t == 0) {
      O(c, o.x, y - 5, 14, '#7d7f86', 10);
      O(c, o.x - 4, y - 9, 6, '#9a9ca3', 3.6);
    } else if (o.t == 1) {
      O(c, o.x, y - 7, 9, '#7b4a2f');
      O(c, o.x, y - 7, 6.4, '#d99a4a');
      O(c, o.x, y - 7, 3.6, '#b8763a');
    } else O(c, o.x, y + 3, 30, mix('#8fc4cf', '#2a5a66', n), 4);
  }
  for (const o of q.no)
    if (!o.g && vis(o.x, 40)) {
      const y = o.y + Math.sin(T * 2.4 + o.i) * 4;
      glow(o.x, y, 24, '#ffd98a77');
      Ln(c, 2.6, '#fff6e6', o.x + 4, y + 4, o.x + 4, y - 12, o.x + 13, y - 9);
      O(c, o.x, y + 5, 5.4, '#f0921e', 4.2);
    }
  // chegada
  const E = EF - 150,
    ey = chao(E);
  R(c, E - 30, ey - 6, 150, 10, 2, '#7b4a2f');
  for (let i = 0; i < 5; i++) R(c, E - 28 + i * 35, ey - 34, 4, 32, 1, '#5b3a2e');
  R(c, E - 32, ey - 36, 154, 5, 2, '#5b3a2e');
  R(c, E - 70, ey - 90, 5, 90, 1, '#5b3a2e');
  R(c, E - 104, ey - 108, 74, 24, 4, '#0f6b68');
  txt('Mirante', E - 67, ey - 91, 13, '#fff6e6');
  const y = q.y,
    a = q.a;
  c.save();
  c.translate(q.x, y);
  c.rotate(a);
  moto(c, 0, 2, 1, q.x / 13, 1);
  person(c, 'teo', -9, -13.5, 0.95, { sit: 1, ride: 1, arm: 'bar', helm: 1, mood: 1 });
  c.restore();
  for (const f of q.fx) {
    c.globalAlpha = cl(f.l * 1.6, 0, 0.8);
    O(c, f.x, f.y, f.r || 3, f.c || '#e0b98c');
  }
  c.globalAlpha = 1;
}

/* padaria e café: cadeira, mesa e janela para a rua */
function cadeira(x, f = 1) {
  c.save();
  c.translate(x, 0);
  c.scale(f, 1);
  R(c, -14, FL - 31, 30, 6, 2, '#7b4a2f');
  R(c, -15, FL - 68, 5, 68, 2, '#5b3a2e');
  R(c, 10, FL - 26, 4, 26, 1, '#5b3a2e');
  R(c, -14, FL - 62, 3, 24, 1, '#8f5a3b');
  c.restore();
}
function mesa2(x, cor, st) {
  R(c, x - 6, FL - 46, 7, 46, 1, '#5b3a2e');
  R(c, x - 18, FL - 4, 31, 4, 2, '#5b3a2e');
  R(c, x - 28, FL - 51, 54, 6, 3, cor);
  R(c, x - 28, FL - 46, 54, 2, 1, '#00000022');
  if (!st) return;
  const m = st.pe == 'media' || S.sc != 'cafe' ? 'media' : 'verde';
  if (!st.gole) {
    O(c, x + 8, FL - 51.5, 10, m == 'media' ? '#ffffff' : '#6d8a78', 2.4);
    xic(c, x + 8, FL - 59, m);
    for (let i = 0; i < 2; i++)
      O(c, x + 6 + i * 4 + Math.sin(T * 1.5 + i) * 1.5, FL - 70 - ((T * 9 + i * 8) % 16), 2, '#ffffff77');
  }
  if (st.com) {
    O(c, x - 12, FL - 51.5, 11, '#fff', 2.4);
    st.com == 'queijo'
      ? [-16, -9, -12].forEach((q, i) => O(c, x + q, FL - 55 - (i == 2 ? 4 : 0), 4, '#e8bd72', 3.4))
      : R(c, x - 20, FL - 57, 16, 5, 2, '#d99a4a');
  }
}
function janelao(x, y, w, h) {
  const s = sky(S.t),
    n = nightK(S.t);
  R(c, x - 6, y - 6, w + 12, h + 12, 5, '#3c6fb0');
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = grad(y, y + h, s[0], s[1]);
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 5; i++) {
    const q = 40 + ((i * 29) % 34);
    c.fillStyle = mix('#d99a7c', '#1b4c56', n);
    c.fillRect(x + i * 34 - 6, y + h - q - 18, 31, q);
    for (let k = 0; k < 4; k++)
      R(
        c,
        x + i * 34 + 1 + (k % 2) * 12,
        y + h - q - 10 + ((k / 2) | 0) * 14,
        7,
        8,
        0,
        n > 0.4 && (i + k) % 2 ? '#ffd98a' : '#ffffff44',
      );
  }
  c.fillStyle = mix('#d9c3a3', '#2f5a60', n);
  c.fillRect(x, y + h - 20, w, 20);
  for (let i = 0; i < 3; i++) {
    const k = ['p1', 'p3', 'p4'][i],
      v = (i % 2 ? -1 : 1) * (13 + i * 4),
      X = x + ((((T * v + i * 77) % (w + 60)) + w + 60) % (w + 60)) - 30;
    person(c, k, X, y + h - 3, 0.62, { f: v > 0 ? 1 : -1, mv: 1, walk: T * 5 + i, chuva: chuva() });
  }
  if (chuva())
    for (let i = 0; i < 22; i++) {
      const X = x + ((i * 41) % w),
        Y = y + ((T * 150 + i * 37) % h);
      Ln(c, 1, '#ffffff88', X, Y, X - 2, Y + 9);
    }
  c.fillStyle = '#ffffff18';
  c.beginPath();
  c.moveTo(x + 20, y);
  c.lineTo(x + 52, y);
  c.lineTo(x + 8, y + h);
  c.lineTo(x - 24, y + h);
  c.fill();
  c.restore();
  R(c, x + w / 2 - 2, y, 4, h, 0, '#3c6fb0');
  R(c, x - 10, y + h + 4, w + 20, 6, 2, '#3c6fb0');
}
