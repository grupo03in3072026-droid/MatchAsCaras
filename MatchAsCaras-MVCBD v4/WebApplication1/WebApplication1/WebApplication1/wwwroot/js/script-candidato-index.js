/* ===================================================================
   SCRIPT-CANDIDATO-DASHBOARD.JS - Dashboard do Candidato
   1) Barra de progresso do perfil (0% -> valor real, easing suave)
   2) Notificações: dispensar, marcar todas como lidas, estado vazio
   =================================================================== */
(function () {
    'use strict';

    var EXIT_MS = 300; // mesmo tempo da transição .cd-notif no CSS
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------------- 1) PROGRESSO DO PERFIL ---------------- */
    function initProgress() {
        var bar = document.getElementById('progress-bar');
        var fill = document.getElementById('progress-fill');
        var label = document.getElementById('progress-text');
        if (!bar || !fill) return;

        var target = Math.max(0, Math.min(100, parseFloat(bar.dataset.value) || 0));

        function paint(value) {
            fill.style.setProperty('--value', value + '%');
            if (label) label.textContent = Math.round(value);
            bar.setAttribute('aria-valuenow', Math.round(value));
        }

        if (reduceMotion) { paint(target); return; }

        var duration = 1100;
        var start = null;
        var easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };

        paint(0);
        function frame(ts) {
            if (start === null) start = ts;
            var t = Math.min((ts - start) / duration, 1);
            paint(target * easeOutCubic(t));
            if (t < 1) requestAnimationFrame(frame);
            else paint(target);
        }
        requestAnimationFrame(frame);
    }

    /* ---------------- 2) NOTIFICAÇÕES ---------------- */
    var section, list, emptyMsg, countEl;

    var ICONS = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
        message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
        alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>'
    };

    function updateState() {
        var items = list.querySelectorAll('.cd-notif:not(.is-leaving)');
        var unread = list.querySelectorAll('.cd-notif.is-unread:not(.is-leaving)').length;

        if (countEl) {
            countEl.textContent = unread;
            countEl.hidden = unread === 0;
        }
        var empty = items.length === 0;
        emptyMsg.hidden = !empty;
        list.hidden = empty;
    }

    // Remove um item com animação de saída (classe -> 300ms -> remove do DOM)
    function dismiss(item, silent) {
        if (!item || item.classList.contains('is-leaving')) return;
        item.classList.remove('is-unread');
        item.classList.add('is-leaving');
        updateState();
        if (!silent) persistRead([item.dataset.id]);

        setTimeout(function () {
            item.remove();
            updateState();
        }, reduceMotion ? 0 : EXIT_MS);
    }

    // Envia ao servidor quais notificações foram lidas (ativo só se data-read-url estiver preenchido)
    function persistRead(ids) {
        var url = section.dataset.readUrl;
        if (!url) return;
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: ids })
            // Se usar [ValidateAntiForgeryToken], inclua o header RequestVerificationToken aqui.
        }).catch(function () { /* falha silenciosa: o estado visual já foi atualizado */ });
    }

    // Monta um item a partir de um objeto { id, tipo, empresa, texto, tempo, lida }
    // Usa textContent para evitar injeção de HTML vinda da API.
    function buildNotification(n) {
        var tipo = ICONS[n.tipo] ? n.tipo : 'alert';
        var li = document.createElement('li');
        li.className = 'cd-notif cd-tone-' + tipo + (n.lida ? '' : ' is-unread');
        li.dataset.id = n.id;
        li.dataset.type = tipo;

        var icon = document.createElement('span');
        icon.className = 'cd-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.innerHTML = ICONS[tipo]; // string estática definida acima

        var body = document.createElement('div');
        body.className = 'cd-notif-body';
        var p = document.createElement('p');
        if (n.empresa) {
            var strong = document.createElement('strong');
            strong.textContent = n.empresa;
            p.appendChild(strong);
            p.appendChild(document.createTextNode(' '));
        }
        p.appendChild(document.createTextNode(n.texto || ''));
        var time = document.createElement('span');
        time.className = 'cd-notif-time';
        time.textContent = n.tempo || '';
        body.appendChild(p);
        body.appendChild(time);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cd-notif-close';
        btn.setAttribute('aria-label', 'Marcar como lida: ' + (n.empresa ? n.empresa + ' ' : '') + (n.texto || ''));
        btn.textContent = '×';

        li.appendChild(icon);
        li.appendChild(body);
        li.appendChild(btn);
        return li;
    }

    function renderNotifications(items) {
        list.innerHTML = '';
        items.forEach(function (n) { list.appendChild(buildNotification(n)); });
        updateState();
    }

    function initNotifications() {
        section = document.getElementById('notifs');
        if (!section) return;
        list = document.getElementById('notif-list');
        emptyMsg = document.getElementById('notif-empty');
        countEl = document.getElementById('notif-count');
        var markAll = document.getElementById('notif-mark-all');

        // Delegação: funciona para itens do HTML estático e para os renderizados via API
        list.addEventListener('click', function (e) {
            var btn = e.target.closest('.cd-notif-close');
            if (btn) dismiss(btn.closest('.cd-notif'));
        });

        markAll.addEventListener('click', function () {
            var items = list.querySelectorAll('.cd-notif:not(.is-leaving)');
            var ids = Array.prototype.map.call(items, function (el) { return el.dataset.id; });
            Array.prototype.forEach.call(items, function (el, i) {
                el.classList.remove('is-unread');
                setTimeout(function () { dismiss(el, true); }, reduceMotion ? 0 : i * 70);
            });
            if (ids.length) persistRead(ids);
        });

        // Dados reais: se data-api-url estiver preenchido, busca e substitui o HTML estático
        var apiUrl = section.dataset.apiUrl;
        if (apiUrl) {
            fetch(apiUrl, { headers: { 'Accept': 'application/json' } })
                .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
                .then(renderNotifications)
                .catch(function () { updateState(); /* mantém o HTML estático em caso de erro */ });
        }

        updateState();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initProgress();
        initNotifications();
    });
})();