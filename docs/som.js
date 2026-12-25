// Trilha original, toda de rock, tocada nota a nota com Web Audio.
'use strict';
const Som = (() => {
  let x,
    mg,
    fg,
    ds,
    cr,
    nz,
    rv,
    cur = '',
    nx = 0,
    st = 0,
    vol = 0.7,
    prox = 1,
    fxOn = true,
    mot,
    mg2,
    af,
    ag,
    ak = '',
    av = 0;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  // mesa: seco + reverb + guitarra (distorção, caixa e duas pistas abertas no estéreo)
  function mesa(X) {
    x = X;
    mg = x.createGain();
    mg.gain.value = vol;
    const cp = x.createDynamicsCompressor();
    cp.threshold.value = -16;
    cp.ratio.value = 3.5;
    cp.attack.value = 0.006;
    cp.release.value = 0.18;
    mg.connect(cp).connect(x.destination);
    const n = (x.sampleRate * 1.7) | 0,
      ir = x.createBuffer(2, n, x.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const e = (1 - i / n) ** 3.2;
        lp += (Math.random() * 2 - 1 - lp) * (0.55 - (0.4 * i) / n);
        d[i] = lp * e;
      }
    }
    const cv = x.createConvolver();
    cv.buffer = ir;
    rv = x.createGain();
    rv.gain.value = 0.55;
    rv.connect(cv).connect(mg);
    const wc = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) {
      const a = i / 1024 - 1;
      wc[i] = Math.tanh(a * 7 + 0.12) - Math.tanh(0.12);
    }
    ds = [-1, 1].map((l) => {
      const w = x.createWaveShaper();
      w.curve = wc;
      w.oversample = '2x';
      const hp = x.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 85;
      const md = x.createBiquadFilter();
      md.type = 'peaking';
      md.frequency.value = l < 0 ? 700 : 950;
      md.gain.value = 4;
      md.Q.value = 0.8;
      const lp = x.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = l < 0 ? 3300 : 3900;
      lp.Q.value = 0.6;
      const g = x.createGain();
      g.gain.value = 0.185;
      const p = pan(l * 0.65);
      w.connect(hp).connect(md).connect(lp).connect(g).connect(p);
      p.connect(mg);
      const sd = x.createGain();
      sd.gain.value = 0.16;
      p.connect(sd).connect(rv);
      return w;
    });
    // segunda guitarra: quase limpa, só com uma mordida de válvula, para dedilhados e batidas
    const wl = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) wl[i] = Math.tanh((i / 1024 - 1) * 2.6);
    cr = [-1, 1].map((l) => {
      const w = x.createWaveShaper();
      w.curve = wl;
      w.oversample = '2x';
      const hp = x.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 110;
      const md = x.createBiquadFilter();
      md.type = 'peaking';
      md.frequency.value = l < 0 ? 1800 : 2400;
      md.gain.value = 3;
      md.Q.value = 0.9;
      const lp = x.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5200;
      lp.Q.value = 0.5;
      const g = x.createGain();
      g.gain.value = 0.17;
      const p = pan(l * 0.5);
      w.connect(hp).connect(md).connect(lp).connect(g).connect(p);
      p.connect(mg);
      const sd = x.createGain();
      sd.gain.value = 0.3;
      p.connect(sd).connect(rv);
      return w;
    });
    nz = x.createBuffer(1, x.sampleRate * 0.5, x.sampleRate);
    const d = nz.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function pan(v) {
    if (!x.createStereoPanner) return x.createGain();
    const p = x.createStereoPanner();
    p.pan.value = v;
    return p;
  }
  function ctx() {
    if (!x) {
      mesa(new (window.AudioContext || webkitAudioContext)());
      fg = x.createGain();
      fg.gain.value = fxOn ? 1 : 0;
      fg.connect(x.destination);
      mot = x.createOscillator();
      mot.type = 'triangle';
      mg2 = x.createGain();
      mg2.gain.value = 0;
      mot.connect(mg2).connect(fg);
      mot.start();
      // som de ambiente: ruído filtrado que vira mar, vento ou o chiado do fogão
      const nb = x.createBuffer(1, x.sampleRate * 3, x.sampleRate),
        nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const as = x.createBufferSource();
      as.buffer = nb;
      as.loop = true;
      af = x.createBiquadFilter();
      af.type = 'lowpass';
      af.frequency.value = 600;
      ag = x.createGain();
      ag.gain.value = 0;
      as.connect(af).connect(ag).connect(fg);
      as.start();
      setInterval(tick, 50);
    }
    if (x.state != 'running') x.resume();
    return x;
  }
  function env(t, d, v, out, send = 0, at = 0.008) {
    const g = x.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + at);
    g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(d, at + 0.02));
    g.connect(out || mg);
    if (send) {
      const q = x.createGain();
      q.gain.value = send;
      g.connect(q).connect(rv);
    }
    return g;
  }
  function osc(ty, f, t, d, g, f2, det = 0) {
    const o = x.createOscillator();
    o.type = ty;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = det;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    o.connect(g);
    o.start(t);
    o.stop(t + d + 0.03);
    return o;
  }
  function rui(t, d, v, ty, fq, q = 0.7, send = 0, out = 0) {
    const s = x.createBufferSource(),
      f = x.createBiquadFilter();
    s.buffer = nz;
    f.type = ty;
    f.frequency.value = fq;
    f.Q.value = q;
    s.connect(f).connect(env(t, d, v, out, send, 0.002));
    s.start(t, Math.random() * 0.2);
    s.stop(t + d + 0.02);
  }
  const hu = () => 0.86 + Math.random() * 0.28;
  const V = {
    // piano elétrico: fundamental, sino curto e leve trêmulo
    ep(m, t, d, v) {
      v *= hu();
      const p = pan((((m * 7) % 9) - 4) / 12);
      p.connect(mg);
      const g = env(t, d, v * 0.15, p, 0.35);
      osc('sine', hz(m), t, d, g);
      osc('sine', hz(m), t, d, g, 0, 5);
      const h = env(t, Math.min(0.5, d * 0.4), v * 0.035, p, 0.3);
      osc('sine', hz(m) * 4, t, 0.5, h);
      osc('triangle', hz(m + 12), t, 0.5, h);
    },
    // violão: corda dedilhada
    ac(m, t, d, v) {
      v *= hu();
      const p = pan((((m * 5) % 9) - 4) / 11);
      p.connect(mg);
      const f = x.createBiquadFilter();
      f.type = 'lowpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(3400 * v + 700, t);
      f.frequency.exponentialRampToValueAtTime(420, t + d * 0.8);
      const g = env(t, d, v * 0.115, p, 0.28, 0.004);
      f.connect(g);
      for (const k of [-4, 4]) {
        const o = x.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz(m);
        o.detune.value = k;
        o.connect(f);
        o.start(t);
        o.stop(t + d + 0.03);
      }
      rui(t, 0.018, 0.03 * v, 'bandpass', 2600, 1.4);
    },
    // guitarra limpa: nota palhetada, com brilho que fecha rápido
    cg(m, t, d, v) {
      v *= hu();
      const f = x.createBiquadFilter();
      f.type = 'lowpass';
      f.Q.value = 1.6;
      f.frequency.setValueAtTime(4200 * Math.min(1, v) + 900, t);
      f.frequency.exponentialRampToValueAtTime(700, t + d * 0.9);
      const g = env(t, d, v * 0.5, cr[m % 2], 0, 0.003);
      f.connect(g);
      for (const k of [-5, 5]) {
        const o = x.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz(m);
        o.detune.value = k;
        o.connect(f);
        o.start(t);
        o.stop(t + d + 0.03);
      }
      rui(t, 0.012, 0.02 * v, 'bandpass', 3200, 1.4);
    },
    // abafada com a mão: tônica e quinta, curtinha e grave
    pm(m, t, d, v) {
      ds.forEach((w, i) => {
        const f = x.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(1500, t);
        f.frequency.exponentialRampToValueAtTime(380, t + d);
        const g = env(t, d, v * 0.34 * hu(), w, 0, 0.003);
        f.connect(g);
        for (const k of [0, 7]) {
          const o = x.createOscillator();
          o.type = 'sawtooth';
          o.frequency.value = hz(m + k);
          o.detune.value = i ? 5 : -5;
          o.connect(f);
          o.start(t);
          o.stop(t + d + 0.03);
        }
      });
    },
    // duas cordas do blues: tônica com a quinta, a sexta ou a sétima
    bg(m, iv, t, d, v) {
      cr.forEach((w, i) => {
        const g = env(t, d, v * 0.42 * hu(), w, 0, 0.004);
        for (const k of [0, iv]) osc('sawtooth', hz(m + k), t, d, g, 0, i ? 5 : -5);
      });
    },
    // guitarra base: quinta e oitava, tocada duas vezes
    gt(m, t, d, v) {
      ds.forEach((w, i) => {
        const a = t + (i ? 0.011 * Math.random() : 0),
          g = env(a, d, v * 0.3 * hu(), w, 0, 0.004);
        for (const k of [0, 7, 12]) osc('sawtooth', hz(m + k), a, d, g, 0, (i ? 6 : -5) + Math.random() * 4);
      });
    },
    // solo, com vibrato
    ld(m, t, d, v) {
      d *= 1.35;
      const g = env(t, d, v * 0.26, ds[1], 0, 0.012),
        g2 = env(t, d, v * 0.16, ds[0], 0, 0.012);
      const o = osc('sawtooth', hz(m), t, d, g);
      o.connect(g2);
      const l = x.createOscillator(),
        lg = x.createGain();
      l.frequency.value = 5.6;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(16, t + d * 0.6);
      l.connect(lg).connect(o.detune);
      l.start(t);
      l.stop(t + d);
    },
    pd(m, t, d, v) {
      const g = x.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v * 0.04, t + d * 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      g.connect(mg);
      g.connect(rv);
      osc('triangle', hz(m), t, d, g, 0, -6);
      osc('triangle', hz(m), t, d, g, 0, 7);
    },
    bs(m, t, d, v) {
      const f = x.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(900, t);
      f.frequency.exponentialRampToValueAtTime(260, t + d);
      const g = env(t, d, v * 0.27, 0, 0, 0.006);
      f.connect(g);
      const o = x.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz(m);
      o.connect(f);
      o.start(t);
      o.stop(t + d + 0.03);
      osc('sine', hz(m), t, d, env(t, d, v * 0.16));
    },
  };
  const D = {
    k(t, v) {
      osc('sine', 150, t, 0.24, env(t, 0.24, 0.6 * v, 0, 0, 0.002), 46);
      rui(t, 0.012, 0.12 * v, 'highpass', 2500);
    },
    s(t, v) {
      v *= hu();
      rui(t, 0.17, 0.2 * v, 'highpass', 1500, 0.7, 0.22);
      rui(t, 0.09, 0.16 * v, 'bandpass', 420, 0.8);
      osc('triangle', 210, t, 0.1, env(t, 0.1, 0.17 * v, 0, 0.15, 0.002), 160);
    },
    h(t, v) {
      v *= hu();
      rui(t, 0.035, 0.055 * v, 'highpass', 8200);
    },
    o(t, v) {
      rui(t, 0.5, 0.06 * v, 'highpass', 6500, 0.7, 0.2);
    },
  };
  const PM = [0, 3, 5, 7, 10, 12, 15, 17],
    PJ = [0, 2, 4, 7, 9, 12, 14, 16];
  // b: andamento, c: acordes por compasso, i/s: instrumento e desenho, ba: baixo, dr: bateria, l: melodia
  const TR = {
    // Os lugares: cada um com seu jeito de rock. A é a estrofe, B é o refrão, e `f` dá a ordem das partes.
    casa: {
      n: 'Fim de tarde',
      b: 76,
      f: 'ABAB',
      c: [
        [57, 60, 64, 69],
        [53, 57, 60, 65],
        [48, 55, 60, 64],
        [55, 59, 62, 67],
      ],
      A: {
        g: [['cg', '0.1.2.3.2.1.2.1.']],
        ba: 'x.........x.....',
        dr: { k: 'x.........x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.42,
      },
      B: {
        g: [
          ['cg', '0.1.2.3.2.1.2.1.'],
          ['gt', 'x.........x.....', 0.55],
        ],
        ba: 'x.x.x.x.x.x.x.x.',
        dr: { k: 'x.....x.x.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.6,
        l: 1,
        cr: 1,
        vira: 1,
      },
      l: { i: 'ld', r: 69, p: PM, v: 0.5, s: '....3...2...1...................4...3.1...0.....................' },
    },
    rua: {
      n: 'Calçada',
      b: 112,
      f: 'ABAB',
      c: [
        [50, 54, 57, 62],
        [55, 59, 62, 67],
        [59, 62, 66, 71],
        [57, 61, 64, 69],
      ],
      A: {
        g: [['pm', 'x.x.x.x.x.x.X.x.']],
        ba: 'x.x.x.x.x.x.x.x.',
        dr: { k: 'x.....x.x.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.62,
        vira: 1,
      },
      B: {
        g: [['gt', 'x..x..x...x.x...', 0.75]],
        ba: 'x..x..x.x..x..x.',
        dr: { k: 'x..x....x..x....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.7,
        l: 1,
        cr: 1,
        vira: 1,
      },
      l: { i: 'ld', r: 74, p: PJ, v: 0.55, s: '4..3..2.........1..2..4.........5..4..2.....1...0...............' },
    },
    caps: {
      n: 'Portas abertas',
      b: 100,
      f: 'ABAB',
      c: [
        [48, 55, 60, 64],
        [57, 60, 64, 69],
        [53, 57, 60, 65],
        [55, 59, 62, 67],
      ],
      A: {
        g: [['sm', 'd...d.u...u.d.u.']],
        ba: 'x.....x.x.....x.',
        dr: { k: 'x......xx.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.5,
      },
      B: {
        g: [
          ['sm', 'd.d.d.u.d.u.d.u.'],
          ['gt', 'x...............', 0.45],
        ],
        ba: 'x.x.x.x.x.x.x.x.',
        dr: { k: 'x......xx.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.58,
        l: 1,
        cr: 1,
        vira: 1,
      },
      l: { i: 'lc', r: 72, p: PJ, v: 0.7, s: '2...3...4...3...........1.2.....3...2...1.......0...............' },
    },
    cafe: {
      n: 'Xícara verde',
      b: 92,
      sh: 1,
      f: 'ABAB',
      c: [
        [52, 56, 59, 62],
        [57, 61, 64, 67],
        [52, 56, 59, 62],
        [59, 63, 66, 69],
      ],
      A: {
        g: [['bg', '5.5.6.6.5.5.6.6.']],
        ba: '0...2...3...2...',
        dr: { k: 'x.......x.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.45,
      },
      B: {
        g: [['bg', '5.5.6.6.7.7.6.6.']],
        ba: '0...1...2...3...',
        dr: { k: 'x.......x.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.5,
        l: 1,
        vira: 1,
      },
      l: { i: 'lc', r: 64, p: PM, v: 0.75, s: '..4...3.2...1.......0...2.......3...4...5...4.......2...1.......' },
    },
    padaria: {
      n: 'Pão das sete',
      b: 132,
      f: 'ABAB',
      c: [
        [55, 59, 62, 67],
        [52, 55, 59, 64],
        [48, 55, 60, 64],
        [50, 57, 62, 66],
      ],
      A: {
        g: [['cg', '0.2.1.2.0.3.1.2.']],
        ba: '0...2...0...2...',
        dr: { k: 'x.......x.......', s: '....X.......X...', h: 'x.xxx.xxx.xxx.xx' },
        dv: 0.42,
      },
      B: {
        g: [
          ['cg', '0.2.1.2.0.3.1.2.'],
          ['gt', '....x.......x...', 0.5],
        ],
        ba: '0...1...2...3...',
        dr: { k: 'x...x...x...x...', s: '....X.......X..x', h: 'x.xxx.xxx.xxx.xx' },
        dv: 0.5,
        l: 1,
        vira: 1,
      },
      l: {
        i: 'lc',
        r: 79,
        p: [-5, -2, 0, 2, 4, 5, 7, 9],
        v: 0.7,
        s: '..2.4.5.6.5.4.3...1.4.3.2.......2.3.4.6.7.6.4.2.3.1.0.2.........',
      },
    },
    parque: {
      n: 'Beira do lago',
      b: 84,
      f: 'ABAB',
      c: [
        [55, 59, 62, 67],
        [50, 54, 57, 62],
        [52, 55, 59, 64],
        [48, 52, 55, 60],
      ],
      A: {
        g: [['sa', 'd.....d.u...d.u.']],
        ba: 'x.......x.......',
        dr: { k: 'x.........x.....', s: '........x.......', h: '..x...x...x...x.' },
        dv: 0.36,
      },
      B: {
        g: [
          ['sa', 'd...d.u.d...d.u.'],
          ['cg', '0...2...3...2...', 0.8],
        ],
        ba: 'x.....x.x.....x.',
        dr: { k: 'x.........x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.42,
        l: 1,
      },
      l: { i: 'lc', r: 79, p: PJ, v: 0.7, s: '2.......1...0...........1.......2.......4...3.......2...........' },
    },
    sonho: {
      n: 'Sonho',
      b: 66,
      f: 'ABAB',
      c: [
        [50, 57, 62, 65],
        [46, 53, 58, 62],
        [53, 57, 60, 65],
        [48, 55, 60, 64],
      ],
      A: {
        g: [
          ['cg', '0.1.2.3.2.1.3.2.', 0.8],
          ['pd', 'x...............'],
        ],
        ba: 'x...............',
        dr: { k: 'x...............', h: '....x.......x...' },
        dv: 0.3,
      },
      B: {
        g: [
          ['cg', '0.1.2.3.2.1.3.2.', 0.8],
          ['pd', 'x...............'],
          ['gt', 'x...............', 0.35],
        ],
        ba: 'x.......x.......',
        dr: { k: 'x.........x.....', s: '........x.......', h: '....x.......x...' },
        dv: 0.36,
        l: 1,
      },
      l: { i: 'ld', r: 74, p: PM, v: 0.42, s: '....0.......3...........2.......4.......3.......1...............' },
    },
    r1: {
      n: 'Motor quieto',
      b: 138,
      rk: 1,
      c: [[40], [43], [45], [43]],
      i: 'gt',
      s: '0..00.0...0.0...',
      ba: 'x.x.x.x.x.x.x.x.',
      dr: { k: 'x..x..x.x..x....', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      dv: 1,
      l: { i: 'ld', r: 64, p: PM, s: '................................4...3.2.1.......3.2.1.0.........' },
    },
    r2: {
      n: 'Porão 77',
      b: 172,
      rk: 1,
      c: [[45], [50], [52], [50]],
      i: 'gt',
      s: '0.0.0.0.0.0.0.0.',
      ba: 'x.x.x.x.x.x.x.x.',
      dr: { k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x...x...x...x...' },
      dv: 1,
      l: { i: 'ld', r: 69, p: PM, s: '................5..4..3.4.......................3..2..1.0.......' },
    },
    r3: {
      n: 'Estrada azul',
      b: 112,
      rk: 1,
      c: [[45], [45], [50], [43]],
      i: 'gt',
      s: '0..0....0.0..0..',
      ba: 'x..x..x.x..x..x.',
      dr: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x..xx..xx..xx..x' },
      dv: 1,
      l: { i: 'ld', r: 69, p: PM, s: '0...1.2.3.......4...3...2.......5.....4.3.......2...1...0.......' },
    },
    r4: {
      n: 'Trovão de garagem',
      b: 96,
      rk: 1,
      c: [[40], [40], [46], [45]],
      i: 'gt',
      s: '0.....0.0...0...',
      ba: 'x.....x.x...x...',
      dr: { k: 'x.....x.x.......', s: '........x.......', h: 'x...x...x...x...' },
      dv: 1.1,
      l: { i: 'ld', r: 64, p: PM, s: '........3...4...........3.......5...4...3.......1...0...........' },
    },
  };
  // faixas em partes (estrofe e refrão): guitarras em camadas, baixo que anda e bateria com viradas
  function parte(t) {
    const s16 = 60 / t.b / 4,
      s = st % 16,
      c = t.c[(st >> 4) % t.c.length],
      p = t[t.f[(st >> 6) % t.f.length]],
      // no shuffle, a segunda colcheia de cada tempo atrasa
      at = nx + (t.sh ? (s % 4 == 2 ? s16 * 0.66 : s % 2 ? s16 * 0.33 : 0) : 0),
      raiz = 40 + ((c[0] - 40) % 12),
      menor = c[1] - c[0] == 3;
    for (const k in p.dr) {
      const h = p.dr[k][s];
      if (h == 'x' || h == 'X')
        D[k](at + Math.random() * 0.004, p.dv * (h == 'X' ? 1.25 : k == 'h' && s % 4 ? 0.7 : 1));
    }
    if (p.vira && (st >> 4) % 4 == 3 && s > 11) D.s(at, p.dv * (0.5 + s * 0.03));
    if (p.cr && st % 64 == 0) D.o(at, 1.3);
    const b = p.ba[s];
    if (b && b != '.')
      V.bs(
        36 + ((c[0] - 36) % 12) + (b == 'x' ? 0 : (menor ? [0, 3, 7, 10, 12] : [0, 4, 7, 9, 10])[b]),
        at,
        s16 * 3,
        0.7,
      );
    for (const [i, ds2, v = 1] of p.g) {
      const h = ds2[s];
      if (!h || h == '.') continue;
      let n = 1;
      while (n < 16 && ds2[(s + n) % 16] == '.') n++;
      if (i == 'cg' || i == 'ac') V[i](c[h], at, s16 * 6, v * (s ? 0.8 : 1));
      else if (i == 'sm' || i == 'sa')
        (h == 'u' ? [...c].reverse() : c).forEach((m, j) =>
          V[i == 'sm' ? 'cg' : 'ac'](m, at + j * 0.013, s16 * 5, v * (h == 'u' ? 0.5 : 0.72)),
        );
      else if (i == 'pm') V.pm(raiz, at, s16 * 0.95, v * (h == 'X' ? 1.25 : 0.9));
      else if (i == 'gt') V.gt(raiz, at, s16 * n * 0.95, v);
      else if (i == 'bg') V.bg(raiz, { 5: 7, 6: 9, 7: 10 }[h], at, s16 * 1.8, v);
      else if (i == 'pd') for (const m of c) V.pd(m, at, s16 * 17, v);
    }
    const l = t.l.s[st % 64];
    if (p.l && l != '.') {
      const m = t.l.r + t.l.p[l];
      t.l.i == 'ld' ? V.ld(m, at, s16 * 4, t.l.v) : V.cg(m, at, s16 * 7, t.l.v * 1.5);
    }
    st++;
    nx += s16;
  }
  function passo(t) {
    if (t.f) return parte(t);
    const s16 = 60 / t.b / 4,
      s = st % 16,
      bar = (st >> 4) % t.c.length,
      c = t.c[bar],
      sw = t.rk || s % 2 == 0 ? 0 : s16 * 0.14,
      at = nx + sw,
      sec = (st >> 6) % 4,
      solo = !t.rk || sec % 2 == 1,
      vira = t.rk && (st >> 4) % 4 == 3;
    for (const k in t.dr) if (t.dr[k][s] == 'x') D[k](at + Math.random() * 0.004, t.dv * (k == 'h' && s % 4 ? 0.7 : 1));
    if (vira && s > 11 && t.dv) D.s(at, t.dv * (0.5 + s * 0.03));
    if (t.rk && s == 0 && st % 64 == 0) D.o(at, 1.5);
    if (t.ba[s] == 'x') V.bs((t.rk ? c[0] : c[0] - 12) + (s == 14 && !t.rk ? 7 : 0), at, s16 * 3, t.rk ? 0.68 : 0.8);
    const q = t.s[s];
    if (q != '.' && c[q] != null)
      V[t.i](c[q], at, t.rk ? s16 * (t.s[(s + 1) % 16] == '.' ? 3.4 : 1.7) : s16 * 8, s ? 0.8 : 1);
    if (t.pad && !s) for (const m of c) V.pd(m, at, s16 * 17, 1);
    const l = t.l.s[st % 64];
    if (solo && l != '.' && (t.rk || sec != 2)) V[t.l.i](t.l.r + t.l.p[l], at, s16 * (t.rk ? 4 : 7), 0.75);
    st++;
    nx += s16;
  }
  // ambiente do lugar, atualizado vinte vezes por segundo
  function clima() {
    const t = x.currentTime,
      r = Math.random();
    let g = 0,
      f = 600;
    if (ak == 'mar') {
      const w = 0.5 + 0.5 * Math.sin(t * 0.55);
      g = (0.014 + 0.034 * w * w) * av;
      f = 500 + 700 * w;
    } else if (ak == 'vento') {
      g = 0.004 + 0.03 * av * av;
      f = 300 + 900 * av + 120 * Math.sin(t * 1.7);
    } else if (ak == 'tunel') {
      // dentro do túnel o vento vira um ronco grave
      g = 0.012 + 0.03 * av;
      f = 200 + 240 * av;
    } else if (ak == 'fogo') {
      g = 0.01 * av;
      f = 260;
      if (r < 0.3) rui(t + r * 0.1, 0.01 + r * 0.05, (0.03 + r * 0.16) * av, 'bandpass', 1500 + r * 9000, 2, 0, fg);
    } else if (ak == 'mata') {
      g = 0.006 * av;
      f = 900;
      if (r < 0.022) {
        const b = 2300 + r * 60000;
        for (let i = 0; i < 2 + (((r * 1e4) % 3) | 0); i++)
          osc('sine', b, t + i * 0.11, 0.07, env(t + i * 0.11, 0.07, 0.022 * av, fg), b * (1.15 + (i % 2) * 0.2));
      }
    }
    ag.gain.setTargetAtTime(g, t, 0.25);
    af.frequency.setTargetAtTime(f, t, 0.2);
  }
  function tick() {
    if (x && x.state == 'running' && !document.hidden && (ak || ag.gain.value > 0.0005)) clima();
    if (!x || x.state != 'running' || !cur || document.hidden) return;
    if (nx < x.currentTime) nx = x.currentTime + 0.05;
    while (nx < x.currentTime + 0.2) passo(TR[cur]);
  }
  async function prova(n, seg = 16) {
    const g = [x, mg, ds, cr, nz, rv, nx, st],
      o = new OfflineAudioContext(2, 44100 * seg, 44100);
    mesa(o);
    nx = 0.05;
    st = TR[n].rk ? 32 : 0;
    while (nx < seg) passo(TR[n]);
    const b = await o.startRendering();
    [x, mg, ds, cr, nz, rv, nx, st] = g;
    return b;
  }
  return {
    TR,
    ctx,
    prova,
    play(n) {
      if (n == cur) return;
      cur = n;
      st = 0;
      nx = 0;
      if (x && mg) {
        const t = x.currentTime;
        mg.gain.cancelScheduledValues(t);
        mg.gain.setValueAtTime(0.0001, t);
        mg.gain.linearRampToValueAtTime(vol * prox, t + 1);
      }
    },
    moto(v) {
      if (!mg2) return;
      mg2.gain.setTargetAtTime(v > 0.03 ? 0.012 + 0.014 * v : 0, x.currentTime, 0.08);
      mot.frequency.setTargetAtTime(90 + v * 260, x.currentTime, 0.1);
    },
    // ambiente: 'mar', 'vento', 'fogo', 'mata' ou vazio; v vai de 0 a 1
    amb(k, v = 1) {
      ak = k;
      av = v;
    },
    gt(m, d = 0.3) {
      ctx();
      V.gt(m, x.currentTime, d, 1.2);
    },
    dr(k) {
      ctx();
      D[k](x.currentTime, 1);
    },
    fx(f, d = 0.12, ty = 'sine', v = 0.12, f2) {
      try {
        ctx();
        if (!fxOn) return;
        const t = x.currentTime,
          g = env(t, d, v, fg);
        osc(ty, f, t, d, g, f2);
      } catch {}
    },
    // quão perto da fonte do som ele está (0.4 a 1): banda ao vivo soa mais alto na beira do palco
    perto(k) {
      k = Math.round(k * 25) / 25;
      if (k == prox) return;
      prox = k;
      if (x && mg) mg.gain.setTargetAtTime(vol * prox, x.currentTime, 0.35);
    },
    // volume da música (0.35 a 1) e efeitos ligados ou não
    cfg(m, f) {
      vol = 0.7 * m;
      fxOn = f;
      if (x) {
        mg.gain.setTargetAtTime(vol * prox, x.currentTime, 0.1);
        fg.gain.setTargetAtTime(f ? 1 : 0, x.currentTime, 0.05);
      }
    },
    // para o som quando o jogo sai da tela e retoma quando volta
    pausa(p) {
      if (x)
        try {
          p ? x.suspend() : x.resume();
        } catch {}
    },
  };
})();
const snd = Som.fx,
  good = () => {
    snd(523);
    setTimeout(() => snd(784, 0.2), 90);
  },
  click = () => snd(330, 0.06, 'triangle', 0.08);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Som.moto(0);
  Som.pausa(document.hidden);
});
