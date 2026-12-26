// Materiais e peças do cenário: reboco, vidro, madeira, piso em perspectiva, folhagem, nuvem, asfalto e móveis.
// Tudo desenha no canvas do mundo (c). n é a noite, de 0 (dia) a 1 (noite fechada).
'use strict';
const { frio: esfria, luz: aclara, V: Tr } = CORPO;
// sorteio repetível: a mesma semente dá sempre o mesmo desenho
const sorte = (i, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const noite = (cor, n, k = 0.6, esc = '#24414b') => (n > 0.01 ? mix(cor, esc, n * k) : cor);

/* ---------- texturas: azulejos pequenos repetidos por cima da cor ---------- */
const TEX = {};
function textura(nome) {
  let p = TEX[nome];
  if (p) return p;
  const s = document.createElement('canvas');
  s.width = s.height = 192;
  const g = s.getContext('2d'),
    W = 192;
  if (nome == 'reboco')
    for (let i = 0; i < 900; i++) {
      const r = 0.35 + sorte(i, 3) * 0.8;
      g.fillStyle =
        i % 2 ? `rgba(255,250,235,${0.04 + sorte(i, 4) * 0.07})` : `rgba(40,25,20,${0.015 + sorte(i, 5) * 0.04})`;
      g.beginPath();
      g.ellipse(sorte(i, 1) * W, sorte(i, 2) * W, r * (1.4 + sorte(i, 7)), r, sorte(i, 6) * 3, 0, 7);
      g.fill();
    }
  if (nome == 'asfalto')
    for (let i = 0; i < 1500; i++) {
      g.fillStyle =
        i % 3 ? `rgba(20,22,30,${0.06 + sorte(i, 5) * 0.12})` : `rgba(255,255,255,${0.03 + sorte(i, 4) * 0.08})`;
      const r = 0.5 + sorte(i, 3) * 1;
      g.fillRect(sorte(i, 1) * W, sorte(i, 2) * W, r * 1.6, r);
    }
  if (nome == 'pedra')
    for (let i = 0; i < 500; i++) {
      g.fillStyle =
        i % 2 ? `rgba(60,45,35,${0.03 + sorte(i, 5) * 0.07})` : `rgba(255,255,255,${0.05 + sorte(i, 4) * 0.1})`;
      const r = 0.6 + sorte(i, 3) * 1.5;
      g.fillRect(sorte(i, 1) * W, sorte(i, 2) * W, r * 1.5, r);
    }
  if (nome == 'grama')
    for (let i = 0; i < 700; i++) {
      const x = sorte(i, 1) * W,
        y = sorte(i, 2) * W;
      g.strokeStyle =
        i % 2 ? `rgba(20,60,30,${0.1 + sorte(i, 5) * 0.12})` : `rgba(230,255,170,${0.08 + sorte(i, 4) * 0.1})`;
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (sorte(i, 6) - 0.5) * 3, y - 3 - sorte(i, 7) * 3);
      g.stroke();
    }
  p = TEX[nome] = c.createPattern(s, 'repeat');
  return p;
}
function cobre(nome, x, y, w, h, a = 1) {
  c.save();
  if (a != 1) c.globalAlpha = a;
  c.fillStyle = textura(nome);
  // a textura acompanha o objeto, em meia escala, para não aparecer grão grosso
  c.translate(x, y);
  c.scale(0.5, 0.5);
  c.fillRect(0, 0, w * 2, h * 2);
  c.restore();
}

/* ---------- parede de rua: cor, textura, luz de cima, sombra na base e na quina ---------- */
function parede(x, y, w, h, cor, n = 0, o = {}) {
  const k = o.crua ? cor : noite(cor, n, o.k ?? 0.6);
  R(c, x, y, w, h, o.r ?? 2, k);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  if (!o.lisa) cobre('reboco', x, y, w, h);
  c.fillStyle = grad(y, y + h, '#fff4dc24', '#2a141830');
  c.fillRect(x, y, w, h);
  const q = c.createLinearGradient(x, 0, x + w, 0);
  q.addColorStop(0, '#fff4dc1c');
  q.addColorStop(0.2, '#00000000');
  q.addColorStop(0.86, '#00000000');
  q.addColorStop(1, '#1a102026');
  c.fillStyle = q;
  c.fillRect(x, y, w, h);
  // sombra do beiral e umidade perto do chão
  if (o.beiral !== 0) {
    c.fillStyle = grad(y, y + (o.beiral || 12), '#1a102052', '#1a102000');
    c.fillRect(x, y, w, o.beiral || 12);
  }
  if (o.barra) {
    c.fillStyle = noite(o.barra, n, o.k ?? 0.6);
    c.fillRect(x, y + h - (o.bh || 20), w, o.bh || 20);
    c.fillStyle = '#ffffff2e';
    c.fillRect(x, y + h - (o.bh || 20), w, 1);
  }
  c.fillStyle = grad(y + h - 16, y + h, '#1a102000', '#1a102033');
  c.fillRect(x, y + h - 16, w, 16);
  c.restore();
}
// sombra no chão, rente à base de uma construção
function pousa(x, w, y = FL) {
  c.fillStyle = grad(y, y + 9, '#1a10204a', '#1a102000');
  c.fillRect(x - 2, y, w + 6, 9);
}

/* ---------- vidro e janela ---------- */
// vidro: reflexo do céu de dia; de noite, luz quente e cortina. ace: 0 apagado, 1 aceso
function vidro(x, y, w, h, r, ace, n, i = 0) {
  const s = sky(S.t);
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  if (ace) {
    c.fillStyle = grad(y, y + h, '#ffe9b0', '#f0b25e');
    c.fillRect(x, y, w, h);
    c.fillStyle = '#fff6da66';
    c.beginPath();
    c.ellipse(x + w * 0.55, y + h * 0.18, w * 0.5, h * 0.3, 0, 0, 7);
    c.fill();
  } else {
    c.fillStyle = grad(y, y + h, mix(s[0], '#38566a', 0.5), mix(s[1], '#4d6f7d', 0.42));
    c.fillRect(x, y, w, h);
    // interior escuro embaixo
    c.fillStyle = grad(y + h * 0.35, y + h, '#16243000', '#162430a0');
    c.fillRect(x, y, w, h);
  }
  // cortina de um lado ou dos dois
  if (i >= 0) {
    const m = Math.floor(sorte(i, 8) * 4),
      cc = ace ? '#d9925a' : noite('#efe6d6', n, 0.7),
      cw = w * (0.2 + sorte(i, 9) * 0.12);
    if (m != 3)
      for (const d of m == 0 ? [0, 1] : m == 1 ? [0] : [1]) {
        const X = d ? x + w - cw : x;
        c.globalAlpha = ace ? 0.75 : 0.62;
        c.fillStyle = cc;
        c.fillRect(X, y, cw, h);
        c.globalAlpha = 0.25;
        for (let q = 1; q < 4; q++) Ln(c, 0.7, '#4a2c20', X + (cw * q) / 4, y, X + (cw * q) / 4, y + h);
        c.globalAlpha = 1;
      }
  }
  // reflexo na diagonal e sombra da moldura no alto
  c.fillStyle = ace ? '#ffffff14' : '#ffffff30';
  c.beginPath();
  c.moveTo(x + w * 0.52, y);
  c.lineTo(x + w * 0.8, y);
  c.lineTo(x + w * 0.34, y + h);
  c.lineTo(x + w * 0.06, y + h);
  c.fill();
  c.fillStyle = grad(y, y + 4, '#1018205c', '#10182000');
  c.fillRect(x, y, w, 4);
  c.restore();
}
// janela de fachada completa: moldura, vidro, folhas e peitoril
function janela(x, y, w, h, n, o = {}) {
  const mo = noite(o.mol || '#fff6e6', n, 0.6),
    ms = esfria(mo, 0.22),
    b = o.b ?? 2.6,
    rr = o.arco ? [w / 2 + b, w / 2 + b, 1, 1] : [1.6, 1.6, 1, 1],
    ri = o.arco ? [w / 2, w / 2, 0, 0] : 0.6;
  if (o.veneziana) {
    // folhas de veneziana abertas dos dois lados
    const fw = w * 0.42,
      vc = noite(o.veneziana, n, 0.55);
    for (const X of [x - b - fw, x + w + b]) {
      R(c, X, y, fw, h, 1, vc);
      for (let i = 0; i < h / 3.4 - 1; i++)
        Ln(c, 0.7, esfria(vc, 0.3), X + 1.4, y + 2.6 + i * 3.4, X + fw - 1.4, y + 2.6 + i * 3.4);
    }
  }
  R(c, x - b, y - b, w + 2 * b, h + 2 * b, rr, mo);
  c.fillStyle = ms;
  c.fillRect(x + w, y + (o.arco ? w / 2 : 0), b, h - (o.arco ? w / 2 : 0));
  vidro(x, y, w, h, ri, o.ace, n, o.i ?? Math.round(x * 7 + y));
  if (o.folhas !== 0) {
    c.fillStyle = noite(o.cx || o.mol || '#fff6e6', n, 0.6);
    c.fillRect(x + w / 2 - 0.9, y, 1.8, h);
    if (o.trav) c.fillRect(x, y + h * o.trav - 0.8, w, 1.6);
  }
  if (o.grade) for (let i = 1; i < 6; i++) Ln(c, 0.9, '#2b2b31cc', x + (w * i) / 6, y, x + (w * i) / 6, y + h);
  if (o.peit !== 0) {
    R(c, x - b - 2.4, y + h + b - 0.6, w + 2 * b + 4.8, 3.6, 1, mo);
    c.fillStyle = '#1a102030';
    c.fillRect(x - b - 1, y + h + b + 3, w + 2 * b + 2, 2.2);
  }
  if (o.flor) {
    const fy = y + h + b;
    R(c, x - b, fy - 1, w + 2 * b, 6, 1.4, noite('#7a4630', n));
    for (let i = 0; i < w / 4.4; i++) {
      O(c, x + 1 + i * 4.4, fy - 2.4 - sorte(i, x) * 2, 3, noite(i % 2 ? '#3f8a55' : '#58a868', n));
      if (i % 2 == 0) O(c, x + 2 + i * 4.4, fy - 4.6 - sorte(i, x) * 2, 1.7, noite(o.flor, n));
    }
  }
}

/* ---------- letreiro de loja, com espessura e sombra na parede ---------- */
function letreiro(x, y, w, h, cor, s, z, tc, n = 0, o = {}) {
  R(c, x - w / 2 + 1, y + 2, w, h + 1.4, 3, '#1a10204d');
  R(c, x - w / 2, y, w, h, 3, cor);
  c.fillStyle = grad(y, y + h, '#ffffff22', '#00000024');
  c.fillRect(x - w / 2 + 2, y + 1, w - 4, h - 2);
  c.strokeStyle = o.bd || '#ffffff2e';
  c.lineWidth = 0.9;
  c.beginPath();
  c.roundRect(x - w / 2 + 2, y + 2, w - 4, h - 4, 2);
  c.stroke();
  txt(s, x, y + h / 2 + z * 0.35, z, tc);
}
// toldo listrado com caimento, dobras e a sombra que ele faz na parede
function toldo(x, y, w, h, cor, n = 0, cor2 = '#fff6e6') {
  const k = Math.max(4, Math.round(w / 13)),
    a = noite(cor, n, 0.45, '#1c2530'),
    b = noite(cor2, n, 0.45, '#1c2530');
  c.fillStyle = grad(y + h, y + h + 14, '#1a102040', '#1a102000');
  c.fillRect(x, y + h, w, 14);
  for (let i = 0; i < k; i++) {
    const x0 = x + (w * i) / k,
      ww = w / k;
    c.fillStyle = i % 2 ? b : a;
    c.beginPath();
    c.roundRect(x0, y, ww + 0.3, h, [0, 0, ww * 0.5, ww * 0.5]);
    c.fill();
  }
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = grad(y, y + h, '#ffffff33', '#1a10203a');
  c.fillRect(x, y, w, h);
  c.restore();
  R(c, x - 2, y - 2.4, w + 4, 3.6, 1.4, esfria(a, 0.2));
}

/* ---------- porta ---------- */
function door(x, col, sign) {
  // porta já aberta no desenho da cena: só a placa
  if (c.eh3 && !['street', 'avenida', 'praca', 'feira'].includes(S.sc)) sign = 0; // por dentro, a porta já diz o que é
  if (col.length > 7) return void (sign && letreiro(x, FL - 142, 78, 20, '#2b2320', sign, 13, '#fff6e6'));
  const n = nightK(S.t),
    dentro = !['street', 'avenida', 'praca', 'feira'].includes(S.sc),
    cor = dentro ? col : noite(col, n, 0.4),
    e = esfria(cor, 0.26),
    a = aclara(cor, 0.14),
    mo = dentro ? '#fff6e6' : noite('#fff6e6', n, 0.5);
  R(c, x - 29, FL - 116, 58, 116, [5, 5, 0, 0], mo);
  R(c, x - 29, FL - 116, 2.2, 116, [5, 0, 0, 0], '#ffffff55');
  R(c, x - 24, FL - 111, 48, 111, [3, 3, 0, 0], '#1a1018');
  R(c, x - 22.6, FL - 109.6, 45.2, 109.6, [2, 2, 0, 0], cor);
  // almofadas em relevo e o vidro de cima
  vidro(x - 15, FL - 101, 30, 33, 2, !dentro && n > 0.4, n, -1);
  c.strokeStyle = e;
  c.lineWidth = 1.6;
  c.strokeRect(x - 15.8, FL - 101.8, 31.6, 34.6);
  c.fillStyle = e;
  c.fillRect(x - 0.8, FL - 101, 1.6, 33);
  for (const [y, h] of [
    [58, 24],
    [29, 21],
  ])
    for (const q of [-16, 1.6]) {
      R(c, x + q, FL - y, 14.4, h, 1, e);
      R(c, x + q + 1.4, FL - y + 1.4, 11.6, h - 2.8, 0.8, a);
      R(c, x + q + 2.8, FL - y + 2.8, 10.2, h - 4.2, 0.6, cor);
    }
  // sombra do batente, maçaneta e soleira
  c.fillStyle = grad(FL - 111, FL - 100, '#1018205c', '#10182000');
  c.fillRect(x - 24, FL - 111, 48, 11);
  R(c, x + 15.4, FL - 66, 4.4, 11, 2, '#b98a2c');
  O(c, x + 17.4, FL - 62, 2.5, '#f3ce72');
  O(c, x + 16.8, FL - 62.8, 0.8, '#fff6d8');
  R(c, x - 27, FL - 3, 54, 4, 1, dentro ? '#b8ad98' : noite('#cfc4ae', n, 0.5));
  if (sign) letreiro(x, FL - 142, 78, 20, '#2b2320', sign, 13, '#fff6e6', n);
}

/* ---------- interiores ---------- */
// piso em perspectiva: as juntas abrem para a frente a partir do meio da tela
function chaoSala(w, cor, tipo = 'taco') {
  const L = cam - 30,
    V = vw + 60,
    cx = cam + vw / 2,
    y0 = FL,
    H = 420,
    kk = (y) => 1 + (y - y0) * 0.0082,
    leva = (x, y) => cx + (x - cx) * kk(y);
  c.fillStyle = cor;
  c.fillRect(L, y0, V, 900);
  const esc = esfria(cor, 0.34),
    cl1 = aclara(cor, 0.1);
  // fiadas: cada uma mais alta que a de trás
  const ys = [y0];
  for (let h = tipo == 'cimento' ? 40 : 9; ys[ys.length - 1] < y0 + H; h *= 1.3) ys.push(ys[ys.length - 1] + h);
  const passo = tipo == 'ladrilho' ? 24 : tipo == 'cimento' ? 150 : 15,
    meia = V / 2 + 40;
  if (tipo == 'taco' || tipo == 'tabua') {
    // tábuas correndo para o fundo, cada uma num tom, com emendas desencontradas e veio
    const i0 = Math.floor((cx - meia) / passo),
      i1 = Math.ceil((cx + meia) / passo);
    for (let i = i0; i < i1; i++) {
      const t = sorte(i, 21);
      c.fillStyle = t < 0.34 ? '#1a10201a' : t > 0.72 ? '#ffe9c21a' : '#00000000';
      if (t < 0.34 || t > 0.72) {
        c.beginPath();
        c.moveTo(i * passo, y0);
        c.lineTo((i + 1) * passo, y0);
        c.lineTo(leva((i + 1) * passo, y0 + H), y0 + H);
        c.lineTo(leva(i * passo, y0 + H), y0 + H);
        c.fill();
      }
    }
    c.strokeStyle = esc + '88';
    c.lineWidth = 1;
    c.beginPath();
    for (let i = i0; i <= i1; i++) {
      c.moveTo(i * passo, y0);
      c.lineTo(leva(i * passo, y0 + H), y0 + H);
      for (let q = 0; q < 2; q++) {
        const y = y0 + 8 + ((sorte(i, 30 + q) + q) / 2) * 200,
          a = leva(i * passo, y),
          b = leva((i + 1) * passo, y);
        c.moveTo(a, y);
        c.lineTo(b, y);
      }
    }
    c.stroke();
    c.strokeStyle = esc + '30';
    c.lineWidth = 0.8;
    c.beginPath();
    for (let i = i0; i < i1; i++) {
      const u = (i + 0.3 + sorte(i, 40) * 0.4) * passo,
        a = y0 + sorte(i, 41) * 60;
      c.moveTo(leva(u, a), a);
      c.quadraticCurveTo(leva(u + 1.6, a + 30), a + 30, leva(u, a + 70), a + 70);
    }
    c.stroke();
  } else if (tipo == 'ladrilho') {
    const i0 = Math.floor((cx - meia) / passo),
      i1 = Math.ceil((cx + meia) / passo);
    for (let r = 0; r < ys.length - 1; r++) {
      const ya = ys[r],
        yb = ys[r + 1];
      for (let i = i0; i < i1; i++) {
        const t = sorte(i + r * 57, 50);
        if (t < 0.42) continue;
        c.fillStyle = t > 0.78 ? '#fff2d61c' : '#1a102012';
        c.beginPath();
        c.moveTo(leva(i * passo, ya), ya);
        c.lineTo(leva((i + 1) * passo, ya), ya);
        c.lineTo(leva((i + 1) * passo, yb), yb);
        c.lineTo(leva(i * passo, yb), yb);
        c.fill();
      }
    }
    c.strokeStyle = esc + '7a';
    c.lineWidth = 1.1;
    c.beginPath();
    for (let i = i0; i <= i1; i++) {
      c.moveTo(i * passo, y0);
      c.lineTo(leva(i * passo, y0 + H), y0 + H);
    }
    for (const y of ys) {
      c.moveTo(L, y);
      c.lineTo(L + V, y);
    }
    c.stroke();
    c.strokeStyle = '#ffffff1c';
    c.lineWidth = 0.8;
    c.beginPath();
    for (const y of ys) {
      c.moveTo(L, y + 1.2);
      c.lineTo(L + V, y + 1.2);
    }
    c.stroke();
  } else {
    // cimento queimado: manchas largas e juntas espaçadas
    for (let i = Math.floor(L / 90); i * 90 < L + V; i++)
      O(
        c,
        i * 90 + sorte(i, 60) * 60,
        y0 + 20 + sorte(i, 61) * 80,
        40 + sorte(i, 62) * 40,
        i % 2 ? '#ffffff08' : '#00000014',
        9,
      );
    c.strokeStyle = esc + '66';
    c.lineWidth = 1;
    c.beginPath();
    for (let i = Math.floor((cx - meia) / passo); i * passo < cx + meia; i++) {
      c.moveTo(i * passo, y0);
      c.lineTo(leva(i * passo, y0 + H), y0 + H);
    }
    for (const y of ys.slice(1)) {
      c.moveTo(L, y);
      c.lineTo(L + V, y);
    }
    c.stroke();
  }
  // encontro com a parede no escuro, claridade no meio e a frente caindo na sombra
  c.fillStyle = grad(y0, y0 + 12, '#1a102066', '#1a102000');
  c.fillRect(L, y0, V, 12);
  c.fillStyle = grad(y0 + 10, y0 + 110, cl1 + '00', cl1 + '30');
  c.fillRect(L, y0 + 10, V, 100);
  c.fillStyle = grad(y0 + 100, y0 + 300, '#1a102000', '#1a10204d');
  c.fillRect(L, y0 + 100, V, 800);
}
// sala: parede pintada, barrado, friso, rodapé e piso
function room(w, wall, base, floor, tr = '#fff6e6', tipo) {
  // a parede vai em faixas guardadas; acima delas, só a cor e a penumbra do teto
  if (-KY / KZ < FL - 400) {
    c.fillStyle = wall;
    c.fillRect(cam - 30, -900, vw + 60, 751);
    c.fillStyle = grad(-260, FL - 40, '#1a102052', '#1a102000');
    c.fillRect(cam - 30, -900, vw + 60, 751);
  }
  faixas('sala' + wall + base + tr, FL - 400, 402, 0, (a, l) => paredeSala(a - 4, l + 8, wall, base, tr));
  chaoSala(w, floor, tipo);
}
function paredeSala(L, V, wall, base, tr) {
  c.fillStyle = wall;
  c.fillRect(L, -900, V, FL + 900);
  cobre('reboco', Math.floor(L / 96) * 96, FL - 480, V + 192, 480, parseInt(wall.slice(1, 3), 16) < 90 ? 0.25 : 0.7);
  c.fillStyle = grad(-260, FL - 40, '#1a102052', '#1a102000');
  c.fillRect(L, -900, V, FL + 860);
  // barrado com friso e sombra embaixo dele
  c.fillStyle = base;
  c.fillRect(L, FL - 62, V, 62);
  c.fillStyle = grad(FL - 61, FL - 52, '#1a10203d', '#1a102000');
  c.fillRect(L, FL - 61, V, 9);
  c.fillStyle = grad(FL - 40, FL, '#1a102000', '#1a102038');
  c.fillRect(L, FL - 40, V, 40);
  c.fillStyle = tr;
  c.fillRect(L, FL - 65.5, V, 4.6);
  c.fillStyle = '#ffffff66';
  c.fillRect(L, FL - 65.5, V, 1);
  c.fillStyle = '#1a10203d';
  c.fillRect(L, FL - 61.4, V, 1.2);
  // rodapé
  const rd = esfria(tr, 0.12);
  c.fillStyle = rd;
  c.fillRect(L, FL - 7.4, V, 7.4);
  c.fillStyle = '#ffffff55';
  c.fillRect(L, FL - 7.4, V, 0.9);
  c.fillStyle = '#1a10204d';
  c.fillRect(L, FL - 1, V, 1.6);
}
function win(x, y, w, h, fr = '#fff6e6') {
  const s = sky(S.t),
    n = nightK(S.t),
    fs = esfria(fr, 0.2);
  // vão na parede, moldura com espessura e a paisagem lá fora
  R(c, x - 7, y - 6, w + 15, h + 13, 3, '#1a10202e');
  R(c, x - 6, y - 6, w + 12, h + 12, 2, fr);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = grad(y, y + h, s[0], s[1]);
  c.fillRect(x, y, w, h);
  O(c, x + w * 0.2, y + h * 0.98, w * 0.5, noite('#8fbb94', n, 0.8, '#134448'), h * 0.34);
  O(c, x + w * 0.85, y + h * 1.02, w * 0.5, noite('#7aab84', n, 0.8, '#12403f'), h * 0.42);
  for (let i = 0; i < 4; i++) {
    const q = 11 + ((i * 37) % 17),
      X = x + (i * w) / 4,
      cor = noite(['#d9a184', '#e6c79a', '#c98468', '#e0b48f'][i], n, 0.85, '#16414b');
    c.fillStyle = cor;
    c.fillRect(X, y + h - q, w / 4 - 1.4, q);
    if (i % 2)
      Pt(c, noite('#b5523a', n, 0.8, '#3a2c34'), [
        'M',
        X - 1,
        y + h - q,
        'L',
        X + w / 8,
        y + h - q - 5,
        'L',
        X + w / 4,
        y + h - q,
        'Z',
      ]);
    for (let k = 0; k < 2; k++)
      R(c, X + 3 + k * 6, y + h - q + 3.4, 3, 3.6, 0, n > 0.4 && (i + k) % 2 ? '#ffd98a' : '#3f606c88');
  }
  if (chuva())
    for (let i = 0; i < 9; i++) {
      const X = x + (i * w) / 9 + 3,
        Y = y + ((T * 70 + i * 23) % (h - 8));
      Ln(c, 1, '#ffffff77', X, Y, X - 1, Y + 7);
    }
  c.fillStyle = '#ffffff24';
  c.beginPath();
  c.moveTo(x + w * 0.5, y);
  c.lineTo(x + w * 0.74, y);
  c.lineTo(x + w * 0.3, y + h);
  c.lineTo(x + w * 0.06, y + h);
  c.fill();
  c.fillStyle = grad(y, y + 6, '#10182055', '#10182000');
  c.fillRect(x, y, w, 6);
  c.restore();
  c.fillStyle = fr;
  c.fillRect(x + w / 2 - 2, y, 4, h);
  c.fillRect(x, y + h * 0.42 - 1.4, w, 2.8);
  c.fillStyle = fs;
  c.fillRect(x + w / 2 + 1, y, 1, h);
  c.fillRect(x, y + h * 0.42 + 0.8, w, 0.8);
  c.fillRect(x + w, y, 1.4, h);
  // peitoril com sombra
  R(c, x - 10, y + h + 5, w + 20, 5, 1.4, fr);
  c.fillStyle = grad(y + h + 10, y + h + 18, '#1a102038', '#1a102000');
  c.fillRect(x - 8, y + h + 10, w + 16, 8);
  if (n < 0.9 && !chuva() && !c.eh3) {
    // sol entrando: a mancha de luz desce pela parede e se quebra no chão
    c.save();
    c.globalAlpha = 0.17 * (1 - n);
    c.fillStyle = '#fff0b8';
    c.beginPath();
    c.moveTo(x + 16, FL);
    c.lineTo(x + w + 10, FL);
    c.lineTo(x + w + 62, FL + 34);
    c.lineTo(x + 46, FL + 34);
    c.fill();
    c.globalAlpha = 0.09 * (1 - n);
    c.beginPath();
    c.moveTo(x, y + h + 10);
    c.lineTo(x + w, y + h + 10);
    c.lineTo(x + w + 10, FL);
    c.lineTo(x + 16, FL);
    c.fill();
    c.restore();
  }
}
function lamp(x, y, on, col = '#d8432f') {
  if (!c.eh3) {
    c.fillStyle = '#2b2320';
    c.fillRect(x - 0.7, -900, 1.4, 900 + y - 4);
  }
  R(c, x - 3, y - 6, 6, 7, 1.4, '#2b2320');
  const e = esfria(col, 0.28);
  Pt(c, e, [
    'M',
    x - 16,
    y + 15,
    'Q',
    x - 15,
    y + 1,
    x - 4,
    y - 1,
    'L',
    x + 4,
    y - 1,
    'Q',
    x + 15,
    y + 1,
    x + 16,
    y + 15,
    'Z',
  ]);
  Pt(c, col, [
    'M',
    x - 16,
    y + 15,
    'Q',
    x - 15,
    y + 1,
    x - 4,
    y - 1,
    'L',
    x + 1,
    y - 1,
    'Q',
    x + 6,
    y + 4,
    x + 6,
    y + 15,
    'Z',
  ]);
  Pt(c, '#ffffff40', [
    'M',
    x - 12,
    y + 12,
    'Q',
    x - 11,
    y + 4,
    x - 5,
    y + 1.6,
    'Q',
    x - 8.6,
    y + 6,
    x - 8.6,
    y + 12.6,
    'Z',
  ]);
  O(c, x, y + 15, 16, '#ffeec2', 2.2);
  O(c, x, y + 17, 4.2, '#fffbe6', 3.6);
  glow(x, y + 20, 120, '#ffcf7a55', on);
}
function plant(x, y, s = 1, lv = 5) {
  const sw = Math.sin(T + x) * 2;
  O(c, x, y + 0.6, 16 * s, '#1a102033', 3);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  [-0.15, 0.3, -0.6, 0.75, -1.1, 1.15].slice(0, 1 + lv).forEach((a, i) => {
    c.save();
    c.translate(0, -18);
    c.rotate(a * 0.8 + sw * 0.012);
    const k = i % 2 ? '#2f7d5b' : '#3f9a6b';
    Tr(c, esfria(k, 0.2), 'M 0 0 Q -7 -12 -5 -26 Q -2 -34 0 -37 Q 3 -32 5 -25 Q 6 -12 0 0 Z');
    Tr(c, k, 'M 0 0 Q -6 -12 -4.4 -26 Q -2 -33 0 -36 Q 0 -18 0 0 Z');
    Tr(
      c,
      0,
      'M 0 -2 L 0 -33 M 0 -12 L -3.6 -17 M 0 -20 L -3.4 -25 M 0 -14 L 3.8 -19 M 0 -22 L 3.4 -27',
      '#ffffff3d',
      0.7,
    );
    c.restore();
  });
  Tr(c, '#b5492f', 'M -12 -19 L 12 -19 L 9.4 0 L -9.4 0 Z');
  Tr(c, '#c8553d', 'M -12 -19 L 3 -19 L 2 0 L -9.4 0 Z');
  Tr(c, '#ffffff33', 'M -9.6 -15 L -7 -15 L -6 -2 L -7.8 -2 Z');
  R(c, -14, -23, 28, 6, 1.6, '#dd6b4f');
  R(c, -14, -23, 28, 1.6, 1, '#f09a80');
  R(c, -12, -17, 24, 2, 0, '#1a102038');
  c.restore();
}
function tapete(x, a, b) {
  c.save();
  c.translate(x, FL + 17);
  c.scale(1, 0.2);
  O(c, 1, 7, 67, '#1a102040');
  O(c, 0, 0, 66, esfria(a, 0.2));
  O(c, 0, -3, 65, a);
  O(c, 0, -3, 54, b);
  O(c, 0, -3, 47, a);
  O(c, 0, -3, 23, b);
  O(c, 0, -3, 17, a);
  c.strokeStyle = '#ffffff3d';
  c.lineWidth = 2;
  c.setLineDash([5, 6]);
  for (const r of [60, 35]) {
    c.beginPath();
    c.arc(0, -3, r, 0, 7);
    c.stroke();
  }
  c.setLineDash([]);
  c.restore();
}
function cadeira(x, f = 1) {
  O(c, x, FL + 0.6, 19, '#1a10202e', 3);
  c.save();
  c.translate(x, 0);
  c.scale(f, 1);
  // pernas de trás, assento com espessura e encosto de ripas
  R(c, -9, FL - 27, 3, 27, 1, '#4a2c20');
  R(c, 13, FL - 27, 3, 27, 1, '#4a2c20');
  R(c, -15, FL - 70, 4.6, 70, 2, '#6b4030');
  R(c, -15, FL - 70, 1.6, 70, 1, '#8f5a3b');
  R(c, 9.6, FL - 28, 4, 28, 1, '#6b4030');
  if (!c.eh3) R(c, -11, FL - 66, 4, 4, 1, '#8f5a3b');
  if (!c.eh3) R(c, -11, FL - 56, 4, 4, 1, '#8f5a3b');
  if (!c.eh3) R(c, -11, FL - 46, 4, 4, 1, '#8f5a3b');
  R(c, -14, FL - 33, 31, 4, 1.6, '#96603d');
  R(c, -14, FL - 30, 31, 3.4, 1.4, '#6b4030');
  R(c, -12, FL - 12, 24, 2, 1, '#5b3a2e');
  c.restore();
}
function mesa2(x, cor, st) {
  O(c, x, FL + 0.6, 26, '#1a102030', 3.4);
  R(c, x - 5, FL - 46, 7, 44, 1, '#5b3a2e');
  R(c, x - 5, FL - 46, 2.4, 44, 1, '#7d5340');
  if (c.eh3) {
    R(c, x - 17, FL - 4, 31, 4, 1.4, '#4a2c20');
    R(c, x - 10, FL - 8, 17, 5, 1.4, '#5b3a2e');
  } else
    Pt(c, '#5b3a2e', [
      'M',
      x - 19,
      FL,
      'Q',
      x - 8,
      FL - 3,
      x - 5,
      FL - 8,
      'L',
      x + 2,
      FL - 8,
      'Q',
      x + 5,
      FL - 3,
      x + 16,
      FL,
      'Z',
    ]);
  R(c, x - 29, FL - 51.6, 56, 4, 2, aclara(cor, 0.12));
  R(c, x - 29, FL - 48.6, 56, 3.4, 1.6, esfria(cor, 0.16));
  R(c, x - 24, FL - 45.4, 46, 2.4, 1, '#1a102040');
  if (!st) return;
  const m = st.pe == 'media' || S.sc != 'cafe' ? 'media' : 'verde';
  if (!st.gole) {
    O(c, x + 8, FL - 51.8, 10, m == 'media' ? '#ffffff' : '#6d8a78', 2.4);
    xic(c, x + 8, FL - 59, m);
    for (let i = 0; i < 2; i++)
      O(c, x + 6 + i * 4 + Math.sin(T * 1.5 + i) * 1.5, FL - 70 - ((T * 9 + i * 8) % 16), 2, '#ffffff77');
  }
  if (st.com) {
    O(c, x - 12, FL - 51.8, 11, '#fff', 2.4);
    st.com == 'queijo'
      ? [-16, -9, -12].forEach((q, i) => {
          O(c, x + q, FL - 55 - (i == 2 ? 4 : 0), 4, '#d9a552', 3.4);
          O(c, x + q - 0.6, FL - 56 - (i == 2 ? 4 : 0), 2.6, '#f2cf8c', 1.8);
        })
      : (R(c, x - 20, FL - 57.4, 16, 5.6, 2.4, '#c98a3e'), R(c, x - 19, FL - 57.4, 14, 2, 1.4, '#e6b06a'));
  }
}

/* ---------- folhagem: copa em massas de folha, com luz de um lado e sombra do outro ---------- */
const VERDE = [
  ['#23592f', '#34753a', '#549848', '#a3cc74'],
  ['#3a6328', '#558234', '#83a946', '#c8d77c'],
  ['#245038', '#356c48', '#548c5a', '#9dbf86'],
];
const faixaN = (n) => Math.round(n * 5) / 5;
function massa(g, bolas, tom, n, s = 0) {
  const P = VERDE[tom % VERDE.length].map((k) => noite(k, n, 0.86, '#0f3436'));
  const folha = (x, y, r, k, q) => {
    g.save();
    g.translate(x, y);
    g.rotate(q);
    g.fillStyle = k;
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.5, 0, 0, 7);
    g.fill();
    g.restore();
  };
  for (const [x, y, r] of bolas) O(g, x, y, r, P[0]);
  // borda recortada: folhas saindo do contorno
  bolas.forEach(([x, y, r], b) => {
    const m = Math.round(r * 1.3);
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.283 + sorte(i, b + s),
        d = r * (0.92 + sorte(i, b + s + 5) * 0.14);
      folha(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.4 + sorte(i, b + 9) * 1.6, P[0], a + sorte(i, 3) * 2);
    }
  });
  bolas.forEach(([x, y, r]) => O(g, x - r * 0.12, y - r * 0.16, r * 0.84, P[1]));
  bolas.forEach(([x, y, r], b) => {
    const m = Math.round(r * r * 0.12);
    for (let i = 0; i < m; i++) {
      const a = sorte(i, b * 7 + s + 11) * 6.283,
        d = Math.sqrt(sorte(i, b * 7 + s + 12)) * r * 0.86,
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d,
        l = (X - x) * 0.5 + (Y - y) * 0.9; // quanto mais para cima e para a esquerda, mais claro
      folha(
        X,
        Y,
        2 + sorte(i, 13) * 1.5,
        l < -r * 0.32 ? P[3] : l < r * 0.1 ? P[2] : P[l > r * 0.45 ? 0 : 1],
        sorte(i, 14) * 3.1,
      );
    }
  });
}
const tree = (x, s, n, sd = 0) => arvore(x, FL, s, n, sd);
function arvore(x, y, s, n, sd = 0) {
  const q = faixaN(n),
    t = Math.abs(Math.round(x * 0.37 + sd)) % 3,
    sw = Math.sin(T * 0.9 + x) * 0.012;
  O(c, x + 4, y + 1, 26 * s, '#1a10202b', 4 * s);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  CORPO.guarda(c, 'tronco' + q + t, -26, -84, 52, 86, (g) => {
    const a = noite('#6b4636', q, 0.8, '#16292c'),
      b = noite('#8a6047', q, 0.8, '#1d3638'),
      e = noite('#4a2c22', q, 0.8, '#10201f');
    Tr(
      g,
      a,
      'M -5 0 Q -9 1 -11 1 L 10 1 Q 7 0 5.6 -6 Q 4 -30 5 -50 Q 8 -62 17 -76 L 12 -77 Q 5 -66 2 -58 Q 0 -66 -1 -82 L -5 -82 Q -4 -66 -5 -57 Q -10 -64 -17 -72 L -20 -69 Q -9 -57 -6 -46 Q -4 -26 -5 0 Z',
    );
    Tr(g, b, 'M -4 -2 Q -3 -26 -5 -45 Q -9 -57 -17 -68 L -15 -69 Q -6 -58 -3 -48 Q -.6 -26 -1.4 -2 Z');
    Tr(g, 0, 'M 1.6 -8 Q 1 -24 2 -40 M 3.6 -14 Q 3 -28 3.6 -44 M -2 -30 Q -1 -36 -2.4 -44', e, 0.8);
  });
  c.save();
  c.translate(0, -78);
  c.rotate(sw);
  CORPO.guarda(c, 'copa' + q + t, -58, -74, 116, 108, (g) =>
    massa(
      g,
      [
        [-24, -2, 21],
        [24, -4, 22],
        [0, 8, 19],
        [-14, -26, 22],
        [15, -28, 21],
        [0, -40, 19],
        [2, -14, 24],
      ],
      t,
      q,
      t * 20,
    ),
  );
  c.restore();
  c.restore();
}
// moita rente à parede
function moita(x, w, h, n, flor, sd = 0) {
  const q = faixaN(n),
    m = Math.max(2, Math.round(w / 15));
  O(c, x + w / 2, FL + 1, w * 0.54, '#1a10202b', 3);
  CORPO.guarda(c, `moita${Math.round(w)}|${h}|${q}|${flor || ''}|${sd}`, x - 6, FL - h - 8, w + 12, h + 10, (g) => {
    const b = [];
    for (let i = 0; i < m; i++)
      b.push([x + (w * (i + 0.5)) / m, FL - h * (0.42 + sorte(i, sd) * 0.16), Math.max(6, h * 0.5)]);
    g.save();
    g.beginPath();
    g.rect(x - 8, FL - h - 10, w + 16, h + 10.6);
    g.clip();
    massa(g, b, 1 + sd, q, sd + 40);
    if (flor)
      for (let i = 0; i < w / 7; i++) {
        const X = x + sorte(i, sd + 71) * w,
          Y = FL - h * (0.25 + sorte(i, sd + 72) * 0.6);
        O(g, X, Y, 1.9, noite(flor, q));
        O(g, X - 0.4, Y - 0.4, 0.7, '#fff6d8aa');
      }
    g.restore();
  });
}
function copaPalma(q) {
  CORPO.guarda(c, 'palmc' + q, -66, -50, 132, 122, (g) => {
    const f = [
      noite('#2f6a35', q, 0.85, '#0f3f3c'),
      noite('#4f9448', q, 0.85, '#14504a'),
      noite('#8cc268', q, 0.85, '#1d6055'),
    ];
    // cada folha é uma haste curva com os folíolos caindo dos dois lados
    const L = [];
    for (let i = 0; i < 11; i++) L.push([-Math.PI / 2 + (i - 5) * 0.4, i]);
    L.sort((a, b) => Math.abs(b[1] - 5) - Math.abs(a[1] - 5));
    for (const [a, i] of L) {
      const len = i == 5 ? 34 : 46,
        cai = Math.abs(i - 5) * 7.4,
        ex = Math.cos(a) * len,
        ey = Math.sin(a) * len * 0.72 + cai,
        mx = Math.cos(a) * len * 0.6,
        my = Math.sin(a) * len - 5,
        k = f[i % 2 ? 1 : 0];
      for (let u = 0.14; u <= 1; u += 0.064) {
        const X = 2 * (1 - u) * u * mx + u * u * ex,
          Y = 2 * (1 - u) * u * my + u * u * ey,
          dx = 2 * (1 - u) * mx + 2 * u * (ex - mx),
          dy = 2 * (1 - u) * my + 2 * u * (ey - my),
          q2 = Math.atan2(dy, dx),
          l = 9 * Math.sin(Math.min(1, u * 1.15) * 2.7) + 2.4;
        for (const d of [-1, 1])
          Ln(g, 1.25, d < 0 ? f[2] : k, X, Y, X + Math.cos(q2 + d * 1.05) * l, Y + Math.sin(q2 + d * 1.05) * l + 1.6);
      }
      Pt(g, 0, ['M', 0, 0, 'Q', mx, my, ex, ey], f[1], 1.3);
    }
    for (const [a, b] of [
      [-3, 4],
      [1, 5.4],
      [4, 3.6],
    ])
      O(g, a, b, 2, noite('#8a6a3a', q));
  });
}
// palmeira imperial de praça: tronco fino e alto, copa pequena lá em cima
function palmeira(x, s, n, y = FL - 6) {
  const q = faixaN(n),
    sw = Math.sin(T * 0.9 + x) * 0.03;
  O(c, x + 3, y + 1, 12 * s, '#1a10202b', 2.4 * s);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  CORPO.guarda(c, 'palmt' + q, -10, -204, 20, 206, (g) => {
    const a = noite('#b9a68c', q, 0.85, '#2a4a50'),
      b = noite('#d8c8ae', q, 0.85, '#35585e');
    Tr(g, a, 'M -6.4 1 Q -4.4 -8 -4.6 -40 Q -5.4 -90 -3 -184 L 3 -184 Q 5.4 -90 4.6 -40 Q 4.4 -8 6.4 1 Z');
    Tr(g, b, 'M -4.4 -2 Q -3.6 -20 -3.8 -44 Q -4.4 -92 -2.4 -184 L -.4 -184 Q -1.4 -90 -.6 -2 Z');
    for (let i = 1; i < 17; i++) Tr(g, 0, `M -4.4 ${-i * 11} Q 0 ${-i * 11 + 2} 4.4 ${-i * 11}`, '#1a10202e', 0.9);
    Tr(g, noite('#58a868', q, 0.85, '#185a50'), 'M -3.6 -183 Q -4 -196 -2 -203 L 2 -203 Q 4 -196 3.6 -183 Z');
    Tr(g, '#ffffff33', 'M -2.4 -184 Q -2.6 -196 -1 -202 L -.2 -202 L -.6 -184 Z');
  });
  c.translate(0, -200);
  c.rotate(sw);
  copaPalma(q);
  c.restore();
}

/* ---------- rua ---------- */
function poste(x, n) {
  O(c, x + 1, FL + 0.8, 9, '#1a102033', 2);
  R(c, x - 2, FL - 128, 4, 128, 1, '#26232a');
  R(c, x - 1.6, FL - 128, 1.2, 128, 0.6, '#5a5560');
  R(c, x - 4.4, FL - 12, 8.8, 12, [2, 2, 1, 1], '#26232a');
  R(c, x - 3, FL - 40, 6, 2, 1, '#3a3640');
  Pt(c, 0, ['M', x, FL - 120, 'Q', x + 1, FL - 133, x + 16, FL - 131], '#26232a', 2.6);
  Pt(c, '#26232a', ['M', x + 12, FL - 131, 'Q', x + 20, FL - 137, x + 28, FL - 129, 'L', x + 12, FL - 128, 'Z']);
  O(c, x + 20, FL - 127.4, 6.4, n > 0.3 ? '#fff6d2' : '#e6e0cc', 2.6);
  glow(x + 20, FL - 120, 95, '#ffcf7a88', n);
  if (n > 0.3) {
    c.save();
    c.globalAlpha = 0.11 * n;
    c.fillStyle = grad(FL - 126, FL + 14, '#ffe9b6', '#ffe2a033');
    c.beginPath();
    c.moveTo(x + 14, FL - 126);
    c.lineTo(x + 26, FL - 126);
    c.lineTo(x + 64, FL + 14);
    c.lineTo(x - 24, FL + 14);
    c.fill();
    c.restore();
    O(c, x + 20, FL + 13, 42, '#ffe2a0' + '1c', 5);
  }
}
function shop(x, w, h, col, aw, nm, sub, dc, n, neon) {
  const q = x - w / 2,
    a2 = noite(aw, n, 0.4, '#1c2530');
  pousa(q, w);
  parede(q, FL - h, w, h, col, n, { k: 0.55, barra: esfria(col, 0.2), bh: 14 });
  // cimalha em dois degraus
  R(c, q - 6, FL - h - 9, w + 12, 7, 1.6, aclara(a2, 0.1));
  R(c, q - 3, FL - h - 3, w + 6, 5, 1, esfria(a2, 0.12));
  for (let i = 0; i < Math.floor(w / 52); i++)
    janela(q + 19 + i * 52, FL - h + 19, 24, 34, n, { ace: n > 0.4 && i % 2, veneziana: esfria(aw, 0.05), i: i + 3 });
  letreiro(x, FL - 156, w - 16, 32, '#1f1a1c', nm, 22, neon && n > 0.3 ? neon : '#fff6e6', n);
  if (neon) glow(x, FL - 118, 110, neon + '66', n);
  door(x, dc);
  for (const d of [-1, 1]) {
    const wx = x + d * (w / 4 + 8) - w / 8 + 2;
    janela(wx + 4, FL - 88, w / 4 - 12, 54, n, { ace: n > 0.3, folhas: 0, b: 4, i: -1 });
    sub(wx + w / 8 - 2, d);
  }
  toldo(q + 4, FL - 104, w - 8, 14, aw, n);
}
// muro caiado entre um imóvel e outro, com a primavera caindo por cima e, se tiver, o portão de ferro
function muro(x, w, n, flor = '#c2417a', portao = 0) {
  if (!vis(x + w / 2, w / 2 + 40)) return;
  pousa(x, w);
  parede(x, FL - 58, w, 58, '#efe6d2', n, { k: 0.8, barra: '#cfc3a8', bh: 9, beiral: 7 });
  // capa de telha em cima do muro
  for (let i = 0; i < w / 9; i++) {
    const X = x - 3 + i * 9;
    R(
      c,
      X,
      FL - 64.6,
      Math.min(8.6, x + w + 3 - X),
      7.4,
      [3, 3, 1, 1],
      noite(i % 2 ? '#b5523a' : '#c2603f', n, 0.6, '#3a2c34'),
    );
  }
  c.fillStyle = '#ffffff24';
  c.fillRect(x - 3, FL - 64, w + 6, 1);
  if (portao) {
    const g = x + portao,
      f = noite('#3a2f2a', n, 1, '#14262c');
    R(c, g - 21, FL - 66, 42, 66, [3, 3, 0, 0], f);
    R(c, g - 17, FL - 61, 34, 61, [2, 2, 0, 0], noite('#9fb7a8', n, 1, '#1d3b44'));
    c.fillStyle = grad(FL - 61, FL, '#00000000', '#1a102066');
    c.fillRect(g - 17, FL - 61, 34, 61);
    for (let i = 0; i < 6; i++) {
      Ln(c, 1.8, f, g - 15 + i * 6, FL - 60, g - 15 + i * 6, FL - 1);
      O(c, g - 15 + i * 6, FL - 38, 1.8, f);
    }
    Ln(c, 1.8, f, g - 17, FL - 34, g + 17, FL - 34);
  }
  if (flor) {
    const q = faixaN(n);
    CORPO.guarda(c, `prim${w}|${flor}|${q}|${portao}`, x - 14, FL - 92, w + 28, 58, (g) => {
      const b = [];
      for (let i = 0; i < Math.floor(w / 20); i++) {
        const fx = x + 10 + i * 20;
        if (portao && Math.abs(fx - x - portao) < 32) continue;
        b.push([fx, FL - 68 - ((i * 7) % 3) * 4, 9 + sorte(i, w) * 3]);
      }
      if (!b.length) return;
      massa(g, b, 0, q, w);
      // brácteas em cachos, algumas caindo na frente do muro
      b.forEach(([bx, by], k) => {
        for (let i = 0; i < 15; i++) {
          const X = bx + (sorte(i, k + w) - 0.5) * 24,
            Y = by + (sorte(i, k + w + 1) - 0.62) * 20 + (i > 10 ? 9 : 0),
            fc = noite(flor, q, 0.6, '#3a2c44');
          O(g, X, Y, 1.7, i % 3 ? fc : aclara(fc, 0.24), 1.4);
          O(g, X + 1.4, Y + 1, 1.4, esfria(fc, 0.12), 1.2);
        }
      });
    });
  }
}
// uma loja miúda do comércio: três janelas em cima, a faixa com o nome, vitrine e porta
function lojaRua(x, y0, h, cor, nome, n, i = 0) {
  if (!vis(x + 60, 90)) return;
  pousa(x, 120, y0);
  parede(x, y0 - h, 120, h, cor, n);
  R(c, x - 3, y0 - h - 5, 126, 8, 1.6, noite('#fff6e6', n, 0.6, '#2c4d57'));
  R(c, x - 1, y0 - h + 2.4, 122, 2, 0, '#1a102026');
  for (let k = 0; k < 3; k++)
    janela(x + 14 + k * 36, y0 - h + 15, 20, 26, n, { arco: i % 2, ace: n > 0.4 && (i + k) % 2, i: i * 5 + k });
  letreiro(x + 60, y0 - 58, 108, 15, '#1f1a1c', nome, 10, '#fff6e6', n);
  R(c, x + 8, y0 - 42, 104, 42, 2, noite('#e9dfcb', n, 0.6));
  vidro(x + 11, y0 - 39, 40, 31, 1, n > 0.4, n, -1);
  vidro(x + 71, y0 - 39, 38, 31, 1, n > 0.4, n, -1);
  R(c, x + 10, y0 - 8, 42, 8, 0, noite(esfria(cor, 0.24), n, 0.6));
  R(c, x + 70, y0 - 8, 40, 8, 0, noite(esfria(cor, 0.24), n, 0.6));
  // manequim ou caixa na vitrine, em silhueta
  for (const [a, b] of [
    [20, 12],
    [32, 17],
    [42, 10],
    [80, 15],
    [92, 11],
    [101, 16],
  ])
    R(
      c,
      x + a - 3.4,
      y0 - 8 - b,
      6.8,
      b,
      [2.4, 2.4, 0, 0],
      noite(['#d8432f', '#3c6fb0', '#f6b93b', '#2f7d5b'][(a + i) % 4], n, 0.5) + 'cc',
    );
  R(c, x + 53, y0 - 40, 16, 40, 1, noite('#3a2620', n, 0.7, '#1c1c20'));
  R(c, x + 55, y0 - 37, 12, 37, 0.6, noite('#6b4030', n, 0.7, '#2a2626'));
  vidro(x + 56.4, y0 - 35, 9.2, 18, 0.6, n > 0.4, n, -1);
  O(c, x + 65, y0 - 14, 0.9, '#e0b65a');
}
// calçada, meio-fio com quina, sarjeta e asfalto com grão, remendo e a faixa gasta
/* ---------- peças paradas, pintadas uma vez numa folha à parte e depois só coladas ---------- */
const BLOCO = new Map(),
  nq = (n) => Math.round(n * 14);
let FAZENDO = null, // os brilhos da peça que está sendo pintada: ficam para depois da colagem
  blocoPx = 0,
  blocoQ = 0, // quadro atual, para saber o que está sem uso
  refeitos = 0; // quantas folhas velhas já foram refeitas neste quadro
function brilhoDepois(x, y, r, col, a) {
  const m = c.getTransform(),
    k = FAZENDO;
  k.push([
    (m.a * x + m.c * y + m.e) / k.e + k.x,
    (m.d * y + m.b * x + m.f) / k.e + k.y,
    (r * Math.hypot(m.a, m.b)) / k.e,
    col,
    a,
  ]);
}
// id diz qual peça é; q muda quando ela precisa ser repintada (a luz da hora). Com solta, a peça pode vir virada ou em zoom
function bloco(id, x, y, w, h, q, faz, solta, fator = 1) {
  if (FAZENDO) return faz();
  const m = c.getTransform(),
    e0 = Math.hypot(m.a, m.b) || 1,
    e = solta ? Math.ceil(e0 * fator * 4) / 4 : e0 * fator;
  let b = BLOCO.get(id);
  const velha = b && (b.q != q || (Math.abs(b.e - e) > 0.004 && !ZG));
  // a luz mudou só um passo: refaz uma folha por quadro, para não engasgar
  if (!b || (velha && (Math.abs(b.q - q) > 2 || refeitos < 1))) {
    if (b) refeitos++;
    const k = c,
      c0 = cam,
      v0 = vw,
      W2 = Math.ceil(w * e) + 1,
      H2 = Math.ceil(h * e) + 1,
      f = b ? b.f : document.createElement('canvas');
    if (b) blocoPx -= b.px;
    f.width = W2;
    f.height = H2;
    b = { f, e, q, px: W2 * H2, g: null, u: 0 };
    blocoPx += b.px;
    FAZENDO = Object.assign([], { e, x, y });
    c = f.getContext('2d');
    c.setTransform(e, 0, 0, e, -x * e, -y * e);
    cam = x;
    vw = w;
    try {
      faz();
    } finally {
      b.g = FAZENDO;
      FAZENDO = null;
      c = k;
      cam = c0;
      vw = v0;
    }
    BLOCO.set(id, b);
  }
  b.u = blocoQ;
  if (solta || m.b || m.a < 0 || fator != 1 || Math.abs(b.e - e0) > 0.004)
    c.drawImage(b.f, x, y, b.f.width / b.e, b.f.height / b.e);
  else {
    // no tamanho certo, cola no pixel inteiro: letra e contorno saem nítidos
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(b.f, Math.round(m.a * x + m.e), Math.round(m.d * y + m.f));
    c.setTransform(m);
  }
  for (const g of b.g) glow(...g);
}
// joga fora as folhas que ninguém usa há um tempo, quando elas passam do limite de memória
function limpaBlocos() {
  if (blocoPx < 14e6) return;
  for (const [k, o] of [...BLOCO].sort((p, r) => p[1].u - r[1].u)) {
    if (blocoPx < 10e6 || o.u > blocoQ - 40) break;
    blocoPx -= o.px;
    o.f.width = o.f.height = 0;
    BLOCO.delete(k);
  }
}
// chão, morros e casario: a mesma ideia, em faixas de largura fixa que vão entrando conforme ele anda
function faixas(id, y, h, q, faz, larg = 384, fator = 1) {
  for (let i = Math.floor((cam - 20) / larg); i * larg < cam + vw + 20; i++)
    bloco(id + i, i * larg, y, larg, h, q, () => faz(i * larg, larg), 0, fator);
}
function chaoRua(n, L, V) {
  faixas('chao', FL - 8, 290, nq(n), (a, w) => chaoRuaFaixa(n, a - 20, w + 40));
  // abaixo da faixa, asfalto liso até o pé da tela
  if ((H - KY) / KZ > FL + 280) {
    c.fillStyle = mix(noite('#565c68', n, 1, '#12343c'), '#0a0c14', 0.25);
    c.fillRect(L, FL + 281, V, 700);
  }
  if (chuva())
    for (let i = Math.floor(L / 170); i * 170 < L + V; i++) {
      const x = i * 170 + 50,
        y = FL + 46 + (i % 3) * 12;
      O(c, x, y, 34, '#cfe6ec44', 5);
      O(c, x - 6, y - 1, 20, '#ffffff2b', 2.2);
    }
}
function chaoRuaFaixa(n, L, V) {
  const cs = noite('#d3bfa0', n, 1, '#2f5a60'),
    as = noite('#565c68', n, 1, '#12343c');
  c.fillStyle = cs;
  c.fillRect(L, FL - 8, V, 32);
  cobre('pedra', Math.floor(L / 96) * 96, FL - 8, V + 192, 31);
  c.fillStyle = grad(FL - 8, FL + 24, '#1a10202e', '#fff4dc1c');
  c.fillRect(L, FL - 8, V, 32);
  for (let i = Math.floor(L / 38); i * 38 < L + V; i++) {
    const x = i * 38;
    if (sorte(i, 80) > 0.62) {
      c.fillStyle = sorte(i, 81) > 0.5 ? '#fff4dc26' : '#1a102014';
      c.beginPath();
      c.moveTo(x, FL - 8);
      c.lineTo(x + 38, FL - 8);
      c.lineTo(x + 29, FL + 23);
      c.lineTo(x - 9, FL + 23);
      c.fill();
    }
    Ln(c, 1.2, '#1a102026', x, FL - 7, x - 9, FL + 23);
    Ln(c, 0.8, '#ffffff33', x + 1.2, FL - 7, x - 7.8, FL + 23);
    // trinca e matinho na junta
    if (sorte(i, 82) > 0.86)
      Pt(
        c,
        0,
        ['M', x + 12, FL + 2, 'L', x + 16, FL + 7, 'L', x + 14, FL + 12, 'L', x + 19, FL + 18],
        '#1a10202e',
        0.8,
      );
    if (sorte(i, 83) > 0.8)
      for (let q = -1; q < 2; q++)
        Ln(c, 1, noite('#6fa05a', n, 0.8, '#1a4440'), x - 7.6, FL + 21, x - 7.6 + q * 2, FL + 17);
  }
  Ln(c, 1, '#1a10201c', L, FL + 7.4, L + V, FL + 7.4);
  // meio-fio: tampo claro e a face na sombra, em blocos
  c.fillStyle = noite('#e4dccb', n, 1, '#3c656a');
  c.fillRect(L, FL + 22, V, 3.6);
  c.fillStyle = noite('#a39a89', n, 1, '#28474c');
  c.fillRect(L, FL + 25.4, V, 5);
  for (let i = Math.floor(L / 46); i * 46 < L + V; i++) Ln(c, 0.9, '#1a102040', i * 46, FL + 22, i * 46 - 1, FL + 30);
  c.fillStyle = as;
  c.fillRect(L, FL + 30, V, 900);
  cobre('asfalto', Math.floor(L / 96) * 96, FL + 30, V + 192, 480);
  c.fillStyle = grad(FL + 30, FL + 42, '#1a102080', '#1a102000');
  c.fillRect(L, FL + 30, V, 12);
  c.fillStyle = grad(FL + 60, FL + 260, '#ffffff0a', '#0a0c1440');
  c.fillRect(L, FL + 60, V, 700);
  // o miolo da pista, mais liso e escuro por causa dos pneus
  for (const y of [86, 122]) {
    c.fillStyle = '#1a10200c';
    c.fillRect(L, FL + y - 7, V, 14);
    c.fillRect(L, FL + y - 4, V, 8);
  }
  for (let i = Math.floor(L / 260); i * 260 < L + V; i++) {
    const x = i * 260 + sorte(i, 84) * 120;
    if (sorte(i, 85) > 0.55) R(c, x, FL + 40 + sorte(i, 86) * 70, 46 + sorte(i, 87) * 30, 11, 3, '#1a102026');
    if (sorte(i, 88) > 0.7) {
      // tampa de bueiro
      O(c, x + 130, FL + 48, 13, '#1a102055', 4);
      O(c, x + 130, FL + 47.4, 11.4, noite('#6f7480', n, 1, '#1d444c'), 3.2);
      for (let q = -2; q < 3; q++) Ln(c, 0.9, '#1a102055', x + 126 + q * 3.4, FL + 47.4, x + 130 + q * 3.4, FL + 47.4);
    }
    if (sorte(i, 89) > 0.6)
      Pt(
        c,
        0,
        ['M', x + 60, FL + 52, 'L', x + 70, FL + 58, 'L', x + 66, FL + 66, 'L', x + 80, FL + 74, 'L', x + 78, FL + 84],
        '#1a10204d',
        1,
      );
  }
  for (let i = Math.floor(L / 60); i * 60 < L + V; i++) {
    c.fillStyle = noite('#e9e4d4', n, 0.5) + (sorte(i, 90) > 0.5 ? 'c4' : '9c');
    c.fillRect(i * 60, FL + 62, 30, 4);
    if (sorte(i, 91) > 0.4) {
      c.fillStyle = as;
      c.fillRect(i * 60 + 6 + sorte(i, 92) * 14, FL + 62, 2.4, 4);
    }
  }
}
// calçada de bloquete, com cada peça num tom
function bloquete(L, V, y, h, n, cor = '#d3c8b6') {
  if (FAZENDO) return bloqueteFaixa(L, V, y, h, n, cor);
  c.save();
  c.beginPath();
  c.rect(L, y, V, h);
  c.clip();
  faixas('bloq' + cor + y + '|' + h, y, h, nq(n), (a, w) => bloqueteFaixa(a - 24, w + 48, y, h, n, cor));
  c.restore();
}
function bloqueteFaixa(L, V, y, h, n, cor) {
  const base = noite(cor, n, 1, '#2b525c');
  c.fillStyle = base;
  c.fillRect(L, y, V, h);
  const rs = Math.ceil(h / 11);
  for (let r = 0; r < rs; r++)
    for (let i = Math.floor(L / 24) - 1; i * 24 < L + V; i++) {
      const t = sorte(i + r * 91, 95);
      if (t > 0.3 && t < 0.66) continue;
      c.fillStyle = t < 0.3 ? '#1a102014' : '#fff6e01f';
      c.fillRect(i * 24 + (r & 1) * 12, y + r * 11, 24, Math.min(11, h - r * 11));
    }
  cobre('pedra', Math.floor(L / 96) * 96, y, V + 192, h, 0.8);
  c.strokeStyle = '#1a10202e';
  c.lineWidth = 1.1;
  c.beginPath();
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
  c.strokeStyle = '#ffffff30';
  c.lineWidth = 0.7;
  c.beginPath();
  for (let r = 0; r < rs; r++) {
    c.moveTo(L, y + r * 11 + 1);
    c.lineTo(L + V, y + r * 11 + 1);
  }
  c.stroke();
}

/* ---------- céu e cidade ao fundo ---------- */
function nuvem(x, y, s, i, chove, a) {
  c.save();
  c.globalAlpha = a;
  c.translate(x, y);
  c.scale(s, s);
  CORPO.guarda(c, 'nuvem' + (i % 3) + (chove ? 'c' : ''), -62, -34, 124, 56, (g) => {
    const B = [
      [
        [-34, 2, 13],
        [-16, -8, 17],
        [6, -13, 19],
        [26, -4, 15],
        [42, 4, 10],
        [0, 2, 20],
      ],
      [
        [-40, 4, 10],
        [-24, -4, 14],
        [-4, -10, 17],
        [14, -6, 15],
        [34, 2, 12],
      ],
      [
        [-28, 2, 14],
        [-8, -12, 18],
        [12, -8, 16],
        [30, 0, 14],
        [46, 6, 8],
      ],
    ][i % 3];
    g.save();
    g.beginPath();
    g.rect(-62, -34, 124, 43);
    g.clip();
    // corpo na sombra, massa de luz por cima (sem marcar as bolas) e a base azulada
    for (const [a1, b, r] of B) O(g, a1, b, r, chove ? '#7d8f97' : '#dbe7ee');
    g.globalCompositeOperation = 'source-atop';
    for (const [a1, b, r] of B) O(g, a1 - 1.6, b - r * 0.2, r * 0.9, chove ? '#8b9ca3' : '#f1f7f9');
    for (const [a1, b, r] of B) O(g, a1 - 2.8, b - r * 0.36, r * 0.74, chove ? '#97a7ad' : '#ffffff');
    const q = g.createLinearGradient(0, -8, 0, 9);
    q.addColorStop(0, '#ffffff00');
    q.addColorStop(1, chove ? '#5a6b74cc' : '#b4ccd9d0');
    g.fillStyle = q;
    g.fillRect(-62, -34, 124, 56);
    g.restore();
    // a base se desfaz no ar
    g.globalCompositeOperation = 'destination-out';
    const f = g.createLinearGradient(0, 1, 0, 10);
    f.addColorStop(0, '#0000');
    f.addColorStop(1, '#000c');
    g.fillStyle = f;
    g.fillRect(-62, 1, 124, 21);
  });
  c.restore();
}
// casas e prédios ao longe, cada um com sua forma, sumindo na névoa conforme a distância
const CASARIO = ['#d98a68', '#e8cfa0', '#c9785c', '#dcb48c', '#b9c7b6', '#e3a583', '#d9c7a4', '#c78f78'];
function casario(x, h, l, i, n, s1) {
  const nev = l ? 0.16 : 0.42,
    k = (cor) => mix(noite(cor, n, 0.9, l ? '#143f49' : '#19505a'), s1, nev * (1 - n * 0.4)),
    cor = k(CASARIO[(((i * 5 + l * 3) % 8) + 8) % 8]),
    tipo = Math.floor(sorte(i, l + 100) * 4),
    w = 70,
    y = FL - h - 14,
    base = h + 14;
  c.fillStyle = cor;
  c.fillRect(x, y, w, base);
  c.fillStyle = grad(y, FL, '#fff4dc1f', '#1a102024');
  c.fillRect(x, y, w, base);
  c.fillStyle = '#1a102016';
  c.fillRect(x + w - 13, y, 13, base);
  if (tipo == 0 || (tipo == 1 && h < 80)) {
    // telhado de duas águas
    Pt(c, k('#b5523a'), ['M', x - 4, y + 1, 'L', x + 13, y - 15, 'L', x + w - 13, y - 15, 'L', x + w + 4, y + 1, 'Z']);
    Ln(c, 1.4, k('#8f3f2e'), x - 4, y + 1, x + w + 4, y + 1);
    for (let q = 0; q < 5; q++) Ln(c, 0.7, '#1a10201f', x + 6 + q * 14, y, x + 16 + q * 11, y - 14);
  } else if (tipo == 2) {
    c.fillStyle = k('#f1e6d2');
    c.fillRect(x - 2, y - 3, w + 4, 5);
    // caixa-d'água
    R(c, x + 34, y - 17, 19, 14, [4, 4, 1, 1], k('#4f86b8'));
    R(c, x + 32, y - 18.6, 23, 3.6, 1.6, k('#6a9fce'));
  } else {
    c.fillStyle = k('#f1e6d2');
    c.fillRect(x - 1, y - 2, w + 2, 3);
    Ln(c, 1.3, k('#5d5560'), x + 20, y - 2, x + 20, y - 22);
    for (let q = 0; q < 3; q++) Ln(c, 1, k('#5d5560'), x + 14 + q, y - 20 + q * 4, x + 26 - q, y - 20 + q * 4);
  }
  // janelas com moldura; algumas com varanda
  const cols = 3,
    rows = Math.min(5, Math.floor((h + 4) / 23));
  for (let b = 0; b < rows; b++)
    for (let a = 0; a < cols; a++) {
      const wx = x + 9 + a * 19.4,
        wy = y + 10 + b * 23,
        ac = n > 0.4 && sorte(i * 31 + a * 7 + b, l + 3) > 0.52;
      c.fillStyle = k('#f6ecd9');
      c.fillRect(wx - 1.2, wy - 1.2, 11.6, 14);
      c.fillStyle = ac ? '#ffd98a' : k(sorte(i + a + b * 3, 5) > 0.5 ? '#5f8090' : '#7597a4');
      c.fillRect(wx, wy, 9.2, 11.6);
      if (!ac) {
        c.fillStyle = '#ffffff2b';
        c.fillRect(wx + 1, wy + 1, 2.6, 9.6);
      }
      if (tipo == 3 && a == 1) {
        c.fillStyle = k('#cdbfa8');
        c.fillRect(wx - 3.4, wy + 12.4, 16, 2.4);
      }
    }
}
function solLua(sx, sy, n) {
  glow(sx, sy, n > 0.5 ? 70 : 110, n > 0.5 ? '#cfe0ff33' : '#ffe39a44', 0.62);
  glow(sx, sy, 44, '#ffe9a855', 0.6);
  if (n > 0.5) {
    O(c, sx, sy, 20, '#f4f1e2');
    O(c, sx - 6, sy - 4, 4.4, '#d9d6c8');
    O(c, sx + 6, sy + 6, 3, '#dedbce');
    O(c, sx + 4, sy - 8, 2.2, '#d9d6c8');
  } else {
    O(c, sx, sy, 20, '#fff4c4');
    O(c, sx, sy, 15, '#fffbe6');
  }
}
// céu aberto da estrada: estrelas, sol ou lua e nuvens que passam
function ceuAberto(sx, sy, n, dev) {
  const W = vw + 280,
    L = cam - 20;
  if (n > 0.3 && !chuva()) {
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = (0.6 + Math.sin(T * 1.6 + i * 1.7) * 0.3) * n;
      O(c, L + ((i * 97) % (vw + 40)), -300 + ((i * 61) % 400), i % 7 ? 0.8 : 1.4, i % 5 ? '#ffffff' : '#ffe9c2');
    }
    c.globalAlpha = 1;
  }
  if (!chuva()) solLua(sx, sy, n);
  for (let i = 0; i < 6; i++) {
    const x = L + ((((i * 236 - cam * dev + T * (3 + (i % 3))) % W) + W) % W) - 120;
    nuvem(x, sy - 150 + ((i * 53) % 150), 0.6 + (i % 3) * 0.26, i, chuva(), (chuva() ? 0.9 : 0.8) * (1 - n * 0.72));
  }
}
// pinheiro de encosta: saias de galho recortadas, com a luz de um lado
function pinho(x, y, s, n) {
  const q = faixaN(n);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  CORPO.guarda(c, 'pinho' + q, -38, -110, 76, 114, (g) => {
    const tr = noite('#5b3a2e', q, 0.85, '#16292c');
    R(g, -3.4, -26, 6.8, 29, 1, tr);
    R(g, -3.4, -26, 2.2, 29, 1, noite('#7d5540', q, 0.85, '#22383c'));
    const k = [
      noite('#1d4a30', q, 0.86, '#0c2c30'),
      noite('#2c6440', q, 0.86, '#114040'),
      noite('#47854f', q, 0.86, '#1a5350'),
      noite('#7fb166', q, 0.86, '#2b6a5e'),
    ];
    // sete saias de galho, de baixo para cima; cada uma é um leque de agulhas com a ponta caída
    for (let i = 6; i >= 0; i--) {
      const yb = -14 - (6 - i) * 11,
        w = 8 + i * 4.1,
        yt = yb - 26,
        m = 15 + i * 3;
      g.fillStyle = k[0];
      g.beginPath();
      g.moveTo(0, yt);
      for (let j = 0; j <= m; j++) {
        const u = 1 - (2 * j) / m;
        g.lineTo(w * u, yb + (j % 2 ? -3.4 : 1.2) - Math.abs(u) * 3.2 + sorte(j, i) * 1.4);
      }
      g.fill();
      for (let c2 = 1; c2 < 4; c2++)
        for (let j = 0; j < m * 1.5; j++) {
          const u = sorte(j, i * 5 + c2) * 2 - 1,
            v = 0.35 + sorte(j, i * 7 + c2 + 3) * 0.6;
          // luz de cima e da esquerda
          if (c2 == 3 && u > 0.15) continue;
          if (c2 == 2 && u > 0.6) continue;
          const x1 = w * u * v,
            y1 = yt + (yb - yt) * v - Math.abs(u) * 2.6;
          Ln(g, 1.5, k[c2], x1, y1 - 1.6, x1 + u * 5.4, y1 + 3.4);
        }
    }
  });
  c.restore();
}
// coqueiro de praia: tronco curvo e copa solta ao vento
function coqueiro(x, y, s, n) {
  const q = faixaN(n);
  O(c, x + 3, y + 1, 14 * s, '#1a10202b', 2.4 * s);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  CORPO.guarda(c, 'coqt' + q, -10, -92, 34, 94, (g) => {
    const a = noite('#8a6a48', q, 0.85, '#26383c'),
      b = noite('#b8966c', q, 0.85, '#365056');
    Tr(g, a, 'M -5 1 Q -2 -44 11 -86 L 16 -84 Q 5 -44 5 1 Z');
    Tr(g, b, 'M -3 1 Q 0 -44 12 -85 L 13.4 -84.6 Q 2.4 -44 -.4 1 Z');
    for (let i = 0; i < 10; i++)
      Ln(g, 0.9, noite('#5f452e', q, 0.85, '#1a2b2f') + '99', -4 + i * 1.5, -6 - i * 8, 5 + i * 1.1, -7.4 - i * 8);
  });
  c.translate(14, -84);
  c.rotate(Math.sin(T * 1.3 + x) * 0.05);
  c.scale(0.94, 0.94);
  copaPalma(q);
  c.restore();
}
// pedra de beira de estrada
function pedrao(x, y, s, n) {
  const q = faixaN(n);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  O(c, 2, 1, 30, '#1a102026', 3.4);
  CORPO.guarda(c, 'pedrao' + q, -28, -26, 66, 30, (g) => {
    const a = noite('#777a82', q, 0.85, '#22343a'),
      b = noite('#94979e', q, 0.85, '#2f454b'),
      l = noite('#b6b8bc', q, 0.85, '#41595f');
    Tr(g, a, 'M -24 1 L -21 -10 L -10 -20 L 4 -22 L 14 -14 L 20 -8 L 30 -8 L 36 -1 L 35 1 Z');
    Tr(g, b, 'M -21 -10 L -10 -20 L 4 -22 L 7 -14 L -4 -9 L -14 -7 Z M 20 -8 L 30 -8 L 28 -4 L 19 -4 Z');
    Tr(g, l, 'M -10 -20 L 4 -22 L 2 -18 L -8 -16 Z');
    Tr(g, 0, 'M -4 -9 L -2 0 M 7 -14 L 12 -6 M 19 -4 L 18 1', noite('#5f626a', q, 0.85, '#1a2a30'), 1);
  });
  c.restore();
}
function morroFaixa(l, L, V, n, s) {
  const off = 0,
    hy = (u) =>
      FL -
      (l > 0 ? 130 : l ? 214 : 178) -
      (l > 0 ? 40 : l ? 34 : 46) * (0.6 * Math.sin(u * 0.0047 + l * 2.3) + 0.4 * Math.sin(u * 0.0113 + l + 0.6)),
    u0 = Math.floor((L - off) / 18) * 18,
    cor =
      l > 0
        ? noite('#7fb283', n, 1, '#134448')
        : l
          ? mix(noite('#a9c9cf', n, 1, '#1c5a6a'), s[1], 0.35)
          : noite('#98c2b2', n, 1, '#185360');
  c.fillStyle = grad(FL - 250, FL - 60, aclara(cor, l > 0 ? 0.1 : 0.06), mix(cor, s[1], l > 0 ? 0.2 : 0.45));
  c.beginPath();
  c.moveTo(u0 + off, FL);
  for (let u = u0; u <= u0 + V + 36; u += 18) c.lineTo(u + off, hy(u));
  c.lineTo(u0 + off + V + 36, FL);
  c.fill();
  if (l > 0) {
    // talhões de café em fileiras e capões de mato na crista
    c.fillStyle = noite('#4f8a63', n, 1, '#0f3a3c');
    c.beginPath();
    for (let u = Math.floor((L - off) / 9) * 9; u <= L - off + V + 9; u += 9) {
      if (Math.sin(u * 0.0031 + 0.8) < 0.1) continue;
      for (let r = 0; r < 5; r++) {
        const X = u + off + (r & 1) * 4.5,
          Y = hy(u + (r & 1) * 4.5) + 7 + r * 7;
        c.moveTo(X + 2.6, Y);
        c.ellipse(X, Y, 2.6, 1.7, 0, 0, 7);
      }
    }
    c.fill();
    c.fillStyle = noite('#4a8060', n, 1, '#0e3638');
    c.beginPath();
    for (let u = Math.floor((L - off) / 13) * 13; u <= L - off + V + 13; u += 13) {
      if (Math.sin(u * 0.0031 + 0.8) > -0.2) continue;
      const r = 5 + sorte(u, 7) * 5;
      c.moveTo(u + off + r, hy(u) + 1);
      c.ellipse(u + off, hy(u) + 1, r, r * 0.8, 0, 0, 7);
    }
    c.fill();
  } else if (!l) {
    const a = 330 + off,
      b = 690 + off,
      q = noite('#f4f1e6', n, 1, '#5d8a94');
    c.fillStyle = noite('#7fae9c', n, 1, '#164a54');
    c.beginPath();
    for (let u = Math.floor((L - off) / 11) * 11; u <= L - off + V + 11; u += 11) {
      if (sorte(u, 9) < 0.45) continue;
      const r = 2.4 + sorte(u, 8) * 2.6;
      c.moveTo(u + off + r, hy(u) + 0.6);
      c.ellipse(u + off, hy(u) + 0.6, r, r * 0.8, 0, 0, 7);
    }
    c.fill();
    if (vis(a, 20)) {
      Ln(c, 2.2, q, a, hy(330), a, hy(330) - 17);
      Ln(c, 2.2, q, a - 5, hy(330) - 12, a + 5, hy(330) - 12);
    }
    if (vis(b, 20)) {
      const k = noite('#8d949c', n, 1, '#2f5560');
      Ln(c, 1.2, k, b - 4, hy(690), b, hy(690) - 36, b + 4, hy(690));
      for (let i = 1; i < 5; i++) Ln(c, 0.7, k, b - 4 + i * 0.8, hy(690) - i * 7, b + 4 - i * 0.8, hy(690) - i * 7 - 4);
      O(c, b, hy(690) - 37, 2, '#c9ced4');
    }
  }
}
function casarioFaixa(l, L, V, n, s, semMatriz) {
  for (let i = Math.floor(L / 76) - 2; i * 76 < L + V + 10; i++) {
    const h = (l ? 44 : 64) + ((i * i * 37 + l * 50) % (l ? 58 : 62)) + (!l && ((i % 9) + 9) % 9 == 4 ? 56 : 0),
      x = i * 76;
    // a Matriz aparece por cima dos telhados, perto de casa
    if (l && !semMatriz && (i == 2 || i == 3)) {
      if (i == 2) matriz(x + 73, FL - 14, 0.9, n, 1);
      continue;
    }
    casario(x, h, l, i, n, s[1]);
    if (l && sorte(i, 60) > 0.55) {
      // copa de árvore de quintal entre as casas
      const k = mix(noite('#4a8a5c', n, 0.9, '#123c3c'), s[1], 0.12);
      O(c, x + 72, FL - 40, 13, k, 15);
      O(c, x + 64, FL - 32, 10, k, 12);
      O(c, x + 69, FL - 46, 6, '#ffffff14', 5);
    }
  }
}
function fundoCidade(semMatriz) {
  const n = nightK(S.t),
    s = sky(S.t),
    L = cam - 20,
    V = vw + 40;
  c.fillStyle = grad(-300, FL - 20, s[0], s[1]);
  c.fillRect(L, -900, V, FL + 900);
  if (n > 0.3 && !chuva())
    for (let i = 0; i < 80; i++) {
      const b = 0.6 + Math.sin(T * 1.6 + i * 1.7) * 0.3;
      c.globalAlpha = b * n;
      O(c, cam + ((i * 97) % 1300) - 10, -300 + ((i * 61) % 440), i % 7 ? 0.8 : 1.4, i % 5 ? '#ffffff' : '#ffe9c2');
    }
  c.globalAlpha = 1;
  if (!chuva()) {
    const sx = cam + Math.min(vw * 0.65, 420),
      sy = n > 0.5 ? 20 : mode == 'title' ? 95 : cl(150 - (S.t - 420) * 0.5, -60, 150);
    solLua(sx, sy, n);
  }
  for (let i = 0; i < 6; i++) {
    const x = cam + ((((i * 230 + T * (2 + (i % 3)) - cam * 0.06) % 1400) + 1400) % 1400) - 90,
      y = -46 + ((i * 43) % 104);
    nuvem(x, y, 0.75 + (i % 3) * 0.32, i, chuva(), (chuva() ? 0.9 : 0.82) * (1 - n * 0.72));
  }
  if (n < 0.5 && !chuva())
    for (let i = 0; i < 3; i++) {
      const x = cam + ((T * (20 + i * 7) + i * 330) % (vw + 220)) - 110,
        y = -70 + i * 38 + Math.sin(T * 1.7 + i) * 7,
        a = Math.sin(T * 9 + i * 2) * 4;
      Pt(
        c,
        0,
        ['M', x - 7, y - a, 'Q', x - 3, y - 2 - a * 0.4, x, y, 'Q', x + 3, y - 2 - a * 0.4, x + 7, y - a],
        '#2b232088',
        1.4,
      );
    }
  // morros do Sul de Minas: a fileira de trás, azulada, com o cruzeiro e a antena; a da frente, com talhões de café
  const hq = Math.floor(S.t / 8) + (chuva() ? 1000 : 0) + (mode == 'title' ? 5000 : 0);
  for (let l = -1; l < 2; l++) {
    const k = l > 0 ? 0.74 : l ? 0.93 : 0.86;
    trecho(cam * k, () =>
      faixas(
        'morro' + l,
        FL - [254, 230, 176][l + 1],
        [130, 144, 166][l + 1],
        hq,
        (a, w) => morroFaixa(l, a - 20, w + 40, n, s),
        380,
      ),
    );
    if (!l && n > 0.3 && Math.sin(T * 3) > 0)
      trecho(
        cam * k,
        () =>
          vis(690, 20) &&
          O(
            c,
            690,
            FL - 178 - 46 * (0.6 * Math.sin(690 * 0.0047) + 0.4 * Math.sin(690 * 0.0113 + 0.6)) - 37,
            2,
            '#ff5a4d',
          ),
      );
  }
  for (let l = 0; l < 2; l++) {
    const off = cam * (l ? 0.35 : 0.6);
    // névoa clara entre um plano e outro
    c.fillStyle = grad(FL - 170, FL - 10, s[1] + '00', s[1] + (l ? '66' : '55'));
    c.fillRect(L, FL - 170, V, 160);
    trecho(off, () =>
      faixas(
        (semMatriz ? 'casario' : 'casarioM') + l,
        FL - 200 - (semMatriz || !l ? 0 : 96),
        188 + (semMatriz || !l ? 0 : 96),
        hq,
        (a, w) => casarioFaixa(l, a, w, n, s, semMatriz),
        380,
      ),
    );
  }
  return [n, L, V];
}

/* ---------- peças da praça ---------- */
function orelhao(x, n) {
  if (!vis(x, 40)) return;
  const k = noite('#f0921e', n, 0.6, '#5a4030');
  O(c, x + 2, FL + 0.8, 12, '#1a102030', 2);
  R(c, x - 2.4, FL - 62, 4.8, 62, 1, noite('#6b727c', n, 1, '#1d3a44'));
  R(c, x - 5, FL - 3, 10, 3, 1, noite('#50565f', n, 1, '#1d3a44'));
  // concha de fibra: casca, vão escuro e o aparelho lá dentro
  Tr2(k, x, [
    'M',
    -9,
    -62,
    'Q',
    -10,
    -88,
    8,
    -89,
    'Q',
    25,
    -88,
    25,
    -62,
    'Q',
    17,
    -56,
    8,
    -56,
    'Q',
    -2,
    -56,
    -9,
    -62,
    'Z',
  ]);
  Tr2(esfria(k, 0.5), x, ['M', -3, -60, 'Q', -4, -80, 9, -81, 'Q', 21, -80, 21, -60, 'Q', 9, -56, -3, -60, 'Z']);
  Tr2('#ffffff55', x, ['M', -6, -66, 'Q', -6, -84, 6, -86.6, 'Q', -2, -80, -3, -66, 'Z']);
  R(c, x + 3, FL - 75, 12, 17, 1.6, noite('#3f5f8a', n, 0.6));
  R(c, x + 5, FL - 73, 4, 4, 0.6, '#c9ced4');
  for (let i = 0; i < 9; i++) R(c, x + 5 + (i % 3) * 2.8, FL - 67 + Math.floor(i / 3) * 2.4, 1.8, 1.6, 0.4, '#dfe5ea');
  Pt(c, 0, ['M', x + 4.4, FL - 73, 'L', x + 4.4, FL - 64], '#17181b', 2.4);
  Pt(c, 0, ['M', x + 4.4, FL - 63, 'Q', x + 2, FL - 57, x + 8, FL - 58], '#17181b', 0.9);
}
const Tr2 = (f, x, a) =>
  Pt(
    c,
    f,
    a.map((v, i) => (typeof v == 'number' ? (typeof a[i - 1] != 'number' ? v + x : contaX(a, i) ? v + x : v + FL) : v)),
  );
// num traçado ['M', x, y, 'Q', x, y, x, y...]: o número é x quando está em posição par depois da letra
function contaX(a, i) {
  let k = 0;
  while (typeof a[i - 1 - k] == 'number') k++;
  return k % 2 == 0;
}
// bronze do camisa 10, de corpo inteiro: bola no pé, punho erguido
function bronze(x, y, n) {
  const a = noite('#3c4f46', n, 0.8, '#16282c'),
    b = noite('#5d7568', n, 0.8, '#22393d'),
    l = noite('#8fa895', n, 0.8, '#37545a'),
    M = CORPO.membro;
  c.save();
  c.translate(x, y);
  const fig = (f, k, d) => {
    M(c, 3.4, -30, 8, -17, 11.6, -7.6, 4.4 * k, 3.2 * k, 2.1 * k, f);
    M(c, -3.4, -30, -5.4, -15, -5.6, -2, 4.6 * k, 3.4 * k, 2.2 * k, f);
    Pt(c, f, ['M', -8, -2.6, 'Q', -4, -4.4, -2, -2, 'L', 0.6, 0, 'L', -8.6, 0, 'Z']);
    Pt(c, f, ['M', 9.4, -8.6, 'Q', 13, -9.4, 15, -7, 'L', 18, -5, 'L', 9.6, -4.4, 'Z']);
    // calção e camisa
    Pt(c, f, [
      'M',
      -7.6 * k,
      -36,
      'L',
      7.4 * k,
      -36,
      'L',
      9.4 * k,
      -22,
      'L',
      1,
      -23,
      'L',
      0,
      -26,
      'L',
      -1,
      -21,
      'L',
      -8.8 * k,
      -21,
      'Z',
    ]);
    Pt(c, f, [
      'M',
      -8 * k,
      -35,
      'Q',
      -9.4 * k,
      -48,
      -10 * k,
      -56,
      'Q',
      -6,
      -60.4,
      -2.4,
      -60.6,
      'L',
      2.4,
      -60.6,
      'Q',
      7,
      -60.4,
      10 * k,
      -56.6,
      'Q',
      9 * k,
      -46,
      7.8 * k,
      -35,
      'Z',
    ]);
    M(c, 8.4, -56.4, 14.4, -66, 13, -78, 3.2 * k, 2.6 * k, 1.9 * k, f);
    O(c, 13, -80.6, 3 * k, f);
    M(c, -8.4, -55.4, -16.4, -46, -9.6, -37.4, 3.2 * k, 2.6 * k, 1.9 * k, f);
    R(c, -2.2, -63.6, 4.6, 5, 1, f + (d ? '' : ''));
    O(c, 0.4, -68, 5.2 * k, f, 6 * k);
  };
  R.liso = 1;
  fig(a, 1, 0);
  c.save();
  c.translate(-1.1, -0.6);
  fig(b, 0.72, 1);
  c.restore();
  R.liso = 0;
  Pt(c, a, ['M', -5, -70, 'Q', -4.4, -75.4, 1, -75.2, 'Q', 6, -74.6, 5.6, -69.6, 'Q', 2, -72.4, -5, -70, 'Z']);
  O(c, 14, -3.6, 3.8, a);
  O(c, 12.8, -4.8, 2.2, b);
  for (const p of [
    ['M', -7.4, -54, 'Q', -7.8, -46, -6.2, -38],
    ['M', -3, -70, 'Q', -3.6, -67, -2.4, -64.6],
    ['M', -6.4, -28, 'Q', -8, -18, -7, -8],
    ['M', 11.8, -76, 'L', 12.8, -67],
  ])
    Pt(c, 0, p, l, 1);
  Pt(c, 0, ['M', -6, -50, 'Q', 0, -46.6, 6, -49.4], a + '99', 0.8);
  c.restore();
}
function cat(x, y = FL, zz, mimo) {
  const a = '#dd8436',
    e = '#b8621f',
    l = '#f2b06a',
    cr = '#fbe3c4';
  O(c, x, y, 17, '#1a10202e', 2.8);
  if (mimo) y -= Math.abs(Math.sin(T * 4.5)) * 1.6;
  c.save();
  c.translate(x, y);
  c.scale(0.8, 0.8);
  if (zz) {
    // enrolado, com o rabo dando a volta e a barriga subindo e descendo
    const r = Math.sin(T * 1.6) * 0.5;
    Tr(c, e, 'M -19 -3 Q -20 -15 -5 -17.6 Q 14 -18.6 19 -8 Q 20.6 0 12 0 L -14 0 Q -18.6 0 -19 -3 Z');
    c.save();
    c.translate(0, -r);
    Tr(c, a, 'M -17.4 -4 Q -18 -14.6 -4.6 -16.6 Q 12 -17.6 17 -8.6 Q 18 -2 10 -1.6 L -12 -1.6 Q -17 -1.6 -17.4 -4 Z');
    Tr(c, 0, 'M -10 -15 Q -9 -11 -10.6 -8 M -5 -16.4 Q -4 -12 -5.6 -9 M 0 -16.6 Q 1 -12.4 -.4 -9.6', e, 1.9);
    c.restore();
    Tr(c, 0, 'M -16 -2 Q -4 2.4 10 -1.6', a, 4.6);
    Tr(c, 0, 'M 2 .6 L 3 -2 M 7 0 L 7.6 -2.4', e, 1.6);
    O(c, 12, -9, 7.6, a, 6.6);
    Tr(c, a, 'M 6 -12.4 L 6.4 -18 L 11 -15 Z M 13 -15.2 L 17.6 -17.6 L 18.4 -11.6 Z');
    Tr(c, cr, 'M 12 -7 Q 16.6 -9 19 -6.4 Q 18 -2.8 13.6 -3.4 Q 11.4 -4.4 12 -7 Z');
    Tr(c, 0, 'M 9.6 -9.4 Q 10.8 -8.4 12 -9.4 M 15 -9.8 Q 16.2 -8.8 17.4 -9.8', '#3a2015', 0.9);
    O(c, 16, -7, 0.9, '#c9584a', 0.7);
    c.restore();
    return;
  }
  const rb = Math.sin(T * (mimo ? 7 : 1.6)) * 4;
  // rabo com ponta escura
  Pt(c, 0, ['M', -11, -4, 'Q', -25, -4, -23, -17, 'Q', -22, -24, -25 + rb, mimo ? -38 : -31], e, 5.4);
  Pt(c, 0, ['M', -11, -4, 'Q', -24, -5, -22.6, -17, 'Q', -21.6, -24, -24.6 + rb, mimo ? -37 : -30], a, 3.8);
  // sentado: coxa, peito, patas da frente
  Tr(c, e, 'M -14 0 Q -18 -10 -10 -20 Q -4 -28 6 -26 Q 13 -24 13.6 -14 L 14.4 0 Z');
  Tr(c, a, 'M -12.6 -.6 Q -15.6 -10 -8.6 -18.6 Q -3 -26 5.6 -24.8 Q 11.6 -23 12 -14 L 12.6 -.6 Z');
  Tr(c, cr, 'M 6.4 -21 Q 13 -20 12.6 -10 L 12.4 -4 Q 8.4 -4 7.4 -10 Z');
  Tr(c, 0, 'M -9 -16.6 Q -5 -15.4 -4 -12 M -5 -20.6 Q -1 -19 0 -15.4 M -12.6 -11 Q -9 -11 -7.6 -8', e, 2);
  Tr(c, a, 'M 5.4 -13 Q 5 -6 6.6 -2 Q 7.4 0 11 0 L 15 0 Q 15.8 -2.4 12.4 -3 Q 11 -8 11.4 -14 Z', e, 0.6);
  Tr(c, a, 'M -12.6 -1 Q -14 -10 -5.6 -11.6 Q 1.4 -11.6 1.6 -4 Q 5 -3.6 5.2 0 L -11 0 Z', e, 0.6);
  // cabeça
  const hy = Math.sin(T * 0.8) * 0.5;
  c.translate(12, -29 + hy);
  Tr(c, e, 'M -8.6 -3 L -7.8 -13 L -1 -7.6 Z M 1.6 -8 L 8.4 -12.6 L 9 -2.6 Z');
  Tr(c, '#e9a08a', 'M -7 -5 L -6.6 -10.6 L -2.8 -7.2 Z M 3.6 -7.8 L 7.4 -10.4 L 7.6 -4.6 Z');
  O(c, 0.3, 0, 9.4, e, 8.4);
  O(c, 0, -0.4, 8.8, a, 7.8);
  Tr(c, cr, 'M -1.6 1.4 Q 3.6 -.8 8 1.6 Q 8.4 6 3.4 6.8 Q -1.6 6.6 -1.6 1.4 Z');
  Tr(c, 0, 'M -1 -7.6 L -.8 -4 M 2 -8 L 2 -4.4 M 5 -7.4 L 4.6 -4.2 M -8 0 L -5 .6 M -7.4 3 L -4.6 2.8', e, 1.3);
  if (mimo) Tr(c, 0, 'M -3.4 -1 Q -1.8 -2.6 -.2 -1 M 4.2 -1 Q 5.8 -2.6 7.2 -1', '#2b1a12', 1);
  else {
    const p = (T + x) % 5 < 0.13;
    for (const [q, r] of [
      [-1.7, 1.9],
      [5.6, 1.6],
    ]) {
      if (p) Ln(c, 1, '#2b1a12', q - 1.6, -0.8, q + 1.6, -0.8);
      else {
        O(c, q, -1, r, '#d8d36a', r * 1.1);
        O(c, q + 0.3, -1, 0.7, '#17100c', r);
        O(c, q + 0.7, -1.8, 0.45, '#fff');
      }
    }
  }
  Tr(c, '#c9584a', 'M 2.6 2 L 4.8 2 L 3.7 3.2 Z');
  Tr(c, 0, 'M 3.7 3.2 L 3.7 4.2 Q 2.6 5.4 1.4 4.6 M 3.7 4.2 Q 4.8 5.4 6 4.6', '#8a4a2a', 0.7);
  Tr(c, 0, 'M 7 3 L 13 2 M 7 4 L 12.6 4.6 M 0 3.4 L -6 3 M 0 4.2 L -5.4 5.4', '#ffffffb0', 0.5);
  c.restore();
}

/* ---------- objetos miúdos ---------- */
// fila de livros em pé: lombada com faixa, alturas e um ou outro tombado. [x, y da prateleira, cores]
function livros(x, y, cores, w = 8, h = 24) {
  cores.forEach((k, i) => {
    const a = h + ((i * 7) % 9),
      X = x + i * (w + 1.6),
      e = esfria(k, 0.28),
      torto = i == cores.length - 1;
    c.save();
    c.translate(X, y);
    if (torto) c.rotate(-0.16);
    R(c, 0, -a, w, a, 0.8, k);
    c.fillStyle = e;
    c.fillRect(w - 1.6, -a, 1.6, a);
    c.fillStyle = '#ffffff2e';
    c.fillRect(0.8, -a + 1, 1.1, a - 2);
    c.fillStyle = i % 2 ? '#ffffffa6' : '#1a102055';
    c.fillRect(1, -a + 4, w - 2, 1.4);
    c.fillRect(1, -a + 6.6, w - 2, 0.8);
    c.fillRect(1, -5, w - 2, 1.4);
    c.restore();
  });
}
// tábua de prateleira com mão-francesa e sombra na parede
function prateleira(x, y, w, cor = '#5b3a2e') {
  c.fillStyle = grad(y + 5, y + 16, '#1a102040', '#1a102000');
  c.fillRect(x + 2, y + 5, w - 2, 11);
  R(c, x, y, w, 5, 1.2, cor);
  for (const k of [x + 8, x + w - 11])
    Pt(c, esfria(cor, 0.25), ['M', k, y + 5, 'L', k + 3, y + 5, 'L', k + 3, y + 12, 'Q', k + 1, y + 8, k, y + 5, 'Z']);
}
// garrafa: gargalo, ombro, rótulo e brilho. y é o pé dela
function garrafa(x, y, h, cor, rot = '#fff6e6', cap = '#f2c230') {
  const w = h * 0.34,
    g = w * 0.42;
  Pt(c, cor, [
    'M',
    x - w / 2,
    y,
    'L',
    x - w / 2,
    y - h * 0.55,
    'Q',
    x - w / 2,
    y - h * 0.68,
    x - g / 2,
    y - h * 0.76,
    'L',
    x - g / 2,
    y - h,
    'L',
    x + g / 2,
    y - h,
    'L',
    x + g / 2,
    y - h * 0.76,
    'Q',
    x + w / 2,
    y - h * 0.68,
    x + w / 2,
    y - h * 0.55,
    'L',
    x + w / 2,
    y,
    'Z',
  ]);
  c.fillStyle = '#1a102033';
  c.fillRect(x + w * 0.18, y - h * 0.55, w * 0.32, h * 0.55);
  if (rot) {
    c.fillStyle = rot;
    c.fillRect(x - w / 2, y - h * 0.46, w, h * 0.27);
    c.fillStyle = '#1a102038';
    c.fillRect(x - w * 0.3, y - h * 0.36, w * 0.6, h * 0.05);
  }
  c.fillStyle = '#ffffff70';
  c.fillRect(x - w * 0.36, y - h * 0.56, Math.max(0.6, w * 0.13), h * 0.46);
  if (cap) {
    c.fillStyle = cap;
    c.fillRect(x - g / 2 - 0.3, y - h - 0.6, g + 0.6, h * 0.08);
  }
}
// armário ou balcão com portas almofadadas
function armario(x, y, w, h, cor, m) {
  R(c, x, y, w, h, 2, cor);
  const e = esfria(cor, 0.16),
    pw = (w - 4) / m;
  for (let i = 0; i < m; i++) {
    const X = x + 2 + i * pw;
    c.strokeStyle = e;
    c.lineWidth = 1.1;
    c.strokeRect(X + 2, y + 5, pw - 4, h - 12);
    c.strokeStyle = '#ffffff55';
    c.lineWidth = 0.7;
    c.strokeRect(X + 3.2, y + 6.2, pw - 6.4, h - 14.4);
    R(c, i % 2 ? X + 4 : X + pw - 6, y + 9, 1.8, 7, 0.8, '#a9aeb5');
  }
  c.fillStyle = '#1a102040';
  c.fillRect(x + 2, y + h - 4, w - 4, 4);
}
// quadro com moldura, passe-partout e reflexo
function moldura(x, y, w, h, cor, fundo, f) {
  R(c, x + 1.4, y + 2, w, h, 1.6, '#1a102033');
  R(c, x, y, w, h, 1.6, cor);
  R(c, x + 3, y + 3, w - 6, h - 6, 0.6, fundo);
  if (f) {
    c.save();
    c.beginPath();
    c.rect(x + 3, y + 3, w - 6, h - 6);
    c.clip();
    f();
    c.restore();
  }
  Pt(c, '#ffffff2b', [
    'M',
    x + w * 0.5,
    y + 3,
    'L',
    x + w * 0.72,
    y + 3,
    'L',
    x + w * 0.3,
    y + h - 3,
    'L',
    x + w * 0.08,
    y + h - 3,
    'Z',
  ]);
}
// disco de vinil com sulcos e o brilho em cunha
function vinil(x, y, r, col, sp = 0) {
  O(c, x + 0.8, y + 1.2, r, '#1a102040');
  O(c, x, y, r, '#17181b');
  c.strokeStyle = '#ffffff17';
  c.lineWidth = 0.5;
  for (const k of [0.9, 0.78, 0.66, 0.54]) {
    c.beginPath();
    c.arc(x, y, r * k, 0, 7);
    c.stroke();
  }
  c.fillStyle = '#ffffff24';
  for (const a of [sp * 0.15 - 0.9, sp * 0.15 + 2.24]) {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r * 0.96, a, a + 0.42);
    c.fill();
  }
  O(c, x, y, r * 0.36, col);
  O(c, x + Math.cos(sp) * r * 0.2, y + Math.sin(sp) * r * 0.2, r * 0.06, '#1a102066');
  O(c, x, y, Math.max(0.7, r * 0.06), '#fff');
}
// caixote de discos: capas em pé, umas mais altas que as outras
function caixaDiscos(x, w, h, cor, nome) {
  O(c, x + w / 2, FL + 0.8, w * 0.54, '#1a10202e', 3);
  const m = Math.floor((w - 10) / 5.4),
    P = ['#d8432f', '#f6b93b', '#efe6d4', '#17908b', '#c2417a', '#3c6fb0', '#2b2830'];
  for (let i = 0; i < m; i++) {
    const k = P[Math.floor(sorte(i, x) * 7)],
      a = 15 + sorte(i, x + 1) * 7,
      X = x + 5 + i * 5.4;
    R(c, X, FL - h - a, 5, a + 4, 0.6, k);
    c.fillStyle = '#ffffff40';
    c.fillRect(X + 0.6, FL - h - a + 0.8, 0.9, a);
    if (i % 3 == 0) O(c, X + 2.9, FL - h - a + 6, 1.4, '#1a102055');
  }
  R(c, x, FL - h, w, h, 2, cor);
  for (const q of [0.33, 0.66]) {
    c.fillStyle = esfria(cor, 0.3);
    c.fillRect(x, FL - h * q, w, 1.4);
    c.fillStyle = '#ffffff1f';
    c.fillRect(x, FL - h * q + 1.4, w, 0.8);
  }
  for (const k of [x + 2, x + w - 7]) R(c, k, FL - h, 5, h, 0.6, esfria(cor, 0.18));
  if (nome) {
    R(c, x + w / 2 - 31, FL - h * 0.72, 62, 16, 1.6, '#fff6e6');
    txt(nome, x + w / 2, FL - h * 0.72 + 12, 11, '#2b2320');
  }
}

/* ---------- carros ---------- */
function carro(q, y = FL + 138, e = 1) {
  const n = nightK(S.t),
    letra = (s, x, yy, z, f) => {
      // letreiro legível mesmo quando o veículo vem no sentido contrário
      if (!q.inv) return txt(s, x, yy, z, f);
      c.save();
      c.translate(x, 0);
      c.scale(-1, 1);
      txt(s, 0, yy, z, f);
      c.restore();
    },
    cor = noite(q.c, n, 0.45, '#16303a'),
    esc = esfria(cor, 0.3),
    roda = (x, r) => {
      // vão do para-lama, pneu, calota girando
      O(c, x, -r + 1, r + 4.6, '#14151a');
      O(c, x, -r, r, '#1f1f24');
      c.strokeStyle = '#3a3b42';
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(x, -r, r - 1.6, 3.4, 5.6);
      c.stroke();
      O(c, x, -r, r * 0.6, '#8f959d');
      O(c, x - 0.6, -r - 0.8, r * 0.54, '#c9ced4');
      for (let i = 0; i < 6; i++) {
        const a = q.x / (r * 1.1) + i * 1.0472;
        Ln(
          c,
          2,
          '#6b717a',
          x + Math.cos(a) * r * 0.16,
          -r + Math.sin(a) * r * 0.16,
          x + Math.cos(a) * r * 0.48,
          -r + Math.sin(a) * r * 0.48,
        );
      }
      O(c, x, -r, r * 0.17, '#4a4f57');
    },
    // vidro com reflexo; gente em silhueta lá dentro
    jan = (p, x0, y0, x1, y1, gente) => {
      Pt(c, '#1c2b36', p);
      c.save();
      c.clip();
      c.fillStyle = n > 0.4 ? grad(y0, y1, '#d9b37a', '#8a6a4a') : grad(y0, y1, '#a9c7d2', '#4d6c7c');
      c.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);
      for (const [gx, k] of gente || []) {
        const cp = ['#3a2c30', '#4a3a34', '#2b2f3a', '#5a4438'][k % 4];
        // cabeça e ombros, sempre no mesmo tamanho: 9 de raio, na altura do banco
        const hy = Math.min(y1 - 13, y0 + 27);
        O(c, gx, hy, 7.4, cp, 8.6);
        Pt(c, cp, [
          'M',
          gx - 15,
          y1 + 2,
          'Q',
          gx - 15,
          hy + 10,
          gx - 3,
          hy + 8,
          'L',
          gx + 3,
          hy + 8,
          'Q',
          gx + 15,
          hy + 10,
          gx + 15,
          y1 + 2,
          'Z',
        ]);
      }
      c.fillStyle = '#ffffff38';
      const w = x1 - x0;
      c.beginPath();
      c.moveTo(x0 + w * 0.5, y0 - 4);
      c.lineTo(x0 + w * 0.76, y0 - 4);
      c.lineTo(x0 + w * 0.36, y1 + 4);
      c.lineTo(x0 + w * 0.1, y1 + 4);
      c.fill();
      c.restore();
      Pt(c, 0, p, '#17181d', 1.4);
    },
    ret = (x, yy, w, h) => [
      'M',
      x + 3,
      yy,
      'L',
      x + w - 3,
      yy,
      'Q',
      x + w,
      yy,
      x + w,
      yy + 3,
      'L',
      x + w,
      yy + h - 3,
      'Q',
      x + w,
      yy + h,
      x + w - 3,
      yy + h,
      'L',
      x + 3,
      yy + h,
      'Q',
      x,
      yy + h,
      x,
      yy + h - 3,
      'L',
      x,
      yy + 3,
      'Q',
      x,
      yy,
      x + 3,
      yy,
      'Z',
    ],
    // lataria: a chapa clareia no alto e escurece embaixo
    chapa = (p, x0, y0, w, h, k) => {
      Pt(c, k, p);
      c.save();
      c.clip();
      const g = c.createLinearGradient(0, y0, 0, y0 + h);
      g.addColorStop(0, '#ffffff52');
      g.addColorStop(0.32, '#ffffff0c');
      g.addColorStop(0.62, '#00000000');
      g.addColorStop(1, '#0c08144d');
      c.fillStyle = g;
      c.fillRect(x0, y0, w, h);
      c.restore();
    };
  c.save();
  c.translate(q.x, y);
  c.scale(q.inv ? -e : e, e);
  bloco(
    `carro${q.t || 0}|${q.c}|${q.inv ? 1 : 0}|${Math.round(q.v || 0)}`,
    -222,
    -146,
    448,
    158,
    nq(n),
    () => {
      R.liso = 1;
      if (q.t == 1) {
        // ônibus da linha circular
        O(c, 0, 1, 216, '#12101a55', 8);
        const vd = noite('#0f6b68', n, 0.6, '#0c3a40'),
          ve = noite('#0b4f4d', n, 0.6, '#082c30');
        chapa(
          [
            'M',
            -210,
            -16,
            'L',
            -210,
            -120,
            'Q',
            -210,
            -132,
            -198,
            -132,
            'L',
            186,
            -132,
            'Q',
            206,
            -132,
            209,
            -108,
            'L',
            211,
            -16,
            'Z',
          ],
          -212,
          -134,
          426,
          118,
          vd,
        );
        R(c, -198, -135, 372, 4, 2, ve);
        R(c, -210, -62, 420, 12, 0, noite('#f6b93b', n, 0.4));
        R(c, -210, -62, 420, 2, 0, '#ffffff55');
        R(c, -210, -30, 420, 14, 0, ve);
        for (let i = 0; i < 7; i++)
          jan(
            ret(-196 + i * 43, -116, 38, 42),
            -196 + i * 43,
            -116,
            -158 + i * 43,
            -74,
            sorte(i, Math.round(q.v || 7)) > 0.4 ? [[-178 + i * 43 + sorte(i, 5) * 6, i]] : 0,
          );
        jan(ret(162, -118, 42, 66), 162, -118, 204, -52, [[184, 1]]);
        R(c, 110, -118, 42, 92, 3, ve);
        jan(ret(113, -113, 17, 82), 113, -113, 130, -31);
        jan(ret(132, -113, 17, 82), 132, -113, 149, -31);
        R(c, 40, -131, 112, 15, 3, '#17151a');
        letra('CIRCULAR', 96, -119.6, 11.5, '#ffc55c');
        letra('Três Corações', -60, -52.6, 9.5, '#2b2320');
        for (let i = 0; i < 6; i++) Ln(c, 0.9, '#0c081433', -170 + i * 48, -48, -170 + i * 48, -32);
        R(c, 199, -50, 11, 13, 3, '#fff6d8');
        R(c, 200, -36, 10, 5, 2, '#f0921e');
        R(c, -211, -56, 5, 16, 2, '#d8432f');
        Pt(c, 0, ['M', 204, -110, 'Q', 216, -108, 215, -94], '#17181d', 2);
        R(c, 211, -96, 7, 16, 2, '#17181d');
      } else if (q.t == 3) {
        // caminhão baú
        O(c, 0, 1, 154, '#12101a55', 8);
        chapa(ret(-148, -128, 198, 108), -150, -130, 202, 110, noite('#f3ede2', n, 0.5, '#2a3a40'));
        for (let i = 1; i < 9; i++) Ln(c, 1, '#1a10201f', -148 + i * 22, -125, -148 + i * 22, -24);
        R(c, -148, -36, 198, 4, 0, noite('#3c6fb0', n, 0.5));
        R(c, -146, -22, 194, 9, 0, '#2a2b31');
        letra('CAFÉ DE MINAS', -49, -72, 15, noite('#3c6fb0', n, 0.5, '#22384a'));
        chapa(
          [
            'M',
            56,
            -18,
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
            -18,
            'Z',
          ],
          54,
          -108,
          96,
          92,
          cor,
        );
        jan(['M', 72, -97, 'L', 104, -97, 'Q', 122, -94, 131, -67, 'L', 72, -67, 'Z'], 72, -97, 131, -67, [[96, 1]]);
        Pt(c, 0, ['M', 68, -100, 'L', 68, -24, 'L', 116, -24, 'L', 134, -62], '#0c081440', 1.2);
        R(c, 74, -58, 10, 3, 1.4, '#17181d');
        R(c, 138, -52, 10, 11, 3, '#fff6d8');
        R(c, -149, -56, 5, 14, 2, '#d8432f');
        R(c, 128, -88, 6, 14, 2, '#17181d');
      } else if (q.t == 2) {
        // van de entregas
        O(c, 0, 1, 114, '#12101a55', 7);
        chapa(
          [
            'M',
            -104,
            -16,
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
            80,
            -72,
            'Q',
            102,
            -66,
            105,
            -46,
            'L',
            105,
            -16,
            'Z',
          ],
          -106,
          -108,
          214,
          94,
          cor,
        );
        R(c, -104, -24, 209, 9, 2, esc);
        jan(['M', 32, -96, 'L', 44, -96, 'Q', 56, -92, 67, -67, 'L', 32, -67, 'Z'], 32, -96, 67, -67, [[46, 0]]);
        Pt(c, 0, ['M', 27, -100, 'L', 27, -20, 'L', 70, -20, 'L', 74, -60], '#0c081440', 1.2);
        Ln(c, 1.1, '#0c081430', -34, -100, -34, -22);
        R(c, -96, -104, 118, 1.6, 0, '#ffffff66');
        R(c, 33, -58, 9, 3, 1.4, '#17181d');
        R(c, -94, -64, 114, 24, 3, noite('#fff6e6', n, 0.3));
        letra('PÃO & CIA', -37, -47, 13, '#3c6fb0');
        R(c, 95, -52, 10, 11, 3, '#fff6d8');
        R(c, -105, -58, 5, 15, 2, '#d8432f');
        R(c, 70, -76, 5, 11, 2, '#17181d');
      } else {
        // carro de passeio
        O(c, 0, 1, 110, '#12101a55', 7);
        chapa(
          [
            'M',
            -101,
            -16,
            'Q',
            -106,
            -30,
            -104,
            -40,
            'Q',
            -102,
            -49,
            -92,
            -50,
            'L',
            -66,
            -53,
            'Q',
            -46,
            -78,
            -18,
            -79.5,
            'L',
            22,
            -79.5,
            'Q',
            46,
            -77,
            64,
            -54,
            'Q',
            96,
            -50,
            103,
            -38,
            'Q',
            106,
            -28,
            104,
            -16,
            'Z',
          ],
          -108,
          -82,
          216,
          68,
          cor,
        );
        R(c, -101, -23, 205, 8, 3, esc);
        jan(
          ['M', -56, -54, 'Q', -40, -72.6, -17, -73, 'L', -5, -73, 'L', -5, -54, 'Z'],
          -56,
          -73,
          -5,
          -54,
          sorte(Math.round(q.v || 3), 4) > 0.5 ? [[-22, 2]] : 0,
        );
        jan(['M', 1, -73, 'L', 20, -73, 'Q', 38, -71, 53, -54, 'L', 1, -54, 'Z'], 1, -73, 53, -54, [[18, 0]]);
        Pt(c, 0, ['M', -2, -54, 'L', -2, -22, 'L', 46, -22, 'Q', 58, -38, 56, -53], '#0c08144d', 1.1);
        Pt(c, 0, ['M', -58, -53, 'Q', -52, -34, -42, -24, 'L', -2, -24], '#0c08144d', 1.1);
        Pt(c, 0, ['M', -98, -44, 'Q', 0, -48, 98, -42], '#ffffff52', 1.2);
        R(c, 5, -47, 9, 2.8, 1.4, esc);
        R(c, -44, -47, 9, 2.8, 1.4, esc);
        Pt(c, '#fff6d8', ['M', 90, -46, 'Q', 100, -42, 103, -35, 'L', 92, -35, 'Q', 88, -40, 90, -46, 'Z']);
        Pt(c, '#d8432f', ['M', -103, -46, 'L', -93, -46, 'Q', -94, -36, -104, -34, 'Z']);
        R(c, 96, -30, 9, 4, 1.4, '#2a2b31');
        R(c, 52, -60, 7, 5, 2, esc);
      }
      R.liso = 0;
    },
    1,
  );
  R.liso = 1;
  for (const [x, r] of q.t == 1
    ? [
        [-128, 20],
        [140, 20],
      ]
    : q.t == 3
      ? [
          [-104, 18],
          [-62, 18],
          [104, 18],
        ]
      : q.t == 2
        ? [
            [-64, 17],
            [66, 17],
          ]
        : [
            [-62, 16.4],
            [66, 16.4],
          ])
    roda(x, r);
  R.liso = 0;
  c.restore();
  if (n > 0.3)
    if (!q.par)
      glow(q.x + (q.inv ? -e : e) * (q.t == 1 ? 222 : q.t == 3 ? 158 : 112), y - 40 * e, 80 * e, '#fff1c088', n);
}

// maciço de árvore atrás de um muro ou cerca
function mato(x, y, n, sd = 0, s = 1) {
  const q = faixaN(n);
  c.save();
  c.translate(x, y);
  if (s != 1) c.scale(s, s);
  CORPO.guarda(c, 'mato' + q + sd, -72, -62, 144, 80, (g) =>
    massa(
      g,
      [
        [-40, 0, 28],
        [40, -2, 28],
        [-18, -22, 28],
        [20, -24, 27],
        [0, -4, 30],
      ],
      sd,
      q,
      sd * 9 + 200,
    ),
  );
  c.restore();
}
// ipê-amarelo florido, quase sem folha
function ipe(x, s, n) {
  const q = faixaN(n);
  O(c, x + 3, FL + 1, 26 * s, '#1a10202b', 4 * s);
  c.save();
  c.translate(x, FL);
  c.scale(s, s);
  CORPO.guarda(c, 'ipe' + q, -56, -150, 112, 152, (g) => {
    const a = noite('#5b3f36', q, 0.8, '#16292c'),
      b = noite('#7d5a4a', q, 0.8, '#1d3638');
    Tr(
      g,
      a,
      'M -4 0 Q -8 1 -10 1 L 9 1 Q 6 0 4.6 -6 Q 3.4 -30 4 -50 Q 10 -66 24 -84 L 20 -86 Q 8 -72 2 -62 Q 0 -76 2 -100 L -2 -100 Q -4 -78 -4 -60 Q -12 -72 -24 -82 L -27 -78 Q -12 -64 -5 -46 Q -3 -26 -4 0 Z',
    );
    Tr(g, b, 'M -3 -2 Q -2 -26 -4 -45 Q -11 -62 -24 -78 L -22 -79 Q -7 -62 -2.6 -48 Q 0 -26 -.6 -2 Z');
    const P = [
      noite('#d99a14', q, 0.7, '#4a4a26'),
      noite('#f0b51e', q, 0.7, '#5a5a2a'),
      noite('#fbd23c', q, 0.7, '#6a6a34'),
      noite('#ffee9c', q, 0.7, '#7a7a4a'),
    ];
    const B = [
      [-26, -88, 19],
      [24, -90, 20],
      [0, -78, 16],
      [-14, -112, 20],
      [15, -114, 19],
      [0, -126, 17],
      [2, -100, 20],
    ];
    B.forEach(([X, Y, r], k) => {
      for (let i = 0; i < r * r * 0.34; i++) {
        const t = sorte(i, k * 5 + 300) * 6.283,
          d = Math.sqrt(sorte(i, k * 5 + 301)) * r,
          l = Math.sin(t) * d * 0.9 + Math.cos(t) * d * 0.4;
        O(
          g,
          X + Math.cos(t) * d,
          Y + Math.sin(t) * d,
          1.6 + sorte(i, 302) * 1.3,
          l < -r * 0.3 ? P[3] : l < r * 0.05 ? P[2] : l < r * 0.4 ? P[1] : P[0],
        );
      }
    });
  });
  c.restore();
}

// cartaz de show com moldura: cada um com um desenho
function cartaz(x, y, w, h, k, i, a, b) {
  moldura(x, y, w, h, '#0e0d11', k, () => {
    const e = esfria(k, 0.62),
      l = aclara(k, 0.35),
      X = x + w / 2,
      Y = y + h * 0.36,
      r = w * 0.27;
    if (i == 0) {
      // raio dentro do círculo
      O(c, X, Y, r, e);
      Pt(c, l, [
        'M',
        X + r * 0.2,
        Y - r * 0.8,
        'L',
        X - r * 0.5,
        Y + r * 0.14,
        'L',
        X,
        Y + r * 0.14,
        'L',
        X - r * 0.24,
        Y + r * 0.84,
        'L',
        X + r * 0.54,
        Y - r * 0.2,
        'L',
        X + r * 0.05,
        Y - r * 0.2,
        'Z',
      ]);
    } else if (i == 1) {
      // capivara de óculos
      Pt(c, e, [
        'M',
        X - r,
        Y + r * 0.7,
        'Q',
        X - r * 1.05,
        Y - r * 0.7,
        X - r * 0.1,
        Y - r * 0.8,
        'L',
        X + r * 0.9,
        Y - r * 0.3,
        'Q',
        X + r * 1.2,
        Y + r * 0.3,
        X + r * 0.8,
        Y + r * 0.66,
        'Z',
      ]);
      O(c, X - r * 0.5, Y - r * 0.8, r * 0.2, e);
      R(c, X - r * 0.2, Y - r * 0.4, r * 0.95, r * 0.34, 1, l);
    } else if (i == 2) {
      // onda de rádio
      c.strokeStyle = e;
      c.lineWidth = 1.7;
      for (let q = 1; q < 4; q++) {
        c.beginPath();
        c.arc(X, Y + r * 0.7, r * 0.42 * q, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      }
      O(c, X, Y + r * 0.66, r * 0.17, e);
    } else {
      // mão com chifrinho
      R(c, X - r * 0.5, Y - r * 0.1, r, r * 0.9, 1.6, e);
      R(c, X - r * 0.5, Y - r * 0.95, r * 0.24, r, 1, e);
      R(c, X + r * 0.26, Y - r * 0.8, r * 0.24, r, 1, e);
    }
    if (a) {
      txt(a, X, y + h - 14, w * 0.215, e);
      txt(b, X, y + h - 6, w * 0.15, e);
    }
  });
}
