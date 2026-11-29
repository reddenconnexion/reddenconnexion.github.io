/*
 * Révélation progressive au défilement
 * ------------------------------------
 * Fait apparaître en douceur les blocs de contenu quand ils entrent dans
 * l'écran (styles dans css/reveal.css). Aucun changement de HTML n'est
 * nécessaire : les blocs sont choisis ici par leur classe.
 *
 *   data-reveal      : force la révélation d'un bloc quelconque
 *   data-no-reveal   : exclut un bloc (et son contenu)
 *
 * Les blocs déjà à l'écran au chargement sont affichés tout de suite, sans
 * clignotement. Les blocs voisins (cartes d'une même grille) s'enchaînent
 * avec un léger décalage. Rien n'est animé si le visiteur a demandé
 * « réduire les animations » ou si le navigateur ne sait pas observer le
 * défilement.
 */
(function () {
  'use strict';

  var SELECTOR = [
    '[data-reveal]',
    'section > h2',
    '.component-card',
    '.problem-card',
    '.step',
    '.step-card',
    '.related-card',
    '.article-card',
    '.tarif-card',
    '.use-case-card',
    '.spec-item',
    '.info-box',
    '.case-section'
  ].join(', ');

  var STAGGER = 90;      // ms entre deux blocs voisins
  var MAX_DELAY = 450;   // ms de décalage maximum

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function inViewport(el) {
    var rect = el.getBoundingClientRect();
    var height = window.innerHeight || document.documentElement.clientHeight;
    return rect.bottom > 0 && rect.top < height;
  }

  function init() {
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) return;
    // Un autre script (page d'accueil) gère déjà ses propres animations
    if (document.documentElement.classList.contains('js-reveal')) return;

    var nodes = Array.prototype.slice.call(document.querySelectorAll(SELECTOR)).filter(function (el) {
      if (el.closest('[data-no-reveal], header, nav, footer, .hero, .hero-service')) return false;
      // Pas de bloc à l'intérieur d'un bloc déjà révélé (ex. .step dans .case-section)
      var parent = el.parentElement;
      return !(parent && parent.closest('.rdc-reveal'));
    });
    if (!nodes.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.documentElement.classList.add('js-reveal');

    // Décalage entre blocs voisins : on compte la position parmi les frères révélés
    var counters = [];
    nodes.forEach(function (el) {
      el.classList.add('rdc-reveal');
      var parent = el.parentElement;
      var entry = null;
      for (var i = 0; i < counters.length; i++) {
        if (counters[i].parent === parent) { entry = counters[i]; break; }
      }
      if (!entry) { entry = { parent: parent, n: 0 }; counters.push(entry); }
      var delay = Math.min(entry.n * STAGGER, MAX_DELAY);
      entry.n += 1;
      if (delay) el.style.setProperty('--reveal-delay', delay + 'ms');

      // Déjà à l'écran : affichage immédiat, sans attendre l'observateur
      if (inViewport(el)) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });
  }

  window.RDCReveal = { init: init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
