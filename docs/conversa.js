// Cena grande das conversas: quem fala, onde está e, no online, a janela de vídeo.
'use strict';
let local = '',
  cenaT = 0;
function fundo(g, w, h, k, tp) {
  const L = LOOK[k],
    o = (x, y, ww, hh, r, f) => R(g, x, y, ww, hh, r, f);
  const gr = (a, b) => {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  };
  const jan = (x, y, ww, hh, fr) => {
    const s = sky(S.t);
    o(x - 5, y - 5, ww + 10, hh + 10, 5, fr);
    const q = g.createLinearGradient(0, y, 0, y + hh);
    q.addColorStop(0, s[0]);
    q.addColorStop(1, s[1]);
    g.fillStyle = q;
    g.fillRect(x, y, ww, hh);
    g.fillStyle = fr;
    g.fillRect(x + ww / 2 - 2, y, 4, hh);
    g.fillRect(x, y + hh / 2 - 2, ww, 4);
  };
  const vaso = (x, y, s) => {
    for (const a of [-1, -0.5, 0, 0.5, 1]) {
      g.save();
      g.translate(x, y - 16 * s);
      g.rotate(a * 0.8);
      O(g, 0, -20 * s, 7 * s, a > 0 ? '#2f7d5b' : '#3f9a6b', 21 * s);
      g.restore();
    }
    o(x - 13 * s, y - 20 * s, 26 * s, 24 * s, [2, 2, 7, 7], '#c8553d');
  };
  if (tp == 'caps') {
    gr('#f8cf74', '#efb649');
    const cs = ['#d8432f', '#0f6b68', '#fff6e6', '#c2417a', '#3c6fb0'];
    Pt(g, 0, ['M', 0, 10, 'Q', w / 2, 34, w, 8], '#5b3a2e', 1.4);
    for (let i = 0; i < Math.ceil(w / 24); i++) {
      const u = (i + 0.5) / (w / 24),
        y = 10 * (1 - u) * (1 - u) + 68 * u * (1 - u) + 8 * u * u;
      Pt(g, cs[i % 5], [
        'M',
        i * 24 + 3,
        y,
        'L',
        i * 24 + 21,
        y,
        'L',
        i * 24 + 21,
        y + 17,
        'L',
        i * 24 + 12,
        y + 11,
        'L',
        i * 24 + 3,
        y + 17,
        'Z',
      ]);
    }
    jan(w * 0.08, h * 0.32, w * 0.16, h * 0.36, '#fff6e6');
    vaso(w * 0.88, h * 1.02, 1.5);
    o(w / 2 - h * 0.52, h * 0.5, h * 1.04, h * 0.8, h * 0.2, '#a8326a');
    o(w / 2 - h * 0.46, h * 0.55, h * 0.92, h * 0.8, h * 0.17, '#c2417a');
  } else if (tp == 'visita') {
    gr('#a9d6d0', '#86bdb8');
    jan(w * 0.07, h * 0.16, w * 0.2, h * 0.44, '#fff6e6');
    for (const d of [0, 1])
      Pt(g, '#f2dfe6cc', [
        'M',
        w * 0.05 + d * w * 0.24,
        h * 0.1,
        'Q',
        w * (0.09 + d * 0.13),
        h * 0.4,
        w * 0.05 + d * w * 0.24,
        h * 0.68,
        'L',
        w * (0.13 + d * 0.08),
        h * 0.1,
        'Z',
      ]);
    for (let i = 0; i < 3; i++) {
      o(w * 0.76 + (i % 2) * 34, h * 0.12 + i * 30, 28, 24, 2, '#7b4a2f');
      o(w * 0.76 + (i % 2) * 34 + 3, h * 0.12 + i * 30 + 3, 22, 18, 1, '#fff6e6');
      O(g, w * 0.76 + (i % 2) * 34 + 14, h * 0.12 + i * 30 + 12, 5, ['#c2417a', '#f6b93b', '#0f6b68'][i]);
    }
  } else if (tp == 'on') {
    if (k == 'bia') {
      gr('#dfe8ea', '#b9cdd1');
      for (let i = 0; i < 3; i++) o(w * 0.05, h * (0.24 + i * 0.22), w * 0.22, 5, 1, '#8a6d55');
      for (let i = 0; i < 12; i++)
        o(
          w * 0.06 + (i % 6) * 10,
          h * (0.24 + ((i / 6) | 0) * 0.22) - 22 + ((i * 5) % 7),
          8,
          22 - ((i * 5) % 7),
          1,
          ['#d8432f', '#3c6fb0', '#f6b93b', '#7a9a86', '#fff', '#c2417a'][i % 6],
        );
      o(w * 0.76, h * 0.42, w * 0.2, h * 0.3, 4, '#2b2b31');
      o(w * 0.775, h * 0.45, w * 0.17, h * 0.23, 2, '#6fa3d6');
      for (let i = 0; i < 4; i++) o(w * 0.785, h * 0.48 + i * 8, w * (0.12 - i * 0.02), 3, 1, '#ffffffaa');
    } else if (k == 'marcos') {
      gr('#e8dcc6', '#cdb997');
      for (let i = 0; i < w / 22; i++)
        for (let j = 0; j < 4; j++) o(i * 22 + 1, h * 0.45 + j * 22, 20, 20, 1, (i + j) % 2 ? '#f3ead8' : '#a9c4c4');
      jan(w * 0.06, h * 0.1, w * 0.2, h * 0.27, '#7b4a2f');
      o(w * 0.72, h * 0.1, w * 0.25, h * 0.27, 3, '#7b4a2f');
      Ln(g, 2, '#5b3a2e', w * 0.845, h * 0.11, w * 0.845, h * 0.36);
    } else if (k == 'caio') {
      // quarto que virou estúdio: espuma na parede, luzinhas e a guitarra pendurada
      gr('#3d3654', '#28243a');
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          o(w * 0.05 + i * 21, h * 0.14 + j * 21, 19, 19, 2, (i + j) % 2 ? '#4a4266' : '#332d49');
          O(g, w * 0.05 + i * 21 + 9.5, h * 0.14 + j * 21 + 9.5, 4, '#00000022');
        }
      Pt(g, 0, ['M', 0, 12, 'Q', w * 0.5, 34, w, 10], '#17141f', 1.2);
      for (let i = 0; i < 12; i++) {
        const u = (i + 0.5) / 12;
        O(
          g,
          w * u,
          12 * (1 - u) * (1 - u) + 68 * u * (1 - u) + 10 * u * u + 3,
          3,
          ['#ffd98a', '#ff8a6d', '#8fe3d8'][i % 3],
        );
      }
      const gx = w * 0.85,
        gy = h * 0.34;
      Ln(g, 5.5, '#8a5a36', gx, gy - 50, gx, gy + 8);
      o(gx - 6, gy - 64, 12, 15, 3, '#1c1820');
      O(g, gx, gy + 8, 13, '#d8432f', 12);
      O(g, gx, gy + 26, 19, '#d8432f', 20);
      O(g, gx + 3, gy + 26, 8, '#fff6e6', 11);
      for (const d of [-1.6, 0, 1.6]) Ln(g, 0.7, '#e8e4dc', gx + d, gy - 50, gx + d, gy + 34);
      o(gx - 3, gy - 70, 6, 5, 1, '#c9ced4');
    } else if (k == 'helo') {
      // sala arrumada: o relógio da despedida na parede, marcando oito horas
      gr('#ece4d2', '#d3c8ae');
      jan(w * 0.72, h * 0.14, w * 0.2, h * 0.32, '#fff6e6');
      for (const d of [0, 1])
        Pt(g, '#b5527acc', [
          'M',
          w * (0.7 + d * 0.24),
          h * 0.1,
          'Q',
          w * (0.74 + d * 0.16),
          h * 0.32,
          w * (0.7 + d * 0.24),
          h * 0.54,
          'L',
          w * (0.76 + d * 0.12),
          h * 0.1,
          'Z',
        ]);
      const rx = w * 0.16,
        ry = h * 0.3;
      O(g, rx, ry, 24, '#7b4a2f');
      O(g, rx, ry, 20, '#fff6e6');
      for (let i = 0; i < 12; i++)
        O(g, rx + Math.sin(i * 0.5236) * 16, ry - Math.cos(i * 0.5236) * 16, i % 3 ? 0.9 : 1.8, '#5b3a2e');
      Ln(g, 2.4, '#2b2320', rx, ry, rx - 9, ry + 5.2);
      Ln(g, 1.6, '#2b2320', rx, ry, rx, ry - 14);
      O(g, rx, ry, 2, '#d8432f');
      o(w * 0.06, h * 0.62, w * 0.24, 5, 1, '#8a6d55');
      for (let i = 0; i < 6; i++)
        o(
          w * 0.07 + i * 9,
          h * 0.62 - 20 + ((i * 5) % 6),
          7,
          20 - ((i * 5) % 6),
          1,
          ['#3c6fb0', '#c2417a', '#f6b93b', '#2f7d5b'][i % 4],
        );
    } else {
      gr('#f3dfe2', '#d9b3bd');
      for (let i = 0; i < 4; i++) {
        Ln(g, 1.2, '#7b4a2f', w * 0.1 + i * 17, 0, w * 0.1 + i * 17, 24 + (i % 2) * 14);
        g.save();
        g.translate(w * 0.1 + i * 17, 32 + (i % 2) * 14);
        g.rotate(Math.sin(cenaT + i) * 0.2);
        Pt(g, ['#f6b93b', '#7fb8b0', '#fff', '#d8432f'][i], [
          'M',
          0,
          -8,
          'L',
          3,
          -2,
          'L',
          9,
          -2,
          'L',
          4,
          2,
          'L',
          6,
          8,
          'L',
          0,
          4,
          'L',
          -6,
          8,
          'L',
          -4,
          2,
          'L',
          -9,
          -2,
          'L',
          -3,
          -2,
          'Z',
        ]);
        g.restore();
      }
      for (let i = 0; i < 7; i++) o(w * 0.72 + i * 13, h * 0.5, 5, h * 0.6, 2, '#fff');
      o(w * 0.7, h * 0.47, w * 0.32, 8, 3, '#fff');
    }
  } else if (tp == 'boteco') {
    // parede verde-clara, azulejo até meia altura, garrafas na prateleira e a placa do fiado
    gr('#d6e8d8', '#bcd3c0');
    const ay = h * 0.58;
    o(0, ay, w, h, 0, '#f3ead8');
    for (let i = 0; i <= w / 22; i++) Ln(g, 1, '#00000014', i * 22, ay, i * 22, h);
    for (let j = 0; j < 6; j++) Ln(g, 1, '#00000014', 0, ay + j * 22, w, ay + j * 22);
    o(0, ay - 5, w, 6, 0, '#2f7d5b');
    o(w * 0.05, h * 0.34, w * 0.3, 5, 1, '#5b3a2e');
    for (let i = 0; i < 8; i++)
      o(
        w * 0.06 + i * 12,
        h * 0.34 - 26 + (i % 3) * 3,
        8,
        26 - (i % 3) * 3,
        [3, 3, 1, 1],
        ['#2f7d5b', '#8a4b1f', '#c9ced4', '#b5523a'][i % 4],
      );
    o(w * 0.64, h * 0.16, w * 0.32, 28, 3, '#fff6e6');
    g.fillStyle = '#d8432f';
    g.font = '700 12px "Baloo 2",sans-serif';
    g.textAlign = 'center';
    g.fillText('Fiado só amanhã', w * 0.8, h * 0.16 + 19);
  } else if (tp == 'cafe') {
    gr('#efe4d2', '#d6bd9c');
    for (let i = 0; i < 2; i++) {
      o(0, h * (0.3 + i * 0.28), w, 5, 0, '#7b4a2f');
      for (let j = 0; j < w / 26; j++)
        o(j * 26 + 6, h * (0.3 + i * 0.28) - 15, 14, 15, [2, 2, 6, 6], ['#7a9a86', '#f3ede2', '#a5573a'][(i + j) % 3]);
    }
  } else if (tp == 'discos') {
    gr('#3d6f78', '#2c515a');
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < w / 52; i++) {
        o(i * 52 + 8, 14 + j * 58, 44, 44, 2, ['#d8432f', '#f6b93b', '#c2417a', '#efe6d4', '#0f6b68'][(i + j * 2) % 5]);
        vinil(i * 52 + 30, 36 + j * 58, 14, '#efe6d4', i);
      }
  } else if (tp == 'bar') {
    gr('#4a2f3c', '#2a1c26');
    for (let j = 0; j < h / 15; j++)
      for (let i = 0; i < w / 32 + 1; i++)
        if ((i * 7 + j * 5) % 3 == 0) o(i * 32 - (j % 2) * 16, j * 15, 29, 12, 1, '#ffffff0c');
    const q = g.createRadialGradient(w / 2, h * 0.4, 5, w / 2, h * 0.4, w * 0.5);
    q.addColorStop(0, '#ff6a4d66');
    q.addColorStop(1, '#ff6a4d00');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  } else {
    gr(cla(L.bg, 0.16), esc2(L.bg, 0.12));
    O(g, w * 0.78, h * 0.3, h * 0.5, '#ffffff1f');
    O(g, w * 0.16, h * 0.85, h * 0.42, '#ffffff16');
  }
}
function cenaConversa(m, k, mood, ef) {
  const t0 = performance.now(),
    ROT = {
      bom: ['Abriu espaço', '#0f6b68', '#fff'],
      meh: ['Seguiu a conversa', '#fff6e6', '#2b2320'],
      ruim: ['Fechou um pouco', '#6b5a4d', '#fff'],
    }[ef];
  if (ef == 'ruim' && !calm)
    m.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-7px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-3px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 340 },
    );
  const w = m.clientWidth,
    h = m.clientHeight,
    d = Math.min(2.5, devicePixelRatio || 1);
  m.width = w * d;
  m.height = h * d;
  const g = m.getContext('2d'),
    tp = local || (S.sc == 'street' ? 'rua' : S.sc),
    e = { fala: true, mood };
  let md = mood,
    bg = null;
  const est = document.createElement('canvas');
  est.width = m.width;
  est.height = m.height;
  const eg = est.getContext('2d');
  eg.scale(d, d);
  fundo(eg, w, h, k, tp);
  const f = () => {
    if (!m.isConnected) return;
    cenaT = T;
    md += (e.mood - md) * 0.12;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(est, 0, 0);
    g.scale(d, d);
    const s = Math.min(h / 206, w / 205);
    g.save();
    g.translate(w / 2 - 120 * s, h - 204 * s);
    g.scale(s, s);
    busto(g, k, md, { fala: e.fala && !calm, badge: k == 'teo' && S.sc == 'caps' });
    g.restore();
    if (tp == 'on') {
      const q = g.createLinearGradient(0, 0, 0, 40);
      q.addColorStop(0, '#10161acc');
      q.addColorStop(1, '#10161a00');
      g.fillStyle = q;
      g.fillRect(0, 0, w, 40);
      O(g, 16, 17, 4, '#ff5a48');
      g.fillStyle = '#fff';
      g.font = '700 13px Nunito,sans-serif';
      g.textAlign = 'left';
      g.fillText('Sessão online, ' + hm(S.t), 26, 21.5);
      const pw = 78,
        ph = 60,
        px = w - pw - 10,
        py = h - ph - 10;
      g.save();
      g.beginPath();
      g.roundRect(px, py, pw, ph, 9);
      g.clip();
      g.fillStyle = '#e08a68';
      g.fillRect(px, py, pw, ph);
      const z = ph / 190;
      g.translate(px + pw / 2 - 120 * z, py + 1);
      g.scale(z, z);
      busto(g, 'casa', 0.5, { fone: 1, t: T + 3 });
      g.restore();
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(px, py, pw, ph, 9);
      g.stroke();
    }
    if (ROT) {
      const t = (performance.now() - t0) / 1e3,
        z = Math.min(1, t / 0.28),
        zz = z * (2 - z);
      if (ef == 'bom' && !calm)
        for (let i = 0; i < 10; i++) {
          const u = (t * 0.55 + i / 10) % 1,
            a = (1 - u) * Math.min(1, t * 3) * Math.max(0, 1 - t / 2.6);
          if (a <= 0) continue;
          g.globalAlpha = a;
          estrela(
            g,
            w * (0.08 + 0.84 * (((i * 37) % 10) / 10)),
            h * (0.96 - u * 0.86),
            5 + ((i * 7) % 4),
            i % 2 ? '#ffd84a' : '#fff6d8',
            t * 2 + i,
          );
        }
      g.globalAlpha = zz;
      g.font = '800 14px Nunito,sans-serif';
      const tw = g.measureText(ROT[0]).width + 24;
      g.save();
      g.translate(12 + tw / 2, tp == 'on' ? 54 : 24);
      g.scale(0.7 + 0.3 * zz, 0.7 + 0.3 * zz);
      g.fillStyle = '#00000033';
      g.beginPath();
      g.roundRect(-tw / 2, -11, tw, 27, 13);
      g.fill();
      g.fillStyle = ROT[1];
      g.beginPath();
      g.roundRect(-tw / 2, -14, tw, 27, 13);
      g.fill();
      g.fillStyle = ROT[2];
      g.textAlign = 'center';
      g.fillText(ROT[0], 0, 4.5);
      g.restore();
      g.globalAlpha = 1;
    }
    requestAnimationFrame(f);
  };
  f();
  return e;
}
// texto que aparece letra a letra, com a voz de cada personagem
function digita(p, k, fim) {
  const L = LOOK[k],
    sp = [];
  const anda = (n) => {
    for (const f of [...n.childNodes])
      if (f.nodeType == 3) {
        const fr = document.createDocumentFragment();
        for (const pal of f.data.split(/(\s+)/)) {
          if (/^\s*$/.test(pal)) {
            fr.append(pal);
            continue;
          }
          const wd = document.createElement('span');
          wd.style.whiteSpace = 'nowrap';
          for (const ch of pal) {
            const e = document.createElement('span');
            e.textContent = ch;
            e.style.opacity = 0;
            wd.append(e);
            sp.push(e);
          }
          fr.append(wd);
        }
        f.replaceWith(fr);
      } else anda(f);
  };
  const cheio = p.textContent;
  p.setAttribute('aria-label', cheio);
  if (calm) {
    fim();
    return () => {};
  }
  anda(p);
  let i = 0,
    ac = 0,
    last = performance.now(),
    ok = false;
  const tudo = () => {
    if (ok) return;
    ok = true;
    for (const e of sp) e.style.opacity = 1;
    fim();
  };
  const f = (t) => {
    if (ok) return;
    if (!p.isConnected) return;
    ac += Math.min(60, t - last) * 0.052;
    last = t;
    while (ac > 1 && i < sp.length) {
      ac--;
      const e = sp[i++];
      e.style.opacity = 1;
      if (/[.!?…]/.test(e.textContent)) ac -= 7;
      else if (e.textContent == ',') ac -= 3;
      if (i % 3 == 1 && /\p{L}/u.test(e.textContent))
        snd((L.tom || 150) * (0.92 + Math.random() * 0.16), 0.055, 'triangle', 0.035);
    }
    if (i >= sp.length) return tudo();
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  return tudo;
}
