window.ChatCore = (() => {
    const STORAGE_KEY = 'chat_conversations';
    const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

    let conversations = [];
    let currentConvId = null;
    let pendingImage = null;
    let role = null;
    let myId = null;
    let lastMessagesHtml = '';
    let lastConvListHtml = '';

    function load() {
        try { conversations = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
        catch { conversations = []; }
    }

    function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations)); }
        catch (e) { console.error('Erro ao salvar:', e); }
    }

    function init(config) {
        role = config.role;
        myId = config.myId;
        load();
        if (conversations.length === 0 && config.seedConversations) {
            conversations = config.seedConversations;
            save();
        }
        bindUI();
        renderAll();

        window.addEventListener('storage', (e) => {
            if (e.key === STORAGE_KEY) { load(); renderAll(); }
        });

        setInterval(() => {
            const before = JSON.stringify(conversations);
            load();
            if (before !== JSON.stringify(conversations)) renderAll();
        }, 10000);
    }

    function bindUI() {
        const searchInput = document.getElementById('search-conversations');
        const messageInput = document.getElementById('message-input');
        const sendBtn = document.getElementById('send-btn');
        const btnAttach = document.getElementById('btn-attach');
        const btnInputAttach = document.getElementById('btn-input-attach');
        const fileInput = document.getElementById('file-input');
        const btnRemoveImage = document.getElementById('btn-remove-image');
        const backBtn = document.getElementById('ch-back-btn');

        if (searchInput) searchInput.addEventListener('input', (e) => renderConversations(e.target.value));
        if (sendBtn) sendBtn.addEventListener('click', sendMessage);
        if (messageInput) {
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
            });
        }

        const openFilePicker = () => fileInput?.click();
        if (btnAttach) btnAttach.addEventListener('click', openFilePicker);
        if (btnInputAttach) btnInputAttach.addEventListener('click', openFilePicker);

        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) handleImageFile(file);
                fileInput.value = '';
            });
        }
        if (btnRemoveImage) btnRemoveImage.addEventListener('click', clearPendingImage);
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                document.querySelector('.ch-app')?.classList.remove('has-conv');
                currentConvId = null;
                renderAll();
            });
        }
    }

    function handleImageFile(file) {
        if (!file.type.startsWith('image/')) { alert('⚠️ Selecione apenas imagens'); return; }
        if (file.size > MAX_IMAGE_SIZE) { alert('⚠️ Imagem muito grande (máx 2MB)'); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            pendingImage = e.target.result;
            const preview = document.getElementById('image-preview');
            const previewImg = document.getElementById('preview-img');
            if (preview && previewImg) { previewImg.src = pendingImage; preview.hidden = false; }
        };
        reader.readAsDataURL(file);
    }

    function clearPendingImage() {
        pendingImage = null;
        const preview = document.getElementById('image-preview');
        if (preview) preview.hidden = true;
    }

    function sendMessage() {
        const input = document.getElementById('message-input');
        const text = input?.value.trim();
        if (!text && !pendingImage) return;
        if (!currentConvId) { alert('Selecione uma conversa primeiro.'); return; }

        const conv = conversations.find(c => c.id === currentConvId);
        if (!conv) return;

        const now = new Date();
        const time = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

        const msg = { id: Date.now() + Math.random(), sender: role, time, timestamp: now.toISOString() };
        if (pendingImage) { msg.type = 'image'; msg.imageUrl = pendingImage; msg.text = text || ''; }
        else { msg.type = 'text'; msg.text = text; }

        conv.mensagens.push(msg);
        conv.ultimaMsg = msg.type === 'image' ? '📷 Imagem' : text;
        conv.hora = time;
        conv.timestamp = now.toISOString();

        if (role === 'candidate') conv.naoLidasEmpresa = (conv.naoLidasEmpresa || 0) + 1;
        else conv.naoLidasCandidato = (conv.naoLidasCandidato || 0) + 1;

        save();
        if (input) input.value = '';
        clearPendingImage();
        renderMessages();
        renderConversations();
    }

    function renderAll() { renderConversations(); renderMessages(); }

    function renderConversations(searchTerm = '') {
        const list = document.getElementById('conversations-list');
        if (!list) return;
        const term = searchTerm.toLowerCase();
        const filtered = conversations.filter(conv => {
            const name = role === 'candidate' ? conv.empresaNome : conv.candidatoNome;
            return name.toLowerCase().includes(term) || (conv.vaga || '').toLowerCase().includes(term);
        }).sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));

        const countEl = document.getElementById('conv-count');
        if (countEl) countEl.textContent = filtered.length;

        let html = filtered.length === 0
            ? `<div style="padding: 40px 20px; text-align: center; color: var(--color-text-soft);"><p style="margin: 0; font-size: .85rem;">Nenhuma conversa encontrada</p></div>`
            : filtered.map(conv => {
                const isActive = conv.id === currentConvId;
                const name = role === 'candidate' ? conv.empresaNome : conv.candidatoNome;
                const avatar = role === 'candidate'
                    ? (conv.empresaLogo ? `<img src="${conv.empresaLogo}" alt="${name}">` : conv.empresaIniciais)
                    : conv.candidatoInicial;
                const avatarClass = role === 'candidate' ? 'company' : 'candidate';
                const unread = role === 'candidate' ? conv.naoLidasCandidato : conv.naoLidasEmpresa;

                return `
                    <div class="conv-item ${isActive ? 'active' : ''}" data-id="${conv.id}">
                        <div class="ch-avatar ${avatarClass}">${avatar}</div>
                        <div class="conv-details">
                            <div class="conv-header"><strong>${escapeHtml(name)}</strong><span class="time">${conv.hora || ''}</span></div>
                            <div class="conv-vaga">${escapeHtml(conv.vaga || '')}</div>
                            <div class="conv-last">${escapeHtml(conv.ultimaMsg || '')}</div>
                        </div>
                        ${unread > 0 ? `<span class="conv-unread">${unread}</span>` : ''}
                    </div>`;
            }).join('');

        if (html !== lastConvListHtml) {
            list.innerHTML = html;
            lastConvListHtml = html;
            list.querySelectorAll('.conv-item').forEach(item => {
                item.addEventListener('click', () => selectConversation(item.dataset.id));
            });
        }
    }

    function selectConversation(id) {
        currentConvId = id;
        const conv = conversations.find(c => c.id === id);
        if (!conv) return;

        if (role === 'candidate') conv.naoLidasCandidato = 0;
        else conv.naoLidasEmpresa = 0;
        save();

        const nameEl = document.getElementById('chat-header-name');
        const vagaEl = document.getElementById('chat-header-vaga');
        const avatarEl = document.getElementById('chat-header-avatar');

        if (nameEl) nameEl.textContent = role === 'candidate' ? conv.empresaNome : conv.candidatoNome;
        if (vagaEl) vagaEl.textContent = conv.vaga || '—';

        if (avatarEl) {
            const name = role === 'candidate' ? conv.empresaNome : conv.candidatoNome;
            avatarEl.className = `ch-avatar ${role === 'candidate' ? 'company' : 'candidate'}`;
            if (role === 'candidate' && conv.empresaLogo) avatarEl.innerHTML = `<img src="${conv.empresaLogo}" alt="${name}">`;
            else avatarEl.innerHTML = `<span>${role === 'candidate' ? conv.empresaIniciais : conv.candidatoInicial}</span>`;
        }

        document.querySelector('.ch-app')?.classList.add('has-conv');
        lastMessagesHtml = '';
        renderConversations();
        renderMessages();
    }

    function renderMessages() {
        const container = document.getElementById('chat-messages');
        if (!container) return;
        const conv = conversations.find(c => c.id === currentConvId);

        let html = '';
        if (!conv) {
            html = `<div class="ch-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><h3>Suas conversas aparecerão aqui</h3><p>Selecione ${role === 'candidate' ? 'uma empresa' : 'um candidato'} na lista.</p></div>`;
        } else if (!conv.mensagens || conv.mensagens.length === 0) {
            html = `<div class="ch-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><h3>Nenhuma mensagem ainda</h3><p>Envie a primeira mensagem para começar.</p></div>`;
        } else {
            html = conv.mensagens.map(msg => {
                const isMine = msg.sender === role;
                let content = '';
                if (msg.type === 'image' && msg.imageUrl) content += `<img src="${msg.imageUrl}" class="msg-image" data-msg-id="${msg.id}" alt="Imagem">`;
                if (msg.text) content += `<div>${escapeHtml(msg.text)}</div>`;
                content += `<span class="msg-time">${msg.time}</span>`;
                return `<div class="msg ${isMine ? 'sent' : 'received'}" data-id="${msg.id}">${content}</div>`;
            }).join('');
        }

        if (html !== lastMessagesHtml) {
            const wasAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 50;
            container.innerHTML = html;
            lastMessagesHtml = html;
            container.querySelectorAll('.msg-image').forEach(img => {
                img.addEventListener('click', () => openLightbox(img.dataset.msgId));
            });
            if (wasAtBottom) container.scrollTop = container.scrollHeight;
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function openLightbox(msgId) {
        const conv = conversations.find(c => c.id === currentConvId);
        if (!conv) return;
        const msg = conv.mensagens.find(m => String(m.id) === String(msgId));
        if (!msg || msg.type !== 'image') return;

        let lightbox = document.querySelector('.ch-lightbox');
        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.className = 'ch-lightbox';
            lightbox.addEventListener('click', () => lightbox.classList.remove('active'));
            document.body.appendChild(lightbox);
        }
        lightbox.innerHTML = `<img src="${msg.imageUrl}" alt="Imagem">`;
        lightbox.classList.add('active');
    }

    return { init, selectConversation, openLightbox, getConversations: () => conversations, getCurrentId: () => currentConvId };
})();