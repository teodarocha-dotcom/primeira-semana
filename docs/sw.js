// Guarda o jogo no aparelho para abrir sem internet.
// Com internet, busca sempre a versão mais nova; sem internet, usa a cópia guardada.
const CACHE = 'rockpsi-v59';
const ARQUIVOS = [
  './',
  'index.html',
  'som.js',
  'banda.js',
  'gente.js',
  'corpo.js',
  'palco.js',
  'cenario.js',
  'mundo.js',
  'brilho.js',
  'nitido.js',
  'conversa.js',
  'falas.js',
  'vida.js',
  'estrada.js',
  'missoes.js',
  'prosa.js',
  'mike.js',
  'porta3d.js',
  'motor3d.js',
  'pista3d.js',
  'escritor.js',
  'jogo.js',
  'controle.js',
  'elo.js',
  'pausa.js',
  'tv.html',
  'manifest.json',
  'icone-192.png',
  'icone-512.png',
  'mat/asfalto.webp',
  'mat/azulejo.webp',
  'mat/cimento.webp',
  'mat/grama.webp',
  'mat/ladrilho.webp',
  'mat/lambri.webp',
  'mat/marmore.webp',
  'mat/mosaico.webp',
  'mat/reboco.webp',
  'mat/tabua.webp',
  'mat/tijolo.webp',
  'mat/estrada-dia.webp',
  'mat/estrada-noite.webp',
  'mat/pedra.webp',
  'mat/telha.webp',
  'mat/veio.webp',
  'fontes/baloo2-600.woff2',
  'fontes/baloo2-700.woff2',
  'fontes/nunito-500.woff2',
  'fontes/nunito-700.woff2',
  'fontes/nunito-800.woff2',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(ARQUIVOS))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k != CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))),
  );
});
