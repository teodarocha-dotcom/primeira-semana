// Modo TV: o celular espelha a tela na TV e vira o controle.
// Lado esquerdo: deslizar o dedo anda e move a escolha. Lado direito: um toque age e confirma.
// O mesmo foco serve para teclado (setas, Enter, Esc), em qualquer modo.
'use strict';
let TV = false,
  navOn = false, // mostra o destaque do foco (modo TV ou teclado em uso)
  fc = null, // elemento em foco
  fcChave = '',
  fcEspera = 0, // não aceita confirmação antes deste instante: evita resposta dada sem querer
  travaTela = null,
  tvTentou = 0;
// O modo TV vale só enquanto a página está aberta. Gravado, ele voltava ligado numa visita seguinte,
// com a tela inteira servindo de controle e sem as setas: quem só queria jogar no celular achava que o jogo tinha travado.
try {
  localStorage.removeItem('rockpsi-tv');
} catch {}
document.body.classList.toggle('tv', TV);

/* foco: quais botões existem na tela de cima e qual está escolhido */
function focoRaiz() {
  if (PARADO) return $('paz');
  if (!$('ov').hidden) return $('box');
  if (!$('esc').hidden) return $('esc');
  if (!$('intro').hidden) return $('intro');
  if (!$('title').hidden) return $('title');
  return null;
}
const focaveis = (r) =>
    [...r.querySelectorAll('button:not([disabled]),input')].filter(
      (e) => !e.closest('.esp') && !e.closest('[hidden]') && e.getClientRects().length,
    ),
  chave = (e) => e.id || JSON.stringify(e.dataset) + '|' + e.textContent.slice(0, 40),
  // minijogo desenhado sem botões: o controle manda teclas em vez de mover o foco
  soTeclas = (r) => r && r.id == 'box' && $('mg') && !focaveis(r).length;
function focoMarca(e, rola) {
  if (fc && fc != e) fc.classList.remove('foco');
  fc = e || null;
  if (!e) return;
  fcChave = chave(e);
  e.classList.toggle('foco', (navOn || TV) && !P.ctl);
  if (rola) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function focoPadrao() {
  const r = focoRaiz();
  if (!r) return focoMarca(null);
  const L = focaveis(r);
  if (fc && L.includes(fc)) return focoMarca(fc);
  const e =
    L.find((x) => chave(x) == fcChave && r.id == 'box' && r.className == 'cel') ||
    (r.id == 'box' && r.className == 'cel' && L.find((x) => x.getAttribute('aria-selected') == 'true')) ||
    L.find((x) => x.classList.contains('op')) ||
    (r.id == 'title' && L.find((x) => x.id == 'cont')) ||
    (r.id == 'title' && L.find((x) => x.id == 'novo')) ||
    (r.id == 'intro' && L.find((x) => x.id == 'isegue')) ||
    L[0];
  focoMarca(e);
}
function aperta(e) {
  if (e.tagName == 'INPUT') return e.focus();
  if (e.onpointerdown) e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  else e.click();
}
// sem botão naquela direção, a direção rola o texto
function rolaTela(r, k) {
  const q = r.querySelector('.tela') || (r.id == 'intro' ? $('itx') : r);
  q.scrollBy({ top: k == 'u' ? -110 : k == 'd' ? 110 : 0, behavior: 'smooth' });
}
function navega(k) {
  const r = focoRaiz();
  if (!r) return false;
  const L = focaveis(r);
  if (k == 'a') {
    // a fala ainda está sendo escrita: o primeiro toque só termina de escrever
    if (r.id == 'box' && $('box').onpointerdown && r.querySelector('.esp')) {
      $('box').onpointerdown(new Event('pointerdown'));
      return true;
    }
    if (performance.now() < fcEspera) return true;
    if (!fc || !L.includes(fc)) focoPadrao();
    if (fc) aperta(fc);
    return true;
  }
  if (k == 'b') {
    if (r.id == 'esc') return (fechaMenu(), true);
    const e = r.querySelector('#guarda') || (r.id == 'intro' && $('ipula'));
    if (e) e.click();
    return true;
  }
  if (!L.length) return (rolaTela(r, k), true);
  if (!fc || !L.includes(fc)) {
    focoPadrao();
    return (focoMarca(fc, 1), true);
  }
  const a = fc.getBoundingClientRect(),
    ax = a.left + a.width / 2,
    ay = a.top + a.height / 2,
    hor = k == 'l' || k == 'r';
  let alvo = null,
    menor = 1e9;
  for (const e of L) {
    if (e == fc) continue;
    const b = e.getBoundingClientRect(),
      dx = b.left + b.width / 2 - ax,
      dy = b.top + b.height / 2 - ay,
      p = k == 'l' ? -dx : k == 'r' ? dx : k == 'u' ? -dy : dy,
      // quem está na mesma faixa (mesma linha ou mesma coluna) tem preferência
      fora = hor
        ? Math.max(0, Math.abs(dy) - (a.height + b.height) / 2)
        : Math.max(0, Math.abs(dx) - (a.width + b.width) / 2),
      nota = p + (hor ? Math.abs(dy) : Math.abs(dx)) * 0.35 + fora * 3;
    if (p > 6 && nota < menor) {
      menor = nota;
      alvo = e;
    }
  }
  if (alvo) focoMarca(alvo, 1);
  else rolaTela(r, k);
  return true;
}

/* controle: l r u d (direções), a (agir, confirmar), b (voltar) */
const TECLA = {
    l: ['ArrowLeft', 'ArrowLeft'],
    r: ['ArrowRight', 'ArrowRight'],
    u: ['ArrowUp', 'ArrowUp'],
    d: ['ArrowDown', 'ArrowDown'],
    a: [' ', 'Space'],
    b: ['Escape', 'Escape'],
  },
  seg = {},
  rep = {};
function ramo(k) {
  const r = focoRaiz();
  // com o menu de falas aberto, andar para os lados fecha o menu e segue o passeio
  if (r && r.id == 'esc' && (k == 'l' || k == 'r')) return 't';
  if (r && P.ctl && P.ctl[k]) return 'm';
  return r && !soTeclas(r) ? 'n' : 't';
}
function mandaTecla(k, baixo, repete) {
  const m = ramo(k) == 'm' && P.ctl[k],
    [key, code] = m ? [m, 'Key' + m.toUpperCase()] : TECLA[k];
  dispatchEvent(
    new KeyboardEvent(baixo ? 'keydown' : 'keyup', { key, code, repeat: !!repete, bubbles: true, cancelable: true }),
  );
}
function ctl(k, on) {
  // com o jogo na TV, o comando segue para lá
  if (TX) return txCtl(k, on);
  if (!!seg[k] == !!on) return;
  clearTimeout(rep[k]);
  if (!on) {
    const era = seg[k];
    seg[k] = 0;
    if (era != 'n') mandaTecla(k, 0);
    return;
  }
  const q = ramo(k);
  seg[k] = q;
  if (q != 'n') return mandaTecla(k, 1);
  navOn = true;
  navega(k);
  // direção segurada num menu: repete
  if (k != 'a' && k != 'b') {
    const de = () => {
      if (seg[k] != 'n' || !focoRaiz()) return;
      navega(k);
      rep[k] = setTimeout(de, 170);
    };
    rep[k] = setTimeout(de, 420);
  }
}
const soltaTudo = () => Object.keys(seg).forEach((k) => ctl(k, 0));
// o jogo zera as teclas quando abre e fecha telas: enquanto o dedo segura um lado, o lado é reafirmado
setInterval(() => {
  for (const k of ['l', 'r'])
    if (seg[k]) {
      const q = ramo(k);
      if (q != 'n' && mode != 'ui') {
        seg[k] = q;
        mandaTecla(k, 1, 1);
      }
    }
}, 140);

/* teclado de verdade: setas, Enter e Esc andam pelos menus */
addEventListener(
  'keydown',
  (e) => {
    if (!e.isTrusted) return;
    if (e.target.tagName == 'INPUT') {
      if (e.key == 'Escape') e.target.blur();
      return;
    }
    const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', Enter: 'a', ' ': 'a', Escape: 'b' }[
        e.key
      ],
      r = focoRaiz();
    if (!k || !r || soTeclas(r) || P.ctl || e.ctrlKey || e.metaKey || e.altKey) return;
    if (r.id == 'esc' && (k == 'l' || k == 'r')) return;
    // botão já escolhido com Tab: Enter e espaço seguem o caminho normal do navegador
    if (k == 'a' && document.activeElement && focaveis(r).includes(document.activeElement)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat && (k == 'a' || k == 'b')) return;
    navOn = true;
    navega(k);
  },
  true,
);

/* toque no modo TV: metade esquerda é o direcional, metade direita é o botão de agir */
let dedo = null;
const stk = document.createElement('div');
stk.id = 'stk';
stk.innerHTML = '<i></i>';
$('game').append(stk);
const onda = document.createElement('div');
onda.id = 'onda';
$('game').append(onda);
function direcao(dx, dy) {
  const ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (Math.max(ax, ay) < 22) return '';
  if (ax > ay * 1.25) return dx < 0 ? 'l' : 'r';
  if (ay > ax * 1.25) return dy < 0 ? 'u' : 'd';
  return dedo ? dedo.d : '';
}
addEventListener(
  'pointerdown',
  (e) => {
    // (os toques que o próprio controle fabrica para apertar um botão passam direto)
    if (!(TV || TX) || !e.isTrusted) return;
    const t = e.target;
    // no modo TV a tela inteira é o controle: quem joga está olhando para a TV, não para os botões.
    // Só o campo de texto e o botão de sair do modo TV continuam de toque direto.
    if (t.closest && t.closest('input,[data-direto]')) return;
    e.preventDefault();
    e.stopPropagation();
    const g = $('game').getBoundingClientRect(),
      x = e.clientX - g.left,
      y = e.clientY - g.top;
    if (x < g.width * 0.5) {
      if (dedo) return;
      dedo = { id: e.pointerId, x, y, d: '' };
      stk.style.left = x + 'px';
      stk.style.top = y + 'px';
      stk.firstChild.style.translate = '';
      stk.className = 'on';
    } else {
      onda.style.left = x + 'px';
      onda.style.top = y + 'px';
      onda.className = '';
      void onda.offsetWidth;
      onda.className = 'on';
      ctl('a', 1);
      setTimeout(() => ctl('a', 0), 70);
    }
  },
  true,
);
addEventListener(
  'pointermove',
  (e) => {
    if (!dedo || e.pointerId != dedo.id) return;
    const g = $('game').getBoundingClientRect();
    let dx = e.clientX - g.left - dedo.x,
      dy = e.clientY - g.top - dedo.y;
    // o centro acompanha o dedo que foi longe, para inverter o lado sem esticar
    const m = Math.hypot(dx, dy);
    if (m > 64) {
      dedo.x += (dx / m) * (m - 64);
      dedo.y += (dy / m) * (m - 64);
      dx = (dx / m) * 64;
      dy = (dy / m) * 64;
      stk.style.left = dedo.x + 'px';
      stk.style.top = dedo.y + 'px';
    }
    stk.firstChild.style.translate = `${dx * 0.6}px ${dy * 0.6}px`;
    const d = direcao(dx, dy);
    if (d != dedo.d) {
      if (dedo.d) ctl(dedo.d, 0);
      dedo.d = d;
      if (d) ctl(d, 1);
    }
  },
  true,
);
const largaDedo = (e) => {
  if (!dedo || e.pointerId != dedo.id) return;
  if (dedo.d) ctl(dedo.d, 0);
  dedo = null;
  stk.className = '';
};
addEventListener('pointerup', largaDedo, true);
// o toque que caiu em cima de um botão não vale como clique no modo TV (o teclado continua valendo)
addEventListener(
  'click',
  (e) => {
    if (!(TV || TX) || !e.isTrusted || !e.pointerType) return;
    if (e.target.closest && e.target.closest('input,[data-direto]')) return;
    e.preventDefault();
    e.stopPropagation();
  },
  true,
);
// a tela cheia só pode ser pedida num toque: com o modo TV já ligado de outra vez, pede no primeiro
addEventListener(
  'pointerup',
  () => {
    if ((TV || TX) && !tvTentou) {
      tvTentou = 1;
      tvTela();
    }
  },
  true,
);
addEventListener('pointercancel', largaDedo, true);
addEventListener('blur', () => {
  soltaTudo();
  dedo = null;
  stk.className = '';
});

/* tela cheia deitada, sem deixar o celular dormir */
async function tvTela() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {}
  try {
    await screen.orientation.lock('landscape');
  } catch {}
  try {
    travaTela = await navigator.wakeLock.request('screen');
  } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (TV && document.visibilityState == 'visible' && navigator.wakeLock)
    navigator.wakeLock
      .request('screen')
      .then((w) => (travaTela = w))
      .catch(() => {});
});
function tvLiga(on) {
  TV = !!on;
  document.body.classList.toggle('tv', TV);
  tvTentou = 1;
  if (TV) tvTela();
  else {
    soltaTudo();
    dedo = null;
    stk.className = '';
    try {
      screen.orientation.unlock();
    } catch {}
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (travaTela) travaTela.release().catch(() => {});
    travaTela = null;
    if (!navOn && fc) fc.classList.remove('foco');
  }
  tvRotulo();
  focoPadrao();
}
const tvRotulo = () => ($('btvt').textContent = TV ? 'Modo TV ligado' : 'Jogar na TV');
// saída sempre à mão, de toque direto
const tvx = document.createElement('button');
tvx.id = 'tvx';
tvx.dataset.direto = 1;
tvx.textContent = 'Sair do modo TV';
tvx.onclick = () => {
  tvLiga(false);
  toast('Modo TV desligado. Os botões da tela voltaram a valer.', 3600);
};
$('game').append(tvx);

// páginas de preparo, abertas pela tela inicial
const TVPG = () => [
  {
    cena: { capa: 1, t: 1050 },
    h: 'Jogar na TV',
    t:
      '<p>O jogo não tem botão de transmitir: quem liga o celular à TV é o app <b>Google Home</b>. Celular (Android 8 ou mais novo) e Chromecast no mesmo Wi-Fi.</p>' +
      '<ol class="pas"><li><span>No Google Home, abra <b>Favoritos</b> ou <b>Dispositivos</b>.</span></li><li><span><b>Segure o dedo</b> no bloco do seu Chromecast.</span></li><li><span>Toque em <b>Transmitir</b> e depois em <b>Transmitir tela</b>.</span></li><li><span>Volte para o jogo e ligue o modo TV.</span></li></ol>',
  },
  {
    cena: { sc: 'street', x: RUA.padaria, t: 480, d: 1, eu: -62 },
    h: 'O celular vira controle',
    t:
      '<ul class="ctl"><li><span class="ck"><i class="st"><b></b></i></span><span><b>Lado esquerdo</b>Deslize o dedo para os lados: anda. Nas conversas, para cima e para baixo: escolhe a resposta.</span></li>' +
      '<li><span class="ck"><i class="a">Ação</i></span><span><b>Lado direito</b>Um toque: age e confirma.</span></li>' +
      '<li><span class="ck"><i>Celular</i></span><span><b>Deslize para baixo</b>Na rua, abre o celular do jogo.</span></li></ul>' +
      '<p class="tecl">A tela inteira vira controle, para jogar olhando só para a TV. Para voltar ao normal: “Sair do modo TV”, no alto da tela.</p>',
  },
];
const tvEspelho = () => intro(() => tvLiga(!TV), 1, TVPG(), TV ? 'Desligar o modo TV' : 'Ligar o modo TV'),
  TVCON = () => [
    {
      cena: { capa: 1, t: 1050 },
      h: 'Jogar na TV',
      t:
        '<p>Toque em <b>Conectar à TV</b> e escolha a sua TV ou Chromecast. O jogo abre nela e o celular vira o controle.</p>' +
        '<p class="tecl">Celular e TV no mesmo Wi-Fi. O jogo continua de onde você parou, e o progresso fica salvo neste celular.</p>' +
        '<p class="tecl" id="tvsem" hidden>Este navegador não mostrou o botão de transmitir. Abra o jogo no Chrome do Android, ou use o outro jeito.</p>' +
        '<p><button class="lk" id="besp" data-direto="1">Outro jeito: espelhar a tela do celular</button></p>',
      pos() {
        $('besp').onclick = tvEspelho;
        // o toque neste botão precisa ser de verdade: é ele que autoriza o navegador a procurar as TVs
        $('isegue').dataset.direto = 1;
        castSDK().then((ok) => $('tvsem') && ($('tvsem').hidden = ok));
      },
    },
  ];
// A ligação direta pelo Chromecast ficou guardada como experiência (abre com ?cast=1): o caminho normal é espelhar a tela
$('btvt').onclick = () =>
  TV || !/[?&]cast=1/.test(location.search) ? tvEspelho() : intro(txConecta, 1, TVCON(), 'Conectar à TV');
tvRotulo();

/* o foco acompanha as telas que abrem e fecham */
{
  let fila = 0;
  const ve = () => {
      if (fila) return;
      fila = requestAnimationFrame(() => {
        fila = 0;
        focoPadrao();
      });
    },
    mo = new MutationObserver((rs) => {
      // tela nova ou respostas recém-liberadas: um instante antes de aceitar a confirmação,
      // para um toque repetido não responder sem querer
      for (const m of rs)
        if (
          (m.type == 'childList' && (m.target.id == 'box' || m.target.id == 'itx')) ||
          (m.type == 'attributes' && m.target.classList.contains('ops'))
        )
          fcEspera = performance.now() + 380;
      ve();
    });
  mo.observe($('box'), {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'disabled', 'hidden'],
  });
  for (const k of ['ov', 'title', 'intro', 'cont', 'novo', 'livre', 'ivolta', 'inm', 'esc'])
    mo.observe($(k), { attributes: true, attributeFilter: ['hidden', 'class'] });
  mo.observe($('itx'), { childList: true });
  ve();
}
// tocar com o dedo num botão esconde o destaque de teclado (no modo TV ele fica)
addEventListener('pointerdown', (e) => {
  if (!e.isTrusted || TV || !navOn) return;
  navOn = false;
  if (fc) fc.classList.remove('foco');
});
