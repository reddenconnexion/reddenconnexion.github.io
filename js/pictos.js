/*
 * Pictogrammes en volume : animation
 * ----------------------------------
 * Chaque .picto3d joue une fois son mouvement quand il arrive à l'écran, puis
 * de nouveau au survol ou au focus du bouton ou de la carte qui le contient.
 * La planche de 20 images (/pictos/anim/<nom>.webp) n'est chargée qu'à ce
 * moment-là, pour ne pas ralentir l'ouverture de la page.
 * Rien ne bouge si le visiteur a demandé moins d'animations.
 */
(function () {
    'use strict';

    var VIDE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22/%3E';
    var reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
    var pictos = document.querySelectorAll('.picto3d[data-picto]');
    if (!pictos.length) { return; }

    function jouer(img) {
        if (reduit.matches || img.dataset.occupe) { return; }
        img.dataset.occupe = '1';

        var fixe = img.getAttribute('src');
        var url = fixe.replace(/([^/]+)$/, 'anim/$1');
        var planche = new Image();

        function finir() {
            img.classList.remove('joue');
            img.style.backgroundImage = '';
            img.src = fixe;
            delete img.dataset.occupe;
        }

        planche.onload = function () {
            img.style.backgroundImage = 'url("' + url + '")';
            img.src = VIDE;
            img.classList.add('joue');
            img.addEventListener('animationend', finir, { once: true });
            // Filet de sécurité : onglet masqué ou image retirée de l'affichage
            setTimeout(function () { if (img.dataset.occupe) { finir(); } }, 2500);
        };
        planche.onerror = function () { delete img.dataset.occupe; };
        planche.src = url;
    }

    pictos.forEach(function (img) {
        var bloc = img.closest('.picto-bloc:not(.picto-titre)');
        var zone = img.closest('a, button, .service-card') || (bloc && bloc.parentElement) || img;
        zone.addEventListener('pointerenter', function () { jouer(img); });
        zone.addEventListener('focusin', function () { jouer(img); });
    });

    if (!('IntersectionObserver' in window)) { return; }
    var vus = new IntersectionObserver(function (entrees) {
        var rang = 0;
        entrees.forEach(function (e) {
            if (!e.isIntersecting) { return; }
            vus.unobserve(e.target);
            setTimeout(jouer, 250 + 180 * rang++, e.target);
        });
    }, { threshold: 0.8 });
    pictos.forEach(function (img) { vus.observe(img); });
}());
