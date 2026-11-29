/**
 * Interrupteur de design : « Classique » (par défaut) ou « Alternatif »
 * (le style de la bâche de chantier).
 *
 * La feuille /css/theme-bache.css est présente sur chaque page mais désactivée
 * (attribut disabled). Ce script l'active si le visiteur a choisi le style
 * bâche, et ajoute un petit interrupteur flottant pour basculer.
 * Le choix est mémorisé sur l'appareil (localStorage) et suit le visiteur
 * de page en page. On peut aussi forcer un style par l'adresse :
 *   ?design=alternatif   ou   ?design=classique   (?design=bache reste accepté)
 * Sans JavaScript, le site garde son design classique.
 */
(function () {
    'use strict';
    var KEY = 'rdc-design';
    var link = document.getElementById('theme-bache');
    if (!link) return;

    function read() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function save(v) {
        try { localStorage.setItem(KEY, v); } catch (e) { /* navigation privée */ }
    }

    var param = null;
    try { param = new URLSearchParams(location.search).get('design'); } catch (e) { /* ancien navigateur */ }
    if (param === 'alternatif') param = 'bache';
    if (param === 'bache' || param === 'classique') save(param);

    var bache = (param || read()) === 'bache';

    function apply() {
        link.disabled = !bache;
        document.documentElement.setAttribute('data-design', bache ? 'bache' : 'classique');
    }
    apply();

    function build() {
        // Un petit disjoncteur modulaire, discret, en bas à gauche (la flèche
        // « retour en haut » occupe le bas à droite). Manette en haut =
        // enclenché = design alternatif.
        var style = document.createElement('style');
        style.textContent =
            '.design-switch{position:fixed;left:10px;bottom:16px;z-index:900;display:flex;flex-direction:column;align-items:center;' +
            'gap:3px;width:34px;padding:4px 0 5px;margin:0;border:1px solid #b9b8b2;border-radius:4px;background:#f3f2ee;color:#2b2b2b;' +
            'font:700 7px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;' +
            'box-shadow:0 3px 8px rgba(0,0,0,.35);opacity:.72;transition:opacity .2s,transform .2s;-webkit-tap-highlight-color:transparent}' +
            '.design-switch:hover,.design-switch:focus-visible{opacity:1}' +
            '.design-switch:focus-visible{outline:3px solid #ff3333;outline-offset:3px}' +
            '.design-switch-text{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}' +
            '.design-switch-caption{display:block;color:#555}' +
            '.design-switch-toggle{position:relative;width:18px;height:34px;border-radius:3px;background:#1b1b1b;box-shadow:inset 0 2px 4px rgba(0,0,0,.6)}' +
            '.design-switch-lever{position:absolute;top:2px;left:2px;width:14px;height:16px;border-radius:2px;' +
            'background:linear-gradient(#6a6a6a 0,#3a3a3a 45%,#262626 100%);box-shadow:0 1px 2px rgba(0,0,0,.6);transform:translateY(14px);transition:transform .2s ease}' +
            '.design-switch-lever::after{content:"";position:absolute;top:50%;right:3px;left:3px;height:2px;margin-top:-1px;border-radius:1px;background:#8c8c8c}' +
            '.design-switch[aria-checked="true"] .design-switch-lever{transform:translateY(0)}' +
            '.design-switch-state{display:block;min-width:22px;padding:1px 2px;border-radius:2px;background:#2a8a47;color:#fff;font-size:6px;line-height:1.3;text-align:center;transition:background-color .2s}' +
            '.design-switch[aria-checked="true"] .design-switch-state{background:#d11a1a}' +
            '@media (prefers-reduced-motion:reduce){.design-switch,.design-switch-lever,.design-switch-state{transition:none}}' +
            '@media print{.design-switch{display:none}}';
        document.head.appendChild(style);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'design-switch';
        btn.setAttribute('role', 'switch');
        btn.innerHTML = '<span class="design-switch-text"></span>' +
            '<span class="design-switch-caption" aria-hidden="true">Design</span>' +
            '<span class="design-switch-toggle" aria-hidden="true"><span class="design-switch-lever"></span></span>' +
            '<span class="design-switch-state" aria-hidden="true"></span>';
        var label = btn.querySelector('.design-switch-text');
        var state = btn.querySelector('.design-switch-state');

        function render() {
            btn.setAttribute('aria-checked', bache ? 'true' : 'false');
            btn.setAttribute('aria-label', 'Design alternatif');
            btn.title = bache ? 'Design : alternatif — revenir au classique' : 'Design : classique — essayer l\'alternatif';
            label.textContent = bache ? 'Design : alternatif' : 'Design : classique';
            state.textContent = bache ? 'ALT' : 'STD';
        }
        btn.addEventListener('click', function () {
            bache = !bache;
            save(bache ? 'bache' : 'classique');
            apply();
            render();
        });
        render();
        document.body.appendChild(btn);

        // Reste au-dessus du bandeau cookies et de la barre d'appel mobile
        function place() {
            var h = 0;
            ['#rdc-cookie-banner', '.mobile-call-bar'].forEach(function (sel) {
                var el = document.querySelector(sel);
                if (!el) return;
                var r = el.getBoundingClientRect();
                if (r.height && r.bottom >= window.innerHeight - 2) {
                    h = Math.max(h, window.innerHeight - r.top);
                }
            });
            btn.style.bottom = h ? (h + 12) + 'px' : '';
        }
        place();
        setTimeout(place, 1000);
        window.addEventListener('load', place);
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, { passive: true });
        if (window.MutationObserver) {
            new MutationObserver(function () {
                place();
                // le bandeau peut changer de hauteur juste après son apparition
                setTimeout(place, 300);
                setTimeout(place, 1000);
            }).observe(document.body, { childList: true });
        }
    }

    if (document.body) build();
    else document.addEventListener('DOMContentLoaded', build);
})();
