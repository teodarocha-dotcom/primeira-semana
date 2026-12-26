/* Prosa: falar com as pessoas da cidade.
   Perto de alguém, o botão abre o que dizer: cumprimentar, puxar assunto, pedir. O Téo fala em balão,
   a pessoa responde em balão, e o mundo continua andando em volta. Nada de cartão por cima do cenário
   para um simples "bão?". */

/* ---------- balões de fala no cenário ---------- */
const BAL = [];
// de: 'eu' ou uma pessoa { k, x (número ou função), y, id }. o.t: atraso em segundos; o.fica: não some sozinho
function balao(de, s, o = {}) {
  const eu = de == 'eu',
    fx = eu ? () => S.x : typeof de.x == 'function' ? de.x : () => de.x,
    b = {
      eu,
      fx,
      id: eu ? 'eu' : de.id || de.k,
      k: eu ? 'teo' : de.k,
      y: eu ? -118 : (de.y ?? -118),
      s: mineires(String(s)),
      t0: T + (o.t || 0),
      d: 0,
      tom: eu ? 108 : (LOOK[de.k] && LOOK[de.k].tom) || 200,
      sc: S.sc,
    };
  b.d = o.fica ? 1e9 : 1.5 + b.s.length * 0.055;
  // uma fala por pessoa de cada vez: quem já estava falando se cala quando a fala nova entra
  for (const q of BAL) if (q.id == b.id && q.t0 <= b.t0) q.d = Math.min(q.d, Math.max(0.05, b.t0 - q.t0));
  BAL.push(b);
  return b;
}
// quanto tempo falta para todo mundo terminar de falar (para encadear a próxima fala)
const falando = () => BAL.reduce((m, b) => (b.d < 1e8 ? Math.max(m, b.t0 + b.d - T) : m), 0);
function calaTodos() {
  BAL.length = 0;
}
function quebra(s, w) {
  const L = [];
  let l = '';
  for (const q of s.split(' ')) {
    const t = l ? l + ' ' + q : q;
    if (l && c.measureText(t).width > w) {
      L.push(l);
      l = q;
    } else l = t;
  }
  if (l) L.push(l);
  return L;
}
// o murmúrio de quem fala, uma vez por balão
function vozBalao(b) {
  if (b.voz) return;
  b.voz = 1;
  const n = Math.min(5, 2 + (b.s.length >> 4));
  for (let j = 0; j < n; j++)
    setTimeout(() => snd(b.tom * (0.92 + Math.random() * 0.16), 0.05, 'triangle', 0.03), j * 72);
}
function drawBaloes() {
  if (!BAL.length) return;
  c.save();
  c.font = '700 10.6px Nunito,sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const postos = [];
  // do mais novo para o mais antigo: a fala nova fica perto de quem falou, a anterior sobe
  for (let i = BAL.length - 1; i >= 0; i--) {
    const b = BAL[i],
      a = T - b.t0;
    if (a > b.d || b.sc != S.sc) {
      BAL.splice(i, 1);
      continue;
    }
    if (a < 0) continue;
    if (!b.L) {
      b.L = quebra(b.s, 124);
      b.w = Math.max(30, ...b.L.map((l) => c.measureText(l).width)) + 18;
      b.h = b.L.length * 12.6 + 10;
    }
    vozBalao(b);
    const [px, py] = M3.leva(b.fx(), FL + b.y, b.eu ? 'eu' : b.k || 'eu'),
      x = cl(px, cam + b.w / 2 + 5, cam + vw - b.w / 2 - 5);
    // quem falou já saiu de vista: o balão não fica pendurado na borda
    if (!b.eu && (px < cam - 22 || px > cam + vw + 22)) continue;
    let y = Math.max(py - b.h, (M3.on ? 84 - KY : -1e4) / KZ),
      subiu = 0;
    for (const p of postos)
      if (Math.abs(p.x - x) < (p.w + b.w) / 2 + 4 && y < p.y + p.h + 4 && y + b.h > p.y - 4) {
        y = p.y - b.h - 5;
        subiu = 1;
      }
    postos.push({ x, y, w: b.w, h: b.h });
    const k = Math.min(1, a / 0.14),
      f = Math.min(1, (b.d - a) / 0.22),
      e = calm ? 1 : 0.72 + 0.28 * k * (2 - k);
    c.save();
    c.globalAlpha = Math.max(0, Math.min(k, f));
    c.translate(x, y + b.h);
    c.scale(e, e);
    c.translate(-x, -(y + b.h));
    R(c, x - b.w / 2 + 1, y + 2.6, b.w, b.h, 9, M3.on ? '#0d0a1455' : '#2b232030');
    c.fillStyle = b.eu ? (M3.on ? '#ffe3a1' : '#fff1c2') : M3.on ? '#fff6e6' : '#ffffff';
    c.strokeStyle = M3.on ? '#00000000' : '#2b2320';
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(x - b.w / 2, y, b.w, b.h, 9);
    c.fill();
    c.stroke();
    if (!subiu) {
      // rabicho apontando para quem fala
      const tx = cl(px, x - b.w / 2 + 12, x + b.w / 2 - 12),
        by = y + b.h - 0.8;
      c.beginPath();
      c.moveTo(tx - 5, by);
      c.lineTo(tx + cl(px - tx, -6, 6) * 0.5, by + 8.5);
      c.lineTo(tx + 5, by);
      c.fill();
      c.stroke();
      c.fillRect(tx - 4.2, by - 1.6, 8.4, 2.4);
    }
    c.fillStyle = '#2b2320';
    b.L.forEach((l, j) => c.fillText(l, x, y + 5 + 6.3 + j * 12.6));
    c.restore();
  }
  c.restore();
}

/* ---------- menu de escolhas, junto do botão de ação ---------- */
let MENU = null;
// ops: [{ t, f, fala: é o Téo falando, go: destaque, sub: linha miúda (preço, aviso) }]
function menu(ops, aoFechar) {
  fechaMenu();
  const el = $('esc');
  el.innerHTML =
    ops
      .map(
        (o, i) =>
          `<button class="${o.fala ? 'fl' : 'ac'}${o.go ? ' go' : ''}" data-i="${i}">${o.fala ? '“' + esc(mineires(o.t)) + '”' : esc(o.t)}${o.sub ? '<small>' + esc(o.sub) + '</small>' : ''}</button>`,
      )
      .join('') + '<button class="x" data-i="-1">Deixa pra lá</button>';
  el.hidden = false;
  $('pad').classList.add('esc');
  keys = {};
  P.alvo = null;
  MENU = { ops, x: S.x, sc: S.sc, aoFechar };
  el.querySelectorAll('button').forEach((b) => (b.onclick = () => escolhe(+b.dataset.i)));
}
function escolhe(i) {
  if (!MENU) return;
  const o = MENU.ops[i];
  click();
  vib(8);
  fechaMenu(o ? 1 : 0);
  if (o) o.f();
}
function fechaMenu(escolheu) {
  if (!MENU) return;
  const m = MENU;
  MENU = null;
  $('esc').hidden = true;
  $('esc').innerHTML = '';
  $('pad').classList.remove('esc');
  if (m.aoFechar) m.aoFechar(escolheu);
}
// o menu acompanha quem escolhe: andou, mudou de cena ou abriu outra coisa, ele se fecha
function menuTick() {
  if (MENU && (mode != 'walk' || P.r || S.sc != MENU.sc || Math.abs(S.x - MENU.x) > 24)) fechaMenu();
}

/* ---------- quem é quem ---------- */
// [como o Téo chama, como aparece no botão]
const VOC = {
    day: ['amor', 'a Day'],
    neide: ['Dona Neide', 'Dona Neide'],
    pedrinho: ['Pedrinho', 'o Pedrinho'],
    russo: ['Russo', 'o Russo'],
    lu: ['Lu', 'a Lu'],
    nair: ['Nair', 'a Nair'],
    iara: ['Iara', 'a Iara'],
    seu: ['Seu Arnaldo', 'Seu Arnaldo'],
    pipoq: ['', 'o pipoqueiro'],
    vovo: ['', 'o senhor do banco'],
    marta: ['Marta', 'a Marta'],
    ze: ['Zé', 'o Zé'],
    cris: ['Cris', 'a Cris'],
    vinci: ['Vinci', 'o Vinci'],
    sil: ['Sil', 'a Sil'],
    kaikin: ['Kaikin', 'o Kaikin'],
    anthrax: ['Anthrax', 'o Anthrax'],
    maryjene: ['Maryjene', 'a Maryjene'],
    musico: ['', 'o violeiro'],
    velhos: ['gente', 'a turma da mesa'],
    lurdes: ['Dona Lurdes', 'Dona Lurdes'],
    rafael: ['Rafael', 'o Rafael'],
    bia: ['Bia', 'a Bia'],
    marcos: ['Marcos', 'o Marcos'],
    joaquim: ['Seu Joaquim', 'Seu Joaquim'],
    dani: ['Dani', 'a Dani'],
    cida: ['Cida', 'a Cida'],
    mike: ['Mike', 'o Mike'],
  },
  // gente atendida: fora do CAPS, quem decide se cumprimenta é a pessoa. O Téo só acena
  PACI = new Set(['lurdes', 'rafael', 'bia', 'marcos', 'joaquim', 'dani', 'cida', 'wesley', 'caio', 'helo']),
  // encontros dentro do CAPS: convivência faz parte do serviço, ali a prosa é bem-vinda
  NOCAPS = new Set(['croche', 'roda', 'regador']);
function pes(k, x, o = {}) {
  const r = o.r || k,
    v = VOC[r] || ['', ''];
  return { k, x, r, id: o.id || r, n: v[0], art: v[1], y: o.y, anon: o.anon, pac: o.pac, q: o.q, cam: o.cam };
}
const tipoAnon = (k) =>
  k == 'kid' ? 'kid' : k.startsWith('recruta') ? 'recruta' : LOOK[k] && LOOK[k].velho ? 'idoso' : 'gente';
// quem anda pela cena (passantes com posição própria, que param quando alguém fala com eles)
function andantes() {
  return S.sc == 'street' ? gente : (typeof povo == 'object' && povo[S.sc]) || [];
}
// a pessoa mais próxima que não tem ponto fixo: passantes, conhecidos que aparecem, o senhor do banco
function gentePerto(lim) {
  let m = null,
    bd = lim;
  const ve = (p) => {
    const a = Math.abs(val(p.x) - S.x);
    if (a < bd) {
      bd = a;
      m = p;
    }
  };
  andantes().forEach((q, i) => {
    if (!q.a) return;
    if (q.k == 'nair') ve(pes('nair', () => q.x, { q, id: 'nairrua', cam: 'nairrua' }));
    else
      ve(pes(q.k, () => q.x, { id: 'an' + S.sc + i, anon: 1, r: tipoAnon(q.k), q, y: (q.s || 1) < 0.8 ? -80 : -118 }));
  });
  if (mikeOn()) ve(pesMike());
  if (S.sc != 'home')
    for (const q of cameos()) {
      const tp = q.tp;
      ve(
        pes(q.k, () => (cameos().find((z) => z.tp == tp) || q).x, {
          id: 'cm' + tp,
          r: q.k == 'p3' || q.anon ? 'gente' : q.k,
          anon: q.k == 'p3' || q.k == 'recruta' || !!q.anon,
          pac: PACI.has(q.k) && !NOCAPS.has(tp),
          cam: tp,
          y: tp == 'ler' || tp == 'caixote' ? -98 : -118,
        }),
      );
    }
  if (S.sc == 'praca' && S.t > 450 && S.t < 1085 && !chuva()) ve(pes('vovo', 733 + PRC, { y: -100 }));
  return m;
}
// o ponto de ação que representa uma pessoa solta na cena
function pontoGente(p) {
  // logo depois do oi, com o passante ainda parado, dá para emendar uma prosa
  const emenda = p.anon && P.oiq && P.oiq.p.id == p.id && T < P.oiq.t && papoDe(p);
  return {
    x: val(p.x),
    l: p.pac ? 'Acenar para ' + p.art : emenda ? 'Puxar prosa' : p.anon ? 'Dar oi' : 'Falar com ' + p.art,
    h: p.y != null ? p.y - 14 : -132,
    p,
    solto: 1,
    f: emenda
      ? () => papo(p)
      : p.anon || p.pac
        ? () => chega(p, () => oi(p))
        : // alguns encontros têm o que fazer além da conversa (dançar com a Day no Queens)
          () =>
            falar(
              { x: val(p.x), p, solto: 1 },
              p,
              p.k == 'mike'
                ? [{ x: val(p.x), ops: opsMike }]
                : CAMOPS[p.cam]
                  ? [{ x: val(p.x), ops: CAMOPS[p.cam] }]
                  : [],
            ),
  };
}
const CAMOPS = {
  dayqueens: () => [{ t: 'Dançar essa com a Day', f: () => dancaDay() }],
};
// todas as ações ativas no mesmo ponto (pedido de missão, convite, o balcão): viram escolhas do mesmo menu
function juntoDe(s) {
  // quem anda pela casa (a Pipoca) não entra no menu dos outros: com ela, ganha quem está mais perto
  if (s.solto || s.m || s.x == null || s.so) return [];
  const L = SC[S.sc].spots,
    // nas paradas da estrada a lista nasce de novo a cada leitura: ali o mesmo ponto se reconhece pelo nome e pelo lugar
    eu = L.includes(s) ? (q) => q == s : (q) => q.l == s.l && q.x == s.x;
  return L.filter((q) => !eu(q) && !q.so && (!q.if || q.if()) && Math.abs(q.x - s.x) < 22);
}
const pessoaDoPonto = (s) => {
  const k =
    s.p || (s.mis && typeof MIS != 'undefined' && s.l.startsWith('Falar com') && MIS.find((m) => m.id == s.mis)?.de);
  return !k ? null : typeof k == 'object' ? k : VOC[k] ? pes(k, s.px ?? s.x, { y: s.py }) : null;
};
// usar um ponto: coisa sem ninguém, vai direto; gente ou mais de uma ação no lugar, abre as escolhas
function usa(s) {
  if (MENU) return fechaMenu();
  // gente solta na cena já sabe o que fazer: passante ganha um oi direto, conhecido abre as escolhas
  if (s.solto || s.m || s.x == null) return s.f();
  const mais = juntoDe(s),
    p = pessoaDoPonto(s) || mais.map(pessoaDoPonto).find(Boolean);
  if (!p && !mais.length) return s.f();
  falar(s, p, mais);
}
// o rótulo do botão para um ponto, já sabendo se ali tem alguém ou mais de uma coisa a fazer
function rotulo(s) {
  if (s.solto || s.m || s.x == null) return s.l;
  const mais = juntoDe(s),
    p = pessoaDoPonto(s) || mais.map(pessoaDoPonto).find(Boolean);
  return p ? 'Falar com ' + p.art : mais.length ? s.l + '…' : s.l;
}

/* ---------- o que se diz ---------- */
let RODA = 0;
const gira = (L) => L[RODA++ % L.length],
  periodo = () => (S.t < 720 ? 0 : S.t < 1080 ? 1 : 2);
function oiTeo(p, ja) {
  const n = p.n,
    t = periodo();
  if (p.r == 'day') return dayOi(p)[ja ? 2 : 0];
  if (p.pac) return n ? 'Opa, ' + n + '.' : 'Opa.';
  if (p.r == 'kid') return ja ? 'Tchau, campeão!' : 'E aí, campeão!';
  if (ja)
    return n ? gira([`Inté, ${n}!`, `Fica com Deus, ${n}.`, `Bom serviço, ${n}!`]) : gira(['Inté!', 'Fica com Deus!']);
  if (p.r == 'velhos') return ['Dia, gente!', 'Tarde, gente!', 'Noite, gente!'][t];
  return n
    ? gira(
        [
          [`Dia, ${n}! Bão?`, `Bom dia, ${n}!`, `Ô, ${n}! Bão?`],
          [`Tarde, ${n}! Bão?`, `Opa, ${n}! Firme?`, `Boa tarde, ${n}!`],
          [`Noite, ${n}! Bão?`, `Opa, ${n}! Tudo jóia?`, `Boa noite, ${n}!`],
        ][t],
      )
    : gira(
        [
          ['Dia!', 'Bom dia! Bão?', 'Opa, bom dia!'],
          ['Tarde!', 'Opa! Bão?', 'Boa tarde!'],
          ['Noite!', 'Opa! Bão?', 'Boa noite!'],
        ][t],
      );
}
// a cidade vai se acostumando com ele: de "moço" a "doutor", de "doutor" a "Téo"
const chegado = () => ((S.oi._ || 0) < 8 ? 0 : (S.oi._ || 0) < 30 ? 1 : 2);
const ANON = {
  gente: [
    [
      ['Dia.', 'Bom dia, moço.', 'Dia! Bão?'],
      ['Tarde.', 'Opa. Tarde, moço.', 'Tarde! Bão?'],
      ['Noite.', 'Boa noite, moço.', 'Noite! Bão?'],
    ],
    [
      ['Dia, doutor! Bão?', 'Ô, o moço do CAPS! Bão também.', 'Bão, graças a Deus. E o senhor?'],
      ['Tarde, doutor!', 'Opa! Bão demais. E o senhor?', 'Firme, doutor. Na luta.'],
      ['Noite, doutor!', 'Bão! Indo pra casa, graças a Deus.', 'Opa, doutor! Vai com Deus.'],
    ],
    [
      ['Ô, Téo! Bão demais, sô!', 'Dia, Téo! E a Day, tá boa?', 'Fala, Téo! Firme e forte.'],
      [
        'Ô, Téo! Cê num cansa de andar, não?',
        'Tarde, Téo! Bão demais da conta.',
        'Fala, Téo! Passa lá em casa pra um café.',
      ],
      ['Noite, Téo! Juízo, hein?', 'Ô, Téo! Vai pro Russo? Guarda um torresmo.', 'Bão demais, Téo. Inté amanhã!'],
    ],
  ],
  idoso: [
    ['Bão, meu filho.', 'Deus te abençoe, moço.', 'Bão, graças a Deus.'],
    ['Ô, doutor! Bão, só as juntas que reclamam.', 'Deus te abençoe, doutor.', 'Bão! Devagar e sempre.'],
    ['Ô, Téo, meu filho! Vai com Deus.', 'Bão demais. Fala pra Day que eu mandei um abraço.', 'Deus te abençoe, Téo.'],
  ],
  kid: ['Oi, tio!', 'Oi! Cê é o tio da motinha, né?', 'Oi, tio! Cê viu a Pipoca hoje?'],
  recruta: ['Senhor!', 'Com licença, senhor, que eu tô atrasado pra formatura.', 'Boa, senhor! Bom serviço.'],
  tchau: ['Vai com Deus!', 'Inté!', 'Vai pela sombra!', 'Deus te acompanhe.'],
};
const GENTE = {
  neide: {
    oi: [
      'Ô, meu filho! A fornada tá saindo.',
      'Bão, graças a Deus! E a Day, tá boa?',
      'Ô, doutor! Todo dia aqui, hein? Gosto assim.',
      'Guardei um pão de queijo pro senhor.',
    ],
    chama: ['Vamo chegar, doutor!', 'Ô, meu filho! Entra, que o café tá fresco.'],
    tchau: ['Vai com Deus, meu filho.', 'Inté amanhã! Juízo.'],
    ab: 'E as novidades, Dona Neide?',
    papo: [
      [
        'Meu marido diz que pão de queijo bom é o da mãe dele. Trinta anos de casada e eu ainda escuto isso.',
        ['O da senhora é o melhor da cidade.', 'Fala alto, doutor, que ele tá ali no forno!'],
        ['E o que a senhora responde?', 'Respondo com a fornada. Ele come quatro e fica quieto.'],
      ],
      [
        'O senhor, que entende de cabeça: é normal conversar com a massa do pão?',
        ['Normal. E ela responde?', 'Responde crescendo, uai. Hoje ela tá de bom humor.'],
        ['Se o pão sai bão, tá certo.', 'Então tá certo demais. Sai bão todo dia.'],
      ],
      [
        'Abri essa padaria com o dinheiro do enxoval. Minha mãe quase morreu.',
        ['E valeu a pena?', 'Valeu. Lençol a gente compra depois. Freguês bão, não.'],
        ['Coragem da senhora.', 'Coragem nada, era vontade de trabalhar. Dá no mesmo.'],
        'Faz tempo que a senhora tem a padaria?',
      ],
    ],
  },
  pedrinho: {
    oi: [
      'Fala, sô! A xícara verde já tá separada.',
      'Bão demais! Pode sentar, a casa é sua.',
      'Ô, Téo! Bão demais. E a Day, tá boa?',
    ],
    chama: ['Ô, Téo! Vamo chegar.'],
    tchau: ['Inté, sô! Amanhã tem coado novo.', 'Vai com Deus, Téo.'],
    ab: 'E o movimento, Pedrinho?',
    papo: [
      [
        'Esse prédio era armazém do meu avô. As quatro portas são do tempo dele. Eu só troquei o cadeado.',
        ['Por isso o café tem gosto de casa.', 'É o que eu falo! A máquina é nova, mas a parede ensina.'],
        ['Nunca pensou em reformar?', 'Reformar pra quê? Os velhos ali iam estranhar e parar de vir.'],
        'Esse prédio é antigo, hein, Pedrinho?',
      ],
      [
        'Os velhos da mesa dois discutem o mesmo gol desde 1977. Ninguém cede.',
        ['E quem tem razão?', 'Nenhum dos dois tava no jogo. Mas num conta pra eles.'],
        ['Isso é que é amizade.', 'É. Se um concordar, acaba o assunto e acaba a mesa.'],
      ],
    ],
  },
  russo: {
    oi: [
      'Ô, doutor! Bão? Senta aí, que aqui ninguém tem pressa.',
      'Firme, doutor. O torresmo também.',
      'Bão! A gelada tá no ponto. O juízo é com o senhor.',
    ],
    chama: ['Ô, doutor! Vamo chegar!'],
    tchau: ['Vai com Deus, doutor. A conta eu anoto.', 'Inté! Volta, que boteco vazio dá azar.'],
    ab: 'E a vida, Russo?',
    papo: [
      [
        'Me chamam de Russo desde menino, por causa do cabelo. Hoje nem cabelo tem, mas o nome ficou.',
        ['Nome bão fica.', 'Fica. Igual conta pendurada.'],
        ['E o nome de verdade?', 'Esse só minha mãe e o cartório sabem. E vai continuar assim.'],
        'Por que te chamam de Russo?',
      ],
      [
        'Boteco é igual consultório: o povo chega falando do tempo e sai falando da vida.',
        ['E o senhor cobra a consulta?', 'Cobro a cerveja. O conselho vai de tira-gosto.'],
        ['A gente devia trocar figurinha.', 'Uai, vamos. Eu te ensino a tirar chope, cê me ensina a ficar calado.'],
      ],
    ],
  },
  lu: {
    oi: [
      'E aí, Téo! Chegou coisa boa ontem.',
      'Opa! Bão? Hoje a cabine tá livre.',
      'Fala, Téo! Veio garimpar ou só prosear?',
      'Bão! E anota aí: guitarra boa é a que incomoda um pouquinho.',
    ],
    chama: ['Ô, Téo! Chega mais.'],
    tchau: [
      'Falou, Téo! Sábado tem palco aberto no Queens.',
      'Inté! Volta com tempo, que disco não se escolhe correndo.',
    ],
    ab: 'E a loja, Lu?',
    papo: [
      [
        'Todo mundo fala que vinil morreu. Aí vem menino de quinze anos pedir rock pesado. Morreu nada.',
        ['Rock não morre, muda de dono.', 'Isso! Vou escrever na parede. Com crédito pra você.'],
        ['E você vende pro menino?', 'Vendo e ainda empresto a agulha. Tem que criar a freguesia.'],
      ],
      [
        'Se você fosse um disco, era lado A ou lado B?',
        ['Lado B. As melhores ficam escondidas.', 'Sabia! Por isso a loja tem esse nome.'],
        ['Lado A. Gosto de começar com tudo.', 'Hum. Então hoje cê leva um lado B, pra equilibrar.'],
      ],
      [
        'Doutor, disco cura?',
        ['Curar não cura. Mas acompanha.', 'Então é igual você. Só que gira mais.'],
        ['Depende do disco.', 'Resposta de quem entende. Esse aí da vitrine, então, é remédio controlado.'],
      ],
    ],
  },
  nair: {
    oi: [
      'Ô, doutor! A porta tá aberta, e o café também.',
      'Bão, doutor. Hoje o movimento tá manso.',
      'Bão, graças a Deus! Qualquer coisa, é só chamar.',
    ],
    chama: ['Ô, doutor! Vamo chegar.'],
    tchau: ['Vai com Deus, doutor. Descansa.', 'Inté amanhã, doutor!'],
    ab: 'Faz tempo que cê tá aqui, Nair?',
    papo: [
      [
        'Faz dezoito anos que eu abro essa porta. Já vi gente entrar carregada e sair cantando.',
        ['E o que faz a diferença?', 'Ser chamado pelo nome. Remédio ajuda, mas o nome vem primeiro.'],
        ['A senhora devia dar aula.', 'Eu dou, uai. Todo dia, pra doutor novo.'],
      ],
      [
        'O senhor repara: quem chega aqui a primeira vez olha pro chão. Eu ofereço café pra pessoa levantar a cabeça.',
        ['Vou começar a reparar.', 'Repara. Tem muito prontuário que começa na minha garrafa térmica.'],
        ['Então o acolhimento começa com você.', 'Começa na porta, doutor. Sempre começou.'],
        'Como cê recebe quem chega pela primeira vez?',
      ],
    ],
  },
  iara: {
    oi: [
      'Oi, Téo. Tudo certo? Se apertar, me chama.',
      'Bão. Tô entre uma reunião e outra, mas pra você eu tenho cinco minutos.',
      'Opa, Téo! Cê tá com cara de quem precisa de um café.',
    ],
    tchau: ['Vai lá. E descansa, viu?', 'Inté, Téo. Bom trabalho hoje.'],
    ab: 'Iara, como foi seu começo aqui?',
    papo: [
      [
        'No meu primeiro ano eu queria salvar todo mundo. No segundo, descobri que ninguém tinha pedido.',
        ['E no terceiro?', 'No terceiro eu aprendi a perguntar o que a pessoa queria. Demorou, mas chegou.'],
        ['Tô no primeiro ano, então.', 'Tá. E tá indo bem. Só não corre.'],
      ],
      [
        'Cê tá conseguindo descansar? Psicólogo cansado escuta pela metade.',
        ['Tô tentando. Café e rock ajudam.', 'Ajudam. Mas sono ajuda mais. Recado dado.'],
        ['Nem sempre.', 'Então a gente põe isso na supervisão. Cuidar de quem cuida também é serviço.'],
        'Iara, tem um minuto?',
      ],
    ],
  },
  seu: {
    oi: [
      'Ô, doutor! O óleo tá novo, pode confiar.',
      'Bão! Hoje tem de queijo e de carne. De vento, nunca.',
      'Ô, doutor! Vai um? O primeiro do dia dá sorte.',
    ],
    chama: ['Ô, doutor! Pastel quentinho!'],
    tchau: ['Vai com Deus, doutor!', 'Inté! Amanhã a massa é nova.'],
    ab: 'Faz tempo que o senhor tá nesse ponto?',
    papo: [
      [
        'Trinta e dois anos nesse ponto. Já fritei pastel pra três gerações da mesma família.',
        ['E a receita mudou?', 'Mudou nada. Quem muda é o freguês: nasce, cresce e volta com o filho.'],
        ['O senhor é patrimônio da praça.', 'Patrimônio é o bronze ali. Eu sou só o cheiro.'],
      ],
      [
        'Dizem que pastel de rua não se pergunta do que é. O meu pode perguntar.',
        ['Então, do que é o de carne?', 'De carne, uai! Moída na hora. Ó a máquina ali.'],
        ['Eu confio de olho fechado.', 'Pode confiar de olho aberto também, que é mais bonito.'],
        'E o pastel de hoje, Seu Arnaldo?',
      ],
    ],
  },
  pipoq: {
    oi: ['Opa! Doce ou salgada?', 'Bão! A pipoca tá estalando.', 'Opa! Hoje o milho tá bão demais.'],
    tchau: ['Vai com Deus, moço!', 'Inté! Amanhã tem mais milho.'],
    ab: 'E esses pombos, hein?',
    papo: [
      [
        'Pombo aqui já conhece meu horário. Chega antes de mim.',
        ['Eles têm relógio?', 'Têm é fome. Fome marca hora melhor que o sino.'],
        ['E o senhor dá pipoca pra eles?', 'Dou o piruá. Da boa eles num ganham, senão viram sócio.'],
      ],
    ],
  },
  vovo: {
    oi: [
      'Bão, meu filho. E o senhor?',
      'Bão. Tô aqui lendo e vigiando a praça.',
      'Opa. Senta, se quiser. O banco é da prefeitura.',
    ],
    tchau: ['Vai com Deus, meu filho.', 'Inté. A praça fica.'],
    ab: 'O livro tá bão?',
    papo: [
      [
        'Já li esse livro três vezes. O final não muda, mas eu mudo.',
        ['Bonito isso.', 'Bonito é a praça na hora que o sino bate. Repara.'],
        ['E vale a quarta vez?', 'Vale. Livro bão é igual banco de praça: cada dia senta de um jeito.'],
      ],
    ],
  },
  marta: {
    oi: [
      'Opa! Pode entrar, a visita é de graça.',
      'Bão! Hoje cê é o terceiro visitante. Recorde da semana.',
      'Oi, Téo! Assina o livro, que eu preciso de número pra prefeitura.',
    ],
    tchau: ['Volta sempre! E traz gente.', 'Inté, Téo!'],
    ab: 'Vem muita gente aqui, Marta?',
    papo: [
      [
        'O povo passa na porta e não entra. Acha que cultura é coisa de quem tem tempo.',
        ['E se a cultura fosse lá pra praça?', 'Uai... exposição na rua? Guarda essa ideia, que eu vou cobrar.'],
        ['Eu entro sempre que passo.', 'E eu anoto. Você já é quase sócio.'],
      ],
    ],
  },
  ze: {
    oi: [
      'Ô, doutor! Senta aí, que tá faltando um.',
      'Bão! Hoje eu tô ganhando. Num pergunta pro Russo.',
      'Fala, doutor! Sabe jogar ou só sabe escutar?',
    ],
    tchau: ['Vai com Deus, doutor. A pedra te espera.', 'Inté!'],
    ab: 'E o jogo, Zé?',
    papo: [
      [
        'Dominó é igual a vida: a pedra que cê guarda demais é a que te trava.',
        ['Vou anotar essa.', 'Anota e põe meu nome. “Zé, filósofo de boteco.”'],
        ['E qual pedra o senhor guarda?', 'A carroça de sena. E toda vez ela me trava.'],
      ],
    ],
  },
  cris: {
    oi: [
      'E aí, Téo! Sexta tem show, hein?',
      'Opa! Bão? O som tá testado.',
      'Fala! Hoje o palco tá aberto, se tiver coragem.',
    ],
    tchau: ['Falou, Téo! Vai devagar nessa motinha.', 'Inté! Sexta eu guardo seu lugar na grade.'],
    ab: 'E o Queens, Cris?',
    papo: [
      [
        'Abri o Queens pra ter onde tocar. Hoje eu só carrego caixa de som.',
        ['Sente falta do palco?', 'Sinto. Mas ver a molecada tocando paga o aluguel da alma.'],
        ['Um dia a gente toca junto.', 'Fechado. Cê traz a guitarra, eu trago a vergonha.'],
      ],
    ],
  },
  // o Mike fala como quem está em operação. A operação é sempre comida
  mike: {
    oi: [
      'Opa, cidadão! Tá com fome ou é só patrulha?',
      'Fala, doutor! Área limpa e coxinha quente.',
      'Téo na escuta? Mike na linha!',
    ],
    tchau: ['Positivo e operante! Fui.', 'Câmbio, desligo. E come direito, hein?'],
    ab: 'Pra que tanto bolso, Mike?',
    papo: [
      [
        'Ketchup no peito, maionese no cinto, guardanapo na perna. No rádio só entra pedido.',
        [
          'E esse colete segura o quê?',
          'Segura vento, chuva e respingo de molho. Já salvou a minha camisa umas nove vezes.',
        ],
        ['Todo esse preparo pra um lanche?', 'Lanche frio é falha operacional, doutor.'],
      ],
      [
        'Sem esses óculos eu não vejo nem a moto. Com eles, eu vejo a fome da pessoa de longe.',
        ['E a minha, dá pra ver?', 'Coxinha. Acertei? Eu sempre acerto, porque é sempre coxinha.'],
        ['Já errou o endereço?', 'Uma vez. Entreguei dezoito marmitas num casamento. Viraram o prato principal.'],
        'Enxerga bem com isso, Mike?',
      ],
      [
        'O povo vê a farda e endireita a coluna. Aí eu chego perto e pergunto: é daqui o x-bacon?',
        ['E a cara deles?', 'De alívio! Gente aliviada dá gorjeta melhor.'],
        ['Nunca pensou numa roupa mais leve?', 'E os sachês, eu ponho onde?'],
        'O pessoal te confunde com polícia?',
      ],
      [
        'Eu conheço todo mundo desta cidade pela janela e pelo que pede numa sexta à noite.',
        ['E o que isso diz da gente?', 'Que ninguém pede salada na sexta. O doutor que me explique.'],
        ['Cansa, tanta entrega?', 'Cansa a moto. Eu buzino, o povo acena, e eu recarrego.'],
        'Conhece a cidade inteira, né?',
      ],
    ],
  },
  // o Kaikin também é psicólogo recém-formado e acabou de alugar uma sala por hora. Fora dela, é o caçula da turma em
  // espírito: topa tudo, e para convite de festa só tem uma resposta
  kaikin: {
    oi: [
      'Téééo! Meu colega de profissão!',
      'Téééo! Chegou quem faltava!',
      'E aí, doutor do rock! A Mary deixou eu ficar até mais tarde hoje.',
      'Opa, Téo! Hoje eu tô imbatível na sinuca. A Mary diz que não, mas ela não entende de sinuca.',
    ],
    tchau: ['Falou, Téo! Se tiver festa, me chama, hein?', 'Vai lá! E avisa quando tiver festa.'],
    chama: ['Eeeeeee! O Téo chegou!', 'Téééo! Vem cá, que hoje eu tô ganhando!'],
    ab: 'E essa camisa xadrez, nunca vai vestir?',
    papo: [
      [
        'Aluguei a sala, Téo! Por hora. Tem uma poltrona, uma planta e eu. A planta parece mais formada que eu.',
        ['Bem-vindo ao time, colega.', 'Eeeeeee! Colega! Fala de novo.'],
        ['Deu frio na barriga?', 'Deu. A Mary falou pra respirar fundo. Falei: amor, essa fala é minha.'],
        'E o consultório, colega?',
      ],
      [
        'Difícil mesmo é não dar conselho. Eu mordo a língua a sessão inteira.',
        ['Troca o conselho por uma pergunta.', 'Boa! Vou anotar. Onde tá minha caneta? Mary!'],
        ['Eu também mordo.', 'Então é normal? Ufa. Achei que era defeito de fábrica.'],
        'Como tá sendo atender, Kaikin?',
      ],
      [
        'Lá dentro eu não grito nem uma vez. Cinquenta minutos calado, só escutando. Aí eu saio na rua e…',
        ['E?', 'Eeeeeeeeeee!'],
        ['Isso se chama pausa entre sessões.', 'A supervisora chama de “Kaikin, por favor”.'],
        'E na sessão, você grita também?',
      ],
      [
        'A Mary que amarra. Diz que, se eu levar na mão, eu perco, e, se eu vestir, eu sujo.',
        ['E se esfriar?', 'Aí ela desamarra e me veste. Eu só levanto os braços.'],
        ['Ela cuida bem de você.', 'Cuida. Ontem cortou meu pastel no meio, pra esfriar.'],
      ],
      [
        'Três acordes resolvem a vida, Téo. O resto é solo de quem quer aparecer.',
        ['E terapia resolve o quê?', 'Resolve o que os três acordes deixaram desafinado.'],
        ['Fala isso pro Anthrax.', 'Já falei. Ele disse que nada tem solução e pediu outra cerveja.'],
      ],
      [
        'Festa boa é a que ainda não acabou. A segunda melhor é a próxima.',
        ['Você vai em todas?', 'Em todas que a Mary deixa. E em duas que ela não soube.'],
        ['E se não te chamarem?', 'Eu grito “eeeeeee” do mesmo jeito. Vai que é comigo.'],
      ],
    ],
  },
  vinci: {
    oi: [
      'Ô, vizinho! Chega mais, que o portão está aberto.',
      'Bom dia, Téo! A casa é sua.',
      'Olha o doutor aí. Veio pelo café ou pela Maya?',
    ],
    tchau: ['Vai pela sombra, vizinho. E volta.', 'Até mais, Téo. Um abraço na Day.'],
    ab: 'Como anda a pousada, Vinci?',
    papo: [
      [
        'Chalé cheio no fim de semana, sossego na terça. Pousada é igual maré, só que em Minas.',
        ['E na terça, faz o quê?', 'Conserto o que o fim de semana pediu. Sempre tem uma torneira.'],
        ['Vem gente de longe?', 'Vem. Chega pela estrada, pergunta do Rei e fica pelo café da Sil.'],
      ],
      [
        'Quem recebe o hóspede aqui é a Maya. Eu só entrego a chave.',
        ['Ela é magra assim mesmo?', 'Come bem e corre o quintal o dia inteiro. É magra de feliz.'],
        ['E ela gosta de visita?', 'Gosta. Segue a pessoa até a porta do chalé e ainda confere se entrou.'],
      ],
      [
        'A primavera branca dá o nome da casa. Quem cuida é a Sil; eu só levo a fama.',
        ['Dá trabalho?', 'Dá flor o ano inteiro e folha no chão o ano inteiro. Vassoura aqui não descansa.'],
        ['Ficou bonito o quintal.', 'Pedra São Tomé, telha de barro e sombra. O resto a gente inventa.'],
      ],
    ],
  },
  sil: {
    oi: [
      'Oi, Téo! Já tomou café hoje?',
      'Entra, entra. A Maya já avisou que você estava chegando.',
      'Olha quem veio! Fica um pouco.',
    ],
    tchau: ['Vai com Deus. Manda um beijo para a Day.', 'Tchau, meu bem. Aparece mais.'],
    ab: 'Qual é o segredo do café da manhã, Sil?',
    papo: [
      [
        'Segredo nenhum: bolo feito cedo, queijo de perto e café passado na hora. O resto é conversa.',
        ['E o bolo de hoje?', 'Fubá. Amanhã eu ainda não sei, depende do que eu sonhar.'],
        ['É por isso que elogiam tanto.', 'Elogiam o café e esquecem do chuveiro quente. Mas eu não reclamo.'],
      ],
      [
        'Hóspede chega cansado da estrada e sai sabendo onde tem pão de queijo, onde tem rock e onde mora o psicólogo.',
        ['Você me indica?', 'Indico. Falo que é o vizinho de óculos preto, o da motinha.'],
        ['E onde tem rock?', 'No Queens, uai. Eu mando e depois pergunto se gostaram.'],
      ],
      [
        'Pousada pequena é assim: a gente lembra do nome de todo mundo e de como cada um toma o café.',
        ['E como eu tomo o meu?', 'Sentado, sem pressa e com um livro. Já reparei.'],
        ['Isso é quase a minha profissão.', 'Então a gente é colega. Só que eu sirvo bolo junto.'],
      ],
    ],
  },
  // o Anthrax é rabugento e pessimista: vem toda noite para reclamar de perto
  anthrax: {
    oi: [
      'Ah, é você. Senta. Não vai melhorar, mas senta.',
      'Olha o doutor aí. Bão? Eu não, mas obrigado por perguntar.',
      'Fala, Téo. A cerveja tá quente, o som tá alto e amanhã chove.',
    ],
    tchau: [
      'Vai com Deus e com capacete. O asfalto dessa cidade não ajuda.',
      'Falou. Se chover, não diga que eu não avisei.',
    ],
    chama: ['Ah, você veio. Então senta.', 'Olha quem resolveu aparecer. Atrasado.'],
    ab: 'Qual foi o melhor show da sua vida, Anthrax?',
    papo: [
      [
        'Dois psicólogos na mesma mesa. Venho aqui pra beber e saio me sentindo observado.',
        ['A gente tá de folga.', 'Vocês tiram folga de escutar? Sorte de vocês. Eu não tiro de reclamar.'],
        ['Quer marcar um horário?', 'Com quem? Com o que acha tudo ótimo ou com o que pergunta como eu me senti?'],
        'Que cara é essa, Anthrax?',
      ],
      [
        'Nenhum. Mas teve um, em 1989, que foi o menos ruim.',
        ['O que teve de bom?', 'Chovia, o som falhou e eu perdi um sapato. De lá pra cá, só piorou.'],
        ['E os shows daqui?', 'Barulho com boa vontade. Eu venho pra reclamar de perto.'],
      ],
      [
        'Cabelo comprido dá trabalho, Téo. Careca dá mais. Não tem saída.',
        ['Nunca pensou em cortar?', 'Pensei em 1997. Ia ficar ruim também.'],
        ['O grisalho ficou bom.', 'Ficou velho. Bom é outra coisa, e acabou faz tempo.'],
      ],
      [
        'Você é psicólogo. Me explica por que todo mundo aqui é tão animado.',
        ['É ruim ser animado?', 'É suspeito. Gente animada vive convidando a gente pra alguma coisa.'],
        ['Mas você vem toda noite.', 'Venho guardar o lugar. Alguém tem que desconfiar por todos.'],
      ],
    ],
  },
  // a Maryjene namora o Kaikin e cuida dele como cuida dos gatos: com horário, casaco e paciência
  maryjene: {
    oi: [
      'Téo! Fala baixo, que o Fuzz acabou de dormir. E o Kaikin, quase.',
      'Oi, Téo! Os três mandaram miau. O Kaikin mandou “eeeeeee”.',
      'Chegou o doutor! Senta. Kaikin, dá lugar pro Téo e tira o cotovelo da mesa.',
    ],
    tchau: [
      'Tchau, Téo! Dá um beijo na Day e um biscoito na Pipoca.',
      'Vai lá! Kaikin, dá tchau pro Téo. Com a mão, amor, não com o taco.',
    ],
    chama: ['Téo! Senta com a gente. Kaikin, dá espaço.', 'Téo! Guardei sua banqueta. O Fuzz tentou pegar.'],
    ab: 'Como é que você dá conta de três gatos e um Kaikin?',
    papo: [
      [
        'Na sala dele o Kaikin é outro, sabia? Escuta quietinho, com a mão no joelho. Tenho um orgulho que nem cabe.',
        ['Já falou isso pra ele?', 'Falei. Ele gritou. Os gatos sumiram por duas horas.'],
        ['Ele vai ser um bom psicólogo.', 'Já é. Só esquece o casaco.'],
        'E o Kaikin, tá gostando de atender?',
      ],
      [
        'Gato é fácil: come, dorme e some. O Kaikin é que precisa de horário.',
        ['Horário de quê?', 'De comer, de dormir e de parar de gritar “eeeeeee” na janela.'],
        ['E ele obedece?', 'Obedece. Reclama igual criança, mas obedece.'],
      ],
      [
        'A Cris deixa os gatos entrarem. Diz que são o único público que não pede música.',
        ['E o Kaikin?', 'O Kaikin pede. Todas. Eu falo: amor, escolhe uma só.'],
        [
          'Eles gostam de rock?',
          'O Riff dorme no bumbo. O Dó Maior some em solo de guitarra. O Fuzz julga todo mundo.',
        ],
      ],
      [
        'Com os quatro é igual: porta aberta, tigela cheia e fingir que não ligou.',
        ['Funciona?', 'Com gato, sempre. Com o Kaikin, só se tiver sobremesa.'],
        ['Você daria uma boa terapeuta.', 'Eu cobraria em ração. E em paciência.'],
      ],
    ],
  },
  musico: {
    oi: [
      'Opa! Senta e escuta uma.',
      'Bão! Hoje a viola acordou afinada.',
      'Fala, moço! Pedido é dois reais. Elogio é de graça.',
    ],
    tchau: ['Vai com Deus! Leva o riff.', 'Inté, moço.'],
    ab: 'Isso aí é blues ou é moda de viola?',
    papo: [
      [
        'É a mesma coisa, moço: saudade com outro sotaque.',
        ['Toca uma que misture as duas?', 'Tô tentando faz vinte anos. Hoje sai.'],
        ['Nunca tinha pensado nisso.', 'Pensa não. Escuta.'],
      ],
    ],
  },
  velhos: {
    oi: ['Ô, doutor!', 'Ô, o moço do CAPS! Senta aí.', 'Opa! Cê torce pra quem?'],
    tchau: ['Vai com Deus, doutor!', 'Inté! Amanhã a gente continua a discussão.'],
  },
  // gente do CAPS na convivência: ali a prosa é bem-vinda (o que dizem ao oi está em CAMFALA)
  lurdes: {
    ab: 'Tá ficando bonito, Dona Lurdes.',
    papo: [
      [
        'É pra neta. Ela ainda não sabe que vai ganhar.',
        ['Vai adorar.', 'Vai. E se não adorar, eu faço outro. Tempo eu tenho.'],
        ['Qual é a cor preferida dela?', 'Amarelo. Igualzinho à avó.'],
      ],
    ],
  },
  rafael: {
    ab: 'Precisa de ajuda aí, Rafael?',
    papo: [
      [
        'Precisa não. Mas ó: o tambor grande tá com o couro frouxo.',
        ['A gente estica antes da roda.', 'Fechou. Eu seguro, cê aperta.'],
        ['Você entende disso, hein?', 'Entendo de bagunça organizada. É quase a mesma coisa.'],
      ],
    ],
  },
  joaquim: {
    ab: 'O que tá nascendo aí, Seu Joaquim?',
    papo: [
      [
        'Couve. Couve não tem pressa nem vaidade. Por isso dá certo.',
        ['Dá pra aprender com couve, então.', 'Dá. Eu aprendi tarde, mas aprendi.'],
        ['E o senhor tem pressa?', 'Tinha. Agora eu tenho canteiro.'],
      ],
    ],
  },
  // prosa de calçada, com quem ele nem sabe o nome. O quarto item, quando existe, diz quando cabe:
  // { so: 'chave' } acontece uma vez só; { se: () => ... } depende do dia, da hora ou do tempo
  gente: {
    ab: 'E aí, tudo em paz?',
    papo: [
      [
        'Será que chove hoje, moço? Tem roupa minha no varal.',
        ['Tá com cara de chuva.', 'Então vou recolher. Deus te pague!'],
        ['Acho que firma.', 'Deus te ouça, que eu num tô com vontade de correr.'],
        { se: () => !chuva() },
      ],
      [
        'Cê é o psicólogo novo do CAPS, né? Minha cunhada comentou.',
        ['Sou eu mesmo.', 'Pois seja bem-vindo. Aqui todo mundo se conhece, viu?'],
        ['A notícia corre, hein?', 'Uai, cidade pequena é assim: a notícia chega antes da gente.'],
        { so: 'novo', se: () => S.day < 14 },
      ],
      [
        'Essa sua motinha num faz barulho nenhum. Quase me mata de susto ontem.',
        ['É elétrica. Eu aviso da próxima vez.', 'Dá um “ô de casa” que eu escuto.'],
        ['Desculpa o susto!', 'Que nada. Susto de novidade é bão.'],
        { so: 'moto', se: () => S.day > 0 },
      ],
      [
        'Ê chuvinha... Boa pra planta, ruim pra quem anda de moto.',
        ['Hoje eu vim a pé.', 'Fez bem. Moto e chuva num combinam.'],
        ['Eu vou devagar.', 'Devagar e sempre. Mineiro que é mineiro num corre.'],
        { se: () => chuva() },
      ],
      [
        'O senhor sabe se o CAPS atende sem encaminhamento?',
        ['Atende. A porta é aberta, é só chegar.', 'Que bom. Vou falar pro meu irmão. Ele anda custoso.'],
        ['É só procurar a Nair, na recepção.', 'A Nair eu conheço! Vou lá, então. Brigado, doutor.'],
        { so: 'porta' },
      ],
      [
        'O café do Pedrinho subiu de novo. Nove conto o espresso!',
        ['E o coado continua bão.', 'O coado é sagrado. Nesse ele num mexe.'],
        ['Tá caro mesmo.', 'Tá. Mas eu vou lá todo dia, fazer o quê?'],
      ],
      [
        'Domingo tem banda no coreto. O senhor vai?',
        ['Vou, sim. Às dez?', 'Às dez. Chega antes, que a sombra acaba cedo.'],
        ['Se a Day deixar eu dormir.', 'Leva ela junto, uai! Banda é pra casal.'],
        { se: () => wd() != 6 },
      ],
      [
        'Viu que o bronze da praça amanheceu de cachecol? Foi a meninada.',
        ['Combinou com ele.', 'Combinou! Mas a prefeitura já tirou. Sem graça.'],
        ['E ninguém viu quem foi?', 'Todo mundo viu. Ninguém conta.'],
        { so: 'bronze' },
      ],
      [
        'Sexta tem show no Queens. Diz que a banda é boa.',
        ['Eu vou. Cê vai?', 'Vou nada, sô. Durmo às nove. Mas da janela eu escuto.'],
        ['Qual banda?', 'Uma com nome de trovão. Barulho bão.'],
        { se: () => wd() < 4 },
      ],
      [
        'Moço, cê viu um gato laranja por aí? Ele some toda tarde.',
        ['Vi um perto do CAPS.', 'É ele! Vai lá pedir carinho pros outros, o sem-vergonha.'],
        ['Hoje não vi.', 'Então tá no muro de alguém. Volta na hora da janta.'],
      ],
      [
        'A feira de sábado tá cada vez melhor. Cê já provou o queijo?',
        ['Ainda não. Sábado eu vou.', 'Vai cedo, que às dez acaba.'],
        ['Já. Bão demais.', 'Né? Com café, então, nem se fala.'],
        { se: () => wd() != 5 },
      ],
      [
        'O sino da Matriz atrasou dois minutos hoje. Reparou?',
        ['Não reparei.', 'Eu reparo. Sem o sino eu perco a hora do remédio.'],
        ['Será que foi o sineiro?', 'É relógio elétrico, moço. Mas eu prefiro culpar o sineiro.'],
      ],
      [
        'Cê é de fora, né? Dá pra ver pelo jeito de andar depressa.',
        ['Tô aprendendo a andar devagar.', 'Aprende. Aqui, quem corre chega na mesma hora.'],
        ['Dá pra notar?', 'Dá. Mas melhora com o tempo e com o café.'],
        { so: 'fora', se: () => S.day < 10 },
      ],
      [
        'Minha vizinha vai no CAPS toda quinta. Voltou a cantar na cozinha.',
        ['Fico feliz de ouvir isso.', 'Eu também. A parede lá de casa é fina.'],
        ['O mérito é dela.', 'É. Mas alguém abriu a porta, né?'],
        { se: () => S.day > 2 },
      ],
    ],
  },
};
// quem aparece pela cidade responde conforme o que está fazendo ali
const CAMFALA = {
    arnaldo: ['Fechei o carrinho e vim tomar a minha. Pastel eu não como, doutor: sei como é feito.'],
    lucafe: ['Tô tomando um coado antes de abrir a loja. Chegou uma caixa de rock nacional dos anos 80. Passa lá!'],
    nairpao: ['Ô, doutor! Tô levando pão pra recepção. Tem bolo de fubá na copa hoje, chega cedo.'],
    nairrua: ['Ô, doutor! Tô indo pra casa. Hoje o dia rendeu.', 'Opa, doutor! Amanhã tem mais.'],
    pista: ['Opa, Téo! Num para, que eu perco o ritmo!'],
    blues: ['Opa! Hoje é blues, moço. A ponte tem boa acústica.'],
    fila: ['Opa! Tô na fila do show. Sexta aqui lota.'],
    flores: ['Oi, Téo! Amarelas. Dizem que é a cor de quem tá melhorando.'],
    caixote: ['Ô, doutor! Tô sentada, ó. Dez minutos, que nem a gente combinou.'],
    croche: ['Ô, doutor! Ó o ponto alto. Quer aprender?', 'Bão, doutor. A agulha hoje tá obediente.'],
    roda: ['Fala, Téo! Tô arrumando as coisas pra roda.'],
    tur_pele: ['Foi o senhor que montou o roteiro? A praça é uma beleza. O Rei ficou ótimo de bronze.'],
    tur_russo: ['O roteiro mandou pedir torresmo. Pedimos dois. Agora só rolando até a pousada.'],
    tur_cultura: ['Museu Terra do Rei! A gente sabia que ele era daqui, mas agora sabe de verdade.'],
    tur_calc: ['Beco da Fumaça! O moço da loja contou. Roteiro bom é o que vem com história.'],
    tur_cafe: ['Os senhores da mesa dois já adotaram a gente. Um deles corrigiu o nosso sotaque.'],
    tur_queens: ['O roteiro dizia “rock toda noite”. A gente achou que era exagero. Não era.'],
    tur_odilon: ['Disseram que domingo tem banda no coreto. Vamos ficar mais um dia por causa disso.'],
    tur_matriz: ['Mais de cinquenta metros de torre! Meu pescoço que o diga.'],
    tur_ponte: ['São cento e sessenta e um mesmo? A gente chegou em cento e quarenta e uma capivara atrapalhou.'],
    tur_parque: ['Dondinho era o pai do Rei! Está escrito aqui, com a letra da Sil.'],
    tur_br: ['Doze metros! Não cabe na foto. A gente tirou em três partes.'],
    kaidisco: ['Fala, Téo! Olha esse aqui: prensagem de 82. Me empresta vinte? A Mary não precisa saber.'],
    anthcafe: ['Senta, Téo. Tô relendo um livro ruim, pra confirmar que é ruim. É.'],
    marygatos: [
      'Oi, Téo! Tô levando os meninos pra tomar sol. O Kaikin ficou em casa, de castigo: comeu a sobremesa antes do almoço.',
    ],
    regador: ['Ô, doutor. As mudas tão escutando melhor que muita gente.'],
    bola: ['Fala, doutor! Segura aí, que hoje a técnica é a minha filha.'],
    ler: ['Oi, Téo. Olha só: sem celular.'],
    carrinho: ['Oi, doutor! Ele dormiu. Tô andando devagar pra não acordar.'],
    plateia: ['E aí, Téo! Trouxe o pandeiro. Vai que.'],
    pedrinhoqueens: [
      'Ô, Téo! Aqui eu sou freguês. Se o chope vier sem colarinho, eu reclamo igual os velhos reclamam do meu café.',
      'Senta aí um minuto. Amanhã cedo tem café passado na hora. Hoje não me pergunta de café.',
    ],
    iaraqueens: [
      'Téo! Senta, que não é supervisão. Regra da casa: aqui a gente não fala de caso. Fala de música.',
      'Vir aqui também é cuidar de você, viu? Anota isso. Quinta eu cobro.',
    ],
    bluesqueens: [
      'Você é o moço que para pra ouvir na ponte! Hoje tem palco de verdade. Tô nervoso igual a primeira vez.',
      'Lá na ponte o público é o rio, que não vaia. Aqui eu não sei.',
    ],
    luqueens: [
      'Fala, Téo! O baixista comprou as cordas comigo. Se desafinar, a culpa não é da corda.',
      'Essa banda eu vi nascer na minha loja, brigando por causa de um disco. Hoje brigam por causa do setlist.',
    ],
    pao: ['Ô, doutor. Dois pães: um é pra conversa.'],
  },
  // encontros em que cabe emendar uma prosa (os outros são de passagem)
  CAMPAPO = new Set([
    'croche',
    'roda',
    'regador',
    'blues',
    'lucafe',
    'kaidisco',
    'anthcafe',
    'marygatos',
    'pedrinhoqueens',
    'iaraqueens',
    'bluesqueens',
    'luqueens',
  ]);
// a Day: o que ele diz e o que ela responde, conforme a hora e o lugar. [oi dele, respostas dela, despedida dele, resposta]
function dayOi(p) {
  const od = p.cam || ondeDay(),
    t = S.t;
  // ele chamou para o show e não foi: no dia seguinte, o primeiro oi é sobre isso
  if (S.bolo == S.day && !p.cam && !S.done.oiday)
    return [
      'Amor, sobre ontem no Queens…',
      [
        'Te esperei, viu? A Maryjene me fez companhia e me contou tudo de você. Tudo. Sexta que vem você me deve uma dança.',
      ],
      'Tô indo, amor.',
      ['Vai. E sexta que vem, aparece.'],
    ];
  if (od == 'daypip')
    return [
      'Ô, as duas mais bonitas da rua!',
      ['A Pipoca te viu de longe. Eu só vi depois, pelo rabo dela.'],
      'Vejo vocês em casa.',
      ['Combinado. A Pipoca cobra.'],
    ];
  if (od == 'daybar')
    return [
      'Guardou a mesa, amor?',
      ['Guardei. Sábado é dia de torresmo e de não falar de verbo irregular.'],
      'Já volto, amor.',
      ['Volta logo, que o torresmo num espera.'],
    ];
  if (od == 'dayqueens')
    return [
      'Chegou, amor! Como foi a aula?',
      [
        'Acabou! Agora só verbo regular: beber, cantar e dançar.',
        'Vim de salto pro rock. Se a escada do porão me derrubar, finge que é parte do show.',
        'A Maryjene já me contou tudo de você. Tudo. Depois a gente conversa.',
        'Guardou meu lugar? Guardou nada. A Maryjene guardou.',
      ],
      'Vou ali e já volto, amor.',
      ['Vai, love. Se for pra sinuca, perde bonito.', 'Vai. Eu fico com a Maryjene, falando de vocês dois.'],
    ];
  if (od == 'daybanda')
    return [
      'Bom dia, amor! Lugar bom, hein?',
      ['O melhor. A Pipoca late no contratempo, e ninguém reclama.'],
      'Vou dar uma volta.',
      ['Vai. A gente guarda seu lugar.'],
    ];
  if (od == 'cafe' && t < 600)
    return [
      'Bom dia, amor.',
      [
        'Good morning, love. O café tá passado.',
        'Morning! A Pipoca já me contou que você roncou.',
        'Good morning! Senta, que o pão tá quentinho.',
      ],
      'Tô indo, amor.',
      ['Vai lá. Bom trabalho, love.', 'Go! E volta pra jantar.'],
    ];
  if (od == 'cafe')
    return [
      'Oi, amor. Pausa?',
      [
        'Lunch break! Quinze minutos e eu volto pras redações.',
        'Pausa. Se eu corrigir mais um “I have 20 years”, eu viro um.',
      ],
      'Vou lá, amor.',
      ['Vai. Eu e as redações ficamos.'],
    ];
  if (od == 'plano')
    return [
      'Tudo certo aí, amor?',
      [
        'Tudo. Tô montando a aula de amanhã, mas pra você eu paro.',
        'Tudo. Só não me pergunta a diferença de “make” e “do”.',
      ],
      'Vou te deixar trabalhar.',
      ['Thanks, love. Mais duas redações e eu sou sua.'],
    ];
  return [
    'Cheguei, amor.',
    ['Fechei os livros por hoje. Senta aqui um pouco.', 'Hi, love. A Pipoca guardou seu lugar. Eu deixei.'],
    'Vou deitar, amor.',
    ['Já vou. Só mais uma redação. Tá, duas.'],
  ];
}
// prosa com a Day: de manhã ela pergunta do sono; de noite, do dia. E a resposta dele sai do dia que ele teve
function dayPapo() {
  const noite = S.t >= 1020,
    atendeu = S.done.acolh || S.done.on,
    n = S.dct || 0;
  if (S.t < 600)
    return [
      'Dormiu bem, love? Hoje é dia cheio.',
      ['Dormi. Sonhei que tocava no Queens.', 'E eu tava na plateia? Se não tava, sonha de novo.'],
      ['Mais ou menos. Tô ansioso.', 'Normal, love. Respira. Você escuta bem, o resto se aprende.'],
    ];
  if (noite && n % 3 == 0)
    return [
      'How was your day, love? Pode responder em português. Hoje eu deixo.',
      atendeu
        ? ['Atendi, e acho que escutei direito.', 'Então foi um dia bom. Escutar direito é o serviço inteiro.']
        : [
            'Andei pela cidade. Tô começando a conhecer o povo.',
            'Daqui a pouco o povo é que te conhece. Aí acabou seu sossego.',
          ],
      S.done.bebe
        ? ['Passei no Russo.', 'Deu pra sentir, love. Amanhã o torresmo é por minha conta.']
        : S.en < 40
          ? ['Cansativo. Mas bom.', 'Cansaço bom eu conheço. Vem cá, que hoje o café é por minha conta.']
          : ['Foi bom. E o seu?', 'Cinco aulas, uma pilha de redação e uma Pipoca no colo. Sobrevivi.'],
    ];
  return DAYP[n % DAYP.length];
}
const DAYP = [
  [
    'Love, essa jaqueta azul de novo? Eu amo. Mas ela já pediu férias.',
    ['É meu uniforme.', 'Então eu sou a diretora de moda, e aprovo por mais uma semana. Uma.'],
    ['Escolhe outra pra mim?', 'Já escolhi. Tá em cima da cama desde terça.'],
  ],
  [
    'Fui na padaria rapidinho. Só passei batom, blush, perfume e troquei de brinco duas vezes.',
    ['Rapidinho mesmo.', 'Quarenta minutos! Recorde pessoal.'],
    ['Reparei. Ficou linda.', 'Eu sei. Mas repete, que eu tava distraída com o espelho.'],
  ],
  [
    'Dei aula pra um engenheiro que fala “dificulty” com tanta confiança que eu quase aceitei.',
    ['Confiança é metade do idioma.', 'É. A outra metade é não inventar palavra.'],
    ['E você corrigiu?', 'Com carinho. Ele agradeceu e disse “thanks very muchly”.'],
  ],
  [
    'Amanhã eu dou “present perfect” pra uma turma que ainda briga com o verbo “to be”.',
    ['Ensaia comigo. Eu faço o aluno.', 'Faz mesmo? Então depois a gente ensaia. Mas aluno meu não cola.'],
    ['Você dá conta.', 'Dou. Mas fala de novo, que eu gosto de ouvir.'],
  ],
  [
    'A Pipoca latiu no meio da aula. O aluno perguntou se era exercício de “listening”.',
    ['E era.', 'Era! Nível avançado: sotaque de vira-lata.'],
    ['Ela quer ser monitora.', 'Já é. Recebe em biscoito.'],
  ],
  [
    'Li que professora boa dorme oito horas. Quem escreveu isso nunca corrigiu redação no domingo.',
    ['Hoje você dorme cedo. Eu fecho a casa.', 'Deal. Mas só depois de mais uma redação.'],
    ['Quem escreveu já se aposentou.', 'Exato. Depois que aposenta, todo mundo vira professor de sono.'],
  ],
  [
    'Você escuta os outros o dia inteiro. Quer que eu escute você um pouco? Em qualquer idioma.',
    ['Quero. Hoje foi puxado.', 'Então fala. Eu só escuto. Aprendi com um psicólogo aí.'],
    ['Hoje eu tô bem. Guarda pra amanhã?', 'Guardo. Vale-escuta, sem prazo de validade.'],
  ],
  [
    'Minha aluna de setenta anos aprendeu a dizer “I’m not old, I’m vintage”. Missão cumprida.',
    ['Vou ensinar essa pra Dona Lurdes.', 'Ensina! E fala que a primeira aula é por conta da casa.'],
    ['E você, é vintage?', 'Eu sou edição limitada, love.'],
  ],
  [
    'Quando eu fechar mais uma turma, a primeira coisa que eu compro é uma cadeira que não range.',
    ['E a segunda?', 'Um amplificador novo pra você. Pra ranger a casa inteira.'],
    ['Eu gosto do rangido. Sei que você tá dando aula.', 'Awn. Então eu compro e deixo a velha de enfeite.'],
  ],
  [
    'Hoje um aluno perguntou por que “though”, “through” e “tough” não rimam. Eu falei a verdade: ninguém sabe.',
    ['O inglês precisa de terapia.', 'Precisa. Manda ele marcar horário com você.'],
    ['E ele aceitou?', 'Aceitou. E pediu desconto pelo susto.'],
  ],
  [
    'Sábado tem Bar do Russo? Eu pago o torresmo. Você paga o resto.',
    ['Fechado.', 'Fechado e registrado. A Pipoca é testemunha.'],
    ['Negócio ruim pra mim.', 'Negócio ótimo: você ganha a minha companhia.'],
  ],
  [
    'Comprei uma tiara. É investimento: combina com quatro blazers.',
    ['E com a conta do mês?', 'A conta do mês a gente discute em inglês, que dói menos.'],
    ['Combina com você.', 'Resposta certa. Dez, com estrelinha.'],
  ],
  [
    'Dou aula on-line de salto. O aluno num vê, mas a postura muda até o som do “th”.',
    ['Isso tem base científica?', 'Tem base, batom e blush, love.'],
    ['Vou atender de sapato social, então.', 'Vai nada. Eu te conheço. É tênis e meia furada.'],
  ],
  [
    'A Maryjene quer me levar no Queens de coturno. Eu disse que vou, mas o coturno tem que ser rosa.',
    ['Isso existe?', 'Se num existe, a gente pinta. Punk de butique.'],
    ['Vou pagar pra ver.', 'Vai mesmo. Coturno rosa num é barato.'],
  ],
];

/* ---------- chegar de frente ---------- */
// conversa não se faz um em cima do outro. Quem passa se ajeita a um passo dele;
// com quem está parado (ou sentado), é o Téo que dá um passo para o lado antes de falar
function chega(p, depois) {
  const px = val(p.x),
    d = px - S.x;
  if (p.q) {
    p.q.par = Math.max(p.q.par || 0, T + 5.5);
    if (Math.abs(d) < 34) p.q.tx = S.x + (d > 0 || (d == 0 && p.q.f < 0) ? 1 : -1) * 38;
    return depois();
  }
  if (Math.abs(d) < 30) {
    // dá um passo para o lado para os dois não ficarem um em cima do outro, mas sem sair do alcance da conversa:
    // assim dá para falar de novo sem precisar se ajeitar
    const w = SC[S.sc].w;
    let lado = d <= 0 ? 1 : -1;
    if (px + lado * 32 > w - 18 || px + lado * 32 < 18) lado = -lado;
    P.alvo = { x: px + lado * 32, auto: { f: depois }, t: T };
    return;
  }
  depois();
}

/* ---------- cumprimentar ---------- */
function viraPara(p) {
  const d = val(p.x) - S.x;
  if (Math.abs(d) > 2) P.f = Math.sign(d);
  P.aceno = T + 1.1;
  // passante para e se vira para ele
  if (p.q) {
    p.q.par = Math.max(p.q.par || 0, T + 5.5);
    p.q.vf = -Math.sign(d) || 1;
  }
}
function respOi(p, ja) {
  if (p.r == 'day') return gira(dayOi(p)[ja ? 3 : 1]);
  if (p.cam && CAMFALA[p.cam] && !ja) return gira(CAMFALA[p.cam]);
  const g = GENTE[p.r],
    t = periodo();
  if (p.anon || !g) {
    if (ja) return p.r == 'kid' ? 'Tchau, tio!' : gira(ANON.tchau);
    const A = ANON[p.r] || ANON.gente,
      ch = chegado();
    return gira(p.r == 'gente' ? A[ch][t] : p.r == 'idoso' ? A[ch] : A);
  }
  if (ja) return gira(g.tchau || ANON.tchau);
  // nas primeiras vezes, a pessoa responde como responde a um desconhecido educado; depois, como a um chegado
  return gira(g.oi);
}
function oi(p, dito) {
  const ja = S.done['oi' + p.id];
  viraPara(p);
  const b = balao('eu', dito || oiTeo(p, ja));
  balao(p, respOi(p, ja), { t: Math.min(1.1, b.d * 0.55) });
  if (!ja) {
    S.done['oi' + p.id] = 1;
    S.oi[p.id] = (S.oi[p.id] || 0) + 1;
    amigo(p.k, 1);
    if (p.anon) S.oi._ = (S.oi._ || 0) + 1;
    S.oi.n = (S.oi.n || 0) + 1;
    // cumprimentar faz bem: um tico de ânimo para cada pessoa nova do dia (os oito primeiros)
    const hoje = (S.done.ois = (S.done.ois || 0) + 1);
    setTimeout(() => {
      if (hoje <= 8) gasta(0, 0, 1);
      else save();
      if (p.r == 'day' && !calm) part('cor', val(p.x), FL - 100, 2, { c: '#d8432f', s: 0.7 });
    }, 900);
  }
  // depois do oi a um passante, dá para emendar uma prosa enquanto ele está parado
  if (p.q) P.oiq = { p, t: T + 5.2 };
}

/* ---------- puxar prosa: a pessoa conta, ele escolhe o que responder ---------- */
// prosa de quem ele encontra no Queens: outra conversa, que não é a do balcão do café nem a do CAPS
// [o que a pessoa conta, [resposta dele, tréplica], [outra resposta, tréplica], como ele puxa o assunto]
const CAMPROSA = {
  pedrinhoqueens: [
    [
      'Fechei às sete. Os velhos da mesa dois quiseram vir junto. Falei que aqui toca rock, e desistiram na hora.',
      ['Um dia eles descem essa escada.', 'Se descerem, reclamam do volume e pedem coado. Conheço a peça.'],
      ['E você, gosta de rock?', 'Gosto de qualquer coisa que não seja barulho de xícara. Hoje tá ótimo.'],
      'Largou o café sozinho, Pedrinho?',
    ],
    [
      'Terça é o meu dia. Meu avô dizia que quem serve os outros a semana inteira precisa de uma noite pra ser servido.',
      [
        'Seu avô entendia de gente.',
        'De café e de gente. Dá na mesma: os dois amargam se a gente deixa passar do ponto.',
      ],
      ['E quem te serve em casa?', 'Em casa quem passa o café sou eu também. Por isso que eu venho pra cá.'],
      'Vem sempre de terça, Pedrinho?',
    ],
  ],
  iaraqueens: [
    [
      'Venho desde antes de você nascer na profissão. Quem escuta sofrimento o dia inteiro precisa de um lugar onde ninguém pede nada.',
      ['Tô aprendendo isso agora.', 'Tá aprendendo cedo. Eu levei dez anos e uma gastrite.'],
      [
        'E a gente pode se encontrar aqui?',
        'Pode. Só não vale falar de caso. Aqui eu sou a Iara, não a sua supervisora.',
      ],
      'Supervisora também vem ao Queens?',
    ],
    [
      'Eu sou do tempo da fita cassete. Gravava o rádio e torcia pro locutor não falar em cima da música.',
      ['E ele falava.', 'Sempre. Tenho uma fita inteira de música boa com propaganda de loja de móveis no meio.'],
      [
        'Ainda tem as fitas?',
        'Tenho. Não tenho é onde tocar. Guardo assim mesmo, que nem a gente guarda certas coisas.',
      ],
      'Qual é a sua banda, Iara?',
    ],
  ],
  bluesqueens: [
    [
      'Um blues meu, que fala do rio. Na ponte ninguém escuta a letra. Aqui vão escutar, e é isso que me dá medo.',
      ['Medo é sinal de que importa.', 'O senhor fala bonito. Se eu travar, repete isso lá do fundo.'],
      ['Toca como toca na ponte.', 'É. Vou fechar o olho e fingir que tem capivara na plateia.'],
      'Vai tocar o quê hoje?',
    ],
    [
      'Aposentei o de pilha por hoje. A Cris falou que aqui tem tomada, retorno e até luz colorida. Nunca toquei com luz colorida.',
      ['Vai ficar bonito.', 'Se ficar, eu peço uma foto. Minha mãe não acredita que eu toco em lugar com teto.'],
      ['A ponte vai sentir sua falta.', 'Quinta que vem eu volto pra lá. O rio é freguês antigo.'],
      'E o amplificador de pilha?',
    ],
  ],
  luqueens: [
    [
      'Venho todo sábado. Metade desses meninos aprendeu a tocar ouvindo disco emprestado da minha loja. Alguns até devolveram.',
      ['Então a banda é meio sua.', 'A parte afinada é minha. O resto é deles.'],
      ['E o que não devolveram?', 'Tá tocando ali no palco agora, de certa forma. Eu considero pago.'],
      'Veio conferir a banda, Lu?',
    ],
    [
      'Aqui eu ouço o que disco não tem: erro. Banda ao vivo erra, ri e continua. É a parte que eu mais gosto.',
      ['Parece terapia.', 'Parece. Só que aqui tem solo de guitarra, e na sua sala, até onde eu sei, não.'],
      ['Hoje já erraram?', 'Duas vezes. Uma foi tão boa que eu acho que vão ensaiar pra repetir.'],
      'O que tem aqui que não tem na loja, Lu?',
    ],
  ],
};
function papoDe(p) {
  if (p.pac || (p.cam && p.r != 'day' && !CAMPAPO.has(p.cam))) return null;
  if (p.r == 'day') return S.done.dcv ? null : dayPapo();
  if (p.cam && CAMPROSA[p.cam]) {
    if (S.done['pp' + p.cam]) return null;
    const L = CAMPROSA[p.cam][(S.pz[p.cam] || 0) % CAMPROSA[p.cam].length];
    L.cam = p.cam;
    return L;
  }
  const g = GENTE[p.anon ? 'gente' : p.r];
  if (!g || !g.papo) return null;
  const id = p.anon ? 'gente' : p.r;
  if (S.done['pp' + (p.anon ? p.id : id)]) return null;
  if (p.anon && (S.done.ppan || 0) >= 3) return null;
  // a próxima prosa que cabe agora: pula as que já aconteceram (so) e as que não combinam com o dia (se)
  const n = g.papo.length,
    i0 = S.pz[id] || 0;
  for (let j = 0; j < n; j++) {
    const L = g.papo[(i0 + j) % n],
      o = L[3] && typeof L[3] == 'object' ? L[3] : null;
    if (o && ((o.so && S.pz['so' + o.so]) || (o.se && !o.se()))) continue;
    L.i = (i0 + j) % n;
    return L;
  }
  return null;
}
const abrePapo = (p) => {
  if (p.r == 'day')
    return S.t < 600 ? 'E aí, amor, como cê tá?' : S.t < 1020 ? 'E as aulas, amor?' : 'Como foi seu dia, amor?';
  const L = papoDe(p);
  return (L && typeof L[3] == 'string' && L[3]) || (GENTE[p.anon ? 'gente' : p.r] || {}).ab || 'E as novidades?';
};
function papo(p) {
  const L = papoDe(p);
  if (!L) return;
  viraPara(p);
  if (p.q) p.q.par = T + 40;
  const a = balao('eu', abrePapo(p)),
    fala = balao(p, L[0], { t: Math.min(1.2, a.d * 0.6), fica: 1 });
  // as respostas aparecem quando a pessoa termina de falar; se ele for embora, a prosa fica para outro dia
  const quando = T + Math.min(1.2, a.d * 0.6) + 0.9;
  P.papo = { p, L, fala, quando };
}
function papoTick() {
  const q = P.papo;
  if (!q) return;
  if (mode != 'walk' || S.sc != q.fala.sc || Math.abs(val(q.p.x) - S.x) > 70) {
    q.fala.d = Math.min(q.fala.d, T - q.fala.t0 + 0.2);
    if (q.p.q) q.p.q.par = T + 0.3;
    P.papo = null;
    if (MENU && MENU.papo) fechaMenu();
    return;
  }
  if (!q.aberto && T >= q.quando) {
    q.aberto = 1;
    const resp = (i) => () => {
      const p = q.p,
        r = q.L[i + 1];
      q.fala.d = Math.min(q.fala.d, T - q.fala.t0 + 0.15);
      P.papo = null;
      viraPara(p);
      const b = balao('eu', r[0]);
      balao(p, r[1], { t: Math.min(1.2, b.d * 0.6) });
      amigo(p.k, 1);
      const id = q.L.cam || (p.anon ? 'gente' : p.r);
      S.pz[id] = (q.L.i ?? S.pz[id] ?? 0) + 1;
      if (q.L[3] && q.L[3].so) S.pz['so' + q.L[3].so] = 1;
      S.done['pp' + (p.anon ? p.id : id)] = 1;
      if (p.anon) S.done.ppan = (S.done.ppan || 0) + 1;
      if (p.q) p.q.par = T + 4.5;
      if (p.r == 'day') {
        S.done.dcv = 1;
        S.dct = (S.dct || 0) + 1;
      }
      setTimeout(() => (p.r == 'day' ? gasta(10, 0, 6) : gasta(5, 0, 2)), 1100);
    };
    menu(
      [
        { t: q.L[1][0], fala: 1, f: resp(0) },
        { t: q.L[2][0], fala: 1, f: resp(1) },
      ],
      (escolheu) => {
        // fechou sem responder: a pessoa entende e deixa para depois
        if (!escolheu && P.papo == q) {
          q.fala.d = Math.min(q.fala.d, T - q.fala.t0 + 0.3);
          if (q.p.q) q.p.q.par = T + 0.6;
          P.papo = null;
        }
      },
    );
    MENU.papo = 1;
    MENU.x = S.x;
  }
}

/* ---------- o menu de uma pessoa (ou de um lugar com mais de uma coisa a fazer) ---------- */
function falar(s, p = s.p, mais = [], jaAndou) {
  if (P.papo) return;
  if (p && !jaAndou) return chega(p, () => falar(s, p, mais, 1));
  if (p) P.f = Math.sign(val(p.x) - S.x) || P.f;
  // a Day dando aula: não é hora
  if (p && p.r == 'day' && !p.cam && ondeDay() == 'aula') {
    P.f = Math.sign(val(p.x) - S.x) || P.f;
    return balao(p, 'One minute, love! Aula em andamento.');
  }
  const ops = [],
    alvo = typeof meta == 'function' ? meta() : null,
    guiado = (q) => alvo && alvo.sc == S.sc && Math.abs(alvo.x - q.x) < 10;
  // pedidos e passos de missão vêm primeiro: é o que a pessoa tem para ele hoje
  const acoes = [s, ...mais].filter((q) => !q.solto);
  for (const q of acoes.filter((q) => q.mis))
    ops.push(
      q.l.startsWith('Falar com')
        ? { t: 'Você queria falar comigo?', fala: 1, f: q.f, go: 1, sub: 'tem um pedido para você' }
        : { t: q.la || q.l, f: q.f, go: 1 },
    );
  if (p) {
    const ja = S.done['oi' + p.id];
    if (!(p.pac && ja)) {
      const dito = oiTeo(p, ja);
      ops.push({ t: dito, fala: 1, f: () => oi(p, dito) });
    }
    if (papoDe(p)) ops.push({ t: abrePapo(p), fala: 1, f: () => papo(p) });
  }
  for (const q of acoes.filter((q) => !q.mis)) {
    const L = q.ops ? q.ops() : q.f && !q.soGente ? [{ t: q.la || q.l, f: q.f }] : [];
    // um destaque só por menu: o que a própria ação marca, ou a primeira do ponto que o aviso dourado indica
    const tem = L.some((o) => o.go);
    L.forEach((o, i) => ops.push({ ...o, go: !ops.some((z) => z.go) && (o.go || (!tem && !i && guiado(q))) }));
  }
  if (!ops.length) return;
  // uma opção só, e é fala: diz logo (um aceno não precisa de menu)
  if (ops.length == 1) return ops[0].f();
  menu(ops);
}
// A turma conversa entre si quando ele está por perto: a Maryjene cuida do Kaikin, o Kaikin se anima e o Anthrax reclama
const PAPOTURMA = [
  [
    ['maryjene', 'Kaikin, bebe água.'],
    ['kaikin', 'Tô bebendo, Mary!'],
    ['anthrax', 'Essa água é da torneira. Eu vi.'],
  ],
  [
    ['kaikin', 'Mary, posso pedir batata?'],
    ['maryjene', 'Pode. Mas divide com a mesa.'],
    ['anthrax', 'A batata daqui já foi melhor.'],
  ],
  [
    ['anthrax', 'Esse baterista tá atrasado.'],
    ['kaikin', 'Eu acho que tá ótimo!'],
    ['anthrax', 'Você acha tudo ótimo. É esse o problema.'],
  ],
  [
    ['maryjene', 'Amor, o cadarço.'],
    ['kaikin', 'Tá amarrado!'],
    ['maryjene', 'O outro.'],
  ],
  [
    ['kaikin', 'Vai ter festa no sábado?'],
    ['anthrax', 'Não.'],
    ['kaikin', 'Eeeeeee!… Ah.'],
  ],
  [
    ['anthrax', 'Vai chover.'],
    ['maryjene', 'A gente tá num porão, Anthrax.'],
    ['anthrax', 'Vai alagar.'],
  ],
  [
    ['maryjene', 'Kaikin, tira os óculos escuros. É de noite e é porão.'],
    ['kaikin', 'Mas é o meu visual!'],
    ['maryjene', 'Seu visual tropeçou na escada duas vezes.'],
  ],
  [
    ['anthrax', 'Dois psicólogos na mesa e ninguém me explica essa banda.'],
    ['kaikin', 'E como você se sente com isso?'],
    ['anthrax', 'Arrependido de ter falado.'],
  ],
  [
    ['kaikin', 'Téo, um caso hipotético…'],
    ['maryjene', 'Amor. Sigilo.'],
    ['kaikin', 'É hipotético!'],
    ['anthrax', 'O hipotético sou eu. Eu sei que sou.'],
  ],
  [
    ['maryjene', 'Kaikin, amanhã você atende às nove. Última cerveja.'],
    ['kaikin', 'Mas o Téo também atende!'],
    ['maryjene', 'O Téo já pediu a água dele, amor.'],
  ],
  [
    ['kaikin', 'Anthrax, me ensina aquele solo?'],
    ['anthrax', 'Não adianta. Ninguém mais escuta solo.'],
    ['kaikin', 'Eu escuto!'],
  ],
];
// com a Day na mesa (sexta de show, convidada), a conversa muda de assunto
const PAPODAY = [
  [
    ['maryjene', 'Day, o seu também esquece o casaco?'],
    ['day', 'O casaco, a chave e, uma vez, o capacete.'],
    ['kaikin', 'Eu nunca esqueci o capacete!'],
    ['maryjene', 'Você não tem moto, amor.'],
  ],
  [
    ['day', 'Kaikin, how are you today?'],
    ['kaikin', 'Eeeeeee!'],
    ['day', 'Close enough.'],
  ],
  [
    ['anthrax', 'Inglês eu não aprendo. Já reclamo o suficiente em português.'],
    ['day', 'Em inglês tem mais palavra para reclamar.'],
    ['anthrax', '…Quanto é a aula?'],
  ],
];
// sozinho no balcão, com o Téo na banqueta ao lado, o Anthrax reclama em voz alta
const ANTHRAXSO = [
  'Esse amendoim tá murcho.',
  'Segunda-feira devia ser proibida.',
  'O gelo daqui derrete rápido demais. É de propósito.',
  'Você trabalha ouvindo problema. Eu trabalho tendo. Dá no mesmo.',
  'Aquela guitarra tá meio tom abaixo. Ninguém liga. Eu ligo.',
  'Se a turma viesse todo dia, eu ia enjoar. Ainda bem que não vem. Mentira: é ruim.',
];
let turmaProx = 0,
  turmaI = 0,
  turmaD = 0,
  turmaA = 0;
function turmaTick() {
  const sentado = mode == 'sit' && P.sit && S.sc == 'bar',
    solo = sentado && P.sit.o == 'anthrax';
  if (S.sc != 'bar' || !(turmaOn() || solo)) return (turmaProx = 0);
  // esteve no pub com a Day lá: o combinado da sexta está cumprido
  if (ondeDay() == 'queens') S.done.dayvi = 1;
  if (!turmaProx || turmaProx > T + 60) turmaProx = T + 5;
  // não atravessa conversa, menu, gesto nem outra fala que esteja no ar
  if (!(mode == 'walk' || sentado) || MENU || P.papo || P.ato || BAL.length)
    return (turmaProx = Math.max(turmaProx, T + (sentado ? 3 : 5)));
  if (T < turmaProx || Math.abs(S.x - QUEENS.mesa) > (solo ? 400 : 250)) return;
  let t = 0;
  if (solo) t = balao(pes('anthrax', 262, { y: -108 }), ANTHRAXSO[turmaA++ % ANTHRAXSO.length]).d;
  else {
    // com a Day presente, uma conversa sim, outra não, é com ela
    const comDay = ondeDay() == 'queens' && (!S.done.dayqp || turmaI % 2 == 0),
      L = comDay
        ? PAPODAY[turmaD++ % PAPODAY.length]
        : PAPOTURMA[(turmaI >> (ondeDay() == 'queens' ? 1 : 0)) % PAPOTURMA.length];
    turmaI++;
    if (comDay) S.done.dayqp = 1;
    for (const [k, f] of L) t += balao(turmaP(k), f, { t }).d * 0.82;
  }
  turmaProx = T + t + (sentado ? rnd(8, 13) : rnd(15, 24));
}
// quem já conhece o Téo cumprimenta primeiro quando ele chega perto
function chamaTick() {
  if (mode != 'walk' || P.r || P.papo || MENU || falando() > 0) return;
  const sc = SC[S.sc];
  for (const s of sc.spots) {
    if (!s.p || typeof s.p != 'string' || (s.if && !s.if())) continue;
    const d = Math.abs(s.x - S.x);
    if (d > 96 || d < 30) continue;
    const g = GENTE[s.p],
      id = 'ch' + s.p + S.sc;
    if (S.done[id] || S.done['oi' + s.p]) continue;
    S.done[id] = 1;
    const p = pes(s.p, s.px ?? s.x, { y: s.py });
    if (s.p == 'day') {
      if (ondeDay() != 'aula') balao(p, S.t < 600 ? 'Morning, love!' : S.t < 1020 ? 'Hi, love!' : 'Chegou! Vem cá.');
    } else if (
      g &&
      g.chama &&
      // a turma do Queens só chama quando já virou amiga; os outros, depois de dois cumprimentos
      (AMK.includes(s.p) ? amNivel(s.p) >= 2 : (S.oi[s.p] || 0) >= 2 || s.p == 'neide' || s.p == 'nair')
    )
      balao(p, gira(g.chama));
    return;
  }
}

// todo ponto ligado a uma pessoa responde ao botão e ao toque do mesmo jeito: abrindo o que dizer
for (const k in SC)
  for (const s of SC[k].spots || [])
    if ('p' in s && !Object.getOwnPropertyDescriptor(s, 'f')) {
      if (!s.ops) s.soGente = 1;
      s.f = () => usa(s);
    }
