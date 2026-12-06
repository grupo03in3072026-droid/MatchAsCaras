// ===== SISTEMA DE GERENCIAMENTO DE VAGAS =====
document.addEventListener('DOMContentLoaded', () => {
    let vacancies = [];
    let currentFilter = 'todas';
    let currentSort = 'recent';
    let searchTerm = '';
    let pendingAction = null;

    const elements = {
        vacanciesGrid: document.getElementById('vacancies-grid'),
        emptyState: document.getElementById('empty-state'),
        emptyTitle: document.getElementById('empty-title'),
        emptyText: document.getElementById('empty-text'),
        vacanciesTitle: document.getElementById('vacancies-title'),
        searchInput: document.getElementById('search-input'),
        sortSelect: document.getElementById('sort-select'),
        filterTabs: document.querySelectorAll('.filter-tab'),
        modalOverlay: document.getElementById('modal-overlay'),
        modalContent: document.getElementById('modal-content'),
        modalClose: document.getElementById('modal-close'),
        confirmOverlay: document.getElementById('confirm-overlay'),
        confirmTitle: document.getElementById('confirm-title'),
        confirmMessage: document.getElementById('confirm-message'),
        btnConfirm: document.getElementById('btn-confirm'),
        btnCancel: document.getElementById('btn-cancel'),
        statTotal: document.getElementById('stat-total'),
        statAtivas: document.getElementById('stat-ativas'),
        statCandidatos: document.getElementById('stat-candidatos'),
        statRascunhos: document.getElementById('stat-rascunhos')
    };

    function loadVacancies() {
        const saved = localStorage.getItem('companyVacancies');
        vacancies = saved ? JSON.parse(saved) : [];
        if (vacancies.length === 0) {
            vacancies = getSampleVacancies();
            saveVacancies();
        }
        updateStats();
        renderVacancies();
    }

    function getSampleVacancies() {
        const now = Date.now();
        return [
            { id: now - 1000000, titulo: "Desenvolvedor Front-End Pleno", area: "TI", departamento: "Engenharia", tipo: "CLT", nivel: "Pleno", numVagas: 2, modalidade: "Híbrido", cidade: "São Paulo", bairro: "Vila Olímpia", salarioMin: 7000, salarioMax: 9000, prazo: new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], descricao: "Desenvolvimento de interfaces modernas utilizando React e TypeScript.", requisitos: ["3+ anos com React", "TypeScript"], diferenciais: ["Next.js"], logo: null, status: "ativa", candidatos: 45, entrevistas: 8, diasPublicada: 12, dataCriacao: new Date(now - 12 * 24 * 60 * 60 * 1000).toISOString() },
            { id: now - 2000000, titulo: "Analista de Marketing Digital", area: "Marketing", departamento: "Marketing", tipo: "CLT", nivel: "Pleno", numVagas: 1, modalidade: "Remoto", cidade: "", bairro: "", salarioMin: 5000, salarioMax: 7000, prazo: new Date(now + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], descricao: "Gestão de campanhas digitais e análise de métricas.", requisitos: ["Google Ads", "Analytics"], diferenciais: ["SEO"], logo: null, status: "ativa", candidatos: 67, entrevistas: 12, diasPublicada: 8, dataCriacao: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString() },
            { id: now - 500000, titulo: "Estagiário de TI", area: "TI", departamento: "Engenharia", tipo: "Estágio", nivel: "Sem experiência", numVagas: 3, modalidade: "Híbrido", cidade: "São Paulo", bairro: "Pinheiros", salarioMin: 1500, salarioMax: 2000, prazo: new Date(now + 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], descricao: "Estágio remunerado com possibilidade de efetivação.", requisitos: ["Cursando TI", "Lógica"], diferenciais: ["Projetos pessoais"], logo: null, status: "ativa", candidatos: 89, entrevistas: 0, diasPublicada: 15, dataCriacao: new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString() },
            { id: now - 100000, titulo: "Analista de RH", area: "RH", departamento: "Recursos Humanos", tipo: "CLT", nivel: "Pleno", numVagas: 1, modalidade: "Presencial", cidade: "São Paulo", bairro: "Itaim Bibi", salarioMin: 5000, salarioMax: 6500, prazo: "", descricao: "Recrutamento e seleção, desenvolvimento de pessoas.", requisitos: ["Formação em RH", "Excel"], diferenciais: ["Employer branding"], logo: null, status: "rascunho", candidatos: 0, entrevistas: 0, diasPublicada: 0, dataCriacao: new Date(now).toISOString() }
        ];
    }

    function saveVacancies() { localStorage.setItem('companyVacancies', JSON.stringify(vacancies)); }
    function formatSalary(min, max) {
        if (!min && !max) return 'A combinar';
        if (min && max) return `R$ ${min.toLocaleString('pt-BR')} - R$ ${max.toLocaleString('pt-BR')}`;
        if (min) return `A partir de R$ ${min.toLocaleString('pt-BR')}`;
        return `Até R$ ${max.toLocaleString('pt-BR')}`;
    }
    function formatLocation(v) {
        if (v.modalidade === 'Remoto') return 'Remoto';
        if (v.cidade && v.bairro) return `${v.bairro}, ${v.cidade}`;
        return v.cidade || 'Não informado';
    }
    function getInitial(name) { return (name || 'T').charAt(0).toUpperCase(); }

    function updateStats() {
        elements.statTotal.textContent = vacancies.length;
        elements.statAtivas.textContent = vacancies.filter(v => v.status === 'ativa').length;
        elements.statCandidatos.textContent = vacancies.reduce((sum, v) => sum + (v.candidatos || 0), 0);
        elements.statRascunhos.textContent = vacancies.filter(v => v.status === 'rascunho').length;
    }

    function getFilteredVacancies() {
        let filtered = [...vacancies];
        if (currentFilter !== 'todas') filtered = filtered.filter(v => v.status === currentFilter);
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(v => v.titulo.toLowerCase().includes(term) || v.area.toLowerCase().includes(term) || v.departamento?.toLowerCase().includes(term));
        }
        switch (currentSort) {
            case 'recent': filtered.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao)); break;
            case 'oldest': filtered.sort((a, b) => new Date(a.dataCriacao) - new Date(b.dataCriacao)); break;
            case 'candidates': filtered.sort((a, b) => (b.candidatos || 0) - (a.candidatos || 0)); break;
            case 'title': filtered.sort((a, b) => a.titulo.localeCompare(b.titulo)); break;
        }
        return filtered;
    }

    function renderVacancies() {
        const filtered = getFilteredVacancies();
        const filterLabels = { 'todas': 'Todas as vagas', 'ativa': 'Vagas ativas', 'pausada': 'Vagas pausadas', 'rascunho': 'Rascunhos', 'preenchida': 'Vagas preenchidas' };
        elements.vacanciesTitle.textContent = `${filterLabels[currentFilter]} (${filtered.length})`;

        if (filtered.length === 0) {
            elements.vacanciesGrid.style.display = 'none';
            elements.emptyState.hidden = false;
            elements.emptyTitle.textContent = searchTerm ? 'Nenhuma vaga encontrada' : (currentFilter !== 'todas' ? `Nenhuma vaga ${currentFilter}` : 'Nenhuma vaga criada');
            elements.emptyText.textContent = searchTerm ? `Não encontramos vagas com o termo "${searchTerm}".` : 'Crie sua primeira vaga para começar a receber candidatos.';
            return;
        }

        elements.vacanciesGrid.style.display = 'grid';
        elements.emptyState.hidden = true;
        elements.vacanciesGrid.innerHTML = filtered.map(v => {
            const location = formatLocation(v);
            const salary = formatSalary(v.salarioMin, v.salarioMax);
            const statusLabels = { 'ativa': 'Ativa', 'pausada': 'Pausada', 'rascunho': 'Rascunho', 'preenchida': 'Preenchida' };
            const toggleLabel = v.status === 'ativa' ? 'Pausar' : (v.status === 'pausada' ? 'Ativar' : 'Publicar');
            const logoContent = v.logo ? `<img src="${v.logo}" alt="Logo">` : getInitial(v.titulo);

            return `
            <div class="vacancy-card">
                <div class="vacancy-card-header">
                    <div class="vacancy-logo">${logoContent}</div>
                    <div class="vacancy-card-title-wrap">
                        <h3>${v.titulo}</h3>
                        <div class="vacancy-company">Sua Empresa</div>
                    </div>
                    <span class="status-badge ${v.status}">${statusLabels[v.status]}</span>
                </div>
                <div class="vacancy-tags">
                    <span class="tag">${v.area}</span><span class="tag">${v.tipo}</span><span class="tag">${v.nivel}</span><span class="tag location">📍 ${location}</span>
                </div>
                <div class="vacancy-salary"><span class="vacancy-salary-label">💰 Salário</span><strong class="vacancy-salary-value">${salary}</strong></div>
                <p class="vacancy-description">${v.descricao || 'Sem descrição'}</p>
                <div class="vacancy-stats">
                    <div class="vacancy-stat"><strong>${v.candidatos || 0}</strong><span>Candidatos</span></div>
                    <div class="vacancy-stat"><strong>${v.entrevistas || 0}</strong><span>Entrevistas</span></div>
                    <div class="vacancy-stat"><strong>${v.diasPublicada || 0}d</strong><span>Publicada</span></div>
                </div>
                <div class="vacancy-actions">
                    <button class="btn-vaga btn-vaga-primary btn-view" data-id="${v.id}">Ver Detalhes</button>
                    <button class="btn-vaga btn-vaga-secondary btn-toggle-status" data-id="${v.id}">${toggleLabel}</button>
                    <button class="btn-vaga btn-vaga-danger btn-delete" data-id="${v.id}">Excluir</button>
                </div>
            </div>`;
        }).join('');

        document.querySelectorAll('.btn-view').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); openModal(parseInt(btn.dataset.id)); }));
        document.querySelectorAll('.btn-toggle-status').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); toggleVacancyStatus(parseInt(btn.dataset.id)); }));
        document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); confirmDelete(parseInt(btn.dataset.id)); }));
    }

    function openModal(id) {
        const v = vacancies.find(vac => vac.id === id);
        if (!v) return;
        const location = formatLocation(v);
        const salary = formatSalary(v.salarioMin, v.salarioMax);
        const statusLabels = { 'ativa': 'Ativa', 'pausada': 'Pausada', 'rascunho': 'Rascunho', 'preenchida': 'Preenchida' };
        const dataCriacao = new Date(v.dataCriacao).toLocaleDateString('pt-BR');
        const prazo = v.prazo ? new Date(v.prazo + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não definido';
        const logoContent = v.logo ? `<img src="${v.logo}" alt="Logo">` : getInitial(v.titulo);

        elements.modalContent.innerHTML = `
            <div class="modal-header">
                <div class="modal-logo">${logoContent}</div>
                <div class="modal-header-info">
                    <h2>${v.titulo}</h2>
                    <div class="modal-company">Sua Empresa</div>
                    <div class="modal-meta">
                        <span class="tag">${v.area}</span><span class="tag">${v.tipo}</span><span class="tag">${v.nivel}</span>
                        <span class="tag location">📍 ${location}</span><span class="status-badge ${v.status}">${statusLabels[v.status]}</span>
                    </div>
                </div>
            </div>
            <div class="modal-section"><h4>📋 Descrição</h4><p>${v.descricao || 'Sem descrição'}</p></div>
            ${v.requisitos?.length ? `<div class="modal-section"><h4>✅ Requisitos</h4><ul>${v.requisitos.map(r => `<li>${r}</li>`).join('')}</ul></div>` : ''}
            ${v.diferenciais?.length ? `<div class="modal-section"><h4>🌟 Diferenciais</h4><ul>${v.diferenciais.map(d => `<li>${d}</li>`).join('')}</ul></div>` : ''}
            <div class="modal-section"><h4>📊 Informações</h4>
                <div class="modal-info-grid">
                    <div class="modal-info-item"><span>Modalidade</span><strong>${v.modalidade || '-'}</strong></div>
                    <div class="modal-info-item"><span>Salário</span><strong>${salary}</strong></div>
                    <div class="modal-info-item"><span>Número de vagas</span><strong>${v.numVagas || 1}</strong></div>
                    <div class="modal-info-item"><span>Prazo</span><strong>${prazo}</strong></div>
                    <div class="modal-info-item"><span>Criada em</span><strong>${dataCriacao}</strong></div>
                    <div class="modal-info-item"><span>Departamento</span><strong>${v.departamento || '-'}</strong></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-modal btn-modal-primary" onclick="alert('Redirecionando para candidatos...')">Ver Candidatos</button>
                <button class="btn-modal btn-modal-secondary" onclick="alert('Editando vaga...')">Editar</button>
                <button class="btn-modal btn-modal-danger" id="btn-modal-delete" data-id="${v.id}">Excluir</button>
            </div>`;
        elements.modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        document.getElementById('btn-modal-delete')?.addEventListener('click', () => { closeModal(); confirmDelete(v.id); });
    }

    function closeModal() { elements.modalOverlay.classList.remove('active'); document.body.style.overflow = ''; }
    function toggleVacancyStatus(id) {
        const v = vacancies.find(vac => vac.id === id);
        if (!v) return;
        if (v.status === 'ativa') { v.status = 'pausada'; alert(`Vaga "${v.titulo}" pausada.`); }
        else if (v.status === 'pausada') { v.status = 'ativa'; alert(`Vaga "${v.titulo}" ativada.`); }
        else if (v.status === 'rascunho') { v.status = 'ativa'; v.diasPublicada = 0; alert(`Vaga "${v.titulo}" publicada!`); }
        saveVacancies(); updateStats(); renderVacancies();
    }
    function confirmDelete(id) {
        const v = vacancies.find(vac => vac.id === id);
        if (!v) return;
        pendingAction = () => deleteVacancy(id);
        elements.confirmTitle.textContent = 'Excluir vaga';
        elements.confirmMessage.textContent = `Tem certeza que deseja excluir a vaga "${v.titulo}"? Esta ação não pode ser desfeita.`;
        elements.confirmOverlay.classList.add('active');
    }
    function deleteVacancy(id) {
        vacancies = vacancies.filter(v => v.id !== id);
        saveVacancies(); updateStats(); renderVacancies();
        alert('Vaga excluída com sucesso.');
    }
    function closeConfirm() { elements.confirmOverlay.classList.remove('active'); pendingAction = null; }

    elements.filterTabs.forEach(tab => tab.addEventListener('click', () => {
        elements.filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active'); currentFilter = tab.dataset.filter; renderVacancies();
    }));
    elements.searchInput.addEventListener('input', (e) => { searchTerm = e.target.value; renderVacancies(); });
    elements.sortSelect.addEventListener('change', (e) => { currentSort = e.target.value; renderVacancies(); });
    elements.modalClose.addEventListener('click', closeModal);
    elements.modalOverlay.addEventListener('click', (e) => { if (e.target === elements.modalOverlay) closeModal(); });
    elements.btnCancel.addEventListener('click', closeConfirm);
    elements.btnConfirm.addEventListener('click', () => { if (pendingAction) pendingAction(); closeConfirm(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.confirmOverlay.classList.contains('active')) closeConfirm();
            else if (elements.modalOverlay.classList.contains('active')) closeModal();
        }
    });

    loadVacancies();
});