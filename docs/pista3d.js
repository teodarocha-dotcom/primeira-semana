// Estrada e paradas no visual novo: a pista com relevo, a mata em várias distâncias, ponte, túnel e mar.
// Tudo o que se repete vira carta (M3.carta): desenha uma vez e depois só muda de lugar.
const PISTA3 = (() => {
  const UN = 71.4,
    hv = (a, b, x) => ((x = cl((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
    CAVA = 2.9, // do asfalto até o leito do rio, em metros
    NEVE = [0.55, 0.42, 0.34, 0.26, 0.2];
  // d0 e dk dizem que distância da estrada fica na linha do piloto e quantos metros vale cada unidade do corte
  let d0 = 3,
    dk = 0.085,
    ox = 0,
    TR = 0; // na trilha do mirante o relevo é outro
  const ZP = (d) => 1.9 + (d - d0) * dk,
    alt = (x) => (TR ? FL - 41 - chao(x) : 208 - piso(x)) / UN,
    Y = (x) => (TR ? chao(x) + 41 : FL + piso(x) - 208),
    incl = (x, l) => (alt(x + l / 2) - alt(x - l / 2)) / (l / UN),
    // quanto do relevo da pista chega àquela distância
    freio = (z) => {
      const a = ZP(-66);
      return z > a ? 1 : z > -14 ? 0.55 + (0.45 * (z + 14)) / (a + 14) : z > -40 ? 0.1 + (0.45 * (z + 40)) / 26 : 0.1;
    },
    // altura média entre as duas pontas de uma peça comprida, para uma emendar na outra
    assenta = (x, l) => FL - ((alt(x - l / 2) + alt(x + l / 2)) / 2) * UN,
    solo = (x, z) => FL - alt(x) * freio(z) * UN,
    noAr = (x) => ponte(x - 60) || ponte(x + 60),
    noTun = (x, f = 260) => tunel(x - f) || tunel(x + f),
    perto = (x, f) => {
      const i = Math.round(x / LT);
      return (i > 0 && Math.abs(x - i * LT) < f) || x < 420;
    };
  // os pontos de uma fileira que aparecem na tela àquela distância
  function fila(z, passo, sd, f) {
    const cx = cam + vw / 2 + ox * 0,
      m = M3.meia(z) + 160;
    for (let i = Math.floor((cx - m) / passo); i * passo < cx + m; i++) f(i * passo + hx(i * 3 + sd) * passo * 0.6, i);
  }
  const bioEm = (x) => {
    const i = Math.max(0, Math.floor((x - 700) / LT)),
      k = i ? hv(700 + i * LT, 3100 + i * LT, x) : 1;
    return hx(Math.round(x)) < k ? i % 4 : (i + 3) % 4;
  };
  // árvore da paisagem: três jeitos de cada, no tamanho que for preciso
  function pe3(t, x, z, e, i) {
    const v = ((i % 3) + 3) % 3,
      n = nightK(S.t);
    M3.carta(
      {
        ch: 'pe' + t + v,
        tp: 'bicho',
        nome: 'arvore',
        x,
        y: solo(x, z),
        gh: alt(x),
        z,
        esc: e,
        nit: 0.8,
        semS: z < -6,
      },
      () => (t == 1 ? pinho(0, FL, 1 + v * 0.1, n) : t == 2 ? coqueiro(0, FL, 1, n) : arvore(0, FL, 0.9, n, v)),
    );
  }
  function capim(x, z, e, cor, i) {
    const v = ((i % 3) + 3) % 3;
    M3.carta(
      { ch: 'cap' + cor + v, tp: 'bicho', nome: 'capim', x, y: solo(x, z), gh: alt(x), z, esc: e, semS: 1 },
      () => {
        for (let j = 0; j < 26; j++) {
          const r = hx(j * 3.1 + v * 17),
            a = (hx(j * 7.7 + v * 5) - 0.5) * 54,
            h = (7 + r * 17) * (1 - Math.abs(a) / 48),
            t = a * 0.22 + (r - 0.5) * 9;
          Pt(c, r < 0.35 ? esfria(cor, 0.16) : r < 0.75 ? cor : aclara(cor, 0.1), [
            'M',
            a - 1.3,
            FL + 1,
            'Q',
            a + t * 0.2,
            FL - h * 0.6,
            a + t,
            FL - h,
            'Q',
            a + t * 0.4 + 1.2,
            FL - h * 0.5,
            a + 1.3,
            FL + 1,
            'Z',
          ]);
        }
      },
    );
  }
  // o que cresce de um lado e do outro, do horizonte até perto da câmera
  function mata(X) {
    const n = X.n;
    for (const [z, passo, sd, ch] of [
      [-36, 300, 90, 0.95],
      [-25, 260, 70, 0.85],
      [-16, 280, 50, 0.7],
      [-10, 330, 30, 0.5],
    ]) {
      if (X.mar && z < X.zmar + 1.2) continue;
      fila(z, passo, sd, (x, i) => {
        const h = hx(i * 5 + sd),
          b = bioEm(x);
        if (noTun(x, 420) || ponte(x - 260) || ponte(x + 260) || ponte(x)) return;
        if (perto(x, z > -12 ? 460 : 0) && x > 420) return;
        const e = 2.1 + hx(i + sd) * 1.3;
        if (b == 1) {
          if (h < ch + 0.25) pe3(1, x, z, e * 1.15, i);
          if (h < ch * 0.7) pe3(1, x + 110, z - 0.6, e * 0.9, i + 1);
        } else if (b == 3) {
          if (h < ch * 0.5) pe3(2, x, z, e * 0.9, i);
        } else if (h < ch * 0.55) pe3(0, x, z, e, i);
        else if (z > -17 && b == 0 && h > 0.86)
          M3.carta(
            { ch: 'gado' + (i & 1), tp: 'bicho', nome: 'gado', x, y: solo(x, z), gh: alt(x), z, esc: 1.35, semS: 1 },
            () => vaca(0, FL, i & 1 ? 1 : -1, n),
          );
        else if (z > -17 && b == 0 && h > 0.76)
          M3.carta(
            { ch: 'feno', tp: 'bicho', nome: 'feno', x, y: solo(x, z), gh: alt(x), z, esc: 1.7, semS: 1 },
            () => {
              for (let r = 15; r > 1; r -= 2.6) O(c, 0, FL - 13, r, Math.round(r) % 2 ? '#e3c56a' : '#cba94a');
            },
          );
      });
    }
    // cafezal: fileiras de pés baixos no plano atrás da cerca
    if (X.bA == 0 || X.bB == 0)
      for (const z of [-7.4, -8.4, -9.4])
        fila(z, 150, 11 + z, (x, i) => {
          if (bioEm(x) || perto(x, 520) || hx(Math.floor(x / 1500) + 5) > 0.55) return;
          M3.carta(
            { ch: 'cafe3', tp: 'bicho', nome: 'cafezal', x, y: solo(x, z), gh: alt(x), z, esc: 1.25, semS: 1 },
            () => {
              for (let j = 0; j < 4; j++) {
                O(c, j * 27 - 40, FL - 15, 17, j & 1 ? '#3f7d4a' : '#377243', 16);
                O(c, j * 27 - 45, FL - 21, 9, '#5a9a58', 8);
                for (let q = 0; q < 5; q++) O(c, j * 27 - 50 + q * 5, FL - 10 - ((q * 7) % 13), 1.5, '#c2382f');
              }
            },
          );
        });
  }
  const chapa = (x, z, ch, o, f) =>
    M3.carta({ ch, tp: 'peca', pe: 1, d: 0.06, x, y: solo(x, z), gh: alt(x), z, esc: 1, ...o }, f);
  // beira de lá: cerca, placas, pedras e o verde miúdo
  function beira(X, q) {
    const { n, d } = X,
      L = cam - 260,
      D = cam + vw + 260,
      zc = ZP(-70);
    for (let i = Math.floor(L / 190); i * 190 < D; i++) {
      const x = i * 190 + hx(i + 7) * 90,
        h = hx(i),
        b = Math.max(0, Math.floor((x - 900) / LT)) % 4,
        z = zc - hx(i + 3) * 1.4;
      if (perto(x, 420) || ponte(x) || ponte(x + 150) || noTun(x, 320)) continue;
      if (h > 0.93) {
        chapa(x, zc, 'transito' + (b == 1 ? 'c' : b == 3 ? 40 : 60), { esc: 1.45 }, () => {
          R(c, -2, FL - 62, 4, 62, 1, '#6b727c');
          if (b == 1) {
            c.save();
            c.translate(0, FL - 74);
            c.rotate(0.7854);
            R(c, -15, -15, 30, 30, 4, '#f6b93b');
            c.restore();
            Pt(c, 0, ['M', -5, FL - 66, 'Q', -6, FL - 78, 4, FL - 80, 'L', 7, FL - 80], '#2b2320', 2.6);
          } else {
            O(c, 0, FL - 74, 15, '#d8432f');
            O(c, 0, FL - 74, 11, '#fff6e6');
            txt(b == 3 ? '40' : '60', 0, FL - 69.5, 12.5, '#2b2320');
          }
        });
        continue;
      }
      if (Math.abs(((x + KM / 2) % KM) - KM / 2) < 80) continue;
      if (b == 0 || b == 2) {
        if (h < 0.24) pe3(0, x, z, 1.7 + hx(i + 5) * 0.7, i);
        else if (h < 0.7)
          M3.carta(
            {
              ch: 'cerca',
              tp: 'bicho',
              nome: 'cerca',
              x,
              y: assenta(x, 170),
              gh: alt(x),
              z: zc,
              esc: 1.2,
              inc: incl(x, 170),
              semS: 1,
            },
            () => {
              for (let j = 0; j < 4; j++) {
                R(c, j * 48 - 74, FL - 28, 4.4, 30, 1, '#8f6a45');
                if (j < 3)
                  for (const dy of [-23, -12]) Ln(c, 1.4, '#7b6a55', j * 48 - 72, FL + dy, j * 48 - 24, FL + dy);
              }
            },
          );
      } else if (b == 1) {
        if (h < 0.62) pe3(1, x, z, 1.9 + hx(i + 5) * 0.9, i);
        else if (h < 0.8)
          M3.carta({ ch: 'pedra', tp: 'bicho', nome: 'pedra', x, y: solo(x, z), gh: alt(x), z, esc: 1.5 }, () =>
            pedrao(0, FL + 2, 1, n),
          );
      } else if (h < 0.34) pe3(2, x, z, 1.7 + hx(i + 5) * 0.5, i);
    }
    // capim dos dois lados: na frente ele passa depressa e dá a sensação de velocidade
    const cor = ['#5f9140', '#3f7540', '#66953f', '#a5a45c'];
    for (const [z, passo, sd, e] of [
      [ZP(-68), 96, 3, 1.2],
      [ZP(-84), 130, 13, 1.5],
      [ZP(50), 88, 23, 1.15],
      [ZP(66), 120, 33, 1.5],
    ])
      fila(z, passo, sd, (x, i) => {
        if (hx(i + sd) > 0.62 || noAr(x) || noTun(x, 20) || (d0 < 0 && z < 2 && perto(x, 340))) return;
        capim(x, z, e * (0.8 + hx(i * 7 + sd) * 0.5), cor[bioEm(x)], i);
      });
    // balizadores da beira de cá
    for (let i = Math.floor(L / 300); i * 300 < D; i++) {
      const x = i * 300 + 60;
      if (noAr(x) || noTun(x, 0)) continue;
      M3.carta(
        { ch: 'baliza', tp: 'bicho', nome: 'baliza', x, y: solo(x, ZP(46)), gh: alt(x), z: ZP(46), esc: 1.7 },
        () => {
          R(c, -2, FL - 17, 4, 18, 1, '#f3ede2');
          R(c, -2, FL - 13, 4, 4, 0, '#ff6a4a');
        },
      );
    }
    for (let i = Math.max(1, Math.floor(L / KM)); i * KM < D; i++) {
      if (i % TRECHO == 0 || noAr(i * KM) || noTun(i * KM, 0)) continue;
      chapa(i * KM, zc + 0.3, 'km' + i, { esc: 1.7, d: 0.12 }, () => {
        R(c, -8, FL - 26, 16, 27, [5, 5, 0, 0], '#f3ede2');
        R(c, -8, FL - 26, 16, 7, [5, 5, 0, 0], '#d8432f');
        txt(String(i), 0, FL - 6, i > 9 ? 10 : 12, '#2b2320');
      });
    }
    const sinal = (x, a, b) => chapa(x, ZP(-74), 'placa' + a, { esc: 1.75, d: 0.08 }, () => placa(0, FL, a, b, n));
    const i0 = Math.round(X.meio / LT);
    for (const ip of [i0 - 1, i0, i0 + 1]) {
      const x = ip * LT - d * KM;
      if (ip >= 0 && x > L && x < D && x > 300 && !(q.pe && ip == q.pe))
        sinal(x, ip ? parada(ip).n : 'Três Corações', '1 km');
    }
    if (X.vao && vis(X.vao[2] - 160, 200)) sinal(X.vao[2] - 160, 'Ponte do Rio Verde', 'devagar');
    if (X.tun) {
      const xp = d > 0 ? X.tun[0] - 420 : X.tun[1] + 420;
      if (vis(xp, 200)) sinal(xp, 'Túnel da Serra', 'acenda o farol');
    }
    for (const o of q.ob) {
      if (o.t != 8) continue;
      const x = d > 0 ? o.x - 520 : o.x + o.w + 520;
      if (vis(x, 90))
        chapa(x, zc, 'obras', { esc: 1.4 }, () => {
          R(c, -2.5, FL - 62, 5, 62, 1, '#6b727c');
          c.save();
          c.translate(0, FL - 78);
          c.rotate(0.7854);
          R(c, -21, -21, 42, 42, 5, '#f0921e');
          c.restore();
          txt('OBRAS', 0, FL - 74, 10.5, '#2b2320');
        });
    }
    if (L < 420)
      chapa(116, ZP(-66), 'portal', { esc: 1.7, d: 0.14 }, () => {
        for (const x of [-108, 100]) R(c, x, FL - 160, 8, 160, 2, '#6b727c');
        R(c, -118, FL - 166, 238, 10, 3, '#6b727c');
        R(c, -86, FL - 156, 172, 60, 6, '#1f7a4a');
        txt('Boa viagem', 0, FL - 128, 18, '#fff6e6');
        txt('volte sempre', 0, FL - 109, 12, '#cfe9d6');
      });
  }
  // túnel em corte: a parede de lá com as luminárias e, por cima, a rocha do morro
  function tunel3(X) {
    const [a0, b0] = X.tun,
      L = cam - 420,
      D = cam + vw + 420,
      z = ZP(-62);
    for (let i = Math.max(0, Math.floor((L - a0) / 300)); i * 300 < Math.min(D, b0) - a0; i++) {
      const x = a0 + i * 300;
      M3.carta(
        {
          ch: 'tunpar' + (i % 3 == 1),
          tp: 'peca',
          nome: 'tunel',
          d: 0.14,
          x,
          y: assenta(x + 150, 300),
          gh: alt(x + 150),
          z,
          semS: 1,
          xm: x + 150,
          inc: incl(x + 150, 300),
        },
        () => {
          R(c, 0, FL - 330, 301, 336, 0, '#8b8f97');
          R(c, 0, FL - 92, 301, 98, 0, '#5f656e');
          R(c, 0, FL - 98, 301, 7, 0, '#e8dfc8');
          for (const k of [0, 100, 200]) R(c, k, FL - 330, 2.4, 232, 0, '#7a7e86');
          R(c, 92, FL - 292, 116, 12, 4, '#30343b');
          R(c, 96, FL - 289, 108, 7, 3, '#ffeeb8');
          glow(150, FL - 270, 190, '#ffe0a0', 0.9);
          if (i % 3 == 1) {
            R(c, 246, FL - 176, 34, 20, 3, '#2f9a5b');
            Pt(c, '#fff6e6', [
              'M',
              252,
              FL - 164,
              'L',
              264,
              FL - 164,
              'L',
              264,
              FL - 159,
              'L',
              275,
              FL - 166,
              'L',
              264,
              FL - 173,
              'L',
              264,
              FL - 168,
              'L',
              252,
              FL - 168,
              'Z',
            ]);
          }
        },
      );
    }
    const alto = (x) => morroTunel(x, a0, b0) * 3.1;
    for (let i = Math.floor((Math.max(L, a0 - 420) - a0) / 300); i * 300 < Math.min(D, b0 + 420) - a0; i++) {
      const x = a0 + i * 300,
        dentro = x >= a0 - 1 && x + 300 <= b0 + 1;
      M3.carta(
        {
          ch: 'tunroc' + x,
          tp: 'peca',
          nome: 'rocha',
          d: 0.5,
          x,
          y: assenta(x + 150, 300),
          gh: alt(x + 150),
          z: z + 0.55,
          nit: 0.5,
          xm: x + 150,
          inc: dentro ? incl(x + 150, 300) : 0,
          semS: 1,
        },
        () => {
          const base = dentro ? FL - 318 : FL + 8,
            p = ['M', 0, base];
          for (let k = 0; k <= 300; k += 20) p.push('L', k, Math.min(base, FL - alto(x + k)));
          p.push('L', 300, base, 'Z');
          Pt(c, '#6f685e', p);
          // camadas de pedra, contínuas de um pedaço para o outro
          c.save();
          c.beginPath();
          c.moveTo(0, base);
          for (let k = 0; k <= 300; k += 20) c.lineTo(k, Math.min(base, FL - alto(x + k)));
          c.lineTo(300, base);
          c.closePath();
          c.clip();
          const veio = (r, u) => base - 40 - r * 74 + 16 * Math.sin(u * 0.011 + r * 1.9) + 7 * Math.sin(u * 0.031 + r);
          for (let r = 0; r < 11; r++) {
            const q = ['M', 0, veio(r, x)];
            for (let k = 20; k <= 300; k += 20) q.push('L', k, veio(r, x + k));
            for (let k = 300; k >= 0; k -= 20)
              q.push('L', k, veio(r, x + k) + 22 + 9 * Math.sin((x + k) * 0.02 + r * 2.7));
            Pt(c, r % 3 == 1 ? '#7e766a' : '#625c53', [...q, 'Z']);
          }
          c.restore();
          // mato na crista
          const m = ['M', 0, FL - alto(x) + 34];
          for (let k = 0; k <= 300; k += 20) m.push('L', k, FL - alto(x + k) - 4);
          for (let k = 300; k >= 0; k -= 20) m.push('L', k, Math.min(base, FL - alto(x + k) + 26 + (k % 40 ? 14 : 0)));
          Pt(c, '#4f8a57', [...m, 'Z']);
          if (dentro) R(c, 0, FL - 322, 301, 8, 0, '#4a463f');
        },
      );
    }
    for (const [x, s] of [
      [a0, -1],
      [b0, 1],
    ])
      if (vis(x, 300))
        M3.carta(
          {
            ch: 'boca' + s,
            tp: 'peca',
            nome: 'boca',
            d: 0.4,
            x: x + s * 24,
            y: solo(x, z),
            gh: alt(x),
            z: z + 0.85,
            semS: 1,
          },
          () => {
            R(c, -26, FL - 352, 52, 358, 5, '#b9b4a8');
            for (let j = 0; j < 9; j++) R(c, -26, FL - 352 + j * 40, 52, 2.4, 0, '#99948a');
          },
        );
  }
  function ponte3(X) {
    const [, , a0, b0] = X.vao,
      L = Math.max(a0, cam - 300),
      D = Math.min(b0, cam + vw + 300);
    for (let i = Math.floor((L - a0) / 90); i * 90 + a0 < D; i++) {
      const x = a0 + i * 90 + 45;
      for (const z of [ZP(-59), ZP(43)])
        M3.carta(
          { ch: 'mureta', tp: 'bicho', nome: 'mureta', x, y: assenta(x, 90), gh: alt(x), z, inc: incl(x, 90) },
          () => {
            R(c, -4, FL - 40, 8, 42, 1.5, '#d9d6cf');
            for (const dy of [-37, -22]) R(c, -46, FL + dy, 92, 5, 1, '#eceae4');
          },
        );
      if (i % 5 == 2)
        M3.carta({ ch: 'pilar', tp: 'peca', nome: 'pilar', d: 0.6, x, y: Y(x), gh: alt(x), z: ZP(40), semS: 1 }, () => {
          R(c, -34, FL + 40, 68, 20, 2, '#b4b0a7');
          R(c, -22, FL + 58, 44, 150, 0, '#a19d94');
        });
    }
  }
  // barcos no mar, bem longe
  function barcos(X) {
    if (X.zmar < -60) return;
    fila(-34, 1500, 17, (x, i) =>
      M3.carta(
        {
          ch: 'barco' + (i & 1),
          tp: 'bicho',
          nome: 'barco',
          x,
          y: FL + 20 + Math.sin(T * 1.1 + i) * 2,
          z: -34,
          esc: 3,
          semS: 1,
        },
        () => {
          Pt(c, '#fff6e6', ['M', 0, FL - 40, 'L', 22, FL - 6, 'L', 0, FL - 6, 'Z']);
          Pt(c, i & 1 ? '#f0921e' : '#d8432f', ['M', -2, FL - 32, 'L', -16, FL - 6, 'L', -2, FL - 6, 'Z']);
          R(c, -20, FL - 5, 44, 7, [0, 0, 7, 7], '#7b4a2f');
        },
      ),
    );
  }
  // serras do fundo, em azulejos que acompanham a câmera mais devagar
  function serras(b, alf, n) {
    const l = 420;
    PAISAGEM[b].forEach(([k, f], j) => {
      if (!k) return;
      const c0 = cam,
        v0 = vw,
        a = cam - cam * k;
      for (let i = Math.floor((a - 90) / l); i * l < a + vw / 0.86 + 60; i++) {
        TLH = 1;
        cam = i * l;
        vw = l;
        try {
          M3.carta(
            {
              ch: `serra${b}_${j}_${i}_${Math.round(n * 4)}`,
              tp: 'longe',
              nome: 'serra',
              x: 0,
              z: -99,
              k,
              lin: b == 3 ? 98 : 150 + j * 2.5,
              nev: NEVE[j],
              alf,
              corta: [i * l - 0.6, i * l + l + 0.6],
              nit: 0.8,
            },
            () => f(n, cam - 20, vw + 40),
          );
        } finally {
          TLH = 0;
          cam = c0;
          vw = v0;
        }
      }
    });
  }
  // o que está na pista: carros, obstáculos, notas e o piloto
  let nc = 0;
  function transito3(q) {
    for (const o of q.tr) {
      if (!vis(o.x, 420)) continue;
      const z = ZP(o.v < 0 ? -22 : 13);
      M3.carta(
        {
          ch: 'carro' + (o.id ||= ++nc),
          vivo: 1,
          tp: 'bicho',
          nome: 'carro',
          x: o.x,
          y: Y(o.x),
          gh: alt(o.x),
          z,
          esc: 1.12,
          gira: Math.atan(incl(o.x, 120)),
        },
        () => carro({ ...o, x: 0 }, FL, 1),
      );
      if (nightK(S.t) > 0.3 || noTun(o.x, 0))
        M3.brilho(o.x + (o.v < 0 ? -80 : 80), Y(o.x) - 30, 110, '#fff1c0', 0.7, z + 0.3);
    }
  }
  function obstaculo3(q, o, n) {
    const d = q.dir,
      dd = trilho(d, o.k),
      z = ZP(dd),
      y = Y(o.x),
      put = (x, ch, ex, f) => M3.carta({ ch, tp: 'bicho', nome: ch, x, y: Y(x), gh: alt(x), z, ...ex }, f),
      cone = (x, caido) =>
        put(x, 'cone' + !!caido, {}, () => {
          c.save();
          c.translate(0, FL);
          if (caido) c.rotate(1.35);
          R(c, -11, -3, 22, 4, 1, '#d97a10');
          Pt(c, '#f0921e', ['M', -7, -3, 'L', -2.5, -30, 'L', 2.5, -30, 'L', 7, -3, 'Z']);
          Pt(c, '#fff6e6', ['M', -5.2, -14, 'L', -3.8, -22, 'L', 3.8, -22, 'L', 5.2, -14, 'Z']);
          c.restore();
        }),
      cavalete = (x, caido) =>
        put(x, 'cavalete' + !!caido, {}, () => {
          c.save();
          c.translate(0, FL);
          if (caido) c.rotate(-1.3);
          for (const dx of [-15, 13]) Ln(c, 3, '#6b727c', dx - 3, 0, dx + 1, -30, dx + 5, 0);
          R(c, -22, -34, 44, 13, 2, '#fff6e6');
          for (let i = 0; i < 4; i++)
            Pt(c, '#f0921e', [
              'M',
              -20 + i * 11,
              -21,
              'L',
              -14 + i * 11,
              -34,
              'L',
              -8 + i * 11,
              -34,
              'L',
              -14 + i * 11,
              -21,
              'Z',
            ]);
          c.restore();
        }),
      mancha = (f) =>
        tresD({ tp: 'chao' }, () => {
          c.save();
          c.translate(0, FL + dd);
          f(o.x);
          c.restore();
        });
    if (nightK(S.t) > 0.35 || tunel(q.x)) {
      const e = (o.x - q.x) * d;
      if (e > -20 && e < 420) M3.brilho(o.x + (o.w || 0) / 2, y - 12, 60, '#fff1c0', 0.5, z + 0.3);
    }
    if (o.t == 9) {
      put(o.x, 'vaca', { vivo: 1, esc: 1.25 }, () => {
        c.save();
        c.translate(-o.x, 0);
        vaca(o.x, FL, d > 0 ? -1 : 1, n);
        c.restore();
      });
    } else if (o.t == 10)
      put(o.x, 'galho', {}, () => {
        Ln(c, 5, '#7b4a2f', -28, FL - 2, -4, FL - 8, 26, FL - 3);
        Ln(c, 3, '#7b4a2f', -4, FL - 8, 6, FL - 20);
        Ln(c, 3, '#7b4a2f', 10, FL - 6, 22, FL - 16);
        for (const [dx, dy, r] of [
          [6, -22, 7],
          [22, -18, 6],
          [-18, -8, 6],
          [14, -25, 6],
          [27, -13, 5],
        ])
          O(c, dx, FL + dy, r, dx % 4 ? '#4f8a44' : '#63a04f', r * 0.7);
      });
    else if (o.t == 0)
      mancha((x) => {
        Pt(c, '#33343a', [
          'M',
          x - 24,
          1,
          'Q',
          x - 20,
          -7,
          x - 6,
          -6,
          'Q',
          x + 8,
          -9,
          x + 20,
          -4,
          'Q',
          x + 28,
          1,
          x + 17,
          6,
          'Q',
          x + 2,
          10,
          x - 12,
          7,
          'Q',
          x - 23,
          6,
          x - 24,
          1,
          'Z',
        ]);
        O(c, x + 1, 1.4, 16, '#1b1c20', 4.2);
        Ln(c, 1.3, '#26272c', x - 22, 0, x - 34, -3, x - 41, 2);
        Ln(c, 1.3, '#26272c', x + 22, 1, x + 34, 5);
      });
    else if (o.t == 1) cone(o.x, o.h);
    else if (o.t == 2)
      mancha((x) => {
        O(c, x, 1, 37, '#6f8f9c', 6.4);
        O(c, x - 6, 0, 24, '#a9cbd6', 3.6);
      });
    else if (o.t == 3)
      put(o.x, 'pedras', {}, () => {
        O(c, 0, FL - 6, 15, '#7d7f86', 11);
        O(c, -4, FL - 10, 6, '#9a9ca3', 3.6);
        O(c, 17, FL - 3, 6, '#6d6f76', 4.4);
      });
    else if (o.t == 4)
      mancha((x) => {
        O(c, x, 1, 36, '#d9c48c', 6);
        O(c, x + 12, 2, 18, '#e8d7a4', 3.4);
      });
    else if (o.t == 5)
      mancha((x) => {
        O(c, x, 1, 35, '#7a766e', 5.6);
        for (let i = 0; i < 16; i++)
          O(c, x - 30 + ((i * 17) % 60), -3 + ((i * 7) % 9), 2 + (i % 3) * 0.7, i % 2 ? '#c9c4b8' : '#8f8b82');
      });
    else if (o.t == 6) cavalete(o.x, o.h);
    else if (o.t == 7)
      put(o.x, 'pneu', {}, () => {
        O(c, 12, FL - 6, 16, '#1b1b1f', 7);
        O(c, 12, FL - 7.5, 8, '#4a4d55', 3);
        Pt(c, 0, ['M', -22, FL, 'L', -12, FL - 19, 'L', -2, FL, 'Z'], '#d8432f', 3.4);
      });
    else {
      const ini = d > 0 ? o.x : o.x + o.w;
      cavalete(ini, o.h);
      for (let x = o.x + 34; x < o.x + o.w - 20; x += 62) cone(x, o.h && Math.abs(x - ini) < 230);
      cavalete(d > 0 ? o.x + o.w : o.x, 0);
    }
  }
  function piloto(q, n, breu) {
    const d = q.dir,
      z = ZP(trilho(d, q.kp)),
      y = FL + q.y - 208;
    M3.carta(
      {
        ch: 'piloto' + d,
        vivo: 1,
        tp: 'bicho',
        nome: 'teo',
        x: q.x,
        y,
        gh: alt(q.x),
        z,
        gira: -(q.a * d + (q.tk - q.kp) * 0.07 * (d > 0 ? 1 : -1)),
      },
      () => {
        c.save();
        c.scale(d, 1);
        moto(c, 0, FL + 2, 1, q.od / 13, 1);
        person(c, 'teo', -9, FL - 13.5, 0.95, { sit: 1, ride: 1, arm: 'bar', helm: 1, mood: 1 });
        c.restore();
      },
    );
    if (n > 0.3 || breu > 0.2) {
      M3.brilho(q.x + d * 58, y - 42, 60, '#fff1c0', 0.8, z);
      M3.luz(q.x + d * 150, y - 40, 150, '#fff1c0', 1.2 * Math.max(n, breu), z + 0.2);
    }
  }
  // chão, água e clima do quadro
  function terreno(q, X) {
    const { bA, bB, k } = X,
      p3 = (bB == 3 ? k : 0) + (bA == 3 && k < 1 ? 1 - k : 0),
      s1 = (bB == 1 ? k : 0) + (bA == 1 && k < 1 ? 1 - k : 0),
      agua = [];
    X.mar = p3 > 0;
    X.zmar = p3 > 0 ? -170 + (170 - (d0 < 0 ? 12.5 : 15)) * hv(0, 0.8, p3) : -400;
    X.tun = vaoTunel(cam - 500, cam + vw + 500);
    X.vao = vaoPonte(cam - 700, cam + vw + 700);
    if (X.mar) agua.push({ x0: cam - 3e4, x1: cam + vw + 3e4, z0: -420, z1: X.zmar + 0.8, y: -0.2, cor: '#3a9db2' });
    if (X.vao) agua.push({ x0: X.vao[2] - 200, x1: X.vao[3] + 200, z0: -170, z1: 13, y: -CAVA + 0.75, cor: '#6d9c9c' });
    const cavaEm = (x) =>
      X.vao ? -CAVA * hv(X.vao[2] + 30, X.vao[2] + 330, x) * hv(X.vao[3] - 30, X.vao[3] - 330, x) : 0;
    X.breu = X.tun ? hv(X.tun[0] - 60, X.tun[0] + 260, X.xc) * hv(X.tun[1] + 60, X.tun[1] - 260, X.xc) : 0;
    const ip = Math.round(X.xc / LT),
      nb = s1 * cl((540 - S.t) / 110, 0, 1) * (1 - X.breu);
    M3.pista({
      d0,
      dk,
      ox,
      h: (x) => alt(x + ox),
      hv: (x) => cavaEm(x + ox),
      za: ZP(-66),
      zb: ZP(46),
      zmar: X.mar ? X.zmar : -400,
      vg: X.vg,
      areia: hv(0.2, 0.9, p3),
      agua: agua.map((a) => ({ ...a, x0: a.x0 - ox, x1: a.x1 - ox })),
      ponte: X.vao && [X.vao[2] - ox, X.vao[3] - ox],
      tun: X.tun,
      breu: X.breu,
      nevoa: cl(nb, 0, 1),
      patio: ip > 0 && Math.abs(ip * LT - X.xc) < 1600 ? [ip * LT, 330] : null,
      pc: { cafe: '#a08d74', mirante: '#8d8a84', posto: '#7b7f87', praia: '#dcc792' }[parada(Math.max(1, ip)).k],
    });
  }
  function cena(q, X) {
    const { n, bA, bB, k } = X;
    ceuAberto(cam + vw * 0.72, d0 < 0 ? 40 : 46, n, 0.03);
    serras(bB, 1, n);
    if (k < 1) serras(bA, Math.round((1 - k) * 20) / 20, n);
    if (X.mar) barcos(X);
    mata(X);
    beira(X, q);
    if (X.tun) tunel3(X);
    if (X.vao) ponte3(X);
    const ip = Math.round(X.meio / LT);
    if (ip > 0 && Math.abs(ip * LT - X.meio) < 420 + vw) {
      const p = parada(ip);
      c.save();
      c.translate(0, FL - piso(p.x) - PATIO);
      predio(p, n);
      c.restore();
      if (p.k == 'mirante') (pe3(1, p.x + 190, ZP(-112), 2.6, 1), pe3(1, p.x - 210, ZP(-108), 2.2, 0));
      if (p.k == 'praia') (pe3(2, p.x - 250, ZP(-96), 1.9, 0), pe3(2, p.x + 300, ZP(-94), 1.7, 1));
    }
    transito3(q);
    if (nightK(S.t) > 0.99 && !X.mar) return;
  }
  /* a trilha do mirante: terra batida com dois sulcos, pinheiral dos dois lados e o deque no fim */
  function trilha3(q) {
    d0 = 3;
    dk = 0.085;
    ox = 0;
    const n = nightK(S.t),
      z0 = ZP(3),
      carta = (ch, x, z, ex, f) =>
        M3.carta({ ch, tp: 'bicho', nome: ch, x, y: solo(x, z), gh: alt(x), z, esc: 1, ...ex }, f);
    ceuAberto(cam + vw * 0.72, 46, n, 0.03);
    serras(1, 1, n);
    M3.pista({
      d0,
      dk,
      ox,
      h: alt,
      hv: () => 0,
      za: ZP(-66),
      zb: ZP(46),
      zmar: -400,
      vg: '#6f9a4a',
      agua: [],
      terra: 1,
    });
    for (const [z, passo, sd, e, k] of [
      [-36, 210, 90, 3, 0.9],
      [-25, 190, 70, 2.7, 0.85],
      [-16, 190, 50, 2.3, 0.75],
      [-10, 220, 30, 2.1, 0.62],
      [ZP(-92), 300, 21, 1.9, 0.6],
    ])
      fila(z, passo, sd, (x, i) => {
        const h = hx(i * 5 + sd);
        if (x > EF - 420 && z > -12) return;
        if (h < k) pe3(h < 0.09 ? 0 : 1, x, z, e * (0.8 + hx(i + sd) * 0.5), i);
        else if (z > -12 && h > 0.86) carta('pedra', x, z, { esc: 1.7 }, () => pedrao(0, FL + 2, 1, n));
      });
    // beira: capim, flor do campo e pedaços de cerca
    for (const [z, passo, sd, e] of [
      [ZP(-38), 74, 3, 1],
      [ZP(-54), 96, 13, 1.3],
      [ZP(-76), 140, 17, 1.6],
      [ZP(30), 80, 23, 1],
      [ZP(44), 96, 27, 1.3],
      [ZP(64), 130, 33, 1.6],
    ])
      fila(z, passo, sd, (x, i) => {
        const h = hx(i + sd);
        if (h < 0.6) capim(x, z, e * (0.8 + hx(i * 7 + sd) * 0.5), i & 1 ? '#5f9140' : '#4f8038', i);
        else if (h > 0.8)
          carta('florzinha' + (i % 3), x, z, { esc: e, semS: 1 }, () => {
            for (let j = 0; j < 7; j++) {
              const a = (hx(j * 3 + i) - 0.5) * 44,
                b = 8 + hx(j * 7 + i) * 12;
              Ln(c, 1.3, '#4f8038', a * 0.7, FL + 1, a, FL - b);
              O(c, a, FL - b, 2.8, ['#f6c93b', '#fff6e6', '#e0568a'][((i % 3) + 3) % 3]);
              O(c, a, FL - b, 1.1, '#a5531c');
            }
          });
      });
    for (let i = Math.floor((cam - 300) / 760); i * 760 < cam + vw + 300; i++) {
      const x = i * 760 + 210;
      if (x > 300 && x < EF - 700)
        carta('cercatri', x, ZP(-62), { y: assenta(x, 150), esc: 1.1, inc: incl(x, 150), semS: 1 }, () => {
          for (let j = 0; j < 3; j++) R(c, j * 64 - 68, FL - 34, 6, 38, 1.4, '#8a5a38');
          for (const dy of [-28, -15]) R(c, -74, FL + dy, 148, 4.6, 1.6, '#a5733f');
        });
    }
    for (const o of q.ob) {
      if (!vis(o.x, 130)) continue;
      const y = Y(o.x);
      if (o.t == 0)
        carta('pedratri', o.x, z0, { y, gh: alt(o.x) }, () => {
          Pt(c, '#8a8d94', [
            'M',
            -19,
            FL + 1,
            'Q',
            -21,
            FL - 12,
            -9,
            FL - 17,
            'Q',
            3,
            FL - 22,
            12,
            FL - 14,
            'Q',
            20,
            FL - 8,
            18,
            FL + 1,
            'Z',
          ]);
          Pt(c, '#a9acb3', [
            'M',
            -14,
            FL - 8,
            'Q',
            -10,
            FL - 17,
            2,
            FL - 17,
            'Q',
            8,
            FL - 15,
            5,
            FL - 9,
            'Q',
            -4,
            FL - 6,
            -14,
            FL - 8,
            'Z',
          ]);
          O(c, 23, FL - 3, 5.4, '#7b7e85', 4);
        });
      else if (o.t == 1)
        M3.carta({ ch: 'toratri', tp: 'peca', nome: 'tora', d: 0.95, x: o.x, y, gh: alt(o.x), z: z0 + 0.45 }, () => {
          O(c, 0, FL - 9, 11, '#7b4a2f');
          O(c, 0, FL - 9, 8.4, '#e0a65c');
          O(c, 0, FL - 9, 5.6, '#c98a42');
          O(c, 0, FL - 9, 2.8, '#e0a65c');
        });
      else
        tresD({ tp: 'chao' }, () => {
          O(c, o.x, FL + 3, 44, '#6b4a2e', 9);
          O(c, o.x, FL + 3, 37, '#6f8f9c', 6.6);
          O(c, o.x - 7, FL + 2, 24, '#b5d3dc', 3.6);
        });
    }
    for (const o of q.no)
      if (!o.g && vis(o.x, 90)) {
        const y = o.y + 41 + Math.sin(T * 2.4 + o.i) * 4;
        M3.carta({ ch: 'nota', tp: 'bicho', nome: 'nota', x: o.x, y, gh: alt(o.x), z: z0, esc: 1.15, semS: 1 }, () => {
          Ln(c, 3, '#fff6e6', 4, FL, 4, FL - 18, 14, FL - 14);
          O(c, 0, FL, 6, '#f0921e', 4.8);
        });
        M3.brilho(o.x, y - 6, 26, '#ffd98a', 0.8, z0);
      }
    // chegada: o deque e a placa do mirante
    if (vis(EF - 150, 460)) {
      const x = EF - 150;
      M3.carta({ ch: 'deque', tp: 'peca', nome: 'deque', d: 1.3, x, y: Y(x), gh: alt(x), z: ZP(-34) }, () => {
        R(c, -40, FL - 6, 230, 12, 2, '#a5733f');
      });
      M3.carta(
        { ch: 'dequecerca', tp: 'peca', nome: 'dequecerca', d: 0.08, x, y: Y(x), gh: alt(x), z: ZP(-48) },
        () => {
          for (let i = 0; i < 6; i++) R(c, -38 + i * 44, FL - 48, 5, 46, 1, '#7b4a2f');
          for (const dy of [-50, -30]) R(c, -42, FL + dy, 234, 5, 1.6, '#a5733f');
        },
      );
      M3.carta(
        {
          ch: 'mirplaca',
          tp: 'peca',
          nome: 'mirplaca',
          d: 0.07,
          x: x - 96,
          y: Y(x - 96),
          gh: alt(x - 96),
          z: ZP(-40),
          esc: 1.25,
        },
        () => {
          R(c, -3, FL - 92, 6, 94, 1.4, '#7b4a2f');
          R(c, -46, FL - 112, 92, 28, 5, '#0f6b68');
          R(c, -43, FL - 109, 86, 22, 4, '#ffffff22');
          txt('Mirante', 0, FL - 93, 15, '#fff6e6');
        },
      );
    }
    M3.carta(
      { ch: 'trilheiro', vivo: 1, tp: 'bicho', nome: 'teo', x: q.x, y: q.y + 41, gh: alt(q.x), z: z0, gira: -q.a },
      () => {
        moto(c, 0, FL + 2, 1, q.x / 13, 1);
        person(c, 'teo', -9, FL - 13.5, 0.95, { sit: 1, ride: 1, arm: 'bar', helm: 1, mood: 1 });
      },
    );
    if (n > 0.3) {
      M3.brilho(q.x + 58, q.y - 1, 60, '#fff1c0', 0.8, z0);
      M3.luz(q.x + 150, q.y + 1, 150, '#fff1c0', 1.2 * n, z0 + 0.2);
    }
    M3.capa();
    for (const f of q.fx) {
      const [x, y, e] = M3.tela(f.x, f.y + 41, z0 + 0.1);
      c.globalAlpha = cl(f.l * 1.6, 0, 0.75);
      O(c, x, y, (f.r || 3) * e, f.c || '#d9b58a');
    }
    c.globalAlpha = 1;
    if (chuva()) rain();
    M3.cena();
  }
  /* o sonho: ilhas boiando num mar de nuvens, com pedaços da cidade ao longe e uma lua enorme */
  function sonho3(q) {
    const p = S.day % 3,
      z0 = 1.95,
      mar = [
        ['#ffc9ad', '#e79db2', '#a97fc0'],
        ['#ffb9c6', '#d98cc0', '#8f7fc9'],
        ['#ffd9a3', '#eda38c', '#a98aa8'],
      ][p];
    M3.ceu(
      [
        ['#171d55', '#8a4a92', '#ff9d72'],
        ['#241350', '#a2417f', '#ff8f9a'],
        ['#12265c', '#a0607a', '#ffc470'],
      ][p],
      0.8,
      [cam + vw * 0.64, 30, 2.5],
    );
    for (const [z, passo, sd, e, y, t] of [
      [-34, 620, 9, 6.4, 34, 0],
      [-20, 470, 19, 4.2, 44, 0],
      [-11, 360, 29, 2.9, 62, 1],
      [-4.6, 270, 39, 2.1, 96, 1],
      [1.2, 260, 45, 1.7, 122, 2],
      [4.2, 230, 49, 1.5, 176, 2],
    ])
      fila(z, passo, sd, (x, i) => {
        const v = ((i % 3) + 3) % 3;
        M3.carta(
          {
            ch: 'nuvemar' + p + t + v,
            tp: 'bicho',
            nome: 'nuvemar',
            x: x + Math.sin(T * 0.11 + i) * 26,
            y: FL + y + Math.sin(T * 0.5 + i * 2) * 5,
            z,
            esc: e * (0.85 + hx(i + sd) * 0.4),
            semS: 1,
          },
          () => {
            const cor = mar[t];
            R(c, -100, FL - 12, 200, 118, 14, esfria(cor, 0.05));
            for (let j = 0; j < 7; j++) {
              const a = j * 27 - 81,
                r = 24 + hx(j * 3 + v * 11) * 20 * (1 - Math.abs(a) / 130);
              O(c, a, FL - 8 - r * 0.3, r * 1.08, cor, r * 0.9);
            }
            // a luz da lua só no alto de cada tufo, bem de leve
            for (let j = 0; j < 7; j++) {
              const a = j * 27 - 81,
                r = 24 + hx(j * 3 + v * 11) * 20 * (1 - Math.abs(a) / 130);
              O(c, a + r * 0.12, FL - 12 - r * 0.52, r * 0.74, aclara(cor, 0.13), r * 0.5);
              O(c, a + r * 0.16, FL - 15 - r * 0.66, r * 0.46, aclara(cor, 0.24), r * 0.28);
            }
          },
        );
      });
    // ilha: grama em cima, pedra afinando para baixo
    const ilha = (w, h, sd) => {
      const m = w / 2,
        pts = ['M', -m + 3, FL + 5];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        pts.push(
          'L',
          -m + 5 + (w - 10) * u,
          FL + 12 + h * Math.pow(Math.sin(u * 3.1416), 0.7) * (0.62 + 0.38 * hx(k * 5 + sd)),
        );
      }
      pts.push('L', m - 3, FL + 5, 'Z');
      Pt(c, '#80618a', pts);
      for (let k = 0; k < 5; k++) {
        const a = (hx(k * 7 + sd) - 0.5) * w * 0.66;
        Pt(c, k % 2 ? '#89689a' : '#775888', [
          'M',
          a - 9,
          FL + 9,
          'L',
          a + 8,
          FL + 9,
          'L',
          a + 3,
          FL + 12 + h * (0.35 + 0.3 * hx(k + sd)),
          'Z',
        ]);
      }
      R(c, -m, FL, w, 9, 4, '#7cc06e');
      for (let k = 0; k < w / 9; k++) O(c, -m + 6 + k * 9, FL + 8, 5, '#6bb060', 4 + (k % 3) * 1.6);
    };
    // pedaços da cidade que ele conhece, boiando longe
    fila(-9, 640, 61, (x, i) => {
      const v = ((i % 4) + 4) % 4;
      M3.carta(
        {
          ch: 'ilhaonga' + v,
          tp: 'bicho',
          nome: 'ilhaonga',
          x,
          y: FL - 70 - hx(i + 3) * 70 + Math.sin(T * 0.45 + i * 1.7) * 9,
          z: -9 - hx(i) * 3,
          esc: 1.15,
          semS: 1,
        },
        () => {
          if (v == 0) matriz(0, FL, 0.62, 0);
          else if (v == 1) {
            c.save();
            c.translate(0, FL);
            c.scale(1.9, 1.9);
            c.translate(0, -FL);
            violao(0, FL);
            c.restore();
          } else if (v == 2) {
            ipe(-14, 1, 0);
            moto(c, 40, FL, 1, 0, 0);
          } else {
            vinil(0, FL - 38, 38, DISC[1][2], 0);
            pinho(-44, FL, 0.8, 0);
          }
          ilha(v == 0 ? 110 : v == 2 ? 150 : 104, 52, v * 13);
        },
      );
    });
    q.pl.forEach((o, i) => {
      if (!vis(o.x + o.w / 2, o.w + 60)) return;
      M3.carta(
        { ch: 'plat' + q.id + '_' + i, tp: 'peca', nome: 'plat', d: 1, x: o.x + o.w / 2, y: o.y, z: 2.45, semS: 1 },
        () => ilha(o.w + 8, 26 + hx(i) * 20, i * 7),
      );
    });
    for (const l of q.li)
      if (!l.g && vis(l.x, 80)) {
        const y = l.y + Math.sin(T * 2 + l.i) * 4;
        M3.brilho(l.x, y, 46, '#ffe2a0', 0.95, z0);
        M3.carta(
          { ch: 'luzinha', tp: 'bicho', nome: 'luzinha', x: l.x, y, z: z0 + 0.02, semS: 1, gira: T + l.i },
          () => {
            Pt(c, '#fffbe6', [
              'M',
              0,
              FL - 12,
              'Q',
              1.6,
              FL - 1.6,
              12,
              FL,
              'Q',
              1.6,
              FL + 1.6,
              0,
              FL + 12,
              'Q',
              -1.6,
              FL + 1.6,
              -12,
              FL,
              'Q',
              -1.6,
              FL - 1.6,
              0,
              FL - 12,
              'Z',
            ]);
            O(c, 0, FL, 4.6, '#ffffff');
          },
        );
      }
    // a porta de acordar, acesa na última ilha
    const e = q.pl.at(-1),
      px = e.x + e.w - 26;
    if (vis(px, 200)) {
      M3.carta({ ch: 'portasonho', tp: 'peca', nome: 'portasonho', d: 0.16, x: px, y: e.y, z: 1.62, semS: 1 }, () => {
        R(c, -25, FL - 82, 50, 82, [25, 25, 0, 0], '#fffaf0');
        R(c, -19, FL - 75, 38, 75, [19, 19, 0, 0], '#ffe9a8');
        glow(0, FL - 38, 60, '#ffe2a0', 0.9);
      });
      M3.brilho(px, e.y - 38, 110, '#ffe2a0', 0.9, 1.8);
    }
    if (q.gr)
      M3.carta({ ch: 'somsonho', tp: 'bicho', nome: 'somsonho', x: q.x, y: q.y + 2, z: z0 - 0.02, semS: 1 }, () =>
        O(c, 0, FL, 15, '#2a1838a0', 2.6),
      );
    M3.carta({ ch: 'sonhador', vivo: 1, tp: 'bicho', nome: 'teo', x: q.x, y: q.y, z: z0, semS: 1 }, () =>
      person(c, 'pij', 0, FL, 0.86, { f: P.f, walk: P.w, mv: P.mv && q.gr, air: !q.gr, mood: 1, ns: 1 }),
    );
    M3.capa();
    for (const f of q.fx) {
      const [x, y, k] = M3.tela(f.x, f.y, z0);
      c.globalAlpha = cl(f.l, 0, 1);
      O(c, x, y, 2.6 * k, '#fff3c4');
    }
    c.globalAlpha = 1;
    M3.cena();
  }
  return {
    trilha(q) {
      TR = 1;
      try {
        trilha3(q);
      } finally {
        TR = 0;
      }
    },
    sonho: sonho3,
    // distância da linha das construções, para quem desenha a parada
    fundo: () => (d0 < 0 ? 0 : -6.4),
    viagem(q) {
      d0 = 3;
      dk = 0.085;
      ox = 0;
      const X = estCtx(q);
      X.xc = q.x;
      terreno(q, X);
      cena(q, X);
      for (const o of q.ob)
        if (vis(o.t == 8 ? o.x + o.w / 2 : o.x, o.t == 8 ? o.w / 2 + 120 : 130)) obstaculo3(q, o, X.n);
      for (const o of q.no)
        if (!o.g && vis(o.x, 90)) {
          const z = ZP(trilho(q.dir, o.k)),
            y = Y(o.x) - 44 + Math.sin(T * 2.4 + o.i) * 4;
          M3.carta({ ch: 'nota', tp: 'bicho', nome: 'nota', x: o.x, y, gh: alt(o.x), z, esc: 1.15, semS: 1 }, () => {
            Ln(c, 3, '#fff6e6', 4, FL, 4, FL - 18, 14, FL - 14);
            O(c, 0, FL, 6, '#f0921e', 4.8);
          });
          M3.brilho(o.x, y - 6, 26, '#ffd98a', 0.8, z);
        }
      piloto(q, X.n, X.breu);
      M3.capa();
      const lado = (d) => ZP(trilho(q.dir, d));
      for (const f of q.fx) {
        const [x, y, e] = M3.tela(f.x, f.y + 42 - trilho(q.dir, q.kp), lado(q.kp));
        c.globalAlpha = cl(f.l * 1.6, 0, 0.7);
        O(c, x, y, (f.r || 3) * e, f.c || '#c9ccd2');
      }
      c.globalAlpha = 1;
      for (const o of q.ob)
        if (o.t == 9 && o.h && vis(o.x, 90)) {
          const [x, y] = M3.tela(o.x - q.dir * 40, Y(o.x) - 74, lado(o.k));
          txt('Muu!', x, y, 14, '#fff6e6');
        }
      if (q.vx > 280) {
        const a = cl((q.vx - 280) / 150, 0, 1),
          Wd = vw + 40;
        for (let i = 0; i < 7; i++) {
          const x = cam - 20 + ((((i * 173 - T * 950 * q.dir) % Wd) + Wd) % Wd),
            y = Y(x) - 150 + ((i * 53) % 190);
          Ln(c, 1.6, `rgba(255,255,255,${(0.26 * a).toFixed(2)})`, x, y, x - q.dir * (40 + (i % 3) * 24), y);
        }
      }
      if (chuva() && X.breu < 0.5) rain();
      M3.cena();
    },
    parada(q) {
      if (!q || !q.pe) return;
      const p = parada(q.pe),
        dt = cl(T - (q.tT || T), 0, 0.05),
        c0 = cam;
      q.tT = T;
      d0 = -65;
      dk = 0.055;
      ox = p.x - LX;
      cam += ox;
      c.save();
      c.translate(-ox, 0);
      try {
        transito(q, dt, 1);
        const X = estCtx(q);
        X.xc = p.x;
        terreno(q, X);
        cena(q, X);
        moto(c, q.px, FL + 14, q.dir);
      } finally {
        c.restore();
        cam = c0;
      }
    },
  };
})();
