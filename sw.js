// Troque a versão sempre que subir mudanças de código para forçar a atualização no celular
const CACHE_NAME = 'nosso-app-v4';
const urlsToCache = [
    './',
    './index.html',
    './nossoapp.html',
    './assets/css/intro.css',
    './assets/css/style.css',
    './assets/js/script.js',
    './assets/img/logo.png',
    './assets/img/logo.jpg'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
    );
});

// Apaga caches de versões antigas para o PWA não ficar preso em arquivos velhos
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

// Rede primeiro: sempre busca a versão mais nova; o cache só é usado quando estiver offline
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin || url.pathname.endsWith('admin.php')) return;

    event.respondWith(
        fetch(request)
            .then(response => {
                const cacheable = ['document', 'style', 'script', 'manifest'].includes(request.destination);
                if (cacheable && response.status === 200) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
                }
                return response;
            })
            .catch(() => caches.match(request, { ignoreSearch: true }))
    );
});
