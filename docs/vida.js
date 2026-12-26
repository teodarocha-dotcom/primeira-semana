// Vida do jogo: resposta visual a cada ação e o mundo reagindo aos vínculos.
'use strict';

/* ---------- números que saltam das barras quando energia, ânimo ou dinheiro mudam ---------- */
const ROT = { en: ['fill', 'energia', '#0f6b68'], an: ['anim', 'ânimo', '#b8650a'], m: ['money', '', '#2f7d5b'] };
function pop(tp, v) {
  v = Math.round(v);
  if (!v || $('hud').hidden) return;
  const [id, nome, cor] = ROT[tp],
    el = $(id),
    alvo = tp == 'm' ? el : el.parentNode,
    g = $('game').getBoundingClientRect(),
    r = alvo.getBoundingClientRect(),
    base = $('en').getBoundingClientRect(),
    s = document.createElement('span');
  // a etiqueta nasce em cima da própria barra (ou do dinheiro): a de energia sobe, as outras descem
  s.className = 'flo ch ' + (v < 0 ? 'neg' : tp == 'en' ? 'en' : tp == 'an' ? 'an' : 'din');
  s.textContent = (v > 0 ? '+' : '−') + (tp == 'm' ? 'R$ ' : '') + Math.abs(v);
  s.style.setProperty('--dy', tp == 'en' ? '-5px' : '6px');
  s.style.left = (tp == 'm' ? r.left + r.width / 2 : r.right - 6) - g.left + 'px';
  s.style.top = (tp == 'en' ? r.top - 2 : tp == 'an' ? r.bottom + 3 : r.bottom - 1) - g.top + 'px';
  $('flo').append(s);
  setTimeout(() => s.remove(), 1400);
  alvo.classList.remove('pisca');
  void alvo.offsetWidth;
  alvo.classList.add('pisca');
}

/* ---------- partículas no cenário ---------- */
const fxs = [];
function part(tp, x, y, n = 6, o = {}) {
  if (calm) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++)
    fxs.push({
      tp,
      x: x + rnd(-1, 1) * (o.w ?? 8),
      y: y + rnd(-6, 6),
      vx: rnd(-28, 28) * (o.s || 1),
      vy: (o.vy ?? rnd(-75, -30)) * (o.s || 1),
      l: rnd(0.7, 1.15) * (o.l || 1),
      t: 0,
      c: o.c,
      r: rnd(0.8, 1.25) * (o.r || 1),
      a: rnd(0, 6),
    });
}
function estrela(g, x, y, r, cor, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  Pt(g, cor, ['M', 0, -r, 'Q', 0, 0, r, 0, 'Q', 0, 0, 0, r, 'Q', 0, 0, -r, 0, 'Q', 0, 0, 0, -r, 'Z']);
  g.restore();
}
function drawFx(dt) {
  for (const f of fxs) {
    f.t += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    const k = f.t / f.l;
    if (k >= 1) continue;
    c.globalAlpha = Math.max(0, k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85) * (f.tp == 'poeira' ? 0.55 : 1);
    if (f.tp == 'brilho') {
      f.vy += 40 * dt;
      estrela(c, f.x, f.y, 5.5 * f.r * (1 - k * 0.4), f.c || (f.a > 3 ? '#ffd84a' : '#fff6d8'), f.a + f.t * 3);
    } else if (f.tp == 'nota') {
      f.vx *= 0.985;
      const s = f.r,
        q = f.c || (f.a > 4 ? '#d8432f' : f.a > 2 ? '#f6b93b' : '#2b2320');
      Ln(c, 1.9 * s, q, f.x + 4 * s, f.y + 3 * s, f.x + 4 * s, f.y - 11 * s, f.x + 11 * s, f.y - 8 * s);
      O(c, f.x, f.y + 4 * s, 4.6 * s, q, 3.6 * s);
    } else if (f.tp == 'cor') {
      const s = 4.4 * f.r,
        q = f.c || '#e0457a';
      O(c, f.x - s * 0.5, f.y, s * 0.62, q);
      O(c, f.x + s * 0.5, f.y, s * 0.62, q);
      Pt(c, q, [
        'M',
        f.x - s * 1.08,
        f.y + s * 0.25,
        'L',
        f.x,
        f.y + s * 1.45,
        'L',
        f.x + s * 1.08,
        f.y + s * 0.25,
        'Z',
      ]);
    } else if (f.tp == 'farelo') {
      // farelo de comida: cai curto e some
      f.vy += 260 * dt;
      O(c, f.x, f.y, 1.1 * f.r, f.c || '#f3dfae');
    } else if (f.tp == 'gota') {
      f.vy += 320 * dt;
      O(c, f.x, f.y, 2.2 * f.r, f.c || '#6fb7e6', 3.2 * f.r);
    } else {
      f.vy += 30 * dt;
      O(c, f.x, f.y, (3 + k * 7) * f.r, f.c || '#d9c3a3');
    }
  }
  c.globalAlpha = 1;
  for (let i = fxs.length - 1; i >= 0; i--) if (fxs[i].t >= fxs[i].l) fxs.splice(i, 1);
}
// comemoração: brilhos e o personagem ergue o braço
function festa() {
  P.festa = T + 1.15;
  part('brilho', S.x, FL - 80, 12, { w: 24 });
}

/* ---------- troca de cenário: o círculo fecha e abre no personagem ---------- */
let irA = 0,
  irT = -1e9;
function iris(a) {
  irA = a;
  irT = performance.now();
}
function drawIris(d) {
  const u = cl((performance.now() - irT) / 300, 0, 1),
    IR = irA ? u : 1 - u;
  if (IR <= 0) return;
  const cw = cv.width,
    ch = cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#0b2f33';
  if (calm) {
    c.globalAlpha = IR;
    c.fillRect(0, 0, cw, ch);
    c.globalAlpha = 1;
    return;
  }
  const e = 1 - IR,
    r = e * e * Math.hypot(cw, ch) * 0.66,
    solto = D || E || mode == 'title',
    cx = solto ? cw / 2 : cl((S.x - cam) * KZ * d, 0, cw),
    cy = solto ? ch * 0.45 : ((FL - 44) * KZ + KY) * d;
  c.beginPath();
  c.rect(0, 0, cw, ch);
  c.moveTo(cx + r, cy);
  c.arc(cx, cy, r, 0, 7, true);
  c.fill('evenodd');
}

/* ---------- o mundo reage aos vínculos ---------- */
// vínculo firme ou frágil: média de pontos por encontro, depois de pelo menos dois encontros
const razao = (k) => (S.b[k] || 0) / Math.max(1, S.mx?.[k] ?? 4 * (S.ns[k] || 0)),
  boa = (k) => (S.ns[k] || 0) >= 2 && razao(k) >= 0.6,
  fria = (k) => (S.ns[k] || 0) >= 2 && razao(k) < 0.38;
const faltaHoje = (w) => {
  const k = quem(w);
  return !!k && !S.done[w == 'caps' ? 'acolh' : 'on'] && fria(k) && !S.falt[k];
};
const ART = {
    lurdes: 'a',
    rafael: 'o',
    joaquim: 'o',
    bia: 'a',
    marcos: 'o',
    dani: 'a',
    cida: 'a',
    wesley: 'o',
    caio: 'o',
    helo: 'a',
  },
  curto = (k) => LOOK[k].n.split(',')[0];
const PMSG = {
  bia: [
    'Bia: “Almocei sem celular. Sobrevivi. Conto na sessão.”',
    'Bia: “Disse ‘não’ para uma reunião às 19h. Tremi, mas disse.”',
  ],
  marcos: [
    'Marcos: “Minha filha pediu arroz queimado de novo. Virou receita.”',
    'Marcos: “Fui no futebol. Tomei cinco gols. Quarta tem mais.”',
  ],
  dani: ['Dani: “Café quente, até o fim. Mandei foto para as amigas.”', 'Dani: “Dormi quatro horas seguidas. Quatro!”'],
  lurdes: [
    'Nair: “A Dona Lurdes perguntou se o doutor vem amanhã. Trouxe linha azul.”',
    'Nair: “A Dona Lurdes está ensinando crochê para a turma da tarde.”',
  ],
  rafael: [
    'Nair: “O Rafael chegou antes da hora e arrumou os instrumentos sozinho.”',
    'Nair: “O Rafael perguntou se pode trazer um amigo para a roda.”',
  ],
  joaquim: [
    'Nair: “Seu Joaquim regou a horta inteira antes de o portão abrir.”',
    'Nair: “Seu Joaquim trouxe mudas de casa. Disse que eram dela.”',
  ],
};
// recados de quem tem vínculo firme com você (no máximo dois por dia)
function extras() {
  const l = [];
  // o que volta de uma conversa de dias atrás: um recado só, no primeiro dia em que der
  {
    const hoje = ECO.find((e) => S.eco[e[0]] == S.day),
      e = hoje || ECO.find((q) => S.sem[q[0]] != null && S.eco[q[0]] == null && S.day - S.sem[q[0]] >= q[1]);
    if (e) {
      S.eco[e[0]] = S.day;
      l.push(e[2] + '<small class="eco">ficou de uma conversa sua, ' + (S.day - S.sem[e[0]]) + ' dias atrás</small>');
    }
  }
  // no dia seguinte a uma viagem, alguém comenta
  if (S.ult && S.ultd == S.day - 1 && S.ult.km > 5)
    l.push(
      S.ult.mar
        ? 'Mãe: “Você foi até o mar de moto? Liga para mim. Com calma, mas liga.”'
        : S.ult.km > 16
          ? 'Lu, da Lado B: “Te vi pegando a estrada ontem. Rock no fone e vento no peito, é isso aí.”'
          : 'Nair: “Disseram que o senhor foi passear na serra. Trouxe queijo?”',
    );
  if (S.volta && S.volta.d == S.day)
    l.push(curto(S.volta.k) + ': “Obrigad' + ART[S.volta.k] + ' por não cobrar. Na próxima eu vou.”');
  Object.keys(PMSG).forEach((k, i) => {
    if (boa(k) && (S.day + i) % 2 == 0 && quem('caps') != k && quem('on') != k) l.push(PMSG[k][(S.day >> 1) % 2]);
  });
  return l.slice(0, 2);
}
// quando o vínculo está frágil, a pessoa falta uma vez; o que você faz depois conta
async function falta(w) {
  const k = quem(w),
    key = w == 'caps' ? 'acolh' : 'on',
    nm = curto(k);
  S.falt[k] = 1;
  S.done[key] = 1;
  S.done['f' + key] = 1;
  save();
  let i;
  if (w == 'caps') {
    local = 'caps';
    await ask(
      `Doutor, ${ART[k]} ${nm} avisou que hoje não vem. Disse que não sabe se está adiantando.`,
      ['Entendi'],
      'nair',
      0,
    );
    i = await ask(
      'Faltar também é um jeito de dizer alguma coisa. Aqui a gente faz busca ativa: vai atrás, sem cobrar. Quer mandar um recado?',
      [
        '“Senti sua falta hoje. A porta continua aberta, no seu tempo.”',
        '“Você tinha horário marcado. Precisa avisar antes.”',
        'Não mandar nada e esperar',
      ],
      'iara',
      0,
    );
  } else
    i = await ask(
      `<h2>${nm} desmarcou</h2><p class="msg">${nm}: “Surgiu um imprevisto, não vou conseguir hoje. Desculpa.”</p><p>A mensagem chegou dois minutos antes do horário. O que você responde?</p>`,
      [
        '“Tudo bem. Seu horário continua guardado. Como você está?”',
        '“Sessão desmarcada em cima da hora é cobrada, tá?”',
        'Só responder “ok”',
      ],
    );
  const g = [3, 0, 1][i];
  S.b[k] += g;
  if (g == 3) S.volta = { k, d: S.day + 1 };
  gasta(10, 0, g == 3 ? 4 : -5);
  const fim =
    g == 3
      ? 'Sem cobrança, a volta fica mais fácil. O vínculo agradece.'
      : g
        ? 'Às vezes esperar é respeito. Às vezes parece distância. Vale levar para a supervisão.'
        : 'A regra é justa, mas chegou antes do cuidado. Vale levar para a supervisão.';
  if (w == 'caps') await say(fim, 'iara', g == 3 ? 1 : 0);
  else await say(`<h2>${g == 3 ? 'Mensagem enviada' : g ? 'Ok' : 'Mensagem enviada'}</h2><p>${fim}</p>`);
}

// A Day mora com ele: dá aula de inglês em casa, prepara as aulas na mesma mesa e, no sábado à noite, vai ao Bar do Russo.
// Devolve onde ela está agora: 'dorme', 'cafe' (na bancada), 'aula', 'plano' (preparando aula), 'cama' (lendo), 'passeio', 'banda' ou 'boteco'
function ondeDay() {
  const t = S.t,
    w = wd();
  // no modo livre, chamada para o show, ela fica no Queens até a noite acabar
  if (S.livre && S.done.dayq) return 'queens';
  if (t >= 1350 || t < 405) return 'dorme';
  // sexta de show: se ele chamou, ela dá a última aula e encontra a turma no Queens
  if (w == 4 && S.done.dayq && t >= 1200) return 'queens';
  if (w == 5 && t >= 1140) return 'boteco';
  // domingo de manhã ela leva a Pipoca para ouvir a banda no coreto
  if (w == 6 && t >= 570 && t < 720) return 'banda';
  if (w < 5 && t >= 1035 && t < 1080 && !S.done.pas && !S.pas) return 'passeio';
  if (t < 465) return 'cafe';
  if (t < 720) return w < 5 ? 'aula' : 'plano';
  if (t < 800) return 'cafe';
  if (t < 1080) return 'plano';
  if (w < 5 && t < 1200) return 'aula';
  return 'cama';
}
// a Pipoca: na rua com alguém, dormindo na caminha ou solta pela casa
/* Maya, a cadela da pousada: de manhã fica de olho na mesa do café, depois acompanha quem chega, faz a sesta no sol,
   no fim da tarde vê o movimento da calçada e à noite deita na frente da recepção */
const CAD = { x: 994, f: -1, w: 0, pose: 'senta', T: -9, par: 0 };
const cadelaNaRua = () => S.t >= 930 && S.t < 1080 && !chuva();
const cadelaFase = () =>
  S.t < 630 ? 'cafe' : S.t < 780 ? 'segue' : S.t < 930 ? 'sesta' : S.t < 1080 && !chuva() ? 'rua' : 'varanda';
// o Fuzz, o gato preto da Maryjene: sumido, ele está dormindo no sol da pousada. Depois que a história se resolve,
// fica no colo dela de quinta a sábado e, no resto da semana, vai sozinho visitar a Maya
const fuzzNaPousada = () =>
    S.mi?.fuzz?.e == 1 || (!!S.fe?.fuzz && (S.day == S.mi?.fuzz?.fim || ![3, 4, 5].includes(wd()))),
  fuzzFora = fuzzNaPousada;
/* Amizade com a turma do Queens: cresce com o tempo passado junto, um pouco por noite.
   De “conhecido” a “de casa”, cada degrau muda alguma coisa no jeito de cada um tratar o Téo */
const AMK = ['kaikin', 'maryjene', 'anthrax'],
  AMN = [0, 6, 16, 30],
  AMT = ['Conhecido do Queens', 'Colega de mesa', 'Amigo', 'De casa'],
  AMBIO = {
    kaikin: 'Psicólogo recém-formado, colega do Téo. Para convite de festa, só tem uma resposta.',
    maryjene: 'Namorada do Kaikin, dona de três gatos e da agenda dele.',
    anthrax: 'Rabugento de carteirinha. Vem toda noite, para reclamar de perto.',
  },
  AMGANHO = {
    kaikin: [
      '',
      'A primeira ficha de sinuca da noite agora é por conta dele.',
      'Ele passa a te receber aos gritos quando você chega perto da mesa.',
      'Na próxima vez que você sentar à mesa, ele tem uma coisa para te contar.',
    ],
    maryjene: [
      '',
      'O Riff passa a subir no seu colo quando você senta à mesa.',
      'Ela passa a te chamar para a mesa assim que te vê.',
      'Na próxima vez que você sentar à mesa, ela tem uma coisa para te contar.',
    ],
    anthrax: [
      '',
      'Nas noites sem turma, dá para sentar com ele no balcão.',
      'Ele passa a resmungar quando você chega. É o jeito dele de dar boas-vindas.',
      'Na próxima vez que você sentar com ele, ele tem uma coisa para te dizer.',
    ],
  },
  amiz = (k) => (S.am && S.am[k]) || 0,
  amNivel = (k) => AMN.filter((v) => amiz(k) >= v).length - 1;
// n pontos de amizade com k. Por noite, cada um ganha no máximo 6: amizade é coisa de várias noites
function amigo(k, n = 1, livre) {
  if (!AMK.includes(k)) return;
  S.am = S.am || {};
  const n0 = amNivel(k),
    hoje = S.done['am' + k] || 0;
  if (!livre) n = Math.min(n, 6 - hoje);
  if (n <= 0) return;
  if (!livre) S.done['am' + k] = hoje + n;
  S.am[k] = amiz(k) + n;
  const n1 = amNivel(k);
  if (n1 > n0)
    setTimeout(() => {
      if (mode == 'title') return;
      good();
      if (n1 == 3) festa();
      toast(`Amizade: ${curto(k)} agora é “${AMT[n1]}”. ${AMGANHO[k][n1]}`, 6400, 'mis');
    }, 2400);
}
// Roteiro da pousada: os lugares que o Téo pode indicar, onde os hóspedes param e para que lado olham.
// O Queens é o único programa de noite; os outros cabem no dia
const ROTE = {
  pele: { sc: 'street', x: () => RUA.estatua - 76, f: 1, em: 'na Praça Pelé' },
  russo: { sc: 'street', x: () => RUA.boteco + 54, f: -1, em: 'no Bar do Russo' },
  cultura: { sc: 'street', x: () => RUA.cultura + 60, f: -1, em: 'na Casa da Cultura' },
  calc: { sc: 'praca', x: () => CALC.discos + 98, f: -1, em: 'no Calçadão da 18' },
  cafe: { sc: 'praca', x: () => CALC.cafe + 66, f: -1, em: 'no Café do Pedrinho' },
  queens: { sc: 'avenida', x: () => AV.pub + 86, f: -1, em: 'no Queens Pub', noite: 1 },
  odilon: { sc: 'praca', x: () => CALC.praca + 274, f: 1, em: 'na Praça Odilon Rezende' },
  matriz: { sc: 'street', x: () => RUA.matriz + 86, f: -1, em: 'na Matriz' },
  ponte: { sc: 'street', x: () => RUA.ponte + 72, f: 1, em: 'na Ponte dos Boiadeiros' },
  parque: { sc: 'street', x: () => RUA.parque + 602, f: 1, em: 'no Parque Dondinho' },
  br: { sc: 'street', x: () => RUA.divisa + 96, f: 1, em: 'na beira da Fernão Dias' },
};
// tem hóspede na rua com o roteiro: durante o pedido, todo dia; depois, quarta, sábado e domingo
const rotAtivo = () => (S.mi?.rot?.e == 1 && S.mi.rot.p >= 2) || (!!S.fe?.rotok && [2, 5, 6].includes(wd()));
// onde os hóspedes estão agora (a chave do lugar) ou nada: seguem a ordem do roteiro ao longo do dia
function hospedes() {
  const r = S.fe?.rot;
  if (!r || !rotAtivo()) return null;
  const t = S.t,
    dia = r.filter((k) => !ROTE[k].noite),
    noite = r.find((k) => ROTE[k].noite);
  if (noite && t >= 1080 && t < 1230) return noite;
  if (t < 540 || t >= 1050 || chuva() || !dia.length) return null;
  return dia[Math.min(dia.length - 1, Math.floor(((t - 540) / 510) * dia.length))];
}
// a Sil serve o café no deck até 10h30; depois fica na recepção, ao lado do Vinci
const silX = () => (naHora(0, 630) ? POU.bufe : POU.sil);
function cadelaVive() {
  const fa = cadelaFase(),
    d = CAD,
    novo = T - d.T > 0.6 || T < d.T,
    dt = novo ? 0 : Math.min(0.05, T - d.T),
    car = d.car && T < d.car.t0 + d.car.d,
    perto = Math.abs(S.x - d.x) < 74 && !P.r;
  d.T = T;
  if (fa == 'rua') return;
  // onde ela quer estar agora, e como fica quando chega
  let alvo = fa == 'cafe' ? POU.mesa + 44 : fa == 'sesta' && !chuva() ? 613 : 356,
    pose = fa == 'cafe' ? 'senta' : 'deita',
    olha = fa == 'cafe' ? -1 : fa == 'sesta' ? 1 : -1;
  if (fa == 'segue') {
    // acompanha o visitante, um passo atrás; parada, senta e espera
    const q = cl(S.x - 46 * (P.f || 1), 112, POU.fim - 70);
    alvo = Math.abs(q - d.x) > 38 || d.mv ? q : d.x;
    pose = 'senta';
    olha = S.x >= d.x ? 1 : -1;
  }
  if (novo && fa != 'segue') d.x = alvo;
  if (novo && fa == 'segue') d.x = cl(S.x + 120, 112, POU.fim - 70);
  d.zz = 0;
  if (car || T < (d.fica || 0)) {
    // ganhando carinho, ela para onde está
    d.mv = 0;
    d.feliz = car ? 1 : d.feliz;
    if (d.pose == 'anda') d.pose = 'senta';
    return;
  }
  if (Math.abs(alvo - d.x) > 3) {
    const v = Math.sign(alvo - d.x);
    d.x += v * Math.min(Math.abs(alvo - d.x), 66 * dt);
    d.f = v;
    d.w += dt * 9.5;
    d.mv = 1;
    d.pose = 'anda';
    d.par = T;
    d.feliz = fa == 'segue';
    return;
  }
  d.mv = 0;
  d.f = olha;
  // recém-chegada, fica um instante em pé antes de sentar ou deitar
  d.pose = T - d.par < 0.9 ? 'anda' : pose;
  d.feliz = perto && fa != 'sesta';
  d.zz = fa == 'sesta';
}
const ondePip = () =>
  S.pas || ondeDay() == 'passeio' || ondeDay() == 'banda' ? 'fora' : S.t >= 1350 || S.t < 400 ? 'cama' : 'casa';
// o que já deu tempo de brotar de uma conversa, e os acontecimentos da semana
const brotou = (se, d) => S.sem[se] != null && S.day - S.sem[se] >= d,
  feiraOn = () => S.livre || (wd() > 4 && S.t >= 420 && S.t < 780),
  showOn = () => S.livre || (wd() == 4 && S.t >= 1200 && S.t < 1410),
  // a turma do Téo desce para o Queens de quinta a sábado, depois das 19h; nas outras noites, só o Anthrax, no balcão
  turmaOn = () => S.livre || ([3, 4, 5].includes(wd()) && S.t >= 1140),
  anthraxSo = () => !S.livre && ![3, 4, 5].includes(wd()) && S.t >= 1140,
  // na praça: banda no coreto no domingo de manhã; pelada da meninada à tarde e no fim de semana
  bandaOn = () => S.livre || (wd() == 6 && S.t >= 570 && S.t < 720),
  bolaNaPraca = () => (S.livre || wd() > 4 ? S.t > 540 && S.t < 1060 : S.t > 960 && S.t < 1085) && !chuva(),
  lurdesNaFeira = () => brotou('banca', 4),
  joaquimNaFeira = () => brotou('mudas', 4);

/* gente que aparece pela cidade e pelo CAPS: por vínculo firme, pelo dia da semana ou por algo que ficou de uma conversa */
const CAMT = {
  daypip: 'A Day passeia com a Pipoca. A Pipoca te vê primeiro e quase arranca a coleira.',
  daybanda: 'A Day guardou lugar na frente do coreto. A Pipoca late no contratempo, e ninguém reclama.',
  pedrinhoqueens:
    'O Pedrinho fechou o café e veio ouvir a banda. “Passo o dia servindo. De noite, eu quero é que me sirvam.”',
  iaraqueens:
    'A Iara, sua supervisora, toma uma água com gás na mesa ao lado. “Quarta eu corro e depois venho escutar barulho. Faz bem.”',
  bluesqueens:
    'O violeiro da ponte desceu a escada com o amplificador de pilha. Hoje é palco aberto, e ele toca ligado na tomada.',
  luqueens: 'A Lu, da loja de discos, encostou perto da mesa de som. Ela ouve a banda de olho fechado, conferindo.',
  dayqueens:
    'A Day chegou da aula e já está de papo com a Maryjene. As duas falam de você e do Kaikin como quem compara boletim.',
  daybar: 'A Day guardou a mesa de ferro. “Sábado é dia de torresmo e de não falar de verbo irregular.”',
  arnaldo: 'Seu Arnaldo fechou o carrinho e veio tomar a dele. “Pastel eu não como, doutor. Sei como é feito.”',
  lucafe: 'Lu toma um coado antes de abrir a loja. “Chegou uma caixa de rock nacional dos anos 80. Passa lá depois.”',
  nairpao: 'Nair compra pão para a recepção. “Tem bolo de fubá na copa hoje, doutor. Chega cedo.”',
  pista: 'Iara passa caminhando depressa, de fone. “Supervisora também precisa de pista de corrida.”',
  blues: 'Um violeiro toca blues na ponte, com um amplificador de pilha. O riff fica na cabeça.',
  esa: 'Um pelotão de alunos da Escola de Sargentos passa correndo em fila, cantando para marcar o passo. A rua acorda no ritmo.',
  fila: 'Fila na porta do Queens. Lá dentro alguém afina a guitarra: sexta tem show.',
  flores: 'Bia escolhe flores amarelas sem olhar o relógio. Ela te vê, sorri e volta para as flores.',
  caixote: 'Cida come um pão de queijo sentada num caixote. Sentada. Ela ergue o copinho de café.',
  croche: 'Dona Lurdes ensina o ponto alto para duas colegas. Nem olha para a agulha.',
  roda: 'Rafael arruma os instrumentos antes da roda. Ninguém pediu.',
  regador: 'Seu Joaquim rega canteiro por canteiro, conversando baixinho com as mudas.',
  bola: 'Marcos joga bola com a filha e acena de longe. Fora do consultório, é ele quem decide se cumprimenta.',
  ler: 'Bia lê no parque, sem celular por perto.',
  carrinho: 'Dani passeia com o bebê, café quente na mão. Ela levanta o copo para você.',
  plateia: 'Rafael veio ver o palco aberto. Trouxe o pandeiro, por via das dúvidas.',
  tur_pele: 'Os hóspedes da pousada tiram foto com o bronze. Ele faz a pose do Rei; ela, a do goleiro.',
  tur_russo: 'Os hóspedes da pousada saem do Bar do Russo devagar, com cara de quem pediu torresmo duas vezes.',
  tur_cultura: 'Os hóspedes da pousada leem a placa da Casa da Cultura em voz alta, um para o outro.',
  tur_calc: 'Os hóspedes da pousada descem o Calçadão da 18 olhando vitrine por vitrine.',
  tur_cafe: 'Os hóspedes da pousada dividem um bolo de fubá na porta do Café do Pedrinho.',
  tur_queens: 'Os hóspedes da pousada esperam na porta do Queens, de camiseta de banda recém-comprada.',
  tur_odilon: 'Os hóspedes da pousada dão a volta no coreto procurando o melhor ângulo.',
  tur_matriz: 'Os hóspedes da pousada olham a torre da Matriz de boca aberta, com a mão fazendo sombra.',
  tur_ponte: 'Os hóspedes da pousada contam os balaústres da ponte. Já perderam a conta duas vezes.',
  tur_parque: 'Os hóspedes da pousada caminham no Parque Dondinho de papel na mão. O papel é o seu roteiro.',
  tur_br: 'Os hóspedes da pousada tentam fazer o bronze de doze metros caber numa foto só.',
  kaidisco:
    'O Kaikin garimpa a caixa de usados da Lado B. Já separou três discos. O dinheiro das primeiras sessões só dá para um.',
  anthcafe: 'O Anthrax lê no Café do Pedrinho, de cara fechada. O café esfriou, e ele acha que foi de propósito.',
  marygatos: 'A Maryjene leva os gatos para tomar sol. Eles vão no colo; quem anda é ela.',
  pao: 'Seu Joaquim pede dois pães. “Um é para a conversa”, explica à Dona Neide.',
};
// a mesa ao lado da turma: terça, o Pedrinho fecha o café e vem ouvir a banda; quarta, a Iara vem depois da corrida
const vizinhoQueens = () => (S.sc == 'bar' && S.t >= 1160 ? (wd() == 1 ? 'pedrinho' : wd() == 2 ? 'iara' : '') : ''),
  // a Day fica de pé atrás da mesa; com o Téo sentado, ela chega para o lado da Maryjene
  dayQX = () => QUEENS.mesa + (P.sit && S.sc == 'bar' && P.sit.o == 'turma' ? 19 : 8);
function cameos() {
  const l = [],
    t = S.t,
    w = wd(),
    h = quem('caps');
  if (S.sc == 'street' && w > 4 && t > 540 && t < 1030) {
    if (boa('marcos')) l.push({ k: 'marcos', x: RUA.parque + 225, tp: 'bola' });
    if (boa('bia')) l.push({ k: 'bia', x: RUA.parque + 472, tp: 'ler' });
    if (boa('dani')) l.push({ k: 'dani', x: RUA.parque + 310 + Math.sin(T * 0.22) * 46, tp: 'carrinho' });
  }
  if (S.sc == 'bar' && [3, 5, 6].includes(w) && boa('rafael')) l.push({ k: 'rafael', x: 850, tp: 'plateia' });
  // a Day: no fim da tarde, passeando com a Pipoca perto de casa; no sábado à noite, na mesa de ferro
  if (S.sc == 'street' && ondeDay() == 'passeio') l.push({ k: 'day', x: 330 + Math.sin(T * 0.25) * 90, tp: 'daypip' });
  if (S.sc == 'boteco' && ondeDay() == 'boteco') l.push({ k: 'day', x: 524, tp: 'daybar' });
  // sexta de show, convidada: ela fica de pé atrás da mesa da turma (quem desenha é a cena do pub)
  if (S.sc == 'bar' && ondeDay() == 'queens') l.push({ k: 'day', x: dayQX(), tp: 'dayqueens' });
  // o Queens tem um encontro por noite: terça o Pedrinho e quarta a Iara, na mesa ao lado da turma;
  // quinta o violeiro da ponte espera a vez no palco aberto; sábado a Lu confere o som
  if (S.sc == 'bar') {
    const v = vizinhoQueens();
    if (v) l.push({ k: v, x: v == 'pedrinho' ? 440 : 468, tp: v + 'queens' });
    if (w == 3 && t >= 1160) l.push({ k: 'musico', x: 902, tp: 'bluesqueens' });
    if (w == 5 && t >= 1200) l.push({ k: 'lu', x: 780, tp: 'luqueens' });
  }
  if (S.sc == 'praca' && ondeDay() == 'banda') l.push({ k: 'day', x: 786 + PRC, tp: 'daybanda' });
  // depois de fechar o carrinho, Seu Arnaldo toma a dele no balcão do boteco
  if (S.sc == 'boteco' && t >= 1215 && w < 5) l.push({ k: 'seu', x: 306, tp: 'arnaldo' });
  // encontros que mudam com o dia da semana
  if (S.sc == 'cafe' && (w == 0 || w == 2) && t >= 480 && t < 600) l.push({ k: 'lu', x: 490, tp: 'lucafe' });
  if (S.sc == 'padaria' && (w == 1 || w == 3) && t < 540) l.push({ k: 'nair', x: 372, tp: 'nairpao' });
  if (S.sc == 'street') {
    if (w == 2 && t >= 1020 && t < 1120)
      l.push({ k: 'iara', x: RUA.corrida + 7 + Math.sin(T * 0.3) * 60, tp: 'pista' });
    // terça e quinta cedo, a turma da Escola de Sargentos corre pela rua até o parque
    if ((w == 1 || w == 3) && t < 500 && !chuva())
      l.push({ k: 'recruta', x: 500 + ((T * 64) % (RUA.parque - 300)), tp: 'esa' });
    if (w == 3 && t >= 930 && t < 1150) l.push({ k: 'musico', x: RUA.ponte - 80, tp: 'blues' });
  }
  // os hóspedes da pousada, seguindo o roteiro que o Téo montou com a Sil
  const hp = hospedes();
  if (hp && S.sc == ROTE[hp].sc) l.push({ k: 'turA', x: ROTE[hp].x(), tp: 'tur_' + hp, anon: 1, f: ROTE[hp].f });
  // a turma fora do Queens: o Kaikin na loja de discos, o Anthrax no café e a Maryjene passeando com os gatos
  if (S.sc == 'discos' && ((w == 5 && t >= 600 && t < 780) || (w == 2 && t >= 960 && t < 1080)))
    l.push({ k: 'kaikin', x: 322, tp: 'kaidisco' });
  if (S.sc == 'cafe' && (w == 1 || w == 3) && t >= 900 && t < 1020) l.push({ k: 'anthrax', x: 490, tp: 'anthcafe' });
  if (S.sc == 'street' && w == 6 && t >= 600 && t < 720 && !chuva())
    l.push({ k: 'maryjene', x: RUA.padaria + 150 + Math.sin(T * 0.2) * 52, tp: 'marygatos' });
  if (S.sc == 'avenida' && w == 4 && t >= 1110 && t < 1260) l.push({ k: 'p3', x: AV.pub - 72, tp: 'fila' });
  // na feira de sábado, quem aparece depende do que ficou das conversas
  if (S.sc == 'feira' && w == 5) {
    if (brotou('sab', 10)) l.push({ k: 'bia', x: 765, tp: 'flores' });
    if (brotou('sabcida', 7)) l.push({ k: 'cida', x: 425, tp: 'caixote' });
  }
  if (S.sc == 'padaria' && t < 660 && boa('joaquim') && h != 'joaquim') l.push({ k: 'joaquim', x: 330, tp: 'pao' });
  if (S.sc == 'caps') {
    if (boa('lurdes') && h != 'lurdes') l.push({ k: 'lurdes', x: 622, tp: 'croche' });
    if (boa('rafael') && h != 'rafael') l.push({ k: 'rafael', x: 742, tp: 'roda' });
    if (boa('joaquim') && h != 'joaquim') l.push({ k: 'joaquim', x: 1176, tp: 'regador' });
  }
  return l;
}
function drawCameos(dt) {
  for (const q of cameos()) {
    const x = q.x,
      b = Math.sin(T * 7 + x) * 3.4;
    if (!vis(x, 90)) continue;
    if (q.tp == 'bola') {
      person(c, 'marcos', x, FL + 4, 0.98, { f: 1, arm: 1, mood: 1 });
      person(c, 'kid', x + 56, FL + 4, 0.64, { f: -1, mv: 1, walk: T * 9, mood: 1 });
      const u = (Math.sin(T * 2.4) + 1) / 2;
      O(c, x + 16 + u * 30, FL + 6, 6, '#0002', 2);
      O(c, x + 16 + u * 30, FL - 2 - Math.abs(Math.sin(T * 4.8)) * 22, 5.5, '#fff');
      O(c, x + 16 + u * 30, FL - 3 - Math.abs(Math.sin(T * 4.8)) * 22, 2, '#2b2320');
    } else if (q.tp == 'ler') {
      O(c, x, FL + 4, 30, '#d8432f', 7);
      O(c, x, FL + 4, 22, '#fff6e6', 5);
      O(c, x, FL + 4, 13, '#d8432f', 3);
      R(c, x - 16, FL - 20, 30, 6, 2, '#7b4a2f');
      R(c, x - 12, FL - 14, 5, 16, 1, '#5b3a2e');
      R(c, x + 6, FL - 14, 5, 16, 1, '#5b3a2e');
      person(c, 'bia', x - 4, FL + 6, 0.98, { f: 1, sit: 1, ler: 'livro', mood: 1, air: 1 });
    } else if (q.tp == 'carrinho') {
      const f = Math.cos(T * 0.22) > 0 ? 1 : -1;
      person(c, 'dani', x, FL + 4, 0.98, { f, mv: 1, walk: T * 3.4, arm: 'bar', mood: 1 });
      const px = x + f * 30;
      O(c, px, FL + 4, 18, '#0002', 3);
      Pt(c, '#7fb8b0', [
        'M',
        px - 14,
        FL - 30,
        'L',
        px + 14,
        FL - 30,
        'Q',
        px + 14,
        FL - 12,
        px,
        FL - 12,
        'Q',
        px - 14,
        FL - 12,
        px - 14,
        FL - 30,
        'Z',
      ]);
      c.fillStyle = '#5a9a92';
      c.beginPath();
      c.arc(px - f * 2, FL - 30, 14, Math.PI, 0);
      c.fill();
      Ln(c, 2, '#3b3b46', px - f * 14, FL - 30, px - f * 22, FL - 42);
      for (const k of [-9, 9]) O(c, px + k, FL - 5, 5, '#3b3b46');
    } else if (q.tp == 'croche') {
      for (let i = 0; i < 7; i++) {
        R(c, 476 + i * 17, FL - 34, 14, 14, 2, ['#c2417a', '#f6b93b', '#3c6fb0', '#fff6e6', '#2f7d5b'][i % 5]);
        O(c, 483 + i * 17, FL - 27, 3, '#ffffff88');
      }
      Pt(c, '#a5573a', ['M', x + 18, FL - 18, 'L', x + 42, FL - 18, 'L', x + 38, FL, 'L', x + 22, FL, 'Z']);
      O(c, x + 25, FL - 20, 6, '#3c6fb0');
      O(c, x + 35, FL - 21, 6, '#c2417a');
      person(c, 'lurdes', x, FL + 2, 0.98, { f: -1, arm: 1, mood: 1 });
      O(c, x - 22, FL - 62 + b * 0.4, 5, '#f6b93b');
    } else if (q.tp == 'roda' || q.tp == 'plateia') {
      const f = q.tp == 'roda' ? -1 : 1;
      person(c, 'rafael', x, FL + 3 - Math.abs(Math.sin(T * 3.5)) * 2, 0.98, { f, arm: 1, mood: 1 });
      const px = x + f * 22,
        py = FL - 64 + b;
      O(c, px, py, 9, '#d99a4a');
      O(c, px, py, 6.4, '#fff6e6');
      for (let i = 0; i < 5; i++)
        O(c, px + Math.cos(i * 1.26 + T * 2) * 9, py + Math.sin(i * 1.26 + T * 2) * 9, 1.5, '#c9ced4');
    } else if (q.tp == 'regador') {
      person(c, 'joaquim', x, FL + 2, 0.98, { f: -1, arm: 1, mood: 1 });
      const px = x - 24,
        py = FL - 58;
      R(c, px - 8, py - 5, 15, 12, 3, '#3c6fb0');
      Ln(c, 3, '#3c6fb0', px - 8, py, px - 18, py - 6);
      Ln(c, 2, '#3c6fb0', px + 6, py - 4, px + 10, py + 3);
      if (Math.random() < dt * 9) part('gota', px - 19, py - 4, 1, { w: 1, vy: 20, s: 1, l: 0.6 });
    } else if (q.tp == 'daypip') {
      const f = Math.cos(T * 0.25) > 0 ? 1 : -1;
      person(c, 'day', x, FL + 4, 1, { f, mv: 1, walk: T * 6, mood: 1 });
      c.strokeStyle = '#d8432f';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + 3 * f, FL - 24);
      c.quadraticCurveTo(x + 18 * f, FL - 6, x + 30 * f, FL - 12);
      c.stroke();
      pipoca(x + 34 * f, FL + 5, f, { mv: 1, w: T * 17, feliz: 1 });
    } else if (q.tp == 'dayqueens' || q.tp == 'pedrinhoqueens' || q.tp == 'iaraqueens') {
      // desenhados pela cena do pub, atrás das mesas
    } else if (q.tp == 'bluesqueens') {
      // o violeiro da ponte, com o violão no estojo e o amplificador de pilha no chão
      person(c, 'musico', x, FL + 3, 0.98, { f: 1, mood: 1, arm: Math.sin(T * 0.8) > 0.9 });
      R(c, x - 31, FL - 16, 15, 16, 2, '#3a2a22');
      O(c, x - 23.5, FL - 8, 4.4, '#1b1a1f');
      R(c, x - 27, FL - 19, 7, 3, 1.5, '#c9ced4');
      Pt(c, '#2a2028', [
        'M',
        x + 13,
        FL - 62,
        'L',
        x + 19,
        FL - 62,
        'L',
        x + 23,
        FL - 14,
        'Q',
        x + 16,
        FL - 4,
        x + 9,
        FL - 14,
        'Z',
      ]);
    } else if (q.tp == 'luqueens') {
      person(c, 'lu', x, FL + 2, 0.98, { f: 1, gole: Math.sin(T * 0.6) > 0.7 ? 'cerveja' : 0, mood: 1 });
    } else if (q.tp == 'daybanda') {
      person(c, 'day', x, FL + 4, 1, { f: 1, arm: Math.sin(T * 3.3) > 0.2, mood: 1 });
      if (!S.pas) pipoca(x - 30, FL + 6, 1, { pose: 'senta', feliz: 1, torce: 1 });
    } else if (q.tp == 'daybar') {
      cadeiraBar(528, -1);
      person(c, 'day', 522, FL - 8, 1, {
        f: -1,
        sit: 1,
        gole: Math.sin(T * 0.8) > 0.55 ? 'cerveja' : 0,
        mood: 1,
        air: 1,
      });
      if (!(Math.sin(T * 0.8) > 0.55)) xic(c, 503, FL - 58, 'cerveja');
    } else if (q.tp == 'arnaldo') {
      person(c, 'seu', x, FL + 1, 0.98, { f: -1, gole: 'cerveja', mood: 1 });
    } else if (q.tp == 'lucafe') {
      person(c, 'lu', x, FL + 2, 0.98, { f: -1, gole: 'verde', mood: 1 });
    } else if (q.tp == 'nairpao') {
      person(c, 'nair', x, FL + 2, 0.98, { f: -1, mood: 1 });
      Pt(c, '#e8d3a6', ['M', x - 16, FL - 38, 'L', x - 4, FL - 38, 'L', x - 5, FL - 20, 'L', x - 15, FL - 20, 'Z']);
      for (const k of [-13, -8]) O(c, x + k, FL - 41, 3, '#d9a05c', 5);
    } else if (q.tp.startsWith('tur_')) {
      // o casal de hóspedes: ela aponta, com o roteiro dobrado na mão; ele fotografa
      const f = q.f || 1,
        ap = Math.sin(T * 0.7 + 1) > 0.1;
      person(c, 'turB', x - 26 * f, FL + 3, 0.96, { f, arm: ap, mood: 1 });
      if (!ap) R(c, x - 26 * f + f * 9 - 4, FL - 50, 8, 11, 1, '#fff6e6');
      person(c, 'turA', x, FL + 3, 0.98, { f, ler: 'cel', mood: 1 });
    } else if (q.tp == 'kaidisco') {
      // um disco na mão, olhando a capa
      person(c, 'kaikin', x, FL + 2, 0.98, { f: -1, arm: 1, mood: 1 });
      R(c, x - 33, FL - 84 + b * 0.25, 18, 18, 2, '#26242a');
      O(c, x - 24, FL - 75 + b * 0.25, 5.6, '#d8432f');
      O(c, x - 24, FL - 75 + b * 0.25, 1.5, '#fff6e6');
    } else if (q.tp == 'anthcafe') {
      person(c, 'anthrax', x, FL + 2, 0.98, { f: -1, ler: 'livro', mood: 1 });
    } else if (q.tp == 'marygatos') {
      person(c, 'maryjene', x, FL + 4, 0.98, { f: Math.cos(T * 0.2) > 0 ? 1 : -1, mv: 1, walk: T * 3.2, mood: 1 });
    } else if (q.tp == 'pista') {
      person(c, 'iara', x, FL + 4, 0.98, { f: Math.cos(T * 0.3) > 0 ? 1 : -1, mv: 1, walk: T * 7, mood: 1 });
    } else if (q.tp == 'esa') {
      ['recruta', 'recruta2', 'recruta3', 'recruta2', 'recruta'].forEach((k, i) =>
        person(c, k, x - i * 27, FL + 4, 0.97, { f: 1, mv: 1, walk: T * 10.5 + i * 3.14, mood: 1 }),
      );
    } else if (q.tp == 'blues') {
      R(c, x - 46, FL - 22, 24, 26, 3, '#2b2320');
      O(c, x - 34, FL - 8, 8, '#55585e');
      O(c, x - 34, FL - 8, 3, '#2b2320');
      person(c, 'musico', x, FL + 3, 0.98, { f: 1, guit: 1, mood: 1 });
      O(c, x + 38, FL + 6, 11, '#5b3a2e', 3.4);
      O(c, x + 38, FL + 3, 6.5, '#7b4a2f', 4);
      for (const k of [-3, 2]) O(c, x + 38 + k, FL + 2, 1.5, '#f6b93b');
      if (Math.random() < dt * 2.4) part('nota', x + 18, FL - 58, 1, { s: 0.7 });
    } else if (q.tp == 'fila') {
      person(c, 'p1', x - 30, FL + 3, 0.98, { f: 1, mood: 1 });
      person(c, 'p3', x, FL + 3, 0.98, { f: 1, arm: Math.sin(T * 0.7) > 0.6, mood: 1 });
      person(c, 'p2', x + 30, FL + 3, 0.98, { f: 1, mood: 1 });
    } else if (q.tp == 'flores') {
      person(c, 'bia', x, FL + 2, 0.98, { f: -1, arm: 1, mood: 1 });
      const fx = x - 23,
        fy = FL - 66 + b * 0.5;
      for (const k of [-4, 0, 4]) Ln(c, 1.6, '#3f9a6b', fx, fy + 14, fx + k, fy);
      for (const k of [
        [-6, -1],
        [0, -5],
        [6, -1],
        [-2, 3],
      ])
        O(c, fx + k[0], fy + k[1], 4.4, '#f6b93b');
      O(c, fx, fy - 1, 2, '#d8432f');
    } else if (q.tp == 'caixote') {
      R(c, x - 18, FL - 20, 34, 22, 2, '#c79a5e');
      for (const k of [-11, 0, 11]) Ln(c, 1.4, '#8a6d3f', x - 1 + k, FL - 19, x - 1 + k, FL + 1);
      person(c, 'cida', x - 4, FL + 6, 0.98, { f: 1, sit: 1, gole: 'media', mood: 1, air: 1 });
    } else if (q.tp == 'pao') {
      person(c, 'joaquim', x, FL + 2, 0.98, { f: -1, mood: 1 });
      Pt(c, '#e8d3a6', ['M', x - 16, FL - 38, 'L', x - 4, FL - 38, 'L', x - 5, FL - 20, 'L', x - 15, FL - 20, 'Z']);
      for (const k of [-13, -8]) O(c, x + k, FL - 41, 3, '#d9a05c', 5);
    }
  }
}
// passar perto de alguém conhecido alegra o dia (uma vez por dia)
function encontro() {
  for (const q of cameos()) {
    const id = 'cm' + q.tp;
    if (Math.abs(q.x - S.x) < 58 && !S.done[id]) {
      S.done[id] = 1;
      gasta(0, 0, 5);
      toast(CAMT[q.tp], 4600, 'nota');
      // encontrar os hóspedes com o roteiro na mão faz o pedido da pousada andar
      if (q.tp.startsWith('tur_')) fato('tur');
      part('cor', q.x, FL - 96, 3, { c: '#f6b93b', s: 0.6 });
      return;
    }
  }
}
