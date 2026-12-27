// Regras, interface e minijogos.
'use strict';
let Z = 1;
const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
  RENT = 900,
  PARC = 600,
  SEMANA = 420;
const novo = () => ({
  v: 3,
  nm: 'Téo',
  day: 0,
  t: 420,
  en: 80,
  an: 70,
  m: 120,
  rec: 0,
  b: { lurdes: 0, rafael: 0, bia: 0, marcos: 0, joaquim: 0, dani: 0, grupo: 0 },
  done: {},
  clar: false,
  sc: 'home',
  x: 575,
  fim: false,
  moto: { x: 215, f: 1, bat: 100 },
  disc: ['r1'],
  fone: 'auto',
  gato: 0,
  rit: 0,
  vis: {},
  fe: {},
  am: {},
  ns: {},
  falt: {},
  cp: {},
  alta: {},
  tro: {},
  saiu: {},
  sem: {},
  eco: {},
  hv: 0,
  vol: 1,
  sfx: true,
  dica: true,
  livre: false,
  km: 0,
  nt: {},
  mx: {},
  pl: 0,
  rec1: 0,
  // missões: situação de cada uma, fatos acontecidos no mundo, experiência e a missão que o aviso dourado segue
  mi: {},
  fa: {},
  xp: 0,
  mseg: '',
  // gente: quantos dias já cumprimentou cada um (e quantos desconhecidos), e em que prosa está com cada um
  oi: {},
  pz: {},
  // guia da cidade (lugares conhecidos) e a caixinha do consultório
  lg: {},
  cx: 0,
  // como o dia começou, para o resumo da manhã seguinte
  d0: { b: 0, m: 120, xp: 0 },
});
const esc = (s) => String(s).replace(/[&<>"']/g, (q) => '&#' + q.charCodeAt(0) + ';');
// jogos salvos antigos não contavam os encontros: assume que a pessoa foi a todos
function contaNs(o) {
  const ns = {};
  for (const w of ['caps', 'on'])
    ORD[w].forEach((k, d) => {
      if (k && (d < o.day || (d == o.day && o.done && o.done[w == 'caps' ? 'acolh' : 'on']))) ns[k] = (ns[k] || 0) + 1;
    });
  return ns;
}
function migra(o) {
  if (!o || typeof o != 'object' || ![1, 2, 3].includes(o.v)) return null;
  const n = novo();
  const r = {
    ...n,
    ...o,
    v: 3,
    b: { ...n.b, ...o.b },
    moto: { ...n.moto, ...o.moto },
    done: o.done || {},
    vis: o.vis || (o.day || o.t > 425 ? { ini: 1, caps: 1 } : {}),
    fe: o.fe || {},
    am: o.am || {},
    falt: o.falt || {},
    ns: o.ns || contaNs(o),
  };
  // nt: sessões já feitas com cada paciente (as visitas não contam); mx: máximo de pontos possível até aqui
  if (!o.nt) r.nt = { ...r.ns };
  if (!o.mx) {
    r.mx = {};
    for (const k in r.ns) r.mx[k] = 4 * r.ns[k];
  }
  if (!Number.isFinite(r.km)) r.km = 0;
  for (const k of ['day', 't', 'en', 'an', 'm', 'rec', 'x']) if (!Number.isFinite(r[k])) r[k] = n[k];
  r.day = cl(r.day | 0, 0, r.livre ? ORD.caps.length - 8 : 13);
  if (o.v == 1 && o.sc == 'home') r.x = 575;
  // planta antiga da cidade: leva o personagem e a moto para o lugar equivalente
  if (o.v < 3) {
    if (r.sc == 'street') r.x = ruaAntiga(r.x);
    else if (r.sc == 'praca') r.x = CALC.volta + 40;
    r.moto.x = ruaAntiga(r.moto.x);
    r.aco = 0;
  }
  if (!o.d0) r.d0 = null;
  if (!SC[r.sc]) r.sc = 'home';
  // a moto nunca fica em cima de um ponto de ação: sem isso, “Subir na moto” não aparecia
  r.moto.x = vagaMoto(Number.isFinite(r.moto.x) ? r.moto.x : 215);
  r.x = cl(r.x, 16, SC[r.sc].w - 16);
  return r;
}
S = novo();
const novoAqui = (k) => !(S.ns[k] > 0),
  // dias úteis desde o começo: serve para rodízios que não podem pular por causa do fim de semana
  uteis = (d) => Math.floor(d / 7) * 5 + Math.min(d % 7, 4),
  // como chamar o encontro de hoje com a pessoa
  tipoAt = (k) => (novoAqui(k) ? 'Acolher ' : S.alta[k] != null ? 'Retorno de ' : 'Atender '),
  wd = () => S.day % 7,
  util = () => wd() < 5,
  // no modo livre a cidade não fecha: todo lugar abre a qualquer hora, em qualquer dia
  naHora = (a, b) => S.livre || (S.t >= a && S.t < b),
  capsOn = () => S.livre || util();
// conta que vence na próxima sexta: [valor, aviso de pago, rótulo no celular, nome com artigo]
const conta = () => {
  const sx = S.day + ((11 - wd()) % 7);
  return sx == 4
    ? [RENT, 'Aluguel pago!', 'aluguel, sexta', 'o aluguel']
    : sx == 11
      ? [PARC, 'Parcela da moto paga!', 'parcela da moto, sexta', 'a parcela']
      : S.livre
        ? [SEMANA, 'Contas da semana pagas!', 'contas da semana, sexta', 'as contas da semana']
        : [0];
};
const NOITE = 1436;
const hm = (t) => String(((t / 60) % 24) | 0).padStart(2, '0') + ':' + String(((t % 60) / 10) | 0) + '0';
const vib = (ms) => {
    try {
      navigator.vibrate?.(ms);
    } catch {}
  },
  nHora = () => (S.t >= 740) + (S.t >= 970),
  recados = () => nHora() + extras().length;
const HV = {};
function hud() {
  const p = (k, v, f) => {
    if (HV[k] !== v) {
      HV[k] = v;
      f(v);
    }
  };
  p('nv', recados() > (S.done.rc || 0), (v) => $('ag').classList.toggle('novo', v));
  p('ck', DAYS[wd()].slice(0, 3) + ' ' + hm(S.t), (v) => ($('clock').textContent = v));
  p('en', Math.round(S.en), (v) => {
    $('fill').style.width = v + '%';
    $('fill').className = v < 25 ? 'low' : '';
  });
  p('an', Math.round(S.an), (v) => ($('anim').style.width = v + '%'));
  HV.md =
    HV.md == null || Math.abs(S.m - HV.md) < 1 || Math.abs(S.m - HV.md) > 400 ? S.m : HV.md + (S.m - HV.md) * 0.14;
  p('m', Math.round(HV.md), (v) => ($('money').textContent = 'R$ ' + v));
}
// Avisos. Cada tipo tem um jeito tirado do mundo do jogo:
// bilhete colado com fita (o padrão: o que aconteceu), placa de rua (horário, lugar fechado, "já foi"),
// placa amarela de estrada (perigo), balão (fala de alguém), bolha do celular (recado) e patch de banda (pequena vitória)
let tt,
  tForte = 0,
  tf;
// avisos que esperam a vez: [texto, ms, tipo]
const TFILA = [];
function proxAviso() {
  if (!TFILA.length || performance.now() < tForte) return;
  const i = TFILA.findIndex((q) => q[2] != 'lug');
  if (i >= 0) return toast(...TFILA.splice(i, 1)[0]);
  if (!$('toast').classList.contains('on')) toast(...TFILA.shift());
}
const PLACA =
    /abre |abre\.|fechad|fechou|funciona|Fim de semana|^Já |^Hoje não|já foi|já está|já tem o|já foram|Acabaram|precisa de \d|venha com a moto|é às \d|na quinta|não dá\.|Dinheiro curto|exausto|não aguenta|por dia|[Pp]or hoje|de dia\.|guardou|perdida|quinta, sábado|às 20h|acabou\.|Amanhã cedo|não pilota|ainda atende/,
  ALERTA = /Obras na pista|Obstáculo à frente|Última chance|Quase acordou|Bateria baixa/,
  RAIO =
    '<svg viewBox="0 0 30 38"><path d="M19 1 3 21h9L9 37l18-22h-10z" fill="#f6b93b" stroke="#d8432f" stroke-width="2" stroke-linejoin="round"/></svg>',
  FONE =
    '<svg viewBox="0 0 24 24"><path d="M8 1.5h8a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 20V4A2.5 2.5 0 0 1 8 1.5Zm0 3v13h8v-13Zm4 14.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"/></svg>';
function toast(s, ms = 2800, tp) {
  const el = $('toast'),
    agora = performance.now(),
    leve = tp == 'lug' || tp == 'leve';
  if (tp == 'leve') tp = undefined;
  // um aviso forte tem um tempo de leitura garantido; tempero só entra com a tela livre
  if (agora < tForte || (leve && el.classList.contains('on'))) {
    if (leve) {
      // o fato do lugar espera a vez (um só); o sino desiste
      if (tp == 'lug' && !TFILA.some((q) => q[2] == 'lug')) TFILA.push([s, ms, tp]);
    } else if (TFILA.length < 4 && !TFILA.some((q) => q[0] == s)) TFILA.push([s, ms, tp]);
    return;
  }
  s = aspas(String(s));
  // ganhos de energia e ânimo saem do texto e viram etiquetas com a cor da barra
  let chips = '';
  const tx = esc(
    s
      .replace(/,?\s*(Energia|Ânimo|energia|ânimo) ([+−-])(\d+)/g, (m, k, sg, n) => {
        const e = k[0].toLowerCase() == 'e';
        chips += `<b class="ch ${sg == '+' ? (e ? 'en' : 'an') : 'neg'}">${sg == '+' ? '+' : '−'}${n} ${e ? 'energia' : 'ânimo'}</b>`;
        return '';
      })
      .trim(),
  );
  tp =
    tp ||
    (/^Pequena vitória: /.test(s)
      ? 'vit'
      : /recado novo/.test(s)
        ? 'cel'
        : /^“[^”]*”(, diz [^.]*\.)?$/.test(s)
          ? 'fala'
          : ALERTA.test(s)
            ? 'alerta'
            : !chips && PLACA.test(s)
              ? 'placa'
              : 'nota');
  el.className = 'a-' + tp;
  el.innerHTML =
    '<div class="av">' +
    (tp == 'vit'
      ? RAIO + '<span><small>Pequena vitória</small><b>' + esc(s.slice(17).replace(/!$/, '')) + '</b></span>'
      : tp == 'lug'
        ? '<span><small>' + esc(s.split('|')[0]) + '</small>' + esc(s.split('|')[1] || '') + '</span>'
        : (tp == 'cel' ? FONE : '') +
          (tx ? '<span>' + tx + '</span>' : '') +
          (chips ? '<span class="chs">' + chips + '</span>' : '')) +
    '</div>';
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(tt);
  clearTimeout(tf);
  const forte = tp == 'mis' || tp == 'vit' || /^Novo nível/.test(s);
  tForte = forte ? agora + Math.min(ms, 2600) : 0;
  if (forte) tf = setTimeout(proxAviso, Math.min(ms, 2600) + 30);
  tt = setTimeout(() => {
    el.classList.remove('on');
    setTimeout(proxAviso, 280);
  }, ms);
}
const CHAVE = 'rockpsi';
// avisa quando uma pequena vitória é conquistada: uma de cada vez, um instante depois do que a causou
let vitT = 0;
function vitorias() {
  if (!S.vt) return;
  for (const v of VIT)
    if (!S.vt[v[0]] && v[2]()) {
      S.vt[v[0]] = 1;
      S.xp = (S.xp || 0) + 10;
      clearTimeout(vitT);
      vitT = setTimeout(() => {
        if (mode == 'title') return;
        toast('Pequena vitória: ' + v[0] + '!', 4200);
        good();
      }, 1700);
      break;
    }
}
function save() {
  if (mode == 'title') return;
  vitorias();
  try {
    localStorage.setItem(CHAVE, JSON.stringify(S));
  } catch {}
  // na TV, o progresso segue para o celular, que é quem guarda
  if (RXC) rxSalva();
}
function carrega() {
  for (const k of [CHAVE, 'primeira-semana', CHAVE + '-ontem'])
    try {
      const o = migra(JSON.parse(localStorage.getItem(k)));
      if (o) return o;
    } catch {}
  return null;
}
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
function gasta(min, en = 0, an = 0, m = 0) {
  const e0 = S.en,
    a0 = S.an;
  S.t += min;
  // no modo livre, a noite dura até ele dormir
  if (S.livre) S.t = Math.min(S.t, NOITE);
  S.en = cl(S.en + en, 0, 100);
  S.an = cl(S.an + an, 0, 100);
  S.m += m;
  pop('en', S.en - e0);
  pop('an', S.an - a0);
  pop('m', m);
  hud();
  save();
}
function abre(html, mid) {
  // fala de alguém no meio de um texto também ganha o sotaque (as frases em inglês do ensaio da aula, não)
  if (!/Ensaio da aula/.test(html)) html = aspas(html);
  if ($('ov').hidden && !calm)
    $('box').animate(
      [
        { transform: 'translateY(28px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.15)' },
    );
  // um cartão por cima da cena fecha o menu de falas que estivesse aberto
  fechaMenu();
  mode = 'ui';
  P.alvo = null;
  $('toast').classList.remove('on');
  keys = {};
  $('box').className = '';
  // nos cartões de resultado, vínculo, ânimo e energia viram etiquetas coloridas
  $('box').innerHTML = html.replace(/<b>(Vínculo|Ânimo|Energia)([^<+]*)\+(\d+)<\/b>\.?/g, (m, k, r, n) =>
    +n
      ? `<b class="ch ${k == 'Vínculo' ? 'vi' : k == 'Ânimo' ? 'an' : 'en'}">+${n} ${k.toLowerCase()}${r.trimEnd()}</b>`
      : '',
  );
  $('ov').hidden = false;
  $('ov').className = mid ? 'mid' : '';
  const vs = $('box').querySelector('.vista');
  if (vs) vista(vs);
  $('pad').hidden = true;
  $('box').scrollTop = 0;
}
function fecha() {
  local = '';
  $('ov').hidden = true;
  $('pad').hidden = false;
  mode = 'walk';
}
function ask(html, ops, k, mood, mid, ef) {
  // quando alguém fala, a fala e as respostas saem em mineirês
  if (k) {
    html = mineires(html);
    ops = ops.map((o) => (typeof o == 'string' ? mineires(o) : o && o.t ? { ...o, t: mineires(o.t) } : o));
  }
  return new Promise((r) => {
    const bt = ops
      .map(
        (o, i) =>
          `<button class="op ${ops.length == 1 || o.go ? 'go' : ''}" data-i="${i}" ${o.off ? 'disabled' : ''}>${o.t || o}</button>`,
      )
      .join('');
    abre(
      k
        ? `<canvas class="cena"></canvas><b class="quem">${esc(LOOK[k].n || S.nm)}</b><p class="fala">${html}</p><div class="ops esp">${bt}</div>`
        : html + `<div class="ops">${bt}</div>`,
      mid,
    );
    {
      // o quadro é redesenhado depois da classe, porque ela muda o tamanho dele na tela deitada
      const vs = !k && $('box').querySelector('.vista');
      $('box').className = k ? 'conv' : vs ? 'pano' : '';
      if (vs) vista(vs);
    }
    if (k) {
      const e = cenaConversa($('box').querySelector('.cena'), k, mood, ef),
        pronto = digita($('box').querySelector('.fala'), k, () => {
          e.fala = false;
          $('box').querySelector('.ops')?.classList.remove('esp');
        });
      $('box').onpointerdown = pronto;
    } else $('box').onpointerdown = null;
    $('box')
      .querySelectorAll('.op')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (b.parentNode.classList.contains('esp')) return;
            click();
            vib(8);
            r(+b.dataset.i);
          }),
      );
  });
}
async function say(h, k, m = 1, b = 'Certo') {
  await ask(h, [b], k, m);
  fecha();
}
// pausa: PARADO guarda a hora em que parou (0 = andando); ATRASO, quanto tempo já ficou parado.
// EPOCA muda quando ele sai do meio de algo: o que estava esperando daquela vez não continua
let PARADO = 0,
  ATRASO = 0,
  EPOCA = 0;
const hora3 = () => performance.now() - ATRASO,
  wait = (ms) => {
    const e = EPOCA;
    return new Promise((r) => setTimeout(() => e == EPOCA && r(), ms));
  };
async function fade(f) {
  mode = 'ui';
  iris(1);
  await wait(calm ? 140 : 340);
  f();
  await wait(70);
  iris(0);
}
async function go(sc, x) {
  keys = {};
  P.alvo = null;
  fechaMenu();
  P.papo = null;
  if (P.ato) {
    const a = P.ato;
    P.ato = null;
    a.cancela?.();
  }
  snd(200, 0.12, 'triangle', 0.08, 120);
  await fade(() => {
    if (P.r) S.moto.x = vagaMoto(S.moto.x);
    maoNaPorta(S.sc, sc);
    calaTodos();
    S.sc = sc;
    S.x = x;
    cam = -1e4;
    P.r = false;
    hud();
    save();
  });
  mode = 'walk';
  P.prc = 0;
  misTick();
  if ((sc == 'bar' || sc == 'street') && !navigator.connection?.saveData) setTimeout(() => C3.prepara(), 900);
}
function cansado(n) {
  if (S.en < n) {
    toast(S.nm + ' está exausto. Coma, tome um café ou descanse.');
    return true;
  }
}
function once(k, msg) {
  if (S.done[k]) {
    toast(msg);
    return false;
  }
  S.done[k] = 1;
  return true;
}
function caro(v) {
  if (S.m < v) {
    toast('Dinheiro curto para isso hoje.');
    return true;
  }
}

/* sessões */
const shuf = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((x, y) => x[0] - y[0])
    .map((v) => v[1]);
// plantou: nesta conversa, alguma resposta deixou uma semente que volta dias depois
let plantou = 0;
async function conversa(list, k, id) {
  let pts = 0,
    xi = 0;
  plantou = 0;
  const slow = S.en < 25,
    cheia = S.an < 20 && !S.done.rit,
    clar = S.clar;
  S.clar = false;
  for (const [q, ...os] of list) {
    let o = shuf(os);
    if (clar && o.filter((a) => a[1] > 0).length > 1) o = o.filter((a) => a[1] > 0);
    const who = q.k || k,
      // a fala lembra (ou não) de algo que ficou de um encontro anterior
      fala = q.se ? (S.sem[q.se] != null ? q.t : q.alt) : q.t || q,
      i = await ask(
        fala,
        o.map((a) =>
          (slow || cheia) && a[1] == 2
            ? {
                t: slow ? 'Cansado demais para achar as palavras...' : 'Cabeça cheia: a boa pergunta escapou...',
                off: 1,
              }
            : a[3]
              ? { t: `<i class="tg">${a[3] == 's' ? 'Silêncio' : 'Devolver'}</i>${a[0]}` }
              : a[0],
        ),
        who,
        0,
      );
    pts += o[i][1];
    const se = o[i][4] || (o[i][1] == 2 && id && SEED[id] && SEED[id][xi]);
    if (se && S.sem[se] == null) {
      S.sem[se] = S.day;
      plantou = 1;
    }
    xi++;
    o[i][1] == 2 ? good() : snd(o[i][1] ? 392 : 196, 0.18);
    await ask(o[i][2], ['Continuar'], who, o[i][1] - 0.6, 0, ['ruim', 'meh', 'bom'][o[i][1]]);
  }
  return pts;
}
const veredito = (p) =>
  p >= 4
    ? ['Que encontro!', 'Você perguntou mais do que respondeu, e isso abriu espaço.']
    : p >= 2
      ? ['Um passo de cada vez', 'Houve escuta. Às vezes, uma pergunta aberta vai mais longe que um conselho.']
      : ['Hoje não foi fácil', 'Acontece com todo mundo no começo. A supervisão com a Iara pode ajudar.'];
async function session(w) {
  const key = w == 'caps' ? 'acolh' : 'on';
  if (S.done[key]) return toast(w == 'caps' ? 'O atendimento de hoje já foi feito.' : 'A sessão de hoje já foi feita.');
  const k = quem(w);
  // fim de semana (ou virada do dia com você ainda lá dentro): ninguém marcado
  if (!TALK[k]) return toast(w == 'caps' ? 'Hoje não tem atendimento marcado.' : 'Hoje não tem sessão marcada.');
  if (faltaHoje(w)) return falta(w);
  largaMao();
  // a ordem dos encontros: sessões da história, capítulos novos, retornos e, com vínculo firme, a alta
  const n = S.nt[k] || 0,
    T0 = TALK[k].length,
    C = CAP[k] ? CAP[k].length : 0,
    cp = S.cp[k] || 0,
    A = ALTA[k],
    pronto = A && S.alta[k] == null && n >= T0 && cp >= C && n >= A.min;
  // vínculo que não pegou: depois de já ter faltado, a pessoa pede um tempo e a vaga passa adiante
  if (pronto && fria(k) && S.falt[k]) return pausa(w, k);
  if (cansado(10)) return;
  // a alta vem com vínculo firme; com vínculo morno, ela demora mais alguns encontros
  const alta = pronto && (boa(k) || (!fria(k) && n >= A.min + 4)),
    cap = !alta && n >= T0 && cp < C,
    // retornos: mais curtos, uma pergunta só
    ret = !alta && !cap && n >= T0,
    curta = alta || ret,
    lista = alta ? [A.e] : cap ? CAP[k][cp] : ret ? SEG[k][(n - T0 - cp) % SEG[k].length] : TALK[k][n];
  local = w == 'caps' ? 'caps' : 'on';
  const pts = await conversa(lista, k, n < T0 ? k + ':' + n : ''),
    eq = curta ? pts * 2 : pts,
    volta = plantou;
  S.b[k] = (S.b[k] || 0) + pts;
  S.mx[k] = (S.mx[k] ?? 4 * (S.ns[k] || 0)) + 2 * lista.length;
  S.ns[k] = (S.ns[k] || 0) + 1;
  S.nt[k] = n + 1;
  if (cap) S.cp[k] = cp + 1;
  S.done[key] = 1;
  const pay = w == 'caps' ? 40 : 80,
    xg = 2 + Math.round(Math.max(0, pts) / 2);
  pratica(xg);
  gasta(curta ? 40 : 60, (curta ? -9 : -14) + alivio(w), curta ? eq * 2 - 5 : pts * 2 - 16, w == 'caps' ? 0 : pay);
  if (w == 'caps') S.rec += pay;
  const v = veredito(eq);
  await ask(
    `<h2>${v[0]}</h2><p>${v[1]}</p><p><b>Vínculo +${pts}</b> e +${xg} pontos. ${w == 'caps' ? `R$ ${pay} a receber na sexta` : `R$ ${pay} no Pix`}.</p>${volta ? '<p class="sm">Alguma coisa dita hoje ainda vai voltar, daqui a uns dias.</p>' : ''}`,
    ['Continuar'],
  );
  if (alta) {
    S.alta[k] = S.day;
    const t = (S.tro[k] = vaga(w));
    S.an = cl(S.an + 10, 0, 100);
    pop('an', 10);
    good();
    await ask(
      `<h2>Alta de ${curto(k)}</h2><p>${A.fim}</p><p>${
        t == 'ret'
          ? 'O horário que abriu fica para os retornos de quem já teve alta.'
          : w == 'caps'
            ? `Na vaga, a Nair marcou alguém que está chegando: <b>${curto(t)}</b>.`
            : `No horário que abriu, entra uma pessoa nova: <b>${curto(t)}</b>.`
      }</p>`,
      [{ t: 'Porta aberta', go: 1 }],
    );
    setTimeout(festa, 350);
  }
  // o prontuário entra no segundo dia: no primeiro, o acolhimento já é novidade bastante
  if (w == 'caps' && EVO[S.day] && S.day > 0) {
    local = 'caps';
    const o = shuf(EVO[S.day]),
      i = await ask(
        '<h2>Prontuário</h2><p>Como registrar o atendimento de hoje?</p>',
        o.map((a) => a[0]),
      );
    S.t += 10;
    if (o[i][1]) {
      S.an = cl(S.an + 3, 0, 100);
      pop('an', 3);
      good();
      await ask('Registro claro, respeitoso e útil para a equipe. É isso.', ['Certo'], 'iara', 1);
    } else {
      snd(196, 0.2);
      await ask(o[i][2], ['Entendi'], 'iara', 0);
    }
  }
  fecha();
  hud();
  save();
}
// quem está marcado: depois de uma alta, a vaga passa para alguém novo ou vira retorno de quem já saiu
function quem(w, d = S.day) {
  // no fim de semana do modo livre também tem gente para atender
  const k = ORD[w][d] || (S.livre ? ORIG[w][d % 3] : 0);
  if (!k || S.alta[k] == null || d <= S.alta[k]) return k;
  const t = S.tro[k];
  if (t && t != 'ret') return t;
  const vez = Math.floor(uteis(d) / 3),
    l = ORIG[w].filter((x) => S.alta[x] != null && S.alta[x] < d && !S.saiu[x]);
  return l.length ? l[vez % l.length] : FILA[w][vez % FILA[w].length];
}
// a vaga que abre vai para a próxima pessoa da fila; quando a fila acaba, vira horário de retornos
const vaga = (w) => FILA[w].find((x) => !Object.values(S.tro).includes(x)) || 'ret';
async function pausa(w, k) {
  const key = w == 'caps' ? 'acolh' : 'on',
    nm = curto(k);
  S.alta[k] = S.day;
  S.saiu[k] = 1;
  S.tro[k] = vaga(w);
  S.done[key] = 1;
  S.done['f' + key] = 1;
  gasta(10, 0, -6);
  if (w == 'caps') {
    local = 'caps';
    await ask(
      `Doutor, ${ART[k]} ${nm} pediu para dar um tempo dos atendimentos. Disse que volta quando sentir que adianta.`,
      ['Entendi'],
      'nair',
      0,
    );
    await say(
      'Acontece. Nem todo vínculo pega, e isso também ensina. A porta fica aberta, e tem gente nova chegando para você.',
      'iara',
      0,
    );
  } else
    await say(
      `<h2>${nm} encerrou</h2><p class="msg">${nm}: “Vou parar por enquanto. Obrigad${ART[k]} pelo tempo.”</p><p>Nem todo vínculo pega, e isso também ensina. Vale levar para a supervisão. O horário passa para outra pessoa.</p>`,
    );
}
async function online() {
  if (!capsOn()) return toast('Fim de semana: notebook fechado.');
  if (S.done.on) return toast('Por hoje, notebook fechado.');
  if (!naHora(1080, 9999)) {
    if (S.t < 960) return toast('A sessão online é às 18h.');
    const i = await ask('<h2>Sessão às 18h</h2><p>Quer esperar por aqui?</p>', [
      { t: 'Esperar até as 18h', go: 1 },
      'Fazer outra coisa',
    ]);
    fecha();
    if (i) return;
    S.t = 1080;
    hud();
  }
  if (!naHora(0, 1321)) return toast('Já passou das 22h. A sessão de hoje foi perdida.');
  toast(
    ondeDay() == 'dorme' || ondeDay() == 'boteco'
      ? 'Porta fechada, fone no ouvido: sigilo garantido.'
      : 'A Day põe o fone dela e leva a Pipoca para o canto: sigilo garantido.',
  );
  session('on');
}
async function assem() {
  if (S.done.mus) return toast('A ata já foi assinada por todo mundo.');
  if (cansado(10)) return;
  local = 'caps';
  await ask(
    '<h2>Assembleia</h2><p>Usuários, familiares e equipe decidem juntos. Seu papel é ajudar a palavra a circular.</p>',
    ['Sentar na roda'],
  );
  const p = await conversa(ASS[Math.floor(S.day / 7) % ASS.length], 'nair');
  S.b.grupo += p * 3;
  S.done.mus = 1;
  S.rec += 120;
  pratica(6);
  gasta(170, -20, p * 2 - 7);
  const v = veredito(p);
  await say(
    `<h2>Ata assinada</h2><p>${p >= 3 ? 'Todo mundo falou, e as decisões foram do grupo.' : 'Decidiu-se alguma coisa. Da próxima, dá para abrir mais a roda.'}</p><p><b>Vínculo com o grupo +${p}</b>. R$ 40 a receber.</p>`,
  );
}
async function visita() {
  if (comAco() || comPipoca()) return;
  if (!S.livre && (wd() != 3 || S.t < 480 || S.t > 1080))
    return toast('Casa da Dona Lurdes. A visita é na quinta, das 8h às 18h.');
  if (S.done.vis) return toast('A visita de hoje já foi feita.');
  if (cansado(10)) return;
  largaMao();
  local = 'visita';
  const vl = VIS[Math.floor(S.day / 7) % VIS.length],
    p = await conversa(vl, 'sonia');
  S.b.lurdes += p;
  S.mx.lurdes = (S.mx.lurdes ?? 4 * (S.ns.lurdes || 0)) + 2 * vl.length;
  S.ns.lurdes = (S.ns.lurdes || 0) + 1;
  S.done.vis = 1;
  S.rec += 60;
  pratica(3);
  gasta(60, -12, p * 2 - 10);
  await say(
    `<h2>Visita domiciliar</h2><p>${veredito(p)[1]}</p><p><b>Vínculo com Dona Lurdes +${p}</b>. R$ 60 a receber.</p>`,
  );
}

/* casa */
function cook() {
  if ((S.done.eat || 0) >= 2) return toast('Já comeu bem hoje.');
  if (S.m < 8) return caro(8);
  if (P.ato) return;
  largaMao();
  // ele vai para o fogão e mexe a panela; a comida só existe depois disso
  deFrente(
    186,
    26,
    () => {
      let ch = 0;
      ato({
        l: 'Cozinhando…',
        x: 186,
        y: 72,
        inc: 0.08,
        d: 3.2,
        mexe: 'gira',
        item: 'colher',
        cada: (u, dt) => {
          if (Math.random() < dt * 7)
            part('vapor', 190 + rnd(-5, 5), FL - 76, 1, { c: '#ffffffaa', vy: -34, s: 0.45, l: 1 });
          if ((ch -= dt) < 0) {
            ch = 0.5;
            snd(2400 + Math.random() * 900, 0.09, 'sawtooth', 0.012, 1800);
          }
        },
        fim: () => {
          if (caro(8)) return;
          // com a Day em casa e fora da aula, o jantar é a dois
          const dois = ['cafe', 'plano', 'cama'].includes(ondeDay());
          S.done.eat = (S.done.eat || 0) + 1;
          gasta(30, 18, dois ? 7 : 3, -8);
          good();
          toast(
            dois
              ? 'Arroz, feijão e ovo para dois. A Day faz a salada e escolhe a música. Energia +18'
              : 'Arroz, feijão e ovo. Energia +18',
          );
          come('prato');
        },
      });
    },
    -1,
  );
}
function regar() {
  if (S.done.pl) return toast('Terra úmida. Agora é esperar.');
  if (P.ato) return;
  deFrente(364, 28, (lado) => {
    snd(700, 0.3, 'sine', 0.06, 500);
    ato({
      l: 'Regando…',
      x: 364 + lado * 12,
      y: 62,
      inc: 0.1,
      d: 2.3,
      item: 'regador',
      cada: (u, dt) => {
        if (u > 0.2 && u < 0.88 && Math.random() < dt * 16)
          part('gota', 364 + lado * 1, FL - 62, 1, { w: 2, vy: 30, s: 1, l: 0.45 });
      },
      fim: () => {
        S.done.pl = 1;
        S.pl++;
        gasta(5, 0, 4);
        toast(S.pl > 4 ? 'Está enorme! Ânimo +4' : 'Folha nova a caminho. Ânimo +4');
      },
    });
  });
}
function guitar() {
  if (!once('gui', 'Os vizinhos pediram uma pausa.')) return;
  largaMao();
  [40, 43, 45, 40, 43, 46, 45].forEach((m, i) => setTimeout(() => Som.gt(m, 0.45), i * 230));
  P.gt = T + 2.4;
  P.f = 1;
  gasta(30, -3, 14);
  toast('Volume no dois, alma no onze. Ânimo +14');
  fato('gt');
}
async function vitrola() {
  const ds = DISC.filter((d) => S.disc.includes(d[0])),
    i = await ask(
      `<h2>Vitrola</h2><p>${ds.length} de ${DISC.length} discos na coleção. Os outros estão na Discos Lado B, no centro.</p>`,
      [...ds.map((d) => 'Tocar “' + d[1] + '”'), 'Parar o disco', 'Agora não'],
    );
  fecha();
  if (i < ds.length) {
    S.fone = ds[i][0];
    if (!S.done.vit) {
      S.done.vit = 1;
      gasta(20, 2, 8 + ds.length * 2);
      toast('Ânimo +' + (8 + ds.length * 2));
    }
  } else if (i == ds.length) S.fone = 'auto';
  save();
}
async function bed() {
  const cedo = !S.livre && util() && !S.done.on && S.t < 1320,
    i = await ask(
      `<h2>Cama</h2><p>${cedo ? 'Você ainda tem uma sessão online hoje, das 18h às 22h.' : 'O dia rendeu. Hora de descansar?'}</p>`,
      [{ t: 'Dormir até amanhã', go: 1 }, 'Cochilar uma hora (energia +8)', 'Ainda não'],
    );
  fecha();
  if (i < 2) largaMao();
  if (i == 1) {
    if (!once('nap', 'Um cochilo por dia já está bom.')) return;
    fade(() => gasta(60, 8, 4)).then(() => (mode = 'walk'));
  }
  if (i == 0) startDream();
}
/* rua, centro e parque */
/* feira de sábado e domingo */
// três bancas num mesmo dia valem uma pequena vitória
function banca(k) {
  S.done[k] = 1;
  S.done.fn = (S.done.fn || 0) + 1;
  if (S.done.fn >= 3) S.fe.feira3 = 1;
  const q = { fvn: 'disco', fcr: 'croche', fpl: 'planta' }[k];
  if (q) come(q);
}
/* O que ele compra vai na mão, e o mundo tem regra para isso. Nada fica na mão para sempre.
   Comida some em mordidas (n), bebida em goles, sempre: andando, parado, debaixo do guarda-chuva.
   Louça (louca) é do lugar: não passa da porta. Comida de rua não entra em lugar fechado, e ninguém pilota comendo.
   Sacola, disco e muda (leva) ficam na mão só no caminho a pé: na primeira porta ficam guardados,
   e na moto vão para o baú do banco e seguem lá até em casa. Não voltam para a mão.
   Comida tem preferência na mão; a sacola aparece quando a comida acaba. */
const MAO = {
  pipoca: { n: 8, som: 980, cor: '#fff8dc', nm: 'da pipoca' },
  pastel: { n: 5, som: 520, cor: '#e0a94e', nm: 'do pastel' },
  fruta: { n: 4, som: 300, cor: '#f0921e', nm: 'da fruta' },
  queijo: { n: 3, som: 260, nm: 'do queijo' },
  paoq: { n: 3, som: 300, nm: 'do pão de queijo' },
  prato: { n: 5, som: 620, louca: 1 },
  copinho: { n: 3, bebe: 1, nm: 'do café' },
  xic: { n: 3, bebe: 1, louca: 1 },
  coco: { n: 5, bebe: 1, nm: 'da água de coco' },
  sacola: { leva: 1, baixo: 1, nm: 'Sacola' },
  disco: { leva: 1, baixo: 1, nm: 'Disco' },
  croche: { leva: 1, baixo: 1, nm: 'Embrulho' },
  planta: { leva: 1, nm: 'Muda' },
  marmita: { n: 6, som: 300, cor: '#fffaf0', nm: 'da marmita' },
  coxinha: { n: 4, som: 520, cor: '#d99a3e', nm: 'da coxinha' },
  acai: { n: 5, som: 240, cor: '#4a1c4f', nm: 'do açaí' },
  pao: { n: 4, som: 420, cor: '#e8c68a', nm: 'do pão' },
};
const AOARLIVRE = ['street', 'praca', 'feira', 'avenida', 'pousada'];
function come(k, depois) {
  const q = MAO[k];
  if (!q) return;
  if (q.leva) {
    P.leva = k;
    P.levaSc = S.sc;
  } else P.mao = { k, n: q.n || 0, t: T + 1.2, T0: T, depois };
}
// larga o que tem na mão quando a situação pede. Devolve o que era, para quem quiser contar
function largaMao() {
  const m = P.mao;
  if (!m) return null;
  P.mao = null;
  // a fruta e o queijo da feira vêm com sacola e copinho: comeu depressa, o resto continua com ele
  if (m.depois && MAO[m.depois]?.leva) {
    P.leva = m.depois;
    P.levaSc = S.sc;
  }
  return m.k;
}
// ao trocar de lugar: louça fica onde foi servida; comida de rua não entra em lugar fechado (em casa, pode)
function maoNaPorta(de, para) {
  const m = P.mao;
  if (
    m &&
    (MAO[m.k].louca || !((AOARLIVRE.includes(de) || de == para) && (AOARLIVRE.includes(para) || para == 'home')))
  )
    largaMao();
  // a sacola só anda na mão no caminho: entrou em algum lugar, ficou guardada (em casa, foi para o lugar dela)
  if (P.leva && !AOARLIVRE.includes(para)) P.leva = null;
}
// uma mordida de cada vez: a mão sobe, faz barulho de comida, caem uns farelos, e o saquinho vai esvaziando
/* Atos: o que o botão diz, o corpo faz. Enquanto dura, ele fica ali; no fim, vem o efeito.
   x: onde está a coisa; y: altura da mão acima do chão; ag: quanto ele se agacha; inc: quanto se inclina para ela;
   d: duração; mexe: como a mão se move ('afaga', 'gira', 'joga', 'corre'); item: o que ele segura;
   cada(u, dt): o que acontece durante; fim(): o efeito; cancela(): se a cena mudar no meio */
function ato(o) {
  if (P.ato) return;
  fechaMenu();
  keys = {};
  P.alvo = null;
  if (o.x != null && Math.abs(o.x - S.x) > 2) P.f = Math.sign(o.x - S.x);
  P.ato = { t0: T, d: 2, x: S.x + 22 * P.f, y: 40, ag: 0, inc: 0, ...o };
  // correndo, sentado ou com o celular na mão, o braço não aponta para lugar nenhum
  if (o.mexe == 'corre' || o.mexe == 'foto' || o.senta) P.ato.semMao = 1;
}
// onde está a coisa em que ele acabou de mexer
const aquiX = () => (near && Number.isFinite(near.x) ? near.x : S.x);
// ir até um ponto exato (sentar no banco, por exemplo) e só então agir
function vaiAte(x, f) {
  if (Math.abs(S.x - x) < 3) return f();
  P.alvo = { x, auto: { f }, t: T };
}
// olhar uma coisa: ele para, leva a mão ao queixo, e só então vem o que ele viu
function olha(f, o = {}) {
  if (P.ato) return;
  ato({ l: o.l || 'Olhando…', d: o.d || 1.5, x: S.x + 9 * P.f, y: 69, mexe: 'pensa', fim: f });
}
// quanto do gesto está armado: entra e sai macio
const atoEnv = () => {
  const a = P.ato;
  if (!a) return 0;
  const u = T - a.t0,
    e = cl(Math.min(u / 0.34, (a.d - u) / 0.3), 0, 1);
  return e * e * (3 - 2 * e);
};
function atoTick(dt) {
  const a = P.ato;
  if (!a) {
    // sem gesto não há carinho: a Pipoca nunca fica presa na pose
    if (PIP.car && T - PIP.car.t0 > 0.3) PIP.car = null;
    return;
  }
  if (mode != 'walk' || P.r) {
    P.ato = null;
    a.cancela?.();
    return;
  }
  const u = (T - a.t0) / a.d;
  a.cada?.(Math.min(1, u), dt);
  if (u >= 1) {
    P.ato = null;
    a.fim?.();
  }
}
// onde a mão está agora, medido a partir dos pés dele: [para a frente, altura (para cima é negativo), peso]
function atoMira(a, e) {
  const t = T - a.t0;
  let dx = (a.x - S.x) * P.f,
    y = -a.y - 9;
  if (a.mexe == 'afaga') {
    dx += Math.sin(t * 7.5) * 4.2;
    y += Math.cos(t * 15) * 1.1;
  } else if (a.mexe == 'pensa') {
    y += Math.sin(t * 5) * 0.8;
  } else if (a.mexe == 'gira') {
    dx += Math.cos(t * 8) * 3.2;
    y += Math.sin(t * 8) * 1.6;
  } else if (a.mexe == 'joga') {
    // o braço arma atrás e solta para a frente e para cima
    const p = (t * 1.2) % 1,
      k = p < 0.62 ? p / 0.62 : 1 - (p - 0.62) / 0.38,
      s = k * k * (3 - 2 * k);
    dx = 3 + 21 * s;
    y = -40 - 34 * s;
  }
  return [dx, y, e];
}
// o que ele segura durante o gesto, desenhado na mão
function atoItem(a, e) {
  if (e < 0.45) return;
  const [dx, y] = atoMira(a, e);
  c.save();
  c.globalAlpha = cl((e - 0.45) * 5, 0, 1);
  c.translate(S.x + P.f * dx, FL + 9 + y);
  c.scale(P.f, 1);
  if (a.item == 'regador') {
    c.rotate(0.3);
    R(c, -8, -7, 16, 13, 3, '#3c6fb0');
    Ln(c, 3.2, '#3c6fb0', 8, -1, 20, -7);
    O(c, 20.5, -7.4, 2.4, '#2f5a94');
    Ln(c, 2.2, '#2f5a94', -7, -5, -12, 2, -7, 5);
  } else if (a.item == 'colher') {
    Ln(c, 2.4, '#c9a36a', 1, 1, 4, 13);
  } else if (a.item == 'fosforo') {
    Ln(c, 1.7, '#c9a36a', 0, 2, 8, -2);
    O(c, 9, -3.2, 1.9, '#ffcf5a', 2.8);
    O(c, 9, -2.8, 0.9, '#fff6d8', 1.5);
  } else if (a.item == 'copinho') {
    R(c, 1, -4, 6, 8, [1, 1, 2, 2], '#fffaf0');
  }
  c.restore();
}
// para agir sobre uma coisa, ele fica a um passo dela, de frente
function deFrente(x, dist, f, forca) {
  const w = SC[S.sc].w;
  let lado = forca || (S.x <= x ? -1 : 1);
  if (x + lado * dist < 18 || x + lado * dist > w - 18) lado = -lado;
  const px = x + lado * dist,
    vai = () => {
      P.f = -lado;
      f(lado);
    };
  if (Math.abs(S.x - px) < 3) return vai();
  P.alvo = { x: px, auto: { f: vai }, t: T };
}
// no trabalho, no bar ou no café, a sacola fica guardada: só aparece na mão ao ar livre e na loja onde foi comprada
const levaVis = () =>
  P.leva && (AOARLIVRE.includes(S.sc) || S.sc == P.levaSc) ? [P.leva, 0, MAO[P.leva].baixo ? 1 : 0] : 0;
function maoAnda() {
  const m = P.mao;
  // em casa, o que veio da rua vai para o lugar: pão na mesa, disco na estante, muda na janela
  if (P.leva && S.sc == 'home') P.leva = null;
  if (!m) return levaVis();
  const q = MAO[m.k];
  let u = 0;
  if (mode == 'walk' && !P.r) {
    const d = T - m.t;
    if (d > 0) {
      u = Math.sin(Math.min(1, d / 0.95) * Math.PI);
      if (d > 0.4 && !m.s) {
        m.s = 1;
        if (q.bebe) snd(240, 0.09, 'sine', 0.018, 180);
        else {
          snd(q.som, 0.035, 'square', 0.014, q.som * 0.6);
          if (!calm) part('farelo', S.x + P.f * 13, FL - 32, 3, { s: 0.5, l: 0.55, w: 2, vy: -40, c: q.cor });
        }
      }
      if (d > 0.95) {
        m.s = 0;
        m.t = T + (P.mv ? 1.7 : 1.15) + Math.random() * 0.7;
        if (--m.n <= 0) {
          P.mao = null;
          if (m.depois) come(m.depois);
        }
      }
    }
  }
  return P.mao ? [P.mao.k, P.mao == m ? u : 0, 0] : levaVis();
}
function feiraFruta() {
  if (S.done.ffr) return toast('“Leva mais nada não, doutor? Semana que vem tem caqui.”');
  if (caro(12)) return;
  banca('ffr');
  gasta(8, 12, 4, -12);
  good();
  toast('Uma tangerina descascada ali mesmo e a sacola da semana. Energia +12');
  come('fruta', 'sacola');
}
function feiraTapioca() {
  if (S.done.ftp) return toast('“O fresco de hoje acabou, doutor. Semana que vem trago do curado.”');
  if (caro(14)) return;
  banca('ftp');
  gasta(15, 18, 6, -14);
  good();
  toast('Queijo fresco com goiabada e um café coado na hora, no copinho. Energia +18');
  come('queijo', 'copinho');
}
async function feiraVinil() {
  if (S.done.fvn) return toast('Você já fuçou a caixa inteira hoje.');
  const d = DISC.find((q) => !S.disc.includes(q[0]));
  if (!d) {
    S.done.fvn = 1;
    gasta(10, 0, 4);
    return toast('Capas lindas, mas todas você já tem em casa. Ânimo +4');
  }
  const i = await ask(
    '<h2>Vinis usados</h2><p>Capa gasta, disco inteiro. O moço jura que foi de um único dono, que só ouvia aos domingos.</p>',
    [`“${d[1]}”: R$ 30`, 'Só fuçar a caixa'],
  );
  fecha();
  if (i || caro(30)) {
    if (i) {
      S.done.fvn = 1;
      gasta(10, 0, 4);
      toast('Dedos empoeirados e nenhuma compra. Ânimo +4');
    }
    return;
  }
  banca('fvn');
  S.disc.push(d[0]);
  S.fone = d[0];
  setTimeout(festa, 300);
  gasta(15, 0, 14, -30);
  good();
  toast('“' + d[1] + '” é seu, e mais barato que na loja! Ânimo +14');
}
async function feiraCroche() {
  if (S.done.fcr)
    return toast(lurdesNaFeira() ? 'Dona Lurdes acena, ocupada com uma freguesa.' : 'Já levou sua lembrança de hoje.');
  if (!lurdesNaFeira()) {
    if (caro(8)) return;
    banca('fcr');
    gasta(8, 0, 5, -8);
    return toast('Um chaveiro feito na oficina de arte do CAPS. Ânimo +5');
  }
  const i = await ask(
    S.fe.pano
      ? 'Olha o doutor de novo! Hoje tem ponto novo: abacaxi. Demorei três noites.'
      : 'Olha só quem veio! Pano azul e plaquinha, do jeito que eu falei. Vendi dois antes das nove.',
    ['Levar um paninho (R$ 15)', 'Só passar para cumprimentar'],
    'lurdes',
    1,
  );
  fecha();
  if (i || caro(15)) {
    if (i) {
      S.done.fcr = 1;
      gasta(5, 0, 6);
      toast('Ela ajeita a plaquinha, toda prosa. Ânimo +6');
    }
    return;
  }
  banca('fcr');
  S.fe.pano = 1;
  gasta(8, 0, 10, -15);
  good();
  toast('Ela embrulha em papel de pão e faz questão de dar o troco certo. Ânimo +10');
}
async function feiraPlanta() {
  if (S.done.fpl)
    return toast(
      joaquimNaFeira()
        ? 'Seu Joaquim explica a rega para uma moça, sem pressa.'
        : 'O vasinho de hoje já está na sacola.',
    );
  if (!joaquimNaFeira()) {
    if (caro(8)) return;
    banca('fpl');
    gasta(8, 0, 5, -8);
    return toast('Um vasinho de hortelã para a janela de casa. Ânimo +5');
  }
  const i = await ask(
    'Esta é manjericão. Ela dizia que espanta tristeza. Eu acho que é só cheiroso, mas não discuto.',
    ['Levar a muda (R$ 8)', 'Só dar bom-dia'],
    'joaquim',
    1,
  );
  fecha();
  if (i || caro(8)) {
    if (i) {
      S.done.fpl = 1;
      gasta(5, 0, 6);
      toast('Ele tira a boina para cumprimentar. Ânimo +6');
    }
    return;
  }
  banca('fpl');
  S.fe.muda = 1;
  gasta(8, 0, 10, -8);
  good();
  toast('No papelzinho: “regar de manhã, conversar à tarde”. Ânimo +10');
}
function feiraMusico() {
  if (!once('fmu', 'Ele agradece com a cabeça e emenda outra.')) return;
  const m = S.m >= 2 ? -2 : 0;
  gasta(15, 0, 7, m);
  toast(
    'Blues de três acordes num amplificador de pilha.' + (m ? ' Você deixa uma moeda no chapéu.' : '') + ' Ânimo +7',
  );
}
/* sexta de rock no Queens */
async function show() {
  if (S.done.show)
    return toast(S.livre ? 'O bis já foi. Agora é ouvir de qualquer canto.' : 'O bis já foi. Sexta que vem tem mais.');
  if (cansado(12)) return;
  const raf = brotou('banda', 3),
    caio = brotou('caio', 7),
    i = await ask(
      `<h2>${S.livre ? 'Noite de rock' : 'Sexta de rock'}</h2><p>Hoje no Queens Pub: <b>Fuzz da Serra</b>.${raf ? ' Na abertura, a banda do Rafael.' : caio ? ' Na abertura, o Caio.' : ''}</p><p>Couvert: R$ 15.</p>`,
      [{ t: 'Ir para a frente do palco', go: 1 }, 'Ficar no fundo, perto do balcão', 'Hoje não'],
    );
  fecha();
  if (i == 2 || caro(15)) return;
  S.done.show = 1;
  S.fe.show = 1;
  // no gargarejo: uns segundos de show de verdade, antes de a noite virar lembrança
  if (!i && !P.ato)
    await new Promise((r) => {
      P.f = 1;
      P.festa = T + 1.2;
      ato({ l: 'No gargarejo…', d: calm ? 2 : 7, x: S.x + 9, som: 1, semMao: 1, fim: r, cancela: r });
    });
  const an = (i ? 14 : 22) + (raf || caio ? 6 : 0);
  gasta(i ? 60 : 70, i ? -4 : -10, an, -15);
  good();
  setTimeout(festa, 350);
  await say(
    `<h2>${i ? 'Do fundo do bar' : 'No gargarejo'}</h2><p>${
      i
        ? 'Encostado no balcão, com o copo suando na mão. A Cris aumenta o som de propósito quando você pede a conta.'
        : 'Três acordes, o bumbo batendo no peito e a camiseta grudada. Na última música, o Queens inteiro cantou o refrão errado, junto.'
    }${
      raf
        ? ' O Rafael abriu a noite no pandeiro. Quando te viu, levantou o instrumento sem perder o tempo.'
        : caio
          ? ' O Caio abriu a noite. Andou os oito metros, errou um verso e seguiu tocando.'
          : ''
    }${turmaOn() ? ' Lá da mesa, entre uma música e outra, o Kaikin gritou “eeeeeee”. Todas as vezes.' : ''}${ondeDay() == 'queens' ? ' A Day cantou o refrão mais alto que a vocalista.' : ''}</p><p><b>Ânimo +${an}</b>.</p>`,
  );
}
function snack() {
  if (!naHora(450, 1201)) return toast('Seu Arnaldo já guardou a chapa.');
  if (S.done.sn) return toast('“Amanhã tem mais, doutor! Hoje acabou tudinho.”');
  if (caro(15)) return;
  S.done.sn = 1;
  gasta(10, 16, 4, -15);
  good();
  toast('Pastel com caldo de cana. Energia +16');
  come('pastel');
}
function petcat() {
  if (P.ato) return;
  const gx = RUA.gato,
    primeira = !S.done.cat;
  deFrente(gx + 4, 27, (lado) => {
    P.gato = T + 2.7;
    let rr = 0;
    ato({
      l: 'Fazendo carinho…',
      x: gx + (lado > 0 ? 12 : -2),
      y: 27,
      ag: 1,
      inc: 0.44,
      d: 2.6,
      mexe: 'afaga',
      cada: (u, dt) => {
        // ronronar: um motorzinho grave, de pouco em pouco
        if ((rr -= dt) < 0) {
          rr = 0.55;
          snd(90, 0.5, 'sawtooth', 0.04, 72);
        }
        if (u > 0.2 && Math.random() < dt * 2.4)
          part('cor', gx + 6 - lado * rnd(0, 12), FL - 44, 1, { s: 0.5, l: 0.9, w: 3 });
      },
      cancela: () => (P.gato = 0),
      fim: () => {
        if (!primeira) return toast('O gato já está satisfeito. Mais ou menos.');
        S.done.cat = 1;
        S.gato++;
        if (S.gato == 3) festa();
        gasta(5, 2, 8);
        toast(S.gato >= 3 ? 'O gato foi atrás de você. Agora ele mora na sua cama.' : 'Prrrrr. Ânimo +8');
      },
    });
  });
}
function rio() {
  olha(() => rio_());
}
function rio_() {
  const n = !S.done.rio;
  S.done.rio = 1;
  if (n) gasta(5, 0, 5);
  toast(RIO[S.day % RIO.length] + (n ? ' Ânimo +5' : ''));
  fato('rio');
}
/* Praça Odilon Rezende e Praça Pelé: pipoca, banco, a placa do nome da cidade, o sino, a banda de domingo e o bronze */
function pracaPipoca() {
  if (!naHora(540, 9999)) return toast('“O óleo ainda está esquentando, doutor. Volta daqui a pouco.”');
  if (!naHora(0, 1291)) return toast('“Por hoje o milho acabou. Amanhã tem mais.”');
  if (S.done.ppc) return toast('“Já levou a sua, doutor. Pipoca demais dá sede.”');
  if (caro(6)) return;
  S.done.ppc = 1;
  gasta(5, 8, 4, -6);
  good();
  toast(
    S.pas
      ? 'Pipoca quente no saquinho de papel. A Pipoca atende pelo nome e ganha três. Energia +8'
      : 'Pipoca salgada no saquinho de papel, ainda quente. Energia +8',
  );
  come('pipoca');
}
async function pracaBanco() {
  if (!once('pbn', 'O banco já deu o descanso de hoje.')) return;
  await ask(`<h2>Banco da praça</h2><p>${PRACA[S.day % PRACA.length]}</p>`, ['Levantar']);
  fecha();
  gasta(15, 4, 9);
  toast('Quinze minutos de praça. Ânimo +9, energia +4');
}
async function pracaPlaca() {
  const n = !S.fe.pl;
  S.fe.pl = 1;
  await say(
    '<h2>Três Corações</h2><p>A placa conta três histórias para o nome, e a cidade nunca escolheu uma só:</p><ul class="tut"><li>a capela de 1760, erguida aos Sagrados Corações de Jesus, Maria e José;</li><li>as voltas do Rio Verde, que do alto desenham três corações;</li><li>três boiadeiros de passagem que se apaixonaram por três moças daqui.</li></ul><p>Você fica com a do rio. A Day, com certeza, com a dos boiadeiros.</p>',
  );
  if (n) {
    gasta(5, 0, 4);
    toast('Agora dá para explicar o nome da cidade a quem vem de fora. Ânimo +4');
  }
}
/* dentro da Matriz: silêncio, vela, vitral e a pia batismal */
async function matrizBanco() {
  if (!once('mbn', 'Você já teve o seu silêncio de hoje. Ele continua aqui amanhã.')) return;
  await ask(
    '<h2>Banco da Matriz</h2><p>Madeira encerada, eco de passos e ninguém esperando resposta. Acompanhe o círculo: ele cresce, você inspira; ele diminui, você solta o ar.</p><div class="resp"><i></i></div>',
    ['Levantar'],
  );
  fecha();
  gasta(20, 4, 12);
  toast('Vinte minutos sem ninguém precisar de você. Ânimo +12, energia +4');
}
function matrizVela() {
  if (S.done.vela) return toast('A sua vela de hoje ainda está acesa.');
  if (S.m < 2) return caro(2);
  if (P.ato) return;
  // a chama só aparece quando a mão dele chega no pavio
  deFrente(261, 25, () =>
    ato({
      l: 'Acendendo a vela…',
      x: 261,
      y: 54,
      inc: 0.1,
      d: 2.2,
      item: 'fosforo',
      cada: (u) => {
        if (u > 0.55 && !S.done.vela) {
          S.done.vela = 1;
          snd(1400, 0.25, 'sine', 0.02, 900);
        }
      },
      fim: () => {
        S.done.vela = 1;
        gasta(5, 0, 5, -2);
        toast(
          'Você acende uma vela. Não é pedido nem promessa: é um jeito de pensar em alguém com calma. Ânimo +5',
          4400,
        );
      },
    }),
  );
}
function matrizVitral() {
  olha(() => matrizVitral_());
}
function matrizVitral_() {
  const n = !S.done.vit;
  S.done.vit = 1;
  if (n) gasta(5, 0, 4);
  toast(
    (nightK(S.t) > 0.5
      ? 'De noite o vitral apaga, e dá para ver só o chumbo desenhando as figuras.'
      : [
          'A luz atravessa o vidro e cai colorida no piso xadrez. Um quadrado fica azul, o outro, vermelho.',
          'O sol anda e a mancha de cor anda junto, um banco por hora.',
        ][S.day % 2]) + (n ? ' Ânimo +4' : ''),
    4200,
  );
}
function matrizPia() {
  olha(() => matrizPia_());
}
function matrizPia_() {
  S.fe.pia = 1;
  toast('Pedra gasta e uma plaquinha de bronze: foi nesta pia que batizaram o menino que virou Rei do futebol.', 4600);
}
function pracaCoreto() {
  if (!bandaOn()) return toast('Domingo de manhã tem banda no coreto. Hoje, só um pardal ensaiando.');
  if (!once('pbd', 'A banda emenda outro dobrado. O maestro nem olha a partitura.')) return;
  gasta(20, 0, 10);
  good();
  toast(
    'A banda toca um dobrado e, do nada, um rock antigo em arranjo de tuba. Você reconhece no terceiro compasso. Ânimo +10',
    4600,
  );
}
function pracaEstatua() {
  olha(() => pracaEstatua_());
}
function pracaEstatua_() {
  const n = !S.fe.es;
  S.fe.es = 1;
  if (n) gasta(5, 0, 4);
  toast(
    [
      'Bronze, bola no pé e a placa: “Terra do Rei”. O maior camisa 10 nasceu aqui, e nenhum menino da praça deixa esquecer.',
      'Um turista imita a pose da estátua para a foto. Um menino que passa corrige o braço dele.',
      'Na cidade, toda pelada tem um camisa 10. Às vezes, onze.',
    ][S.day % 3] + (n ? ' Ânimo +4' : ''),
    4400,
  );
}
/* Caixinha do consultório: o sonho de quem acabou de se formar. Guardar rende conforto para o trabalho de agora. */
const CX = [
    [300, 'uma poltrona de segunda mão', 'as sessões online cansam menos'],
    [800, 'uma luminária e uma espada-de-são-jorge', 'você acorda com mais ânimo'],
    [2000, 'a placa de latão: “Psicólogo”', 'o consultório já tem nome, só falta a porta'],
  ],
  cxTem = (i) => (S.cx || 0) >= CX[i][0];
async function caixinha() {
  const cx = S.cx || 0,
    prox = CX.find((q) => cx < q[0]),
    vs = [50, 100, 300].filter((v) => S.m >= v + 20),
    i = await ask(
      `<h2>Caixinha do consultório</h2><p>Um vidro de conserva com etiqueta, na prateleira. Dentro, <b>R$ ${cx}</b>.</p><p>${prox ? `Faltam R$ ${prox[0] - cx} para ${prox[1]}: ${prox[2]}.` : 'O que dava para comprar de segunda mão já está comprado. Agora é continuar.'}</p>${CX.filter(
        (q) => cx >= q[0],
      )
        .map((q) => `<p class="sm">Já tem ${q[1]}.</p>`)
        .join('')}${vs.length ? '' : '<p class="sm">Hoje não sobra para guardar. Fica para depois da sexta.</p>'}`,
      [...vs.map((v) => `Guardar R$ ${v}`), 'Deixar para depois'],
    );
  fecha();
  if (i >= vs.length) return;
  const antes = CX.filter((q) => cx >= q[0]).length;
  S.cx = cx + vs[i];
  gasta(2, 0, 3, -vs[i]);
  snd(880, 0.07, 'triangle', 0.06, 1320);
  if (CX.filter((q) => S.cx >= q[0]).length > antes) {
    good();
    setTimeout(festa, 250);
    toast(`Deu para comprar ${CX[antes][1]}. Agora ${CX[antes][2]}.`, 5600);
  } else toast(`R$ ${vs[i]} na caixinha. O vidro pesa um pouco mais. Ânimo +3`);
}
// fonte luminosa da Praça Odilon: de dia, o barulho d'água; à noite, as cores
function pracaFonte() {
  olha(() => pracaFonte_());
}
function pracaFonte_() {
  const noite = nightK(S.t) > 0.4;
  if (!once('fnt', noite ? 'As cores da fonte se revezam, sem pressa nenhuma.' : 'A água sobe, cai e recomeça.'))
    return;
  gasta(8, 0, 5);
  toast(
    noite
      ? 'A fonte acende: rosa, azul, amarelo. Duas crianças tentam adivinhar a próxima cor e erram felizes. Ânimo +5'
      : 'Você fica um tempo ouvindo a fonte. Um vento leva o borrifo até o seu rosto, como quem chama. Ânimo +5',
    4400,
  );
}
// Café do Pedrinho: os senhores comentam a vida da cidade, inclusive o que você anda fazendo
function prosaCafe() {
  const n = !S.done.prv,
    eco = [
      S.fe.la && '“Viram a Lurdes do crochê no armarinho?” “Sozinha?” “Com o doutor do lado. Mas foi ela que pagou.”',
      S.fe.expo &&
        '“Tem quadro do pessoal do CAPS na Casa da Cultura.” “Bonito?” “Tem um azul lá que eu levava para casa.”',
      S.fe.pand &&
        '“A banda agora tem pandeiro.” “Banda de sopro com pandeiro?” “E ficou melhor. Não conta para o maestro.”',
      S.fe.cant >= 4 &&
        '“Plantaram cravo no canteiro da praça.” “A prefeitura?” “Que prefeitura! O pessoal da horta do CAPS.”',
      S.fe.festa && '“Festa boa, a do CAPS.” “Fui pelo torresmo.” “Todo mundo foi pelo torresmo. Ficou pelo resto.”',
      S.fe.aprov &&
        '“A professora de inglês abriu turma nova.” “A namorada do doutor?” “Essa. Agora ele é que é o namorado da teacher.”',
      S.fe.bola && '“O doutor fez três gols no Dudu.” “No Dudu? O menino pega tudo!” “Pegava.”',
    ].filter(Boolean),
    l = [...eco, ...PROSAV];
  S.done.prv = (S.done.prv || 0) + 1;
  if (n) gasta(10, 0, 5);
  toast(l[(S.day * 3 + S.done.prv) % l.length] + (n ? ' Ânimo +5' : ''), 5200, 'nota');
}
function pracaCanteiro() {
  const ct = S.fe.cant || 0;
  if (ct < 4)
    return olha(() =>
      toast(
        ct
          ? 'As mudas do CAPS estão pegando. Alguém pôs uma pedrinha em volta de cada uma.'
          : 'Um canteiro só de terra, com a marca de onde já teve flor.',
      ),
    );
  if (S.done.rcn) return toast('Os cravos do CAPS já beberam hoje.');
  if (P.ato) return;
  const cx = aquiX();
  deFrente(cx, 28, (lado) =>
    ato({
      l: 'Regando…',
      x: cx + lado * 12,
      y: 44,
      inc: 0.26,
      ag: 0.25,
      d: 2.3,
      item: 'regador',
      cada: (u, dt) => {
        if (u > 0.2 && u < 0.88 && Math.random() < dt * 16)
          part('gota', cx + lado * 1, FL - 44, 1, { w: 2, vy: 30, s: 1, l: 0.4 });
      },
      fim: () => {
        S.done.rcn = 1;
        gasta(8, 0, 4);
        toast('Você rega os cravos do CAPS. Uma senhora avisa que “de tarde é melhor”. Ânimo +4');
      },
    }),
  );
}
function pracaArmarinho() {
  olha(() => pracaArmarinho_());
}
function pracaArmarinho_() {
  toast(
    'Novelos de todas as cores, botões em potes de vidro e uma fita métrica no pescoço da dona. Você não sabe tricotar. Ainda.',
    4200,
  );
}
function entraCultura() {
  if (comAco() || comPipoca()) return;
  if (!naHora(540, 1020) || (wd() == 6 && !S.livre))
    return toast('A Casa da Cultura abre de segunda a sábado, das 9h às 17h.');
  go('cultura', 72);
}
function culturaLivro() {
  if (!once('clv', 'Sua assinatura de hoje já está no livro de visitas.')) return;
  gasta(5, 0, 3);
  toast(
    'Você assina o livro de visitas. Antes do seu nome, uma excursão de escola inteira, em letra de forma. Ânimo +3',
    4200,
  );
}
function culturaFotos() {
  olha(() => culturaFotos_());
}
function culturaFotos_() {
  toast(
    [
      'A locomotiva da Minas & Rio, em 1884. O trem chegou, e a vila virou cidade no mesmo ano.',
      'A ponte do Rio Verde em preto e branco, com meninos pescando onde hoje você se encosta para olhar o rio.',
      'A Matriz numa foto amarelada. Alguém anotou a data a lápis, e o lápis sumiu.',
    ][(S.done.cft = (S.done.cft || 0) + 1) % 3],
    4400,
  );
}
function culturaParede() {
  toast(
    S.fe.expo
      ? 'Seis trabalhos da oficina de arte do CAPS, cada um com nome e sobrenome na plaquinha.'
      : 'Uma parede branca, com seis ganchos e nenhuma moldura. A Marta diz que está “esperando proposta”.',
    4200,
  );
}
function culturaRei() {
  olha(() => culturaRei_());
}
function culturaRei_() {
  toast('Uma camisa 10 amarela, uma bola de capotão e uma taça. A legenda diz só: “Daqui saiu o Rei”.', 4200);
}
// o sino da Matriz bate a hora cheia para quem está por perto, na rua
function sino(h) {
  const k = ((h + 11) % 12) + 1,
    W = [
      '',
      'uma hora',
      'duas horas',
      'três horas',
      'quatro horas',
      'cinco horas',
      'seis horas',
      'sete horas',
      'oito horas',
      'nove horas',
      'dez horas',
      'onze horas',
      'doze',
    ];
  for (let i = 0; i < Math.min(k, 3); i++)
    setTimeout(() => {
      snd(659, 1.3, 'sine', 0.06, 655);
      snd(1318, 0.5, 'sine', 0.018, 1310);
    }, i * 950);
  S.fe.si = 1;
  toast(
    h == 18
      ? 'Seis da tarde: o sino da Matriz e, logo depois, a Ave-Maria no alto-falante da torre.'
      : h == 12
        ? 'Meio-dia no sino da Matriz. Os pombos nem se mexem.'
        : 'O sino da Matriz bate ' + (h % 24 == 0 ? 'meia-noite' : W[k]) + '.',
    3600,
    'leve',
  );
}
function entra(sc, a, b, msg) {
  if (comAco() || (sc != 'boteco' && comPipoca())) return;
  if (!naHora(a, b)) return toast(msg);
  if (S.pas) toast('No Bar do Russo pode: a Pipoca deita embaixo da mesa de ferro.', 3600);
  go(sc, 72);
}
async function enterCaps() {
  if (comAco() || comPipoca()) return;
  if (!capsOn()) return toast('Fim de semana: o CAPS abre na segunda.');
  if (!naHora(0, 1020)) return toast('O CAPS funciona das 7h30 às 17h.');
  if (!naHora(450, 9999)) {
    S.t = 450;
    toast(S.nm + ' esperou o portão abrir.');
  }
  await go('caps', 72);
  if (!S.vis.caps) {
    S.vis.caps = 1;
    local = 'caps';
    await say(
      'Primeiro dia, doutor! Aqui a porta fica aberta: quem precisa de cuidado em saúde mental chega, fica e participa. Tem atendimento todo dia e uma atividade de grupo por manhã: a grade da semana está aqui no quadro. Hoje é oficina de arte. A Dona Lurdes já está esperando na poltrona.',
      'nair',
    );
  }
  if (faltaHoje('caps')) await falta('caps');
}
function correr() {
  if (S.done.run) return toast('As pernas pedem descanso.');
  if (cansado(20)) return;
  if (P.ato) return;
  largaMao();
  // ele corre de verdade: vai, volta e passa de novo, antes de o cansaço bom chegar
  const x0 = S.x,
    w = SC[S.sc].w,
    A = Math.min(150, x0 - 30, w - 30 - x0);
  let xa = x0,
    pp = 0;
  ato({
    l: 'Correndo…',
    d: 6,
    inc: 0.14,
    mexe: 'corre',
    cada: (u) => {
      const e = Math.min(1, u * 8, (1 - u) * 8);
      S.x = x0 + Math.sin(u * Math.PI * 3) * A;
      const dx = S.x - xa;
      xa = S.x;
      if (Math.abs(dx) > 0.05) P.f = Math.sign(dx);
      P.mv = e > 0.1;
      P.w += Math.abs(dx) * 0.085;
      const p = Math.floor(P.w / Math.PI);
      if (p != pp) {
        pp = p;
        snd(170, 0.04, 'triangle', 0.02);
        part('poeira', S.x - P.f * 6, FL + 11, 1, { s: 0.3, l: 0.5, w: 2 });
      }
    },
    cancela: () => (S.x = x0),
    fim: () => {
      S.x = x0;
      S.done.run = 1;
      gasta(30, -8, 16);
      good();
      toast('Três voltas no lago. Energia −8, ânimo +16');
    },
  });
}
async function banco() {
  if (!once('ban', 'Já descansou aqui hoje. O banco agradece.')) return;
  await ask(
    '<h2>Banco do lago</h2><p>Celular no bolso. Acompanhe o círculo: ele cresce, você inspira; ele diminui, você solta o ar.</p><div class="resp"><i></i></div>',
    ['Levantar'],
  );
  fecha();
  gasta(20, 5, 12);
  toast('Ânimo +12, energia +5');
}
function patos() {
  if (S.done.pat) return toast('Os patos já estão satisfeitos.');
  if (P.ato) return;
  let j = -1;
  P.f = 1;
  ato({
    l: 'Jogando couve…',
    d: 2.5,
    mexe: 'joga',
    inc: 0.06,
    cada: (u) => {
      // a cada arremesso, as folhinhas voam para a água
      const k = Math.floor((T - P.ato.t0) * 1.2 + 0.38);
      if (k > j) {
        j = k;
        if (k > 0) {
          for (let i = 0; i < 4; i++)
            part('farelo', S.x + 24, FL - 78, 1, { c: '#5aa457', vy: -90, s: 1.6, l: 0.9, r: 2.2, w: 3 });
          setTimeout(() => snd(600 + Math.random() * 80, 0.12, 'square', 0.045, 430), 420);
        }
      }
    },
    fim: () => {
      S.done.pat = 1;
      gasta(10, 0, 7);
      toast('Folhinhas de couve para os patos. Ânimo +7');
    },
  });
}
function pedal() {
  if (!naHora(480, 1111)) return toast('O pedalinho funciona de dia.');
  if (S.done.ped) return toast('Uma volta por dia, avisa a placa.');
  if (S.m < 12) return caro(12);
  if (P.ato) return;
  largaMao();
  // ele some da calçada e aparece no cisne, que dá a volta no lago
  let rr = 0;
  ato({
    l: 'Pedalando…',
    d: 7,
    mexe: 'corre',
    ped: 1,
    some: 1,
    cada: (u, dt) => {
      if ((rr -= dt) < 0) {
        rr = 0.42;
        snd(300 + Math.random() * 60, 0.1, 'sine', 0.02, 220);
      }
    },
    fim: () => {
      S.done.ped = 1;
      gasta(30, -4, 15, -12);
      good();
      toast('Um cisne amarelo e você. Ânimo +15');
    },
  });
}
function espresso() {
  if ((S.done.esp || 0) >= 2) return toast('“Mais um e você sai voando”, diz o Pedrinho.');
  if (caro(9)) return;
  S.done.esp = (S.done.esp || 0) + 1;
  gasta(10, 12, 5, -9);
  good();
  toast('Na xícara verde de sempre. Energia +12');
  come('xic');
}
/* sentar: o ritual de todo dia */
/* Day e Pipoca */
// onde a Day pode ser chamada, conforme o que ela está fazendo
const DAYX = { cafe: 240, aula: 838, plano: 838, cama: 556 },
  DAYPX = { cafe: 206, aula: 801, plano: 801, cama: 592 },
  // a confiança dela para a aula aberta sobe com as semanas e com os ensaios com ele
  confia = () => cl(52 + (S.dq || 0) * 2 + Math.floor(S.day / 7), 52, 97),
  // a aula aberta está marcada: ela pediu ajuda e o pedido ainda não terminou
  aulaAberta = () => S.mi?.day?.e == 1;
// além do oi e da prosa, o que ele pode propor à Day
const dayP = () => pes('day', DAYPX[ondeDay()] || 206, { y: ondeDay() == 'cafe' ? -118 : -104 });
// um beijo: ele chega perto, se inclina, e ela responde
function beijoDay() {
  if (P.ato) return;
  const od = ondeDay(),
    dx = DAYPX[od] || 206,
    emPe = od == 'cafe';
  deFrente(dx, emPe ? 21 : 25, (lado) => {
    let deu = 0;
    ato({
      l: 'Um beijo…',
      x: dx + lado * 4,
      y: emPe ? 64 : 46,
      inc: emPe ? 0.16 : 0.36,
      ag: emPe ? 0 : 0.35,
      d: 1.7,
      cada: (u) => {
        if (u > 0.45 && !deu) {
          deu = 1;
          snd(880, 0.08, 'sine', 0.05, 1320);
          part('cor', dx + lado * 9, FL - (emPe ? 86 : 66), 3, { c: '#d8432f', s: 0.6, l: 1, w: 4 });
        }
      },
      fim: () => {
        const n = (S.done.bj = (S.done.bj || 0) + 1);
        balao(
          dayP(),
          [
            'Hmm. Agora sim, bom dia.',
            'One more, love.',
            'Assim eu não preparo aula. Mas não para.',
            'Esse valeu por dois.',
            'Anotado. Cobro juros à noite.',
          ][(S.day + n) % 5],
        );
        n == 1 ? setTimeout(() => gasta(0, 0, 4), 500) : save();
      },
    });
  });
}
// sexta no Queens: uma música inteira com a Day, ali na frente da mesa da turma
function dancaDay() {
  if (P.ato) return;
  const p = turmaP('day');
  if (S.done.dday) return balao(p, 'Mais uma? My feet are dead, love. Fica pra próxima lenta.');
  balao(p, 'Essa eu conheço! Come on, love.');
  deFrente(dayQX(), 27, (lado) => {
    S.done.dday = 1;
    let n = 0;
    ato({
      l: 'Dançando com a Day…',
      x: dayQX() + lado * 12,
      y: 62,
      d: 6,
      mexe: 'gira',
      danca: 1,
      cada: (u) => {
        if (u * 6 > n) {
          n++;
          part(n % 2 ? 'nota' : 'cor', dayQX() + rnd(-16, 16), FL - 104, 1, { c: '#d8432f', s: 0.7 });
        }
      },
      fim: () => {
        gasta(12, -2, 10);
        good();
        toast('Uma música inteira com a Day. A Maryjene filmou tudo, e o Anthrax fingiu que não viu.', 5200, 'nota');
        AMK.forEach((k) => amigo(k, 1));
      },
    });
  });
}
function dayOps() {
  const bj = { t: 'Dar um beijo', f: () => beijoDay() };
  if (ondeDay() == 'cama') return [bj];
  return [
    bj,
    // sexta, antes das oito: dá para chamar para o show no Queens
    ...(S.livre || (wd() == 4 && S.t < 1200)
      ? [
          {
            t: 'Hoje tem show no Queens. Vamos?',
            fala: 1,
            f: () => {
              if (S.done.dayq) return balao(dayP(), 'Já combinamos, love. Oito e pouco eu chego lá.');
              if (S.livre) {
                balao(dayP(), 'Bora! Só me dá dez minutinhos pra escolher a bolsa. Te encontro lá, perto da Maryjene.');
                setTimeout(() => (S.done.dayq = 1), 5200);
                return gasta(2, 0, 4);
              }
              S.done.dayq = 1;
              balao(dayP(), 'Vamos! Dou aula até as oito e te encontro lá. Guarda um lugar perto da Maryjene.');
              gasta(2, 0, 4);
            },
          },
        ]
      : []),
    {
      t: 'Bora praticar inglês?',
      fala: 1,
      f: () =>
        menu([
          { t: 'Fazer o aluno no ensaio da aula', f: () => ensaioDay() },
          { t: 'Aprender a palavra do dia em inglês', f: () => palavra() },
        ]),
    },
  ];
}
async function palavra() {
  if (S.done.ing) return balao(dayP(), 'One word a day, love. Amanhã tem outra.');
  local = 'home';
  const p = ING[(S.ing || 0) % ING.length];
  S.done.ing = 1;
  S.ing = (S.ing || 0) + 1;
  await ask(`<b>${p[0]}.</b> ${p[1]}`, ['Anotado'], 'day', 1);
  fecha();
  gasta(5, 0, 4);
}
// três perguntas por dia, com ele de aluno; cada acerto dá a ela um pouco mais de confiança
async function ensaioDay() {
  if (S.done.dqz) return balao(dayP(), 'Chega de ensaio por hoje. Aluno bom também descansa.');
  if (cansado(8)) return;
  local = 'home';
  S.done.dqz = 1;
  fato('quiz');
  let ok = 0;
  for (let n = 0; n < 3; n++) {
    const q = QUIZ[((S.dqn || 0) + n) % QUIZ.length],
      o = shuf(q[1].map((t, k) => [t, k == q[2]])),
      i = await ask(
        `<h2>Ensaio da aula</h2><p>A Day aponta o quadro branco e você faz o aluno. Pergunta ${n + 1} de 3:</p><p>${q[0]}</p>`,
        o.map((a) => a[0]),
      );
    if (o[i][1]) {
      ok++;
      good();
    } else snd(196, 0.18);
    await ask(
      o[i][1]
        ? ['Isso! Aluno aplicado.', 'Right! Se a turma for assim, eu tô feita.', 'Boa. Você devia se matricular.'][n]
        : `Hum. A certa é “${q[1][q[2]]}”. Ainda bem que eu ensaiei com você antes.`,
      ['Continuar'],
      'day',
      o[i][1] ? 1 : 0.3,
    );
  }
  S.dqn = (S.dqn || 0) + 3;
  S.dq = (S.dq || 0) + ok;
  fecha();
  gasta(30, -4, 4 + ok * 3);
  toast(
    aulaAberta()
      ? `${ok} de 3. No quadro branco, a confiança da Day para a aula aberta foi para ${confia()}%.`
      : `${ok} de 3. A Day ajusta o plano de aula no quadro branco.`,
    3800,
  );
}
// o que dá para fazer com ela: dormindo, só um afago de leve
const pipOps = () =>
  ondePip() == 'cama'
    ? [{ t: 'Fazer um carinho de leve na Pipoca', f: () => carinhoPip(0) }]
    : [
        { t: 'Fazer carinho na Pipoca', f: () => carinhoPip(0) },
        { t: 'Coçar a barriga da Pipoca', f: () => carinhoPip(1) },
        { t: 'Passear com a Pipoca', go: 1, f: () => passear() },
      ];
function pipocaMenu() {
  if (ondePip() == 'cama') return carinhoPip(0);
  menu(pipOps());
}
// ele se agacha, a mão vai até ela, e ela responde: fecha os olhos, abana o rabo, vira de barriga para cima
function carinhoPip(barriga) {
  if (P.ato) return;
  const dorme = !S.pas && ondePip() == 'cama';
  if (dorme) barriga = 0;
  const px = dorme ? 735 : PIP.x;
  // ela espera no lugar enquanto ele chega
  PIP.fica = T + 5;
  deFrente(px, barriga ? 30 : 34, (lado) => {
    const d = barriga ? 3 : 2.6,
      n = (S.done.pcar = (S.done.pcar || 0) + 1);
    PIP.car = { t0: T, d, b: barriga ? 1 : 0 };
    ato({
      l: barriga ? 'Coçando a barriga…' : 'Fazendo carinho…',
      x: dorme ? px + 4 * lado : barriga ? px + 4 * lado : px + 9 * lado,
      y: dorme ? 17 : barriga ? 17 : 30,
      ag: barriga || dorme ? 1.35 : 1,
      inc: barriga || dorme ? 0.6 : 0.44,
      d,
      mexe: 'afaga',
      cada: (u, dt) => {
        if (u > 0.15 && Math.random() < dt * 2.6)
          part('cor', px - lado * rnd(2, 14), FL - 34, 1, { s: 0.5, l: 0.9, w: 3 });
      },
      cancela: () => (PIP.car = null),
      fim: () => {
        PIP.car = null;
        if (dorme) return toast('Ela abre um olho, bate o rabo duas vezes na caminha e volta a dormir.');
        // depois do carinho, ela dá uns pulinhos de alegria
        if (!S.pas) PIP.festa = T + 0.9;
        if (n > 1) return save();
        gasta(5, 0, 6);
        toast(
          barriga
            ? 'Ela vira de barriga para cima e não devolve mais a sua mão. Ânimo +6'
            : 'Carinho atrás da orelha peluda. Ânimo +6',
        );
      },
    });
    // ofegar feliz
    if (!dorme) [0.3, 0.9, 1.5, 2.1].forEach((t) => setTimeout(() => snd(1180, 0.05, 'triangle', 0.03, 940), t * 1000));
  });
}
function passear() {
  if (S.done.pas) return toast('A Pipoca já passeou hoje. Ela discorda, mas já passeou.');
  if (!naHora(0, 1320)) return toast('Já é tarde para passeio. Amanhã cedo ela cobra.');
  if (cansado(8)) return;
  S.pas = { max: 0, sc: '' };
  go('street', 100);
}
// o passeio vale mais quanto mais longe eles foram
async function fimPasseio() {
  const m = S.pas.max || 0,
    longe = m > RUA.parque ? 3 : m > RUA.ponte - 230 ? 2 : m > RUA.estatua - 120 ? 1 : 0,
    pra = S.pas.praca && longe < 2,
    an = pra ? 12 : [8, 11, 14, 17][longe];
  S.pas = 0;
  S.done.pas = 1;
  S.pass = (S.pass || 0) + 1;
  fato(longe == 3 ? 'pq' : longe == 2 ? 'pt' : pra || longe ? 'pp' : 'pv');
  await go('home', 60);
  PIP.x = 735;
  PIP.T = T;
  gasta(0, -4, an);
  toast(
    [
      'Uma volta no quarteirão. A Pipoca queria mais.',
      'Foram até a Praça Pelé. A Pipoca latiu para o bronze e ficou esperando resposta.',
      'Foram até a Ponte dos Boiadeiros. A Pipoca bebe a água toda do pote.',
      'Foram até o Parque Dondinho! A Pipoca desaba na caminha, de língua de fora.',
      'Desceram o calçadão até a praça do coreto. A Pipoca cumprimentou cada banco e cada pombo.',
    ][pra ? 4 : longe] +
      ' Ânimo +' +
      an,
    4200,
  );
}
// com a Pipoca na coleira, só dá para entrar em casa, na praça, na feira e no boteco
const comAco = () => {
  if (S.aco) toast('Hoje o caminho é com a Dona Lurdes: armarinho e casa.');
  return !!S.aco;
};
const comPipoca = () => {
  if (S.pas) toast('Com a Pipoca não dá para entrar. Ela espera na porta por dois segundos, no máximo.');
  return !!S.pas;
};
/* Bar do Russo: mesa de ferro, cerveja depois do expediente, petisco no balcão e dominó */
// enquanto ainda houver sessão online no dia, o Russo só serve guaraná
const expediente = () => !S.livre && util() && !S.done.on && S.t < 1320;
function cardBar() {
  const refri = [
    ['Guaraná e bolinho de bacalhau: R$ 14', 14, 10, 'bolinho', 'guarana'],
    ['Só um guaraná: R$ 6', 6, 3, '', 'guarana'],
  ];
  return expediente() || (S.done.bebe || 0) >= 3
    ? refri
    : [
        ['Cerveja de garrafa, bem gelada: R$ 12', 12, 0, '', 'cerveja'],
        ['Cerveja e torresmo: R$ 22', 22, 9, 'torresmo', 'cerveja'],
        refri[0],
      ];
}
const falaBar = () => {
  const b = S.done.bebe || 0;
  return expediente()
    ? 'O senhor ainda atende hoje, doutor. Cerveja eu sirvo depois do expediente. Vai de guaraná?'
    : b >= 3
      ? 'Por hoje chega de cerveja, doutor. Guaraná ou a conta?'
      : b == 2
        ? 'A terceira eu sirvo, mas com um copo d’água do lado. Amanhã o senhor trabalha?'
        : b
          ? 'Mais uma? Esta aqui estava no fundo da cervejeira.'
          : [
              'Chega mais, doutor! Mesa de ferro e garrafa trincando. O de sempre?',
              'Senta aí, que a primeira eu já ia abrir.',
            ][S.day % 2];
};
const RUSSO = [
  'Boteco é igual consultório, doutor: o povo vem pelo copo e fica pela conversa.',
  'Aqui ninguém tem pressa, sô. Quem tem pressa toma café na padaria.',
  'O Zé jura que ganhou no dominó. O placar estava num guardanapo, e o guardanapo sumiu.',
  'Torresmo bão é o que estala. O resto é toucinho triste.',
  'Meu pai abriu esta porta de aço em 1974. A fechadura ainda é a mesma.',
  'O senhor, que estuda a cabeça dos outros: por que todo mundo pede a saideira três vezes?',
  'Uai, doutor, sumiu! A mesa de ferro já estava perguntando do senhor.',
  'Me chamam de Russo desde menino. Do nome de batismo, só a minha mãe e o cartório lembram.',
];
async function balcaoBar() {
  const n = S.done.bpt || 0,
    pf = naHora(660, 900) && !S.done.alm,
    i0 = await ask(
      RUSSO[(S.day + n) % RUSSO.length],
      [
        ...(pf ? ['Prato feito: R$ 18'] : []),
        'Torresmo: R$ 10',
        'Coxinha: R$ 7',
        S.fe.queijo ? 'Queijo do doutor com goiabada: R$ 9' : 'Ovo colorido: R$ 3',
        'Só dois dedos de prosa',
      ],
      'russo',
      1,
    ),
    i = pf ? i0 - 1 : i0;
  fecha();
  if (i < 0) {
    if (caro(18)) return;
    S.done.alm = 1;
    gasta(30, 30, 5, -18);
    good();
    return toast('Arroz, feijão, bife acebolado e salada. O Russo completa o suco sem perguntar. Energia +30', 4800);
  }
  if (i == 3) {
    if (!once('bpr', 'O Russo já voltou a passar o pano no balcão.')) return;
    gasta(10, 0, 4);
    return toast('Dois dedos de prosa no balcão. Ânimo +4');
  }
  if (n >= 2) return toast('“Assim o senhor não janta, doutor.”');
  const [v, e, tx] = [
    [10, 10, 'Torresmo que estala, com limão espremido.'],
    [7, 12, 'Coxinha da estufa, com molho de sachê.'],
    S.fe.queijo
      ? [9, 11, 'Meia-cura da Dona Zefa com goiabada. Veio na sua garupa.']
      : [3, 5, 'Ovo colorido, sal e coragem.'],
  ][i];
  if (caro(v)) return;
  S.done.bpt = n + 1;
  gasta(8, e, 3, -v);
  good();
  toast(tx + ' Energia +' + e);
}
// cada dia, uma situação de jogo: [mesa, jogadas, a boa, o que acontece]
const DOMINO = [
  [
    'As pontas são seis e três. Na sua mão: o duplo-seis e o três-quatro.',
    ['Bater o duplo-seis', 'Jogar o três-quatro', 'Passar a vez'],
    0,
    'Carroça na mesa! O Zé coça a cabeça: “Segurou até a hora certa, hein, doutor”.',
  ],
  [
    'O Zé já passou duas vezes no cinco. As pontas são cinco e quatro, e você tem o cinco-dois e o quatro-um.',
    ['Jogar o cinco-dois', 'Jogar o quatro-um e deixar o cinco na ponta', 'Passar a vez'],
    1,
    'O cinco continua na ponta. O Zé passa pela terceira vez e bate na mesa de raiva.',
  ],
  [
    'Sua última pedra é o dois-branco. As pontas são dois e seis.',
    ['Bater no dois', 'Guardar para a próxima rodada', 'Perguntar as regras de novo'],
    0,
    '“Bati!” A pedra estala no ferro da mesa. A dupla do Zé paga o amendoim.',
  ],
  [
    'Mesa travada: ninguém tem pedra para jogar. Contam-se os pontos, e você só tem o um-branco.',
    ['Mostrar a mão: um ponto', 'Esconder a pedra', 'Pedir revanche antes de contar'],
    0,
    'Um ponto: a mão mais leve da mesa. “Sorte de principiante”, resmunga o Zé.',
  ],
];
async function domino() {
  if (S.done.dom) return toast('O Zé embaralha as pedras, sem levantar o olho.');
  if (cansado(6)) return;
  const d = DOMINO[S.day % DOMINO.length],
    i = await ask(
      `<h2>Dominó</h2><p>O Zé puxa uma cadeira de ferro: “Falta um para fechar a dupla, doutor”.</p><p>${d[0]}</p>`,
      d[1],
    ),
    ok = i == d[2];
  S.done.dom = 1;
  gasta(25, -2, ok ? 10 : 5);
  if (ok) good();
  await say(
    ok
      ? d[3]
      : 'Pedra errada na hora errada. “Estudou tanto e não sabe contar pedra”, ri o Zé. Você perde, mas ri junto.',
    'ze',
    ok ? 1 : 0.4,
  );
}
const CARD = {
  padaria: [
    ['Média com pão na chapa: R$ 9', 9, 14, 'pao', 'media'],
    ['Média e pão de queijo: R$ 11', 11, 16, 'queijo', 'media'],
    ['Só um cafezinho: R$ 4', 4, 6, '', 'media'],
  ],
  cafeserra: [
    ['Café no bule e pão na chapa: R$ 9', 9, 14, 'pao', 'media'],
    ['Café e bolo de milho: R$ 12', 12, 17, 'pao', 'media'],
    ['Só o café, passado na hora: R$ 5', 5, 7, '', 'media'],
  ],
  pousada: [
    ['Café da pousada, com bolo de fubá e queijo: R$ 16', 16, 20, 'queijo', 'media'],
    ['Café coado e pão na chapa: R$ 10', 10, 14, 'pao', 'media'],
    ['Só o café, passado na hora: R$ 5', 5, 7, '', 'media'],
  ],
  cafe: [
    ['Espresso na xícara verde: R$ 9', 9, 10, '', 'verde'],
    ['Espresso e bolo de fubá: R$ 16', 16, 18, 'pao', 'verde'],
    ['Coado sem pressa: R$ 7', 7, 8, '', 'verde'],
  ],
};
// a mesa de cada lugar: onde fica, quem atende, a xícara e a hora de fechar
const MESA = {
  padaria: {
    x: 454,
    cor: '#fffaf0',
    xi: 'media',
    q: 'neide',
    fecha: 1202,
    oi: ['Bom dia, meu filho! A mesa da janela está livre. O de sempre?', 'Senta, que o café acabou de passar.'],
  },
  cafe: {
    x: 424,
    cor: '#d99a4a',
    xi: 'verde',
    q: 'pedrinho',
    fecha: 1262,
    oi: ['Uai, bom dia! Xícara verde, mesa do canto?', 'Pode sentar, sô. O que vai ser?'],
  },
  boteco: { x: 486, cor: '#f2c230', xi: 'cerveja', q: 'russo', fecha: 1436, oi: [] },
  // no Queens ele senta com a turma (ou com o Anthrax, no balcão): quem desenha é a cena do pub
  bar: { x: QUEENS.mesa, cor: '#7a3326', xi: 'cerveja', q: 'maryjene', fecha: 1436, oi: [] },
  // o café da pousada vai até 10h30; vizinho senta no deck, debaixo da primavera
  pousada: {
    x: POU.mesa,
    cor: '#fbf7ee',
    xi: 'media',
    q: 'sil',
    fecha: 632,
    oi: ['Bom dia, vizinho! Senta no deck, que o bolo saiu agora. O que vai ser?', 'Senta, que ainda tem café.'],
  },
  cafeserra: {
    x: 462,
    cor: '#fffaf0',
    xi: 'media',
    q: 'zefa',
    fecha: 1316,
    oi: [
      'Bom dia, moço! Chegou cedo. Senta na janela, que eu passo um café agora.',
      'Senta, meu filho. Aqui o café é no bule e sem pressa.',
    ],
  },
};
// a pilha de livros da mesa do café: [título, páginas, o que fica na cabeça ao terminar]
const LIVROS = [
  ['O Alienista', 96, 'No fim, quem decide quem é louco? Boa pergunta para levar ao CAPS.'],
  ['Dom Casmurro', 240, 'Traiu ou não traiu? Quem precisava de escuta era o narrador.'],
  ['Memórias Póstumas de Brás Cubas', 220, 'Um defunto contando a vida sem pressa. Combina com café.', 'Brás Cubas'],
  ['O Cortiço', 260, 'Tanta gente num lugar só. Cada porta, uma história.'],
  [
    'Triste Fim de Policarpo Quaresma',
    230,
    'Um homem que levou os sonhos a sério demais. Ou os outros, de menos.',
    'Policarpo Quaresma',
  ],
];
const livro = () => {
  S.liv = S.liv || { i: 0, p: 0 };
  return LIVROS[S.liv.i % LIVROS.length];
};
async function sentar() {
  // senta de mãos livres: a xícara do balcão fica no balcão, a sacola vai para a cadeira ao lado
  largaMao();
  const bar = S.sc == 'boteco',
    L = bar ? cardBar() : CARD[S.sc],
    ja = S.done['pe' + S.sc] || 0,
    M = MESA[S.sc],
    q = M.q;
  let com = '',
    xi = bar ? S.done.bxi || 'guarana' : 0;
  if (ja < (bar ? 4 : 2)) {
    const i = await ask(bar ? falaBar() : M.oi[S.t < 660 ? 0 : 1], [...L.map((l) => l[0]), 'Agora não'], q, 1);
    if (i >= L.length) return fecha();
    if (S.m < L[i][1]) {
      fecha();
      return toast('Dinheiro curto para isso hoje.');
    }
    // a segunda e a terceira cerveja pesam um pouco; a terceira cobra na manhã seguinte
    const b = S.done.bebe || 0,
      en = L[i][2] - (bar && L[i][4] == 'cerveja' ? [0, 2, 6][b] : 0);
    S.m -= L[i][1];
    pop('m', -L[i][1]);
    pop('en', Math.min(en, 100 - S.en));
    S.en = cl(S.en + en, 0, 100);
    S.done['pe' + S.sc] = ja + 1;
    com = L[i][3];
    if (bar) {
      xi = S.done.bxi = L[i][4];
      if (!ja) S.btc = (S.btc || 0) + 1;
      if (xi == 'cerveja') {
        S.done.bebe = b + 1;
        S.an = cl(S.an + 6, 0, 100);
        pop('an', 6);
      }
    }
    snd(900, 0.05, 'sine', 0.05);
  }
  const o = await ask(
    bar
      ? `<h2>Mesa de ferro</h2><p>${xi == 'cerveja' ? 'Garrafa na camisinha de isopor, copo americano.' : 'Guaraná no copo americano.'} O que ele faz enquanto a bebida não esquenta?</p>`
      : S.sc == 'pousada'
        ? '<h2>Mesa do deck</h2><p>Debaixo da primavera branca, sem pressa. O que ele faz enquanto toma o café?</p>'
        : '<h2>Mesa da janela</h2><p>Sem pressa. O que ele faz enquanto toma o café?</p>',
    [
      `Ler “${livro()[0]}”${S.liv.p >= 1 ? ', da página ' + Math.floor(S.liv.p) : ''}`,
      'Mexer no celular',
      bar
        ? 'Ver o jogo e o movimento'
        : S.sc == 'cafeserra'
          ? 'Olhar a serra pela janela'
          : S.sc == 'pousada'
            ? 'Olhar o quintal'
            : 'Olhar o movimento',
    ],
  );
  fecha();
  P.sit = { o: ['livro', 'cel', 'olhar'][o], t: 0, g: 0, com, xi, n: (Math.random() * 8) | 0, ini: S.t, ja, pr: 1.2 };
  const m = M.x;
  S.x = m - 26;
  P.f = 1;
  mode = 'sit';
  $('pad').classList.add('so');
  $('A').textContent = 'Levantar';
  $('A').disabled = false;
  hud();
}
function senta(dt) {
  const q = P.sit;
  q.t += dt;
  S.t += dt * 2.6;
  const max = Math.min(q.ja ? 6 : 16, q.g + 30 - (S.done.sg || 0));
  if (q.g < max) {
    const a = Math.min(dt * (q.ja ? 0.5 : 1), max - q.g);
    q.g += a;
    S.done.sg = (S.done.sg || 0) + a;
    S.an = cl(S.an + a, 0, 100);
  }
  const c0 = q.t % 7.5;
  q.gole = c0 > 5.6 && c0 < 7.1;
  if (q.gole && !q.sg) {
    q.sg = 1;
    snd(420, 0.09, 'sine', 0.02, 300);
  }
  if (!q.gole) q.sg = 0;
  if (q.o == 'livro') {
    // a leitura anda com o relógio; terminar um livro é uma pequena festa
    const l = livro();
    S.liv.p += dt * 2.6 * 0.72;
    if (S.liv.p >= l[1]) {
      S.liv.i++;
      S.liv.p = 0;
      S.lidos = (S.lidos || 0) + 1;
      S.an = cl(S.an + 8, 0, 100);
      pop('an', 8);
      part('brilho', S.x, FL - 80, 12, { w: 22 });
      good();
      toast(`Fim de “${l[0]}”. ${l[2]} O próximo da pilha: “${livro()[0]}”.`, 7000);
      q.pr = q.t + 7.4;
      save();
    }
  }
  if (q.t > q.pr) {
    toast(
      (q.o != 'olhar'
        ? SENTA[q.o]
        : S.sc == 'cafeserra'
          ? SENTA.serra
          : S.sc == 'boteco'
            ? SENTA.boteco
            : S.sc == 'pousada'
              ? SENTA.pousada
              : SENTA.olhar)[q.n++ % 8],
      4300,
    );
    q.pr = q.t + (q.o == 'turma' || q.o == 'anthrax' ? 12 : 4.8);
  }
  if (q.o == 'turma' || q.o == 'anthrax') {
    // sentado, a conversa em volta continua, e quem chega é notado
    turmaTick();
    encontro();
    q.am = (q.am || 0) + dt * 2.6;
    if (q.am >= 18) {
      q.am = 0;
      (q.o == 'turma' ? AMK : ['anthrax']).forEach((k) => amigo(k, 1));
    }
  }
  if (!S.done.rit && !q.ja && q.ini < 660 && q.g >= 9) {
    S.done.rit = 1;
    S.rit = (S.rit || 0) + 1;
    S.dr = S.day;
    save();
    part('brilho', S.x, FL - 80, 10, { w: 22 });
    q.pr = q.t + 3.6;
    good();
    toast('Ritual da manhã completo. Hoje a cabeça aguenta mais.', 3400);
  }
  hud();
  if (!naHora(0, Math.min(MESA[S.sc].fecha, 1430))) levanta();
}
function levanta() {
  if (!P.sit) return;
  pop('an', P.sit.g);
  P.sit = 0;
  mode = 'walk';
  $('pad').classList.remove('so');
  save();
}
// pedir o pão para levar: ele pede, a Dona Neide responde dali do balcão
function paoLevar() {
  const p = pes('neide', 206),
    b = balao('eu', 'Me vê um pão quentinho, Dona Neide.'),
    t = b.d * 0.6;
  P.f = -1;
  P.aceno = T + 1;
  if (S.done.pao) return balao(p, 'O de hoje o senhor já comeu, meu filho. Amanhã tem mais.', { t });
  if (S.m < 5) return balao(p, 'Hoje tá faltando um troquinho, meu filho. Amanhã o senhor leva.', { t });
  S.done.pao = 1;
  balao(p, 'Saiu agora, cuidado que queima. Vai comendo no caminho.', { t });
  setTimeout(() => {
    gasta(5, 8, 3, -5);
    good();
    come('pao');
  }, 900);
}
async function garimpo() {
  const f = DISC.filter((d) => !S.disc.includes(d[0]));
  if (!f.length) return toast('Você já levou todas as raridades da loja!');
  const i = await ask('<h2>Caixa de raridades</h2><p>Cada disco é uma música nova para a vitrola e para o fone.</p>', [
    ...f.map((d) => `“${d[1]}”: R$ 45`),
    'Só olhando',
  ]);
  fecha();
  if (i >= f.length || caro(45)) return;
  S.disc.push(f[i][0]);
  setTimeout(festa, 300);
  S.fone = f[i][0];
  gasta(20, 0, 14, -45);
  good();
  toast('“' + f[i][1] + '” é seu! Ânimo +14');
  come('disco');
}
async function cabine() {
  const i = await ask('<h2>Cabine de escuta</h2>', [...DISC.map((d) => 'Ouvir “' + d[1] + '”'), 'Sair']);
  fecha();
  if (i < DISC.length) {
    previa = DISC[i][0];
    if (!S.done.cab) {
      S.done.cab = 1;
      gasta(15, 0, 7);
      toast('Ânimo +7');
    }
  }
}
let previa = '';
/* Av. Rei Pelé, Queens Pub e a turma do Téo */
let PAN = null;
// descer para o Queens: na primeira vez da noite, a câmera mostra a banda no palco antes de voltar para a porta
async function entraQueens() {
  if (comAco() || comPipoca()) return;
  if (!naHora(1080, 1440)) return toast('O Queens Pub abre às 18h.');
  await go('bar', 72);
  if (S.sc != 'bar' || S.done.qb) return;
  S.done.qb = 1;
  const nome = musAgora();
  if (!calm) PAN = { sc: 'bar', x: cl(QUEENS.meio - vw * 0.5, 0, SC.bar.w - vw), t0: T, d: 3.2 };
  toast(
    showOn()
      ? `No palco, a Fuzz da Serra toca “${nome}”. O Queens está lotado e o bumbo bate no peito.`
      : wd() == 4 && S.t < 1200
        ? `O Trio Capivara esquenta o palco com “${nome}”. Às 20h entra a Fuzz da Serra.`
        : `No palco, o Trio Capivara, a banda da casa, toca “${nome}”.`,
    4400,
    'nota',
  );
}
// quem está no palco agora e o nome do que está tocando
const noPalco = () => (showOn() ? 'fuzz' : 'trio'),
  musAgora = () => (Som.banda(noPalco()).mu || Som.MUS[Som.SET[noPalco()].m[0]]).n;
// pedir uma música: a banda termina a que está tocando e emenda a pedida
async function pedeMusica() {
  const k = noPalco(),
    b = Som.SET[k],
    l = b.m.filter((q) => Som.MUS[q].n != musAgora()),
    i = await ask(
      `<h2>Pedir uma música</h2><p>${b.art == 'a' ? 'A' : 'O'} ${b.n} está tocando “${musAgora()}”. Qual vem depois?</p>`,
      [...l.map((q) => '“' + Som.MUS[q].n + '”'), 'Deixa a banda escolher'],
    );
  fecha();
  if (i >= l.length) return;
  Som.pede(l[i]);
  const p = pes(k == 'fuzz' ? 'bandaV' : 'capV', QUEENS.voz, { y: -138 }),
    f = balao('eu', `Toca “${Som.MUS[l[i]].n}”!`);
  P.aceno = T + 1;
  balao(p, gira(['Boa! É a próxima.', 'Essa a gente toca com gosto. É a próxima!', 'Anotado! Já já ela vem.']), {
    t: f.d * 0.7,
  });
  if (!S.done.pdm) {
    S.done.pdm = 1;
    gasta(2, 0, 3);
  }
}
// parar na frente do palco e ouvir a banda: o ânimo sobe uma vez por noite; ouvir, pode quantas quiser
function ouvirBanda() {
  if (P.ato) return;
  const ja = S.done.ouv;
  if (ja && !S.livre) return toast('Mais uma e ele perde a hora. A banda segue tocando.');
  S.done.ouv = 1;
  P.f = 1;
  ato({
    l: 'Ouvindo a banda…',
    d: 6,
    x: S.x + 9,
    som: 1,
    semMao: 1,
    cada: (u, dt) => {
      if (!calm && Math.random() < dt * 3) part('nota', S.x + rnd(-10, 40), FL - 90, 1, { s: 0.7 });
    },
    fim: () => {
      if (showOn()) {
        gasta(ja ? 5 : 20, 0, ja ? 1 : 7);
        return toast(`A Fuzz da Serra toca “${musAgora()}” e o chão do porão treme.${ja ? '' : ' Ânimo +7'}`, 4200);
      }
      gasta(20, 0, 7);
      toast(
        wd() == 4
          ? S.t < 1200
            ? 'O Trio Capivara esquenta a casa. Às 20h entra a Fuzz da Serra. Ânimo +7'
            : 'O show acabou, mas o Trio Capivara voltou para fechar a noite. Ânimo +7'
          : `O Trio Capivara emenda “${musAgora()}” em mais duas sem respirar. Ânimo +7`,
        4200,
      );
    },
  });
}
// de qualquer lugar da cidade, o celular leva para casa: ninguém fica preso
const podeCasa = () => S.sc != 'home' && !V && !E && !D && !P.ato && mode != 'title' && !S.aco;
async function voltaCasa() {
  fecha();
  if (S.pas) return fimPasseio();
  mode = 'walk';
  await go('home', 60);
  gasta(10);
  toast(S.moto.x > 330 ? `De volta em casa, a pé. A motinha ficou ${ondeMoto()}.` : 'De volta em casa.', 3400);
}
async function irAvenida() {
  if (comAco() || comPipoca()) return;
  // a porta do Queens tem o visual novo: espera ele chegar, sem prender ninguém na esquina
  const av = setTimeout(() => toast('Virando a esquina da Av. Rei Pelé…', 3000), 500),
    ep = EPOCA;
  mode = 'ui';
  await Promise.race([C3.prepara(), new Promise((r) => setTimeout(r, 7000))]);
  clearTimeout(av);
  if (ep != EPOCA) return;
  mode = 'walk';
  go('avenida', AV.volta + 36);
}
/* Pousada Bougainville: meia quadra antes de casa. Café no deck até 10h30, rede no quintal e a Maya, a cadela preta */
function entraPousada() {
  if (comAco()) return;
  if (S.pas)
    return toast('A pousada aceita bicho, mas a Maya tem ciúme do quintal. A Pipoca fica para outro dia.', 4200);
  if (!naHora(420, 1260)) return toast('O portão da Pousada Bougainville abre às 7h e fecha às 21h.');
  go('pousada', POU.volta + 30);
}
// carinho na Maya: sentada, ela oferece a cabeça; deitada, ele se agacha; dormindo, ela só bate o rabo
function carinhoCadela() {
  if (P.ato) return;
  const rua = S.sc == 'street',
    px = rua ? RUA.pousada + 58 : CAD.x,
    baixo = !rua && CAD.pose == 'deita',
    dorme = !rua && CAD.zz;
  CAD.fica = T + 6;
  deFrente(
    px,
    baixo ? 34 : 31,
    (lado) => {
      const d = 2.8,
        n = (S.done.cad = (S.done.cad || 0) + 1);
      CAD.car = { t0: T, d };
      if (!rua && !dorme) CAD.f = lado;
      ato({
        l: 'Fazendo carinho…',
        x: px + (dorme ? 4 : baixo ? 17 : 13) * lado,
        y: dorme ? 15 : baixo ? 23 : 49,
        ag: baixo ? 1.25 : 0.16,
        inc: baixo ? 0.55 : 0.22,
        d,
        mexe: 'afaga',
        cada: (u, dt) => {
          if (u > 0.15 && Math.random() < dt * 2.4)
            part('cor', px + lado * rnd(2, 16), FL - (baixo ? 30 : 60), 1, { s: 0.5, l: 0.9, w: 3 });
        },
        cancela: () => (CAD.car = null),
        fim: () => {
          CAD.car = null;
          CAD.fica = T + 1.6;
          if (n > 1) return save();
          gasta(5, 0, 6);
          toast(
            dorme
              ? 'A Maya abre um olho, bate o rabo fino na pedra e volta a dormir. Ânimo +6'
              : 'A Maya encosta o corpo magro na sua perna e fecha os olhos. Ânimo +6',
          );
        },
      });
      if (!dorme) [0.4, 1.1, 1.8].forEach((t) => setTimeout(() => snd(560, 0.07, 'triangle', 0.03, 430), t * 1000));
    },
    rua ? -1 : 0,
  );
}
// o Fuzz, sumido, aparece dormindo no sol do quintal. Achado antes da pista da padaria, a procura pula direto para o fim
async function achaFuzz(atalho) {
  const maya = cadelaFase() == 'sesta' && !chuva();
  await say(
    `<h2>Achou</h2><p>No sol do quintal, ${maya ? 'encostado nas costas da Maya' : 'no canto onde a Maya faz a sesta'}, um gato preto dorme enrolado. Abre um olho amarelo, confere quem é e fecha de novo.</p><p>A Sil conta: “Esse aí chegou anteontem, deitou no sol da Maya e não saiu mais. Ela deixou. A gente achou que era hóspede.”</p>`,
    0,
    1,
    'Avisar a dona',
  );
  gasta(5, 0, 5);
  const st = S.mi.fuzz;
  if (atalho && st?.e == 1 && st.p == 0) {
    st.p = 2;
    st.d0 = S.day;
    save();
    avisaMis('O Fuzz sumiu: contar para a Maryjene onde ele está.');
  }
}
function carinhoFuzz() {
  if (P.ato) return;
  deFrente(FUZZX, 30, (lado) => {
    const n = (S.done.fzc = (S.done.fzc || 0) + 1);
    ato({
      l: 'Fazendo carinho…',
      x: FUZZX + 5 * lado,
      y: 12,
      ag: 1.3,
      inc: 0.58,
      d: 2.4,
      mexe: 'afaga',
      fim: () => {
        if (n > 1) return toast('O Fuzz tolera. É o máximo que ele oferece.');
        gasta(4, 0, 5);
        toast('O Fuzz abre um olho amarelo, pensa no assunto e deixa. Ânimo +5');
      },
    });
    setTimeout(() => snd(96, 0.9, 'sawtooth', 0.012, 88), 600);
  });
}
// montar o roteiro com a Sil: três perguntas, cada uma com os lugares daquele tipo que ele já conhece pelo Guia da cidade.
// Se não conhece nenhum de um tipo, ela aceita qualquer outro lugar conhecido
const ROTEIRO = [
  ['Para começar o dia: aonde você mandaria um hóspede primeiro?', ['pele', 'calc', 'odilon', 'matriz']],
  ['Anotado. E para sentar, comer alguma coisa ou ouvir música?', ['cafe', 'russo', 'queens']],
  ['E para a tarde, um passeio mais comprido?', ['ponte', 'parque', 'cultura', 'br']],
];
async function montaRoteiro() {
  const conhece = LUG.filter((q) => ROTE[q[0]] && S.lg[q[0]]);
  if (conhece.length < 3) {
    await diz('sil', 'Você ainda conhece pouco da cidade, vizinho. Roda mais um pouco e volta, que eu espero.');
    return false;
  }
  const esc = [];
  for (const [perg, tipo] of ROTEIRO) {
    const livres = conhece.filter((q) => !esc.includes(q[0])),
      doTipo = livres.filter((q) => tipo.includes(q[0])),
      ops = (doTipo.length ? doTipo : livres).slice(0, 5),
      j = await pergunta(
        'sil',
        perg,
        ops.map((q) => q[1]),
      );
    esc.push(ops[j][0]);
  }
  S.fe.rot = esc;
  const n = esc.map((k) => LUG.find((q) => q[0] == k)[1]);
  await diz(
    'sil',
    `${n[0]}, ${n[1]} e ${n[2]}. Vou passar a limpo com a letra boa e deixar na recepção. Amanhã o primeiro hóspede já sai com o roteiro na mão.`,
  );
}
// a rede do quintal: meia hora de balanço, uma vez por dia
function rede() {
  if (P.ato) return;
  if (S.done.rede) return toast('Uma rede por dia. Duas, e ele não levanta mais.');
  if (chuva()) return toast('A rede está encharcada. Hoje não.');
  largaMao();
  vaiAte(POU.rede, () => {
    S.done.rede = 1;
    P.f = 1;
    ato({
      l: 'Balançando na rede…',
      d: 5.2,
      some: 1,
      rede: 1,
      semMao: 1,
      fim: () => {
        gasta(35, 12, 5);
        good();
        toast('Meia hora de rede, com a primavera branca balançando lá em cima. Energia +12, ânimo +5', 4400);
      },
    });
  });
}
const turmaP = (k) =>
  pes(k, k == 'anthrax' ? QUEENS.mesa - 35 : k == 'maryjene' ? QUEENS.mesa + 35 : k == 'day' ? dayQX() : 632, {
    y: k == 'kaikin' ? undefined : k == 'day' ? -126 : -102,
  });
/* Sentar com a turma (quinta a sábado) ou com o Anthrax no balcão (nas outras noites, quando ele já é colega de mesa).
   O tempo passa, a conversa rola em volta e a amizade cresce. Quem virou “de casa” tem uma coisa para dizer antes */
const MOMENTO = {
  kaikin:
    'Sabe por que eu grito “eeeeeee” pra tudo, Téo? Teve um tempo em que ninguém me chamava pra nada. Agora chamam. Aí eu grito, pra garantir que escutaram que eu vou.',
  maryjene:
    'Todo mundo acha que eu mando no Kaikin. Eu só lembro ele das coisas, do jeito que eu queria que tivessem lembrado de mim. E ele deixa, porque sabe disso. Não espalha.',
  anthrax:
    'Não espalha: estas noites aqui são a melhor parte da minha semana. Pronto, falei. Agora esquece e me passa o amendoim.',
};
async function sentaTurma() {
  if (P.ato || mode != 'walk') return;
  const solo = !turmaOn();
  if (solo && !anthraxSo()) return;
  if (solo && amNivel('anthrax') < 1)
    return balao(
      pes('anthrax', 262, { y: -108 }),
      'A banqueta do lado é do meu casaco. Quando a gente se conhecer melhor, eu tiro.',
    );
  largaMao();
  local = '';
  const k3 = (solo ? ['anthrax'] : AMK).find((k) => amNivel(k) >= 3 && !S.fe['mom' + k]);
  if (k3) {
    S.fe['mom' + k3] = 1;
    await say(MOMENTO[k3], k3, k3 == 'anthrax' ? 0 : 1, 'Guardar isso');
    gasta(10, 0, 12);
  }
  const ja = S.done.pebar || 0,
    alc = !expediente() && (S.done.bebe || 0) < 3;
  let xi = S.done.txi || 'guarana';
  if (ja < 3) {
    const L = alc
        ? [
            [solo ? 'Uma cerveja para cada um: R$ 14' : 'Uma rodada para a mesa: R$ 14', 14, 'cerveja'],
            ['Só um guaraná: R$ 5', 5, 'guarana'],
          ]
        : [
            [solo ? 'Dois guaranás: R$ 10' : 'Rodada de guaraná para a mesa: R$ 10', 10, 'guarana'],
            ['Só um guaraná: R$ 5', 5, 'guarana'],
          ],
      fala = solo
        ? alc
          ? 'Senta. A banqueta tá vaga desde 2009. Vai pedir alguma coisa ou veio só me ver reclamar?'
          : 'Senta. Você ainda atende hoje, então nada de cerveja. Eu bebo por nós dois.'
        : alc
          ? ja
            ? 'Mais uma rodada? Kaikin, a sua é a última, amor.'
            : 'Senta, Téo! Kaikin, puxa a banqueta pra ele. O que vai ser?'
          : expediente()
            ? 'Senta, Téo! Você ainda atende hoje, né? Então é guaraná, que eu conheço a sua agenda.'
            : 'Senta, Téo! Por hoje chega de cerveja pra você. Guaraná?',
      i = await ask(
        fala,
        [...L.map((l) => l[0]), 'Só sentar um pouco', 'Agora não'],
        solo ? 'anthrax' : 'maryjene',
        solo ? -0.4 : 1,
      );
    fecha();
    if (i == L.length + 1) return;
    if (i < L.length) {
      if (S.m < L[i][1]) toast('Dinheiro curto para pedir. Dá para sentar do mesmo jeito.');
      else {
        S.m -= L[i][1];
        pop('m', -L[i][1]);
        xi = S.done.txi = L[i][2];
        S.done.pebar = ja + 1;
        if (xi == 'cerveja') {
          S.done.bebe = (S.done.bebe || 0) + 1;
          S.an = cl(S.an + 6, 0, 100);
          pop('an', 6);
        }
        // pagar a rodada conta para todo mundo que está na mesa
        if (!i) (solo ? ['anthrax'] : AMK).forEach((k) => amigo(k, 1));
        snd(900, 0.05, 'sine', 0.05);
      }
    }
  }
  if (!S.done.turma) {
    S.done.turma = 1;
    S.tur = (S.tur || 0) + 1;
    fato('turma');
  }
  P.sit = { o: solo ? 'anthrax' : 'turma', t: 0, g: 0, com: '', xi, n: S.tur % 8, ini: S.t, ja, pr: 4, am: 0 };
  S.x = solo ? 206 : QUEENS.mesa - (ondeDay() == 'queens' ? 12 : 4);
  P.f = 1;
  P.alvo = null;
  mode = 'sit';
  $('pad').classList.add('so');
  $('A').textContent = 'Levantar';
  $('A').disabled = false;
  hud();
}
// o Anthrax tem uma reclamação nova por noite; ouvir é a forma de amizade que ele aceita
const RECLAMA = [
  'Do preço da cerveja. E da cerveja. E do copo.',
  'Do baterista. Tá dois compassos atrasado desde 2011.',
  'Da previsão do tempo. Disseram que ia chover e não choveu. Nem pra isso servem.',
  'Do Kaikin, que tá feliz de novo. Não tem motivo. Me irrita.',
  'De música nova. Toda música nova é uma música velha tocada pior.',
  'Da escada desse porão. Um dia alguém cai. Provavelmente eu.',
  'Do meu joelho, do meu vizinho e do meu time. Nessa ordem.',
  'De nada. Hoje tá tudo bem. Isso me preocupa.',
];
function reclama() {
  const p = turmaOn() ? turmaP('anthrax') : pes('anthrax', 262, { y: -108 });
  balao(p, RECLAMA[(S.rcl || 0) % RECLAMA.length]);
  if (S.done.rcl) return;
  S.done.rcl = 1;
  S.rcl = (S.rcl || 0) + 1;
  amigo('anthrax', 2);
  gasta(6, 0, 3);
}
function gatosMary() {
  const p = turmaP('maryjene');
  if (S.done.gatm) return balao(p, 'Chega de mão por hoje. O Fuzz não gosta de fã grudento.');
  S.done.gatm = 1;
  amigo('maryjene', 2);
  gasta(8, 0, 8);
  if (fuzzFora()) {
    balao(
      p,
      S.fe.fuzz
        ? 'Pode. Hoje são dois: o Riff e o Dó Maior. O Fuzz ficou na pousada, com a amiga dele.'
        : 'Pode. Hoje são só dois: o Riff, o laranja, e o Dó Maior, o cinza. O Fuzz… nem me fala.',
    );
    return toast('Dois ronrons de uma vez. Ânimo +8', 3200);
  }
  balao(p, 'Pode. O laranja é o Riff, o preto é o Fuzz e o cinza é o Dó Maior. Só não acorda o Fuzz.');
  toast('Três ronrons de uma vez. Ânimo +8', 3200);
}
// convite de festa para a turma: o Kaikin só tem uma resposta, a Maryjene organiza e o Anthrax prevê o pior
function conviteTurma(k) {
  const ja = S.done['cv' + k],
    a = balao(turmaP('kaikin'), ja ? 'Eeeeeee! Você já chamou, mas eu grito de novo!' : 'Eeeeeee!'),
    b = balao(
      turmaP('maryjene'),
      k == 'festa'
        ? 'A gente vai, Téo. Eu passo protetor nele antes de sair de casa.'
        : k == 'show'
          ? 'Ele vai. Eu levo o casaco dele e o protetor de ouvido.'
          : 'Ele vai. Mas às dez eu levo ele embora, que amanhã ele não acorda.',
      { t: a.d * 0.7 },
    );
  balao(
    turmaP('anthrax'),
    k == 'festa'
      ? 'Festa em praça, de dia. Vai chover.'
      : k == 'show'
        ? 'Vai lotar, vai ter fila e o som vai estar alto. Eu vou, mas vou reclamando.'
        : 'Bar cheio, cerveja quente. Eu vou, mas não vou gostar.',
    { t: a.d * 0.7 + b.d * 0.75 },
  );
  P.f = 1;
  snd(660, 0.5, 'triangle', 0.05, 990);
  if (!calm) part('nota', 632, FL - 96, 4, { s: 0.8 });
  if (ja) return;
  S.done['cv' + k] = 1;
  if (k == 'festa') S.fe.turmaF = 1;
  amigo('kaikin', 1);
  amigo('maryjene', 1);
  gasta(3, 0, 5);
  save();
}
// os convites que cabem hoje: a festa do CAPS, enquanto ela está sendo organizada; o show de sexta; e o Bar do Russo no sábado
const convitesTurma = () => [
  ...(S.mi.festa?.e == 1
    ? [{ t: 'Sábado tem festa do CAPS na praça. Vocês vêm?', fala: 1, f: () => conviteTurma('festa') }]
    : []),
  wd() == 5
    ? { t: 'Amanhã tem banda no coreto e depois Bar do Russo. Bora?', fala: 1, f: () => conviteTurma('russo') }
    : showOn()
      ? { t: 'Bora pra frente do palco?', fala: 1, f: () => conviteTurma('show') }
      : { t: 'Sexta tem show da Fuzz da Serra. Bora?', fala: 1, f: () => conviteTurma('show') },
];
/* Sinuca do Queens: seis tacadas para encaçapar cinco bolas. Arrasta para trás da branca, mira e solta. */
async function sinuca() {
  if ((S.done.sin || 0) >= 2) return toast('Duas partidas por noite. A mesa é disputada.');
  const kai = turmaOn(),
    gratis = kai && amNivel('kaikin') >= 1 && !S.done.sin;
  if (!gratis && caro(4)) return;
  await ask(
    `<h2>Sinuca</h2><p>${kai ? 'O Kaikin passa giz no taco: “Seis tacadas cada um! Quem encaçapar mais, ganha!” Da mesa, a Maryjene avisa: “Sem subir na sinuca, amor.”' : 'A mesa está livre e o giz está novo.'}</p><p>Arraste o dedo para trás da bola branca e solte: quanto mais longe, mais forte. No teclado, as setas giram a mira e Enter dá a tacada. ${gratis ? 'A primeira ficha da noite é do Kaikin.' : 'Ficha: R$ 4.'}${S.rec2 ? ' Seu recorde: ' + S.rec2 + ' de 5.' : ''}</p>`,
    ['Dar a saída'],
  );
  S.done.sin = (S.done.sin || 0) + 1;
  if (!gratis) S.m -= 4;
  if (kai) amigo('kaikin', 2);
  hud();
  P.jogo = 1;
  trilha();
  const { m, g, bw, bh } = tela('', 330, 'Parar de jogar');
  const bd = 11,
    x0 = 10 + bd,
    y0 = 34 + bd,
    pw = bw - 2 * x0,
    ph = bh - y0 - bd - 8,
    r = cl(Math.min(pw, ph) * 0.033, 5.5, 9),
    pr = r * 2.05,
    vmax = Math.max(pw, ph) * 3.1,
    cores = ['#d8432f', '#f6b93b', '#3c6fb0', '#c2417a', '#2b2320'],
    cacapas = [
      [x0, y0],
      [x0 + pw, y0],
      [x0, y0 + ph],
      [x0 + pw, y0 + ph],
      [x0 + pw / 2, y0 - 2],
      [x0 + pw / 2, y0 + ph + 2],
    ],
    casa = [x0 + pw * 0.25, y0 + ph / 2],
    tri = [
      [0, 0],
      [1, -0.56],
      [1, 0.56],
      [2, -1.12],
      [2, 1.12],
    ],
    bolas = [
      { x: casa[0], y: casa[1], vx: 0, vy: 0, br: 1 },
      ...tri.map(([a, b], i) => ({
        x: x0 + pw * 0.66 + a * r * 1.84,
        y: y0 + ph / 2 + b * r * 2.06,
        vx: 0,
        vy: 0,
        k: cores[i],
      })),
    ],
    br = bolas[0];
  let tac = 6,
    n = 0,
    ang = 0,
    pot = 0.6,
    tecla = 0,
    puxa = null,
    aviso = '',
    tAviso = 0,
    t = 0,
    fim = 0;
  const parado = () => bolas.every((q) => q.fora || Math.hypot(q.vx, q.vy) < 4),
    tacada = () => {
      if (!parado() || tac <= 0) return;
      tac--;
      br.vx = Math.cos(ang) * pot * vmax;
      br.vy = Math.sin(ang) * pot * vmax;
      snd(260, 0.07, 'square', 0.05, 130);
    };
  const k = {};
  const kd = (e) => {
      if (e.key == 'ArrowLeft') ((k.l = 1), (tecla = 1));
      if (e.key == 'ArrowRight') ((k.r = 1), (tecla = 1));
      if (e.key == 'Enter' || e.key == ' ') {
        e.preventDefault();
        tecla = 1;
        tacada();
      }
    },
    ku = (e) => {
      if (e.key == 'ArrowLeft') k.l = 0;
      if (e.key == 'ArrowRight') k.r = 0;
    };
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  const pos = (e) => {
    const b = m.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  const mira = (e) => {
    const [px, py] = pos(e),
      dx = br.x - px,
      dy = br.y - py,
      d = Math.hypot(dx, dy);
    if (d > 6) {
      ang = Math.atan2(dy, dx);
      pot = cl(d / (Math.max(pw, ph) * 0.42), 0.14, 1);
    }
  };
  m.style.touchAction = 'none';
  m.onpointerdown = (e) => {
    if (!parado() || tac <= 0) return;
    tecla = 0;
    puxa = 1;
    try {
      m.setPointerCapture(e.pointerId);
    } catch {}
    mira(e);
  };
  m.onpointermove = (e) => puxa && mira(e);
  m.onpointerup = m.onpointercancel = (e) => {
    if (!puxa) return;
    puxa = null;
    if (e.type == 'pointerup') tacada();
  };
  await new Promise((done) =>
    laco(m, (dt) => {
      t += dt;
      if (tecla && parado()) {
        ang += ((k.r || 0) - (k.l || 0)) * 1.7 * dt;
        pot = 0.6 + Math.sin(t * 2.6) * 0.4;
      }
      for (let p = 0; p < 4; p++) {
        const h = dt / 4;
        for (const q of bolas) {
          if (q.fora) continue;
          q.x += q.vx * h;
          q.y += q.vy * h;
          const v = Math.hypot(q.vx, q.vy),
            f = v < 6 ? 0 : Math.max(0, 1 - 1.25 * h - (46 * h) / v);
          q.vx *= f;
          q.vy *= f;
          if (cacapas.some(([a, b]) => Math.hypot(q.x - a, q.y - b) < pr)) {
            snd(120, 0.16, 'sine', 0.08, 60);
            if (q.br) {
              // a branca caiu: volta para a marca, sem ponto
              q.x = casa[0];
              q.y = casa[1];
              q.vx = q.vy = 0;
              aviso = 'Branca na caçapa!';
              tAviso = 1.6;
            } else {
              q.fora = 1;
              n++;
              aviso = n == 5 ? 'Limpou a mesa!' : 'Caçapa!';
              tAviso = 1.3;
            }
            continue;
          }
          if (q.x < x0 + r) ((q.x = x0 + r), (q.vx = Math.abs(q.vx) * 0.86));
          if (q.x > x0 + pw - r) ((q.x = x0 + pw - r), (q.vx = -Math.abs(q.vx) * 0.86));
          if (q.y < y0 + r) ((q.y = y0 + r), (q.vy = Math.abs(q.vy) * 0.86));
          if (q.y > y0 + ph - r) ((q.y = y0 + ph - r), (q.vy = -Math.abs(q.vy) * 0.86));
        }
        for (let i = 0; i < bolas.length; i++)
          for (let j2 = i + 1; j2 < bolas.length; j2++) {
            const a = bolas[i],
              b = bolas[j2];
            if (a.fora || b.fora) continue;
            const dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 0.01;
            if (d >= 2 * r) continue;
            const nx = dx / d,
              ny = dy / d,
              s = (2 * r - d) / 2,
              va = a.vx * nx + a.vy * ny,
              vb = b.vx * nx + b.vy * ny,
              dv = (va - vb) * 0.97;
            a.x -= nx * s;
            a.y -= ny * s;
            b.x += nx * s;
            b.y += ny * s;
            if (dv > 0) {
              a.vx -= dv * nx;
              a.vy -= dv * ny;
              b.vx += dv * nx;
              b.vy += dv * ny;
              if (dv > 40) snd(700, 0.03, 'triangle', 0.03, 500);
            }
          }
      }
      // desenho: moldura de madeira, pano, caçapas, bolas, mira e taco
      g.fillStyle = '#14101a';
      g.fillRect(0, 0, bw, bh);
      clarao(g, bw / 2, y0 + ph / 2, Math.max(pw, ph) * 0.95, '#3a7a5c', 0.35);
      // moldura de madeira, tabela de borracha e o pano debaixo da lâmpada
      R(g, x0 - bd + 3, y0 - bd + 6, pw + 2 * bd, ph + 2 * bd, 12, '#00000080');
      R(g, x0 - bd, y0 - bd, pw + 2 * bd, ph + 2 * bd, 11, forro(g, 'veio', '#7a3a26', 0.5));
      {
        const w2 = g.createLinearGradient(0, y0 - bd, 0, y0 + ph + bd);
        w2.addColorStop(0, '#ffffff38');
        w2.addColorStop(0.06, '#ffffff00');
        w2.addColorStop(0.94, '#00000000');
        w2.addColorStop(1, '#00000066');
        R(g, x0 - bd, y0 - bd, pw + 2 * bd, ph + 2 * bd, 11, w2);
      }
      R(g, x0 - 4, y0 - 4, pw + 8, ph + 8, 5, '#0f4a30');
      R(g, x0 - 2, y0 - 2, pw + 4, ph + 4, 4, '#1d6e49');
      R(g, x0, y0, pw, ph, 2, forro(g, 'reboco', '#28905f', 0.3, 0.3));
      {
        const l3 = g.createRadialGradient(
          x0 + pw / 2,
          y0 + ph / 2,
          10,
          x0 + pw / 2,
          y0 + ph / 2,
          Math.max(pw, ph) * 0.72,
        );
        l3.addColorStop(0, '#fff3c42e');
        l3.addColorStop(0.5, '#00000000');
        l3.addColorStop(1, '#00140c8c');
        R(g, x0, y0, pw, ph, 2, l3);
        for (const [a, b, u, v] of [
          [x0, y0, pw, 7],
          [x0, y0, 7, ph],
        ]) {
          const sb = g.createLinearGradient(a, b, v == 7 ? a : a + 7, v == 7 ? b + 7 : b);
          sb.addColorStop(0, '#00140c80');
          sb.addColorStop(1, '#00140c00');
          g.fillStyle = sb;
          g.fillRect(a, b, u, v);
        }
      }
      Ln(g, 1, '#ffffff30', casa[0], y0, casa[0], y0 + ph);
      O(g, x0 + pw * 0.66, y0 + ph / 2, 1.6, '#ffffff55');
      for (let i = 1; i < 4; i++)
        for (const y of [y0 - bd / 2 - 1, y0 + ph + bd / 2 + 1]) O(g, x0 + (pw * i) / 4, y, 1.8, '#f3e3b0');
      for (const [a, b] of cacapas) {
        O(g, a, b, pr * 0.98, '#2a1a14');
        O(g, a, b, pr * 0.82, '#050407');
        g.strokeStyle = '#ffffff24';
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(a, b, pr * 0.9, 2.4, 5.2);
        g.stroke();
      }
      const ok = parado() && tac > 0 && n < 5;
      if (ok) {
        const c1 = Math.cos(ang),
          s1 = Math.sin(ang),
          L = 34 + pot * 96;
        g.setLineDash([4, 5]);
        Ln(g, 1.6, '#ffffffaa', br.x + c1 * (r + 3), br.y + s1 * (r + 3), br.x + c1 * (r + L), br.y + s1 * (r + L));
        g.setLineDash([]);
        const rec = r + 5 + pot * 26;
        Ln(
          g,
          6,
          '#00000045',
          br.x - c1 * rec + 3,
          br.y - s1 * rec + 5,
          br.x - c1 * (rec + 92) + 3,
          br.y - s1 * (rec + 92) + 5,
        );
        Ln(g, 4.6, '#8a5a34', br.x - c1 * rec, br.y - s1 * rec, br.x - c1 * (rec + 92), br.y - s1 * (rec + 92));
        Ln(
          g,
          2,
          '#f0cfa0',
          br.x - c1 * rec,
          br.y - s1 * rec - 0.8,
          br.x - c1 * (rec + 92),
          br.y - s1 * (rec + 92) - 0.8,
        );
        Ln(g, 4, '#6cc0e8', br.x - c1 * rec, br.y - s1 * rec, br.x - c1 * (rec + 5), br.y - s1 * (rec + 5));
      }
      for (const q of bolas) {
        if (q.fora) continue;
        esfera(g, q.x, q.y, r, q.br ? '#f6efe0' : q.k);
        O(g, q.x - r * 0.34, q.y - r * 0.4, r * 0.2, '#ffffffe0');
      }
      g.fillStyle = '#fff6e6';
      g.font = '700 15px "Baloo 2",sans-serif';
      g.textAlign = 'left';
      g.fillText('Tacadas: ' + tac, 12, 21);
      g.textAlign = 'right';
      g.fillText('Bolas: ' + n + ' de 5', bw - 12, 21);
      if (ok) {
        R(g, bw / 2 - 40, 11, 80, 9, 4.5, '#ffffff22');
        R(g, bw / 2 - 40, 11, 80 * pot, 9, 4.5, pot > 0.8 ? '#ff3d6e' : '#ffc04a');
      }
      if ((tAviso -= dt) > 0) {
        letra(g, aviso, bw / 2, y0 + ph / 2 - 24, 24);
      }
      if (m.para || ((n == 5 || tac <= 0) && parado() && (fim += dt) > 0.9)) {
        done();
        return false;
      }
    }),
  );
  removeEventListener('keydown', kd);
  removeEventListener('keyup', ku);
  P.jogo = 0;
  fato('sinuca');
  const rec = n > (S.rec2 || 0),
    kn = 1 + ((S.day * 7 + S.done.sin) % 3),
    an = kai ? (n > kn ? 14 : n == kn ? 10 : 7) : 6 + n * 2;
  if (rec) S.rec2 = n;
  if (n == 5 || (kai && n > kn)) setTimeout(festa, 350);
  gasta(25, -3, an);
  await say(
    `<h2>${n} de 5 na caçapa</h2><p>${
      kai
        ? n > kn
          ? `O Kaikin fez ${kn}. “Deixei você ganhar. Mentira, mas vou falar isso pra todo mundo.”`
          : n == kn
            ? `O Kaikin também fez ${kn}. “Empate. Desempata na próxima ficha.”`
            : `O Kaikin fez ${kn} e saiu correndo para contar à Maryjene. Da mesa, o Anthrax: “Eu sabia que você ia perder.”`
        : rec
          ? 'Recorde novo na mesa do Queens.'
          : 'A mesa fica para o próximo.'
    } Ânimo +${an}.</p>`,
  );
}
async function petisco() {
  const i = await ask(
    'E aí, doutor. O que vai ser?',
    ['Batata com alecrim: R$ 22', 'Limonada: R$ 8', 'Só vim ouvir o som'],
    'cris',
  );
  fecha();
  const v = [22, 8, 0][i];
  if (caro(v)) return;
  if (i == 2) {
    if (once('som', 'Som bom, noite boa.')) (gasta(20, 0, 6), toast('Ânimo +6'));
    return;
  }
  if (!once('pet' + i, '“Um por noite, senão você não dorme.”')) return;
  gasta(15, i ? 4 : 14, i ? 4 : 8, -v);
  good();
}
function coffee() {
  if (S.done.cof) return toast('Mais um café e ' + S.nm + ' não dorme.');
  if (P.ato) return;
  // ele vai até a garrafa, serve o copinho e só então toma
  deFrente(818, 25, () => {
    snd(520, 0.5, 'sine', 0.03, 300);
    ato({
      l: 'Servindo o café…',
      x: 818,
      y: 60,
      inc: 0.08,
      d: 1.7,
      item: 'copinho',
      fim: () => {
        S.done.cof = 1;
        gasta(10, 10, 2);
        good();
        toast('Café da copa. Energia +10');
        come('copinho');
      },
    });
  });
}
const DICAS = TIPS.filter(Boolean);
async function superv() {
  if (S.done.sup) return toast('Iara está em reunião de equipe.');
  S.done.sup = 1;
  S.clar = true;
  gasta(30, 2, 8);
  await say(
    (TIPS[S.day] || DICAS[(S.day * 3) % DICAS.length]) +
      '<br><br><b>Clareza:</b> na próxima conversa, a pior resposta some.',
    'iara',
  );
}
function nair() {
  const f = [];
  const qm = LOOK[quem('caps')];
  if (!S.done.acolh && !S.done.pl_acolh && qm) f.push('atendimento com ' + qm.n.split(',')[0]);
  if (ofHoje() && !S.done[ofHoje()] && !S.done['pl_' + ofHoje()]) f.push(nomeOf().toLowerCase());
  if (wd() == 3 && !S.done.vis && !S.done.pl_vis) f.push('visita na casa da Dona Lurdes, depois da Matriz');
  const p = pes('nair', 196),
    b = balao('eu', 'O que tem pra hoje, Nair?');
  P.aceno = T + 1;
  P.f = -1;
  balao(
    p,
    f.length
      ? 'Hoje ainda tem: ' +
          f.join(', ') +
          (S.livre ? '. Sem pressa, que a porta fica aberta!' : '. A gente fecha às 17h!')
      : 'Tudo feito por aqui, doutor. Vai pra casa descansar!',
    { t: b.d * 0.6 },
  );
}

/* dica dourada: qual é o próximo passo e para que lado ele fica */
const PORTA = {
    home: RUA.casa,
    padaria: RUA.padaria,
    caps: RUA.caps,
    cafe: RUA.calcadao,
    discos: RUA.calcadao,
    bar: RUA.av,
    avenida: RUA.av,
    pousada: RUA.pousada,
    feira: RUA.feira,
    boteco: RUA.boteco,
    praca: RUA.calcadao,
    matriz: RUA.matriz,
    cultura: RUA.cultura,
  },
  SAIDA = {
    home: 46,
    padaria: 46,
    caps: 50,
    cafe: 46,
    discos: 46,
    bar: 46,
    avenida: 40,
    pousada: POU.volta,
    feira: 40,
    boteco: 46,
    praca: 40,
    matriz: 46,
    cultura: 46,
  },
  // lugares que ficam numa rua transversal (o calçadão, a Av. Rei Pelé): em que rua e por onde se entra neles
  NARUA = { cafe: ['praca', CALC.cafe], discos: ['praca', CALC.discos], bar: ['avenida', AV.pub] },
  // para onde andar, na cena atual, para chegar à cena sc
  rumo = (sc) => (NARUA[sc] && S.sc == NARUA[sc][0] ? NARUA[sc][1] : S.sc != 'street' ? SAIDA[S.sc] : PORTA[sc]);
let gx = null,
  KZ = 1,
  KY = 0;
function meta() {
  const t = S.t,
    u = util(),
    d = S.done;
  if (S.en < 16) return { t: 'Energia baixa: coma algo ou descanse' };
  const mm = misMeta();
  if (mm && mm.urg) return mm;
  if (!d.rit && !d.pl_rit && !d.pepadaria && !d.pepousada && t < 630 && S.m >= 4 && S.sc != 'caps')
    return { sc: 'padaria', x: 432, t: 'Café da manhã na padaria', pula: 'rit' };
  // no modo livre ninguém marca hora: o aviso dourado só aponta missão, fome e sono
  if (S.livre) {
    if (mm && !mm.espera) return mm;
    return S.en < 28 ? { sc: 'home', x: 630, t: 'Hora de dormir' } : { t: 'Modo livre: tudo aberto, a qualquer hora' };
  }
  // hora do almoço: quem ainda não comeu desde o café é chamado para o prato feito, ou para o fogão de casa
  if (t >= 720 && t < 870 && !d.alm && !d.pl_alm && !d.eat && !d.sn && S.en < 78 && !S.aco && !S.pas) {
    if (S.m >= 26) return { sc: 'boteco', x: 210, t: 'Almoço: prato feito no Bar do Russo', pula: 'alm' };
    if (S.m >= 8) return { sc: 'home', x: 165, t: 'Almoço em casa: arroz, feijão e ovo', pula: 'alm' };
  }
  if (u && t < 1000) {
    const k = quem('caps');
    if (!d.acolh && !d.pl_acolh && LOOK[k])
      return { sc: 'caps', x: 345, t: tipoAt(k) + LOOK[k].n.split(',')[0] + ' no CAPS', pula: 'acolh', vale: 1 };
    if (wd() == 3 && !d.vis && !d.pl_vis && t >= 480)
      return { sc: 'street', x: RUA.lurdes, t: 'Visita na casa da Dona Lurdes', pula: 'vis', vale: 1 };
    // a atividade do dia, pela grade
    const of = ofHoje();
    if (of && !d[of] && !d['pl_' + of])
      return {
        pula: of,
        vale: 1,
        sc: 'caps',
        x: { art: 530, mus: 708, hor: 1120 }[of],
        t: of == 'hor' ? 'Horta do CAPS' : nomeOf() + ' no CAPS',
      };
  }
  if (u && !d.on && !d.pl_on && t < 1320)
    return t < 1050
      ? (mm && !mm.espera ? mm : null) || { t: 'Tempo livre. Às 18h, sessão online em casa', pula: 'on', vale: 1 }
      : {
          pula: 'on',
          vale: 1,
          sc: 'home',
          x: 288,
          t:
            t < 1080
              ? 'Volte para casa: sessão online às 18h'
              : 'Sessão online com ' + (LOOK[quem('on')] || { n: 'o paciente' }).n + ', no notebook',
        };
  if (mm && !mm.espera && t < 1230 && S.en >= 20) return mm;
  if (!u && !d.feira && !d.pl_feira && t >= 420 && t < 750)
    return { sc: 'feira', x: 340, t: 'Feira livre, até as 13h', pula: 'feira' };
  if (bandaOn() && !d.pbd && !d.pl_pbd && t < 700)
    return { sc: 'praca', x: 850 + PRC, t: 'Domingo: banda no coreto da praça', pula: 'pbd' };
  if ([3, 5, 6].includes(wd()) && !d.pal && !d.pl_pal && t >= 1080 && t < 1350 && S.en >= 20)
    return { sc: 'bar', x: QUEENS.palco, t: 'Palco aberto no Queens', pula: 'pal' };
  if (wd() == 4 && !d.show && !d.pl_show && t >= 1140 && t < 1390 && S.m >= 15 && S.en >= 14)
    return {
      sc: 'bar',
      x: QUEENS.palco,
      t: t < 1200 ? 'Às 20h tem show no Queens' : 'Show no Queens: Fuzz da Serra',
      pula: 'show',
    };
  if (t >= 1230 || S.en < 28) return { sc: 'home', x: 630, t: 'Hora de dormir' };
  return { t: u ? 'Noite livre' : 'Dia livre: passeie, toque, descanse' };
}
function guiaUI() {
  const G = $('guia');
  if (mode == 'road' && V) {
    let ip = V.dir > 0 ? Math.floor(V.x / LT) + 1 : Math.ceil(V.x / LT) - 1;
    if (V.saiu && ip == V.saiu) ip += V.dir;
    const tx = V.perto
      ? parada(V.perto).n + ': toque em Parar'
      : (ip > 0 ? parada(ip).n : 'Três Corações') + ' a ' + kmTxt(Math.abs(V.x - ip * LT) / KM) + ' km';
    if (G._t != tx) {
      G._t = tx;
      G._m = '';
      G.className = V.dir > 0 ? 'dir' : 'esq';
      $('gtxt').textContent = tx;
    }
    $('gpu').hidden = true;
    G.hidden = false;
    gx = null;
    return;
  }
  if (mode == 'walk' && V && V.pe) {
    const tx = parada(V.pe).n + ' · km ' + V.pe * TRECHO;
    if (G._t != tx) {
      G._t = tx;
      G._m = '';
      G.className = '';
      $('gtxt').textContent = tx;
    }
    $('gpu').hidden = true;
    G.hidden = false;
    gx = null;
    return;
  }
  if (mode != 'walk' || !S.dica) {
    G.hidden = true;
    gx = null;
    return;
  }
  const m = meta();
  gx = !m.sc ? null : S.sc == m.sc ? m.x : rumo(m.sc);
  const d = gx == null ? 0 : gx - S.x,
    dir = gx == null ? '' : Math.abs(d) < 30 ? 'aqui' : d < 0 ? 'esq' : 'dir',
    tx = m.t + (dir == 'aqui' && P.r ? ' (estacione)' : '');
  if (G._t != tx + dir) {
    G._t = tx + dir;
    G.className = dir;
    $('gtxt').textContent = tx;
  }
  $('gpu').hidden = !(m.mis || m.pula);
  if (G._m != m.t) {
    G._m = m.t;
    if (!calm)
      G.animate(
        [
          { transform: 'none' },
          { transform: 'translateY(-6px) scale(1.05)' },
          { transform: 'translateY(1px)' },
          { transform: 'none' },
        ],
        { duration: 520 },
      );
  }
  G.hidden = false;
}
$('guia').onclick = () => {
  if (mode != 'walk' || P.ato || (P.r && Math.abs(P.v) > 20)) return;
  click();
  fechaMenu();
  avisoMenu();
};
// tocar no cenário: anda até lá; tocar numa porta ou objeto: vai e usa
cv.addEventListener('pointerdown', (e) => {
  if (mode == 'dream') return jump();
  if (mode == 'trip') return pula();
  if (mode == 'road') return desviaEstrada();
  if (mode != 'walk') return;
  if (MENU) return fechaMenu();
  if (P.ato) return;
  const r = cv.getBoundingClientRect(),
    wx = cam + (e.clientX - r.left) / KZ,
    wy = (e.clientY - r.top - KY) / KZ,
    sc = SC[S.sc];
  let x = cl(wx, 16, sc.w - 16),
    auto = null,
    bd = 38;
  if (!P.r && wy < FL + 16) {
    for (const s of sc.spots) {
      if (s.if && !s.if()) continue;
      const a = Math.abs(s.x - wx);
      if (a < bd) {
        bd = a;
        x = s.x;
        auto = s;
      }
    }
    {
      // tocou em alguém que passa: a pessoa repara, espera, e ele vai até ela
      const sx = S.x;
      S.x = wx;
      const g = gentePerto(auto ? bd : 44);
      S.x = sx;
      if (g) {
        const pt = pontoGente(g);
        if (g.q) g.q.par = T + 6;
        x = cl(pt.x - Math.sign(pt.x - S.x || 1) * 22, 16, sc.w - 16);
        auto = { f: pt.f, if: () => Math.abs(val(g.x) - S.x) < 60 };
        bd = Math.abs(pt.x - wx);
      }
    }
    if (S.sc == 'street' && Math.abs(S.moto.x - wx) <= bd) {
      x = S.moto.x;
      auto = { f: sobe };
    }
  }
  P.alvo = { x, auto, t: T };
});

/* moto */
function sobe() {
  if (S.pas) return toast('Com a Pipoca na coleira, a moto fica.');
  if (S.aco) return toast('Dona Lurdes não sobe em moto. “Nem amarrada, doutor.”');
  if (S.done.bebe) return toast('Bebeu, não pilota. A moto dorme aqui hoje, e você volta a pé.');
  // ninguém pilota comendo: ele termina o que tem na mão, e a sacola vai para o baú do banco
  const q = P.mao && MAO[P.mao.k];
  let antes = q ? (q.bebe ? 'Último gole ' : 'Última mordida ') + (q.nm || '') + '. ' : '';
  if (q) {
    q.bebe ? snd(240, 0.09, 'sine', 0.018, 180) : snd(q.som || 300, 0.035, 'square', 0.014, (q.som || 300) * 0.6);
    largaMao();
  }
  // a sacola vai para o baú do banco e segue lá até em casa: não volta para a mão quando ele desce
  if (P.leva) {
    antes += MAO[P.leva].nm + ' no baú do banco. ';
    P.leva = null;
  }
  P.r = true;
  P.v = 0;
  S.x = S.moto.x;
  P.f = S.moto.f || 1;
  snd(440, 0.1);
  setTimeout(() => snd(660, 0.15), 110);
  toast(
    antes +
      (S.moto.bat < 1
        ? 'Bateria zerada: vai no empurrão.'
        : 'Capacete ok. Bateria em ' + Math.round(S.moto.bat) + '%.'),
  );
}
// Onde a moto está, em palavras, para quem acorda sem lembrar onde a deixou
function ondeMoto() {
  const L = [
    [RUA.padaria, 'perto da padaria'],
    [RUA.caps, 'em frente ao CAPS'],
    [RUA.boteco, 'na Praça Pelé, perto do Bar do Russo'],
    [RUA.calcadao, 'na Praça Pelé, na boca do calçadão'],
    [RUA.cultura, 'perto da Casa da Cultura'],
    [RUA.matriz, 'no largo da Matriz'],
    [RUA.lurdes, 'na rua da Dona Lurdes'],
    [RUA.ponte, 'na Ponte dos Boiadeiros'],
    [RUA.av, 'na esquina da Av. Rei Pelé'],
    [RUA.pousada, 'em frente à Pousada Bougainville'],
    [RUA.banco, 'no Parque Dondinho'],
    [RUA.estrada, 'na saída para a estrada'],
  ];
  return L.reduce((a, q) => (Math.abs(q[0] - S.moto.x) < Math.abs(a[0] - S.moto.x) ? q : a))[1];
}
// Vaga da moto: nunca em cima de um ponto de ação da rua (porta, carrinho, estátua), para os dois continuarem ao alcance
function vagaMoto(x) {
  const w = SC.street.w,
    livre = (v) => v >= 30 && v <= w - 40 && !SC.street.spots.some((s) => Math.abs(s.x - v) < 56);
  x = cl(x, 30, w - 40);
  // procura para os dois lados a vaga livre mais próxima de onde ele parou
  for (let d = 0; d < 400; d += 2) {
    if (livre(x + d)) return x + d;
    if (livre(x - d)) return x - d;
  }
  return x;
}
function estaciona() {
  S.moto.x = vagaMoto(S.x);
  S.moto.f = P.f;
  P.r = false;
  P.v = 0;
  // desce para a calçada, um passo atrás do guidão: ninguém fica em pé em cima da moto
  S.x = cl(S.moto.x - 24 * (P.f || 1), 16, SC.street.w - 16);
  snd(330, 0.1, 'triangle', 0.08, 220);
  save();
  toast(S.moto.x < 330 ? 'Moto na frente de casa: hoje ela carrega.' : 'Moto estacionada.');
}

/* celular */
const BIO = {
    lurdes: 'Escuta vozes há quarenta anos. Melhor crochê do bairro.',
    rafael: '24 anos. Voltando de uma crise e procurando trabalho.',
    bia: '28 anos. Trabalha demais e descansa de menos.',
    marcos: '41 anos, recém-separado. Diz que está ótimo.',
    joaquim: 'Viúvo. Ainda põe dois pratos na mesa.',
    dani: 'Mãe de um bebê de quatro meses. Dorme duas horas por vez.',
    cida: '52 anos. Cuida da mãe com Alzheimer e esqueceu de si.',
    wesley: '19 anos. Trancou a faculdade depois das crises de pânico. Desenha.',
    caio: '27 anos. Tem doze músicas prontas e nunca mostrou nenhuma.',
    helo: '58 anos. Acabou de se aposentar e não sabe o que fazer com a terça-feira.',
    grupo: 'Oficinas, roda, horta e assembleia.',
  },
  NM = {
    lurdes: 'Dona Lurdes',
    rafael: 'Rafael',
    bia: 'Bia',
    marcos: 'Marcos',
    joaquim: 'Seu Joaquim',
    dani: 'Dani',
    cida: 'Cida',
    wesley: 'Wesley',
    caio: 'Caio',
    helo: 'Helô',
    grupo: 'Grupo do CAPS',
  };
let aba = 'hoje';
let ultFeed = '';
const VIT = [
  ['Mesa cativa', '5 manhãs com café sentado', () => S.rit >= 5],
  ['Coleção completa', 'os 4 discos na estante', () => S.disc.length >= 4],
  ['Gato adotado', '3 dias de carinho e ele se muda', () => S.gato >= 3],
  ['Selva particular', 'regar a planta em 5 dias', () => S.pl >= 5],
  ['Casa cheia', '80% das notas no palco', () => S.fe.pal],
  ['Sem tranco', 'mirante sem bater em nada', () => S.fe.mir],
  ['Sono dos justos', 'sonho até o fim, com as 10 luzes', () => S.fe.son],
  ['Tricordiano de coração', 'conhecer os dez lugares do guia da cidade', () => LUG.every((q) => S.lg[q[0]])],
  ['Consultório no horizonte', 'juntar R$ 2.000 na caixinha de casa', () => (S.cx || 0) >= 2000],
  ['Piloto de fliperama', '300 pontos no Meteoro', () => (S.rec1 || 0) >= 300],
  ['Pé na estrada', '30 km rodados na estrada', () => (S.km || 0) >= 30],
  ['Pé na areia', 'chegar de moto até o mar', () => S.fe.mar],
  ['Estradeiro', '150 km de estrada', () => (S.km || 0) >= 150],
  ['Mão leve', '15 desvios limpos numa viagem', () => S.fe.dv],
  ['Rato de café', 'terminar 3 livros na mesa', () => (S.lidos || 0) >= 3],
  ['Porta aberta', 'a primeira alta de alguém que você acompanhou', () => Object.keys(S.alta).some((k) => !S.saiu[k])],
  ['O que fica', '5 conversas que voltaram dias depois', () => Object.keys(S.eco).length >= 5],
  ['Sexta de rock', 'um show inteiro no Queens', () => S.fe.show],
  ['Turma do porão', 'virar amigo do Kaikin, da Maryjene e do Anthrax', () => AMK.every((k) => amNivel(k) >= 2)],
  ['Dia de feira', 'comprar em 3 bancas na mesma manhã', () => S.fe.feira3],
  ['Freguês da casa', '5 dias de mesa de ferro no Bar do Russo', () => (S.btc || 0) >= 5],
  ['Coleira na mão', '5 passeios com a Pipoca', () => (S.pass || 0) >= 5],
  ['The book is on the table', '7 palavras do dia com a Day', () => (S.ing || 0) >= 7],
  [
    'Turista em casa',
    'ler a placa dos três corações, ver a estátua e ouvir o sino da Matriz',
    () => S.fe.pl && S.fe.es && S.fe.si,
  ],
];
function celular() {
  const mx = maximos(),
    li = (k, h, t) => {
      const pl = !S.done[k] && S.done['pl_' + k];
      return `<li class="${S.done[k] ? 'ok' : pl ? 'pul' : ''}"><i></i><span>${t}</span><em>${pl ? 'pulado' : h}</em></li>`;
    },
    abas = { hoje: 'Hoje', mis: 'Missões', rec: 'Recados', pac: 'Vínculos', som: 'Música', mapa: 'Mapa' };
  let h = '';
  if (aba == 'mis') h = misTela();
  if (aba == 'hoje') {
    h = `<h2>${DAYS[wd()]}, ${hm(S.t)}</h2><div class="cfg" style="margin:0 0 6px">${podeCasa() ? '<button id="bcasa" class="casa">Voltar para casa</button>' : ''}${S.sc == 'home' && podePedir() ? '<button id="brango" class="casa">Pedir comida: Rango Já</button>' : ''}</div><ul class="ag">${li('rit', 'até 11h', 'Café da manhã sentado')}${S.livre ? li('acolh', 'CAPS', tipoAt(quem('caps')) + LOOK[quem('caps')].n) + ['art', 'mus', 'hor'].map((k) => li(k, 'CAPS', { art: 'Oficina de arte', mus: 'Roda de música', hor: 'Horta' }[k])).join('') + li('on', 'em casa', LOOK[quem('on')].n + ', online') + li('vis', 'na rua', 'Visitar a casa da Dona Lurdes') + li('feira', 'na praça', 'Feira livre') + li('show', 'Queens', 'Show da Fuzz da Serra') + li('pal', 'Queens', 'Palco aberto') : `${util() ? li('acolh', 'CAPS', S.done.facolh ? curto(quem('caps')) + ' não veio hoje' : tipoAt(quem('caps')) + LOOK[quem('caps')].n) + li(ofHoje(), 'CAPS', nomeOf()) + (wd() == 3 ? li('vis', 'até 18h', 'Visitar a casa da Dona Lurdes') : '') + li('on', '18h às 22h', S.done.fon ? LOOK[quem('on')].n + ' desmarcou' : LOOK[quem('on')].n + ', online') : ''}${[3, 5, 6].includes(wd()) ? li('pal', 'após 18h', 'Palco aberto no Queens') : ''}${wd() == 4 ? li('show', '20h', 'Show no Queens: Fuzz da Serra') : ''}${util() ? '' : li('feira', 'até 13h', 'Feira livre')}${util() ? '' : li('tri', 'de dia', 'Trilha do mirante') + li('ped', 'R$ 12', 'Pedalinho')}`}${!util() || S.livre ? li('est', 'de moto', 'Pegar a estrada') : ''}</ul><div class="din"><p><b>R$ ${Math.round(S.m)}</b>na conta</p><p><b>R$ ${S.rec}</b>do CAPS, cai na sexta</p><p><b>R$ ${conta()[0] || 0}</b>${conta()[0] ? conta()[2] : 'contas em dia'}</p></div>${S.livre ? `<p class="sm">Modo livre · semana ${Math.floor(S.day / 7) + 1} · ${Math.round(S.km || 0)} km de estrada</p>` : ''}<div class="cfg"><button id="bdica">Aviso dourado: ${S.dica ? 'ligado' : 'desligado'}</button><button id="binicio">Sair do jogo</button></div>`;
  }
  if (aba == 'rec') {
    const n = recados(),
      l = S.done.rc || 0;
    if (n > l) {
      pop('an', Math.min(2 * (n - l), 100 - S.an));
      S.an = cl(S.an + 2 * (n - l), 0, 100);
      S.done.rc = n;
      hud();
    }
    {
      const ex = extras(),
        nh = nHora();
      h =
        `<p class="msg">${MSG[S.day] ?? MSGL[wd()]}</p>` +
        ex.map((q) => `<p class="msg pac2">${q}</p>`).join('') +
        REC.map((q, i) => i)
          .slice(0, nh)
          .map((i) => {
            const q = REC[(S.day * 2 + i) % REC.length];
            return `<p class="msg">${q[0]}: ${q[0] == 'Banco' || q[0] == 'Operadora' ? q[1] : '“' + q[1] + '”'}</p>`;
          })
          .join('') +
        (nh < 2 ? `<p class="sm">Sem mais recados por enquanto.</p>` : '') +
        `<button class="fx" id="feed"><b>Rolar o feed</b><span>10 minutos do seu dia</span></button>${ultFeed ? `<p class="feed">${ultFeed}</p>` : ''}`;
    }
  }
  if (aba == 'pac')
    h =
      Object.keys(NM)
        .filter((k) =>
          FILA.caps.includes(k) || FILA.on.includes(k)
            ? Object.values(S.tro).includes(k)
            : S.day > 6 || (k != 'joaquim' && k != 'dani'),
        )
        .map(
          (k) =>
            `<div class="pac"><canvas data-k="${k == 'grupo' ? 'nair' : k}"></canvas><div><b>${NM[k]}</b><span>${BIO[k]}</span>${S.saiu[k] ? '<em class="st fria">Pediu um tempo</em>' : S.alta[k] != null ? '<em class="st boa">Alta · porta aberta</em>' : k != 'grupo' && boa(k) ? '<em class="st boa">Vínculo firme</em>' : k != 'grupo' && fria(k) ? '<em class="st fria">Vínculo frágil: pode faltar</em>' : ''}<i><u style="width:${Math.min(100, (S.livre && k != 'grupo' ? razao(k) : S.b[k] / mx[k]) * 100)}%"></u></i></div></div>`,
        )
        .join('') +
      (S.lg.queens || AMK.some((k) => amiz(k))
        ? '<h2 class="h3">Turma do Queens</h2>' +
          AMK.map(
            (k) =>
              `<div class="pac"><canvas data-k="${k}"></canvas><div><b>${curto(k)}</b><span>${AMBIO[k]}</span><em class="st ${amNivel(k) >= 2 ? 'boa' : ''}">${AMT[amNivel(k)]}</em><i><u style="width:${Math.min(100, (amiz(k) / AMN[3]) * 100)}%"></u></i></div></div>`,
          ).join('')
        : '') +
      `<h2 class="h3">Pequenas vitórias · ${VIT.filter((v) => v[2]()).length} de ${VIT.length}</h2><div class="vit">${VIT.map((v) => `<p class="${v[2]() ? 'ok' : ''}"><b>${v[0]}</b>${v[1]}</p>`).join('')}</div>`;
  if (aba == 'som') {
    const l = [
      ['auto', 'Som do lugar', 'muda com o cenário'],
      ...DISC.map((d) => [
        d[0],
        d[1],
        S.disc.includes(d[0]) ? 'rock' : 'à venda na Discos Lado B',
        !S.disc.includes(d[0]),
      ]),
      ['casa', 'Fim de tarde', 'balada rock'],
      ['rua', 'Calçada', 'rock de rua'],
      ['cafe', 'Xícara verde', 'blues rock'],
      ['parque', 'Beira do lago', 'folk rock'],
      ['off', 'Silêncio', 'só os sons do jogo'],
    ];
    h =
      `<div class="cfg" style="margin:0 0 12px"><button id="bvol">Música: ${S.vol >= 1 ? 'alta' : S.vol >= 0.65 ? 'média' : 'baixa'}</button><button id="bsfx">Efeitos: ${S.sfx ? 'ligados' : 'desligados'}</button>${window.WebGL2RenderingContext ? `<button id="b3d" style="grid-column:1/-1">Visual em 3D: ${C3.quer ? 'ligado' : 'desligado'}</button>${C3.quer ? `<button id="bnit" style="grid-column:1/-1">Imagem: ${{ auto: 'automática', max: 'sempre nítida', leve: 'mais leve' }[NITIDO.modo]}</button>` : ''}` : ''}${TV ? '<button id="btv" style="grid-column:1/-1">Modo TV ligado: tocar desliga</button>' : ''}</div><p class="sm">O que toca no seu fone:</p>` +
      l
        .map(
          (q) =>
            `<button class="fx ${S.fone == q[0] ? 'on' : ''}" data-f="${q[0]}" ${q[3] ? 'disabled' : ''}><b>${q[1]}</b><span>${q[2]}</span></button>`,
        )
        .join('');
  }
  if (aba == 'mapa')
    h = `<canvas class="mapa"></canvas><p class="lgs"><b>Guia da cidade: ${LUG.filter((q) => S.lg[q[0]]).length} de ${LUG.length}</b> ${LUG.map((q) => `<span class="${S.lg[q[0]] ? 'ok' : ''}">${S.lg[q[0]] ? q[1] : '?'}</span>`).join('')}${S.lgu ? `<small>${LUG.find((q) => q[0] == S.lgu)[1]}: ${LUG.find((q) => q[0] == S.lgu)[3]}</small>` : ''}</p><ul class="ag">${[
      ['CAPS', 'seg. a sex., 7h30 às 17h'],
      ['Praça Odilon Rezende', 'dom., banda no coreto às 9h30'],
      ['Matriz', '6h30 às 19h30'],
      ['Casa da Cultura', 'seg. a sáb., 9h às 17h'],
      ['Padaria Aurora', '6h às 20h'],
      ['Pousada Bougainville', '7h às 21h, café até 10h30'],
      ['Pastel do Seu Arnaldo', '7h30 às 20h'],
      ['Café do Pedrinho', '8h às 21h'],
      ['Discos Lado B', '10h às 20h'],
      ['Bar do Russo', '11h à meia-noite'],
      ['Queens Pub', '18h à meia-noite'],
      ['Feira livre', 'sáb. e dom., 7h às 13h'],
      ['Trilha do mirante', 'fim do parque, só de moto'],
      ['Estrada', 'saída no fim da rua, só de moto'],
    ]
      .map((q) => `<li><span>${q[0]}</span><em>${S.livre && !/de moto/.test(q[1]) ? 'aberto agora' : q[1]}</em></li>`)
      .join(
        '',
      )}</ul><p class="sm">Bateria da moto: ${Math.round(S.moto.bat)}%. Ela carrega à noite, se dormir na porta de casa.</p><h2 class="h3">Na estrada</h2><ul class="ag">${[
      1, 2, 3, 4,
    ]
      .map((i) => {
        const p = parada(i);
        return `<li><span>${p.n}</span><em>km ${i * TRECHO}${S.vp && S.vp[p.k] ? ' · já esteve lá' : ''}</em></li>`;
      })
      .join(
        '',
      )}</ul><p class="sm">${Math.round(S.km || 0)} km rodados${S.longe ? '. Ponto mais longe: km ' + kmTxt(S.longe) : ''}.</p>`;
  abre(
    `<div class="abas" role="tablist">${Object.keys(abas)
      .map((k) => `<button role="tab" aria-selected="${k == aba}" data-a="${k}">${abas[k]}</button>`)
      .join('')}</div><div class="tela">${h}</div><button class="op go" id="guarda">Guardar o celular</button>`,
  );
  $('box').className = 'cel';
  $('box').onpointerdown = null;
  const B = $('box');
  B.querySelectorAll('[data-a]').forEach(
    (b) =>
      (b.onclick = () => {
        click();
        aba = b.dataset.a;
        celular();
      }),
  );
  B.querySelectorAll('[data-seg]').forEach(
    (b) =>
      (b.onclick = () => {
        click();
        S.mseg = b.dataset.seg;
        save();
        celular();
      }),
  );
  B.querySelectorAll('[data-pula]').forEach(
    (b) =>
      (b.onclick = async () => {
        click();
        const m = mdef(b.dataset.pula),
          i = await ask(
            `<h2>Pular “${m.nome}”?</h2><p>Você perde <b>${custoMis(m)} pontos</b>, metade do que a missão vale. Se mudar de ideia, dá para retomar aqui no celular.</p>`,
            [{ t: 'Continuar com ela', go: 1 }, 'Pular' + custo(custoMis(m))],
          );
        if (!i) return celular();
        fecha();
        pulaMis(m);
      }),
  );
  B.querySelectorAll('[data-volta]').forEach(
    (b) =>
      (b.onclick = () => {
        click();
        retoma(mdef(b.dataset.volta));
        celular();
      }),
  );
  B.querySelectorAll('[data-f]').forEach(
    (b) =>
      (b.onclick = () => {
        S.fone = b.dataset.f;
        previa = '';
        save();
        celular();
      }),
  );
  $('guarda').onclick = () => {
    click();
    ultFeed = '';
    fecha();
    save();
  };
  if ($('bnit'))
    $('bnit').onclick = () => {
      NITIDO.troca();
      click();
      celular();
    };
  if ($('bvol'))
    $('bvol').onclick = () => {
      S.vol = S.vol >= 1 ? 0.4 : S.vol >= 0.65 ? 1 : 0.7;
      Som.cfg(S.vol, S.sfx);
      click();
      save();
      celular();
    };
  if ($('btv'))
    $('btv').onclick = () => {
      click();
      tvLiga(!TV);
      celular();
    };
  if ($('b3d'))
    $('b3d').onclick = () => {
      C3.troca(!C3.quer);
      click();
      celular();
    };
  if ($('bsfx'))
    $('bsfx').onclick = () => {
      S.sfx = !S.sfx;
      Som.cfg(S.vol, S.sfx);
      click();
      save();
      celular();
    };
  if ($('brango'))
    $('brango').onclick = () => {
      click();
      fecha();
      pedeRango();
    };
  if ($('bcasa'))
    $('bcasa').onclick = () => {
      click();
      voltaCasa();
    };
  if ($('bdica'))
    $('bdica').onclick = () => {
      click();
      S.dica = !S.dica;
      save();
      celular();
    };
  if ($('binicio'))
    $('binicio').onclick = () => {
      click();
      paraTitulo();
    };
  if ($('feed'))
    $('feed').onclick = () => {
      click();
      const k = S.done.fd || 0;
      S.done.fd = k + 1;
      const g = [5, 2, 0][Math.min(k, 2)];
      gasta(10, 0, g);
      ultFeed =
        (k < 2 ? FEED[(S.day * 3 + k) % FEED.length] : SUMIU[k % 3]) + (g ? ` Ânimo +${g}.` : ' Nenhum ânimo a mais.');
      celular();
      $('box').querySelector('.tela').scrollTop = 1e4;
    };
  B.querySelectorAll('.pac canvas').forEach((m) => {
    m.width = m.height = 120;
    const g = m.getContext('2d'),
      k = m.dataset.k;
    g.fillStyle = LOOK[k].bg;
    g.fillRect(0, 0, 120, 120);
    g.scale(0.72, 0.72);
    g.translate(-37, -22);
    busto(g, k, 0.6, { t: 1 });
  });
  const mp = B.querySelector('.mapa');
  if (mp) mapa(mp);
}
function mapa(m) {
  const w = m.clientWidth,
    h = 172,
    d = Math.min(2, devicePixelRatio || 1);
  m.width = w * d;
  m.height = h * d;
  const g = m.getContext('2d');
  g.scale(d, d);
  g.fillStyle = '#20283a';
  g.fillRect(0, 0, w, h);
  const X = (x) => 16 + (x / RUA.fim) * (w - 32),
    Y = 62,
    cx = X(RUA.calcadao);
  // quarteirões
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 12; i++) {
      const bw2 = 16 + ((i * 7 + j * 5) % 11);
      R(g, i * 33 + (j % 2) * 11 - 8, j * 27 - 6, bw2, 18, 3, (i * 3 + j) % 5 ? '#2a3449' : '#2a4038');
    }
  R(g, X(RUA.parque - 40), -6, w, Y - 4, 10, '#27463c');
  Pt(g, '#2f6f90', [
    'M',
    X(RUA.ponte - 160),
    0,
    'Q',
    X(RUA.ponte - 80),
    80,
    X(RUA.ponte - 180),
    h,
    'L',
    X(RUA.ponte + 170),
    h,
    'Q',
    X(RUA.ponte + 250),
    80,
    X(RUA.ponte + 160),
    0,
    'Z',
  ]);
  g.fillStyle = '#a9d8ea';
  g.font = 'italic 700 10px Nunito,sans-serif';
  g.textAlign = 'center';
  g.fillText('Rio Verde', X(RUA.ponte), 13);
  O(g, X(RUA.parque + 570), 32, 22, '#3b86a3', 11);
  Ln(g, 11, '#0f1420', X(0), Y + 1.5, X(RUA.fim), Y + 1.5);
  Ln(g, 10, '#d9cfc0', X(0), Y, X(RUA.fim), Y);
  g.setLineDash([5, 5]);
  Ln(g, 1.2, '#8d8274', X(0), Y, X(RUA.fim), Y);
  g.setLineDash([]);
  Pt(g, '#d9cfc0', ['M', X(RUA.fim) - 2, Y - 9, 'L', X(RUA.fim) + 11, Y, 'L', X(RUA.fim) - 2, Y + 9, 'Z']);
  Ln(g, 3, '#b98350', X(RUA.mirante), Y, X(RUA.mirante + 60), 38, X(RUA.mirante - 100), 22, X(RUA.mirante + 80), 10);
  // o calçadão sai da Praça Pelé e desce até a praça do coreto
  Ln(g, 8, '#d9cfc0', cx, Y, cx, 156);
  g.setLineDash([5, 5]);
  Ln(g, 1.2, '#8d8274', cx, Y, cx, 156);
  g.setLineDash([]);
  [
    [118, '#2b8793', 'Calçadão da 18'],
    [136, '#a5573a', 'Café do Pedrinho'],
    [154, '#2d5f9a', 'Praça Odilon (coreto)'],
  ].forEach(([y, k, n]) => {
    R(g, cx - 5.5, y - 5.5, 11, 11, 3, k);
    g.fillStyle = '#fff6e6';
    g.font = '800 10.5px Nunito,sans-serif';
    g.textAlign = 'left';
    g.fillText(n, cx + 11, y + 3.6);
  });
  [
    [RUA.casa, 'Casa', '#e08a68', 0],
    [RUA.padaria, 'Padaria', '#3c6fb0', 1, -8],
    [RUA.caps, 'CAPS', '#f6b93b', 1, 8],
    [RUA.estatua, 'Praça Pelé', '#2d5f9a', 0],
    [RUA.matriz, 'Matriz', '#7fb2c9', 0, 10],
    [RUA.lurdes, 'Lurdes', '#c2417a', 1],
    [RUA.av, 'Queens', '#7d2335', 0, 16],
    [RUA.parque + 570, 'Parque', '#4f8a5c', 1],
    [RUA.estrada, 'Estrada', '#1f7a4a', 0],
  ].forEach(([x, n, k, b, dx = 0]) => {
    const y = b ? Y + 22 : Y - 22;
    R(g, X(x) - 7, y - 7, 14, 14, 3, k);
    g.fillStyle = '#fff6e6';
    g.font = '800 11px Nunito,sans-serif';
    g.textAlign = 'center';
    const tw = g.measureText(n).width / 2;
    g.fillText(n, cl(X(x) + dx, tw + 4, w - tw - 4), b ? y + 21 : y - 12);
  });
  const px = X(S.sc == 'street' ? S.x : (PORTA[S.sc] ?? RUA.fim));
  O(g, X(S.moto.x), Y, 6.8, '#fff6e6');
  O(g, X(S.moto.x), Y, 5.4, '#25282f');
  O(g, X(S.moto.x), Y, 2.4, '#f0921e');
  O(g, px, Y, 7.5, '#fff');
  O(g, px, Y, 5.4, '#ff3d6e');
  g.textAlign = 'left';
  g.font = '700 11px Nunito,sans-serif';
  O(g, 14, h - 12, 4.8, '#fff');
  O(g, 14, h - 12, 3.4, '#ff3d6e');
  g.fillStyle = '#fff6e6';
  g.fillText('você', 22, h - 8);
  O(g, 58, h - 12, 4.6, '#fff6e6');
  O(g, 58, h - 12, 3.4, '#25282f');
  O(g, 58, h - 12, 1.7, '#f0921e');
  g.fillStyle = '#fff6e6';
  g.fillText('moto', 66, h - 8);
}
$('c3cel').onclick = () => $('ag').click();
$('ag').onclick = () => {
  if (mode == 'road') return toast('Pilotando não dá. Desça numa parada para olhar o celular.');
  if (mode != 'walk' || P.ato || (P.r && Math.abs(P.v) > 20)) return;
  click();
  celular();
};
function maximos() {
  const m = {};
  for (const w in ORD)
    ORD[w].slice(0, 14).forEach((k) => {
      if (k) m[k] = (m[k] || 0) + 4;
    });
  m.lurdes += 8;
  m.grupo = 120;
  return m;
}
// som de ambiente do lugar: vento na estrada, mar na praia, fogo no café, passarinho no mirante e no parque
function ambiente() {
  // no Queens, a banda soa mais alto quanto mais perto do palco
  const fora = S.sc == 'avenida' && mode != 'title' ? cl(1 - Math.abs(S.x - AV.pub) / 420, 0, 1) : 0;
  Som.abafa(fora && mode != 'road' && !D && !E ? 240 + 520 * fora * fora : 20000);
  if (S.sc == 'avenida' && mode != 'title' && mode != 'road' && !D && !E && naHora(1080, 1440) && !P.r) {
    // da calçada, a banda vem do porão: só o grave, mais alto na boca da escada
    Som.perto(0.22 + 0.5 * fora);
    return Som.amb('');
  }
  Som.perto(
    S.sc == 'bar' && mode != 'title' && mode != 'road' && !D && !E
      ? 0.45 + 0.55 * cl(1 - (QUEENS.palco - 70 - S.x) / 820, 0, 1)
      : 1,
  );
  if (mode == 'road' && V) return Som.amb(tunel(V.x) ? 'tunel' : 'vento', cl(V.vx / VMAX, 0, 1));
  if (mode == 'title' || D || E || !SC[S.sc]) return Som.amb('');
  const k = V && V.pe ? parada(V.pe).k : '',
    dia = S.t > 380 && S.t < 1120;
  if (S.sc == 'praia') Som.amb('mar', 1);
  else if (S.sc == 'parada' && k == 'praia') Som.amb('mar', 0.45);
  else if (S.sc == 'cafeserra') Som.amb('fogo', 1);
  else if (S.sc == 'mirante' || (S.sc == 'parada' && k != 'posto')) Som.amb(dia ? 'mata' : 'vento', dia ? 1 : 0.25);
  else if (S.sc == 'street' && S.x > RUA.parque + 90 && S.x < RUA.divisa && dia && !chuva()) Som.amb('mata', 0.7);
  else if (S.sc == 'praca' && dia && !chuva()) Som.amb('mata', 0.5);
  else Som.amb('');
}
function trilha() {
  if (mode == 'title') return Som.play('casa');
  if (D) return Som.play('sonho');
  if (E || naPista())
    return Som.play(S.fone == 'off' ? '' : S.disc.includes(S.fone) ? S.fone : E ? 'r3' : S.disc.at(-1));
  if (P.jogo) return Som.play('');
  if (S.fone == 'off') return Som.play('');
  if (previa && S.sc == 'discos') return Som.play(previa);
  previa = '';
  if (S.sc == 'bar' || (S.sc == 'avenida' && naHora(1080, 1440) && !P.r)) {
    Som.banda(noPalco());
    return Som.play('vivo');
  }
  if (S.sc == 'matriz') return Som.play('');
  if (S.fone != 'auto') return Som.play(S.fone);
  Som.play(P.r ? S.disc.at(-1) : SC[S.sc].mus);
}

/* minijogos */
const COR = [
  ['Azul', '#3c6fb0', ['a cor do mar fundo', 'cor de céu limpo']],
  ['Verde', '#2f7d5b', ['cor de mato molhado', 'a cor da couve']],
  ['Amarelo', '#c98f0c', ['cor de manga madura', 'cor de sol na parede']],
  ['Vermelho', '#d8432f', ['cor de tomate', 'cor de sirene']],
  ['Rosa', '#c2417a', ['cor de chiclete', 'cor de buganvília']],
];
// sai: jogo sem hora para acabar ganha um botão de parar (m.para)
function tela(extra = '', h = 300, sai = '') {
  largaMao();
  abre(
    '<canvas id="mg"></canvas>' +
      extra +
      (sai && `<button class="op" id="mgs" style="margin-top:10px">${sai}</button>`),
    1,
  );
  if (sai) $('mgs').onclick = () => (click(), ($('mg').para = 1));
  const m = $('mg'),
    bw = m.clientWidth,
    bh = Math.min(h, innerHeight - 190),
    d = Math.min(2, devicePixelRatio || 1);
  m.width = bw * d;
  m.height = bh * d;
  m.style.height = bh + 'px';
  const g = m.getContext('2d');
  g.setTransform(d, 0, 0, d, 0, 0);
  return { m, g, bw, bh };
}
function laco(m, f) {
  let last = performance.now();
  const r = (t) => {
    if (!m.isConnected || $('ov').hidden) return;
    if (PARADO) {
      last = t;
      return requestAnimationFrame(r);
    }
    const dt = Math.min(0.05, Math.max(0, t - last) / 1e3);
    last = t;
    if (f(dt) !== false) requestAnimationFrame(r);
  };
  requestAnimationFrame(r);
}
/* A grade do CAPS: uma atividade de grupo por manhã, como num serviço de verdade.
   Segunda arte, terça música, quarta assembleia (no lugar da roda), quinta horta, sexta arte.
   A atividade do dia toma a manhã e vale por três das antigas (vínculo, pagamento e experiência).
   Quando um pedido da cidade depende de uma oficina, a turma abre uma sessão extra, mais curta, em qualquer dia útil. */
const GRADE = ['art', 'mus', 'mus', 'hor', 'art'],
  ofHoje = (d = S.day) => GRADE[d % 7] || (S.livre ? 'mus' : null),
  nomeOf = (d = S.day) =>
    d % 7 == 2 ? 'Assembleia' : { art: 'Oficina de arte', mus: 'Roda de música', hor: 'Horta' }[ofHoje(d)],
  // um pedido em andamento que precisa desta oficina agora
  misPede = (k) =>
    typeof MIS != 'undefined' &&
    MIS.some((m) => {
      const st = S.mi && S.mi[m.id],
        p = st && st.e == 1 && m.passos[st.p];
      return p && p.pede == k;
    }),
  ofPode = (k) => S.livre || (S.day % 7 < 5 && (ofHoje() == k || misPede(k))),
  QUANDO = {
    art: 'Oficina de arte: segunda e sexta. Hoje a sala descansa, com os quadros secando.',
    mus: 'Roda de música: terça. Quarta é dia de assembleia.',
    hor: 'A horta é na quinta. Hoje ela só precisa de sol.',
  };
function fimJogo(key, sc, en, min, txt) {
  P.jogo = 0;
  S.done[key] = 1;
  if (key == 'hor' && sc) S.hv = (S.hv || 0) + 1;
  if (sc == 2) setTimeout(festa, 350);
  // a atividade do dia vale a manhã inteira; a sessão extra, pedida por alguém, é curta
  const k = ofHoje() == key ? 3 : 1;
  S.b.grupo += sc * 2 * k;
  S.rec += 40 * k;
  pratica(2 * k);
  fato(key);
  gasta(k == 3 ? 170 : min, k == 3 ? -22 : -en, sc * 3 - 7);
  return say(
    `<h2>${txt[sc]}</h2><p><b>Vínculo com o grupo +${sc * 2 * k}</b>. R$ ${40 * k} a receber na sexta.${k == 1 ? ' Foi uma sessão extra, mais curta.' : ''}</p>`,
  );
}
async function art() {
  if (!ofPode('art')) return toast(QUANDO.art, 3800);
  if (S.done.art) return toast('A tinta de hoje está secando.');
  if (cansado(12)) return;
  await ask(
    '<h2>Oficina de arte</h2><p>O grupo está pintando uma mandala. Cada pessoa pede a cor do seu jeito: entregue o pote certo antes do tempo acabar.</p>',
    ['Começar'],
  );
  const { m, g, bw, bh } = tela(
      '<div class="pots">' +
        COR.map((k, i) => `<button data-i="${i}" style="background:${k[1]}">${k[0]}</button>`).join('') +
        '</div>',
    ),
    who = ['lurdes', S.day > 6 ? 'joaquim' : 'nair', 'rafael'],
    px = (i) => bw * (bh < 240 ? [0.12, 0.27, 0.8][i] : 0.2 + i * 0.3),
    fundoA = fundoMg(m, bw, bh, '#9ad1c9', { breu: '#1b152652' }),
    til = [];
  let q,
    left,
    n = 0,
    ok = 0,
    on = true;
  const next = () => {
    const i = (Math.random() * 5) | 0;
    q = { i, w: n % 3, t: COR[i][2][(Math.random() * 2) | 0] };
    left = 1;
  };
  next();
  await new Promise((done) => {
    const ans = (i) => {
      if (!on) return;
      const y = i === q.i;
      til.push(y ? COR[i][1] : '#d9cdb8');
      ok += y;
      y ? good() : snd(160, 0.2);
      if (++n >= 12) {
        on = false;
        setTimeout(done, 900);
      } else next();
    };
    $('box')
      .querySelectorAll('.pots button')
      .forEach((b) => {
        b.onpointerdown = () => ans(+b.dataset.i);
        b.onclick = (e) => {
          if (e.detail === 0) ans(+b.dataset.i);
        };
      });
    laco(m, (dt) => {
      if (on && (left -= dt / (5.2 - n * 0.17)) <= 0) ans(-1);
      fundoA(g);
      const cx = bw / 2,
        cy = bh * 0.33,
        r = bh * 0.27;
      // papel grosso na parede, com a luz de cima
      g.save();
      g.shadowColor = '#0009';
      g.shadowBlur = 22;
      g.shadowOffsetY = 7;
      O(g, cx, cy, r + 9, '#fbf3e2');
      g.restore();
      const pp = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      pp.addColorStop(0, '#fffdf6');
      pp.addColorStop(1, '#e9dcc2');
      g.fillStyle = pp;
      g.beginPath();
      g.arc(cx, cy, r + 9, 0, 7);
      g.fill();
      g.strokeStyle = '#d9c8a6';
      g.lineWidth = 1.2;
      for (const z of [r + 3, r * 0.3]) {
        g.beginPath();
        g.arc(cx, cy, z, 0, 7);
        g.stroke();
      }
      for (let i = 0; i < 12; i++) {
        g.save();
        g.translate(cx, cy);
        g.rotate((i * Math.PI) / 6);
        const cor = til[i] || '#f0e6d2',
          y0 = -r * 0.62;
        // tinta fresca: mais carregada na borda, com o brilho de molhada
        O(g, 0, y0, r * 0.155, til[i] ? esfria(cor, 0.2) : '#cfbf9f', r * 0.35);
        const t2 = g.createLinearGradient(0, y0 - r * 0.34, 0, y0 + r * 0.34);
        t2.addColorStop(0, aclara(cor, 0.16));
        t2.addColorStop(1, cor);
        O(g, 0, y0, r * 0.14, t2, r * 0.335);
        if (til[i]) O(g, -r * 0.045, y0 - r * 0.12, r * 0.026, '#ffffff66', r * 0.13);
        g.restore();
      }
      esfera(g, cx, cy, r * 0.2, '#3a2c2a');
      for (let i = 0; i < 3; i++) O(g, px(i), bh + 6, 34, '#00000050', 9);
      figuras(g, m, '#fff3d6', '#bfe4ff', (z) =>
        who.forEach((k, i) => person(z, k, px(i), bh + 18, 1, { arm: on && q.w == i, mood: 1, ns: 1 })),
      );
      if (on) {
        const x = px(q.w);
        g.font = '800 15px Nunito,sans-serif';
        const w = g.measureText(q.t).width + 24,
          bx = cl(x - w / 2, 6, bw - w - 6);
        g.save();
        g.shadowColor = '#0008';
        g.shadowBlur = 10;
        g.shadowOffsetY = 3;
        R(g, bx, bh - 116, w, 28, 13, '#fff6e6');
        g.restore();
        Pt(g, '#fff6e6', ['M', x - 6, bh - 90, 'L', x + 6, bh - 90, 'L', x, bh - 81, 'Z']);
        g.fillStyle = '#2b2320';
        g.textAlign = 'center';
        g.fillText(q.t, bx + w / 2, bh - 97);
        R(g, bx + 10, bh - 94, w - 20, 3.4, 1.7, '#00000022');
        R(g, bx + 10, bh - 94, (w - 20) * left, 3.4, 1.7, '#ff3d6e');
      }
    });
  });
  await fimJogo('art', ok >= 10 ? 2 : ok >= 6 ? 1 : 0, 12, 90, [
    'A mandala ficou... abstrata',
    'Mandala pronta!',
    'Mandala na parede do CAPS!',
  ]);
}
async function horta() {
  if (!ofPode('hor')) return toast(QUANDO.hor, 3800);
  if (S.done.hor) return toast('Horta cuidada. Agora é com o sol.');
  if (cansado(12)) return;
  await ask(
    '<h2>Horta</h2><p>Planta murcha pede água, mato pede para sair. Toque em quem precisa. Quem está bem, deixe em paz.</p>',
    ['Começar'],
  );
  const { m, g, bw, bh } = tela('', 360),
    B = Array.from({ length: 6 }, () => ({ s: 0, t: rnd(0.3, 2.5), v: 0, z: 0 }));
  let tm = 26,
    ok = 0,
    tot = 0,
    er = 0;
  const pos = (i) => [bw * (0.2 + (i % 3) * 0.3), bh * (i < 3 ? 0.45 : 0.88)];
  await new Promise((done) => {
    const cuida = (i) => {
        const p = B[i];
        if (p.s) {
          ok++;
          p.z = 0.5;
          p.zt = p.s;
          p.s = 0;
          p.t = rnd(0.7, 2.2);
          good();
        } else {
          er++;
          p.er = 0.4;
          snd(150, 0.15);
        }
      },
      kd = (e) => {
        if (!m.isConnected) return removeEventListener('keydown', kd);
        const k = e.key,
          n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[k];
        if (n) {
          e.preventDefault();
          if (sel < 0) sel = 1;
          else if (
            Math.abs(n) == 3
              ? sel + n >= 0 && sel + n < 6
              : Math.floor((sel + n) / 3) == Math.floor(sel / 3) && sel + n >= 0
          )
            sel += n;
        } else if ((k == ' ' || k == 'Enter') && !e.repeat) {
          e.preventDefault();
          if (sel < 0) sel = 1;
          else cuida(sel);
        }
      };
    let sel = TV ? 1 : -1;
    addEventListener('keydown', kd);
    m.onpointerdown = (e) => {
      const b = m.getBoundingClientRect(),
        x = e.clientX - b.left,
        y = e.clientY - b.top;
      B.forEach((p, i) => {
        const [a, q] = pos(i);
        if (Math.abs(x - a) < bw * 0.14 && y < q + 18 && y > q - 90) cuida(i);
      });
    };
    laco(m, (dt) => {
      tm -= dt;
      const cg = g.createLinearGradient(0, 0, 0, bh * 0.3);
      cg.addColorStop(0, '#4f9fd6');
      cg.addColorStop(1, '#d9eee6');
      g.fillStyle = cg;
      g.fillRect(0, 0, bw, bh);
      clarao(g, bw * 0.84, bh * 0.08, 90, '#fff0c0', 0.9);
      O(g, bw * 0.84, bh * 0.08, 14, '#fffdf0');
      for (let i = 0; i < 9; i++) {
        O(g, (i * bw) / 8, bh * 0.2, bw * 0.1, i % 2 ? '#3f8a58' : '#4c9a62', bh * 0.1);
        O(g, (i * bw) / 8 - 5, bh * 0.165, bw * 0.06, i % 2 ? '#5aa86c' : '#6ab878', bh * 0.05);
      }
      g.fillStyle = forro(g, 'grama', '#7dab58', 0.34, 0.5);
      g.fillRect(0, bh * 0.22, bw, bh);
      const lg2 = g.createLinearGradient(0, bh * 0.22, 0, bh);
      lg2.addColorStop(0, '#1d3a2466');
      lg2.addColorStop(0.18, '#ffffff14');
      lg2.addColorStop(1, '#0d201840');
      g.fillStyle = lg2;
      g.fillRect(0, bh * 0.22, bw, bh);
      // cerca branca com sombra no gramado
      R(g, 0, bh * 0.252, bw, 9, 4, '#1d3a2450');
      for (let i = 0; i < bw / 17 + 1; i++) {
        const cz = g.createLinearGradient(i * 17, 0, i * 17 + 11, 0);
        cz.addColorStop(0, '#ffffff');
        cz.addColorStop(1, '#cfc4ae');
        g.fillStyle = cz;
        Pt(g, cz, [
          'M',
          i * 17,
          bh * 0.255,
          'L',
          i * 17,
          bh * 0.135,
          'L',
          i * 17 + 5.5,
          bh * 0.112,
          'L',
          i * 17 + 11,
          bh * 0.135,
          'L',
          i * 17 + 11,
          bh * 0.255,
          'Z',
        ]);
      }
      R(g, 0, bh * 0.155, bw, 5, 1, '#efe4ce');
      R(g, 0, bh * 0.155 + 5, bw, 2, 0, '#0000002a');
      R(g, 0, bh * 0.218, bw, 5, 1, '#efe4ce');
      R(g, 12, 10, bw - 24, 8, 4, '#14101c80');
      R(g, 12, 10, (bw - 24) * Math.max(0, tm / 26), 8, 4, '#ff3d6e');
      if (sel >= 0) {
        const [x, y] = pos(sel);
        g.strokeStyle = '#f6b93b';
        g.lineWidth = 4;
        g.setLineDash([9, 6]);
        g.lineDashOffset = -T * 22;
        g.beginPath();
        g.roundRect(x - bw * 0.15, y - 92, bw * 0.3, 112, 16);
        g.stroke();
        g.setLineDash([]);
      }
      B.forEach((p, i) => {
        const [x, y] = pos(i),
          L = bw * 0.135;
        p.t -= dt;
        p.z -= dt;
        p.er = (p.er || 0) - dt;
        if (!p.s && p.t < 0) {
          p.s = Math.random() < 0.6 ? 1 : 2;
          p.t = 2.6;
          tot++;
        } else if (p.s && p.t < 0) {
          p.s = 0;
          p.t = rnd(0.6, 1.8);
        }
        O(g, x + 4, y + 21, L * 1.12, '#0d201866', 8);
        // terra com volume, tábuas de madeira e os cantos mais escuros
        R(g, x - L, y - 13, L * 2, 16, 5, '#3a241a');
        for (let k = 0; k < 9; k++)
          O(g, x - L + 6 + k * ((L * 2 - 12) / 8), y - 9 + (k % 2) * 2, 6, k % 3 ? '#4c3022' : '#5b3b2a', 3.4);
        R(g, x - L, y - 5, L * 2, 26, 3, forro(g, 'veio', '#a86f42', 0.4));
        const md = g.createLinearGradient(0, y - 5, 0, y + 21);
        md.addColorStop(0, '#ffffff30');
        md.addColorStop(0.2, '#ffffff00');
        md.addColorStop(1, '#00000059');
        R(g, x - L, y - 5, L * 2, 26, 3, md);
        R(g, x - L, y + 7, L * 2, 1.6, 0, '#00000059');
        for (const k of [-1, 1]) {
          R(g, x + k * L - 3.5, y - 9, 7, 31, 2, '#6b4028');
          R(g, x + k * L - 3.5, y - 9, 2.4, 31, 1, '#ffffff26');
        }
        const w = p.s == 1,
          sg = w ? 1 : 0,
          al = 1 + (p.z > 0 ? p.z * 0.25 : 0);
        g.save();
        g.translate(x, y - 7);
        g.scale(al, al);
        for (const [a, z] of [
          [-1.15, 0.8],
          [1.15, 0.8],
          [-0.75, 1],
          [0.75, 1],
          [-0.35, 1.12],
          [0.35, 1.12],
          [0, 1.18],
        ]) {
          g.save();
          g.rotate(a * (1 + sg * 0.45) + Math.sin(T * 2 + i) * 0.035);
          const h = 30 * z * (1 - sg * 0.22);
          Pt(g, w ? (Math.abs(a) > 0.5 ? '#a89647' : '#c4b25c') : Math.abs(a) > 0.5 ? '#3a8f5c' : '#58b878', [
            'M',
            0,
            2,
            'C',
            -13,
            -h * 0.3,
            -11,
            -h,
            0,
            -h,
            'C',
            11,
            -h,
            13,
            -h * 0.3,
            0,
            2,
            'Z',
          ]);
          Ln(g, 1, w ? '#8a7a34' : '#2f7a4c', 0, 0, 0, -h * 0.8);
          g.restore();
        }
        g.restore();
        if (p.s == 2)
          for (const a of [-26, 24, 32]) {
            Ln(g, 3, '#24502e', x + a, y - 6, x + a - 5, y - 30);
            Ln(g, 3, '#24502e', x + a, y - 6, x + a + 6, y - 27);
            O(g, x + a - 5, y - 31, 2.6, '#e8d36a');
          }
        if (w) {
          const q = Math.sin(T * 6) * 2;
          O(g, x + 24, y - 60 + q, 8, '#3c6fb0');
          Pt(g, '#3c6fb0', ['M', x + 16.4, y - 63 + q, 'L', x + 24, y - 77 + q, 'L', x + 31.6, y - 63 + q, 'Z']);
          O(g, x + 21, y - 59 + q, 2, '#ffffffaa', 3);
        }
        if (p.z > 0)
          for (let j = 0; j < 6; j++)
            O(g, x - 20 + j * 8, y - 20 - ((p.z * 60 + j * 9) % 50), 3, p.zt == 1 ? '#8fd0f0' : '#2b5a34');
        if (p.er > 0) {
          g.fillStyle = '#fff';
          g.font = '800 14px Nunito,sans-serif';
          g.textAlign = 'center';
          g.fillText('Deixa eu crescer!', x, y - 66);
        }
      });
      vinheta(g, bw, bh, '66');
      if (tm <= 0) {
        removeEventListener('keydown', kd);
        done();
        return false;
      }
    });
  });
  const r = (ok - er * 0.7) / Math.max(1, tot);
  await fimJogo('hor', r > 0.75 ? 2 : r > 0.45 ? 1 : 0, 12, 60, [
    'As lesmas agradecem',
    'Canteiro em ordem!',
    'Couve para o CAPS inteiro!',
  ]);
}
// ritmo: uma ou três pistas
async function ritmo({ lanes, pat, bt, back, hit, cor, ppl }) {
  P.jogo = 1;
  P.ctl = lanes > 1 ? { u: '1', a: '2', d: '3' } : null;
  trilha();
  // no modo TV, o nome de cada pista diz o gesto que a toca
  const nomes = TV ? ['↑ Grave', 'Toque: Médio', '↓ Agudo'] : ['Grave', 'Médio', 'Agudo'],
    { m, g, bw, bh } = tela(
      lanes > 1
        ? '<div class="pots tr">' +
            nomes
              .map(
                (n, i) =>
                  `<button data-i="${i}" style="background:${['#d8432f', '#c98f0c', '#0f6b68'][i]}">${n}</button>`,
              )
              .join('') +
            '</div>'
        : '<button class="op go" id="hit" style="height:76px;font-size:20px">Tocar</button>',
      lanes > 1 ? 330 : 280,
    ),
    fundoR = fundoMg(m, bw, bh, cor, { breu: lanes > 1 ? '#120a1c66' : '#1b152640' }),
    CN = lanes > 1 ? ['#ff4a6e', '#ffc04a', '#35d6b4'] : ['#ff4a6e'],
    N = pat.map((p) => ({ t: 2.4 + p[0] * bt, l: p[1], n: p[2], s: 0 })),
    t0 = hora3(),
    now = () => (hora3() - t0) / 1e3;
  let ok = 0,
    fl = [0, 0, 0],
    msg = '',
    hb = -1;
  await new Promise((done) => {
    const ht = (l) => {
      const t = now(),
        n = N.find((n) => !n.s && n.l == l && Math.abs(n.t - t) < 0.17);
      fl[l] = 1;
      if (n) {
        n.s = 1;
        ok++;
        msg = Math.abs(n.t - t) < 0.07 ? 'Perfeito!' : 'Boa!';
        hit(n, ok);
      } else {
        msg = 'Quase';
        snd(110, 0.08, 'square', 0.03);
      }
    };
    $('box')
      .querySelectorAll('button')
      .forEach((b) => (b.onpointerdown = () => ht(+(b.dataset.i || 0))));
    m.onpointerdown = (e) =>
      ht(lanes > 1 ? cl(Math.floor((e.clientY - m.getBoundingClientRect().top - 10) / 44), 0, 2) : 0);
    const kd = (e) => {
      const i = lanes > 1 ? { a: 0, s: 1, d: 2, 1: 0, 2: 1, 3: 2 }[e.key.toLowerCase()] : e.code == 'Space' ? 0 : null;
      if (i != null && !e.repeat) {
        e.preventDefault();
        ht(i);
      }
    };
    addEventListener('keydown', kd);
    laco(m, () => {
      const t = now();
      for (const n of N)
        if (!n.s && t > n.t + 0.17) {
          n.s = 2;
          msg = '';
        }
      const b = Math.floor((t - 2.4 + bt * 4) / (bt / 2));
      if (b > hb) {
        hb = b;
        if (b >= 0) back(b);
      }
      for (let i = 0; i < 3; i++) fl[i] *= 0.85;
      fundoR(g);
      const fig = lanes < 2 || bh > 250;
      if (lanes > 1) {
        // palco: tábua corrida, refletores e a banda na frente
        g.fillStyle = forro(g, 'veio', '#5a3322', 0.6);
        g.fillRect(0, bh - 20, bw, 20);
        R(g, 0, bh - 20, bw, 2, 0, '#ffffff40');
        for (let i = 0; i < 3; i++) {
          const x = bw * (0.2 + i * 0.3),
            a = Math.sin(T * 2 + i * 2) * 40,
            f = g.createLinearGradient(0, bh * 0.36, 0, bh);
          f.addColorStop(0, CN[i] + '70');
          f.addColorStop(1, CN[i] + '08');
          g.save();
          g.globalCompositeOperation = 'lighter';
          g.fillStyle = f;
          g.beginPath();
          g.moveTo(x - 5, bh * 0.36);
          g.lineTo(x + 5, bh * 0.36);
          g.lineTo(x + a + 54, bh);
          g.lineTo(x + a - 54, bh);
          g.fill();
          g.restore();
          clarao(g, x + a, bh - 12, 62, CN[i], 0.42);
        }
      } else {
        O(g, bw / 2, bh + 24, bw * 0.58, '#7d2350', 72);
        O(g, bw / 2, bh + 24, bw * 0.53, '#c2417a', 65);
        O(g, bw / 2, bh + 26, bw * 0.42, '#d95f94', 50);
      }
      if (fig) figuras(g, m, lanes > 1 ? '#ffd9a8' : '#fff3d6', '#bfe4ff', (z) => ppl(z, bw, bh, t, (t - 2.4) / bt));
      const x0 = 64;
      for (let l = 0; l < lanes; l++) {
        const y = lanes > 1 ? 30 + l * 44 : 52,
          hh = lanes > 1 ? 36 : 52,
          rr = (lanes > 1 ? 13 : 19) + fl[l] * 5;
        // trilho de vidro escuro, com o alvo aceso
        R(g, 8, y - hh / 2, bw - 16, hh, hh / 2, '#120c1ad0');
        g.strokeStyle = '#fff6e633';
        g.lineWidth = 1.4;
        g.beginPath();
        g.roundRect(8, y - hh / 2, bw - 16, hh, hh / 2);
        g.stroke();
        R(g, x0, y - 0.8, bw - x0 - 22, 1.6, 0.8, '#fff6e61f');
        if (fl[l] > 0.05) clarao(g, x0, y, 52, CN[l], fl[l]);
        g.strokeStyle = '#fff6e6';
        g.lineWidth = 4;
        g.beginPath();
        g.arc(x0, y, rr, 0, 7);
        g.stroke();
        g.strokeStyle = CN[l];
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x0, y, rr + 4, 0, 7);
        g.stroke();
        for (const n of N)
          if (n.l == l) {
            const x = x0 + (n.t - t) * 170;
            if (n.s != 1 && x > 4 && x < bw - 14) {
              if (n.s != 2) clarao(g, x, y, lanes > 1 ? 24 : 32, CN[l], 0.5);
              esfera(g, x, y, lanes > 1 ? 10.5 : 14, n.s == 2 ? '#6f647a' : CN[l], 0);
            }
          }
      }
      if (msg) letra(g, msg, bw / 2, lanes > 1 ? 168 : 112, 23, msg == 'Perfeito!' ? '#ffcf6a' : '#fff6e6');
      if (t > N.at(-1).t + 1) {
        removeEventListener('keydown', kd);
        done();
        return false;
      }
    });
  });
  P.jogo = 0;
  P.ctl = null;
  return ok / N.length;
}
async function music() {
  if (!ofPode('mus')) return toast(QUANDO.mus, 3800);
  if (S.done.mus) return toast('Os instrumentos já foram guardados.');
  if (cansado(12)) return;
  await ask('<h2>Roda de música</h2><p>Toque no tambor (ou aperte espaço) quando cada nota chegar ao círculo.</p>', [
    'Começar',
  ]);
  const pat = [0, 1, 2, 2.5, 3, 4, 5, 6, 6.5, 7, 8, 8.5, 9, 10, 11, 12, 12.5, 13, 14, 14.5, 15].map((b) => [b, 0]),
    gente = ['nair', 'rafael', 'lurdes', S.day > 6 ? 'joaquim' : 'iara'];
  const r = await ritmo({
    lanes: 1,
    pat,
    bt: 0.6,
    cor: '#e98b6d',
    back: (b) => {
      if (b % 2 == 0) Som.dr('h');
    },
    hit: (n, ok) => {
      snd(150, 0.25, 'sine', 0.35, 60);
      snd(392 + (ok % 4) * 98, 0.2, 'triangle', 0.1);
    },
    ppl: (g, bw, bh, t, q) =>
      gente.forEach((k, i) =>
        person(
          g,
          k,
          bw * (0.15 + i * 0.235),
          bh - 10 + (i % 2 ? 6 : 0) - Math.abs(Math.sin(q * Math.PI)) * (calm ? 0 : 7),
          0.95,
          { arm: 1 },
        ),
      ),
  });
  await fimJogo('mus', r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0, 12, 60, [
    'Desafinou, mas ninguém parou de rir',
    'Roda animada!',
    'Teve gente cantando no corredor!',
  ]);
}
// a música do palco: três cordas, três botões; devolve a fração de notas acertadas
async function tocaPalco() {
  const base = [
      [0, 0, 40],
      [0.5, 0, 40],
      [1.5, 1, 43],
      [2, 0, 40],
      [3, 2, 46],
      [3.5, 1, 45],
    ],
    alt = [
      [0, 1, 45],
      [1, 1, 45],
      [1.5, 2, 48],
      [2.5, 2, 47],
      [3, 1, 45],
      [3.5, 0, 43],
    ],
    pat = [];
  for (let b = 0; b < 8; b++)
    for (const n of b % 4 == 3 ? alt : b > 3 && b % 2 ? [...base, [2.5, 1, 43]].sort((a, b) => a[0] - b[0]) : base)
      pat.push([b * 4 + n[0], n[1], n[2]]);
  let ult = -1e4,
    nota = 0;
  const r = await ritmo({
    lanes: 3,
    pat,
    bt: 0.5,
    cor: '#2a1c26',
    back: (b) => {
      const q = b % 8;
      if ([0, 3, 4].includes(q)) Som.dr('k');
      if (q == 2 || q == 6) Som.dr('s');
      Som.dr('h');
    },
    hit: (n) => {
      Som.gt(n.n, 0.42);
      ult = hora3();
      nota = n.n - 40;
    },
    // o Téo no microfone e a banda da noite segurando a base atrás dele
    ppl: (g, bw, bh, t, q) => {
      const p = (((q * 2) % 8) + 8) % 8,
        foi = (l) => Math.min(...l.map((v) => (p - v + 8) % 8)) * 0.25,
        vem = (l) => Math.min(...l.map((v) => (v - p + 8) % 8 || 8)) * 0.25,
        k = [0, 3, 4],
        s = [2, 6],
        h = [0, 1, 2, 3, 4, 5, 6, 7],
        fz = showOn(),
        n = (hora3() - ult) / 1e3,
        ev = {
          fase: q < 0 ? 'conta' : 'toca',
          f: 0.9,
          fz: 0,
          b: q,
          no: nota,
          n,
          vn: 9,
          l: 9,
          k: foi(k),
          vk: vem(k),
          s: foi(s),
          vs: vem(s),
          h: foi(h),
          vh: vem(h),
          c: 9,
          canta: 0,
          o: q % 16 < 2 ? (q % 16) * 0.5 : 9,
          vo: 9,
          bq: foi([0, 2, 4, 6]),
          vb: vem([0, 2, 4, 6]),
          aceno: 0,
        },
        c0 = c;
      c = g;
      try {
        PALCO.ampli(bw * 0.13, bh - 18, 34, 34, '#8d7a55');
        person(g, fz ? 'bandaD' : 'capD', bw * 0.7, bh - 30, 0.95, { show: { ...ev, tp: 'bat' }, f: -1, ns: 1 });
        PALCO.bateria(bw * 0.7, bh - 18, fz ? '#c4281f' : '#2f7d5b', fz ? 'FS' : 'TC', ev);
      } finally {
        c = c0;
      }
      person(g, 'casa', bw * 0.34, bh - 8, 1.08, { show: { ...ev, tp: 'guit', mic: -78 }, f: -1 });
    },
  });
  return r;
}
const palcoAberto = () => (S.livre || [3, 5, 6].includes(wd())) && !S.done.pal;
async function palco() {
  if (showOn() && !S.livre) return show();
  // palco aberto (quinta, sábado e domingo; no modo livre, todo dia): a banda faz a base para quem subir
  if (!palcoAberto()) return ouvirBanda();
  if (cansado(15)) return;
  const i = await ask(
    `<h2>Palco aberto</h2><p>${showOn() ? 'A Fuzz da Serra' : 'O Trio Capivara'} chama quem quiser subir e faz a base.</p>` +
      '<p>Três cordas, três botões. Toque na cor certa quando a nota chegar ao círculo. No teclado: A, S e D.</p>',
    ['Subir no palco', 'Só ouvir a banda'],
  );
  if (i) {
    fecha();
    return ouvirBanda();
  }
  const r = await tocaPalco();
  fato('pal');
  S.done.pal = 1;
  if (r >= 0.8) {
    S.fe.pal = 1;
    setTimeout(festa, 350);
  }
  const v = r >= 0.8 ? 60 : r >= 0.5 ? 35 : 15;
  gasta(50, -10, 10 + Math.round(r * 20), v);
  good();
  await say(
    `<h2>${r >= 0.8 ? 'O Queens veio abaixo!' : r >= 0.5 ? 'Pediram bis!' : 'Aplausos generosos'}</h2><p>${Math.round(r * 100)}% das notas. O chapéu passou: R$ ${v}. Ânimo +${10 + Math.round(r * 20)}.</p>`,
  );
}
async function arcade() {
  if ((S.done.arc || 0) >= 3) return toast('Acabaram as fichas de hoje.');
  if (caro(3)) return;
  S.done.arc = (S.done.arc || 0) + 1;
  S.m -= 3;
  await ask(
    `<h2>Meteoro</h2><p>Arraste o dedo para mover a nave (ou use as setas). Ela atira sozinha. Recorde: ${S.rec1 || 0}.</p>`,
    ['Colocar a ficha'],
  );
  P.jogo = 1;
  trilha();
  const { m, g, bw, bh } = tela('', 400, 'Parar de jogar');
  let x = bw / 2,
    tx = x,
    r = [],
    b = [],
    fx = [],
    pts = 0,
    vid = 3,
    t = 0,
    ts = 0,
    tr = 0,
    inv = 0;
  const k = {};
  const kd = (e) => {
      if (e.key == 'ArrowLeft') k.l = 1;
      if (e.key == 'ArrowRight') k.r = 1;
    },
    ku = (e) => {
      if (e.key == 'ArrowLeft') k.l = 0;
      if (e.key == 'ArrowRight') k.r = 0;
    };
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  const mv = (e) => (tx = cl(e.clientX - m.getBoundingClientRect().left, 14, bw - 14));
  m.onpointerdown = m.onpointermove = mv;
  await new Promise((done) =>
    laco(m, (dt) => {
      t += dt;
      inv -= dt;
      tx = cl(tx + ((k.r || 0) - (k.l || 0)) * 320 * dt, 14, bw - 14);
      x += (tx - x) * Math.min(1, dt * 14);
      if ((ts -= dt) < 0) {
        ts = 0.24;
        b.push({ x, y: bh - 40 });
        snd(880, 0.05, 'square', 0.02, 440);
      }
      if ((tr -= dt) < 0) {
        tr = Math.max(0.28, 0.95 - t * 0.014);
        const s = rnd(11, 24);
        r.push({
          x: rnd(20, bw - 20),
          y: -30,
          s,
          h: s > 18 ? 2 : 1,
          vx: rnd(-25, 25),
          vy: rnd(70, 110) + t * 2.2,
          a: rnd(0, 6),
        });
      }
      for (const q of b) q.y -= 430 * dt;
      for (const q of r) {
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.a += dt;
        for (const s of b)
          if (!s.d && Math.hypot(s.x - q.x, s.y - q.y) < q.s + 4) {
            s.d = 1;
            if (--q.h <= 0) {
              q.d = 1;
              pts += q.s > 18 ? 20 : 10;
              snd(200, 0.2, 'sawtooth', 0.06, 60);
              for (let i = 0; i < 9; i++) fx.push({ x: q.x, y: q.y, vx: rnd(-90, 90), vy: rnd(-90, 90), l: 0.5 });
            }
          }
        if (inv < 0 && !q.d && Math.hypot(x - q.x, bh - 26 - q.y) < q.s + 9) {
          q.d = 1;
          vid--;
          inv = 1.3;
          snd(120, 0.4, 'sawtooth', 0.12, 40);
        }
      }
      b = b.filter((q) => !q.d && q.y > -10);
      r = r.filter((q) => !q.d && q.y < bh + 40);
      for (const f of fx) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.l -= dt;
      }
      fx = fx.filter((f) => f.l > 0);
      const fd = g.createLinearGradient(0, 0, 0, bh);
      fd.addColorStop(0, '#070a24');
      fd.addColorStop(0.6, '#14103a');
      fd.addColorStop(1, '#2a1046');
      g.fillStyle = fd;
      g.fillRect(0, 0, bw, bh);
      clarao(g, bw * 0.2, bh * 0.3, 170, '#3a2a9a', 0.5);
      clarao(g, bw * 0.86, bh * 0.62, 150, '#8a1f6a', 0.4);
      for (let i = 0; i < 60; i++)
        O(
          g,
          (i * 97) % bw,
          (i * 61 + t * (14 + (i % 4) * 20)) % bh,
          0.6 + (i % 4) * 0.35,
          ['#ffffff66', '#bcd0ffaa', '#ffffffcc', '#ffe9c2'][i % 4],
        );
      for (const q of r) {
        g.save();
        g.translate(q.x, q.y);
        const pd = g.createRadialGradient(-q.s * 0.35, -q.s * 0.4, q.s * 0.1, 0, 0, q.s * 1.05);
        pd.addColorStop(0, '#f0c49a');
        pd.addColorStop(0.5, '#a8704e');
        pd.addColorStop(1, '#3f2238');
        g.fillStyle = pd;
        g.beginPath();
        for (let i = 0; i < 11; i++) {
          const a = i * 0.5712 + q.a,
            z = q.s * (0.84 + 0.16 * Math.sin(i * 2.7 + q.s));
          g.lineTo(Math.cos(a) * z, Math.sin(a) * z);
        }
        g.fill();
        g.rotate(q.a);
        O(g, q.s * 0.28, -q.s * 0.2, q.s * 0.2, '#5a3040a0');
        O(g, -q.s * 0.3, q.s * 0.3, q.s * 0.14, '#5a304080');
        g.restore();
      }
      for (const q of b) {
        clarao(g, q.x, q.y + 5, 15, '#ffc04a', 0.8);
        R(g, q.x - 1.6, q.y, 3.2, 11, 1.6, '#fff3c4');
      }
      for (const f of fx) {
        clarao(g, f.x, f.y, 11, '#ff7a4a', cl(f.l * 1.6, 0, 1));
        O(g, f.x, f.y, 1.8, '#ffe0b0');
      }
      if (inv < 0 || ((t * 12) | 0) % 2) {
        const y = bh - 26;
        clarao(g, x, y + 16, 26 + Math.random() * 6, '#ff9a3c', 0.9);
        O(g, x, y + 13, 3.4, '#fff3c4', 5 + Math.random() * 4);
        const nv = g.createLinearGradient(x - 13, 0, x + 13, 0);
        nv.addColorStop(0, '#d9fff8');
        nv.addColorStop(0.5, '#6fd8cc');
        nv.addColorStop(1, '#1f6f86');
        Pt(g, nv, [
          'M',
          x,
          y - 18,
          'Q',
          x + 5,
          y - 4,
          x + 14,
          y + 12,
          'L',
          x,
          y + 6,
          'L',
          x - 14,
          y + 12,
          'Q',
          x - 5,
          y - 4,
          x,
          y - 18,
          'Z',
        ]);
        O(g, x, y - 3, 2.6, '#ff3d6e', 4.6);
      }
      g.fillStyle = '#0000002e';
      for (let y = 0; y < bh; y += 3) g.fillRect(0, y, bw, 1);
      vinheta(g, bw, bh, 'b8');
      g.fillStyle = '#fff6e6';
      g.font = '700 18px "Baloo 2",sans-serif';
      g.textAlign = 'left';
      g.fillText(pts, 12, 24);
      for (let i = 0; i < vid; i++)
        (clarao(g, bw - 16 - i * 16, 18, 14, '#ff3d6e', 0.6), esfera(g, bw - 16 - i * 16, 18, 5, '#ff3d6e', 0));
      if (vid <= 0 || m.para) {
        done();
        return false;
      }
    }),
  );
  removeEventListener('keydown', kd);
  removeEventListener('keyup', ku);
  P.jogo = 0;
  const rec = pts > (S.rec1 || 0);
  if (rec) {
    S.rec1 = pts;
    setTimeout(festa, 350);
  }
  gasta(15, 0, rec ? 12 : 7);
  await say(
    `<h2>${pts} pontos</h2><p>${rec ? 'Novo recorde! Suas iniciais estão no topo.' : 'O recorde continua ' + S.rec1 + '.'} Ânimo +${rec ? 12 : 7}.</p>`,
  );
}

/* trilha do mirante */
let E = null;
async function trilhaMoto() {
  if (S.done.tri) return toast('Uma subida por dia já está de bom tamanho.');
  if (Math.abs(S.moto.x - S.x) > 260) return toast('A trilha é longa: venha com a moto.');
  if (S.moto.bat < 30) return toast('Bateria baixa demais para a subida (precisa de 30%).');
  if (cansado(15)) return;
  const i = await ask(
    `<h2>Trilha do mirante</h2><p>Estrada de terra, vento na cara e nenhuma notificação. Acelere, freie e pule pedras e troncos. As notas no caminho formam um riff.</p><p class="sm">Gasta 25% da bateria e uma hora e meia.</p>`,
    [{ t: 'Pegar a trilha', go: 1 }, 'Fica para outro dia'],
  );
  fecha();
  if (i) return;
  largaMao();
  await fade(() => {
    const ob = [],
      no = [];
    for (let x = 700, i = 0; x < EF - 500; x += rnd(300, 470), i++) ob.push({ x, t: i % 4 == 3 ? 2 : i % 2 });
    for (let i = 0; i < 16; i++) {
      const x = 480 + (i * (EF - 1000)) / 16,
        q = ob.find((o) => Math.abs(o.x - x) < 70);
      no.push({ x: q ? q.x : x, y: chao(q ? q.x : x) - (q && q.t < 2 ? 82 : 46), i });
    }
    E = { x: 60, y: chao(60), vx: 0, vy: 0, a: 0, gr: true, ob, no, got: 0, t: 0, fx: [], bat: 0 };
    mode = 'trip';
    keys = {};
    cam = -1e4;
    $('hud').hidden = true;
    $('pad').hidden = false;
    $('A').disabled = false;
    $('A').textContent = 'Pular';
  });
  mode = 'trip';
}
function pula() {
  if (!E || !E.gr || E.fim) return;
  E.vy = -300 + Math.min(0, E.vy) * 0.35;
  E.gr = false;
  E.y -= 2;
  snd(300, 0.16, 'triangle', 0.08, 520);
}
const RIFF = [52, 52, 55, 57, 52, 52, 58, 57, 52, 52, 55, 57, 55, 52, 50, 52];
function trip(dt) {
  const q = E;
  q.t += dt;
  const ac = q.fim ? -1 : (keys.r ? 1 : 0) - (keys.l ? 1 : 0),
    sl = (chao(q.x + 6) - chao(q.x - 6)) / 12;
  if (q.gr) {
    q.vx += ((ac > 0 ? 285 : ac < 0 ? 0 : 60) - q.vx) * Math.min(1, dt * (ac < 0 ? 3 : 1.15)) + sl * 170 * dt;
  }
  q.vx = cl(q.vx, 0, 340);
  q.x += q.vx * dt;
  const g = chao(q.x);
  if (q.gr) {
    const vg = sl * q.vx,
      prox = q.y + q.vy * dt + 0.5 * 760 * dt * dt;
    if (prox < g - 1.5 && q.vx > 170 && q.vy < vg - 26) {
      q.gr = false;
    } else {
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
      if (q.vy > 180) {
        for (let i = 0; i < 8; i++)
          q.fx.push({ x: q.x + rnd(-26, 26), y: g, vx: rnd(-50, 30), vy: rnd(-50, -10), l: 0.5, r: rnd(3, 6) });
        snd(90, 0.12, 'triangle', 0.12, 50);
      }
      q.vy = sl * q.vx;
    }
  }
  q.a += ((q.gr ? Math.atan(sl) : cl(q.vy / 900, -0.35, 0.3)) - q.a) * Math.min(1, dt * (q.gr ? 14 : 4));
  if (q.gr && q.vx > 90 && Math.random() < 0.5)
    q.fx.push({ x: q.x - 32, y: g - 2, vx: -rnd(10, 50), vy: -rnd(8, 34), l: 0.45, r: rnd(2, 4.5) });
  for (const o of q.ob)
    if (!o.h && Math.abs(o.x - q.x) < (o.t == 2 ? 30 : 28) && (o.t == 2 ? q.gr : chao(o.x) - q.y < 13)) {
      o.h = 1;
      if (o.t == 2) {
        q.vx *= 0.72;
        snd(500, 0.2, 'sine', 0.07, 200);
        for (let i = 0; i < 14; i++)
          q.fx.push({
            x: q.x + rnd(-30, 30),
            y: g,
            vx: rnd(-90, 60),
            vy: rnd(-130, -40),
            l: 0.6,
            r: 2.4,
            c: '#a9dbe6',
          });
      } else {
        q.vx *= 0.32;
        q.bat++;
        snd(110, 0.25, 'sawtooth', 0.1, 50);
        q.vy = -110;
        q.gr = false;
        q.y -= 2;
      }
    }
  for (const o of q.no)
    if (!o.g && Math.hypot(o.x - q.x, o.y - (q.y - 52)) < 44) {
      o.g = 1;
      Som.gt(RIFF[q.got % 16] - 12, 0.5);
      snd(hzn(RIFF[q.got % 16] + 24), 0.25, 'triangle', 0.08);
      q.got++;
      for (let i = 0; i < 8; i++)
        q.fx.push({ x: o.x, y: o.y, vx: rnd(-70, 70), vy: rnd(-70, 40), l: 0.55, r: 2.2, c: '#ffe2a0' });
    }
  for (const f of q.fx) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vy += 60 * dt;
    f.l -= dt;
  }
  q.fx = q.fx.filter((f) => f.l > 0);
  if (!q.fim && q.x > EF - 260) {
    q.fim = true;
    setTimeout(mirante, 1100);
  }
}
const hzn = (m) => 440 * 2 ** ((m - 69) / 12);
async function mirante() {
  const q = E,
    an = 8 + q.got + (q.bat ? 0 : 4);
  S.done.tri = 1;
  if (!q.bat) S.fe.mir = 1;
  mode = 'ui';
  $('pad').hidden = true;
  await ask(
    `<canvas class="vista"></canvas><h2>Lá de cima</h2><p>${['Três Corações cabe na palma da mão. O CAPS é aquele pontinho amarelo.', 'Dá para ver a torre da Matriz, a ponte do Rio Verde e a janela de casa.', 'O vento leva embora três preocupações. Uma volta.', 'Silêncio, e a guitarra ainda tocando na cabeça.'][S.day % 4]}</p><p><b>${q.got} de 16 notas</b>${q.bat ? '' : ', sem nenhum tranco'}. Ânimo +${an}.</p>`,
    ['Voltar para a cidade'],
    0,
    1,
    1,
  );
  await fade(() => {
    E = null;
    fecha();
    S.moto.bat = Math.max(0, S.moto.bat - 25);
    S.moto.x = 3740;
    S.x = 3790;
    P.r = false;
    $('hud').hidden = false;
    cam = -1e4;
    gasta(90, -6, an);
  });
  mode = 'walk';
}
function vista(m) {
  if (fotoViva(m)) return;
  if (m.dataset.v) return vistaEstrada(m, m.dataset.v);
  const w = m.clientWidth,
    h = m.clientHeight,
    d = Math.min(2, devicePixelRatio || 1);
  m.width = w * d;
  m.height = h * d;
  const g = m.getContext('2d');
  g.scale(d, d);
  const n = nightK(S.t),
    N = (a, b) => mix(a, b, n * 0.78);
  ceuVista(g, w, h, 0.74, 0.28);
  serra(g, w, h, h * 0.46, 15, 0.012, N('#a9c4d2', '#1f4a58'), 0);
  serra(g, w, h, h * 0.54, 13, 0.017, N('#86b3a2', '#1a4850'), 2);
  serra(g, w, h, h * 0.63, 10, 0.022, N('#6a9f7c', '#164246'), 4);
  vilarejo(g, w, h);
  serra(g, w, h, h * 0.87, 3, 0.02, N('#5d9a5c', '#12383a'), 1, 1);
  Pt(g, 0, ['M', 0, h * 0.93, 'Q', w * 0.5, h * 0.85, w, h * 0.94], N('#8fd0d6', '#1b5663'), 5);
  const e = h / 150,
    md = N('#6b4636', '#2a2226');
  O(g, w * 0.3 - 12, h - 2, 42, '#00000050', 5);
  figuras(g, m, n > 0.5 ? '#ffd9a8' : '#fff0cc', '#bfe4ff', (g) => {
    g.translate(w * 0.3, h + 2);
    moto(g, -14, 0, 1, 0, 0);
    person(g, 'teo', 46, 0, e > 1.2 ? 1 : 0.92, { f: 1, mood: 1 });
  });
  for (let i = 0; i < w / 40; i++) R(g, i * 40 + 6, h - 24, 4, 26, 1, md);
  R(g, 0, h - 24, w, 5, 1.5, md);
  R(g, 0, h - 24, w, 1.6, 1, '#ffffff45');
  vinheta(g, w, h, '66');
}
/* sonho */
async function startDream() {
  await fade(() => {
    const pl = [{ x: 0, y: 200, w: 150 }],
      li = [];
    let x = 150,
      y = 200;
    const N = 13 + (S.day > 6 ? 3 : 0);
    for (let i = 0; i < N; i++) {
      x += rnd(42, 72);
      const w = rnd(70, 120);
      y = cl(y + rnd(-38, 34), 110, 225);
      pl.push({ x, y, y0: y, w, mv: S.day > 1 && i % 4 == 2 ? 18 : 0, p: i });
      if (li.length < 10) li.push({ x: x + w / 2, y: y - rnd(28, 62), i });
      x += w;
    }
    D = {
      id: Math.random(),
      pl,
      li,
      end: x - 40,
      x: 50,
      y: 200,
      vx: 0,
      vy: 0,
      j: 0,
      got: 0,
      falls: 0,
      fx: [],
      over: false,
    };
    mode = 'dream';
    keys = {};
    cam = -1e4;
    $('hud').hidden = true;
    $('pad').hidden = false;
    $('A').disabled = false;
    $('A').textContent = 'Pular';
  });
  mode = 'dream';
  toast('Sonho: pegue as luzes. Dá para pular duas vezes no ar.');
}
function jump() {
  if (!D || D.over || D.j >= 2) return;
  D.vy = D.j ? -300 : -345;
  D.j++;
  snd(D.j > 1 ? 520 : 390, 0.16, 'sine', 0.1, D.j > 1 ? 780 : 560);
  for (let i = 0; i < 7; i++) D.fx.push({ x: D.x, y: D.y, vx: rnd(-50, 50), vy: rnd(-10, 30), l: 0.6 });
}
function dream(dt) {
  const v = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
  D.vx += (v * 150 - D.vx) * Math.min(1, dt * 12);
  if (v) P.f = v;
  P.mv = !!v;
  P.w += dt * 14;
  const py = D.y;
  D.x = Math.max(8, D.x + D.vx * dt);
  D.vy = Math.min(520, D.vy + 900 * dt);
  D.y += D.vy * dt;
  let gr = false;
  for (const p of D.pl) {
    const o = p.y;
    if (p.mv) p.y = p.y0 + Math.sin(T * 1.3 + p.p) * p.mv;
    if (D.vy >= 0 && D.x > p.x - 6 && D.x < p.x + p.w + 6 && py <= Math.max(o, p.y) + 4 && D.y >= p.y) {
      D.y = p.y;
      D.vy = 0;
      D.j = 0;
      gr = true;
      D.last = p;
    }
  }
  D.gr = gr;
  if (!gr && D.j == 0 && D.vy > 120) D.j = 1;
  for (const l of D.li)
    if (!l.g && Math.hypot(l.x - D.x, l.y - (D.y - 38)) < 34) {
      l.g = 1;
      D.got++;
      snd(523 * 2 ** ([0, 2, 4, 7, 9][D.got % 5] / 12), 0.35, 'sine', 0.14);
      for (let i = 0; i < 12; i++) D.fx.push({ x: l.x, y: l.y, vx: rnd(-80, 80), vy: rnd(-80, 80), l: 0.8 });
    }
  for (const f of D.fx) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.l -= dt;
  }
  D.fx = D.fx.filter((f) => f.l > 0);
  if (!D.over && D.y > 430 && D.falls < 2 && D.last) {
    D.falls++;
    D.x = D.last.x + D.last.w / 2;
    D.y = D.last.y - 90;
    D.vx = D.vy = 0;
    D.j = 1;
    snd(300, 0.3, 'sine', 0.1, 150);
    toast(D.falls == 1 ? 'Quase acordou! Mais duas chances.' : 'Última chance antes de acordar.');
  }
  if (!D.over && (D.y > 430 || D.x > D.end)) {
    D.over = true;
    wake(D.got, D.x > D.end);
  }
  // quem fica parado não fica preso no sonho: um lembrete de como andar e, depois, o despertador
  D.t = (D.t || 0) + dt;
  if (!D.over && !D.dica && D.t > 9 && D.x < 60) {
    D.dica = 1;
    toast('Segure a seta da direita para andar e toque em Pular nos vãos.', 4600);
  }
  if (!D.over && D.t > 80) {
    D.over = true;
    toast('O despertador toca no meio do sonho.', 3200);
    wake(D.got, false);
  }
}
function drawDream() {
  if (c.eh3) return PISTA3.sonho(D);
  const p2 = S.day % 3;
  c.fillStyle = grad(-250, 330, ['#08363f', '#2a1d3a', '#0b2b45'][p2], ['#e8794f', '#d8587a', '#e9a15a'][p2]);
  c.fillRect(cam - 50, -900, vw + 100, 2200);
  const mx = cam * 0.97 + vw * 0.6;
  glow(mx, 60, 190, '#ffd98a66');
  O(c, mx, 60, 54, '#ffeec2');
  O(c, mx - 16, 48, 9, '#f3d79a');
  O(c, mx + 18, 74, 13, '#f3d79a');
  for (let i = 0; i < 60; i++)
    O(
      c,
      cam * 0.98 + ((i * 83) % 1300) - 40,
      -330 + ((i * 47) % 420),
      1 + (i % 3) * 0.4,
      '#fff6e6' + ['55', '99', 'dd'][(i + ((T * 2) | 0)) % 3],
    );
  // vinis gigantes boiando no sonho
  for (let i = 0; i < 5; i++) {
    const x = 300 + i * 460 + cam * 0.45,
      y = 70 + Math.sin(T * 0.5 + i) * 14 + (i % 2) * 50;
    if (vis(x)) ((c.globalAlpha = 0.8), vinil(x, y, 30, DISC[i % 4][2], T * 0.6), (c.globalAlpha = 1));
  }
  for (let l = 0; l < 3; l++) {
    const k = [0.8, 0.6, 0.35][l];
    c.fillStyle = ['#a3524c', '#5d3f4c', '#1d3f49'][l];
    for (let i = -1; i < 34; i++) {
      const x = i * 110 + cam * k + l * 40;
      if (!vis(x)) continue;
      const y = 270 + l * 28 + Math.sin(i * 2.1 + l) * 18;
      c.beginPath();
      c.arc(x, y + 60, 72, 0, 7);
      c.fill();
      c.fillRect(x - 60, y + 50, 130, 900);
    }
  }
  for (const p of D.pl) {
    if (!vis(p.x + p.w / 2, 200)) continue;
    R(c, p.x, p.y, p.w, 16, 8, '#0a2a31');
    for (let i = 0; i < p.w / 22; i++) O(c, p.x + 14 + i * 22, p.y + 13 + (i % 2) * 3, 13, '#0a2a31', 10);
    R(c, p.x + 3, p.y, p.w - 6, 3, 2, '#ffd98a');
    for (let i = 0; i < p.w / 16; i++)
      Ln(c, 2, '#0a2a31', p.x + 8 + i * 16, p.y + 1, p.x + 9 + i * 16 + Math.sin(T * 2 + i) * 2, p.y - 7);
  }
  for (const l of D.li)
    if (!l.g) {
      const y = l.y + Math.sin(T * 2 + l.i) * 4;
      glow(l.x, y, 30, '#ffd98a99');
      O(c, l.x, y, 6, '#fff6d8');
    }
  const e = D.pl.at(-1);
  R(c, e.x + e.w - 46, e.y - 70, 40, 70, [20, 20, 0, 0], '#fff1c0');
  glow(e.x + e.w - 26, e.y - 35, 80, '#ffd98aaa');
  person(c, 'pij', D.x, D.y, 0.82, { f: P.f, walk: P.w, mv: P.mv && D.gr, air: !D.gr, mood: 1 });
  for (const f of D.fx) {
    c.globalAlpha = cl(f.l, 0, 1);
    O(c, f.x, f.y, 2.4, '#ffeec2');
  }
  c.globalAlpha = 1;
}
// O que o dia promete: aparece quando ele acorda, para dar rumo e vontade de jogar mais um
function hojeTem() {
  const w = wd(),
    l = [];
  if (S.livre) {
    l.push(
      'tudo aberto a qualquer hora',
      'CAPS com todas as oficinas',
      'feira e banda no coreto',
      'Fuzz da Serra no Queens',
    );
  } else if (util()) {
    l.push(w == 2 ? 'assembleia no CAPS' : w == 3 ? 'visita à Dona Lurdes' : 'CAPS até as 17h', 'sessão online às 18h');
    if (w == 3) l.push('palco aberto no Queens');
    if (w == 4) l.push('show no Queens às 20h');
  } else {
    l.push('feira livre até as 13h');
    if (w == 6) l.push('banda no coreto às 9h30');
    l.push('palco aberto no Queens à noite');
  }
  if (!S.livre && [3, 4, 5].includes(w)) l.push('a turma no Queens depois das 19h');
  if (!S.livre && w == 4 && S.done.dayq) l.push('a Day te encontra no Queens depois da aula, às 20h');
  const [v, , , nome] = conta(),
    falta = v - S.m - S.rec - bonusNivel(),
    n = LUG.filter((q) => S.lg[q[0]]).length;
  let s = '<b>Hoje:</b> ' + l.join(', ') + '.';
  if (v)
    s +=
      w == 4
        ? ` À noite vence ${nome}: R$ ${v}.`
        : ` Sexta vence ${nome}, R$ ${v}` + (falta > 0 ? `: faltam R$ ${Math.round(falta)}.` : ': já dá para pagar.');
  if (n < LUG.length && S.day > 1) s += ` Guia da cidade: ${n} de ${LUG.length} lugares.`;
  return s;
}
/* Guia da cidade: cada lugar de verdade, na primeira visita, rende um fato de Três Corações e um pouco de experiência */
const LUG = [
  [
    'pele',
    'Praça Pelé',
    () => S.sc == 'street' && Math.abs(S.x - RUA.estatua) < 150,
    'Triangular e tombada pelo município. O bronze está no meio dela desde 1971.',
  ],
  [
    'russo',
    'Bar do Russo',
    () => S.sc == 'boteco',
    'Fica na própria praça, que no papel já se chamou Coronel José Martins.',
  ],
  [
    'cultura',
    'Casa da Cultura Godofredo Rangel',
    () => S.sc == 'cultura',
    'O sobrado já foi fórum. Leva o nome de um escritor daqui, amigo de Monteiro Lobato, e tem o Museu Terra do Rei no térreo.',
  ],
  [
    'calc',
    'Calçadão da 18',
    () => S.sc == 'praca' && S.x < CALC.av - 40,
    'Quando as ruas da cidade tinham número, esta era a Rua 18. Antes disso, dizem, Beco da Fumaça.',
  ],
  [
    'cafe',
    'Café do Pedrinho',
    () => S.sc == 'cafe',
    'Parede amarela, quatro portas altas e, do outro lado da Getúlio Vargas, o Comercial Iabrudi.',
  ],
  [
    'queens',
    'Queens Pub',
    () => S.sc == 'bar',
    'Um porão comprido na Av. Rei Pelé: balcão de luz azul, sinuca e o palco de cortina vermelha.',
  ],
  [
    'pousada',
    'Pousada Bougainville',
    () => S.sc == 'pousada',
    'Chalés amarelos de telha de barro na Av. Guarani, a uma quadra da Av. Rei Pelé. Aceita bicho e é elogiada pelo café da manhã.',
  ],
  [
    'odilon',
    'Praça Odilon Rezende',
    () => S.sc == 'praca' && S.x > CALC.praca + 60,
    'A do coreto e da fonte luminosa. O nome é do prefeito que inaugurou o bronze do Rei.',
  ],
  [
    'matriz',
    'Matriz da Sagrada Família',
    () => S.sc == 'matriz' || (S.sc == 'street' && Math.abs(S.x - RUA.matriz) < 120),
    'Neogótica, de 1927. A torre passa dos cinquenta metros.',
  ],
  [
    'ponte',
    'Ponte dos Boiadeiros',
    () => S.sc == 'street' && Math.abs(S.x - RUA.ponte) < 190,
    'De 1924, com 161 balaústres. Foi feita para as boiadas pararem de cruzar o centro a caminho da estação de trem.',
  ],
  [
    'parque',
    'Parque Dondinho',
    () => S.sc == 'street' && S.x > RUA.parque + 90 && S.x < RUA.divisa - 60,
    'Leva o apelido do pai do Rei, que também foi centroavante.',
  ],
  [
    'br',
    'Fernão Dias',
    () => S.sc == 'street' && S.x > RUA.divisa + 30,
    'Na beira da BR-381, um bronze de doze metros avisa quem passa de carro: aqui é a terra do Rei.',
  ],
];
let lugT = 0;
function lugares(dt) {
  if ((lugT += dt) < 0.6 || mode != 'walk' || $('toast').classList.contains('on') || S.day + S.t / 1440 < 0.34) return;
  lugT = 0;
  const q = LUG.find((q) => !S.lg[q[0]] && q[2]());
  if (!q) return;
  S.lg[q[0]] = 1;
  S.lgu = q[0];
  pratica(3);
  const n = LUG.filter((q) => S.lg[q[0]]).length;
  snd(784, 0.09, 'triangle', 0.05, 1175);
  toast(`Guia da cidade · ${n} de ${LUG.length} · ${q[1]}|${q[3]}`, 5600, 'lug');
  if (n == LUG.length) setTimeout(festa, 900);
  save();
}
async function wake(got, end, out) {
  try {
    localStorage.setItem(CHAVE + '-ontem', JSON.stringify(S));
  } catch {}
  await wait(out ? 0 : 250);
  if (end && got >= 10) S.fe.son = 1;
  // trabalho do dia que ficou sem fazer tira ponto, a não ser o que ele já tinha pulado
  const falta = faltasDoDia(),
    pdeu = perdePontos(PULAR * falta.length);
  // o que o dia rendeu, para o resumo de quando ele acordar
  const d0 = S.d0 || { b: 0, m: 0, xp: 0 },
    somaB = () => Object.values(S.b).reduce((a, v) => a + v, 0),
    rB = somaB() - d0.b,
    rM = Math.round(S.m + S.rec - d0.m),
    rX = (S.xp || 0) - d0.xp,
    feitos = ['acolh', 'art', 'mus', 'hor', 'on', 'vis'].filter((k) => S.done[k]).length,
    resumo = !S.d0
      ? ''
      : `<div class="res"><b>${feitos >= 3 ? 'Ontem: dia cheio' : feitos >= 2 ? 'Ontem: dia bom' : 'Ontem: dia leve'}</b>${rB > 0 ? `<span>vínculo +${rB}</span>` : ''}<span>R$ ${rM < 0 ? '−' : '+'}${Math.abs(rM)}</span>${rX ? `<span>${rX > 0 ? '+' : '−'}${Math.abs(rX)} pontos</span>` : ''}</div>`;
  const e0 = Math.round(S.en),
    late = S.t > 1380,
    ress = (S.done.bebe || 0) >= 3,
    gain = (out ? 28 : 38 + got * 3 + (end ? 6 : 0) - (late ? 10 : 0)) - (ress ? 12 : 0);
  let ex = ress ? ' A terceira cerveja cobrou: boca seca e a cabeça pesada.' : '';
  if (cxTem(1)) S.an = cl(S.an + 3, 0, 100);
  if (falta.length)
    ex += ` Ficou sem fazer: ${falta.map((q) => q[1]).join(', ')}.${pdeu.p ? ` <b>−${pdeu.p} pontos.</b>` : ''}${pdeu.nv ? ` Você voltou para o nível “${pdeu.nv}”.` : ''}`;
  else if (!S.livre && util() && !S.done.on && !S.done.pl_on) ex += ' A sessão online ficou sem acontecer.';
  if (wd() == 4 && conta()[0]) {
    const [v, pago, , nome] = conta(),
      r = S.rec + bonusNivel();
    S.m += r;
    S.rec = 0;
    if (S.m >= v) {
      S.m -= v;
      ex += ` Caiu o pagamento do CAPS (R$ ${r}). <b>${pago}</b>`;
      S.pg = (S.pg || 0) + 1;
      S.an = cl(S.an + (v == SEMANA ? 8 : 15), 0, 100);
    } else {
      ex += ` Caiu o pagamento do CAPS (R$ ${r}), mas faltaram R$ ${Math.round(v - S.m)} para ${nome}. Deu para negociar o resto.`;
      S.m = 20;
      S.an = cl(S.an - (v == SEMANA ? 10 : 20), 0, 100);
    }
  }
  if (S.day == 13 && !S.livre) {
    D = null;
    if (!(await ending())) return;
    ex += ' <b>Modo livre:</b> daqui em diante a cidade não fecha: tudo aberto, a qualquer hora.';
  }
  if (S.day > ORD.caps.length - 9) S.day -= 700;
  if (S.moto.x < 330) {
    if (S.moto.bat < 99) ex += ' A bateria da moto passou a noite na tomada: 100%.';
    S.moto.bat = 100;
  } else ex += ` A moto dormiu ${ondeMoto()}, longe da tomada: bateria em ${Math.round(S.moto.bat)}%.`;
  await fade(() => {
    D = null;
    P.r = false;
    // chamou a Day para o show e não apareceu no Queens: ela comenta no café da manhã
    if (S.done.dayq && !S.done.dayvi) S.bolo = S.day + 1;
    S.day++;
    S.t = wd() > 4 ? 540 : 420;
    S.done = {};
    S.en = cl(e0 + gain, 0, 100);
    S.an = cl(S.an + (out ? -5 : 4), 0, 100);
    S.d0 = { b: somaB(), m: S.m + S.rec, xp: S.xp || 0 };
    S.sc = 'home';
    S.pas = 0;
    if (S.aco) {
      S.aco = 0;
      if (S.mi.la?.e == 1) S.mi.la.p = 0;
    }
    S.x = 590;
    cam = -1e4;
    $('hud').hidden = false;
    hud();
    save();
  });
  snd(660, 0.1);
  setTimeout(() => snd(660, 0.1), 180);
  await say(
    `<div class="sol"><i></i></div><h2>${DAYS[wd()]}, ${hm(S.t)}</h2><p>${out ? esc(S.nm) + ' apagou de cansaço, sem nem sonhar.' : end ? `Sonhou até o fim e juntou ${got} luzes.` : `Acordou no susto, com ${got} luzes no bolso.`}${Math.round(S.en) > e0 ? ` Energia +${Math.round(S.en) - e0}.` : ''}${ex}</p>${resumo}<p class="msg">${MSG[S.day] ?? MSGL[wd()]}</p><p class="hj">${hojeTem()}</p>`,
    0,
    1,
    'Levantar',
  );
  misTick();
}
async function ending() {
  S.fim = true;
  save();
  $('hud').hidden = true;
  $('pad').hidden = true;
  const b = S.b,
    mx = maximos(),
    ks = Object.keys(b),
    tot = ks.reduce((a, k) => a + b[k], 0),
    mt = ks.reduce((a, k) => a + mx[k], 0),
    r = tot / mt,
    L = (k, a, z) => `<li>${b[k] >= mx[k] * 0.55 ? a : z}</li>`,
    fm = MIS.filter((m) => S.mi[m.id]?.e == 2).length,
    fp = MIS.filter((m) => S.mi[m.id]?.e == 3).length,
    vida =
      `${fm} de ${MIS.length} pedidos da cidade atendidos${fp ? ` e ${fp} ${fp > 1 ? 'pulados' : 'pulado'}` : ''}, ${S.xp || 0} pontos, nível “${NIVEIS[nivel() - 1][1]}”. ` +
      (S.fe.aprov
        ? 'A Day fechou uma turma nova de inglês, com a lista de alunos no quadro branco. '
        : 'A Day segue dando aula de inglês em casa, com o plano da semana no quadro branco. ') +
      ((S.cx || 0) > 0
        ? `Na caixinha do consultório, R$ ${S.cx}.`
        : 'A caixinha do consultório ainda está vazia. Tem tempo.') +
      (fm < MIS.length ? ' O que ficou pela metade continua no modo livre.' : '');
  good();
  const denovo = await ask(
    `<h2>${r > 0.7 ? 'Eles perguntam por você' : r > 0.4 ? 'Você está pegando o jeito' : 'O começo é assim mesmo'}</h2><p>Duas semanas, ${S.pg || 0} de 2 contas pagas, ${S.disc.length} ${S.disc.length > 1 ? 'discos' : 'disco'} na estante${S.gato >= 3 ? ', um gato na cama' : ''} e ${S.rit || 0} de 14 manhãs com café sentado.</p><ul>${L('lurdes', 'Dona Lurdes coordena a oficina de crochê. A filha faz aula com ela.', 'Dona Lurdes ainda está decidindo se confia em você.')}${L('rafael', 'Rafael ficou na gráfica e não larga o pandeiro.', 'Rafael avisou que volta na semana que vem. Talvez.')}${L('bia', 'Bia passou outro sábado sem meta nenhuma.', 'Bia remarcou. Estava com muito trabalho.')}${L('marcos', 'Marcos virou goleiro titular, por falta de concorrência.', 'Marcos disse que está ótimo.')}${L('joaquim', 'Seu Joaquim levou a primeira couve da horta para casa. Dois pratos.', 'Seu Joaquim ainda não quis falar do rádio.')}${L('dani', 'Dani tomou um café quente. Até o fim.', 'Dani respondeu “está tudo bem” no automático.')}<li>${S.mi.festa?.e == 2 ? 'A festa do CAPS encheu a praça do coreto, com a comida da horta e a banda.' : b.grupo >= mx.grupo * 0.55 ? 'A assembleia aprovou a festa na praça. Falta fazer acontecer.' : 'A festa na praça ficou para a próxima assembleia.'}</li></ul><p>${vida}</p><p>Vínculo total: <b>${tot} de ${mt}</b></p><p class="sm">Personagens fictícios. O jogo simplifica a clínica e não ensina a fazer terapia.</p>`,
    [{ t: 'Continuar no modo livre', go: 1 }, 'Jogar de novo'],
    0,
    1,
    1,
  );
  if (!denovo) {
    S.fim = false;
    S.livre = true;
    fecha();
    mode = 'ui';
    return true;
  }
  const n = S.nm;
  S = novo();
  S.nm = n;
  save();
  start();
  return false;
}

/* laço principal */
let QD = 2,
  ZG = false, // câmera no meio de um zoom
  fMed = 16,
  fN = 0;
function size(manter) {
  const c0 = cam;
  W = $('game').clientWidth;
  H = $('game').clientHeight;
  // na TV o quadro é ampliado: o desenho acompanha a ampliação para não borrar
  const d = Math.min(QD, (devicePixelRatio || 1) * ESC);
  cv.width = W * d;
  cv.height = H * d;
  sk = Math.min(H / 300, W / 270);
  oy = Math.max(0, H * 0.7 - FL * sk);
  if (H / 300 <= W / 270) oy = H * 0.76 - FL * sk;
  cv._d = d;
  cam = manter === true ? c0 : -1e4;
}
let nErr = 0,
  LIFT = 0;
function frame(ts) {
  // com o jogo rodando na TV, o celular é só o controle: não desenha nada
  if (TX) return requestAnimationFrame(frame);
  try {
    quadro(ts);
  } catch (e) {
    console.error(e);
    if (++nErr == 40) socorro();
  }
  requestAnimationFrame(frame);
}
function socorro() {
  try {
    $('ov').hidden = false;
    $('ov').className = 'mid';
    $('box').className = '';
    $('box').innerHTML =
      '<h2>Algo travou por aqui</h2><p>Seu progresso está salvo. Recarregar costuma resolver.</p><button class="op go" id="rec">Recarregar o jogo</button>';
    $('rec').onclick = () => location.reload();
  } catch {}
}
/* tela inicial e introdução */
// vitrine: o que o quadro mostra atrás da tela inicial (a capa) e de cada página da introdução
let VITR = null;
const deitado = () => W > H * 1.15,
  // onde fica o centro da cena e a linha do chão: a arte termina logo acima da folha de botões
  vitCx = () => (deitado() && !($('title').hidden && $('intro').hidden) ? 0.74 : 0.5),
  vitAlvo = () => {
    if (deitado()) return 0.74;
    const f = document.querySelector(VITR ? '#intro .folha' : '#title .folha'),
      y = f && f.offsetTop ? f.offsetTop : H * 0.6;
    return Math.max(0.3, Math.min(0.66, (y - 30) / H));
  },
  vitFL = () => {
    const a = vitAlvo();
    vfl = vfl && Math.abs(a - vfl) < 0.3 ? vfl + (a - vfl) * 0.16 : a;
    return vfl;
  };
let vfl = 0;
/* Na capa em pé, o texto do topo (logo, cidade, frase e criador) não pode encostar na cabeça do Téo.
   Mede a folga e, se faltar, aperta os espaços ('aperto'); se ainda faltar, tira a frase ('curto'). */
const TEO_CAPA = 113; // do chão ao topo do cabelo do Téo da capa, em unidades do mundo
let capaChave = '';
function capaCabe() {
  const t = $('title');
  if (t.hidden) return;
  const f = t.querySelector('.folha'),
    chave = [W, H, f.offsetTop, deitado(), document.fonts ? document.fonts.status : ''].join();
  if (chave == capaChave) return;
  capaChave = chave;
  t.classList.remove('aperto', 'curto');
  if (deitado() || !f.offsetTop) return;
  const topo = t.getBoundingClientRect().top,
    cabeca = H * vitAlvo() - TEO_CAPA * sk,
    fim = () =>
      Math.max(
        ...[...t.querySelectorAll('.topo > *')]
          .filter((e) => e.offsetParent)
          .map((e) => e.getBoundingClientRect().bottom),
      ) - topo;
  for (const k of ['aperto', 'curto']) {
    if (cabeca - fim() >= 16) break;
    t.classList.add(k);
  }
}
// a capa: fim de tarde, a Matriz, a moto, o Téo e a Pipoca
function capa() {
  const [n, L, V] = fundoCidade(1),
    cx = cam + vw * vitCx(),
    y0 = FL - 8;
  matriz(cx + 76, y0, 0.62, n);
  ponteiros(cx + 76, y0 - 178 * 0.62, 0.62);
  for (const [dx, z] of [
    [-124, 0.9],
    [132, 0.72],
  ]) {
    palmeira(cx + dx, z, n, y0 + 2);
    caiado(cx + dx, n, 10 * z, 24);
  }
  lampiao(cx - 96, n);
  c.fillStyle = mix('#5e9f60', '#144640', n);
  c.fillRect(L, y0 - 10, V, 11);
  for (let i = Math.floor(L / 22); i * 22 < L + V; i++)
    O(c, i * 22 + 11, y0 - 10, 12, mix(i & 1 ? '#5e9f60' : '#74b06c', '#164a44', n), 7);
  bloquete(L, V, y0, 34, n);
  R(c, L, y0 + 34, V, 6, 0, mix('#efeadc', '#3a6670', n));
  c.fillStyle = mix('#5d6470', '#12343c', n);
  c.fillRect(L, y0 + 40, V, 900);
  moto(c, cx - 62, FL + 14, 1);
  person(c, 'teo', cx - 6, FL + 6, 1.16, { mood: 1 });
  pipoca(cx + 30, FL + 8, -1, { pose: 'senta', feliz: 1, torce: 1 });
}
// durante o quadro, a hora, o lugar e a gente são os da vitrine; no fim, tudo volta ao que era
let VSAI = null;
function vitEntra() {
  if (VSAI) VSAI();
  const v = VITR || { capa: 1, t: 1050 },
    bk = { t: S.t, day: S.day, moto: S.moto, sc: S.sc, x: S.x, pas: S.pas, aco: S.aco, done: S.done },
    cg = gente.map((q) => q.a),
    em3 = C3.quer && !(typeof TV != 'undefined' && (TV || TX));
  Object.assign(S, {
    t: v.capa && em3 ? 1212 : v.t,
    day: v.d || 0,
    moto: { x: v.moto ?? -900, f: 1, bat: 100 },
    pas: 0,
    aco: 0,
    done: {},
    sc: v.capa ? 'capa' : v.sc,
    x: v.capa ? 600 : v.x + (v.eu ?? -34),
  });
  gente.forEach((q) => (q.a = 0));
  VSAI = () => {
    VSAI = null;
    gente.forEach((q, i) => (q.a = cg[i]));
    Object.assign(S, bk);
  };
}
function vitrine() {
  const v = VITR || { capa: 1 };
  if (v.capa) return c.eh3 ? capa3() : capa();
  SC[v.sc].draw();
  if (v.fn) {
    if (v.marca) M3.capa();
    v.fn(v.x);
    if (v.marca) M3.cena();
  }
  person(c, 'teo', S.x, FL + (c.eh3 ? 9 : 4), 1.02, { mood: 1, f: v.f || 1 });
  if (v.moto != null) moto(c, v.moto, FL + (c.eh3 ? 38 : 18), 1);
}
// a capa no visual novo: noite na cidade, o café e o boteco acesos, a Matriz no fim da rua, o Téo, a moto e a Pipoca
function capa3() {
  const [n] = fundoCidade(1),
    X = 600;
  M3.piso({ x: X - 62, w: 124, z0: -46, z1: 2.4, m: ['mosaico', 1.9, 0.9, 0.8, '#b79c79'] });
  M3.piso({ x: X - 42, w: 84, z0: -46, z1: 2.5, m: ['asfalto', 1.7, 0.7, 1, '#55534f'] });
  tresD({ tp: 'predio', nome: 'matrizcapa', sol: 1, zf: -19, d: 1.2 }, () => matriz(X, FL, 2.25, n));
  M3.luz(X, FL - 150, 120, '#ffd9a0', 1.3, -16);
  M3.luz(X, FL - 320, 120, '#ffd9a0', 1.1, -16);
  // a lua fica livre do texto, entre o crédito e os telhados
  M3.lua(X + (deitado() ? 150 : 90), FL - (deitado() ? 196 : 214));
  // casas descendo a rua dos dois lados
  [
    [X - 142, '#e98b6d', -11, '#0f6b68', 1],
    [X + 142, '#9ad1c9', -11, '#c2417a', 0],
    [X - 138, '#f3e2bb', -6.4, '#3c6fb0', 0],
    [X + 138, '#e7b3a1', -6.4, '#2f7d5b', 1],
  ].forEach(([x, cor, z, por, ac], i) =>
    tresD({ tp: 'predio', nome: 'casacapa' + i, sol: 1, zf: z, d: 0.4, fundo: 3 }, () => {
      parede(x - 78, FL - 150, 156, 150, cor, n, { barra: esfria(cor, 0.2), bh: 14 });
      telhado(x - 78, 156, FL - 146, 34, n, 8);
      for (const [dx, a] of [
        [-52, ac],
        [30, !ac],
      ])
        janela(x + dx, FL - 118, 26, 34, n, { ace: a, veneziana: por, i: i + dx });
      door(x, por);
    }),
  );
  trecho(X - 62 - 124 - 2150, () => cafeFachada(n));
  trecho(X + 62 + 75 - 1945, () => botecoFachada(n));
  // varais de luz atravessando a rua
  [
    [0.5, FL - 148, 30],
    [-4.2, FL - 158, 26],
    [-9, FL - 166, 22],
  ].forEach(([z, y, cai], k) =>
    tresD({ nome: 'varal' + k, zf: z, d: 0.05 }, () => {
      Pt(c, 0, ['M', X - 74, y, 'Q', X, y + cai * 2, X + 74, y], '#3a2f3a', 1.1);
      for (let i = 1; i < 10; i++) {
        const u = i / 10;
        O(c, X - 74 + 148 * u, y + cai * 4 * u * (1 - u) + 3.4, 2.7, '#ffe9a8', 3.2);
      }
    }),
  );
  for (const [z, y] of [
    [0.8, FL - 120],
    [-4, FL - 128],
  ])
    M3.luz(X, y, 110, '#ffc27a', 0.75, z);
  moto(c, X - 74, FL + 38, 1);
  person(c, 'teo', X + 2, FL + 9, 1.04, { mood: 1 });
  pipoca(X + 44, FL + 12, -1, { pose: 'senta', feliz: 1, torce: 1 });
}
const marcaMis = (x, y) => {
    y += Math.sin(T * 4) * 3;
    O(c, x, y, 16, '#fff6e6');
    O(c, x, y, 13, '#2b2320');
    O(c, x, y, 10.6, '#f6b93b');
    txt('!', x, y + 7, 20, '#2b2320');
  },
  // páginas da introdução: a cena de trás, o título e o texto
  INTRO = [
    {
      cena: { sc: 'street', x: RUA.matriz, t: 640, d: 5, eu: -96 },
      h: 'Três Corações, Sul de Minas',
      t: '<p>Você acabou de se formar em Psicologia e ficou na sua cidade. A Matriz azul, o Rio Verde e o café de portas altas continuam no lugar.</p><p>O que muda agora é o seu lugar nela.</p>',
    },
    {
      nome: 1,
      cena: { capa: 1, t: 1050 },
      h: 'Como te chamam por aqui?',
      t: '<p>É o nome que os pacientes, a Day e o pessoal do boteco vão usar.</p>',
    },
    {
      cena: { sc: 'caps', x: 340, t: 560, d: 0, eu: -52 },
      h: 'O trabalho',
      t: '<p>De dia, o CAPS: acolher quem chega e uma atividade de grupo por manhã, conforme o dia (arte, música, assembleia ou horta). À noite, um paciente online.</p><p>Em cada conversa você escolhe o que dizer, e a escolha aproxima ou afasta.</p>',
    },
    {
      cena: {
        sc: 'street',
        x: 150,
        t: 1040,
        d: 0,
        eu: 24,
        moto: 228,
        fn: () => {
          person(c, 'day', 112, FL + 4, 1, { f: 1, mood: 1 });
          pipoca(143, FL + 6, 1, { pose: 'senta', feliz: 1, torce: 1 });
        },
      },
      h: 'A vida fora do trabalho',
      t: '<p>Em casa moram a Day e a Pipoca. Na rua tem o Café do Pedrinho, o Bar do Russo, a loja de discos, o Queens Pub e a sua moto elétrica.</p><p>Trabalhar gasta energia e ânimo; café, música, passeio e sono devolvem.</p>',
    },
    {
      cena: {
        sc: 'caps',
        x: 916,
        t: 600,
        d: 1,
        eu: -52,
        marca: 1,
        fn: () => marcaMis(...M3.leva(936, FL - 134, 'iara')),
      },
      h: 'As missões',
      t: '<p>Gente da cidade vai te fazer pedidos. Quem tem um aparece com um <b class="ex">!</b>.</p><p>Cada missão rende pontos e muda alguma coisa na cidade. São treze, e a última é uma festa na praça.</p><p>Não quer fazer? <b>Pode pular</b>, a missão ou o trabalho do dia. Só que pular tira pontos.</p>',
    },
    {
      cena: { sc: 'street', x: RUA.padaria, t: 480, d: 1, eu: -62 },
      h: 'Como se joga',
      t:
        '<ul class="ctl"><li><span class="ck"><i><svg viewBox="0 0 10 10"><path d="M7.5 1 2 5l5.5 4z"/></svg></i><i><svg viewBox="0 0 10 10" class="dir"><path d="M7.5 1 2 5l5.5 4z"/></svg></i></span><span><b>Andar</b>Arraste o direcional ou toque no cenário.</span></li>' +
        '<li><span class="ck"><i class="a">Ação</i></span><span><b>Agir e falar</b>O botão vermelho mostra o que dá para fazer ali. Perto de gente, abre o que dizer.</span></li>' +
        '<li><span class="ck"><i class="g"><svg viewBox="0 0 10 10" class="dir"><path d="M7.5 1 2 5l5.5 4z"/></svg>Guia</i></span><span><b>Aviso dourado</b>No alto da tela: o próximo passo e para que lado ele fica. Toque nele para pular.</span></li>' +
        '<li><span class="ck"><i>Celular</i></span><span><b>Celular</b>Agenda do dia, missões, recados e mapa.</span></li></ul>' +
        (matchMedia('(pointer:fine)').matches
          ? '<p class="tecl">No computador: setas para andar, espaço para agir.</p>'
          : ''),
    },
  ];
// passa as páginas; no fim, começa o jogo (ou volta para a tela inicial, quando é só para rever)
function intro(aoFim, soVer, outras, rotulo) {
  // na TV não há teclado: o nome vem do celular
  const pgs = outras || INTRO.filter((p) => !((soVer || RXC) && p.nome)),
    I = $('intro');
  let i = 0;
  const mostra = () => {
      const p = pgs[i];
      VITR = p.cena;
      cam = -1e4;
      vfl = 0;
      $('ipts').innerHTML = pgs.map((_, k) => `<i class="${k == i ? 'on' : ''}"></i>`).join('');
      $('ith').textContent = p.h;
      $('itx').innerHTML = p.t;
      $('inm').hidden = !p.nome;
      $('ivolta').hidden = !i;
      delete $('isegue').dataset.direto;
      if (p.pos) p.pos();
      $('isegue').textContent = i < pgs.length - 1 ? 'Continuar' : rotulo || (soVer ? 'Voltar ao início' : 'Começar');
      for (const k of ['ith', 'itx']) {
        const e = $(k);
        e.style.animation = 'none';
        void e.offsetWidth;
        e.style.animation = '';
      }
    },
    fim = (ate) => {
      I.hidden = true;
      VITR = null;
      cam = -1e4;
      vfl = 0;
      if (soVer || !aoFim) {
        $('title').hidden = false;
        // páginas de preparo: só quem chega ao último botão confirma
        if (outras && ate && aoFim) aoFim();
      } else aoFim();
    };
  $('title').hidden = true;
  I.hidden = false;
  $('ipula').textContent = soVer ? 'Fechar' : 'Pular';
  $('isegue').onclick = () => {
    click();
    if (i < pgs.length - 1) {
      i++;
      mostra();
    } else fim(1);
  };
  $('ivolta').onclick = () => {
    click();
    i--;
    mostra();
  };
  $('ipula').onclick = () => {
    click();
    fim(0);
  };
  $('nome').onkeydown = (e) => e.key == 'Enter' && $('isegue').click();
  mostra();
}
function poseTeo(dt) {
  // parado há um tempo, ele ajeita os óculos, coça a barba, olha o celular ou se espreguiça
  const fora = S.sc == 'street' || S.sc == 'praca' || S.sc == 'avenida' || S.sc == 'pousada',
    m0 = maoAnda(),
    mao = P.gt > T || (fora && chuva()) ? 0 : m0,
    solto =
      mode == 'walk' &&
      !P.ato &&
      !P.mv &&
      !calm &&
      !(P.festa > T) &&
      !(P.aceno > T) &&
      !P.papo &&
      !MENU &&
      !(P.gt > T) &&
      !(fora && chuva()) &&
      !mao;
  if (!solto) {
    P.oc = 0;
    P.ges = null;
  } else if (P.ges) {
    if (T > P.ges.t + P.ges.d) {
      P.ges = null;
      P.oc = 0;
    }
  } else if ((P.oc = (P.oc || 0) + dt) > (P.ocN || 5)) {
    const l = S.en < 35 ? ['alonga', 'alonga', 'barba'] : ['oculos', 'barba', 'cel', 'oculos', 'alonga'],
      q = l[(Math.random() * l.length) | 0];
    P.ges = { k: q, t: T, d: q == 'cel' ? 4.2 : q == 'alonga' ? 2.6 : 2.1 };
    P.ocN = rnd(5, 9);
  }
  const ge = P.ges,
    gu = ge ? (T - ge.t) / ge.d : 0,
    e0 = ge ? cl(Math.min(gu, 1 - gu) * 5, 0, 1) : 0,
    env = e0 * e0 * (3 - 2 * e0);
  return { fora, mao, ge, e0, env };
}
let suja = 0; // a tela mudou de tamanho durante a pausa: pinta mais um quadro
function quadro(ts) {
  if (PARADO && !suja) {
    frame.l = ts;
    return;
  }
  suja = 0;
  if (VSAI) VSAI();
  const bruto = ts - (frame.l || ts);
  if (bruto > 0 && bruto < 250) {
    fMed = fMed * 0.96 + bruto * 0.04;
    // com a cena em 3D, este papel só leva balões e marcas: fica sempre nítido
    if (M3.on || C3.on) {
      fN = 0;
      if (QD < 2) ((QD = 2), size(true));
    } else if (++fN > 150 && fMed > 24 && QD > 1.25) {
      QD -= 0.25;
      fN = 0;
      size(true);
    }
  }
  const dt = Math.min(0.04, Math.max(0, bruto) / 1e3);
  frame.l = ts;
  T += dt;
  const alvo =
    mode == 'sit'
      ? 1.32
      : naPista() && !D && mode != 'title'
        ? cl(W / sk / 520, 0.68, 1) * (1 - 0.1 * cl(V.vx / VMAX, 0, 1))
        : 1;
  Z = calm || Math.abs(alvo - Z) < 0.002 ? alvo : Z + (alvo - Z) * Math.min(1, dt * 2.4);
  ZG = Z != alvo;
  if (++blocoQ % 40 == 0) limpaBlocos();
  refeitos = 0;
  const kz = sk * Z;
  vw = W / kz;
  KZ = kz;
  if (mode == 'title') capaCabe();
  // na estrada com a tela deitada, a pista desce um pouco para não encostar no painel
  KY =
    mode == 'title'
      ? H * vitFL() - FL * kz
      : oy +
        FL * sk -
        FL * kz -
        (Z - 1) * H * 0.12 +
        (naPista() && !D && mode != 'title' && H < W ? (M3.on ? -4 : 42) * kz : 0);
  {
    const sobe = MENU && H > W ? Math.max(0, oy + FL * sk + 20 * sk - (H - 22 - $('esc').offsetHeight)) : 0;
    LIFT = calm || Math.abs(sobe - LIFT) < 0.5 ? sobe : LIFT + (sobe - LIFT) * Math.min(1, dt * 10);
    if (mode != 'title') KY -= LIFT;
  }
  const sc = SC[S.sc],
    em3 = C3.tick();
  trilha();
  ambiente();
  if (mode == 'walk') {
    let v = P.ato ? 0 : (keys.r ? 1 : 0) - (keys.l ? 1 : 0) || M3.lado;
    if (v && MENU && M3.lado) fechaMenu();
    if (v || P.ato) P.alvo = null;
    else if (P.alvo) {
      const d = P.alvo.x - S.x,
        lim = P.r ? Math.max(24, Math.abs(P.v) * 0.3) : 4;
      if (Math.abs(d) > lim) v = Math.sign(d);
      else if (!P.r) {
        S.x = P.alvo.x;
        P.fire = P.alvo.auto;
        P.alvo = null;
      } else if (Math.abs(P.v) < 30) P.alvo = null;
    }
    if (em3) C3.passo(dt);
    else if (P.r) {
      const mx = S.moto.bat > 0 ? (chuva() ? 260 : 340) : 70;
      P.v += (v * mx - P.v) * Math.min(1, dt * (v ? 2.2 : 3.4));
      if (Math.abs(P.v) < 4 && !v) P.v = 0;
      const x0 = S.x;
      S.x = cl(S.x + P.v * dt, 30, sc.w - 40);
      const dx = Math.abs(S.x - x0);
      S.moto.bat = Math.max(0, S.moto.bat - dx / 150);
      S.moto.x = S.x;
      if (Math.abs(P.v) > 150 && Math.random() < dt * 16)
        part('poeira', S.x - P.f * 30, FL + 47, 1, { s: 0.4, vy: -16, l: 0.6, w: 3 });
      P.w += ((S.x - x0) * P.f) / 13;
      if (v) P.f = v;
      P.mv = dx > 0.1;
      S.t += dx / 140;
    } else {
      P.v = 0;
      P.mv = !!v;
      if (v) {
        P.f = v;
        const x0 = S.x;
        S.x = cl(S.x + v * (S.en < 25 ? 108 : 152) * dt, 16, sc.w - 16);
        P.w += Math.abs(S.x - x0) * 0.105;
        if (S.sc == 'street') {
          const dx = Math.abs(S.x - x0);
          S.en = cl(S.en - dx / 530, 0, 100);
          S.t += dx / 95;
        }
        const p = Math.floor(P.w / Math.PI);
        if (p != P.pp) {
          P.pp = p;
          snd(S.sc == 'street' ? 150 : 190, 0.04, 'triangle', 0.018);
          if (S.sc == 'street') part('poeira', S.x - P.f * 6, FL + 11, 1, { s: 0.25, l: 0.55, w: 2 });
        }
      }
    }
    M3.anda(dt);
    atoTick(dt);
    S.t += dt * 0.8;
    lugares(dt);
    near = null;
    let bd = 34;
    if (em3) near = C3.perto();
    else if (P.r)
      near =
        S.x > RUA.estrada - 20 && S.sc == 'street'
          ? { x: S.x, l: 'Pegar a estrada', f: () => pegaEstrada(), m: 1 }
          : { x: S.x, l: 'Estacionar', f: estaciona, m: 1 };
    else {
      for (const s of sc.spots) {
        if (s.if && !s.if()) continue;
        let a = Math.abs(s.x - S.x);
        // do outro lado da pessoa também dá para falar com ela
        if (a >= 34 && a < 90) {
          const p = pessoaDoPonto(s);
          if (p) a = Math.min(a, Math.abs(val(p.x) - S.x) + 6);
        }
        if (a < bd) {
          bd = a;
          near = s;
        }
      }
      // gente solta na cena (passantes, conhecidos) disputa a vez com os pontos fixos: ganha quem está mais perto
      // quem passa tem alcance maior que um ponto fixo, porque não fica parado esperando
      const g = gentePerto(near ? bd : 56);
      if (g) {
        near = pontoGente(g);
        bd = Math.min(34, Math.abs(near.x - S.x));
      }
      if (S.sc == 'street' && Math.abs(S.moto.x - S.x) <= bd)
        near = { x: S.moto.x, l: 'Subir na moto', f: sobe, h: -96 };
      // comida chegando tem a vez: ninguém quer perder a entrega para uma porta
      if (P.ped && P.ped.e == 2 && mikeOn() && Math.abs(mikeX() - S.x) < 90)
        near = { x: mikeX(), l: 'Receber a entrega', f: () => recebeRango(P.ped.i), h: -96 };
      // no passeio, com nada mais por perto, dá para fazer carinho nela ali mesmo
      if (!near && S.pas && S.sc != 'home' && Math.abs(PIP.x - S.x) < 50)
        near = { x: PIP.x, l: 'Fazer carinho na Pipoca', f: () => carinhoPip(0), h: -62, solto: 1 };
    }
    if (P.ato) near = null;
    menuTick();
    papoTick();
    chamaTick();
    turmaTick();
    const A = $('A'),
      l = P.ato ? P.ato.l || 'Ação' : MENU ? 'Fechar' : near ? rotulo(near) : 'Ação';
    if (A.textContent != l) {
      A.textContent = l;
      if (near && !calm)
        A.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], {
          duration: 260,
        });
    }
    A.disabled = !near && !MENU;
    hud();
    $('bat').hidden = !P.r;
    if (P.r)
      $('bat').textContent = `${Math.round((Math.abs(P.v) / 340) * 32)} km/h, bateria ${Math.round(S.moto.bat)}%`;
    if (S.sc != 'home') encontro();
    {
      const nr = recados();
      if (nr > (S.done.av || 0)) {
        S.done.av = nr;
        snd(1180, 0.09, 'sine', 0.07);
        setTimeout(() => snd(1570, 0.14, 'sine', 0.07), 110);
        vib(40);
        // sem bilhete na tela: o botão do celular treme e ganha a bolinha vermelha
        if (!calm)
          $('ag').animate(
            [
              { transform: 'rotate(0)' },
              { transform: 'rotate(-9deg)' },
              { transform: 'rotate(8deg)' },
              { transform: 'rotate(-5deg)' },
              { transform: 'none' },
            ],
            { duration: 560 },
          );
      }
    }
    if (S.livre) S.t = Math.min(S.t, NOITE);
    if (S.aco && !naHora(0, 1085)) {
      S.aco = 0;
      if (S.mi.la?.e == 1) S.mi.la.p = 0;
      toast('Escureceu. Dona Lurdes prefere voltar, e vocês combinam o armarinho para outro dia.', 4600);
    }
    if (S.sc == 'praca' && S.x > CALC.praca + 40 && !P.prc) {
      P.prc = 1;
      fato('praca');
    }
    if (S.sc == 'street' && S.x > RUA.parque + 90 && !S.done.pq) {
      S.done.pq = 1;
      fato('parque');
    }
    // no modo livre ninguém é posto para fora: só o cansaço manda para casa
    if (S.livre) {
      if (V && S.en <= 1) tarde();
      else if (S.en <= 0) {
        toast(S.nm + ' não aguenta mais ficar em pé.');
        mode = 'ui';
        wake(0, false, true);
      }
    } else if (S.sc == 'caps' && S.t >= 1020) {
      toast('17h: o CAPS fechou por hoje.');
      go('street', RUA.caps);
    } else if ((S.sc == 'cafe' && S.t >= 1270) || ((S.sc == 'discos' || S.sc == 'padaria') && S.t >= 1210)) {
      toast('Hora de fechar. Até amanhã!');
      if (S.sc == 'padaria') go('street', RUA.padaria);
      else go('praca', CALC[S.sc]);
    } else if (S.sc == 'feira' && S.t >= 790) {
      toast('Uma da tarde: as bancas começam a desmontar.');
      go('street', RUA.feira);
    } else if (S.sc == 'cultura' && S.t >= 1025) {
      toast('A Marta apaga as luzes da Casa da Cultura. Até amanhã!');
      go('street', RUA.cultura);
    } else if (S.sc == 'matriz' && S.t >= 1175) {
      toast('O sacristão balança as chaves: hora de fechar a Matriz.');
      go('street', RUA.matriz);
    } else if (S.sc == 'boteco' && S.t >= 1438) {
      toast('O Russo baixa a porta de aço. “Amanhã tem mais, doutor.”');
      go('street', RUA.boteco);
    } else if (S.sc == 'cafeserra' && S.t >= 1320) {
      toast('Dona Zefa apaga o fogão. Até a próxima!');
      go('parada', LX - 39);
    } else if (V && (S.t >= 1400 || S.en <= 1)) tarde();
    else if (S.t >= 1440 || S.en <= 0) {
      toast(S.nm + ' não aguenta mais ficar em pé.');
      mode = 'ui';
      wake(0, false, true);
    }
  } else if (mode == 'sit') senta(dt);
  else if (mode == 'dream') dream(dt);
  else if (E) trip(dt);
  else if (V && mode == 'road') estrada(dt);
  else {
    P.mv = false;
    P.v = 0;
  }
  guiaUI();
  vida(dt);
  Som.moto(
    P.r && mode == 'walk'
      ? Math.abs(P.v) / 340
      : mode == 'trip' && E
        ? E.vx / 340
        : mode == 'road' && V
          ? V.vx / 380
          : 0,
  );
  if (mode == 'road' && V) {
    $('bat').hidden = false;
    const tb = `${Math.round((V.vx / 340) * 32)} km/h · bateria ${Math.round(S.moto.bat)}% · km ${kmTxt(V.x / KM)}`;
    if ($('bat').textContent != tb) $('bat').textContent = tb;
  } else if (mode == 'sit' && P.sit && P.sit.o == 'livro') {
    // na mesa, o rótulo mostra em que página o livro está
    const l = livro(),
      tb = `“${l[3] || l[0]}” · página ${Math.max(1, Math.floor(S.liv.p))} de ${l[1]}`;
    $('bat').hidden = false;
    if ($('bat').textContent != tb) $('bat').textContent = tb;
  } else if (mode != 'walk') $('bat').hidden = true;
  const inD = !!(D || E || naPista()),
    // na beira do palco, a câmera se vira para a banda e não corta ninguém
    show3 = S.sc == 'bar' ? cl((S.x - 800) / 130, 0, 1) * (QUEENS.meio - 26 - S.x) * 0.74 : 0,
    tx = D ? D.x : E ? E.x + E.vx * 0.22 + vw * 0.1 : S.x + (P.r ? P.v * 0.22 : 0) + show3,
    ww = inD ? 1e9 : sc.w,
    want =
      mode == 'title'
        ? (VITR && !VITR.capa ? VITR.x : 600) - vw * vitCx()
        : naPista() && !D
          ? Math.max(0, V.x - vw * 0.5 + V.dir * (V.vx * 0.22 + vw * 0.15))
          : ww < vw
            ? (ww - vw) / 2
            : cl(tx - vw * (P.sit ? 0.34 : 0.45), 0, E ? EF - vw : ww - vw);
  cam = cam < -9e3 || calm ? want : cam + (want - cam) * Math.min(1, dt * 7);
  // chegada com vista: a câmera mostra primeiro o palco e depois volta até ele; qualquer comando interrompe
  if (PAN) {
    const u = (T - PAN.t0) / PAN.d;
    if (u >= 1 || calm || mode != 'walk' || S.sc != PAN.sc || keys.l || keys.r || P.alvo || P.ato || MENU) PAN = null;
    else {
      const e = cl((u - 0.38) / 0.62, 0, 1);
      cam = PAN.x + (want - PAN.x) * e * e * (3 - 2 * e);
    }
  }
  if (em3) {
    M3.abre();
    if (C3.on) C3.quadro(dt, bruto);
    if (mode != 'walk' && !$('hud').hidden) hud();
    return;
  }
  const d = cv._d;
  // a posição da folha de avisos sai da câmera de verdade, antes de o motor alargar o quadro
  const fx0 = -Math.round(cam * d * kz);
  if (mode == 'title') vitEntra();
  const em = M3.abre();
  if (em) {
    c2d.setTransform(1, 0, 0, 1, 0, 0);
    c2d.clearRect(0, 0, cv.width, cv.height);
  }
  c2d.setTransform(d * kz, 0, 0, d * kz, fx0, Math.round(KY * d));
  if (E) drawTrilha(E);
  else if (naPista() && !D) drawEstrada(V);
  else if (inD) drawDream();
  else if (mode == 'title') vitrine();
  else {
    sc.draw();
    if (S.sc == 'home') mikeNaPorta();
    drawCameos(dt);
    if (S.pas && S.sc != 'home') pipSegue(dt);
    if (S.aco && (S.sc == 'street' || S.sc == 'praca')) acoSegue(dt);
    {
      const nk = nightK(S.t);
      if (sc.luz && nk > 0 && !em) {
        c.save();
        c.globalCompositeOperation = 'multiply';
        c.globalAlpha = nk;
        c.fillStyle = '#9a9cba';
        c.fillRect(cam - 20, -900, vw + 40, 2000);
        c.restore();
        for (const [lx, ly, lr, lc] of sc.luz) if (vis(lx, lr)) glow(lx, ly, lr * 1.1, (lc || '#ffc27a') + '55', nk);
      }
    }
    M3.capa();
    if (M3.on && S.pas && S.sc != 'home') guiaPip();
    if (mode == 'walk') {
      if (gx != null && Math.abs(gx - S.x) > 36 && vis(gx, 30)) {
        const sp = sc.spots.find((q) => q.x == gx),
          [gX, y] = M3.leva(gx, FL + (sp && sp.h ? sp.h - 4 : -152) + Math.sin(T * 3.4) * 5, sp && sp.p);
        glow(gX, y, 30, '#f6b93b99');
        Pt(c, '#f6b93b', ['M', gX, y - 12, 'L', gX + 9, y, 'L', gX, y + 12, 'L', gX - 9, y, 'Z'], '#fff6e6', 2);
      }
      // quem tem um pedido, ou um passo de missão esperando, ganha um ponto de exclamação
      for (const q of sc.spots)
        if (q.mis && q.if() && q.x != gx && vis(q.x, 30) && Math.abs(q.x - S.x) > 34) {
          const [x, y] = M3.leva(q.x, FL + (q.h || -150) - 26 + Math.sin(T * 4 + q.x) * 3, q.p);
          O(c, x, y, 11.5, '#2b2320');
          O(c, x, y, 9.4, '#f6b93b');
          txt('!', x, y + 6.4, 18, '#2b2320');
        }
      if (P.alvo) {
        const a = Math.max(0.35, 1 - (T - P.alvo.t) * 2.2),
          r = 7 + Math.min(1, (T - P.alvo.t) * 3) * 9;
        c.save();
        c.globalAlpha = a;
        c.strokeStyle = '#fff';
        c.lineWidth = 2.4;
        c.beginPath();
        c.ellipse(P.alvo.x, FL + (P.r ? 48 : 10), r, r * 0.32, 0, 0, 7);
        c.stroke();
        c.restore();
      }
    }
    if (near && !near.m && mode == 'walk') {
      let [x, y] = M3.leva(near.x, FL + (near.h || -128) + Math.sin(T * 4) * 3, near.p);
      if (M3.on && Math.abs(x - S.x) < 24) y = Math.min(y, FL - 128 + Math.sin(T * 4) * 3);
      if (M3.on) {
        const V3 = (dx, cor, lw) => {
          c.strokeStyle = cor;
          c.lineWidth = lw;
          c.beginPath();
          c.moveTo(x - 6.6, y - 1 + dx);
          c.lineTo(x, y + 5.4 + dx);
          c.lineTo(x + 6.6, y - 1 + dx);
          c.stroke();
        };
        c.save();
        c.lineCap = c.lineJoin = 'round';
        V3(0, '#1a1020b0', 7.4);
        V3(0, '#ffffff', 5);
        V3(0, '#ff2f63', 2.6);
        c.restore();
      } else Pt(c, '#d8432f', ['M', x - 8.4, y - 2, 'L', x + 8.4, y - 2, 'L', x, y + 9.4, 'Z'], '#ffffff', 2.2);
    }
    M3.cena();
    const k = S.sc == 'home' ? 'casa' : 'teo';
    const hum = S.en < 25 || S.an < 20 ? -0.8 : 1,
      rua = S.sc == 'street';
    if (P.sit && S.sc == 'bar') sentadoQueens(P.sit);
    else if (P.sit) {
      const q = P.sit,
        mx = MESA[S.sc].x;
      person(c, 'teo', mx - 34, FL - 4, 1, {
        sit: 1,
        ler: q.o == 'olhar' ? 0 : q.o,
        gole: q.gole ? q.xi || MESA[S.sc].xi : 0,
        mood: 1,
        air: 1,
      });
      S.sc == 'boteco' ? mesaBar(mx, q) : mesa2(mx, MESA[S.sc].cor, q);
    } else if (P.r) {
      const l = ((P.v * P.f) / 340) * 0.03,
        y = FL + 48 + Math.sin(S.x * 0.09) * Math.min(0.7, Math.abs(P.v) / 300);
      c.save();
      moto(c, S.x, y, P.f, P.w, 1, -l);
      person(c, 'teo', S.x - 9 * P.f, y - 15.5, 0.95, { f: P.f, sit: 1, ride: 1, arm: 'bar', helm: 1, mood: hum });
      c.restore();
    } else {
      const { fora, mao, ge, e0, env } = poseTeo(dt);
      const at = P.ato,
        ae = atoEnv();
      if (!(at && at.some))
        person(
          c,
          k,
          S.x,
          FL +
            9 -
            (P.festa > T && !P.mv ? Math.abs(Math.sin((P.festa - T) * 8.2)) * 8 : 0) -
            (at && at.danca ? Math.abs(Math.sin(T * 6.4 + 1.2)) * 3.6 : 0) -
            // na frente do palco, o corpo dele também marca o tempo da banda
            (at && at.som && !calm ? Math.abs(Math.sin(Som.tempo() * Math.PI)) * 3 : 0),
          1,
          {
            guit: P.gt > T && !P.mv && k == 'casa',
            arm: (P.festa > T || P.aceno > T) && !P.mv ? 1 : 0,
            f: P.f,
            walk: P.w,
            mv: P.mv,
            mood: hum,
            badge: S.sc == 'caps',
            guia: S.pas && S.sc != 'home' && !at && !mao && !PIP.car,
            chuva: fora && chuva(),
            mao: at ? 0 : mao,
            idle: ge && ge.k != 'cel' ? [ge.k, env] : 0,
            ler:
              at && at.mexe == 'livro' && ae > 0.4
                ? 'livro'
                : (at && at.mexe == 'foto' && ae > 0.5) || (ge && ge.k == 'cel' && e0 > 0.4)
                  ? 'cel'
                  : 0,
            // cansado, o corpo pende um pouco; agindo, ele se inclina para a coisa
            inc: (S.en < 25 ? 0.07 : 0) + (at ? at.inc * ae : 0),
            // para sentar, ele dobra os joelhos até a altura do banco e então assenta
            sit: at && at.senta && ae > 0.96 ? 1 : 0,
            ag: at ? (at.senta ? (ae > 0.96 ? 0 : 0.9 * ae) : at.ag * ae) : 0,
            mira: at && !at.semMao ? atoMira(at, ae) : 0,
          },
        );
      if (at && at.item) atoItem(at, ae);
    }
    if (rua && !P.r) moto(c, S.moto.x, FL + 38, S.moto.f || 1);
    if (P.gt > T && Math.random() < dt * 7) part('nota', S.x + 20, FL - 56, 1, { s: 0.7 });
    if (S.sc == 'home' && Som.TR[S.fone]?.rk && Math.random() < dt * 2)
      part('nota', 432, FL - 70, 1, { s: 0.5, l: 1.3 });
    M3.capa();
    drawFx(dt);
    M3.cena();
    sc.frente?.();
    M3.capa();
    if ((rua || S.sc == 'praca' || S.sc == 'avenida' || S.sc == 'pousada') && chuva()) rain();
    drawBaloes();
  }
  if (em) M3.fecha(bruto);
  if (VSAI) VSAI();
  drawIris(d);
  if (P.fire) {
    const a = P.fire;
    P.fire = null;
    if (mode == 'walk' && (!a.if || a.if())) {
      click();
      vib(8);
      keys = {};
      a.x == null ? a.f() : usa(a);
    }
  }
  if (mode != 'walk' && mode != 'title' && !$('hud').hidden) hud();
}
function act() {
  vib(8);
  if (mode == 'dream') jump();
  else if (mode == 'trip') pula();
  else if (mode == 'road') desviaEstrada();
  else if (mode == 'sit') {
    click();
    levanta();
  } else if (mode == 'walk' && (near || MENU)) {
    click();
    keys = {};
    MENU ? fechaMenu() : usa(near);
  }
}
function hold(id, k) {
  const b = $(id);
  b.onpointerdown = (e) => {
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch {}
    keys[k] = 1;
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => (keys[k] = 0);
}
hold('L', 'l');
hold('R', 'r');
$('A').onpointerdown = (e) => {
  e.preventDefault();
  act();
};
addEventListener('keydown', (e) => {
  if (e.target.tagName == 'INPUT') return;
  const k = e.key.toLowerCase();
  if (MENU) {
    // com as escolhas abertas: número escolhe, Enter pega a primeira, qualquer outra tecla fecha
    if (/^[1-9]$/.test(k) || k == 'enter') {
      e.preventDefault();
      return escolhe(k == 'enter' ? 0 : +k - 1);
    }
    fechaMenu();
    if (k == 'escape' || k == ' ') return e.preventDefault();
  }
  if (k == 'arrowleft' || k == 'a') keys.l = 1;
  else if (k == 'arrowright' || k == 'd') keys.r = 1;
  else if (mode == 'road' && V && ['arrowup', 'w', 'arrowdown', 's'].includes(k)) {
    // na estrada, as setas para cima e para baixo escolhem o lado: pista ou acostamento
    e.preventDefault();
    if (!e.repeat) desviaEstrada((k == 'arrowup' || k == 'w') == V.dir > 0 ? 0 : 1);
  } else if (!e.repeat && mode == 'walk' && (k == 'arrowdown' || k == 's')) {
    e.preventDefault();
    $('ag').click();
  } else if (
    !e.repeat &&
    (mode == 'walk' || mode == 'dream' || mode == 'trip' || mode == 'road' || mode == 'sit') &&
    [' ', 'e', 'enter', 'arrowup', 'w'].includes(k) &&
    e.target.id != 'ag'
  ) {
    e.preventDefault();
    act();
  }
});
addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k == 'arrowleft' || k == 'a') keys.l = 0;
  if (k == 'arrowright' || k == 'd') keys.r = 0;
});
addEventListener('blur', () => (keys = {}));
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', size);
addEventListener('resize', () => (suja = 1));
addEventListener('pointerdown', () => {
  try {
    Som.ctx();
  } catch {}
});
function start() {
  V = null;
  P.mao = null;
  TFILA.length = 0;
  tForte = 0;
  P.ato = null;
  PIP.car = null;
  PIP.fica = 0;
  P.leva = null;
  E = null;
  D = null;
  retomaViagem();
  if (S.sc == 'home') S.pas = 0;
  if (S.aco) {
    S.aco = 0;
    if (S.mi.la?.e == 1) S.mi.la.p = 0;
  }
  // jogo salvo de antes das sementes: quem já passou de certas conversas com vínculo firme conta como plantado
  if (!S.semv) {
    for (const id in SEED) {
      const [k, n] = id.split(':');
      for (const se of SEED[id])
        if (se && S.sem[se] == null && (S.nt[k] || 0) > +n && boa(k)) S.sem[se] = Math.max(0, S.day - 6);
    }
    S.semv = 1;
  }
  // as vitórias que o jogo salvo já tinha não são anunciadas de novo
  if (!S.vt) {
    S.vt = {};
    for (const v of VIT) if (v[2]()) S.vt[v[0]] = 1;
  }
  Som.cfg(S.vol || 1, S.sfx !== false);
  iris(0);
  $('title').hidden = true;
  $('ov').hidden = true;
  $('hud').hidden = false;
  $('pad').hidden = false;
  cam = -1e4;
  mode = 'walk';
  P.r = false;
  P.sit = 0;
  P.alvo = null;
  hud();
  save();
  setTimeout(misTick, 1400);
  if (TV)
    setTimeout(
      () => mode == 'walk' && toast('Modo TV: deslize à esquerda para andar, toque à direita para agir.', 5200),
      S.vis.ini == 1 ? 6400 : 900,
    );
  if (S.vis.ini == 1) {
    S.vis.ini = 2;
    setTimeout(() => mode == 'walk' && toast('Primeiro dia no CAPS. Antes, um café: siga o aviso dourado.', 5200), 900);
  }
}
let old = carrega();
if (!(old && !old.fim && (old.day || old.t > 425))) old = null;
else $('nome').value = old.nm;
const pega = () => $('nome').value.trim().slice(0, 14) || 'Téo';
function botoes() {
  const b = $('novo');
  clearTimeout(b._t);
  $('cont').hidden = !old;
  if (old)
    $('contx').textContent =
      (old.livre ? 'Modo livre' : `Dia ${old.day + 1} de 14`) +
      ' · ' +
      NIVEIS[NIVEIS.filter((q) => (old.xp || 0) >= q[0]).length - 1][1];
  b.textContent = old ? 'Novo jogo' : 'Começar';
  b.className = old ? 'sec' : '';
  $('livre').hidden = !!(old && old.livre);
  $('duo').className = old && !old.livre ? 'par' : '';
  delete b.dataset.c;
}
botoes();
$('cont').onclick = () => {
  S = old;
  start();
};
// jogo novo: a introdução conta a história e explica as missões antes de começar
const comeca = (livre) =>
  intro(() => {
    S = novo();
    S.nm = pega();
    S.vis.ini = 1;
    S.livre = !!livre;
    old = null;
    start();
    if (livre) toast('Modo livre: tudo aberto, a qualquer hora. No Queens, a banda já está tocando.', 4800);
  });
$('novo').onclick = () => {
  const b = $('novo');
  if (old && !b.dataset.c) {
    b.dataset.c = 1;
    b.className = 'sec perigo';
    b.textContent = 'Apagar o jogo salvo?';
    b._t = setTimeout(botoes, 4500);
    return;
  }
  comeca();
};
// modo livre: o jogo salvo continua de onde está, só que sem final; sem jogo salvo, começa um novo
$('livre').onclick = () => {
  if (!old) return comeca(1);
  S = old;
  S.livre = true;
  old = null;
  start();
  toast('Modo livre ligado: tudo aberto, a qualquer hora. No Queens, a banda já está tocando.', 4800);
};
$('como').onclick = () => intro(null, 1);
function paraTitulo() {
  save();
  V = null;
  old = JSON.parse(JSON.stringify(S));
  fecha();
  mode = 'title';
  P.r = false;
  P.sit = 0;
  P.alvo = null;
  $('title').hidden = false;
  $('intro').hidden = true;
  VITR = null;
  $('toast').classList.remove('on');
  for (const k of ['hud', 'pad', 'guia', 'bat']) $(k).hidden = true;
  $('nome').value = S.nm;
  botoes();
  cam = -1e4;
}
const hot = window.claude?.hot,
  boot = (d) => {
    size();
    const q = migra(d?.S);
    if (d?.nome) $('nome').value = d.nome;
    if (q && !q.fim) {
      S = q;
      start();
    }
    requestAnimationFrame(frame);
  };
hot?.snapshot?.(() => (mode == 'title' ? { nome: $('nome').value } : { S }));
const pronto = () => (hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {}));
Promise.race([document.fonts?.ready, wait(1200)]).then(pronto, pronto);

// instalar na tela inicial: no Android o navegador oferece; no iPhone é pelo menu Compartilhar
let instalar = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  instalar = e;
  $('inst').hidden = false;
});
$('inst').onclick = async () => {
  if (!instalar) return;
  instalar.prompt();
  try {
    await instalar.userChoice;
  } catch {}
  instalar = null;
  $('inst').hidden = true;
};
try {
  if (self.top === self && /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone)
    $('ios').hidden = false;
} catch {}

// fora do Claude, o jogo pode ser instalado e funciona sem internet
try {
  if (
    'serviceWorker' in navigator &&
    (location.protocol == 'https:' || location.hostname == 'localhost') &&
    self.top === self
  )
    navigator.serviceWorker.register('sw.js').catch(() => {});
} catch {}
