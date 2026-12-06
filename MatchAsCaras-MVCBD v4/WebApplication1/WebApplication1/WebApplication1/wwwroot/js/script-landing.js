/* ===================================================================
   SCRIPT-LANDING.JS
   - Entrada das telas ilustradas e do CTA ao rolar ([data-reveal])
   - Contadores do hero (.counter[data-target][data-suffix])
   - Rolagem suave para âncoras (a[data-scroll])
   Sem JS ou com "reduzir movimento", tudo aparece já no estado final.
   =================================================================== */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function format(n, suffix) {
        return n.toLocaleString('pt-BR') + (suffix || '');
    }

    function countUp(el) {
        var target = Number(el.getAttribute('data-target')) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        var start = null, duration = 1200;

        requestAnimationFrame(function step(ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = format(Math.round(target * eased), suffix);
            if (p < 1) requestAnimationFrame(step);
        });
    }

    var items = document.querySelectorAll('[data-reveal], .counter');

    if (items.length && 'IntersectionObserver' in window && !reduceMotion) {
        // Só esconde os blocos depois de confirmar que o JS está rodando
        document.documentElement.classList.add('lp-js');

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                if (el.classList.contains('counter')) countUp(el);
                else el.classList.add('is-visible');
                observer.unobserve(el);
            });
        }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

        items.forEach(function (el) {
            if (el.classList.contains('counter')) {
                el.textContent = format(0, el.getAttribute('data-suffix'));
            }
            observer.observe(el);
        });
    }

    document.querySelectorAll('a[data-scroll]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var id = link.getAttribute('href');
            if (!id || id.charAt(0) !== '#') return;

            var target = document.querySelector(id);
            if (!target) return;

            e.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        });
    });
})();
