document.addEventListener('DOMContentLoaded', () => {
    // ===== BANCO DE DADOS DE VAGAS =====
    const vacanciesDatabase = [
        { id: 1, title: "Desenvolvedor Front-End Pleno", company: "Tech Solutions Ltda", location: "São Paulo - SP", area: "TI", type: "CLT", level: "Pleno", salary: 7500, match: 85, complexity: 70, stars: 5, posted: "2026-09-10", description: "Desenvolvimento de interfaces modernas utilizando React e TypeScript.", requirements: ["3+ anos com React", "TypeScript", "Testes automatizados"], benefits: ["Vale refeição", "Plano de saúde", "Home office"] },
        { id: 2, title: "Analista de Sistemas Júnior", company: "DataCorp Brasil", location: "Rio de Janeiro - RJ", area: "TI", type: "CLT", level: "Júnior", salary: 3500, match: 72, complexity: 45, stars: 4, posted: "2026-09-12", description: "Suporte e desenvolvimento de sistemas internos.", requirements: ["Formação em TI", "SQL", "Lógica de programação"], benefits: ["Vale transporte", "Plano de saúde"] },
        { id: 3, title: "UX/UI Designer", company: "Creative Studio", location: "Remoto", area: "Design", type: "PJ", level: "Pleno", salary: 6000, match: 78, complexity: 65, stars: 5, posted: "2026-09-08", description: "Criação de interfaces digitais para produtos web e mobile.", requirements: ["Portfólio", "Figma", "Design System"], benefits: ["Horário flexível", "100% remoto"] },
        { id: 4, title: "Desenvolvedor Full Stack", company: "Innovation Tech", location: "Belo Horizonte - MG", area: "TI", type: "CLT", level: "Sênior", salary: 12000, match: 90, complexity: 85, stars: 5, posted: "2026-09-05", description: "Liderança técnica de squad, desenvolvimento de APIs.", requirements: ["Node.js", "React", "Microserviços"], benefits: ["PLR", "Stock options"] },
        { id: 5, title: "Jovem Aprendiz - Administrativo", company: "Empresa XYZ", location: "São Paulo - SP", area: "Administrativo", type: "Estágio", level: "Sem experiência", salary: 1500, match: 95, complexity: 20, stars: 4, posted: "2026-09-14", description: "Programa de aprendizagem com treinamento completo.", requirements: ["Ensino médio", "Boa comunicação"], benefits: ["Vale transporte", "Curso profissionalizante"] }
        // (Adicione as outras 10 vagas aqui conforme seu código original)
    ];

    const state = {
        filters: { search: '', location: '', areas: [], types: [], levels: [], salaryRanges: [], minMatch: 0 },
        sortBy: 'relevance',
        appliedVacancies: JSON.parse(localStorage.getItem('appliedVacancies') || '[]')
    };

    const elements = {
        mainSearchInput: document.getElementById('main-search-input'),
        locationInput: document.getElementById('location-input'),
        btnMainSearch: document.getElementById('btn-main-search'),
        filterArea: document.getElementById('filter-area'),
        filterType: document.getElementById('filter-type'),
        filterLevel: document.getElementById('filter-level'),
        filterSalary: document.getElementById('filter-salary'),
        matchSlider: document.getElementById('match-slider'),
        matchValue: document.getElementById('match-value'),
        sortSelect: document.getElementById('sort-select'),
        resultsGrid: document.getElementById('results-grid'),
        resultsCount: document.getElementById('results-count'),
        resultsSubtitle: document.getElementById('results-subtitle'),
        emptyState: document.getElementById('empty-state'),
        btnClearFilters: document.getElementById('btn-clear-filters'),
        btnClearAll: document.getElementById('btn-clear-all'),
        modalOverlay: document.getElementById('modal-overlay'),
        modalContent: document.getElementById('modal-content'),
        modalClose: document.getElementById('modal-close')
    };

    function formatSalary(value) { return 'R$ ' + value.toLocaleString('pt-BR'); }
    function getStarsHTML(count) { return '★'.repeat(count) + '☆'.repeat(5 - count); }
    function getComplexityLabel(value) {
        if (value < 30) return 'Baixo';
        if (value < 60) return 'Médio';
        if (value < 85) return 'Alto';
        return 'Muito Alto';
    }

    function matchesFilters(vacancy) {
        const { areas, types, levels, salaryRanges, minMatch } = state.filters;
        if (areas.length > 0 && !areas.includes(vacancy.area)) return false;
        if (types.length > 0 && !types.includes(vacancy.type)) return false;
        if (levels.length > 0 && !levels.includes(vacancy.level)) return false;
        if (minMatch > 0 && vacancy.match < minMatch) return false;

        if (salaryRanges.length > 0) {
            const matchesSalary = salaryRanges.some(range => {
                if (range === '0-2000') return vacancy.salary <= 2000;
                if (range === '2000-4000') return vacancy.salary > 2000 && vacancy.salary <= 4000;
                if (range === '4000-7000') return vacancy.salary > 4000 && vacancy.salary <= 7000;
                if (range === '7000-12000') return vacancy.salary > 7000 && vacancy.salary <= 12000;
                if (range === '12000+') return vacancy.salary > 12000;
                return false;
            });
            if (!matchesSalary) return false;
        }
        return true;
    }

    function sortVacancies(vacancies) {
        const sorted = [...vacancies];
        if (state.sortBy === 'match') return sorted.sort((a, b) => b.match - a.match);
        if (state.sortBy === 'salary-desc') return sorted.sort((a, b) => b.salary - a.salary);
        if (state.sortBy === 'salary-asc') return sorted.sort((a, b) => a.salary - b.salary);
        if (state.sortBy === 'recent') return sorted.sort((a, b) => new Date(b.posted) - new Date(a.posted));
        return sorted.sort((a, b) => b.match !== a.match ? b.match - a.match : new Date(b.posted) - new Date(a.posted));
    }

    function renderVacancyCard(vacancy) {
        return `
            <div class="vacancy-card" data-id="${vacancy.id}">
                <div class="vacancy-card-header">
                    <h3>${vacancy.title}</h3>
                    <span class="match-badge">${vacancy.match}% Match</span>
                </div>
                <div class="vacancy-company">${vacancy.company}</div>
                <div class="vacancy-tags">
                    <span class="tag">${vacancy.area}</span>
                    <span class="tag">${vacancy.type}</span>
                    <span class="tag">${vacancy.level}</span>
                    <span class="tag location">📍 ${vacancy.location}</span>
                    <span class="tag salary">💰 ${formatSalary(vacancy.salary)}</span>
                </div>
                <p class="vacancy-description">${vacancy.description}</p>
                <div class="vacancy-footer">
                    <div class="complexity">
                        <span>${getComplexityLabel(vacancy.complexity)}</span>
                        <div class="complexity-bar"><div class="complexity-fill" style="width: ${vacancy.complexity}%"></div></div>
                    </div>
                    <div class="stars">${getStarsHTML(vacancy.stars)}</div>
                </div>
            </div>`;
    }

    function renderResults() {
        let filtered = vacanciesDatabase.filter(v => {
            const matchSearch = !state.filters.search || v.title.toLowerCase().includes(state.filters.search) || v.company.toLowerCase().includes(state.filters.search);
            const matchLocation = !state.filters.location || v.location.toLowerCase().includes(state.filters.location.toLowerCase());
            return matchSearch && matchLocation && matchesFilters(v);
        });

        filtered = sortVacancies(filtered);
        elements.resultsCount.textContent = `${filtered.length} vaga${filtered.length !== 1 ? 's' : ''} encontrada${filtered.length !== 1 ? 's' : ''}`;
        elements.resultsSubtitle.textContent = filtered.length > 0 ? `Melhor match: ${filtered[0].match}% • Ordenado por: ${state.sortBy === 'relevance' ? 'Relevância' : state.sortBy}` : 'Ajuste os filtros para refinar sua busca';

        if (filtered.length === 0) {
            elements.resultsGrid.style.display = 'none';
            elements.emptyState.style.display = 'flex';
        } else {
            elements.resultsGrid.style.display = 'grid';
            elements.emptyState.style.display = 'none';
            elements.resultsGrid.innerHTML = filtered.map(renderVacancyCard).join('');
            document.querySelectorAll('.vacancy-card').forEach(card => {
                card.addEventListener('click', () => openModal(parseInt(card.dataset.id)));
            });
        }
    }

    function openModal(id) {
        const v = vacanciesDatabase.find(vac => vac.id === id);
        if (!v) return;
        const isApplied = state.appliedVacancies.includes(v.id);

        elements.modalContent.innerHTML = `
            <div class="modal-header">
                <h2>${v.title}</h2>
                <div class="modal-company">${v.company}</div>
                <div class="modal-meta">
                    <span class="tag">${v.area}</span><span class="tag">${v.type}</span><span class="tag">${v.level}</span>
                    <span class="tag location">📍 ${v.location}</span><span class="tag salary">💰 ${formatSalary(v.salary)}</span>
                    <span class="match-badge">${v.match}% Match</span>
                </div>
            </div>
            <div class="modal-section"><h4>📋 Sobre a vaga</h4><p>${v.description}</p></div>
            <div class="modal-section"><h4>✅ Requisitos</h4><ul>${v.requirements.map(r => `<li>${r}</li>`).join('')}</ul></div>
            <div class="modal-section"><h4>🎁 Benefícios</h4><ul>${v.benefits.map(b => `<li>${b}</li>`).join('')}</ul></div>
            <div class="modal-footer">
                <button class="btn-apply" id="btn-apply-modal" ${isApplied ? 'disabled' : ''}>${isApplied ? '✓ Candidatura enviada' : 'Candidatar-se agora'}</button>
                <button class="btn-save" id="btn-save-modal">${isApplied ? 'Remover candidatura' : 'Salvar para depois'}</button>
            </div>`;

        elements.modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        document.getElementById('btn-apply-modal').addEventListener('click', () => {
            if (!state.appliedVacancies.includes(v.id)) {
                state.appliedVacancies.push(v.id);
                localStorage.setItem('appliedVacancies', JSON.stringify(state.appliedVacancies));
                alert('✅ Candidatura enviada com sucesso!');
                closeModal();
                renderResults();
            }
        });

        document.getElementById('btn-save-modal').addEventListener('click', () => {
            const idx = state.appliedVacancies.indexOf(v.id);
            if (idx > -1) state.appliedVacancies.splice(idx, 1);
            else state.appliedVacancies.push(v.id);
            localStorage.setItem('appliedVacancies', JSON.stringify(state.appliedVacancies));
            closeModal();
            renderResults();
        });
    }

    function closeModal() {
        elements.modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    function getCheckedValues(container) {
        return container ? Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value) : [];
    }

    function updateFilters() {
        state.filters.areas = getCheckedValues(elements.filterArea);
        state.filters.types = getCheckedValues(elements.filterType);
        state.filters.levels = getCheckedValues(elements.filterLevel);
        state.filters.salaryRanges = getCheckedValues(elements.filterSalary);
        renderResults();
    }

    function clearAllFilters() {
        state.filters = { search: '', location: '', areas: [], types: [], levels: [], salaryRanges: [], minMatch: 0 };
        if (elements.mainSearchInput) elements.mainSearchInput.value = '';
        if (elements.locationInput) elements.locationInput.value = '';
        if (elements.matchSlider) { elements.matchSlider.value = 0; elements.matchValue.textContent = '0%'; }
        // ✅ CORREÇÃO: Alterado de '.filter-option' para '.vb-chip' para bater com o HTML
        document.querySelectorAll('.vb-chip input[type="checkbox"]').forEach(cb => cb.checked = false);
        renderResults();
    }

    // Event Listeners
    elements.btnMainSearch?.addEventListener('click', () => {
        state.filters.search = elements.mainSearchInput?.value.trim().toLowerCase() || '';
        state.filters.location = elements.locationInput?.value.trim().toLowerCase() || '';
        renderResults();
    });

    [elements.filterArea, elements.filterType, elements.filterLevel, elements.filterSalary].forEach(el => {
        el?.addEventListener('change', updateFilters);
    });

    elements.matchSlider?.addEventListener('input', (e) => {
        elements.matchValue.textContent = e.target.value + '%';
        state.filters.minMatch = parseInt(e.target.value);
        renderResults();
    });

    elements.sortSelect?.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        renderResults();
    });

    elements.btnClearFilters?.addEventListener('click', clearAllFilters);
    elements.btnClearAll?.addEventListener('click', clearAllFilters);
    elements.modalClose?.addEventListener('click', closeModal);

    elements.modalOverlay?.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.modalOverlay?.classList.contains('active')) closeModal();
    });

    // Toggle de Filtros
    const filtersToggle = document.getElementById('filters-toggle');
    const filtersPanel = document.getElementById('filters-panel');
    const filtersLabel = document.getElementById('filters-toggle-label');

    if (filtersToggle && filtersPanel) {
        filtersToggle.addEventListener('click', () => {
            const isOpen = !filtersPanel.hidden;
            filtersPanel.hidden = isOpen;
            filtersToggle.classList.toggle('is-open', !isOpen);
            filtersToggle.setAttribute('aria-expanded', String(!isOpen));
            if (filtersLabel) filtersLabel.textContent = isOpen ? 'Ver filtros' : 'Ocultar filtros';
        });
    }

    renderResults();
    console.log('✅ Sistema de busca de vagas inicializado.');
});