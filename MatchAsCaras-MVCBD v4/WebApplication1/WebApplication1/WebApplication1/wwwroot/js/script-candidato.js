/* ===================================================================
   SCRIPT-CANDIDATOS.JS - Busca de Candidatos (Gerente)
   =================================================================== */
document.addEventListener('DOMContentLoaded', () => {

    // ===== BANCO DE DADOS DE CANDIDATOS =====
    const candidatesDatabase = [
        { id: 1, nome: "Ana Silva", idade: 24, cidade: "São Paulo", estado: "SP", email: "ana.silva@email.com", telefone: "(11) 98765-4321", formacao: "Superior Completo", area: "TI", experiencia: "1-3 anos", disponibilidade: "Integral", pretensao: 5500, match: 92, bio: "Desenvolvedora front-end apaixonada por criar interfaces acessíveis.", habilidadesTecnicas: ["React", "TypeScript", "JavaScript", "CSS", "Git"], softSkills: ["Comunicação", "Trabalho em Equipe", "Resolução de Problemas"], projetos: "Contribuidora em projetos open source.", idiomas: "Português (nativo), Inglês (avançado)", registered: "2026-09-10" },
        { id: 2, nome: "Carlos Santos", idade: 28, cidade: "Rio de Janeiro", estado: "RJ", email: "carlos.santos@email.com", telefone: "(21) 97654-3210", formacao: "Pós-graduação", area: "Marketing", experiencia: "3-5 anos", disponibilidade: "Integral", pretensao: 7000, match: 87, bio: "Analista de marketing digital com foco em performance.", habilidadesTecnicas: ["Google Ads", "Meta Ads", "SEO", "Analytics"], softSkills: ["Criatividade", "Análise de Dados", "Liderança"], projetos: "Gerenciou campanhas com budget de R$ 500k+.", idiomas: "Português (nativo), Inglês (fluente)", registered: "2026-09-12" },
        { id: 3, nome: "Mariana Costa", idade: 22, cidade: "Belo Horizonte", estado: "MG", email: "mariana.costa@email.com", telefone: "(31) 96543-2109", formacao: "Superior Incompleto", area: "Design", experiencia: "Até 1 ano", disponibilidade: "Estágio", pretensao: 2000, match: 85, bio: "Estudante de Design Gráfico com paixão por UX/UI.", habilidadesTecnicas: ["Figma", "Adobe XD", "Photoshop"], softSkills: ["Criatividade", "Empatia", "Organização"], projetos: "Redesign de app universitário premiado.", idiomas: "Português (nativo), Inglês (intermediário)", registered: "2026-09-08" },
        { id: 4, nome: "Pedro Oliveira", idade: 35, cidade: "Curitiba", estado: "PR", email: "pedro.oliveira@email.com", telefone: "(41) 95432-1098", formacao: "Superior Completo", area: "TI", experiencia: "5+ anos", disponibilidade: "Integral", pretensao: 12000, match: 90, bio: "Tech Lead com experiência em arquitetura de microserviços.", habilidadesTecnicas: ["Node.js", "React", "PostgreSQL", "Docker", "AWS"], softSkills: ["Liderança", "Mentoria", "Comunicação"], projetos: "Liderou migração de monolito para microserviços.", idiomas: "Português (nativo), Inglês (fluente)", registered: "2026-09-05" },
        { id: 5, nome: "Lucas Mendes", idade: 19, cidade: "São Paulo", estado: "SP", email: "lucas.mendes@email.com", telefone: "(11) 93210-9876", formacao: "Ensino Médio", area: "Administrativo", experiencia: "Sem experiência", disponibilidade: "Estágio", pretensao: 1500, match: 95, bio: "Jovem aprendiz em busca da primeira oportunidade.", habilidadesTecnicas: ["Pacote Office", "Redes Sociais", "Informática Básica"], softSkills: ["Proatividade", "Organização", "Trabalho em Equipe"], projetos: "Voluntário em projeto social de alfabetização digital.", idiomas: "Português (nativo)", registered: "2026-09-14" }
    ];

    const state = {
        filters: { search: '', location: '', educations: [], areas: [], availabilities: [], levels: [], salaryRanges: [], minMatch: 0 },
        sortBy: 'relevance',
        savedCandidates: JSON.parse(localStorage.getItem('savedCandidates') || '[]')
    };

    const elements = {
        mainSearchInput: document.getElementById('main-search-input'),
        locationInput: document.getElementById('location-input'),
        btnMainSearch: document.getElementById('btn-main-search'),
        filterEducation: document.getElementById('filter-education'),
        filterArea: document.getElementById('filter-area'),
        filterAvailability: document.getElementById('filter-availability'),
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
    function formatDate(dateString) { return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); }
    function getInitials(name) { return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase(); }

    function matchesFilters(candidate) {
        const { educations, areas, availabilities, levels, salaryRanges, minMatch } = state.filters;
        if (educations.length > 0 && !educations.includes(candidate.formacao)) return false;
        if (areas.length > 0 && !areas.includes(candidate.area)) return false;
        if (availabilities.length > 0 && !availabilities.includes(candidate.disponibilidade)) return false;
        if (levels.length > 0 && !levels.includes(candidate.experiencia)) return false;
        if (minMatch > 0 && candidate.match < minMatch) return false;
        if (salaryRanges.length > 0) {
            const match = salaryRanges.some(range => {
                if (range === '0-2000') return candidate.pretensao <= 2000;
                if (range === '2000-4000') return candidate.pretensao > 2000 && candidate.pretensao <= 4000;
                if (range === '4000-7000') return candidate.pretensao > 4000 && candidate.pretensao <= 7000;
                if (range === '7000-12000') return candidate.pretensao > 7000 && candidate.pretensao <= 12000;
                if (range === '12000+') return candidate.pretensao > 12000;
                return false;
            });
            if (!match) return false;
        }
        return true;
    }

    function matchesSearch(candidate, term) {
        if (!term) return true;
        const t = term.toLowerCase();
        return candidate.nome.toLowerCase().includes(t) || candidate.bio.toLowerCase().includes(t) || candidate.area.toLowerCase().includes(t) || candidate.habilidadesTecnicas.some(h => h.toLowerCase().includes(t));
    }

    function matchesLocation(candidate, location) {
        if (!location) return true;
        const l = location.toLowerCase();
        return candidate.cidade.toLowerCase().includes(l) || candidate.estado.toLowerCase().includes(l) || candidate.cidade.toLowerCase() === 'remoto';
    }

    function sortCandidates(candidates) {
        const sorted = [...candidates];
        if (state.sortBy === 'match') return sorted.sort((a, b) => b.match - a.match);
        if (state.sortBy === 'salary-asc') return sorted.sort((a, b) => a.pretensao - b.pretensao);
        if (state.sortBy === 'salary-desc') return sorted.sort((a, b) => b.pretensao - a.pretensao);
        if (state.sortBy === 'recent') return sorted.sort((a, b) => new Date(b.registered) - new Date(a.registered));
        return sorted.sort((a, b) => b.match !== a.match ? b.match - a.match : new Date(b.registered) - new Date(a.registered));
    }

    function renderCandidateCard(candidate) {
        const softSkillsLevel = Math.min(5, Math.max(1, Math.ceil(candidate.softSkills.length / 2)));
        return `
            <div class="candidate-card" data-id="${candidate.id}">
                <div class="candidate-header">
                    <div class="candidate-avatar">${getInitials(candidate.nome)}</div>
                    <div class="candidate-basic">
                        <h3>${candidate.nome}</h3>
                        <div class="candidate-location">📍 ${candidate.cidade} - ${candidate.estado}</div>
                    </div>
                    <span class="match-badge">${candidate.match}% Match</span>
                </div>
                <p class="candidate-bio">${candidate.bio}</p>
                <div class="candidate-tags">
                    <span class="tag">${candidate.area}</span>
                    <span class="tag education">${candidate.formacao}</span>
                    <span class="tag availability">${candidate.disponibilidade}</span>
                    <span class="tag salary"> ${formatSalary(candidate.pretensao)}</span>
                </div>
                <div class="candidate-footer">
                    <div class="candidate-meta"><span>Experiência</span><strong>${candidate.experiencia}</strong></div>
                    <div class="soft-skills-preview">${Array.from({ length: 5 }).map((_, i) => `<div class="skill-dot ${i < softSkillsLevel ? '' : 'empty'}"></div>`).join('')}</div>
                </div>
            </div>
        `;
    }

    function renderResults() {
        let filtered = candidatesDatabase.filter(c => matchesSearch(c, state.filters.search) && matchesLocation(c, state.filters.location) && matchesFilters(c));
        filtered = sortCandidates(filtered);

        elements.resultsCount.textContent = `${filtered.length} candidato${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`;
        elements.resultsSubtitle.textContent = filtered.length > 0 ? `Melhor match: ${filtered[0].match}%` : 'Ajuste os filtros para refinar sua busca';

        if (filtered.length === 0) {
            elements.resultsGrid.style.display = 'none';
            elements.emptyState.style.display = 'block';
        } else {
            elements.resultsGrid.style.display = 'grid';
            elements.emptyState.style.display = 'none';
            elements.resultsGrid.innerHTML = filtered.map(renderCandidateCard).join('');
            document.querySelectorAll('.candidate-card').forEach(card => {
                card.addEventListener('click', () => openModal(parseInt(card.dataset.id)));
            });
        }
    }

    function openModal(id) {
        const candidate = candidatesDatabase.find(c => c.id === id);
        if (!candidate) return;
        const isSaved = state.savedCandidates.includes(candidate.id);

        elements.modalContent.innerHTML = `
            <div class="modal-header">
                <div class="modal-avatar">${getInitials(candidate.nome)}</div>
                <div class="modal-header-info">
                    <h2>${candidate.nome}</h2>
                    <div class="modal-location"> ${candidate.cidade} - ${candidate.estado} • ${candidate.idade} anos</div>
                    <div class="modal-meta">
                        <span class="tag">${candidate.area}</span>
                        <span class="tag education">${candidate.formacao}</span>
                        <span class="tag availability">${candidate.disponibilidade}</span>
                        <span class="tag salary"> ${formatSalary(candidate.pretensao)}</span>
                        <span class="match-badge">${candidate.match}% Match</span>
                    </div>
                </div>
            </div>
            <div class="modal-section"><h4>📋 Sobre o candidato</h4><p>${candidate.bio}</p></div>
            <div class="modal-section"><h4>💻 Habilidades Técnicas</h4><div class="skills-grid">${candidate.habilidadesTecnicas.map(h => `<span class="skill-tag">${h}</span>`).join('')}</div></div>
            <div class="modal-section"><h4> Soft Skills</h4><div class="soft-skills-list">${candidate.softSkills.map(s => `<span class="soft-skill-tag">${s}</span>`).join('')}</div></div>
            <div class="modal-section"><h4>🚀 Projetos e Experiência</h4><p>${candidate.projetos}</p></div>
            <div class="modal-section"><h4>📊 Informações Adicionais</h4>
                <div class="info-grid">
                    <div class="info-item"><span>Experiência</span><strong>${candidate.experiencia}</strong></div>
                    <div class="info-item"><span>Idiomas</span><strong>${candidate.idiomas}</strong></div>
                    <div class="info-item"><span>E-mail</span><strong>${candidate.email}</strong></div>
                    <div class="info-item"><span>Telefone</span><strong>${candidate.telefone}</strong></div>
                    <div class="info-item"><span>Cadastrado em</span><strong>${formatDate(candidate.registered)}</strong></div>
                    <div class="info-item"><span>Match</span><strong>${candidate.match}%</strong></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-contact" id="btn-contact-modal">${isSaved ? '✓ Candidato salvo' : 'Entrar em contato'}</button>
                <button class="btn-save" id="btn-save-modal">${isSaved ? 'Remover dos salvos' : 'Salvar candidato'}</button>
            </div>
        `;
        elements.modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        document.getElementById('btn-contact-modal').addEventListener('click', () => {
            alert(`📧 E-mail de contato: ${candidate.email}\n\nEm um sistema real, aqui abriria o chat.`);
        });
        document.getElementById('btn-save-modal').addEventListener('click', () => {
            const index = state.savedCandidates.indexOf(candidate.id);
            if (index > -1) { state.savedCandidates.splice(index, 1); alert('Candidato removido dos salvos.'); }
            else { state.savedCandidates.push(candidate.id); alert(`✅ ${candidate.nome} salvo com sucesso!`); }
            localStorage.setItem('savedCandidates', JSON.stringify(state.savedCandidates));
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
        state.filters.educations = getCheckedValues(elements.filterEducation);
        state.filters.areas = getCheckedValues(elements.filterArea);
        state.filters.availabilities = getCheckedValues(elements.filterAvailability);
        state.filters.levels = getCheckedValues(elements.filterLevel);
        state.filters.salaryRanges = getCheckedValues(elements.filterSalary);
        renderResults();
    }

    function clearAllFilters() {
        state.filters = { search: '', location: '', educations: [], areas: [], availabilities: [], levels: [], salaryRanges: [], minMatch: 0 };
        if (elements.mainSearchInput) elements.mainSearchInput.value = '';
        if (elements.locationInput) elements.locationInput.value = '';
        if (elements.matchSlider) { elements.matchSlider.value = 0; elements.matchValue.textContent = '0%'; }
        document.querySelectorAll('.filter-option input[type="checkbox"]').forEach(cb => cb.checked = false);
        renderResults();
    }

    // Event Listeners
    elements.btnMainSearch?.addEventListener('click', () => {
        state.filters.search = elements.mainSearchInput?.value.trim().toLowerCase() || '';
        state.filters.location = elements.locationInput?.value.trim().toLowerCase() || '';
        renderResults();
    });

    elements.mainSearchInput?.addEventListener('keypress', (e) => { if (e.key === 'Enter') { state.filters.search = e.target.value.trim().toLowerCase(); renderResults(); } });
    elements.locationInput?.addEventListener('keypress', (e) => { if (e.key === 'Enter') { state.filters.location = e.target.value.trim().toLowerCase(); renderResults(); } });

    [elements.filterEducation, elements.filterArea, elements.filterAvailability, elements.filterLevel, elements.filterSalary].forEach(el => { el?.addEventListener('change', updateFilters); });

    elements.matchSlider?.addEventListener('input', (e) => {
        elements.matchValue.textContent = e.target.value + '%';
        state.filters.minMatch = parseInt(e.target.value);
        renderResults();
    });

    elements.sortSelect?.addEventListener('change', (e) => { state.sortBy = e.target.value; renderResults(); });
    elements.btnClearFilters?.addEventListener('click', clearAllFilters);
    elements.btnClearAll?.addEventListener('click', clearAllFilters);
    elements.modalClose?.addEventListener('click', closeModal);
    elements.modalOverlay?.addEventListener('click', (e) => { if (e.target === elements.modalOverlay) closeModal(); });

    renderResults();
    console.log('Sistema de busca de candidatos inicializado com', candidatesDatabase.length, 'candidatos.');
});