const CACHE_NAME = 'nosso-app-v1';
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
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(urlsToCache);
            })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request).catch(err => console.log('Fetch failed', err));
            })
    );
});
