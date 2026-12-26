// Mike, o entregador da Rango Já: roda a cidade de moto, buzina, cumprimenta quem vê e entrega de porta em porta.
// Pelo celular, dá para pedir comida em casa; na rua, é só falar com ele.
'use strict';
const BP = {
    x: 1500,
    f: -1,
    v: 0,
    w: 0,
    e: 'roda',
    t: 0,
    alvo: 0,
    para: 0,
    n: 0,
    bz: -9,
    oi: -99,
    par: 0,
    pz: 0,
    dia: -1,
  },
  BP_Y = 66, // a faixa dele na rua, entre a calçada e os carros
  mikeOn = () => S.sc == 'street' && S.day >= 1 && naHora(600, 1440),
  mikeFora = () => ['desce', 'toca', 'volta'].includes(BP.e);
// o que sai do baú: [nome, preço, energia, ânimo, o que vai na mão, como ele chama a operação]
const RANGO = [
  ['Marmita mineira', 22, 24, 4, 'marmita', 'Operação Marmita'],
  ['Duas coxinhas e um guaraná', 14, 14, 5, 'coxinha', 'Operação Coxinha'],
  ['Açaí na tigela', 17, 12, 8, 'acai', 'Operação Açaí'],
];
const portasB = () => [RUA.casa, RUA.pousada, RUA.padaria, RUA.caps, RUA.boteco, RUA.cultura, RUA.lurdes];
// onde ele está agora: na moto ou a pé, entre a moto e a porta
const mikeX = () => {
  if (BP.e == 'desce') return BP.x + (BP.alvo - BP.x) * cl((T - BP.t) / 0.95, 0, 1);
  if (BP.e == 'toca') return BP.alvo;
  if (BP.e == 'volta') return BP.alvo + (BP.x - BP.alvo) * cl((T - BP.t) / 0.95, 0, 1);
  return BP.x;
};
const pesMike = () => pes('mike', mikeX, { id: 'mike', q: BP, y: mikeFora() ? -118 : -76 });
function buzina(v = 1) {
  if (T - BP.bz < 1.1) return;
  BP.bz = T;
  for (const t of [0, 0.17])
    setTimeout(() => {
      snd(590, 0.12, 'square', 0.03 * v);
      snd(742, 0.12, 'square', 0.022 * v);
    }, t * 1000);
}
function novaPorta() {
  const l = portasB().filter((x) => Math.abs(x - BP.x) > 500);
  BP.alvo = l[(Math.random() * l.length) | 0];
  BP.f = Math.sign(BP.alvo - BP.x) || 1;
}
const ACENO_B = [
    'Opa, doutor!',
    'Bão, Téo?',
    'Tudo sob controle, cidadão!',
    'Fala, Téo! Rota limpa!',
    'Eita, que é o Téo!',
  ],
  PORTA_B = [
    'Entrega! Pode sair com as mãos pra cima… e pegar a sacola!',
    'Alvo localizado. Bom apetite!',
    'Aqui é o Mike! Da coxinha, calma!',
    'Rango na mão, missão cumprida.',
    'Assina aqui. Brincadeira, é só comer.',
  ];
function mikeVive(dt) {
  if (!mikeOn()) return;
  const b = BP,
    dx = S.x - b.x,
    d = Math.abs(dx),
    perto = cl(1 - d / 620, 0, 1);
  if (!b.alvo) novaPorta();
  // entrega pedida pelo Téo que não o achou em casa: o Mike procura por ele na rua
  const caca = P.ped && P.ped.e == 2 && !P.r,
    conversa = b.par > T || (P.papo && P.papo.p.id == 'mike') || (MENU && d < 90);
  if (b.e == 'roda') {
    let quer = 232;
    if (caca) b.f = Math.abs(dx) > 40 ? Math.sign(dx) : b.f;
    if (conversa || (caca && d < 70)) quer = 0;
    else if (!caca && Math.abs(b.alvo + 34 * b.f - b.x) < 120) quer = Math.max(26, Math.abs(b.alvo - b.x) * 1.7);
    b.v += (quer - b.v) * Math.min(1, dt * (quer < b.v ? 5.2 : 1.7));
    if (quer == 0 && b.v < 5) b.v = 0;
    b.x += b.v * b.f * dt;
    b.w += (b.v * dt) / 14;
    // passou pelo Téo: buzina e acena
    if (d < 210 && T - b.oi > 11 && !conversa) {
      b.oi = T;
      buzina(1.2);
      if (!falando()) balao(pesMike(), gira(ACENO_B));
      // na primeira vez do dia ele para para se apresentar (ou só para dar um oi)
      if (!S.fe.mike && !P.r && mode == 'walk') b.par = T + 7;
    }
    // e por quem mais estiver na calçada
    if (T > b.pz && b.v > 60) {
      const q = gente.find((g) => g.a && Math.abs(g.x - b.x) < 46 && vis(g.x, 20));
      if (q) {
        b.pz = T + rnd(5, 9);
        b.oig = T;
        buzina(0.7 * perto + 0.2);
        if (!falando())
          balao(
            pes(q.k, () => q.x, { id: 'bp' + q.k, q }),
            gira(['Ô, Mike!', 'Vai com Deus, Mike!', 'Mike! E a minha coxinha?', 'Devagar, sô!']),
          );
      }
    }
    // motor: o ronco cresce quando ele chega perto
    if (perto > 0.1 && b.v > 12 && T > (b.rr || 0)) {
      b.rr = T + 0.085;
      snd(52 + b.v * 0.12 + Math.random() * 5, 0.07, 'sawtooth', 0.012 * perto);
    }
    if (!caca && !conversa && Math.abs(b.alvo - b.x) < 30) Object.assign(b, { e: 'desce', t: T, v: 0 });
    b.x = cl(b.x, 40, RUA.divisa - 80);
    return;
  }
  b.v = 0;
  if (b.e == 'desce' && T - b.t > 0.95) {
    Object.assign(b, { e: 'toca', t: T });
    if (vis(b.alvo, 60)) {
      snd(988, 0.16, 'sine', 0.05 * perto);
      setTimeout(() => snd(784, 0.26, 'sine', 0.05 * perto), 190);
      if (!falando()) balao(pesMike(), gira(PORTA_B));
    }
  } else if (b.e == 'toca' && T - b.t > 3.4 && !conversa) Object.assign(b, { e: 'volta', t: T });
  else if (b.e == 'volta' && T - b.t > 0.95) {
    b.e = 'roda';
    b.n++;
    novaPorta();
    buzina(0.8 * perto);
  }
}
// fundo: a pé, entre a moto e a porta, ele fica atrás de quem está na calçada
function mikePe() {
  if (!mikeOn() || !mikeFora()) return;
  const x = mikeX();
  if (!vis(x, 60)) return;
  const u = BP.e == 'desce' ? (T - BP.t) / 0.95 : BP.e == 'volta' ? 1 - (T - BP.t) / 0.95 : 1,
    anda = BP.e != 'toca',
    f = BP.e == 'volta' ? Math.sign(BP.x - BP.alvo) || 1 : BP.e == 'toca' ? 1 : Math.sign(BP.alvo - BP.x) || 1;
  person(c, 'mike', x, FL + 5 + (BP_Y - 5) * (1 - cl(u, 0, 1)), 1, {
    f,
    mv: anda,
    walk: T * 9,
    mood: 1,
    arm: BP.e == 'toca' ? 1 : 0,
    mao: BP.e == 'volta' ? 0 : ['sacola', 0, 1],
  });
}
// frente: a moto, com ele em cima quando está rodando
function mikeMoto() {
  if (!mikeOn() || !vis(BP.x, 90)) return;
  const y = FL + BP_Y;
  if (nightK(S.t) > 0.3) glow(BP.x + 60 * BP.f, y - 34, 70, '#fff3c455', 1);
  motoMike(c, BP.x, y, BP.f, BP.w);
  if (!mikeFora())
    person(c, 'mike', BP.x - 10 * BP.f, y - 17 + (BP.v > 20 ? Math.sin(BP.w * 2) * 0.5 : 0), 0.95, {
      f: BP.f,
      sit: 1,
      ride: 1,
      arm: 'bar',
      acena: T - BP.oi < 1.9 || T - (BP.oig ?? -9) < 1.2,
      helm: 1,
      mood: 1,
    });
}

/* ---------- pedir comida ---------- */
const podePedir = () => S.day >= 1 && naHora(600, 1380);
async function pedeRango(naHoraMesmo) {
  if (P.ped) return toast('O pedido já está a caminho. O Mike respondeu: “Copiado!”');
  if ((S.done.bpd || 0) >= 2) return toast('“Dois pedidos por dia, cidadão. Mais que isso é operação especial.”');
  const i = await ask(
    `<h2>Rango Já</h2><p>${naHoraMesmo ? 'O Mike abre o baú com um clique tático. Sai fumaça de comida boa.' : 'O Mike leva até a sua porta. Você paga na entrega.'}</p>`,
    [...RANGO.map((q) => `${q[0]}: R$ ${q[1]}`), 'Agora não'],
  );
  fecha();
  if (i >= RANGO.length) return;
  if (S.m < RANGO[i][1]) return toast('Dinheiro curto para isso hoje.');
  if (naHoraMesmo) return recebeRango(i);
  P.ped = { i, e: 1, t: T + rnd(9, 13) };
  toast(`Pedido feito. Mike, no aplicativo: “Copiado! ${RANGO[i][5]} em andamento.”`, 4200, 'cel');
}
function recebeRango(i) {
  const [nome, v, en, an, item, op] = RANGO[i];
  P.ped = null;
  S.done.bpd = (S.done.bpd || 0) + 1;
  largaMao();
  gasta(8, en, an, -v);
  good();
  come(item);
  const p = S.sc == 'home' ? pes('mike', 92) : pesMike(),
    a = balao(
      p,
      gira([`${op} concluída! Bom apetite, Téo.`, `Alvo localizado: um psicólogo com fome. ${op} encerrada!`]),
    ),
    b = balao('eu', gira(['Valeu, Mike! Bom serviço.', 'Você salvou meu almoço, Mike.', 'Obrigado, comandante!']), {
      t: a.d * 0.8,
    });
  toast(`${nome}. Energia +${en}, ânimo +${an}`, 3600);
  if (S.sc == 'home') BCASA.sai = T + a.d * 0.8 + b.d;
}
// a entrega em casa: a campainha toca e ele espera na porta
const BCASA = { on: 0, sai: 0, t0: 0 };
function mikeCasa() {
  const q = P.ped;
  if (q && q.e == 1 && T > q.t && mode == 'walk') {
    q.e = 2;
    q.t = T;
  }
  // em casa, ele toca a campainha; fora de casa, procura o Téo pela rua
  if (q && q.e == 2 && S.sc == 'home' && !BCASA.on && T >= q.t && mode == 'walk') {
    Object.assign(BCASA, { on: 1, sai: T + 60, t0: T });
    snd(988, 0.3, 'sine', 0.09);
    setTimeout(() => snd(784, 0.5, 'sine', 0.09), 320);
    setTimeout(
      () =>
        S.sc == 'home' &&
        balao(pes('mike', 92), gira(['Entrega! Área externa segura!', 'Mike na porta! O bom, o da comida!'])),
      900,
    );
    toast(
      ondePip() == 'casa' ? 'A campainha! A Pipoca late para o colete do Mike.' : 'A campainha! É o Mike, na porta.',
      3600,
    );
  }
  if (S.sc != 'home') BCASA.on = 0;
  if (BCASA.on && T > BCASA.sai) {
    BCASA.on = 0;
    if (P.ped) {
      P.ped = null;
      toast('O Mike deixou a sacola com o vizinho e saiu buzinando. Fica para a próxima.', 3600);
    }
  }
}
function mikeNaPorta() {
  if (!BCASA.on) return;
  const u = cl((T - BCASA.t0) / 0.5, 0, 1);
  person(c, 'mike', 92 - 34 * (1 - u), FL + 4, 1, {
    f: 1,
    mv: u < 1,
    walk: T * 9,
    mood: 1,
    arm: P.ped ? 1 : 0,
    mao: P.ped ? ['sacola', 0, 1] : 0,
  });
}
SC.home.spots.push({
  x: 110,
  l: 'Receber a entrega do Mike',
  so: 1,
  if: () => !!BCASA.on && !!P.ped,
  f: () => recebeRango(P.ped.i),
});
// o que dá para falar com ele na rua
const opsMike = () => [
  P.ped && P.ped.e == 2
    ? { t: 'Receber a entrega', go: 1, f: () => recebeRango(P.ped.i) }
    : { t: 'Tem um rango aí?', fala: 1, f: () => pedeRango(1) },
  ...(S.fe.mike
    ? []
    : [
        {
          t: 'Você é da polícia?',
          fala: 1,
          f: () => {
            S.fe.mike = 1;
            const b = balao('eu', 'Você é da polícia?'),
              r = balao(
                pesMike(),
                'Sou da Rango Já, uai! Mike, entregador, às ordens. O colete é por causa dos bolsos: catorze!',
                {
                  t: b.d * 0.6,
                },
              );
            BP.par = T + b.d + r.d + 3;
            gasta(3, 0, 4);
          },
        },
      ]),
];
