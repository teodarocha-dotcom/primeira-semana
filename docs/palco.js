// O palco do Queens: músicos de frente para a casa, instrumentos de verdade nas mãos certas e uma bateria inteira.
// Cada gesto sai do que está soando (Som.faz: há quanto tempo; Som.vem: em quanto tempo), e não de um vaivém qualquer.
'use strict';
const PALCO = (() => {
  const { V, membro, mao, sapato, quente, frio, luz, cabecaDe, forma, guarda } = CORPO,
    N = (v) => +v.toFixed(2),
    sua = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)),
    // braço e perna: onde fica a junta entre dois pontos; lado escolhe para onde ela dobra
    junta2 = (x0, y0, x1, y1, a, b, lado) => {
      const D = Math.hypot(x1 - x0, y1 - y0) || 1,
        d = Math.min(a + b - 0.02, D),
        t = (a * a - b * b + d * d) / (2 * d),
        h = Math.sqrt(Math.max(0, a * a - t * t)) * lado,
        ux = (x1 - x0) / D,
        uy = (y1 - y0) / D;
      return [x0 + ux * t - uy * h, y0 + uy * t + ux * h];
    },
    // a mão sobe depois de uma batida e desce para chegar junto com a próxima
    alto = (foi, vem, s = 0.11, d = 0.085) => sua(foi / s) * sua(vem / d);

  /* ---------- corpo de frente ---------- */
  function braco(g, L, F, sx, sy, tx, ty, lado, fundo, dedo = 'punho', giro = null, cai = 0.8) {
    const U = 14,
      A = 12.8,
      d = Math.hypot(tx - sx, ty - sy) || 1,
      q = Math.min(1, (U + A + 3.4) / d) - 3.4 / d,
      hx = sx + (tx - sx) * q,
      hy = sy + (ty - sy) * q,
      // o cotovelo dobra para fora e para baixo, como o de gente
      jA = junta2(sx, sy, hx, hy, U, A, 1),
      jB = junta2(sx, sy, hx, hy, U, A, -1),
      [jx, jy] = jA[0] * lado + jA[1] * cai > jB[0] * lado + jB[1] * cai ? jA : jB,
      b = F.braco,
      sk = fundo ? quente(L.s, 0.14) : L.s,
      skd = quente(L.s, fundo ? 0.32 : 0.2),
      c = fundo ? frio(L.c, 0.16) : L.c,
      cd = frio(L.c, fundo ? 0.36 : 0.24),
      curta = L.ct == 'tee' || L.ct == 'camiseta' || L.ct == 'polo',
      gr = L.ct == 'moletom' || L.ct == 'couro' ? 1.14 : 1,
      a1 = Math.atan2(hy - jy, hx - jx);
    if (!fundo) {
      g.save();
      g.translate(1, 1.4);
      membro(g, sx, sy, jx, jy, hx, hy, 3.9 * b * gr, 3.2 * b * gr, 2.4 * b, '#120c2030');
      g.restore();
    }
    if (curta) {
      membro(g, sx, sy, jx, jy, hx, hy, 3.3 * b, 2.8 * b, 1.95 * b, skd, 1, 0.35);
      membro(g, sx, sy, jx, jy, hx, hy, 3.2 * b, 2.7 * b, 1.9 * b, sk, 0.45, 0.35);
      const mx = sx + (jx - sx) * 0.66,
        my = sy + (jy - sy) * 0.66,
        dx = (jx - sx) / U,
        dy = (jy - sy) / U;
      membro(g, sx, sy, (sx + mx) / 2, (sy + my) / 2, mx, my, 4.4 * b, 4.3 * b, 4 * b, cd);
      membro(g, sx, sy, (sx + mx) / 2, (sy + my) / 2, mx, my, 4.4 * b, 4.2 * b, 3.9 * b, c, 0.45);
      Ln(g, 0.7, cd, mx - dx + dy * 3.8 * b, my - dy - dx * 3.8 * b, mx - dx - dy * 3.8 * b, my - dy + dx * 3.8 * b);
    } else {
      membro(g, sx, sy, jx, jy, hx, hy, 4.2 * b * gr, 3.6 * b * gr, 2.7 * b * gr, cd, 1, 0.2);
      membro(g, sx, sy, jx, jy, hx, hy, 4.1 * b * gr, 3.5 * b * gr, 2.6 * b * gr, c, 0.45, 0.2);
      if (L.ct == 'couro') {
        // brilho do couro no alto da manga
        Ln(
          g,
          0.9,
          luz(c, 0.34),
          sx + (jx - sx) * 0.2,
          sy + (jy - sy) * 0.2 - 1.4,
          sx + (jx - sx) * 0.75,
          sy + (jy - sy) * 0.75 - 1.4,
        );
        Ln(g, 0.7, cd, jx - 2, jy - 1.2, jx + 1.6, jy + 0.6);
      }
      g.save();
      g.translate(hx, hy);
      g.rotate(a1);
      R(g, -2.2, -2.7 * b * gr, 2.4, 5.4 * b * gr, 0.8, cd);
      g.restore();
    }
    if (dedo) mao(g, hx, hy, giro ?? a1, dedo, sk, (F.fem ? 0.88 : 1) * 1.02, L.unha);
    return [hx, hy, jx, jy];
  }
  function perna(g, L, F, qx, qy, fx, l, lado) {
    const c = lado > 0 ? frio(L.p, 0.12) : L.p,
      cs = frio(L.p, 0.32),
      w = F.coxa * 0.96,
      ay = -4.8 - l,
      [jx, jy] = junta2(qx, qy, fx, ay, 20.4, 19.8, -lado);
    membro(g, qx, qy, jx, jy, fx, ay + 0.6, w, 4.3, 3.7, cs, 1, 0.3);
    membro(g, qx, qy, jx, jy, fx, ay + 0.6, w - 0.2, 4.2, 3.6, c, 0.5, 0.3);
    Ln(g, 0.7, cs, jx - 2.8, jy - 0.6, jx + 2, jy + 0.8);
    Ln(g, 0.7, cs, jx - 2.2, jy + 1.8, jx + 2.4, jy + 2);
    Ln(g, 0.8, cs, fx - 3.2, ay - 1, fx + 3.2, ay - 1);
    g.save();
    g.translate(fx, ay);
    g.scale(lado * 0.92, 1);
    if (l) g.rotate(0.05 * l);
    sapato(g, F.sap, L.sh || '#2a2321', lado > 0);
    g.restore();
  }
  // tronco de frente: ombros, roupa com caimento, gola e cinto; origem no quadril
  function peito(g, L, F) {
    const f = F.fem,
      om = f ? 10.6 : 12.9,
      ci = f ? 7.4 : 9.7,
      qd = f ? 9.8 : 9.6,
      c = L.c,
      cs = frio(c, 0.26),
      cl2 = luz(c, 0.14),
      sk = L.s,
      corpo = `M -5 -30.6 Q ${N(-om * 0.75)} -29.4 ${-om} -26 Q ${N(-om - 0.6)} -19 ${N(-ci - 1)} -11 Q ${N(-ci - 0.4)} -4 ${-qd} 3 Q 0 5.4 ${qd} 3 Q ${N(ci + 0.4)} -4 ${N(ci + 1)} -11 Q ${N(om + 0.6)} -19 ${om} -26 Q ${N(om * 0.75)} -29.4 5 -30.6 Q 0 -27.4 -5 -30.6 Z`;
    if (L.ct == 'moletom') V(g, cs, 'M -9 -27 Q -11 -35 -4 -36 Q 0 -36.6 4 -36 Q 11 -35 9 -27 Z');
    // pescoço e sombra do queixo
    V(g, sk, 'M -5.4 -29 Q -3.4 -31.6 -3.6 -40 L 3.6 -40 Q 3.4 -31.6 5.4 -29 Q 0 -24.6 -5.4 -29 Z');
    V(g, quente(sk, 0.3), 'M -3.6 -40 L 3.6 -40 Q 3.4 -33 4 -31.4 Q 0 -30.4 -3.8 -32.4 Z');
    V(g, c, corpo);
    g.save();
    g.clip(new Path2D(corpo));
    if (L.ct == 'couro') {
      // jaqueta aberta: camiseta no meio, abas, zíper e gola
      V(g, L.c2 || '#fff6e6', 'M -6 -32 L 6 -32 L 7 6 L -7 6 Z');
      V(
        g,
        frio(L.c2 || '#fff6e6', 0.24),
        'M -4.6 -30 Q 0 -25.6 4.6 -30 L 4.6 -28.8 Q 0 -24.2 -4.6 -28.8 Z M 3 -26 Q 5 -12 4 5 L 8 5 L 8 -28 Z',
      );
      for (const l of [-1, 1]) {
        g.save();
        g.scale(l, 1);
        V(g, c, 'M 3.8 -32 L 16 -32 L 16 8 L 6 8 Q 3.6 -10 3.8 -32 Z');
        V(g, l > 0 ? cs : frio(c, 0.12), 'M 9.4 -30 L 16 -30 L 16 8 L 10.4 8 Q 11.6 -10 9.4 -30 Z');
        V(g, cl2, 'M 3.6 -31.4 L 9 -30 L 7.6 -20.6 L 4 -23 Z');
        V(g, 0, 'M 3.6 -31 L 9 -30 L 7.6 -20.6 L 4 -23', luz(c, 0.3), 0.6);
        V(g, 0, 'M 4 -22 Q 4 -8 6 6', '#c9ced4', 0.9);
        V(g, 0, 'M 9 -13 L 12.4 -9.6', '#c9ced4', 0.8);
        g.restore();
      }
    } else {
      V(g, cs, `M ${N(om * 0.42)} -32 Q ${N(ci * 0.9)} -14 ${N(ci * 0.5)} 6 L 18 6 L 18 -32 Z`);
      V(g, cl2, `M ${N(-om * 0.9)} -27 Q ${N(-om * 0.5)} -29.4 -5 -28.4 Q -7.6 -22 ${N(-om * 0.86)} -20 Z`);
      V(
        g,
        0,
        `M ${N(-ci)} -8 Q -4 -5 1 -8 M ${N(-ci)} -2 Q -3 0 3 -3 M ${N(ci * 0.4)} -13 Q ${N(ci)} -11 ${N(ci + 1)} -14`,
        frio(c, 0.36),
        0.8,
      );
      V(g, 0, 'M -5.4 -30.4 Q 0 -25.4 5.4 -30.4', L.c2 && L.c2 != c ? L.c2 : frio(c, 0.4), 1.7);
      if (L.ct == 'camisa') {
        // camisa de botão, com a gola aberta
        V(
          g,
          L.c2 || '#fff6e6',
          'M -5.4 -31 L -7.8 -27 L -3.4 -23.4 L 0 -27.6 L 3.4 -23.4 L 7.8 -27 L 5.4 -31 Q 0 -27 -5.4 -31 Z',
        );
        V(g, 0, 'M 0 -26 L .4 6', frio(c, 0.34), 0.8);
        for (let i = 0; i < 5; i++) O(g, 1.4, -21 + i * 5.4, 0.7, '#fff6e6');
      }
      if (L.ct == 'moletom') V(g, 0, 'M -2 -27 L -2.6 -19 M 2 -27 L 2.4 -20', '#f4eee2', 0.9);
    }
    // sombra embaixo do braço e do instrumento
    V(g, '#120c2022', `M ${-om - 2} -20 Q 0 -13 ${om + 2} -17 L ${om + 2} 8 L ${-om - 2} 8 Z`);
    g.restore();
    V(
      g,
      '#17171a',
      `M ${N(-qd + 0.2)} 1.6 Q 0 4.2 ${N(qd - 0.2)} 1.6 L ${N(qd - 0.1)} 4.4 Q 0 6.8 ${N(-qd + 0.1)} 4.4 Z`,
    );
    R(g, -2.2, 3.2, 4.4, 3, 0.8, '#c9ced4');
  }

  /* ---------- instrumentos: u corre pelo braço da guitarra, v para baixo; origem na boca do corpo ---------- */
  const GUIT = {
      bandaV: { a: '#c4281f', b: '#7d1512', esc: '#f4eee2', br: '#d6a261', cab: '#d6a261' },
      capV: { a: '#e0912f', b: '#7a3312', esc: '#2b2320', br: '#5a3420', cab: '#5a3420' },
      casa: { a: '#c4281f', b: '#7d1512', esc: '#f4eee2', br: '#d6a261', cab: '#d6a261' },
      caio: { a: '#23252c', b: '#0f1014', esc: '#efe9da', br: '#d6a261', cab: '#23252c' },
    },
    BAIXO = {
      bandaB: { a: '#efe3c4', b: '#b99a5c', esc: '#5a2418', br: '#d6a261', cab: '#d6a261' },
      capB: { a: '#2f5f8f', b: '#17324f', esc: '#f4eee2', br: '#5a3420', cab: '#2f5f8f' },
    };
  // viola caipira: caixa de madeira com boca, roseta e cavalete
  function viola(g, vib) {
    guarda(g, 'instviola', -24, -17, 84, 34, (h) => {
      const cx =
        'M 13 -3 Q 14.4 -10.6 7.4 -11.2 Q 2 -11.2 -1.6 -8.6 Q -7 -13.4 -13.4 -12.6 Q -21.6 -10.8 -21.4 0 Q -21.6 10.8 -13.4 12.6 Q -7 13.4 -1.6 8.6 Q 2 11.2 7.4 11.2 Q 14.4 10.6 13 3 Z';
      V(h, '#7a3f17', cx);
      h.save();
      h.scale(0.93, 0.92);
      V(h, '#d9964a', cx);
      V(h, '#e8ae66', 'M -20 -2 Q -19 -10.6 -12 -11 Q -6 -11.4 -2 -7 Q 3 -10 9 -9.4 Q 2 -5 -4 -4.4 Q -13 -5 -20 -2 Z');
      h.restore();
      O(h, -1, 0, 5.4, '#7a3f17');
      O(h, -1, 0, 4.7, '#f0d9a8');
      O(h, -1, 0, 3.9, '#2a160b');
      R(h, -15.4, -4.6, 3, 9.2, 0.8, '#3a1f10');
      R(h, 5, -2, 37, 4, 0.5, '#3a2012');
      R(h, 5, -2, 37, 1.3, 0.5, '#5c3520');
      for (let i = 0; i < 10; i++) Ln(h, 0.5, '#e4e0d4', 39 - i * 3.1, -1.9, 39 - i * 3.1, 1.9);
      V(h, '#7a3f17', 'M 41.6 -2.2 L 43 -3.4 L 54 -3 L 54 3 L 43 3.4 L 41.6 2.2 Z');
      R(h, 41.2, -2.2, 1, 4.4, 0.2, '#f6f1e4');
      for (let i = 0; i < 5; i++)
        for (const l of [-1, 1]) {
          Ln(h, 0.8, '#c9ced4', 44.4 + i * 2.1, l * 3, 44.4 + i * 2.1, l * 5);
          O(h, 44.4 + i * 2.1, l * 5.4, 0.9, '#f6f1e4', 0.7);
        }
    });
    const z = vib < 0.35 ? Math.sin(T * 190) * 0.45 * (1 - vib / 0.35) : 0;
    for (let i = 0; i < 5; i++) {
      const v = (i - 2) * 0.76;
      g.strokeStyle = '#f1ead2';
      g.lineWidth = 0.42;
      g.beginPath();
      g.moveTo(-13.6, v * 1.5);
      g.quadraticCurveTo(14, v + z * (i & 1 ? 1 : -1), 42, v * 0.8);
      g.stroke();
    }
  }
  function cordas(g, k, bx, vib) {
    if (k == 'musico') return viola(g, vib);
    const q = (bx ? BAIXO[k] : GUIT[k]) || (bx ? BAIXO.bandaB : GUIT.bandaV),
      C = bx ? 57 : 45, // onde o braço encontra a mão (headstock)
      nc = bx ? 4 : 6;
    guarda(g, `inst${k}${bx ? 'b' : 'g'}`, -22, -16, C + 38, 32, (h) => {
      // correia, corpo com borda sombreada, escudo
      V(
        h,
        q.b,
        'M 13 -4.4 Q 17.4 -12.4 11 -13 Q 5 -12.6 1.4 -9.2 Q -4 -12 -11 -11.4 Q -19.6 -8.8 -19 .4 Q -19.6 10.6 -10.6 12.2 Q -3 13 1.4 9.4 Q 5 12.2 10 11.2 Q 14.8 9.4 12.4 4.8 Z',
      );
      V(
        h,
        q.a,
        'M 12.6 -4.6 Q 16 -11.4 10.8 -11.9 Q 5.2 -11.6 1.4 -8.1 Q -4 -10.8 -10.8 -10.3 Q -18.2 -7.8 -17.7 .4 Q -18.2 9.6 -10.2 11 Q -3.2 11.8 1.4 8.2 Q 5.2 11 9.6 10 Q 13.4 8.6 11.6 4.8 Z',
      );
      V(
        h,
        q.esc,
        'M 11.6 -4 Q 13.4 -9 9.6 -9.4 Q 5 -8.8 1 -5.6 Q -4 -6.8 -7.6 -5 L -8.4 4.6 Q -4 9 1.6 6.6 Q 5.4 9 8.6 8 Q 11.4 6.8 11.2 4 Z',
      );
      V(h, 0, 'M -14.6 -7.6 Q -11 -9.6 -5 -9', '#ffffff88', 1.1);
      V(h, 0, 'M -16.4 -3 Q -17 2 -15.4 6', '#ffffff30', 1.4);
      // captadores, ponte e botões
      if (bx) {
        for (const x of [-3, 2.6]) R(h, x, x < 0 ? -3.4 : -0.6, 3.6, 4.4, 1, '#17171a');
        R(h, -11, -3, 4.4, 6, 0.8, '#c9ced4');
      } else {
        for (const x of [-5.4, 0, 5.4]) {
          R(h, x - 1.2, -3.8, 2.4, 7.6, 1.1, '#17171a');
          for (let i = 0; i < 6; i++) O(h, x, -2.7 + i * 1.08, 0.3, '#c9ced4');
        }
        R(h, -11.4, -3.4, 3.4, 6.8, 0.8, '#c9ced4');
        Ln(h, 0.9, '#dfe3e7', -10.4, 3, -5, 6.4);
      }
      for (const [x, y] of [
        [-6.8, 7.4],
        [-10.4, 6.6],
        [-13, 3.4],
      ]) {
        O(h, x, y, 1.35, '#17171a');
        O(h, x - 0.3, y - 0.4, 0.5, '#ffffffaa');
      }
      // braço, trastes, marcação e mão
      R(h, 11, -2.1, C - 11, 4.2, 0.6, frio(q.br, 0.22));
      R(h, 11, -2.1, C - 11, 3.5, 0.6, q.br);
      let x = C;
      for (let i = 0; i < 15 && x > 13; i++) {
        const nx2 = x - (bx ? 4.6 : 3.7) * 0.945 ** i;
        Ln(h, 0.5, '#e4e0d4', nx2, -2, nx2, 1.9);
        if ([2, 4, 6, 8, 11].includes(i)) O(h, (x + nx2) / 2, 0, 0.62, '#f6f1e4');
        x = nx2;
      }
      V(
        h,
        frio(q.cab, 0.2),
        `M ${C - 0.4} -2.4 L ${C + 2} -4 Q ${C + 8} -5.4 ${C + 13} -4.4 Q ${C + 15} -2.4 ${C + 12.6} -.6 Q ${C + 6} 2 ${C - 0.4} 2.4 Z`,
      );
      V(
        h,
        q.cab,
        `M ${C - 0.2} -2 L ${C + 2.2} -3.5 Q ${C + 8} -4.7 ${C + 12.6} -3.8 Q ${C + 13.8} -2.4 ${C + 12} -1.2 Q ${C + 6} 1.2 ${C - 0.2} 1.8 Z`,
      );
      R(h, C - 0.8, -2.3, 1.1, 4.6, 0.3, '#f6f1e4');
      for (let i = 0; i < nc; i++) {
        const tx = C + 2.6 + i * (bx ? 2.9 : 1.9);
        Ln(h, 0.9, '#c9ced4', tx, -3.8, tx, -6.2);
        O(h, tx, -6.8, bx ? 1.3 : 0.95, '#e9edf0', bx ? 1 : 0.8);
      }
    });
    // as cordas ficam vivas: tremem logo depois do ataque
    const z = vib < 0.35 ? Math.sin(T * 190) * 0.5 * (1 - vib / 0.35) : 0;
    for (let i = 0; i < nc; i++) {
      const v = (i - (nc - 1) / 2) * (bx ? 1.02 : 0.62);
      g.strokeStyle = i < nc / 2 ? '#d9c9a0' : '#f1f3f5';
      g.lineWidth = bx ? 0.5 : 0.34;
      g.beginPath();
      g.moveTo(-9.4, v * 1.35);
      g.quadraticCurveTo(14, v + z * (i & 1 ? 1 : -1), C, v * 0.8);
      g.stroke();
    }
  }
  // a mão que faz as notas anda pelo braço com calma, sem pular de casa em casa
  const CASA = {};
  const casa = (k, no) => {
    const q = (CASA[k] = CASA[k] || { u: 26, T: 0 }),
      alvo2 = 37 - ((no * 5) % 12) * 1.35;
    q.u += (alvo2 - q.u) * Math.min(1, Math.max(0, T - q.T) * 14);
    q.T = T;
    return q.u;
  };

  /* ---------- o músico ---------- */
  function musico(g, k, x, y, s, o) {
    const L = LOOK[k],
      F = forma(k, L),
      e = o.show,
      al = L.alt || 1,
      toca = e.fase == 'toca',
      q = calm ? 0 : e.b * Math.PI + (e.fz || 0), // meio compasso por volta
      fo = toca ? 0.35 + 0.65 * e.f : 0.12,
      dir = o.f || 1,
      bate = calm || !toca ? 0 : Math.exp(-e.k * 7) * fo;
    g.save();
    g.translate(x, y);
    g.scale(s * 0.97 * (0.5 + al / 2), s * al * 0.97);
    if (!o.ns) O(g, 0, 0.6, 22, '#0000002b', 4);
    if (e.tp == 'bat') baterista(g, k, L, F, e, dir, bate, fo, x);
    else {
      const ginga = Math.sin(q * 0.5) * 2.2 * fo, // o peso vai de uma perna para a outra
        dobra = (0.5 - 0.5 * Math.cos(q * 2)) * 2.4 * fo + 0.6,
        hy = -45.4 + dobra + (e.fase == 'palmas' ? 0.6 : 0),
        ab = F.fem ? 8.4 : 9.8,
        pe = toca && !calm ? Math.max(0, Math.sin(q * 2)) * 2.4 * fo : 0;
      perna(g, L, F, 4.4 + ginga * 0.5, hy + 1, ab, pe, 1);
      perna(g, L, F, -4.4 + ginga * 0.5, hy + 1, -ab, 0, -1);
      g.save();
      g.translate(ginga, hy);
      g.rotate(ginga * 0.013 + (o.inc || 0));
      const bx = e.tp == 'baixo',
        ox = e.tp == 'pand' ? 0 : -1.6,
        oy = bx ? -4.6 : -5.4,
        an = -0.3 - Math.sin(q * 0.5) * 0.05 * fo,
        ca = Math.cos(an),
        sa = Math.sin(an),
        P2 = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca],
        omb = F.fem ? 9.2 : 11.2;
      guarda(g, 'ps' + k, -17, -43, 34, 52, (h) => peito(h, L, F));
      cab(g, k, L, F, e, dir, bate, x);
      if (e.tp == 'pand') pandeiro(g, L, F, e, omb, q);
      else {
        // correia por cima do ombro, até as duas pontas do corpo do instrumento
        V(g, 0, `M ${N(omb * 0.62)} -29.6 Q 0 -17 ${N(P2(-15, -4)[0])} ${N(P2(-15, -4)[1])}`, '#17171a', 2.6);
        V(g, 0, `M ${N(omb * 0.62)} -29.6 Q 0 -17 ${N(P2(-15, -4)[0])} ${N(P2(-15, -4)[1])}`, '#5a4a3a', 0.6);
        const u = casa(k, e.no) + (e.l < 0.5 && toca ? Math.sin(T * 34) * 0.45 : 0),
          [fx, fy] = P2(u, 4.2);
        // braço das notas: vem por baixo e a palma abraça o braço da guitarra por trás
        braco(g, L, F, omb, -26, fx, fy, 1, 1, null, null, 6);
        const sk = L.s;
        O(g, fx, fy - 0.6, 3.5, quente(sk, 0.16), 3);
        g.save();
        g.translate(ox, oy);
        g.rotate(an);
        cordas(g, k, bx, toca ? e.n : 9);
        // os dedos por cima das cordas; no acorde novo, eles se levantam um instante
        const solta = toca && e.n < 0.05 ? 0.9 : 0;
        for (let i = 0; i < 4; i++) {
          const du = u + (i - 1.5) * 1.85,
            dv = -1.2 + ((i * 7 + e.no) % 3) * 0.75 - solta;
          Ln(g, 2, quente(sk, 0.3), du + 0.2, 3.4, du + 0.2, dv + 0.3);
          Ln(g, 1.6, sk, du, 3.2, du, dv);
          O(g, du - 0.1, dv - 0.2, 0.5, luz(sk, 0.3));
        }
        g.restore();
        // braço que toca: desce no ataque e volta antes do próximo
        const p = toca ? alto(e.n, e.vn, 0.1, 0.07) : 0.5,
          parado = e.fase == 'palmas',
          v = bx ? -1 + p * 2 : -5 + (1 - p) * 9,
          [mx, my] = parado ? P2(-3, 13) : P2(bx ? -1.5 : -3, v - (bx ? 1 : 0));
        if (parado && e.aceno > 0.02) {
          // fim da música: o braço sobe para agradecer
          const z = sua(e.aceno),
            ox2 = -omb - 7 + Math.sin(T * 8) * 2 * z,
            oy2 = -26 + (my + 26) * (1 - z) - 25 * z;
          braco(g, L, F, -omb, -26, mx + (ox2 - mx) * z, oy2, -1, 0, z > 0.6 ? 'aberta' : 'punho');
        } else {
          const [hx, hy2] = braco(g, L, F, -omb, -26, mx, my, -1, 0, 'punho', bx ? 0.75 : 0.55 + (p - 0.5) * 0.4);
          if (!bx && !parado) V(g, '#fff6e6', `M ${N(hx + 4.6)} ${N(hy2 + 2.6)} l 2.6 .4 l -1.6 2.6 Z`);
        }
        // o cabo desce do corpo e some no palco (viola não tem cabo)
        const [cx2, cy2] = P2(-13, 9);
        if (k != 'musico')
          V(g, 0, `M ${N(cx2)} ${N(cy2)} Q ${N(cx2 - 7)} ${N(cy2 + 16)} ${N(cx2 - 2)} ${N(-hy - 6)}`, '#0d0d10', 1.1);
      }
      g.restore();
      if (e.mic) microfone(g, dir, e.mic);
    }
    g.restore();
  }
  function cab(g, k, L, F, e, dir, bate, x) {
    // cabeça: acompanha o bumbo; cantando, chega perto do microfone
    const canta = e.canta ? 1 : 0,
      v = !e.canta ? 0 : e.c < 0.13 ? 0.1 : e.c < 0.34 ? 0.2 : 0.0001;
    g.save();
    g.translate(dir * (0.6 + canta * 1.5), -44.4 + bate * 1.7);
    g.rotate(dir * (bate * 0.13 + canta * 0.05) + (calm ? 0 : Math.sin(e.b * Math.PI * 0.5) * 0.035));
    g.scale(F.cab * dir, F.cab);
    cabecaDe(g, k, L, F, { mood: 1 }, x, v);
    g.restore();
  }
  function microfone(g, dir, h) {
    // pedestal de girafa: base redonda, haste, braço e o microfone na altura da boca
    const px = dir * 21,
      bxx = dir * 12.6;
    O(g, px, -0.6, 8.4, '#0f1013', 2.2);
    O(g, px, -1.2, 7.4, '#2a2c33', 1.7);
    Ln(g, 1.7, '#1a1b20', px, -1, px, h + 14);
    Ln(g, 0.6, '#6b7079', px - 0.4, -2, px - 0.4, h + 14);
    O(g, px, h + 13, 1.7, '#3a3d45');
    Ln(g, 1.4, '#1a1b20', px + dir * 5, h + 17, bxx + dir * 3.4, h + 2.6);
    Ln(g, 0.5, '#6b7079', px + dir * 5, h + 16.6, bxx + dir * 3.4, h + 2.2);
    g.save();
    g.translate(bxx, h);
    g.rotate(dir > 0 ? 0.62 : Math.PI - 0.62);
    R(g, 0.6, -1.3, 7.6, 2.6, 1, '#17181c');
    O(g, 0, 0, 2.7, '#8d949e', 2.4);
    O(g, -0.6, -0.6, 1.4, '#d5dae0', 1.1);
    Ln(g, 0.7, '#17181c', 1.6, -2, 1.6, 2);
    g.restore();
    V(
      g,
      0,
      `M ${N(bxx + dir * 6)} ${N(h + 5)} Q ${N(px + dir * 5)} ${N(h + 34)} ${N(px + dir * 1.4)} -20 Q ${N(px)} -6 ${N(px - dir * 5)} -1`,
      '#0d0d10',
      0.9,
    );
  }
  function pandeiro(g, L, F, e, omb, q) {
    const z = calm ? 0 : Math.sin(q * 4) * 0.5 + 0.5,
      px = 14,
      py = -27 + z * 2;
    braco(g, L, F, omb, -26, px + 2, py + 5, 1, 1);
    g.save();
    g.translate(px, py);
    g.rotate(-0.3 + z * 0.24);
    O(g, 0, 0, 10, '#8a4f24', 9.4);
    O(g, 0, 0, 8.6, '#f3ead6', 8);
    O(g, -1.6, -2, 4.4, '#fffaf0', 3.6);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.3;
      O(g, Math.cos(a) * 9.4, Math.sin(a) * 8.9, 1.9, '#e6c263', 1.3);
      O(g, Math.cos(a) * 9.4, Math.sin(a) * 8.9, 0.6, '#8a6a22');
    }
    g.restore();
    braco(g, L, F, -omb, -26, px - 8 - z * 7, py + 3, -1, 0, 'plana');
  }

  /* ---------- bateria ---------- */
  // onde fica cada peça, medido do banco do baterista (x) e do chão do praticável (y)
  const KIT = { hat: [37, -57], cx: [13, -45], tom: [-15, -50], surdo: [-37, -42], pr1: [-37, -88], pr2: [46, -90] };
  function baterista(g, k, L, F, e, dir, bate, fo, x) {
    const hy = -40 + bate * 0.8;
    // sentado no banquinho, joelhos abertos atrás da bateria
    R(g, -9, -37, 18, 5, 2.4, '#17171a');
    Ln(g, 2.4, '#8d949e', 0, -33, 0, -2);
    for (const l of [1, -1]) {
      membro(g, l * 4, hy + 2, l * 17, hy + 5, l * 15, -5, 5.6, 4.6, 3.8, frio(L.p, 0.2));
      membro(g, l * 4, hy + 2, l * 17, hy + 5, l * 15, -5, 5.4, 4.4, 3.6, L.p, 0.5);
    }
    g.save();
    g.translate(calm ? 0 : Math.sin(e.b * Math.PI * 0.5) * 0.9 * fo, hy);
    g.rotate(calm ? 0 : Math.sin(e.b * Math.PI * 0.5) * 0.03 * fo);
    const omb = F.fem ? 9.2 : 11.2;
    guarda(g, 'ps' + k, -17, -43, 34, 52, (h) => peito(h, L, F));
    cab(g, k, L, F, e, dir, bate * 1.4, x);
    // cada mão: o ponto onde a ponta da baqueta bate e quanto ela está no alto
    const alvoB = (a, h) => [a[0], a[1] - hy - h];
    let D, C2; // D: mão da direita da tela (chimbal); C2: a da esquerda (caixa e prato)
    if (e.fase == 'conta') {
      const p = alto(e.bq, e.vb, 0.16, 0.12) * 5;
      D = [
        [1.4 + p, -52],
        [12 + p * 0.5, -40],
      ];
      C2 = [
        [-1.4 - p, -53],
        [-12 - p * 0.5, -40],
      ];
    } else if (e.fase != 'toca') {
      const z = sua(e.aceno);
      D = [
        [26, -10 - 2 * z],
        [15, -14],
      ];
      C2 = [
        [-20, -14 - 56 * z],
        [-15 - 2 * z, -14 - 30 * z],
      ];
    } else {
      const ph = alto(e.h, e.vh),
        ps = alto(e.s, e.vs, 0.13, 0.1),
        [hx, hyy] = alvoB(KIT.hat, 1.5 + ph * 8),
        [sx, sy] = alvoB(KIT.cx, 1 + ps * 10),
        // o prato de ataque: a mão sai da caixa, acerta e volta
        z = sua(1 - e.vo / 0.16) * (e.vo < 0.16 ? 1 : 0) || sua(1 - e.o / 0.3),
        [px, py] = alvoB(KIT.pr1, 2);
      D = [
        [hx, hyy],
        [hx - 13, hyy + 5 - ph * 3],
      ];
      C2 = [
        [sx + (px - sx) * z, sy + (py - sy) * z],
        [sx - 13 + (px + 11 - sx + 13) * z, sy - 5 - ps * 3 + (py + 9 - sy + 5 + ps * 3) * z],
      ];
    }
    for (const [[tx, ty], [mx, my], l] of [
      [...C2, -1],
      [...D, 1],
    ]) {
      const a = Math.atan2(ty - my, tx - mx);
      const vareta = () => {
        const bx = mx - Math.cos(a) * 5,
          by = my - Math.sin(a) * 5;
        Ln(g, 1.9, '#9a6f38', bx, by, tx, ty);
        Ln(g, 1.1, '#f0d8a4', bx, by - 0.3, tx, ty - 0.3);
        O(g, tx, ty, 1.2, '#fbeccb');
      };
      braco(g, L, F, l * omb, -26, mx, my, l, 0, null, null, 3);
      vareta();
      mao(g, mx - Math.cos(a) * 2.6, my - Math.sin(a) * 2.6, a, 'punho', L.s, F.fem ? 0.9 : 1.02);
    }
    g.restore();
  }
  const cromo = (x, y, w, h) => {
    R(c, x, y, w, h, Math.min(1, h / 2), '#8b929c');
    R(c, x + 0.4, y + 0.3, w - 0.8, h * 0.42, h * 0.2, '#e6eaee');
  };
  const tripe = (x, y0, topo) => {
    Ln(c, 1.5, '#8b929c', x, y0 - 3, x, topo);
    Ln(c, 0.6, '#eef1f4', x - 0.4, y0 - 3, x - 0.4, topo);
    for (const d of [-7, 0.6, 7]) Ln(c, 1.3, '#8b929c', x, y0 - 13, x + d, y0 - 0.6);
    O(c, x, y0 - 13, 1.6, '#5a606a');
  };
  // tambor de pé, visto de frente e um pouco de cima: pele, aro cromado, casco com brilho e parafusos
  function tambor(x, topo, r, h, cor, n) {
    const ry = r * 0.2;
    Pt(c, frio(cor, 0.3), [
      'M',
      x - r,
      topo,
      'L',
      x - r,
      topo + h,
      'Q',
      x,
      topo + h + ry * 2,
      x + r,
      topo + h,
      'L',
      x + r,
      topo,
      'Z',
    ]);
    Pt(c, cor, [
      'M',
      x - r * 0.96,
      topo,
      'L',
      x - r * 0.96,
      topo + h,
      'Q',
      x - r * 0.2,
      topo + h + ry * 1.9,
      x + r * 0.5,
      topo + h + ry * 0.8,
      'L',
      x + r * 0.5,
      topo,
      'Z',
    ]);
    Pt(c, luz(cor, 0.42), [
      'M',
      x - r * 0.72,
      topo + 1,
      'L',
      x - r * 0.72,
      topo + h + ry * 0.7,
      'L',
      x - r * 0.46,
      topo + h + ry * 1,
      'L',
      x - r * 0.46,
      topo + 1,
      'Z',
    ]);
    for (let i = 0; i < n; i++) {
      const px = x + Math.sin((i / (n - 1) - 0.5) * 2.5) * r * 0.96,
        dy = Math.cos((i / (n - 1) - 0.5) * 2.5) * ry;
      R(c, px - 0.8, topo + dy + h * 0.3, 1.6, h * 0.36, 0.5, '#d5dae0');
    }
    Pt(c, 0, ['M', x - r, topo + h - 0.6, 'Q', x, topo + h + ry * 2 - 0.6, x + r, topo + h - 0.6], '#c4cad1', 1.7);
    O(c, x, topo, r * 1.03, '#aab1ba', ry * 1.12);
    O(c, x, topo - 0.4, r * 0.95, '#e8dfce', ry * 0.92);
    O(c, x - r * 0.1, topo - 0.4, r * 0.5, '#d9ceba', ry * 0.46);
  }
  function prato(x, y, r, incl, bal, cor = '#e2b23c') {
    c.save();
    c.translate(x, y);
    c.rotate(incl + bal);
    O(c, 0, 0.7, r, frio(cor, 0.4), r * 0.2);
    O(c, 0, 0, r, cor, r * 0.18);
    O(c, -r * 0.1, -0.2, r * 0.72, luz(cor, 0.16), r * 0.125);
    O(c, 0, -0.1, r * 0.5, cor, r * 0.09);
    Pt(c, '#fff6d8aa', [
      'M',
      -r * 0.9,
      0.2,
      'L',
      -r * 0.3,
      -r * 0.13,
      'L',
      -r * 0.1,
      -r * 0.12,
      'L',
      -r * 0.5,
      r * 0.1,
      'Z',
    ]);
    O(c, 0, -r * 0.1, r * 0.2, frio(cor, 0.12), r * 0.1);
    O(c, -0.4, -r * 0.13, r * 0.12, '#fff1c4', r * 0.05);
    O(c, 0, -r * 0.22, 1, '#d5dae0');
    c.restore();
  }
  // o praticável e a bateria inteira; x: centro; y0: o chão do palco; cor do casco; sigla na pele do bumbo
  function bateria(x, y0, cor, sigla, e) {
    const y = y0 - 12,
      vibra = (t, a = 0.16, f = 21, d = 3.2) => (calm || t > 2.5 ? 0 : Math.sin(t * f) * a * Math.exp(-t * d)),
      K = KIT;
    tresD({ zf: 1.08, d: 1.0, pe: 1, sol: 1, nome: 'praticavel' }, () => {
      R(c, x - 66, y, 132, 12, 1, '#17161b');
      R(c, x - 66, y, 132, 2.4, 0.6, '#4a2030');
      R(c, x - 66, y + 9.6, 132, 1, 0, '#2c2a33');
    });
    // atrás de tudo: os dois pratos de ataque
    for (const [p, i, r, t] of [
      [K.pr1, -0.2, 15.5, e.o],
      [K.pr2, 0.2, 14, e.o + 0.03],
    ])
      tresD({ zf: 0.5, d: 0.03, pe: 1, sol: 1, nome: 'prato' + p[0] }, () => {
        tripe(x + p[0], y, y + p[1]);
        prato(x + p[0], y + p[1], r, i, vibra(t));
      });
    // chimbal: dois pratinhos que fecham no pé e abrem na batida
    tresD({ zf: 0.62, d: 0.03, pe: 1, sol: 1, nome: 'chimbal' }, () => {
      const [px, py] = K.hat,
        ab = 1 + (calm ? 0 : 1.7 * Math.exp(-e.h * 16));
      tripe(x + px, y, y + py - 5);
      prato(x + px, y + py + 1.6, 11.4, 0, 0, '#c99a2e');
      prato(x + px, y + py - ab, 11.4, 0, vibra(e.h, 0.07, 30, 9));
    });
    tresD({ zf: 0.72, d: 0.3, pe: 1, sol: 1, nome: 'surdo' }, () => {
      const [px, py] = K.surdo;
      for (const d of [-12, 0, 12]) Ln(c, 1.4, '#c4cad1', x + px + d, y + py + 8, x + px + d, y - 0.4);
      tambor(x + px, y + py, 13.4, 24, cor, 5);
    });
    tresD({ zf: 0.74, d: 0.24, pe: 1, sol: 1, nome: 'caixa' }, () => {
      const [px, py] = K.cx;
      tripe(x + px, y, y + py + 6);
      tambor(x + px, y + py + vibra(e.s, 0.5, 40, 16), 11.2, 6.4, '#c4cad1', 5);
    });
    tresD({ zf: 0.9, d: 0.24, pe: 1, sol: 1, nome: 'tom' }, () => {
      const [px, py] = K.tom;
      Ln(c, 1.6, '#8b929c', x + px + 6, y + py + 10, x - 3, y - 34);
      c.save();
      c.translate(x + px, y + py);
      c.rotate(0.08);
      tambor(0, 0, 11, 12.6, cor, 5);
      c.restore();
    });
    tresD({ zf: 1.0, d: 0.44, pe: 1, sol: 1, nome: 'bumbo' }, () => {
      const by = y - 20.4,
        p = calm ? 0 : Math.exp(-e.k * 16) * 0.7;
      for (const l of [-1, 1]) Ln(c, 1.8, '#8b929c', x + l * 17, by + 9, x + l * 24, y - 0.4);
      O(c, x, by, 20.4, frio(cor, 0.34));
      O(c, x, by, 19.6, cor);
      O(c, x, by, 17.6, '#c4cad1');
      O(c, x, by, 16.8, '#c6baa4');
      O(c, x, by, 14.6 + p, '#d6cbb6');
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + 0.39;
        c.save();
        c.translate(x + Math.cos(a) * 18.6, by + Math.sin(a) * 18.6);
        c.rotate(a);
        R(c, -2.2, -1.1, 4.6, 2.2, 0.8, '#e6eaee');
        c.restore();
      }
      txt(sigla, x, by + 5 + p * 0.4, 14.6, '#2b2320');
      O(c, x + 8.4, by + 9, 3.1, '#1c1a20');
      O(c, x + 8.4, by + 9, 3.1, '#00000000');
    });
  }

  /* ---------- amplificadores ---------- */
  function ampli(x, y0, w, h, cor, z = 0.36) {
    tresD({ zf: z, d: 0.3, pe: 1, sol: 1, nome: 'ampli' + Math.round(x) }, () => {
      const H = 11;
      R(c, x - w / 2, y0 - h, w, h, 2, '#1b1b20');
      R(c, x - w / 2 + 2, y0 - h + 2, w - 4, h - 4, 1.4, cor);
      for (let i = 1; i < h / 3.2 - 1; i++)
        Ln(c, 0.5, '#00000030', x - w / 2 + 2.4, y0 - h + 2 + i * 3.2, x + w / 2 - 2.4, y0 - h + 2 + i * 3.2);
      for (const d of h > 44 ? [0.29, 0.71] : [0.5]) {
        O(c, x, y0 - h * d, Math.min(w, h * (h > 44 ? 0.5 : 1)) * 0.36, '#00000026');
        O(c, x, y0 - h * d, 4, '#0000002e');
      }
      // cabeçote com luz acesa e botões
      R(c, x - w / 2 + 1, y0 - h - H, w - 2, H, 1.8, '#1b1b20');
      R(c, x - w / 2 + 3, y0 - h - H + 5.6, w - 6, 3.6, 0.6, '#c9a35a');
      for (let i = 0; i < 6; i++) O(c, x - w / 2 + 6 + i * ((w - 15) / 5), y0 - h - H + 7.4, 1, '#17171a');
      O(c, x + w / 2 - 5, y0 - h - H + 7.4, 1.1, '#ff5a3c');
      Ln(c, 1.4, '#3a3d45', x - 5, y0 - h - H - 0.6, x + 5, y0 - h - H - 0.6);
    });
  }
  // quem toca sozinho (o violeiro da feira, o Téo em casa): um dedilhado calmo, com troca de acorde a cada compasso
  function solo(k) {
    const bt = k == 'musico' ? 1.65 : 2.1,
      b = calm ? 0.3 : T * bt,
      u = (b * 2) % 1;
    return {
      tp: 'guit',
      fase: 'toca',
      f: 0.45,
      fz: 0,
      b,
      no: [0, 5, 7, 3][Math.floor(b / 4) % 4],
      n: u / (2 * bt),
      vn: (1 - u) / (2 * bt),
      l: 9,
      k: (b % 1) / bt,
      c: 9,
      canta: 0,
      aceno: 0,
    };
  }
  // o que cada músico precisa saber neste instante
  function agora(B, f0 = 0) {
    const w = Som.vem,
      z = Som.faz;
    return {
      fase: B.fase,
      f: B.f || 0,
      fz: f0,
      b: Som.tempo(),
      no: B.no || 0,
      n: z('n'),
      l: z('l'),
      k: z('k'),
      s: z('s'),
      h: z('h'),
      c: z('c'),
      o: z('o'),
      bq: z('b'),
      vn: w('n'),
      vk: Math.min(w('n'), w('k')),
      vh: w('h'),
      vs: w('s'),
      vo: w('o'),
      vb: w('b'),
      // agradecimento: sobe logo depois do último acorde e desce em seguida
      aceno: B.fase == 'palmas' ? sua(Som.desde() / 0.5) * sua((3.4 - Som.desde()) / 0.6) : 0,
    };
  }
  return { musico, bateria, ampli, agora, solo, KIT };
})();
