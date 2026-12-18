(function offline(version, names) {
  const scope = self.registration.scope;
  const stem = 'mansao-carolina:' + scope + ':';
  const versionKey = stem + version;
  const paths = names.map(name => new URL(name, scope).href);
  const main = new URL('index.html', scope).href;
  self.addEventListener('install', event => {
    event.waitUntil((async () => {
      const cache = await caches.open(versionKey);
      await cache.addAll(paths.map(url => new Request(url, {cache:'reload'})));
    })());
  });
  // A versão antiga fica ativa enquanto houver uma janela do jogo aberta.
  self.addEventListener('activate', event => {
    event.waitUntil((async () => {
      const keys = await caches.keys();
      const obsolete = keys.filter(key =>
        key.startsWith(stem) && /^[0-9a-f]{24}$/.test(key.slice(stem.length)) && key !== versionKey);
      await Promise.all(obsolete.map(key => caches.delete(key)));
      await self.clients.claim();
    })());
  });
  self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (!url.href.startsWith(scope)) return;
    url.search = '';
    url.hash = '';
    const file = url.href === scope ? main : url.href;
    if (!paths.includes(file)) return;
    event.respondWith((async () => {
      const cache = await caches.open(versionKey);
      return await cache.match(file) || fetch(req);
    })());
  });
})("fedfb62884e1368bd051bcf4",["index.html","manifest.webmanifest","LICENSES.txt","Guia.html","icon-192.png","icon-512.png"]);
