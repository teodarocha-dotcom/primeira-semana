// Estrada: viagem longa de moto saindo de Três Corações. Não tem fim: a cada 6 km há uma parada, e a paisagem muda
// (cafezal na Fernão Dias, serra de São Thomé, vale do Rio Verde e, lá adiante, o mar).
// Na pista, a moto desvia entre a faixa e o acostamento. Nas paradas, o piloto desce e anda a pé.
'use strict';
let V = null;
const KM = 2400,
  TRECHO = 6,
  LT = TRECHO * KM,
  GASTO = 3.3,
  VMAX = 430,
  AMP = [14, 40, 24, 7],
  TERRA = ['Rodovia Fernão Dias', 'Serra de São Thomé', 'Vale do Rio Verde', 'Estrada do Litoral'],
  PAR = [
    { k: 'cafe', nm: ['Café Pé de Serra', 'Café da Curva', 'Café Dona Zefa'] },
    { k: 'mirante', nm: ['Mirante de São Thomé', 'Mirante das Araucárias', 'Mirante do Vento'] },
    { k: 'posto', nm: ['Eletroposto do Vale', 'Eletroposto Ponte Velha', 'Eletroposto Rio Verde'] },
    { k: 'praia', nm: ['Praia do Farol', 'Praia das Conchas', 'Praia Brava'] },
  ],
  DICAP = {
    cafe: 'A porta do café está aberta.',
    mirante: 'O mirante fica logo ali, no deque.',
    posto: 'Tem carregador, lojinha e sombra.',
    praia: 'A areia fica depois do quiosque.',
  },
  hx = (i) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  },
  parada = (i) => ({ i, k: PAR[(i - 1) % 4].k, n: PAR[(i - 1) % 4].nm[Math.floor((i - 1) / 4) % 3], x: i * LT }),
  // altura do asfalto: plano perto das paradas, ondulado no meio do trecho
  piso = (x) => {
    const i = Math.floor(x / LT),
      d = Math.min(x - i * LT, (i + 1) * LT - x),
      f = cl((d - 460) / 1000, 0, 1),
      a = AMP[((i % 4) + 4) % 4];
    return (
      208 +
      f *
        f *
        (3 - 2 * f) *
        a *
        (0.62 * Math.sin(x * 0.0034 + i * 1.7) + 0.28 * Math.sin(x * 0.0083 + 1.3) + 0.1 * Math.sin(x * 0.019))
    );
  },
  kmTxt = (v) => v.toFixed(1).replace('.', ','),
  m3 = (i) => ((i % 3) + 3) % 3;
// A pista em corte, em relação à altura do asfalto: acostamento de lá, pista de lá, pista de cá, acostamento de cá.
const BL = -60,
  LL = -44,
  LC = -13,
  LN = 22,
  BN = 42,
  PATIO = -74,
  // onde as rodas ficam: [na pista, no acostamento], na ida (1) e na volta (-1)
  TRILHO = { 1: [3, 33], '-1': [-27, -52] },
  TAM = { 1: [1, 1.05], '-1': [0.92, 0.88] },
  trilho = (d, k) => TRILHO[d][0] + (TRILHO[d][1] - TRILHO[d][0]) * k,
  naPista = () => !!V && !V.pe,
  // no meio de cada trecho de vale, a estrada cruza o rio por uma ponte
  PONTE = [5600, 8300],
  ponte = (x) => {
    const i = Math.floor(x / LT),
      u = x - i * LT;
    return i % 4 == 2 && u > PONTE[0] && u < PONTE[1];
  },
  // no meio de cada trecho de serra, a estrada atravessa o morro por um túnel
  TUNEL = [5000, 7900],
  tunel = (x) => {
    const i = Math.floor(x / LT),
      u = x - i * LT;
    return i % 4 == 1 && u > TUNEL[0] && u < TUNEL[1];
  },
  // o morro por cima do túnel sobe antes da boca e desce depois da saída
  morroTunel = (x, a0, b0) => {
    const e = (t) => ((t = cl(t, 0, 1)), t * t * (3 - 2 * t));
    return 250 * e((x - a0 + 300) / 330) * e((b0 + 300 - x) / 330) * (1 + 0.05 * Math.sin(x * 0.011));
  },
  vaoTunel = (L, D) => {
    const i = Math.floor((L + D) / 2 / LT),
      a0 = i * LT + TUNEL[0],
      b0 = i * LT + TUNEL[1];
    return i % 4 == 1 && L < b0 + 320 && D > a0 - 320 ? [a0, b0] : null;
  },
  // trecho da ponte que aparece na tela, se houver
  vaoPonte = (L, D) => {
    const i = Math.floor((L + D) / 2 / LT),
      a = Math.max(L, i * LT + PONTE[0]),
      b = Math.min(D, i * LT + PONTE[1]);
    return i % 4 == 2 && a < b ? [a, b, i * LT + PONTE[0], i * LT + PONTE[1]] : null;
  },
  novaViagem = () => ({
    x: 150,
    y: piso(150),
    vx: 0,
    vy: 0,
    a: 0,
    gr: true,
    dir: 1,
    t: 0,
    od: 0,
    tk: 0,
    kp: 0,
    fx: [],
    ob: [],
    no: [],
    tr: [],
    seg: {},
    vis: {},
    got: 0,
    tranco: 0,
    kmv: 0,
    longe: 0,
    pe: 0,
    px: 0,
  });

function padEstrada() {
  $('pad').hidden = false;
  $('A').disabled = false;
  $('A').textContent = 'Desviar';
}
async function pegaEstrada() {
  if (Math.abs(S.moto.x - S.x) > 320) return toast('A estrada é longa: venha com a moto.');
  if (S.moto.bat < 25) return toast('Bateria baixa demais para pegar a estrada (precisa de 25%).');
  if (!naHora(0, 1290)) return toast('Já é tarde para pegar a estrada. Amanhã cedo!');
  if (cansado(12)) return;
  P.v = 0;
  const i = await ask(
    `<canvas class="vista" data-v="estrada"></canvas><h2>Pegar a estrada</h2><p>Cafezal na Fernão Dias, a serra de São Thomé, o vale do Rio Verde e, lá adiante, o mar. A cada ${TRECHO} km tem uma parada para descer da moto: café, mirante, recarga, praia. Você decide até onde vai e quando volta.</p><p class="sm">Cada trecho gasta uns 20% da bateria e 20 minutos. Bateria agora: ${Math.round(S.moto.bat)}%.</p>`,
    [{ t: 'Pegar a estrada', go: 1 }, 'Fica para outro dia'],
    0,
    1,
    1,
  );
  fecha();
  if (i) return;
  await fade(() => {
    V = novaViagem();
    P.r = false;
    P.alvo = null;
    keys = {};
    cam = -1e4;
    padEstrada();
  });
  // na estrada, nada na mão: o que ele comia ficou para trás
  largaMao();
  P.leva = null;
  mode = 'road';
  toast('Segure → para acelerar. Toque na tela para desviar dos buracos.', 4600);
}
// Obstáculos de um trecho. k diz onde está: 0 na pista, 1 no acostamento. As notas marcam o lado livre.
function gera(q, i) {
  if (i < 0 || q.seg[i]) return;
  q.seg[i] = 1;
  const b = i % 4,
    fim = (i + 1) * LT - 1300,
    nota = (x, k) => q.no.push({ x, k, i: n++, s: i }),
    beira = () => (b == 3 && Math.random() < 0.5 ? 4 : 5 + Math.floor(Math.random() * 3));
  let n = i * 5,
    obra = i * LT + 3200 + rnd(0, LT - 8200);
  // quanto mais longe da cidade, um pouco mais apertado o espaço entre os obstáculos
  const aperto = Math.max(0.72, 1 - i * 0.035);
  for (let x = i * LT + 1300 + rnd(0, 300); x < fim; x += rnd(600, 980) * aperto) {
    if (obra && x > obra && x + 1100 < fim) {
      // um trecho em obras: a pista fecha e o caminho é o acostamento
      const w = 420 + rnd(0, 240);
      q.ob.push({ x, t: 8, k: 0, w, s: i });
      for (let j = 0; j * 150 < w; j++) nota(x + 40 + j * 150, 1);
      obra = 0;
      x += w + 200;
      nota(x, 0);
      continue;
    }
    const r = Math.random();
    if (r < 0.68) {
      q.ob.push({
        x,
        // poça na chuva; pedra na serra; vaca no campo; galho no vale; no mais, buraco ou cone
        t:
          chuva() && r < 0.2
            ? 2
            : b == 1 && r < 0.3
              ? 3
              : b == 0 && r < 0.13
                ? 9
                : b == 2 && r < 0.2
                  ? 10
                  : r < 0.5
                    ? 0
                    : 1,
        k: 0,
        s: i,
      });
      nota(x, 1);
      if (Math.random() < 0.38 && x + 440 < fim) {
        // logo depois, algo no acostamento: é preciso voltar para a pista
        x += 330;
        q.ob.push({ x, t: beira(), k: 1, s: i });
        nota(x, 0);
      } else nota(x + 260, 0);
    } else {
      q.ob.push({ x, t: beira(), k: 1, s: i });
      nota(x, 0);
      nota(x + 220, 0);
    }
  }
}
// carros nas duas pistas: quem vai para a direita usa a pista de cá; quem vem, a de lá
function transito(q, dt, doisLados) {
  while (q.tr.length < 3) {
    const s = doisLados ? (Math.random() < 0.5 ? 1 : -1) : -q.dir,
      far = 500 + q.tr.length * 1100 + rnd(0, 700);
    q.tr.push({
      x: s < 0 ? cam + vw + far : cam - far,
      v: s * rnd(210, 300),
      t: [0, 0, 2, 0, 1, 3, 3][Math.floor(Math.random() * 7)],
      c: ['#3c6fb0', '#d8432f', '#f3ede2', '#c98f0c', '#5d6470', '#2f7d5b'][Math.floor(Math.random() * 6)],
      inv: s < 0,
    });
  }
  for (const o of q.tr) o.x += o.v * dt;
  q.tr = q.tr.filter((o) => (o.v < 0 ? o.x > cam - 700 : o.x < cam + vw + 700));
}
function estrada(dt) {
  const q = V,
    d = q.dir,
    sg = Math.floor(q.x / LT);
  q.t += dt;
  if (q.sg !== sg) {
    for (const i of [sg - 1, sg, sg + 1]) gera(q, i);
    q.ob = q.ob.filter((o) => Math.abs(o.s - sg) < 2);
    q.no = q.no.filter((o) => Math.abs(o.s - sg) < 2);
    for (const k in q.seg) if (Math.abs(k - sg) > 1) delete q.seg[k];
    if (q.sg != null)
      toast(
        d > 0
          ? `${TERRA[sg % 4]}. Próxima parada: ${parada(sg + 1).n}.`
          : sg
            ? `${TERRA[sg % 4]}. Próxima parada: ${parada(sg).n}.`
            : `${TERRA[0]}. Três Corações fica a ${TRECHO} km.`,
        3600,
      );
    q.sg = sg;
  }
  transito(q, dt);
  // a seta do lado para onde a moto vai acelera; a outra freia
  const ac = d > 0 ? keys.r : keys.l,
    fr = d > 0 ? keys.l : keys.r,
    freia = q.fim || q.enc || fr,
    topo = (chuva() ? 360 : VMAX) * (q.kp > 0.5 ? 0.8 : 1),
    alvo = freia || S.moto.bat <= 0 ? 0 : ac ? topo : 250,
    sl = (d * (piso(q.x + 6) - piso(q.x - 6))) / 12;
  if (q.gr) q.vx += (alvo - q.vx) * Math.min(1, dt * (freia ? 3.2 : alvo > q.vx ? 0.95 : 0.7)) + sl * 150 * dt;
  q.vx = cl(q.vx, 0, VMAX + 40);
  // desvio: a moto escorrega de um lado para o outro em um quinto de segundo
  q.kp += (q.tk - q.kp) * Math.min(1, dt * 11);
  if (Math.abs(q.tk - q.kp) < 0.01) q.kp = q.tk;
  const dx = q.vx * dt,
    km = dx / KM;
  q.x = Math.max(110, q.x + d * dx);
  q.od += dx;
  q.kmv += km;
  q.longe = Math.max(q.longe, q.x / KM);
  S.km = (S.km || 0) + km;
  S.moto.bat = Math.max(0, S.moto.bat - km * GASTO * (ac ? 1.12 : 1));
  S.t += km * 3.2 + dt * 0.1;
  S.en = cl(S.en - km * 0.45, 0, 100);
  S.an = cl(S.an + km * 1.1, 0, 100);
  const g = piso(q.x);
  if (q.gr) {
    const vg = sl * q.vx,
      prox = q.y + q.vy * dt + 0.5 * 760 * dt * dt;
    if (prox < g - 1.5 && q.vx > 170 && q.vy < vg - 26) q.gr = false;
    else {
      q.y = g;
      q.vy = vg;
    }
  }
  if (!q.gr) {
    q.vy += 760 * dt;
    q.y += q.vy * dt;
    if (q.y >= g) {
      q.y = g;
      q.gr = true;
      if (q.vy > 180) snd(90, 0.12, 'triangle', 0.12, 50);
      q.vy = sl * q.vx;
    }
  }
  q.a += ((q.gr ? Math.atan(sl) : cl(q.vy / 900, -0.35, 0.3)) - q.a) * Math.min(1, dt * (q.gr ? 14 : 4));
  const lado = q.kp > 0.5 ? 1 : 0,
    ty = trilho(d, q.kp);
  if (q.gr && q.vx > 120 && (chuva() || lado) && Math.random() < 0.5)
    q.fx.push({
      x: q.x - d * 32,
      y: g + ty - 2,
      vx: -d * rnd(10, 60),
      vy: -rnd(14, 50),
      l: 0.4,
      r: 2,
      c: chuva() ? '#cfe9f0' : '#cdbf9f',
    });
  if (!q.fim)
    for (const o of q.ob) {
      if (
        o.t == 8 &&
        !o.av &&
        (d > 0 ? o.x - q.x : q.x - o.x - o.w) > 0 &&
        (d > 0 ? o.x - q.x : q.x - o.x - o.w) < 640
      ) {
        o.av = 1;
        toast('Obras na pista: vá pelo acostamento.', 2600);
      }
      if (o.h || o.k != lado) continue;
      if (o.t == 8 ? q.x < o.x - 6 || q.x > o.x + o.w + 6 : Math.abs(o.x - q.x) > 27) continue;
      o.h = 1;
      if (o.t == 2 || o.t == 4 || o.t == 5) {
        q.vx *= 0.76;
        snd(o.t == 2 ? 500 : 160, 0.2, o.t == 2 ? 'sine' : 'sawtooth', 0.06, o.t == 2 ? 200 : 90);
        for (let i = 0; i < 14; i++)
          q.fx.push({
            x: q.x + rnd(-30, 30),
            y: g + ty,
            vx: rnd(-90, 60),
            vy: rnd(-130, -40),
            l: 0.6,
            r: 2.4,
            c: o.t == 2 ? '#a9dbe6' : o.t == 4 ? '#e3cf9a' : '#b9b2a4',
          });
      } else {
        q.tranco++;
        q.vx *= o.t == 0 ? 0.5 : o.t == 9 ? 0.25 : 0.4;
        if (o.t == 9) toast('A vaca nem se mexeu.', 2200);
        q.vy = -120;
        q.gr = false;
        q.y -= 2;
        S.an = cl(S.an - 1, 0, 100);
        snd(110, 0.25, 'sawtooth', 0.1, 50);
        vib(30);
      }
    }
  // na primeira viagem, um aviso quando o primeiro obstáculo aparece
  if (!S.fe.dz && !q.avd && q.ob.some((o) => !o.h && o.k == lado && (o.x - q.x) * d > 60 && (o.x - q.x) * d < 430)) {
    q.avd = 1;
    toast('Obstáculo à frente: toque na tela para desviar!', 3000);
  }
  // desvio limpo: passou por um obstáculo pelo lado livre
  for (const o of q.ob) {
    if (o.h || o.p || (q.x - (o.t == 8 && d > 0 ? o.x + o.w : o.x)) * d < 34) continue;
    o.p = 1;
    if (o.k == lado || (o.k == 1 && q.t - (q.td || -9) > 1.8)) continue;
    q.desv = (q.desv || 0) + 1;
    snd(1320, 0.05, 'sine', 0.035);
    for (let i = 0; i < 5; i++)
      q.fx.push({
        x: q.x - d * 20,
        y: g + ty - 30,
        vx: -d * rnd(30, 110),
        vy: rnd(-60, 20),
        l: 0.4,
        r: 1.8,
        c: '#fff6e6',
      });
  }
  for (const o of q.no)
    if (!o.g && o.k == lado && Math.abs(o.x - q.x) < 36) {
      o.g = 1;
      Som.gt(RIFF[q.got % 16] - 12, 0.5);
      snd(hzn(RIFF[q.got % 16] + 24), 0.25, 'triangle', 0.08);
      q.got++;
      for (let i = 0; i < 8; i++)
        q.fx.push({
          x: o.x,
          y: piso(o.x) + ty - 46,
          vx: rnd(-70, 70),
          vy: rnd(-70, 40),
          l: 0.55,
          r: 2.2,
          c: '#ffe2a0',
        });
      if (q.got % 16 == 0) {
        S.an = cl(S.an + 3, 0, 100);
        pop('an', 3);
        toast('Riff completo! Ânimo +3');
        good();
      }
    }
  for (const f of q.fx) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vy += 60 * dt;
    f.l -= dt;
  }
  q.fx = q.fx.filter((f) => f.l > 0);
  // paradas, chegada e imprevistos
  const ip = Math.round(q.x / LT),
    zona = ip > 0 && Math.abs(q.x - ip * LT) < 440;
  if (q.saiu && !(zona && ip == q.saiu)) q.saiu = 0;
  q.perto = zona && ip != q.saiu ? ip : 0;
  if (q.perto && !q.enc && fr && q.vx < 30) q.enc = q.perto;
  const A = $('A'),
    l = q.perto && !q.enc ? 'Parar' : 'Desviar';
  if (A.textContent != l) A.textContent = l;
  if (q.enc && q.vx < 36 && q.gr) return apeia(parada(q.enc));
  if (d < 0 && q.x < 340) q.fim = 1;
  if (q.fim && (q.vx < 40 || q.x < 150)) return chegaCidade();
  if (!q.fim && !q.enc) {
    if (S.moto.bat <= 0 && q.vx < 14 && q.gr) return guincho();
    if (S.livre) S.t = Math.min(S.t, NOITE);
    if (!naHora(0, 1400) || S.en <= 1) return tarde();
  }
}
// Toque na tela ou botão: troca de lado. Com `lado`, vai direto para a pista (0) ou para o acostamento (1).
function desviaEstrada(lado) {
  const q = V;
  if (!q || q.pe || q.fim || q.enc) return;
  if (lado == null && q.perto) {
    q.enc = q.perto;
    click();
    return;
  }
  S.fe.dz = 1;
  const k = lado == null ? 1 - q.tk : lado;
  if (k == q.tk) return;
  q.tk = k;
  q.td = q.t;
  vib(6);
  snd(k ? 250 : 330, 0.09, 'triangle', 0.05, k ? 190 : 430);
}
const carga = (v) => (S.moto.bat = Math.min(100, S.moto.bat + v));

/* ---------- paradas: descer da moto e andar ---------- */
const guardaViagem = () =>
  (S.via = V
    ? { i: V.pe, dir: V.dir, kmv: V.kmv, got: V.got, tranco: V.tranco, longe: V.longe, vis: V.vis[V.pe] || {} }
    : null);
function chegaParada(p) {
  const q = V;
  q.pe = p.i;
  q.px = p.x + q.dir * 240;
  q.enc = 0;
  q.vx = 0;
  q.tr = [];
  q.fx = [];
  if (!q.vis[p.i]) {
    q.vis[p.i] = {};
    S.an = cl(S.an + 3, 0, 100);
  }
  if (p.k == 'praia') S.fe.mar = q.mar = 1;
  (S.vp = S.vp || {})[p.k] = 1;
  S.sc = 'parada';
  S.x = 330 + q.dir * 194;
  P.f = -q.dir;
  P.r = false;
  P.v = 0;
  P.alvo = null;
  keys = {};
  cam = -1e4;
  guardaViagem();
  hud();
  save();
}
async function apeia(p) {
  V.enc = 0;
  V.vx = 0;
  mode = 'ui';
  await fade(() => chegaParada(p));
  mode = 'walk';
  good();
  toast(`${p.n}. ${DICAP[p.k]}`, 4200);
}
// depois de recarregar a página no meio de uma parada: volta para a parada
function retomaViagem() {
  if (!SC[S.sc] || !SC[S.sc].est) return;
  const v = S.via;
  if (!v || !(v.i > 0)) {
    S.sc = 'street';
    S.x = RUA.estrada - 2;
    S.via = null;
    return;
  }
  V = novaViagem();
  Object.assign(V, {
    x: v.i * LT,
    y: piso(v.i * LT),
    dir: v.dir < 0 ? -1 : 1,
    kmv: +v.kmv || 0,
    got: v.got | 0,
    tranco: v.tranco | 0,
    longe: +v.longe || v.i * TRECHO,
    pe: v.i,
  });
  V.px = V.x + V.dir * 240;
  V.vis[v.i] = v.vis || {};
}
// de volta ao asfalto, no sentido escolhido
function voltaPista(dir) {
  const q = V,
    i = q.pe;
  q.pe = 0;
  q.dir = dir;
  q.x = q.px;
  q.y = piso(q.x);
  q.vx = q.vy = 0;
  q.gr = true;
  q.tk = q.kp = 0;
  q.saiu = i;
  q.fim = 0;
  q.tr = [];
  q.sg = undefined;
  S.sc = 'street';
  S.x = RUA.estrada - 2;
  S.via = null;
  P.alvo = null;
  keys = {};
  cam = -1e4;
  padEstrada();
  save();
}
async function partida() {
  const q = V,
    p = parada(q.pe),
    km = p.i * TRECHO,
    falta = S.moto.bat < km * 1.5,
    i = await ask(
      `<canvas class="vista" data-v="${p.k}"></canvas><h2>${p.n}</h2><p class="sm">Km ${km} · ${hm(S.t)} · bateria ${Math.round(S.moto.bat)}%${S.moto.bat < GASTO * TRECHO + 2 ? '. <b>Bateria curta para mais um trecho.</b>' : ''}</p>`,
      [
        { t: `Seguir para ${parada(p.i + 1).n} · ${TRECHO} km`, go: 1 },
        `Voltar pilotando · ${km} km até a cidade`,
        `Voltar direto · ${Math.round(km * 2.2)} min${falta ? ' · guincho R$ 30' : ''}`,
        'Ficar mais um pouco',
      ],
      0,
      1,
      1,
    );
  if (i == 3) return fecha();
  if (i == 2) return voltaDireto(km, falta);
  await fade(() => {
    fecha();
    mode = 'ui';
    voltaPista(i ? -1 : 1);
  });
  largaMao();
  P.leva = null;
  mode = 'road';
  toast(i ? 'Na volta, é ← que acelera e → que freia.' : 'Segure → para acelerar.', 3200);
}
function fimViagem(casa) {
  const q = V;
  if (q) {
    S.longe = Math.max(S.longe || 0, q.longe);
    S.ult = { km: q.kmv, no: q.got, tr: q.tranco, dv: q.desv || 0, mar: q.mar || 0 };
    S.ultd = S.day;
    if (q.kmv >= 3) S.done.est = 1;
    if (q.desv >= 15) S.fe.dv = 1;
  }
  V = null;
  S.via = null;
  S.sc = 'street';
  S.moto.x = casa ? 215 : RUA.estrada - 70;
  S.moto.f = -1;
  S.x = casa ? 265 : RUA.estrada - 2;
  P.r = false;
  P.f = -1;
  P.v = 0;
  P.sit = 0;
  P.alvo = null;
  keys = {};
  cam = -1e4;
  S.t = Math.min(S.t, 1436);
  $('pad').classList.remove('so');
  $('hud').hidden = false;
  hud();
  save();
}
async function voltaDireto(km, guin) {
  mode = 'ui';
  await fade(() => {
    fecha();
    S.t += km * 2.2 + (guin ? 30 : 0);
    if (guin) {
      S.m = Math.max(0, S.m - 30);
      S.moto.bat = 0;
    } else S.moto.bat = Math.max(1, S.moto.bat - km * 1.5);
    S.en = cl(S.en - km * 0.3, 1, 100);
    fimViagem(guin);
  });
  mode = 'walk';
  toast(
    guin
      ? 'O guincho deixou você e a moto na porta de casa.'
      : 'De volta a Três Corações.' + (S.moto.bat < 40 ? ' A moto pede uma tomada.' : ''),
    3600,
  );
}
async function chegaCidade() {
  const q = V;
  mode = 'ui';
  q.vx = 0;
  await fade(() => fimViagem(false));
  if (q.kmv >= TRECHO) {
    await say(
      `<h2>De volta a Três Corações</h2><p>${kmTxt(q.kmv)} km de estrada, ${q.got} ${q.got == 1 ? 'nota' : 'notas'} no caminho, ${q.desv || 0} ${q.desv == 1 ? 'desvio limpo' : 'desvios limpos'} e ${q.tranco ? q.tranco + (q.tranco > 1 ? ' trancos' : ' tranco') : 'nenhum tranco'}. O ponto mais longe foi o km ${kmTxt(q.longe)}.</p><p class="sm">Total na estrada: ${Math.round(S.km)} km.</p>`,
      0,
      1,
      'Estacionar',
    );
  } else toast('De volta a Três Corações.');
  mode = 'walk';
}
async function guincho() {
  const q = V,
    km = q.x / KM,
    v = Math.min(30, Math.max(0, Math.floor(S.m)));
  mode = 'ui';
  q.vx = 0;
  await ask(
    `<h2>Bateria zerada</h2><p>A moto parou no acostamento, no km ${kmTxt(km)}. O guincho do seguro leva você e a moto até a porta de casa.</p><p class="sm">R$ ${v} e ${Math.round(30 + km * 2.2)} minutos.</p>`,
    ['Chamar o guincho'],
    0,
    0,
    1,
  );
  await fade(() => {
    fecha();
    S.m -= v;
    S.t += 30 + km * 2.2;
    S.an = cl(S.an - 6, 0, 100);
    fimViagem(true);
  });
  mode = 'walk';
  toast('O guincho deixou você e a moto na porta de casa.', 3600);
}
async function tarde() {
  const q = V,
    km = q.x / KM,
    sono = S.en <= 1;
  mode = 'ui';
  q.vx = 0;
  await ask(
    `<h2>${sono ? 'Cansado demais' : 'Ficou tarde'}</h2><p>${sono ? 'Os olhos pesam. Melhor não insistir.' : 'A estrada à noite é bonita, mas amanhã tem gente esperando.'} ${esc(S.nm)} pega o caminho mais curto para casa.</p>`,
    ['Voltar para casa'],
    0,
    1,
    1,
  );
  await fade(() => {
    fecha();
    S.t += Math.min(30, km * 1.2);
    S.en = Math.max(S.en, 2);
    S.moto.bat = Math.max(1, S.moto.bat - km);
    fimViagem(true);
  });
  mode = 'walk';
}

/* ---------- desenho ---------- */
let TLH = 0; // desenhando um azulejo da paisagem: a camada fica parada
const desl = (k) => (TLH ? 0 : cam * k);
const crista = (x, k, base, a, sd, f1, f2) => {
  const u = x - desl(k) + sd * 400;
  return base - a * (0.55 + 0.45 * Math.sin(u * f1 + sd)) - a * 0.45 * Math.sin(u * f2 + sd * 2);
};
function morro(k, base, a, cor, sd, f1 = 0.0075, f2 = 0.019) {
  const L = cam - 20,
    D = cam + vw + 34;
  c.fillStyle = grad(base - a, base + a + 34, aclara(cor, 0.13), cor);
  c.beginPath();
  c.moveTo(L, 900);
  for (let x = L; x <= D; x += 14) c.lineTo(x, crista(x, k, base, a, sd, f1, f2));
  c.lineTo(D, 900);
  c.fill();
}
// posições fixas numa camada que anda mais devagar que a pista (k perto de 1 = bem longe)
function camada(k, passo, f) {
  for (let i = Math.floor((cam - 20 - desl(k)) / passo) - 1; ; i++) {
    const x = i * passo + desl(k);
    if (x > cam + vw + passo) break;
    if (TLH && (x < cam - 60 || x > cam + vw + 60)) continue;
    f(x, i);
  }
}
function arv(x, y, s, n, t) {
  const e = Math.round(s * 10) / 10 || 0.1;
  if (t == 1) pinho(x, y, e, n);
  else if (t == 2) coqueiro(x, y, e, n);
  else arvore(x, y, e * 0.8, n, Math.floor(x / 97));
}
// fundo de cada paisagem, em camadas: [quanto acompanha a câmera, desenho]; sem número, só existe no visual antigo
const PAISAGEM = [
  [
    [
      0.95,
      (n, L, Wd) => {
        morro(0.95, 118, 36, mix('#bcd9b6', '#1c4a52', n), 1, 0.004, 0.011);
      },
    ],
    [
      0.86,
      (n, L, Wd) => {
        morro(0.86, 136, 28, mix('#98c781', '#184548', n), 2, 0.006, 0.014);
        camada(0.86, 640, (x, i) => {
          const y = crista(x, 0.86, 136, 28, 2, 0.006, 0.014) + 3,
            h = hx(i);
          if (h < 0.28) {
            R(c, x - 13, y - 15, 26, 15, 1, mix('#f3ede2', '#35505a', n));
            Pt(c, mix('#c96a4a', '#3a3238', n), ['M', x - 17, y - 14, 'L', x, y - 26, 'L', x + 17, y - 14, 'Z']);
            R(c, x - 3, y - 9, 6, 9, 1, mix('#7b4a2f', '#2a2a2c', n));
            if (n > 0.4) R(c, x + 5, y - 11, 5, 5, 1, '#ffd98a');
          } else if (h < 0.4) {
            Ln(c, 2, mix('#7d848c', '#2a3a40', n), x, y, x, y - 34);
            for (let k = 0; k < 4; k++) {
              const a = T * 1.6 + k * 1.5708;
              Ln(c, 2.4, mix('#e8ecef', '#40555c', n), x, y - 34, x + Math.cos(a) * 12, y - 34 + Math.sin(a) * 12);
            }
          } else if (h < 0.6)
            for (let k = 0; k < 6; k++) {
              const X = x - 30 + k * 12;
              R(c, X - 1, y - 30 - (k % 2) * 6, 2, 32, 1, mix('#6b4a36', '#1d2a2c', n));
              O(c, X, y - 34 - (k % 2) * 6, 6, mix('#3f8a5e', '#134040', n), 12);
            }
          else {
            // talhão de café: fileiras de pés miúdos acompanhando a encosta
            c.fillStyle = mix('#3f7d55', '#123a3a', n);
            for (let r = 0; r < 4; r++)
              for (let k = -7; k <= 7; k++) {
                const X = x + k * 8 + (r & 1) * 4;
                c.fillRect(X - 1.6, crista(X, 0.86, 136, 28, 2, 0.006, 0.014) + 4 + r * 6, 3.2, 3.2);
              }
          }
        });
      },
    ],
    [
      0.68,
      (n, L, Wd) => {
        morro(0.68, 153, 14, mix('#7fb763', '#143e3e', n), 3, 0.005, 0.017);
        camada(0.68, 340, (x, i) => {
          if (hx(i + 50) > 0.46) return;
          const y = crista(x, 0.68, 153, 14, 3, 0.005, 0.017) + 3,
            m = hx(i + 9) < 0.5,
            cor = mix(m ? '#f3ede2' : '#7b4a2f', '#27383c', n);
          for (const dx of [-7, -3, 4, 8]) Ln(c, 2, mix('#3a2a24', '#16262a', n), x + dx, y - 5, x + dx, y + 1);
          O(c, x, y - 9, 11, cor, 6.4);
          O(c, x + 12, y - 12, 4.6, cor, 4);
          if (m) O(c, x - 3, y - 10, 4.6, mix('#2b2320', '#16262a', n), 3.4);
        });
      },
    ],
  ],
  [
    [
      0.96,
      (n, L, Wd) => {
        morro(0.96, 96, 72, mix('#aec6d2', '#1f4a58', n), 4, 0.0045, 0.012);
      },
    ],
    [
      0.89,
      (n, L, Wd) => {
        morro(0.89, 114, 60, mix('#8ab2a4', '#1a4850', n), 5, 0.006, 0.016);
      },
    ],
    [
      0,
      (n, L, Wd) => {
        c.fillStyle = mix('#f1f6f2', '#2a5560', n) + '55';
        c.fillRect(L, 116, Wd, 13);
      },
    ],
    [
      0.76,
      (n, L, Wd) => {
        morro(0.76, 138, 46, mix('#62997f', '#164246', n), 6);
      },
    ],
    [
      0,
      (n, L, Wd) => {
        c.fillStyle = mix('#f1f6f2', '#2a5560', n) + '33';
        c.fillRect(L, 144, Wd, 10);
      },
    ],
    [
      0.52,
      (n, L, Wd) => {
        morro(0.52, 160, 20, mix('#417c5a', '#12383a', n), 7);
        camada(0.52, 66, (x, i) => {
          const y = crista(x, 0.52, 160, 20, 7, 0.0075, 0.019) + 4,
            h = 0.5 + hx(i) * 0.4;
          if (hx(i + 20) < 0.8) arv(x, y, h, n, 1);
        });
      },
    ],
  ],
  [
    [
      0.96,
      (n, L, Wd) => {
        morro(0.96, 102, 54, mix('#b6d0d8', '#1f4a58', n), 8, 0.004, 0.01);
      },
    ],
    [
      0.88,
      (n, L, Wd) => {
        morro(0.88, 124, 30, mix('#a0c99b', '#1a4850', n), 9, 0.005, 0.013);
        camada(0.88, 760, (x, i) => {
          const y = crista(x, 0.88, 124, 30, 9, 0.005, 0.013) + 2,
            cor = mix('#6f7780', '#27404a', n);
          Ln(c, 1.6, cor, x - 9, y, x - 3, y - 44, x + 3, y - 44, x + 9, y);
          Ln(c, 1.4, cor, x - 12, y - 34, x + 12, y - 34);
          Ln(c, 1.4, cor, x - 9, y - 42, x + 9, y - 42);
          Ln(c, 1.2, cor, x - 7, y - 16, x + 6, y - 28, x - 5, y - 28, x + 7, y - 16);
        });
      },
    ],
    [
      0,
      (n, L, Wd) => {
        // o rio, largo, no fundo do vale
        const rio = (x, o) => 128 + o + 5 * Math.sin((x - cam * 0.8) * 0.004 + o);
        c.fillStyle = mix('#a3d7de', '#2a6070', n);
        c.beginPath();
        c.moveTo(L, rio(L, 0));
        for (let x = L; x <= L + Wd + 14; x += 14) c.lineTo(x, rio(x, 0));
        for (let x = L + Wd + 14; x >= L; x -= 14) c.lineTo(x, rio(x, 20));
        c.fill();
        for (let i = 0; i < 16; i++) {
          const x = L + ((((i * 131 - cam * 0.2 + T * 5) % Wd) + Wd) % Wd),
            y = 133 + ((i * 29) % 13);
          Ln(c, 1.3, '#ffffff66', x, y, x + 9 + (i % 3) * 5, y);
        }
      },
    ],
    [
      0.62,
      (n, L, Wd) => {
        morro(0.62, 158, 10, mix('#80b862', '#143e3e', n), 10, 0.006, 0.02);
      },
    ],
    [
      0,
      (n, L, Wd) => {
        for (let i = 0; i < 4; i++) {
          const x = L + ((((i * 260 + T * 22 - cam * 0.05) % (Wd + 80)) + Wd + 80) % (Wd + 80)) - 40,
            y = 56 + i * 11 + Math.sin(T * 0.7 + i) * 5,
            a = Math.sin(T * 6 + i * 2) * 3;
          Ln(c, 1.6, mix('#fff6e6', '#8fb0b8', n), x - 7, y - a, x, y, x + 7, y - a);
        }
      },
    ],
  ],
  [
    [
      0,
      (n, L, Wd) => {
        c.fillStyle = grad(98, 176, mix('#2f86ad', '#0c3044', n), mix('#86d6d8', '#1d5a66', n));
        c.fillRect(L, 98, Wd, 760);
      },
    ],
    [
      0.975,
      (n, L, Wd) => {
        camada(0.975, 980, (x, i) => {
          const w = 90 + hx(i) * 90;
          Pt(c, mix('#6fa58f', '#1a4852', n), [
            'M',
            x - w,
            98 + 1,
            'Q',
            x - w * 0.3,
            98 - 34 - hx(i + 3) * 22,
            x + w * 0.2,
            98 - 14,
            'Q',
            x + w * 0.7,
            98 - 22,
            x + w,
            98 + 1,
            'Z',
          ]);
        });
      },
    ],
    [
      0,
      (n, L, Wd) => {
        for (let i = 0; i < 26; i++) {
          const x = L + ((((i * 97 + T * 7 - cam * 0.08) % Wd) + Wd) % Wd),
            y = 98 + 5 + ((i * 37) % 40);
          Ln(c, 1.4, '#ffffff55', x, y, x + 10 + (i % 3) * 6, y);
        }
        camada(0.93, 1250, (x, i) => {
          const y = 98 + 14 + hx(i) * 16 + Math.sin(T * 1.2 + i) * 1.5;
          Pt(c, mix('#fff6e6', '#9db4ba', n), ['M', x, y - 30, 'L', x + 16, y - 4, 'L', x, y - 4, 'Z']);
          Pt(c, mix('#f0921e', '#8a6a4a', n), ['M', x - 2, y - 24, 'L', x - 12, y - 4, 'L', x - 2, y - 4, 'Z']);
          R(c, x - 14, y - 3, 32, 5, [0, 0, 6, 6], mix('#7b4a2f', '#2a3034', n));
        });
        for (let k = 0; k < 2; k++) {
          c.strokeStyle = '#ffffff' + (n > 0.5 ? (k ? '33' : '55') : k ? '88' : 'cc');
          c.lineWidth = 2.4;
          c.beginPath();
          for (let x = L; x <= L + Wd + 12; x += 12) {
            const y = 139 + k * 7 + 2.5 * Math.sin((x - cam * 0.5) * 0.02 + T * 1.6 + k * 2);
            x == L ? c.moveTo(x, y) : c.lineTo(x, y);
          }
          c.stroke();
        }
      },
    ],
    [
      0.4,
      (n, L, Wd) => {
        morro(0.4, 156, 6, mix('#ecdcae', '#3a4a48', n), 11, 0.003, 0.011);
        camada(0.4, 300, (x, i) => {
          if (hx(i + 30) < 0.6) arv(x, crista(x, 0.4, 156, 6, 11, 0.003, 0.011) + 4, 0.62 + hx(i) * 0.25, n, 2);
        });
      },
    ],
  ],
];
function fundoBio(b, n) {
  for (const [, f] of PAISAGEM[b]) f(n, cam - 20, vw + 40);
}
// construções das paradas, do outro lado da pista
function predio(p, n) {
  const x = p.x,
    by = piso(x) + PATIO,
    luz = n > 0.35 ? '#ffd98a' : '#cfe6e2',
    mad = mix('#8f5a3b', '#2c2a2c', n * 0.8),
    mad2 = mix('#5b3a2e', '#22201f', n * 0.8),
    br = mix('#f3ede2', '#3a4c52', n * 0.7),
    zb = c.eh3 ? PISTA3.fundo() : 0, // distância da linha das construções
    casa = (nome, fundo, f) => tresD({ tp: 'predio', nome, zf: zb + 0.4, d: 0.4, fundo }, f),
    solto = (nome, z, d, f) => tresD({ tp: 'movel', sol: 1, pe: 1, nome, zf: zb + z, d }, f);
  if (!c.eh3)
    Pt(c, mix(p.k == 'praia' ? '#e6d5a4' : '#6c7078', '#27363e', n), [
      'M',
      x - 330,
      by + 15,
      'L',
      x - 280,
      by - 2,
      'L',
      x + 280,
      by - 2,
      'L',
      x + 330,
      by + 15,
      'Z',
    ]);
  if (p.k == 'cafe') {
    casa('cafeestrada', 3, () => {
      R(c, x + 24, by - 126, 12, 34, 1, mix('#8a8f96', '#2a3438', n));
      for (let i = 0; i < 3; i++)
        O(c, x + 30 + Math.sin(T + i) * 4, by - 132 - ((T * 10 + i * 13) % 38), 5 + i, '#ffffff44');
      R(c, x - 120, by - 84, 172, 84, 3, mix('#f1e2c6', '#3a4a50', n * 0.7));
      Pt(c, mix('#b5533c', '#3a2a30', n * 0.7), [
        'M',
        x - 138,
        by - 80,
        'L',
        x - 34,
        by - 130,
        'L',
        x + 70,
        by - 80,
        'Z',
      ]);
      R(c, x - 54, by - 54, 30, 54, [4, 4, 0, 0], mad2);
      O(c, x - 30, by - 26, 1.8, '#f6b93b');
      for (const dx of [-108, -12]) {
        R(c, x + dx - 3, by - 65, 44, 36, 3, mad2);
        R(c, x + dx, by - 62, 38, 30, 2, luz);
        Ln(c, 2, mad2, x + dx + 19, by - 62, x + dx + 19, by - 32);
        for (let i = 0; i < 4; i++)
          Pt(c, i % 2 ? '#fff6e6' : '#d8432f', [
            'M',
            x + dx - 4 + i * 11.5,
            by - 72,
            'L',
            x + dx + 7.5 + i * 11.5,
            by - 72,
            'L',
            x + dx + 7.5 + i * 11.5,
            by - 62,
            'L',
            x + dx - 4 + i * 11.5,
            by - 60,
            'Z',
          ]);
      }
      R(c, x - 78, by - 106, 88, 22, 6, '#2b2320');
      txt('CAFÉ', x - 34, by - 89.5, 16, '#ffc55c');
    });
    if (!c.eh3) R(c, x - 150, by - 5, 300, 6, 2, mad);
    solto('mesinhacafe', 1.1, 0.5, () => {
      R(c, x + 108, by - 62, 3, 60, 1, mad2);
      Pt(c, '#d8432f', ['M', x + 70, by - 58, 'Q', x + 109, by - 88, x + 148, by - 58, 'Z']);
      Pt(c, '#fff6e6', ['M', x + 96, by - 58, 'Q', x + 109, by - 84, x + 122, by - 58, 'Z']);
      R(c, x + 92, by - 26, 36, 4, 2, mad);
      R(c, x + 108, by - 24, 3, 22, 1, mad2);
      for (const dx of [76, 132]) {
        R(c, x + dx, by - 18, 13, 3, 1, mad2);
        R(c, x + dx + (dx < 100 ? 0 : 10), by - 34, 3, 32, 1, mad2);
      }
    });
    solto('caocafe', 1.3, 0.2, () => {
      O(c, x - 86, by - 5, 12, mix('#c98d57', '#3a3430', n), 5);
      O(c, x - 76, by - 8, 5, mix('#c98d57', '#3a3430', n), 4);
    });
    if (n > 0.3) glow(x - 40, by - 46, 90, '#ffd98a55', n);
    person(c, 'tonho', x + 166, by + 4, 0.97, { f: -1, gole: 'media', z3: zb + 1.7 });
  } else if (p.k == 'mirante') {
    if (!c.eh3) {
      arv(x + 132, by, 1.35, n, 1);
      arv(x - 170, by, 1.05, n, 1);
    }
    solto('placamirante', 0.9, 0.12, () => {
      R(c, x - 96, by - 88, 5, 86, 1, mad2);
      R(c, x - 132, by - 108, 82, 26, 5, mix('#0f6b68', '#0c3a40', n * 0.6));
      txt('Mirante', x - 91, by - 90, 14, '#fff6e6');
    });
    solto('dequemirante', 0.5, 0.16, () => {
      for (let i = 0; i < 7; i++) R(c, x - 128 + i * 42, by - 42, 4, 40, 1, mad2);
      R(c, x - 132, by - 44, 264, 5, 2, mad2);
      R(c, x - 130, by - 26, 260, 3, 1, mad2);
      R(c, x - 136, by - 6, 272, 8, 2, mad);
    });
    solto('lunetamirante', 0.9, 0.16, () => {
      R(c, x + 52, by - 46, 4, 42, 1, mix('#6b727c', '#27363e', n));
      c.save();
      c.translate(x + 54, by - 50);
      c.rotate(-0.3);
      R(c, -14, -6, 30, 12, 5, mix('#3c6fb0', '#1d3a52', n));
      O(c, 17, 0, 6.5, mix('#2b2320', '#14181c', n));
      c.restore();
    });
    solto('bancomirante', 1.2, 0.4, () => {
      R(c, x - 40, by - 22, 52, 5, 2, mad);
      R(c, x - 36, by - 18, 4, 14, 1, mad2);
      R(c, x + 4, by - 18, 4, 14, 1, mad2);
    });
    // a bicicleta da Jana, encostada no deque
    solto('bicicleta', 0.9, 0.08, () => {
      const bx = x + 96,
        cor = mix('#d8432f', '#5a2a30', n * 0.5);
      for (const dx of [-17, 17]) {
        c.strokeStyle = mix('#2b2320', '#14181c', n);
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(bx + dx, by - 11, 11, 0, 7);
        c.stroke();
      }
      Ln(c, 2.6, cor, bx - 17, by - 11, bx - 5, by - 28, bx + 11, by - 28, bx + 17, by - 11);
      Ln(c, 2.6, cor, bx - 5, by - 28, bx + 2, by - 11, bx + 11, by - 28);
      Ln(c, 2.4, '#2b2320', bx - 9, by - 32, bx - 1, by - 32);
      Ln(c, 2.4, '#2b2320', bx + 11, by - 28, bx + 9, by - 35, bx + 15, by - 36);
    });
    person(c, 'ciclista', x + 132, by + 4, 0.95, { f: 1, z3: zb + 1.7 });
  } else if (p.k == 'posto') {
    const vd = mix('#2f9a5b', '#1a4a3c', n * 0.6),
      cz = mix('#6b727c', '#27363e', n);
    casa('lojaposto', 2, () => {
      R(c, x - 214, by - 64, 70, 64, 3, br);
      R(c, x - 206, by - 52, 54, 26, 2, luz);
      R(c, x - 214, by - 70, 70, 8, 2, vd);
    });
    solto('coberturaposto', 1.0, 1.1, () => {
      R(c, x - 112, by - 108, 8, 108, 2, cz);
      R(c, x + 104, by - 108, 8, 108, 2, cz);
      R(c, x - 136, by - 122, 272, 18, 5, br);
      R(c, x - 136, by - 109, 272, 6, [0, 0, 5, 5], vd);
    });
    for (const dx of [-52, 30])
      solto('carregador' + dx, 0.75, 0.3, () => {
        R(c, x + dx, by - 56, 22, 56, 4, mix('#2b3038', '#161c20', n));
        R(c, x + dx + 4, by - 50, 14, 17, 2, mix('#9fe8b0', '#5fd08a', n));
        O(c, x + dx + 11, by - 24, 3, Math.sin(T * 4 + dx) > 0 ? '#7dffa0' : '#2f9a5b');
        c.strokeStyle = '#1b1b1f';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(x + dx + 22, by - 30);
        c.quadraticCurveTo(x + dx + 38, by - 4, x + dx + 30, by - 34);
        c.stroke();
      });
    solto('totemposto', 0.5, 0.16, () => {
      R(c, x + 162, by - 150, 6, 150, 1, cz);
      R(c, x + 138, by - 180, 54, 48, 9, vd);
      Pt(c, '#ffe27a', [
        'M',
        x + 170,
        by - 174,
        'L',
        x + 156,
        by - 154,
        'L',
        x + 165,
        by - 154,
        'L',
        x + 159,
        by - 138,
        'L',
        x + 175,
        by - 160,
        'L',
        x + 166,
        by - 160,
        'Z',
      ]);
    });
    solto('bancoposto', 0.9, 0.3, () => R(c, x - 20, by - 16, 40, c.eh3 ? 16 : 4, 2, mad));
    person(c, 'frentista', x - 122, by + 4, 0.97, { f: 1, ler: 'cel', z3: zb + 1.7 });
    if (n > 0.3) {
      glow(x, by - 70, 150, '#eafff055', n);
      glow(x - 180, by - 40, 60, '#ffd98a55', n);
    }
  } else {
    const fx = x + 196;
    solto('farol', 0.3, 0.6, () => {
      Pt(c, br, ['M', fx - 15, by, 'L', fx - 9, by - 132, 'L', fx + 9, by - 132, 'L', fx + 15, by, 'Z']);
      for (const k of [0.28, 0.62])
        Pt(c, mix('#d8432f', '#5a2a30', n * 0.6), [
          'M',
          fx - 15 + 6 * k,
          by - 132 * k,
          'L',
          fx + 15 - 6 * k,
          by - 132 * k,
          'L',
          fx + 14 - 6 * k,
          by - 132 * k - 20,
          'L',
          fx - 14 + 6 * k,
          by - 132 * k - 20,
          'Z',
        ]);
      R(c, fx - 13, by - 136, 26, 5, 2, '#2b2320');
      R(c, fx - 9, by - 152, 18, 16, 2, n > 0.35 ? '#ffe9a8' : '#cfe6e2');
      Pt(c, mix('#d8432f', '#5a2a30', n * 0.6), [
        'M',
        fx - 12,
        by - 152,
        'L',
        fx,
        by - 166,
        'L',
        fx + 12,
        by - 152,
        'Z',
      ]);
    });
    if (n > 0.35 && !c.eh3) {
      const a = Math.sin(T * 0.7) * 0.5;
      c.save();
      c.translate(fx, by - 144);
      c.rotate(a);
      c.globalAlpha = 0.22 * n;
      Pt(c, '#fff3c4', ['M', 0, 0, 'L', -330, -46, 'L', -330, 46, 'Z']);
      c.restore();
      glow(fx, by - 144, 46, '#ffe9a8aa', n);
    }
    if (n > 0.35 && c.eh3) glow(fx, by - 144, 60, '#ffe9a8', n);
    const pa = mix('#d9b46a', '#4a4436', n * 0.7);
    solto('quiosque', 0.9, 0.8, () => {
      R(c, x - 74, by - 52, 5, 52, 1, mad2);
      R(c, x + 22, by - 52, 5, 52, 1, mad2);
      R(c, x - 84, by - 34, 118, 34, 3, mad);
      R(c, x - 88, by - 38, 126, 6, 2, mad2);
      Pt(c, pa, ['M', x - 108, by - 50, 'L', x - 26, by - 98, 'L', x + 56, by - 50, 'Z']);
      for (let i = 0; i < 12; i++)
        Ln(c, 2, mix('#b8934a', '#3a362c', n * 0.7), x - 100 + i * 13.5, by - 50, x - 102 + i * 13.5, by - 42);
      for (const dx of [-66, -52, -38]) O(c, x + dx, by - 43, 6, mix('#4c9a5a', '#1c4a3c', n));
      R(c, x - 20, by - 30, 44, 16, 3, '#fff6e6');
      txt('COCO', x + 2, by - 18, 11, '#0f6b68');
    });
    solto('guardasolpraia', 1.2, 0.5, () => {
      R(c, x - 172, by - 60, 3, 60, 1, mad2);
      Pt(c, '#f6b93b', ['M', x - 214, by - 56, 'Q', x - 171, by - 90, x - 128, by - 56, 'Z']);
      Pt(c, '#d8432f', ['M', x - 186, by - 56, 'Q', x - 171, by - 86, x - 156, by - 56, 'Z']);
      R(c, x - 162, by - 12, 30, 4, 2, mix('#3c6fb0', '#1d3a52', n));
      R(c, x - 136, by - 24, 4, 14, 1, mix('#3c6fb0', '#1d3a52', n));
    });
    solto('prancha', 1.0, 0.08, () => {
      c.save();
      c.translate(x + 96, by);
      c.rotate(-0.16);
      R(c, -5, -74, 10, 74, 5, mix('#ffffff', '#7a8a90', n));
      R(c, -1, -70, 2, 66, 1, '#d8432f');
      c.restore();
    });
    if (!c.eh3) arv(x - 262, by + 6, 1, n, 2);
    person(c, 'pescador', x + 62, by + 4, 0.95, { f: -1, z3: zb + 1.7 });
    if (!c.eh3) arv(x + 286, by + 6, 0.9, n, 2);
  }
}
function placa(x, y, a, b, n) {
  const cz = mix('#6b727c', '#27363e', n);
  R(c, x - 46, y - 78, 5, 78, 1, cz);
  R(c, x + 41, y - 78, 5, 78, 1, cz);
  R(c, x - 62, y - 118, 124, 48, 6, mix('#1f7a4a', '#0f3f33', n * 0.6));
  c.strokeStyle = '#fff6e6';
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(x - 58, y - 114, 116, 40, 4);
  c.stroke();
  let z = 14;
  c.font = '700 14px "Baloo 2",sans-serif';
  while (z > 9 && c.measureText(a).width * (z / 14) > 106) z--;
  txt(a, x, y - 97, z, '#fff6e6');
  txt(b, x, y - 81, 12, '#cfe9d6');
}
// o que a paisagem precisa saber: bordas da tela, noite e a mistura entre a paisagem que sai e a que entra
function estCtx(q) {
  const n = nightK(S.t),
    L = cam - 20,
    Wd = vw + 40,
    meio = cam + vw / 2,
    // a paisagem só começa a mudar depois da parada, para a parada aparecer inteira
    iB = Math.max(0, Math.floor((meio - 700) / LT)),
    tr = iB > 0 ? cl((meio - 700 - iB * LT) / 2400, 0, 1) : 1,
    bA = iB > 0 ? (iB - 1) % 4 : 0,
    bB = iB % 4,
    k = iB > 0 ? tr * tr * (3 - 2 * tr) : 1,
    VG = ['#79b25a', '#5d9a56', '#84ba60', '#e6d5a4'];
  return { n, L, Wd, D: L + Wd, meio, bA, bB, k, d: q.dir, vg: mix(mix(VG[bA], VG[bB], k), '#173e3a', n) };
}
function poli(X, f1, f2, cor) {
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(X.L, f1(X.L));
  for (let x = X.L; x <= X.D + 16; x += 16) c.lineTo(x, f1(x));
  for (let x = X.D + 16; x >= X.L - 16; x -= 16) c.lineTo(x, f2(x));
  c.fill();
}
// céu, paisagem, margem de lá e tudo o que fica atrás do asfalto
function estFundo(q, X) {
  const { n, L, Wd, D, meio, bA, bB, k, d, vg } = X,
    s = sky(S.t);
  c.fillStyle = grad(-300, 260, s[0], s[1]);
  c.fillRect(L, -900, Wd, 1500);
  const sx = cam + vw * 0.7,
    sy = n > 0.5 ? 4 : 30;
  ceuAberto(sx, sy, n, 0.03);
  if (k < 1) fundoBio(bA, n);
  if (k > 0) {
    c.globalAlpha = k;
    fundoBio(bB, n);
    c.globalAlpha = 1;
  }
  poli(
    X,
    (x) => piso(x) + BL - 13 - 3 * Math.sin(x * 0.007),
    (x) => piso(x) + BL + 4,
    mix(vg, '#0b2a2a', 0.12),
  );
  const i0 = Math.round(meio / LT),
    ch = BL - 2;
  for (let i = Math.floor((L - 260) / 190); i * 190 < D + 260; i++) {
    const x = i * 190 + hx(i + 7) * 90,
      ip = Math.round(x / LT),
      b = Math.max(0, Math.floor((x - 900) / LT)) % 4,
      h = hx(i),
      y = piso(x) + ch - hx(i + 3) * 8,
      s2 = 0.8 + hx(i + 5) * 0.45;
    if (x < 520 || (ip > 0 && Math.abs(x - ip * LT) < 400) || ponte(x) || ponte(x + 150)) continue;
    if (tunel(x - 300) || tunel(x + 300)) continue;
    if (h > 0.93) {
      // placa de trânsito: curva na serra, velocidade no resto
      const cz = mix('#6b727c', '#27363e', n);
      R(c, x - 2, y - 58, 4, 58, 1, cz);
      if (b == 1) {
        c.save();
        c.translate(x, y - 70);
        c.rotate(0.7854);
        R(c, -15, -15, 30, 30, 4, mix('#f6b93b', '#6a5a2a', n * 0.5));
        c.restore();
        Pt(c, 0, ['M', x - 5, y - 62, 'Q', x - 6, y - 74, x + 4, y - 76, 'L', x + 7, y - 76], '#2b2320', 2.6);
      } else {
        O(c, x, y - 70, 15, mix('#d8432f', '#5a2a30', n * 0.5));
        O(c, x, y - 70, 11, mix('#fff6e6', '#6a7a80', n * 0.5));
        txt(b == 3 ? '40' : '60', x, y - 65.5, 12.5, '#2b2320');
      }
      continue;
    }
    if (Math.abs(((x + KM / 2) % KM) - KM / 2) < 80) continue;
    if (b == 0 || b == 2) {
      if (h < 0.28) arv(x, y, s2, n, 0);
      else if (h < 0.44) {
        mato(x, y - 6, n, i & 1, 0.34 + (((i % 3) + 3) % 3) * 0.06);
      } else if (h < 0.7) {
        const pc = mix('#8f6a45', '#2a3032', n);
        for (let j = 0; j < 4; j++) {
          const Xp = x + j * 48;
          R(c, Xp - 2, piso(Xp) + ch - 24, 4, 26, 1, pc);
          if (j < 3)
            for (const dy of [-20, -10]) Ln(c, 1.3, pc, Xp, piso(Xp) + ch + dy, Xp + 48, piso(Xp + 48) + ch + dy);
        }
      } else if (h < 0.8 && b == 0) {
        O(c, x + 2, y + 2, 20, '#1a102026', 3);
        for (let r = 15; r > 1; r -= 2.6)
          O(c, x, y - 12, r, mix(Math.round(r) % 2 ? '#e3c56a' : '#cba94a', '#4a4a3a', n));
        Pt(c, 0, ['M', x - 11, y - 21, 'Q', x, y - 29, x + 11, y - 21], mix('#f4dc92', '#5a5a44', n), 1.6);
        for (let j = 0; j < 6; j++)
          Ln(c, 1, mix('#b8973e', '#3a3a2a', n), x - 14 + j * 5, y + 2, x - 17 + j * 6, y + 4.4);
      } else if (h < 0.82 && b == 2)
        for (let j = 0; j < 7; j++)
          Ln(
            c,
            2,
            mix('#6fa04a', '#1c463a', n),
            x + j * 5,
            y,
            x + j * 5 + Math.sin(T * 1.4 + j) * 3,
            y - 28 - (j % 3) * 9,
          );
    } else if (b == 1) {
      if (h < 0.5) arv(x, y, s2 * 1.1, n, 1);
      else if (h < 0.64) {
        arv(x, y, s2 * 0.8, n, 1);
        arv(x + 36, y - 3, s2, n, 1);
      } else if (h < 0.8) {
        pedrao(x, y + 2, 1, n);
      }
    } else {
      if (h < 0.42) arv(x, y + 4, s2, n, 2);
      else if (h < 0.66)
        for (let j = 0; j < 6; j++)
          Ln(
            c,
            1.8,
            mix('#9aae5a', '#2a463a', n),
            x + j * 5,
            y,
            x + j * 5 - 3 + Math.sin(T * 1.6 + j) * 3,
            y - 14 - (j % 3) * 6,
          );
      else if (h < 0.76) {
        Pt(c, mix('#3c6fb0', '#1d3a52', n), [
          'M',
          x - 34,
          y - 14,
          'Q',
          x,
          y + 4,
          x + 38,
          y - 16,
          'L',
          x + 30,
          y - 2,
          'L',
          x - 26,
          y - 2,
          'Z',
        ]);
        R(c, x - 26, y - 3, 56, 3, 1, mix('#fff6e6', '#6a7a80', n));
      }
    }
  }
  // túnel: o morro por cima e, em corte, o lado de dentro com as luminárias
  const tun = vaoTunel(L, D);
  if (tun) {
    const [a0, b0] = tun,
      xa = Math.max(L, a0 - 320),
      xb = Math.min(D, b0 + 320),
      topo = (x) => piso(x) + BL - 2 - morroTunel(x, a0, b0),
      pedra = mix('#b9b4a8', '#3a4248', n),
      faixa = (f1, f2, cor, i0, i1) => {
        if (i0 >= i1) return;
        c.fillStyle = cor;
        c.beginPath();
        c.moveTo(i0, f1(i0));
        for (let x = i0; x < i1; x += 16) c.lineTo(x, f1(x));
        c.lineTo(i1, f1(i1));
        c.lineTo(i1, f2(i1));
        for (let x = i1; x > i0; x -= 16) c.lineTo(x, f2(x));
        c.lineTo(i0, f2(i0));
        c.fill();
      };
    faixa(topo, (x) => piso(x) + BL + 5, mix('#4f8a63', '#12383a', n), xa, xb);
    faixa(
      (x) => piso(x) + BL - 2 - morroTunel(x, a0, b0) * 0.62,
      (x) => piso(x) + BL + 5,
      mix('#447a58', '#103234', n),
      xa,
      xb,
    );
    for (let i = Math.floor(xa / 62); i * 62 < xb; i++) {
      const x = i * 62 + hx(i) * 30;
      if (hx(i + 9) < 0.72 && morroTunel(x, a0, b0) > 40) arv(x, topo(x) + 8, 0.5 + hx(i + 2) * 0.4, n, 1);
    }
    const ia = Math.max(L, a0),
      ib = Math.min(D, b0),
      teto = (x) => piso(x) + BL - 104;
    faixa(teto, (x) => piso(x) + BL + 5, mix('#3a4048', '#1a2026', n * 0.6), ia, ib);
    faixa(teto, (x) => teto(x) + 7, mix('#22272d', '#10151a', n * 0.6), ia, ib);
    faixa(
      (x) => piso(x) + BL - 44,
      (x) => piso(x) + BL - 40,
      '#f3ede233',
      ia,
      ib,
    );
    for (let x = Math.ceil((ia - a0) / 170) * 170 + a0 + 85; x < ib; x += 170) {
      R(c, x - 10, teto(x) + 7, 20, 5, 2, '#ffe9a8');
      glow(x, teto(x) + 16, 74, '#ffe9a855');
    }
    for (let x = Math.ceil((ia - a0) / 850) * 850 + a0 + 425; x < ib; x += 850) {
      R(c, x - 11, piso(x) + BL - 76, 22, 14, 2, '#2f9a5b');
      Pt(c, '#fff6e6', [
        'M',
        x - 6,
        piso(x) + BL - 69,
        'L',
        x + 2,
        piso(x) + BL - 69,
        'L',
        x + 2,
        piso(x) + BL - 73,
        'L',
        x + 8,
        piso(x) + BL - 68.5,
        'L',
        x + 2,
        piso(x) + BL - 64,
        'L',
        x + 2,
        piso(x) + BL - 67,
        'L',
        x - 6,
        piso(x) + BL - 67,
        'Z',
      ]);
    }
    // as duas bocas, em pedra
    for (const [x, s] of [
      [a0, -1],
      [b0, 1],
    ])
      if (vis(x, 60)) {
        const y = teto(x);
        R(c, x - (s < 0 ? 22 : 0), y - 22, 22, 132, 4, pedra);
        for (let j = 0; j < 6; j++)
          Ln(c, 1.2, '#00000026', x - (s < 0 ? 22 : 0), y + j * 22, x + (s < 0 ? 0 : 22), y + j * 22);
        R(c, x - (s < 0 ? 30 : -4), y - 30, 26, 12, 3, mix('#a8a297', '#33393e', n));
      }
    const xp = d > 0 ? a0 - 190 : b0 + 190;
    if (vis(xp, 80)) placa(xp, piso(xp) + ch, 'Túnel da Serra', 'acenda o farol', n);
  }
  // ponte: água no lugar da margem e mureta do lado de lá
  const vao = vaoPonte(L, D);
  if (vao) {
    const [a, bz, a0] = vao,
      conc = mix('#d9d6cf', '#3a4a50', n),
      agua = mix('#8fc9d3', '#235564', n);
    c.fillStyle = agua;
    c.beginPath();
    c.moveTo(a, piso(a) + BL + 5);
    for (let x = a; x <= bz; x += 16) c.lineTo(x, piso(x) + BL - 30);
    c.lineTo(bz, piso(bz) + BL - 30);
    c.lineTo(bz, piso(bz) + BL + 5);
    for (let x = bz; x >= a; x -= 16) c.lineTo(x, piso(x) + BL + 5);
    c.fill();
    for (let x = Math.ceil((a - a0) / 90) * 90 + a0; x < bz; x += 90) R(c, x - 3, piso(x) + BL - 20, 6, 22, 1, conc);
    c.strokeStyle = conc;
    c.lineWidth = 5;
    c.beginPath();
    for (let x = a; x <= bz + 8; x += 16)
      x == a ? c.moveTo(x, piso(x) + BL - 18) : c.lineTo(Math.min(x, bz), piso(Math.min(x, bz)) + BL - 18);
    c.stroke();
    if (vis(a0 - 120, 80)) placa(a0 - 120, piso(a0 - 120) + ch, 'Ponte do Rio Verde', 'devagar', n);
  }
  // marcos de quilômetro, placas das paradas e avisos de obra
  for (let i = Math.max(1, Math.floor(L / KM)); i * KM < D + 40; i++) {
    const x = i * KM,
      y = piso(x) + ch;
    if (i % TRECHO == 0) continue;
    R(c, x - 7, y - 24, 14, 26, [4, 4, 0, 0], mix('#f3ede2', '#55666c', n));
    R(c, x - 7, y - 24, 14, 6, [4, 4, 0, 0], mix('#d8432f', '#5a2a30', n));
    txt(String(i), x, y - 5, 10, '#2b2320');
  }
  for (const o of q.ob) {
    if (o.t != 8) continue;
    const x = d > 0 ? o.x - 520 : o.x + o.w + 520,
      y = piso(x) + ch;
    if (!vis(x, 60)) continue;
    R(c, x - 2.5, y - 62, 5, 62, 1, mix('#6b727c', '#27363e', n));
    c.save();
    c.translate(x, y - 78);
    c.rotate(0.7854);
    R(c, -21, -21, 42, 42, 5, mix('#f0921e', '#7a4a1e', n * 0.5));
    c.strokeStyle = '#2b2320';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-17, -17, 34, 34, 3);
    c.stroke();
    c.restore();
    txt('OBRAS', x, y - 74, 10.5, '#2b2320');
  }
  for (const ip of [i0 - 1, i0, i0 + 1]) {
    if (ip < 0) continue;
    const x = ip * LT - d * KM,
      y = piso(x) + ch;
    if (x > L - 80 && x < D + 80 && x > 300 && !(q.pe && ip == q.pe))
      placa(x, y, ip ? parada(ip).n : 'Três Corações', '1 km', n);
    if (ip > 0 && ip * LT > L - 420 && ip * LT < D + 420) predio(parada(ip), n);
  }
  if (L < 420) {
    for (const x of [8, 218]) R(c, x, piso(x) - 220, 8, 162, 2, mix('#6b727c', '#1d3a44', n));
    R(c, -2, piso(100) - 226, 238, 10, 3, mix('#6b727c', '#1d3a44', n));
    R(c, 30, piso(100) - 214, 172, 60, 6, mix('#1f7a4a', '#0f3f33', n * 0.6));
    txt('Boa viagem', 116, piso(100) - 186, 18, '#fff6e6');
    txt('volte sempre', 116, piso(100) - 167, 12, '#cfe9d6');
  }
}
// vaca parada, olhando para quem vem
function vaca(x, y, v, n) {
  const cor = mix('#f3ede2', '#3a4a50', n),
    pr = mix('#2b2320', '#12181c', n);
  O(c, x, y + 1, 32, '#0003', 5);
  for (const dx of [-17, -9, 10, 18]) R(c, x + dx - 2.5, y - 18, 5, 19, 2, mix('#d9cfc0', '#33424a', n));
  Ln(c, 2.4, cor, x - v * 26, y - 32, x - v * 33, y - 18 + Math.sin(T * 3 + x) * 3);
  O(c, x, y - 27, 27, cor, 15);
  O(c, x - v * 8, y - 30, 10, pr, 7);
  O(c, x + v * 2, y - 20, 6, pr, 4.4);
  O(c, x + v * 29, y - 37, 10, cor, 9.4);
  O(c, x + v * 36, y - 32, 6, mix('#f0a7a0', '#4a3a3c', n), 5);
  O(c, x + v * 31, y - 40, 1.8, pr);
  Pt(c, pr, ['M', x + v * 22, y - 44, 'L', x + v * 16, y - 50, 'L', x + v * 25, y - 47, 'Z']);
}
// um obstáculo, desenhado no lado em que está
function obstaculo(q, o, n) {
  const d = q.dir,
    y = piso(o.x) + trilho(d, o.k),
    perto = !q.pe && (o.x - q.x) * d > -20 && (o.x - q.x) * d < 320,
    cone = (x, yy, caido) => {
      c.save();
      c.translate(x, yy);
      if (caido) c.rotate(1.35);
      R(c, -11, -3, 22, 4, 1, '#f0921e');
      Pt(c, '#f0921e', ['M', -7, -3, 'L', -2.5, -30, 'L', 2.5, -30, 'L', 7, -3, 'Z']);
      Pt(c, '#fff6e6', ['M', -5.2, -14, 'L', -3.8, -22, 'L', 3.8, -22, 'L', 5.2, -14, 'Z']);
      c.restore();
    },
    cavalete = (x, yy, caido) => {
      c.save();
      c.translate(x, yy);
      if (caido) c.rotate(-1.3);
      for (const dx of [-15, 13]) Ln(c, 3, mix('#6b727c', '#27363e', n), dx - 3, 0, dx + 1, -30, dx + 5, 0);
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
    };
  // à noite e no túnel, o farol mostra o que vem pela frente
  if (perto && (n > 0.35 || tunel(q.x))) glow(o.x + (o.w || 0) / 2, y - 8, 50, '#fff1c066', Math.max(n, 0.7));
  if (o.t == 9) {
    vaca(o.x, y, d > 0 ? -1 : 1, n);
    if (o.h) txt('Muu!', o.x - d * 34, y - 58, 13, '#fff6e6');
    return;
  }
  if (o.t == 10) {
    // galho caído
    const mad = mix('#7b4a2f', '#241c18', n),
      fo = mix('#4f8a44', '#12302c', n);
    Ln(c, 5, mad, o.x - 28, y - 2, o.x - 4, y - 8, o.x + 26, y - 3);
    Ln(c, 3, mad, o.x - 4, y - 8, o.x + 6, y - 20);
    Ln(c, 3, mad, o.x + 10, y - 6, o.x + 22, y - 16);
    for (const [dx, dy] of [
      [6, -22],
      [22, -18],
      [-18, -8],
      [14, -24],
    ])
      O(c, o.x + dx, y + dy, 6, fo, 4);
    return;
  }
  if (o.t == 0) {
    O(c, o.x, y + 1, 23, mix('#3a3c42', '#141c22', n), 6);
    O(c, o.x + 2, y + 2, 16, mix('#202126', '#0c1216', n), 3.8);
    Ln(c, 1.2, '#00000055', o.x - 22, y, o.x - 34, y - 3, o.x - 40, y + 2);
    Ln(c, 1.2, '#00000055', o.x + 22, y + 1, o.x + 33, y + 4);
  } else if (o.t == 1) cone(o.x, y, o.h);
  else if (o.t == 2) O(c, o.x, y + 2, 36, mix('#8fc4cf', '#2a5a66', n) + 'cc', 5);
  else if (o.t == 3) {
    O(c, o.x, y - 6, 15, mix('#7d7f86', '#2c3a40', n), 11);
    O(c, o.x - 4, y - 10, 6, mix('#9a9ca3', '#3a4a50', n), 3.6);
    O(c, o.x + 17, y - 3, 6, mix('#6d6f76', '#27353a', n), 4.4);
  } else if (o.t == 4) O(c, o.x, y + 1, 34, mix('#e3cf9a', '#4a4a3c', n), 4.4);
  else if (o.t == 5) {
    O(c, o.x, y + 1, 34, mix('#8d8a84', '#2a3336', n) + 'bb', 4.6);
    for (let i = 0; i < 12; i++)
      O(
        c,
        o.x - 28 + ((i * 17) % 56),
        y - 1 + ((i * 7) % 5),
        1.6 + (i % 3) * 0.6,
        mix(i % 2 ? '#c9c4b8' : '#6f6c66', '#27343a', n),
      );
  } else if (o.t == 6) cavalete(o.x, y, o.h);
  else if (o.t == 7) {
    const tri = mix('#d8432f', '#5a2a30', n * 0.5);
    O(c, o.x + 12, y - 5, 16, mix('#1b1b1f', '#0c1014', n), 6);
    O(c, o.x + 12, y - 6, 8, mix('#62656d', '#22313b', n), 2.6);
    Pt(c, 0, ['M', o.x - 22, y, 'L', o.x - 12, y - 19, 'L', o.x - 2, y, 'Z'], tri, 3.4);
  } else {
    const ini = d > 0 ? o.x : o.x + o.w;
    cavalete(ini, y, o.h);
    for (let x = o.x + 34; x < o.x + o.w - 20; x += 62) cone(x, y, o.h && Math.abs(x - ini) < 230);
    cavalete(d > 0 ? o.x + o.w : o.x, y, 0);
  }
}
// asfalto, trânsito, obstáculos, a moto e tudo o que fica na frente dela
function estPista(q, X) {
  const { n, L, Wd, D, bA, bB, k, d, vg } = X,
    asf = mix('#62656d', '#22313b', n),
    acost = mix('#74777d', '#293840', n);
  poli(
    X,
    (x) => piso(x) + BL,
    (x) => piso(x) + BN,
    asf,
  );
  poli(
    X,
    (x) => piso(x) + BL,
    (x) => piso(x) + LL,
    acost,
  );
  poli(
    X,
    (x) => piso(x) + LN,
    (x) => piso(x) + BN,
    acost,
  );
  const tun = vaoTunel(L, D),
    noTunel = !q.pe && tunel(q.x);
  if (tun) {
    // dentro do túnel o asfalto escurece, com poças de luz embaixo de cada luminária
    const ia = Math.max(L, tun[0]),
      ib = Math.min(D, tun[1]);
    if (ia < ib) {
      c.fillStyle = '#0a0f1477';
      c.beginPath();
      c.moveTo(ia, piso(ia) + BL);
      for (let x = ia; x < ib; x += 16) c.lineTo(x, piso(x) + BL);
      c.lineTo(ib, piso(ib) + BL);
      c.lineTo(ib, piso(ib) + BN);
      for (let x = ib; x > ia; x -= 16) c.lineTo(x, piso(x) + BN);
      c.lineTo(ia, piso(ia) + BN);
      c.fill();
      for (let x = Math.ceil((ia - tun[0]) / 170) * 170 + tun[0] + 85; x < ib; x += 170)
        O(c, x, piso(x) + LC, 70, '#ffe9a81c', 22);
    }
  }
  c.lineCap = 'butt';
  for (const [dy, lw] of [
    [LL, 2],
    [LN, 2.6],
  ]) {
    c.strokeStyle = '#f3ede2dd';
    c.lineWidth = lw;
    c.beginPath();
    for (let x = L; x <= D + 16; x += 16) x == L ? c.moveTo(x, piso(x) + dy) : c.lineTo(x, piso(x) + dy);
    c.stroke();
  }
  for (let i = Math.floor(L / 96) - 1; i * 96 < D; i++) {
    const x = i * 96;
    Ln(c, 2.6, mix('#f2c230', '#8a7a3a', n * 0.5), x, piso(x) + LC, x + 46, piso(x + 46) + LC);
  }
  // sonorizadores: risquinhos que separam a pista do acostamento
  c.strokeStyle = '#f3ede255';
  c.lineWidth = 1.6;
  c.beginPath();
  for (let i = Math.floor(L / 18); i * 18 < D; i++) {
    const x = i * 18,
      y = piso(x);
    c.moveTo(x, y + LL - 3);
    c.lineTo(x - 3, y + LL - 9);
    c.moveTo(x, y + LN + 3);
    c.lineTo(x + 3, y + LN + 9);
  }
  c.stroke();
  // de trás para a frente: o que está mais longe da câmera primeiro
  const lado = q.kp > 0.5 ? 1 : 0,
    fila = [];
  for (const o of q.tr)
    if (vis(o.x, 300))
      fila.push([o.v < 0 ? -22 : 13, () => carro(o, piso(o.x) + (o.v < 0 ? -22 : 13), o.v < 0 ? 0.94 : 1.08)]);
  for (const o of q.ob)
    if (vis(o.t == 8 ? o.x + o.w / 2 : o.x, o.t == 8 ? o.w / 2 + 60 : 70))
      fila.push([trilho(d, o.k) - 0.5, () => obstaculo(q, o, n)]);
  for (const o of q.no)
    if (!o.g && vis(o.x, 40))
      fila.push([
        trilho(d, o.k) - 0.2,
        () => {
          const y = piso(o.x) + trilho(d, o.k) - 46 + Math.sin(T * 2.4 + o.i) * 4;
          glow(o.x, y, 24, '#ffd98a77');
          Ln(c, 2.6, '#fff6e6', o.x + 4, y + 4, o.x + 4, y - 12, o.x + 13, y - 9);
          O(c, o.x, y + 5, 5.4, '#f0921e', 4.2);
        },
      ]);
  if (!q.pe)
    fila.push([
      trilho(d, lado),
      () => {
        const ty = trilho(d, q.kp),
          es = TAM[d][0] + (TAM[d][1] - TAM[d][0]) * q.kp;
        c.save();
        c.translate(q.x, q.y + ty);
        c.scale(d * es, es);
        c.rotate(q.a + (q.tk - q.kp) * (d > 0 ? 0.07 : -0.07));
        moto(c, 0, 2, 1, q.od / 13, noTunel ? 2 : 1);
        person(c, 'teo', -9, -13.5, 0.95, { sit: 1, ride: 1, arm: 'bar', helm: 1, mood: 1 });
        c.restore();
        if (n > 0.3 || noTunel) glow(q.x + d * 86, q.y + ty - 34, 96, '#fff1c066', noTunel ? 0.8 : n);
      },
    ]);
  fila.sort((a, b) => a[0] - b[0]);
  for (const f of fila) f[1]();
  for (const f of q.fx) {
    c.globalAlpha = cl(f.l * 1.6, 0, 0.8);
    O(c, f.x, f.y, f.r || 3, f.c || '#c9ccd2');
  }
  c.globalAlpha = 1;
  // margem de cá
  poli(
    X,
    (x) => piso(x) + BN,
    () => 900,
    vg,
  );
  c.strokeStyle = mix(mix('#b9a98c', '#d9c690', bB == 3 ? k : 0), '#2a3a3c', n);
  c.lineWidth = 6;
  c.beginPath();
  for (let x = L; x <= D + 16; x += 16) x == L ? c.moveTo(x, piso(x) + BN + 3) : c.lineTo(x, piso(x) + BN + 3);
  c.stroke();
  for (let i = Math.floor(L / 300); i * 300 < D + 20; i++) {
    const x = i * 300 + 60,
      y = piso(x) + BN + 4;
    R(c, x - 2, y - 15, 4, 17, 1, mix('#f3ede2', '#5a6a70', n));
    R(c, x - 2, y - 12, 4, 4, 0, n > 0.3 ? '#ff6a4a' : '#d8432f');
  }
  const TF = ['#5b8a40', '#4a7a42', '#5f9044', '#c9b77e'],
    tufo = mix(mix(TF[bA], TF[bB], k), '#12302c', n);
  for (let i = Math.floor(L / 24); i * 24 < D; i++) {
    const x = i * 24 + ((i * 13) % 11),
      y = piso(x) + BN + 12 + hx(i) * 70;
    Ln(c, 1.7, tufo, x, y, x - 2 + Math.sin(T * 2 + i) * 1.6, y - 7 - ((i * 7) % 6));
    if (i % 9 == 4 && bB != 3) O(c, x + 6, y - 2, 2.6, ['#f6b93b', '#fff6e6', '#c2417a'][m3(i)]);
  }
  if (tun) {
    // a rocha do morro, cortada do lado de cá: sobe do chão até a beira da pista
    const [a0, b0] = tun,
      xa = Math.max(L, a0 - 260),
      xb = Math.min(D, b0 + 260),
      e2 = (t) => ((t = cl(t, 0, 1)), t * t * (3 - 2 * t)),
      borda = (x) => piso(x) + BN + 2 + (1 - e2((x - a0 + 260) / 260) * e2((b0 + 260 - x) / 260)) * 520,
      rocha = mix('#4a5650', '#161e20', n);
    if (xa < xb) {
      c.fillStyle = rocha;
      c.beginPath();
      c.moveTo(xa, 900);
      for (let x = xa; x < xb; x += 16) c.lineTo(x, borda(x));
      c.lineTo(xb, borda(xb));
      c.lineTo(xb, 900);
      c.fill();
      for (let i = Math.floor(xa / 90); i * 90 < xb; i++) {
        const x = i * 90 + hx(i) * 50,
          y = borda(x) + 40 + hx(i + 4) * 160;
        if (y < 700) Ln(c, 2, '#00000022', x, y, x + 46, y + 10 + hx(i + 2) * 14, x + 80, y + 4);
      }
      const ia = Math.max(L, a0),
        ib = Math.min(D, b0);
      if (ia < ib) {
        c.strokeStyle = mix('#a9a69f', '#27363c', n);
        c.lineWidth = 6;
        c.beginPath();
        for (let x = ia; x <= ib + 8; x += 16) {
          const X2 = Math.min(x, ib);
          x == ia ? c.moveTo(X2, piso(X2) + BN + 3) : c.lineTo(X2, piso(X2) + BN + 3);
        }
        c.stroke();
      }
    }
  }
  const vao = vaoPonte(L, D);
  if (vao) {
    // ponte: o rio passa por baixo, com pilares e mureta
    const [a, bz, a0, b0] = vao,
      conc = mix('#d9d6cf', '#3a4a50', n),
      conc2 = mix('#a9a69f', '#27363c', n),
      agua = mix('#8fc9d3', '#235564', n);
    c.fillStyle = agua;
    c.beginPath();
    c.moveTo(a, piso(a) + BN + 8);
    for (let x = a; x <= bz; x += 16) c.lineTo(x, piso(x) + BN + 8);
    c.lineTo(bz, piso(bz) + BN + 8);
    c.lineTo(bz, 900);
    c.lineTo(a, 900);
    c.fill();
    for (let i = 0; i < 22; i++) {
      const x = a + ((((i * 137 + T * 26) % (bz - a)) + (bz - a)) % (bz - a)),
        y = piso(x) + BN + 40 + ((i * 53) % 220);
      if (x + 30 < bz) Ln(c, 1.6, '#ffffff55', x, y, x + 14 + (i % 3) * 8, y);
    }
    for (let x = Math.ceil((a - a0) / 420) * 420 + a0 + 210; x < bz; x += 420) {
      R(c, x - 15, piso(x) + BN + 6, 30, 500, 0, conc2);
      O(c, x, piso(x) + BN + 150, 30, '#ffffff33', 4);
    }
    c.strokeStyle = conc2;
    c.lineWidth = 12;
    c.beginPath();
    for (let x = a; x <= bz + 8; x += 16) {
      const X2 = Math.min(x, bz);
      x == a ? c.moveTo(X2, piso(X2) + BN + 7) : c.lineTo(X2, piso(X2) + BN + 7);
    }
    c.stroke();
    for (let x = Math.ceil((a - a0) / 90) * 90 + a0; x < bz; x += 90) R(c, x - 3, piso(x) + BN - 14, 6, 16, 1, conc);
    c.strokeStyle = conc;
    c.lineWidth = 4;
    c.beginPath();
    for (let x = a; x <= bz + 8; x += 16) {
      const X2 = Math.min(x, bz);
      x == a ? c.moveTo(X2, piso(X2) + BN - 13) : c.lineTo(X2, piso(X2) + BN - 13);
    }
    c.stroke();
    // as margens do rio descem em rampa até a água
    for (const [x, s] of [
      [a0, -1],
      [b0, 1],
    ])
      if (vis(x, 260)) {
        const y = piso(x) + BN + 2;
        Pt(c, vg, [
          'M',
          x + s * 24,
          y,
          'L',
          x - s * 20,
          y,
          'Q',
          x - s * 70,
          y + 150,
          x - s * 190,
          900,
          'L',
          x + s * 24,
          900,
          'Z',
        ]);
        Pt(c, 0, ['M', x - s * 20, y, 'Q', x - s * 70, y + 150, x - s * 190, 900], mix(vg, '#0b2a2a', 0.25), 5);
        for (let j = 0; j < 4; j++)
          for (let k2 = 0; k2 < 5; k2++)
            Ln(
              c,
              2,
              mix('#5f9044', '#12302c', n),
              x - s * (30 + j * 22) + k2 * 4,
              y + 30 + j * 60,
              x - s * (30 + j * 22) + k2 * 4 + Math.sin(T * 1.5 + k2) * 3,
              y + 6 + j * 60 - (k2 % 3) * 6,
            );
      }
  }
  // riscos de vento quando a moto corre
  if (!q.pe && q.vx > 280) {
    const a = cl((q.vx - 280) / 150, 0, 1);
    for (let i = 0; i < 7; i++) {
      const x = L + ((((i * 173 - T * 950 * d) % Wd) + Wd) % Wd),
        y = piso(x) - 150 + ((i * 53) % 190);
      Ln(c, 1.6, `rgba(255,255,255,${(0.3 * a).toFixed(2)})`, x, y, x - d * (40 + (i % 3) * 24), y);
    }
  }
  c.fillStyle = grad(290, 540, '#0b2a2a00', '#0b2a2a40');
  c.fillRect(L, 286, Wd, 700);
  // primeiro plano: moitas e pedras passam mais depressa que a pista
  const bb = k > 0.5 ? bB : bA;
  for (let i = Math.floor((L - 240 + cam * 0.35) / 380); ; i++) {
    const x = i * 380 - cam * 0.35 + hx(i + 40) * 160;
    if (x > D + 240) break;
    if (vao || tun) continue;
    const h = hx(i + 11),
      y = 330 + hx(i + 23) * 120,
      z = 1.05 + (y - 330) / 170;
    if (bb == 3 || h > 0.66) {
      const cor = mix(bb == 3 ? '#9aae5a' : '#4f8a44', '#12302c', n);
      for (let j = 0; j < 9; j++)
        Ln(
          c,
          2.2 * z,
          cor,
          x + j * 5 * z,
          y,
          x + j * 5 * z - 4 + Math.sin(T * 1.7 + j + i) * 4,
          y - (16 + (j % 3) * 9) * z,
        );
      if (bb == 3) O(c, x + 60 * z, y - 2, 7 * z, mix('#f0a27a', '#4a3a3a', n), 5 * z);
    } else if (h < 0.4) {
      mato(x + 8 * z, y - 8 * z, n, i & 1, Math.round(z * 6.4) / 10);
      for (let j = 0; j < 4; j++)
        O(
          c,
          x - 16 * z + j * 13 * z,
          y - (16 + (j % 2) * 8) * z,
          2.8 * z,
          ['#f6b93b', '#fff6e6', '#c2417a'][m3(i + j)],
        );
    } else {
      pedrao(x, y + 2, Math.round(z * 12) / 10, n);
    }
  }
  // neblina na serra de manhã cedo: faixas que passam devagar
  const nb =
    ((bB == 1 ? k : 0) + (bA == 1 && k < 1 ? 1 - k : 0)) *
    cl((540 - S.t) / 110, 0, 1) *
    (tun && tunel(X.meio) ? 0.2 : 1);
  if (nb > 0.02)
    for (let i = 0; i < 5; i++) {
      const x =
          L + ((((i * 260 + T * (10 + i * 3) - cam * (0.1 + i * 0.05)) % (Wd + 500)) + Wd + 500) % (Wd + 500)) - 250,
        y = 120 + i * 34;
      O(c, x, y, 260, `rgba(241,246,242,${(0.2 * nb).toFixed(3)})`, 26 + i * 6);
      O(c, x + 180, y + 12, 190, `rgba(241,246,242,${(0.15 * nb).toFixed(3)})`, 20 + i * 4);
    }
  // dentro do túnel não chove
  if (chuva() && !(tun && tunel(X.meio))) rain();
}
function drawEstrada(q) {
  if (c.eh3) return PISTA3.viagem(q);
  const X = estCtx(q);
  estFundo(q, X);
  estPista(q, X);
}
// quadro pequeno de cada parada, para os diálogos
function vistaEstrada(m, tp) {
  const w = m.clientWidth,
    h = m.clientHeight,
    d = Math.min(2, devicePixelRatio || 1);
  m.width = w * d;
  m.height = h * d;
  const g = m.getContext('2d');
  g.scale(d, d);
  if (tp == 'luneta') return vistaLuneta(g, w, h, +m.dataset.i || 0);
  const n = nightK(S.t),
    N = (a, b = '#17464c') => mix(a, b, n * 0.8),
    onda = (y, a, f, cor, ph = 0, k = 0) => serra(g, w, h, y, a, f, cor, ph, k);
  ceuVista(g, w, h);
  const ch = h - 20;
  if (tp == 'praia') {
    const mar = g.createLinearGradient(0, h * 0.46, 0, h);
    mar.addColorStop(0, N('#2f86ad', '#0c3044'));
    mar.addColorStop(1, N('#86d6d8', '#1d5a66'));
    g.fillStyle = mar;
    g.fillRect(0, h * 0.46, w, h);
    for (let i = 0; i < 16; i++)
      Ln(g, 1.4, '#ffffff66', (i * 61) % w, h * 0.5 + ((i * 23) % 40), ((i * 61) % w) + 12, h * 0.5 + ((i * 23) % 40));
    Pt(g, N('#6fa58f', '#1a4852'), ['M', w * 0.05, h * 0.46, 'Q', w * 0.16, h * 0.3, w * 0.3, h * 0.46, 'Z']);
    clarao(g, w * 0.76, h * 0.52, h * 0.5, n > 0.5 ? '#a9c4ff' : '#ffe2a0', 0.5);
    onda(h * 0.8, 4, 0.02, N('#ecdcae', '#3a4a48'), 1, 1.5);
    Ln(g, 3, '#ffffffe0', 0, h * 0.775, w * 0.3, h * 0.79, w * 0.6, h * 0.77, w, h * 0.785);
    const fx = w * 0.9;
    Pt(g, N('#f3ede2', '#55666c'), ['M', fx - 9, ch, 'L', fx - 5, ch - 84, 'L', fx + 5, ch - 84, 'L', fx + 9, ch, 'Z']);
    R(g, fx - 7, ch - 60, 14, 12, 0, N('#d8432f', '#5a2a30'));
    R(g, fx - 6, ch - 96, 12, 12, 2, '#ffe9a8');
    Pt(g, N('#d8432f', '#5a2a30'), ['M', fx - 8, ch - 96, 'L', fx, ch - 106, 'L', fx + 8, ch - 96, 'Z']);
  } else if (tp == 'mirante') {
    onda(h * 0.46, 22, 0.011, N('#aec6d2', '#1f4a58'), 0.5);
    onda(h * 0.56, 18, 0.016, N('#8ab2a4', '#1a4850'), 2);
    g.fillStyle = '#ffffff44';
    g.fillRect(0, h * 0.6, w, 8);
    onda(h * 0.7, 14, 0.02, N('#62997f', '#164246'), 4);
    Pt(
      g,
      0,
      ['M', w * 0.1, h * 0.86, 'Q', w * 0.4, h * 0.74, w * 0.62, h * 0.84, 'Q', w * 0.8, h * 0.92, w, h * 0.8],
      N('#a3d7de', '#2a6070'),
      5,
    );
    onda(h * 0.9, 5, 0.03, N('#417c5a', '#12383a'), 1, 1);
  } else if (tp == 'posto') {
    onda(h * 0.56, 16, 0.012, N('#b6d0d8', '#1f4a58'), 1);
    onda(h * 0.68, 10, 0.02, N('#a0c99b', '#1a4850'), 3);
    R(g, 0, ch - 2, w, 30, 0, forro(g, 'asfalto', N('#6c7078', '#27363e'), 0.35));
    const x = w * 0.66;
    O(g, x, ch + 1, 84, '#00000040', 5);
    R(g, x - 70, ch - 96, 7, 96, 2, N('#6b727c', '#27363e'));
    R(g, x + 64, ch - 96, 7, 96, 2, N('#6b727c', '#27363e'));
    R(g, x - 88, ch - 110, 176, 16, 5, N('#f3ede2', '#3a4c52'));
    R(g, x - 88, ch - 98, 176, 5, 0, N('#2f9a5b', '#1a4a3c'));
    R(g, x - 88, ch - 93, 176, 7, 0, '#0000002e');
    if (n > 0.35) clarao(g, x, ch - 84, 90, '#fff0c0', 0.6);
    R(g, x - 10, ch - 52, 20, 52, 4, '#2b3038');
    R(g, x - 6, ch - 46, 12, 15, 2, '#9fe8b0');
    O(g, x, ch - 22, 2.6, '#7dffa0');
    g.strokeStyle = '#1b1b1f';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x - 10, ch - 28);
    g.quadraticCurveTo(w * 0.5, ch + 4, w * 0.36, ch - 26);
    g.stroke();
  } else if (tp == 'cafe') {
    onda(h * 0.5, 20, 0.012, N('#bcd9b6', '#1c4a52'), 1);
    onda(h * 0.64, 14, 0.018, N('#98c781', '#184548'), 3);
    onda(h * 0.84, 4, 0.03, N('#79b25a', '#173e3a'), 2, 1);
    const x = w * 0.7;
    O(g, x + 8, ch + 1, 78, '#0d201870', 6);
    R(g, x - 62, ch - 76, 124, 76, 3, forro(g, 'reboco', N('#f1e2c6', '#3a4a50'), 0.3, 0.6));
    {
      const lq = g.createLinearGradient(x - 62, 0, x + 62, 0);
      lq.addColorStop(0, '#ffffff30');
      lq.addColorStop(1, '#2a143430');
      R(g, x - 62, ch - 76, 124, 76, 3, lq);
      R(g, x - 62, ch - 74, 124, 10, 0, '#2a143440');
    }
    Pt(g, forro(g, 'telha', N('#c25f45', '#3a2a30'), 0.28, 0.9), [
      'M',
      x - 76,
      ch - 72,
      'L',
      x,
      ch - 112,
      'L',
      x + 76,
      ch - 72,
      'Z',
    ]);
    R(g, x - 12, ch - 46, 24, 46, [4, 4, 0, 0], N('#5b3a2e', '#22201f'));
    for (const k of [x - 52, x + 22]) {
      R(g, k - 2.5, ch - 56.5, 35, 29, 2, N('#7a4a33', '#2a2226'));
      R(g, k, ch - 54, 30, 24, 1, n > 0.35 ? '#ffd98a' : '#a9cfd6');
      Pt(g, '#ffffff50', ['M', k + 4, ch - 30, 'L', k + 16, ch - 54, 'L', k + 22, ch - 54, 'L', k + 10, ch - 30, 'Z']);
      R(g, k + 14, ch - 54, 2, 24, 0, N('#7a4a33', '#2a2226'));
      if (n > 0.35) clarao(g, k + 15, ch - 42, 34, '#ffc46a', 0.6);
    }
    R(g, x - 34, ch - 96, 68, 18, 5, '#2b2320');
    g.fillStyle = '#ffc55c';
    g.font = '700 13px "Baloo 2",sans-serif';
    g.textAlign = 'center';
    g.fillText('CAFÉ', x, ch - 83);
    for (let i = 0; i < 3; i++) O(g, x + 44 + i * 3, ch - 118 - i * 10, 5 + i, '#ffffff55');
  } else {
    onda(h * 0.5, 24, 0.01, N('#aec6d2', '#1f4a58'), 0.4);
    onda(h * 0.6, 18, 0.015, N('#8ab2a4', '#1a4850'), 2.2);
    onda(h * 0.72, 10, 0.02, N('#79b25a', '#173e3a'), 4, 1);
    Pt(g, forro(g, 'asfalto', N('#62656d', '#22313b'), 0.35), [
      'M',
      w * 0.62,
      h * 0.66,
      'L',
      w * 0.68,
      h * 0.66,
      'L',
      w * 1.1,
      h,
      'L',
      w * 0.1,
      h,
      'Z',
    ]);
    for (let i = 0; i < 5; i++) {
      const a = i / 5,
        b = a + 0.09,
        X = (t) => w * (0.65 - 0.05 * t),
        Y = (t) => h * (0.66 + 0.34 * t * t);
      Ln(g, 1 + a * 4, '#f2c230', X(a), Y(a), X(b), Y(b));
    }
  }
  if (tp != 'estrada') {
    if (tp != 'praia' && tp != 'posto')
      R(
        g,
        0,
        ch - 2,
        w,
        30,
        0,
        forro(g, tp == 'mirante' ? 'tabua' : 'asfalto', N(tp == 'mirante' ? '#9a6442' : '#6c7078', '#27363e'), 0.4),
      );
    O(g, w * 0.3 - 26, ch + 3, 44, '#00000048', 5);
    O(g, w * 0.3 + 46, ch + 3, 20, '#00000048', 4);
    figuras(g, m, n > 0.5 ? '#ffd9a8' : '#fff0cc', '#bfe4ff', (g) => {
      g.translate(w * 0.3, ch + 2);
      moto(g, -30, 0, 1, 0, 0);
      person(
        g,
        'teo',
        44,
        0,
        0.95,
        tp == 'cafe'
          ? { f: 1, gole: 'media', mood: 1 }
          : tp == 'posto'
            ? { f: 1, ler: 'cel', mood: 1 }
            : { f: 1, mood: 1 },
      );
    });
    if (tp == 'mirante') {
      for (let i = 0; i < w / 44; i++)
        (R(g, i * 44 + 8, ch - 40, 4, 42, 1, N('#5b3a2e', '#22201f')),
          R(g, i * 44 + 8, ch - 40, 1.4, 42, 0, '#ffffff30'));
      R(g, 0, ch - 41, w, 5, 1.5, N('#6b4636', '#22201f'));
      R(g, 0, ch - 41, w, 1.6, 1, '#ffffff45');
    }
  } else {
    O(g, w * 0.34, h - 4, 46, '#00000050', 5);
    figuras(g, m, n > 0.5 ? '#ffd9a8' : '#fff0cc', '#bfe4ff', (g) => {
      g.translate(w * 0.34, h - 6);
      moto(g, 0, 0, 1, 0, 1);
      person(g, 'teo', -9, -15.5, 0.95, { sit: 1, ride: 1, arm: 'bar', helm: 1, mood: 1 });
    });
  }
  vinheta(g, w, h, '70');
}

/* ---------- as paradas, a pé ---------- */
LOOK.zefa = {
  s: '#a86b4c',
  h: '#ecebe6',
  hs: 'bun',
  c: '#fff6e6',
  ct: 'avental',
  c2: '#b5533c',
  p: '#4a3f4f',
  saia: 1,
  velho: 1,
  n: 'Dona Zefa',
  bg: '#d9a05c',
  tom: 280,
};
Object.assign(LOOK, {
  tonho: {
    s: '#c98f68',
    h: '#3a2a22',
    hs: 'cap',
    bone: '#3c6fb0',
    bd: 'ralo',
    c: '#b5533c',
    ct: 'camisa',
    c2: '#fff6e6',
    p: '#3b4a5e',
    n: 'Tonho, caminhoneiro',
    bg: '#8fbf9a',
    tom: 170,
  },
  ciclista: {
    s: '#8f5b3c',
    h: '#1c1412',
    hs: 'rabo',
    c: '#f6b93b',
    ct: 'camiseta',
    c2: '#2b2320',
    p: '#2b2320',
    n: 'Jana, ciclista',
    bg: '#9fc6d6',
    tom: 330,
  },
  frentista: {
    s: '#d8a27a',
    h: '#54321f',
    hs: 'curto',
    c: '#2f9a5b',
    ct: 'polo',
    c2: '#fff6e6',
    p: '#3b3b46',
    n: 'Edu, do posto',
    bg: '#b9d6c0',
    tom: 210,
  },
  pescador: {
    s: '#74482f',
    h: '#dcd7d2',
    hs: 'boina',
    bd: 'big',
    c: '#fff6e6',
    ct: 'camiseta',
    c2: '#3c6fb0',
    p: '#5a6a7a',
    velho: 1,
    n: 'Seu Dito, pescador',
    bg: '#8fd0d6',
    tom: 140,
  },
});
// prosa de beira de estrada: quem está na parada e o que tem para dizer
const PROSA = {
  tonho: [
    'Trinta anos de estrada, moço. O segredo é parar antes de cansar, não depois.',
    'Essa sua moto não bebe nada? Então sobra para o café.',
    'Na serra, quem tem pressa chega por último. Ou não chega.',
    'Minha mulher diz que eu converso mais com o rádio do que com ela. Ela tem razão.',
  ],
  ciclista: [
    'Subi pedalando, você subiu sentado. Mas a vista é a mesma, então estamos quites.',
    'Daqui de cima os problemas têm tamanho. E é menor do que parecia lá embaixo.',
    'Dica: no eletroposto do vale tem sombra e tomada. A praia fica logo depois.',
    'Eu venho aqui quando a cabeça enche. Funciona melhor que celular.',
  ],
  frentista: [
    'Carro elétrico, moto elétrica... Daqui a pouco só eu funciono a café.',
    'A máquina de café é ruim, mas é honesta: avisa no primeiro gole.',
    'Dali para a frente é reta até o mar. Dá para ir cantando.',
    'Já vi gente chegar aqui empurrando. Bateria é igual gente: tem que parar para carregar.',
  ],
  pescador: [
    'O mar hoje está de bom humor. Aproveita, que isso muda.',
    'Peixe e gente são parecidos: se você puxa com força, foge.',
    'Senta e olha a onda, moço. É de graça e resolve metade.',
    'O barco se chama Dona Zefa. Ela não sabe. Não conta.',
  ],
};
async function prosa(k, vira) {
  const f = V.vis[V.pe];
  P.f = vira;
  f.pn = (f.pn || 0) + 1;
  await say(PROSA[k][(V.pe + f.pn + S.day) % 4], k);
  if (f.pn == 1) {
    guardaViagem();
    gasta(5, 0, 3);
  }
}
const LX = 330,
  PMUS = { cafe: 'parque', mirante: 'parque', posto: 'rua', praia: 'padaria' },
  // o que já foi feito nesta visita à parada
  feito = (k) => V.vis[V.pe][k],
  marca = (k) => {
    V.vis[V.pe][k] = 1;
    guardaViagem();
  },
  PSPOT = {
    cafe: [
      { x: LX - 39, l: 'Entrar no café', h: -112, f: () => entraCafe() },
      { x: LX - 84, l: 'Fazer carinho', h: -62, f: () => caoEstrada(), if: () => !feito('c') },
      { x: LX + 128, l: 'Puxar conversa', h: -104, f: () => prosa('tonho', 1) },
    ],
    mirante: [
      { x: LX, l: 'Subir no mirante', h: -112, f: () => go('mirante', 70) },
      { x: LX + 168, l: 'Puxar conversa', h: -104, f: () => prosa('ciclista', -1) },
    ],
    posto: [
      { x: LX - 41, l: 'Carregar a moto', h: -112, f: () => cargaPosto() },
      { x: LX - 179, l: 'Entrar na lojinha', h: -112, f: () => lojinha() },
      { x: LX, l: 'Sentar no banco', h: -70, f: () => bancoPosto() },
      { x: LX - 86, l: 'Puxar conversa', h: -104, f: () => prosa('frentista', -1) },
    ],
    praia: [
      { x: LX - 25, l: 'Pedir no quiosque', h: -112, f: () => quiosque() },
      { x: LX - 171, l: 'Descer para a areia', h: -112, f: () => go('praia', 70) },
      { x: LX + 26, l: 'Puxar conversa', h: -104, f: () => prosa('pescador', 1) },
    ],
  };
// O pátio da parada é a própria estrada, vista de perto: a cena só muda o ponto de vista.
SC.parada = {
  est: 1,
  w: 660,
  get mus() {
    return V && V.pe ? PMUS[parada(V.pe).k] : 'rua';
  },
  get spots() {
    if (!V || !V.pe) return [];
    const p = parada(V.pe);
    return [...PSPOT[p.k], { x: V.px - p.x + LX, l: 'Subir na moto', h: -100, f: () => partida() }];
  },
  // desenha nas coordenadas da estrada, com o chão do pátio na altura do chão das cenas
  muda(f) {
    const q = V;
    if (!q || !q.pe) return;
    const p = parada(q.pe),
      ox = p.x - LX,
      c0 = cam;
    cam += ox;
    c.save();
    c.translate(-ox, FL - piso(p.x) - PATIO);
    try {
      f(q, p);
    } finally {
      c.restore();
      cam = c0;
    }
  },
  draw() {
    if (c.eh3) return PISTA3.parada(V);
    this.muda((q) => {
      const dt = cl(T - (q.tT || T), 0, 0.05);
      q.tT = T;
      transito(q, dt, 1);
      q.X = estCtx(q);
      estFundo(q, q.X);
      moto(c, q.px, piso(q.px) + PATIO + 14, q.dir);
    });
  },
  frente() {
    if (c.eh3) return;
    this.muda((q) => q.X && estPista(q, q.X));
  },
};
function entraCafe() {
  if (!naHora(360, 1320)) return toast('O café abre das 6h às 22h.');
  go('cafeserra', 72);
}
function caoEstrada() {
  if (P.ato) return;
  const x = aquiX();
  // ele se agacha ao lado do cachorro deitado e faz o carinho de verdade
  deFrente(x, 30, (lado) =>
    ato({
      l: 'Fazendo carinho…',
      x: x + 4 * lado,
      y: 14,
      ag: 1.35,
      inc: 0.6,
      d: 2.4,
      mexe: 'afaga',
      cada: (u, dt) => {
        if (u > 0.2 && Math.random() < dt * 2.4)
          part('cor', x - lado * rnd(0, 12), FL - 30, 1, { s: 0.5, l: 0.9, w: 3 });
      },
      fim: () => {
        marca('c');
        gasta(2, 0, 4);
        snd(520, 0.1, 'triangle', 0.05, 380);
        toast('O cachorro abre um olho, aprova o carinho e volta a dormir. Ânimo +4', 3800);
      },
    }),
  );
}
async function balcaoSerra() {
  const cheia = S.moto.bat >= 99 || feito('b'),
    i = await ask(
      [
        'Uai, veio de moto com esse vento? Senta, que o café é passado na hora.',
        'Aqui ninguém tem pressa, moço. Só o ônibus das seis.',
        'Tomada tem, ali atrás do balcão. Moto que não faz barulho, onde já se viu.',
        'O bolo de milho saiu agora. O cachorro já pediu o dele.',
      ][(S.day + V.pe) % 4],
      [
        { t: cheia ? 'A moto já está carregada' : 'Carregar a moto na tomada: +30%, 30 min', off: cheia },
        {
          t: feito('p') ? 'Pão de queijo já no bolso' : 'Pão de queijo para a viagem: R$ 5',
          off: S.m < 5 || feito('p'),
        },
        'Só dar bom dia',
      ],
      'zefa',
      1,
    );
  fecha();
  if (i == 0) {
    marca('b');
    carga(30);
    gasta(30);
    toast('Meia hora de prosa e a bateria subiu 30%.');
  } else if (i == 1) {
    marca('p');
    gasta(3, 8, 2, -5);
    good();
    toast('Quentinho, no saquinho de papel. Energia +8');
    come('paoq');
  }
}
function fogaoLenha() {
  if (feito('f')) return toast('A chaleira chia. O fogo vai bem.');
  if (P.ato) return;
  const x = aquiX();
  deFrente(x, 27, () =>
    ato({
      l: 'Esquentando as mãos…',
      x,
      y: 50,
      inc: 0.14,
      d: 2.2,
      mexe: 'pensa',
      fim: () => {
        marca('f');
        gasta(5, 2, 5);
        toast('Mãos no calor do fogão. Ânimo +5');
      },
    }),
  );
}
async function luneta() {
  const f = V.vis[V.pe],
    L = [
      'Lá embaixo, Três Corações cabe entre dois dedos. A torre azul é a Matriz; o pontinho amarelo, o CAPS.',
      'Um gavião plana na altura dos olhos, sem bater as asas.',
      'A estrada aparece e some entre os morros, feito linha de costura.',
      'O Rio Verde faz uma volta, depois outra. Na terceira, você jura que viu um coração.',
    ];
  f.ln = (f.ln || 0) + 1;
  await ask(
    `<canvas class="vista" data-v="luneta" data-i="${(V.pe + f.ln) % 4}"></canvas><h2>Luneta</h2><p>${L[(V.pe + f.ln) % 4]}</p>`,
    ['Guardar a vista'],
    0,
    1,
    1,
  );
  fecha();
  if (f.ln == 1) {
    guardaViagem();
    gasta(5, 0, 5);
  }
}
async function bancoMirante() {
  if (feito('a')) return toast('Já sentou aqui. A vista continua no lugar.');
  await ask(
    '<h2>Banco do mirante</h2><p>Capacete no colo, vento no rosto. Acompanhe o círculo: ele cresce, você inspira; ele diminui, você solta o ar.</p><div class="resp"><i></i></div>',
    ['Levantar'],
  );
  fecha();
  marca('a');
  gasta(20, 4, 12);
  toast('Ânimo +12, energia +4');
}
function fotoMae() {
  if (feito('m')) return toast('A foto já foi. A mãe respondeu com três corações.');
  if (P.ato) return;
  let clique = 0;
  // ele ergue o celular, enquadra e só então a foto vai
  ato({
    l: 'Tirando a foto…',
    mexe: 'foto',
    d: 2.1,
    cada: (u) => {
      if (u > 0.62 && !clique) {
        clique = 1;
        snd(1200, 0.05, 'square', 0.04);
        part('brilho', S.x + P.f * 16, FL - 66, 3, { s: 0.5, l: 0.5 });
      }
    },
    fim: () => {
      marca('m');
      gasta(5, 0, 4);
      toast('Foto enviada. Mãe: “Que lindo, filho! Está de capacete?” Ânimo +4', 4400);
    },
  });
}
function cargaPosto() {
  if (S.moto.bat >= 99) return toast('Bateria cheia.');
  if (S.m < 6) return caro(6);
  if (P.ato) return;
  const x = aquiX();
  // ele pega o cabo e liga na tomada antes de a carga contar
  deFrente(x, 24, () =>
    ato({
      l: 'Ligando na tomada…',
      x,
      y: 52,
      inc: 0.08,
      d: 1.7,
      fim: () => {
        snd(180, 0.25, 'square', 0.03, 240);
        carga(100);
        gasta(25, 0, 0, -6);
        good();
        toast('Carga rápida: 25 minutos e a bateria está em 100%.');
      },
    }),
  );
}
async function lojinha() {
  const i = await ask(
    '<h2>Lojinha do posto</h2><p>Geladeira zumbindo, rádio baixinho e uma máquina de café com o botão gasto.</p>',
    [
      { t: feito('p') ? 'Lanche feito' : 'Água e paçoca: R$ 5', off: S.m < 5 || feito('p') },
      { t: feito('k') ? 'Café tomado' : 'Café da máquina: R$ 3', off: S.m < 3 || feito('k') },
      'Só olhar',
    ],
    0,
    1,
    1,
  );
  fecha();
  if (i == 0) {
    marca('p');
    gasta(5, 8, 2, -5);
    toast('Energia +8');
  } else if (i == 1) {
    marca('k');
    gasta(5, 6, -1, -3);
    toast('Ruim como prometido, mas acorda. Energia +6');
  }
}
function bancoPosto() {
  if (feito('a')) return toast('O banco continua na sombra.');
  if (P.ato) return;
  // ele vai até o banco e senta de verdade
  vaiAte(aquiX(), () =>
    ato({
      l: 'Descansando…',
      senta: 1,
      d: 3.2,
      fim: () => {
        marca('a');
        gasta(15, 6, 3);
        toast('Quinze minutos de sombra. Energia +6');
      },
    }),
  );
}
async function quiosque() {
  const i = await ask(
    '<h2>Quiosque</h2><p>Teto de palha, rádio ligado e uma tomada disputada atrás do balcão.</p>',
    [
      { t: feito('b') ? 'Coco tomado' : 'Água de coco: R$ 7, e a moto carrega +25%', off: S.m < 7 || feito('b') },
      'Só olhar o mar',
    ],
    0,
    1,
    1,
  );
  fecha();
  if (i == 0) {
    marca('b');
    carga(25);
    gasta(20, 10, 4, -7);
    good();
    toast('Coco gelado, canudo de papel. Energia +10');
    come('coco');
  }
}
function guardaSol() {
  if (feito('g')) return toast('A cadeira já tem o seu formato.');
  if (P.ato) return;
  // de costas para o encosto, de frente para o mar
  vaiAte(338, () => {
    P.f = -1;
    ato({
      l: 'Descansando…',
      senta: 1,
      d: 3.4,
      fim: () => {
        marca('g');
        gasta(25, 10, 6);
        toast('Cadeira de praia, pé na areia. Energia +10');
      },
    });
  });
}
function conchas() {
  if (feito('h')) return toast('O bolso da jaqueta já está cheio.');
  if (P.ato) return;
  // ele se abaixa e cata as conchas na areia
  ato({
    l: 'Catando conchas…',
    x: S.x + 18 * P.f,
    y: 3,
    ag: 1.35,
    inc: 0.62,
    d: 2.4,
    mexe: 'afaga',
    fim: () => {
      marca('h');
      gasta(10, 0, 6);
      toast('Três conchas no bolso da jaqueta. Uma é para a Nair. Ânimo +6', 4200);
    },
  });
}
function marPes() {
  if (feito('a')) return toast('A calça ainda está molhada da primeira vez.');
  if (P.ato) return;
  // ele fica um tempo ali, com a água batendo nos pés
  ato({
    l: 'Molhando os pés…',
    d: 2.8,
    semMao: 1,
    cada: (u, dt) => {
      if (Math.random() < dt * 9) part('gota', S.x + rnd(-10, 10), FL + 4, 1, { w: 3, vy: -70, s: 0.7, l: 0.5 });
    },
    fim: () => {
      marca('a');
      gasta(30, 5, 16);
      good();
      toast('Água fria até o tornozelo. Ânimo +16');
    },
  });
}
function cao(x, y, n = 0) {
  const cor = mix('#c98d57', '#3a3430', n),
    esc2 = mix('#8f5a3b', '#2a2624', n);
  O(c, x, y - 1, 24, '#0003', 4);
  Ln(c, 3.4, cor, x - 17, y - 6, x - 26, y - 3);
  O(c, x, y - 8, 19, cor, 8.5);
  O(c, x + 17, y - 7, 8.5, cor, 6.5);
  O(c, x + 24, y - 5, 4, esc2, 3);
  Pt(c, esc2, ['M', x + 11, y - 12, 'L', x + 14, y - 1, 'L', x + 19, y - 11, 'Z']);
  txt('z', x + 28 + Math.sin(T) * 2, y - 20 - ((T * 6) % 12), 9, '#ffffffaa');
}
function ceu(n, sy0 = 58) {
  const s = sky(S.t),
    L = cam - 20,
    Wd = vw + 40;
  c.fillStyle = grad(-300, 230, s[0], s[1]);
  c.fillRect(L, -900, Wd, 1500);
  const sx = cam + vw * 0.72,
    sy = n > 0.5 ? sy0 - 44 : sy0;
  ceuAberto(sx, sy, n, 0.05);
}
// janela do café: a serra lá fora e, de vez em quando, um caminhão
function janelaSerra(x, y, w, h) {
  const s = sky(S.t),
    n = nightK(S.t),
    serra = (b, a, f, cor, ph) => {
      c.fillStyle = cor;
      c.beginPath();
      c.moveTo(x, y + h);
      for (let X = x; X <= x + w + 4; X += 4)
        c.lineTo(X, y + b - a * Math.sin(X * f + ph) - a * 0.4 * Math.sin(X * f * 2.3 + ph * 2));
      c.lineTo(x + w + 4, y + h);
      c.fill();
    };
  R(c, x - 7, y - 7, w + 14, h + 14, 4, '#5b3a2e');
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = grad(y, y + h, s[0], s[1]);
  c.fillRect(x, y, w, h);
  O(c, x + w * 0.78, y + h * 0.26, 9, n > 0.5 ? '#fff6e6' : '#fff3c4');
  serra(h * 0.52, 13, 0.035, mix('#aec6d2', '#1f4a58', n), 1);
  serra(h * 0.68, 9, 0.05, mix('#8ab2a4', '#1a4850', n), 3);
  serra(h * 0.86, 4, 0.08, mix('#62997f', '#164246', n), 5);
  for (let i = 0; i < 5; i++) arv(x + 14 + i * (w / 5) + (i % 2) * 6, y + h + 5, 0.34 + (i % 3) * 0.08, n, 1);
  const u = (T * 55) % 1100;
  if (u < w + 90) {
    const X = x + w + 20 - u,
      Y = y + h - 5;
    R(c, X, Y - 20, 46, 17, 2, mix('#d8432f', '#3a2a30', n));
    R(c, X - 15, Y - 15, 15, 12, 2, mix('#f3ede2', '#3a4c52', n));
    for (const dx of [-8, 10, 36]) O(c, X + dx, Y - 2, 4, '#1b1b1f');
  }
  if (chuva())
    for (let i = 0; i < 20; i++) {
      const X = x + ((i * 41) % w),
        Y = y + ((T * 150 + i * 37) % h);
      Ln(c, 1, '#ffffff88', X, Y, X - 2, Y + 9);
    }
  c.restore();
  R(c, x + w / 2 - 2, y, 4, h, 0, '#5b3a2e');
  R(c, x, y + h / 2 - 2, w, 4, 0, '#5b3a2e');
  R(c, x - 11, y + h + 5, w + 22, 6, 2, '#7b4a2f');
}
// ave planando, vista de baixo: asas em arco, corpo e cauda; a é a batida das asas
function passaro(x, y, e, a, cor) {
  tresD({ tp: 'movel', nome: 'ave' + Math.round(e * 100), sol: 1, pe: 2, zf: -3, d: 0.02 }, () => {
    c.save();
    c.translate(x, y);
    c.scale(e, e);
    for (const d of [-1, 1])
      Pt(c, cor, [
        'M',
        0,
        -1.6,
        'Q',
        d * 7,
        -7 - a,
        d * 17,
        -4 - a * 1.6,
        'Q',
        d * 20,
        -2.6 - a * 1.6,
        d * 22,
        0.6 - a * 1.4,
        'Q',
        d * 13,
        -1.4 - a * 0.7,
        d * 7,
        1.8,
        'Q',
        d * 3,
        2.6,
        0,
        2.4,
        'Z',
      ]);
    O(c, 0, 0.6, 2.4, cor, 4.4);
    Pt(c, cor, ['M', -1.4, 3, 'L', 1.4, 3, 'L', 3, 8.4, 'L', -3, 8.4, 'Z']);
    c.restore();
  });
}
SC.cafeserra = {
  est: 1,
  w: 560,
  mus: 'cafe',
  draw() {
    room(560, '#e7cfa9', '#9a6a44', '#7b4a2f', '#5b3a2e');
    for (let i = -3; i < 22; i++) Ln(c, 1.2, '#5b3a2e22', i * 38, -500, i * 38, FL - 66);
    door(46, '#7b4a2f', 'Estrada');
    janelaSerra(98, 82, 150, 82);
    // prateleira de compotas e queijos
    for (const y of [100, 138]) R(c, 276, y, 100, 5, 2, '#7b4a2f');
    for (let i = 0; i < 5; i++) {
      R(c, 283 + i * 18, 80, 13, 20, 3, ['#c2573a', '#e3b04b', '#8a4a6a', '#d99a4a', '#7a9a56'][i]);
      R(c, 282 + i * 18, 77, 15, 5, 2, '#f3ede2');
    }
    O(c, 298, 129, 14, '#f0d48a', 8.6);
    O(c, 298, 126, 14, '#f7e3a6', 6);
    O(c, 334, 131, 11, '#f0d48a', 6.6);
    R(c, 352, 118, 16, 20, [6, 6, 2, 2], '#3c6fb0');
    // quadro do dia
    R(c, 396, 62, 80, 86, 3, '#7b4a2f');
    R(c, 401, 67, 70, 76, 2, '#26302c');
    txt('Hoje tem', 436, 83, 11, '#f3ede2');
    ['Café no bule  5', 'Pão na chapa  4', 'Bolo de milho  7', 'Queijo fresco  6'].forEach((k, i) =>
      txt(k, 436, 98 + i * 12, 8.2, i ? '#c9d3c6' : '#f6b93b'),
    );
    // Dona Zefa e o balcão
    person(c, 'zefa', 226, FL - 6, 1, {});
    R(c, 166, FL - 48, 120, 48, 4, '#8f5a3b');
    for (let i = 1; i < 6; i++) Ln(c, 1.2, '#00000022', 166 + i * 20, FL - 46, 166 + i * 20, FL - 2);
    R(c, 160, FL - 54, 132, 8, 3, '#d9a05c');
    R(c, 176, FL - 80, 22, 26, [7, 7, 3, 3], '#3c6fb0');
    Ln(c, 3.4, '#3c6fb0', 198, FL - 70, 207, FL - 77);
    O(c, 187, FL - 81, 5, '#2b4f80', 2.6);
    for (let i = 0; i < 2; i++)
      O(c, 208 + Math.sin(T * 1.4 + i) * 2, FL - 84 - ((T * 9 + i * 9) % 18), 2.4, '#ffffff77');
    R(c, 250, FL - 66, 30, 12, 2, '#e8bd4a');
    R(c, 246, FL - 56, 38, 3, 1, '#f3ede2');
    // fogão a lenha, com a chaleira
    const fx = 318,
      br = 0.75 + 0.25 * Math.sin(T * 7);
    R(c, fx + 46, -500, 12, FL - 60 + 500, 0, '#3a3432');
    R(c, fx, FL - 58, 70, 58, 4, '#4a4340');
    R(c, fx - 4, FL - 63, 78, 7, 2, '#2b2320');
    R(c, fx + 9, FL - 42, 32, 26, 3, '#1b1b1f');
    O(c, fx + 25, FL - 27, 9 + Math.sin(T * 9) * 1.5, '#f0921e', 8);
    O(c, fx + 25, FL - 25, 5, '#ffe27a', 4.4);
    glow(fx + 25, FL - 28, 64, '#ff9a3c66', br);
    R(c, fx + 8, FL - 79, 26, 16, [9, 9, 3, 3], '#c9ced4');
    Ln(c, 3, '#c9ced4', fx + 34, FL - 70, fx + 42, FL - 76);
    Ln(c, 2, '#2b2320', fx + 12, FL - 80, fx + 21, FL - 88, fx + 30, FL - 80);
    for (let i = 0; i < 3; i++)
      O(c, fx + 44 + Math.sin(T * 1.2 + i) * 3, FL - 82 - ((T * 11 + i * 10) % 30), 2.6 + i * 0.6, '#ffffff66');
    for (let i = 0; i < 6; i++) {
      const X = 508 + (i % 3) * 15 + (i > 2 ? 7 : 0),
        Y = FL - 8 - (i > 2 ? 13 : 0);
      O(c, X, Y, 7.4, '#8f5a3b');
      O(c, X, Y, 4.4, '#d9a05c');
    }
    // mesa da janela, com toalha xadrez
    cadeira(426);
    if (!P.sit) mesa2(462, '#fffaf0', 0);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++) R(c, 434 + i * 9, FL - 45 + j * 7, 9, 7, 0, (i + j) % 2 ? '#d8432f' : '#fff6e6');
    cao(106, FL + 5);
    for (const q of [226, 462]) lamp(q, 22, 0.3, '#b5533c');
  },
  luz: [
    [226, 42, 170],
    [462, 42, 180],
    [343, 222, 120, '#ff9a3c'],
  ],
  spots: [
    { x: 46, l: 'Sair', h: -166, f: () => go('parada', LX - 39) },
    { x: 226, l: 'Pedir no balcão', f: () => balcaoSerra() },
    { x: 350, l: 'Esquentar no fogão a lenha', h: -104, f: () => fogaoLenha() },
    { x: 440, l: 'Sentar', f: () => sentar() },
  ],
};
SC.mirante = {
  est: 1,
  w: 720,
  mus: 'parque',
  draw() {
    const n = nightK(S.t),
      L = cam - 20,
      Wd = vw + 40,
      mad = mix('#9a6a44', '#2c2a2c', n * 0.8),
      mad2 = mix('#5b3a2e', '#22201f', n * 0.8);
    ceu(n, 10);
    tresD({ tp: 'longe', nome: 'morro-1_m' }, () => {
      morro(0.97, 100, 76, mix('#b7ccd6', '#1f4a58', n), 4, 0.0045, 0.012);
      morro(0.93, 134, 60, mix('#93b6ae', '#1a4850', n), 5, 0.006, 0.016);
    });
    tresD({ tp: 'longe', nome: 'morro1_m' }, () => {
      if (!c.eh3) {
        c.fillStyle = mix('#f1f6f2', '#2a5560', n) + '55';
        c.fillRect(L, 142, Wd, 14);
      }
      morro(0.86, 170, 44, mix('#6fa086', '#164246', n), 6, 0.007, 0.018);
    });
    tresD({ tp: 'longe', nome: 'vale' }, () => {
      // o vale lá embaixo: campos, rio e uma cidade pequenininha
      c.fillStyle = mix('#8fbd76', '#163e3c', n);
      c.fillRect(L, 188, Wd, 400);
      camada(0.8, 150, (x, i) => {
        const y = 196 + hx(i) * 30;
        Pt(c, mix(['#a6cc7a', '#d9cf7a', '#7fb268'][m3(i)], '#163e3c', n), [
          'M',
          x,
          y,
          'L',
          x + 96,
          y - 4,
          'L',
          x + 118,
          y + 12,
          'L',
          x + 18,
          y + 17,
          'Z',
        ]);
      });
      // cercas-vivas entre os campos e a sombra das nuvens passando
      camada(0.8, 150, (x, i) => {
        const y = 196 + hx(i) * 30,
          cor = mix('#5f9a5a', '#12383a', n);
        for (let j = 0; j < 6; j++) O(c, x + 18 + j * 19, y + 17 - j * 0.9, 4.4, cor, 3);
        if (hx(i + 6) < 0.4) for (let j = 0; j < 4; j++) O(c, x + j * 5, y + j * 4.4, 4, cor, 3);
      });
      for (let i = 0; i < 3; i++) {
        const x = L + ((((i * 420 + T * 9 - cam * 0.2) % (Wd + 400)) + Wd + 400) % (Wd + 400)) - 200;
        O(c, x, 214 + i * 9, 110 + i * 30, '#0b2a2a1c', 12 + i * 3);
      }
      // a estradinha que desce para o vale, com um carro pequeno subindo
      const via = (x) => 224 + 5 * Math.sin((x - cam * 0.8) * 0.004 + 2);
      c.strokeStyle = mix('#d9cdb4', '#3a4a48', n);
      c.lineWidth = 3;
      c.beginPath();
      for (let x = L; x <= L + Wd + 12; x += 12) x == L ? c.moveTo(x, via(x)) : c.lineTo(x, via(x));
      c.stroke();
      {
        const x = L + ((((T * 14 - cam * 0.2) % (Wd + 60)) + Wd + 60) % (Wd + 60)) - 30;
        R(c, x - 5, via(x) - 5, 10, 5, 2, mix('#d8432f', '#5a2a30', n * 0.6));
        if (n > 0.4) O(c, x + 6, via(x) - 2, 2, '#ffe9a8');
      }
      const rio = (x, o) => 205 + o + 6 * Math.sin((x - cam * 0.8) * 0.006 + o * 0.2);
      c.fillStyle = mix('#a3d7de', '#2a6070', n);
      c.beginPath();
      c.moveTo(L, rio(L, 0));
      for (let x = L; x <= L + Wd + 14; x += 14) c.lineTo(x, rio(x, 0));
      for (let x = L + Wd + 14; x >= L; x -= 14) c.lineTo(x, rio(x, 9));
      c.fill();
      camada(0.8, 1000, (x) => {
        const X = x + 300,
          cor = mix('#f3ede2', '#35505a', n),
          tl = mix('#c96a4a', '#3a3238', n);
        for (let i = 0; i < 9; i++) {
          const hx2 = X + i * 15 - (i % 2) * 4,
            hy = 197 - (i % 3) * 3;
          R(c, hx2, hy - 8, 11, 8, 1, cor);
          Pt(c, tl, ['M', hx2 - 2, hy - 8, 'L', hx2 + 5.5, hy - 14, 'L', hx2 + 13, hy - 8, 'Z']);
          if (n > 0.4) R(c, hx2 + 3, hy - 6, 3, 3, 0, '#ffd98a');
        }
        R(c, X + 62, 174, 8, 22, 1, cor);
        Pt(c, tl, ['M', X + 60, 174, 'L', X + 66, 162, 'L', X + 72, 174, 'Z']);
        R(c, X + 40, 191, 6, 6, 1, mix('#f6b93b', '#6a5a2a', n));
      });
    });
    // gavião
    {
      const x = cam + vw * 0.5 + Math.sin(T * 0.3) * vw * 0.3,
        y = 60 + Math.sin(T * 0.47) * 22,
        a = Math.sin(T * 0.6) * 2;
      if (c.eh3) {
        if (n < 0.6) passaro(x, y, 1, a, '#5a4636');
      } else
        Ln(c, 2.4, mix('#4a3a30', '#1a2226', n), x - 15, y - 4 + a, x - 4, y, x, y + 2, x + 4, y, x + 15, y - 4 - a);
    }
    tresD({ tp: 'longe', nome: 'encosta' }, () => {
      // encosta de cá: as copas dos pinheiros sobem até o deque
      morro(0.5, 236, 14, mix('#3f7a58', '#12383a', n), 7);
      camada(0.5, 72, (x, i) => {
        if (hx(i + 3) < 0.78) arv(x, crista(x, 0.5, 236, 14, 7, 0.0075, 0.019) + 34, 0.75 + hx(i) * 0.5, n, 1);
      });
    });
    if (!c.eh3) {
      // deque de madeira
      c.fillStyle = mix('#4a3f38', '#161c1e', n);
      c.fillRect(L, FL + 21, Wd, 900);
      for (let x = -48; x < 800; x += 112) {
        R(c, x, FL + 21, 10, 300, 0, mad2);
        Ln(c, 6, mad2, x + 5, FL + 120, x + 117, FL + 26);
      }
    }
    tresD({ zf: 0.16, d: 0.09, pe: 1 }, () => {
      for (let x = -40; x < 790; x += 56) R(c, x, FL - 50, 5, 50, 1, mad2);
      R(c, -60, FL - 53, 880, 6, 2, mad2);
      R(c, -60, FL - 29, 880, 3, 1, mad2);
    });
    if (!c.eh3) {
      R(c, -60, FL, 880, 17, 0, mad);
      for (let x = -52; x < 820; x += 27) Ln(c, 1, '#00000026', x, FL, x - 5, FL + 17);
      R(c, -60, FL + 17, 880, 5, 0, mad2);
    }
    // placa para a estrada
    R(c, 14, FL - 88, 5, 88, 1, mad2);
    R(c, -8, FL - 110, 92, 26, 5, mix('#0f6b68', '#0c3a40', n * 0.6));
    txt('← Estrada', 38, FL - 92, 13, '#fff6e6');
    // luneta
    R(c, 298, FL - 64, 5, 64, 1, mix('#6b727c', '#27363e', n));
    c.save();
    c.translate(300, FL - 68);
    c.rotate(-0.22);
    R(c, -20, -8, 42, 16, 6, mix('#3c6fb0', '#1d3a52', n));
    O(c, 24, 0, 9, mix('#2b2320', '#14181c', n));
    O(c, 24, 0, 5.4, mix('#9fd4dc', '#2a5a66', n));
    c.restore();
    // banco
    for (const dx of [444, 502]) R(c, dx, FL - 46, 5, 46, 1, mad2);
    R(c, 438, FL - 26, 76, 7, 2, mad);
    R(c, 438, FL - 46, 76, 6, 2, mad);
    // marco de altitude na ponta
    R(c, 640, FL - 98, 4, 98, 1, mad2);
    R(c, 608, FL - 122, 68, 28, 5, mix('#fff6e6', '#55666c', n));
    txt('1.240 m', 642, FL - 103, 12.5, '#2b2320');
  },
  spots: [
    { x: 46, l: 'Voltar para a estrada', h: -124, f: () => go('parada', LX) },
    { x: 300, l: 'Olhar pela luneta', h: -104, f: () => luneta() },
    { x: 476, l: 'Sentar no banco', h: -84, f: () => bancoMirante() },
    { x: 640, l: 'Foto para a mãe', h: -138, f: () => fotoMae() },
  ],
};
SC.praia = {
  est: 1,
  w: 900,
  mus: 'padaria',
  draw() {
    const n = nightK(S.t),
      L = cam - 20,
      Wd = vw + 40,
      hz = 150,
      mad = mix('#9a6a44', '#2c2a2c', n * 0.8),
      mad2 = mix('#5b3a2e', '#22201f', n * 0.8);
    ceu(n, 50);
    if (c.eh3) {
      // mar de verdade até o horizonte, com a espuma indo e vindo na areia
      const v = Math.sin(T * 0.7) * 0.16;
      M3.piso({
        x: -9000,
        w: 19000,
        z0: -260,
        z1: -0.6 + v,
        mar: 1,
        orla: [1, -1.15 + v],
        raso: '#7fd6c8',
        m: ['reboco', 2, 0.6, 1, '#1f86a0'],
      });
    } else {
      c.fillStyle = grad(hz, FL, mix('#2f86ad', '#0c3044', n), mix('#8fdbd9', '#1d5a66', n));
      c.fillRect(L, hz, Wd, 500);
    }
    tresD({ tp: 'longe', nome: 'ilha', lin: hz }, () => {
      camada(0.975, 760, (x, i) => {
        const w = 90 + hx(i) * 80;
        Pt(c, mix('#6fa58f', '#1a4852', n), [
          'M',
          x - w,
          hz + 1,
          'Q',
          x - w * 0.3,
          hz - 34 - hx(i + 3) * 20,
          x + w * 0.2,
          hz - 14,
          'Q',
          x + w * 0.7,
          hz - 22,
          x + w,
          hz + 1,
          ...(c.eh3 ? ['L', x + w, hz + 16, 'L', x - w, hz + 16] : []),
          'Z',
        ]);
      });
    });
    if (!c.eh3)
      for (let i = 0; i < 30; i++) {
        const x = L + ((((i * 97 + T * 7 - cam * 0.1) % Wd) + Wd) % Wd),
          y = hz + 6 + ((i * 37) % 64);
        Ln(c, 1.4, '#ffffff55', x, y, x + 10 + (i % 3) * 6, y);
      }
    tresD({ tp: 'longe', nome: 'barcos', lin: hz }, () => {
      camada(0.9, 820, (x, i) => {
        const y = hz + 22 + hx(i) * 22 + Math.sin(T * 1.2 + i) * 1.5;
        Pt(c, mix('#fff6e6', '#9db4ba', n), ['M', x, y - 34, 'L', x + 18, y - 4, 'L', x, y - 4, 'Z']);
        Pt(c, mix('#f0921e', '#8a6a4a', n), ['M', x - 2, y - 27, 'L', x - 13, y - 4, 'L', x - 2, y - 4, 'Z']);
        R(c, x - 16, y - 3, 36, 6, [0, 0, 7, 7], mix('#7b4a2f', '#2a3034', n));
      });
    });
    if (!c.eh3) {
      for (let k = 0; k < 3; k++) {
        c.strokeStyle = '#ffffff' + (n > 0.5 ? '44' : ['66', '99', 'dd'][k]);
        c.lineWidth = 2 + k * 0.5;
        c.beginPath();
        for (let x = L; x <= L + Wd + 12; x += 12) {
          const y = FL - 42 + k * 12 + 3 * Math.sin((x - cam * (0.3 - k * 0.1)) * 0.02 + T * (1.3 + k * 0.2) + k * 2);
          x == L ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      }
      // areia
      const beira = (x) => FL - 13 - 3 * Math.sin(x * 0.011) + 2 * Math.sin(T * 1.1 + x * 0.004);
      c.fillStyle = mix('#d9c690', '#34443f', n);
      c.beginPath();
      c.moveTo(L, 900);
      for (let x = L; x <= L + Wd + 12; x += 12) c.lineTo(x, beira(x));
      c.lineTo(L + Wd + 12, 900);
      c.fill();
      c.fillStyle = mix('#ecdcae', '#3a4a48', n);
      c.fillRect(L, FL - 4, Wd, 900);
      for (let i = Math.floor(L / 34); i * 34 < L + Wd; i++)
        O(c, i * 34 + ((i * 13) % 17), FL + 22 + hx(i) * 120, 5 + hx(i + 4) * 6, '#00000010', 1.6);
    }
    // passarela que vem da estrada
    R(c, -60, FL - 5, 150, 8, 2, mad);
    for (let x = -50; x < 90; x += 22) Ln(c, 1, '#00000030', x, FL - 5, x, FL + 3);
    R(c, 14, FL - 84, 5, 80, 1, mad2);
    R(c, -8, FL - 106, 92, 26, 5, mix('#0f6b68', '#0c3a40', n * 0.6));
    txt('← Estrada', 38, FL - 88, 13, '#fff6e6');
    arv(160, FL + 2, 1.55, n, 2);
    arv(590, FL + 2, 1.3, n, 2);
    // guarda-sol e cadeira
    R(c, 299, FL - 100, 4, 104, 1, mad2);
    for (let k = 0; k < 6; k++) {
      const X = (q) => 301 + 57 * (q / 3 - 1),
        C = (q) => 301 + 57 * (q / 3 - 1) * 0.86;
      Pt(c, k % 2 ? '#fff6e6' : '#d8432f', [
        'M',
        301,
        FL - 128,
        'Q',
        C(k),
        FL - 120,
        X(k),
        FL - 93,
        'Q',
        (X(k) + X(k + 1)) / 2,
        FL - 87,
        X(k + 1),
        FL - 93,
        'Q',
        C(k + 1),
        FL - 120,
        301,
        FL - 128,
        'Z',
      ]);
    }
    O(c, 301, FL - 129.4, 2.6, mad2);
    Ln(c, 4, mix('#3c6fb0', '#1d3a52', n), 312, FL + 2, 322, FL - 18, 352, FL - 18, 366, FL - 42);
    Ln(c, 3, mad2, 322, FL - 18, 318, FL + 4);
    Ln(c, 3, mad2, 352, FL - 18, 358, FL + 4);
    // castelo de areia, conchas e um barco de pescador
    const ar = mix('#d9c08a', '#3a443c', n);
    R(c, 408, FL - 16, 34, 16, 2, ar);
    for (const dx of [408, 430]) {
      R(c, dx, FL - 26, 12, 12, 1, ar);
      Pt(c, '#d8432f', ['M', dx + 6, FL - 36, 'L', dx + 13, FL - 32, 'L', dx + 6, FL - 29, 'Z']);
      Ln(c, 1, mad2, dx + 6, FL - 26, dx + 6, FL - 36);
    }
    for (let i = 0; i < 6; i++)
      O(c, 478 + i * 9 + (i % 2) * 3, FL + 6 + (i % 3) * 4, 2.8, ['#fff6e6', '#f0a7a0', '#f6d7c0'][m3(i)], 2);
    noChao('barcoareia', 0.95, 0.55, () => {
      // casco com o costado subindo na proa, friso branco e o banco de tábua
      Pt(c, mix('#0f6b68', '#0c3a40', n * 0.6), [
        'M',
        640,
        FL - 30,
        'Q',
        700,
        FL - 14,
        768,
        FL - 36,
        'L',
        750,
        FL - 4,
        'Q',
        700,
        FL + 4,
        660,
        FL - 3,
        'Z',
      ]);
      Pt(c, 0, ['M', 641, FL - 29, 'Q', 700, FL - 13, 767, FL - 35], '#fff6e6', 4);
      Pt(c, 0, ['M', 652, FL - 12, 'Q', 702, FL - 3, 756, FL - 14], '#e9b949', 2);
      R(c, 676, FL - 20, 52, 11, 2, '#fff6e6');
      txt('Dona Zefa', 702, FL - 11.6, 8.2, '#0f6b68');
    });
    for (let i = 0; i < 3; i++) {
      const x = L + ((((i * 280 + T * 26) % (Wd + 80)) + Wd + 80) % (Wd + 80)) - 40,
        y = 64 + i * 16 + Math.sin(T * 0.7 + i) * 6,
        a = Math.sin(T * 6 + i * 2) * 3;
      if (c.eh3) {
        if (n < 0.6) passaro(x, y, 0.62, a, '#f7f4ec');
      } else Ln(c, 1.7, mix('#fff6e6', '#8fb0b8', n), x - 8, y - a, x, y, x + 8, y - a);
    }
  },
  // o mar entra pela direita: quem vai até lá fica com a água no tornozelo
  frente() {
    const n = nightK(S.t),
      x0 = 742 + Math.sin(T * 0.9) * 16;
    if (c.eh3)
      return M3.piso({
        x: x0 - 420,
        w: 2400,
        z0: -1.9,
        z1: 9,
        mar: 1,
        orla: [2, x0 / 71.4],
        raso: '#8adccf',
        m: ['reboco', 2, 0.6, 1, '#2f9aa8'],
      });
    c.fillStyle = mix('#8fdbd9', '#1d5a66', n) + 'c8';
    c.beginPath();
    c.moveTo(x0, FL + 3);
    c.lineTo(1400, FL + 3);
    c.lineTo(1400, 900);
    c.lineTo(x0 - 260, 900);
    c.quadraticCurveTo(x0 - 60, FL + 70, x0, FL + 3);
    c.fill();
    c.strokeStyle = '#ffffffdd';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0 + 220, FL + 3);
    c.lineTo(x0, FL + 3);
    c.quadraticCurveTo(x0 - 60, FL + 70, x0 - 260, 900);
    c.stroke();
    for (let i = 0; i < 6; i++)
      Ln(c, 1.6, '#ffffff66', x0 + 30 + i * 40, FL + 16 + (i % 3) * 14, x0 + 52 + i * 40, FL + 16 + (i % 3) * 14);
    if (chuva()) rain();
  },
  spots: [
    { x: 46, l: 'Voltar para a estrada', h: -120, f: () => go('parada', LX - 171) },
    { x: 322, l: 'Sentar no guarda-sol', h: -150, f: () => guardaSol() },
    { x: 500, l: 'Catar conchas', h: -50, f: () => conchas() },
    { x: 810, l: 'Molhar os pés', h: -110, f: () => marPes() },
  ],
};
// o que a luneta mostra: a cidade pequena lá embaixo, num círculo
