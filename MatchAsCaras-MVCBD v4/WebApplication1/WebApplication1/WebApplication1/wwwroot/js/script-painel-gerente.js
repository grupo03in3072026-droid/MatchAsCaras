/* ===================================================================
   SCRIPT-PAINEL-GERENTE.JS - Dashboard do Gerente (Gerente/Index)
   Atualizado para integrar com o novo HTML (.pg- classes) e MVC
   =================================================================== */
document.addEventListener('DOMContentLoaded', () => {

    // ===== 1. DADOS DE EXEMPLO =====
    const vagasData = [
        { id: 1, titulo: "Desenvolvedor Front-End Pleno", status: "ativa", area: "TI", tipo: "CLT", localizacao: "São Paulo - SP", candidatos: 45, entrevistas: 8, diasPublicada: 12 },
        { id: 2, titulo: "Analista de Marketing Digital", status: "ativa", area: "Marketing", tipo: "CLT", localizacao: "Remoto", candidatos: 67, entrevistas: 12, diasPublicada: 8 },
        { id: 3, titulo: "Designer UX/UI", status: "pausada", area: "Design", tipo: "PJ", localizacao: "Rio de Janeiro - RJ", candidatos: 34, entrevistas: 5, diasPublicada: 20 },
        { id: 4, titulo: "Gerente de Projetos", status: "preenchida", area: "Gestão", tipo: "CLT", localizacao: "Belo Horizonte - MG", candidatos: 89, entrevistas: 15, diasPublicada: 35 }
    ];

    const candidatosData = [
        { id: 1, nome: "Ana Silva", vaga: "Desenvolvedor Front-End Pleno", habilidades: ["React", "TypeScript", "CSS"], match: 92 },
        { id: 2, nome: "Carlos Santos", vaga: "Analista de Marketing Digital", habilidades: ["Google Ads", "SEO", "Analytics"], match: 87 },
        { id: 3, nome: "Mariana Costa", vaga: "Designer UX/UI", habilidades: ["Figma", "Design System", "Pesquisa"], match: 85 },
        { id: 4, nome: "Pedro Oliveira", vaga: "Desenvolvedor Front-End Pleno", habilidades: ["Vue.js", "JavaScript", "HTML"], match: 78 }
    ];

    // ===== 2. FUNÇÕES DE RENDERIZAÇÃO =====
    function renderVagas() {
        const vagasGrid = document.getElementById('vagas-grid');
        if (!vagasGrid) return;

        vagasGrid.innerHTML = vagasData.map(vaga => `
            <div class="vaga-card" data-id="${vaga.id}">
                <div class="vaga-header">
                    <h3>${vaga.titulo}</h3>
                    <span class="status-badge ${vaga.status}">${vaga.status}</span>
                </div>
                <div class="vaga-meta">
                    <span class="vaga-tag">${vaga.area}</span>
                    <span class="vaga-tag">${vaga.tipo}</span>
                    <span class="vaga-tag">📍 ${vaga.localizacao}</span>
                </div>
                <div class="vaga-stats">
                    <div class="vaga-stat"><strong>${vaga.candidatos}</strong><span>Candidatos</span></div>
                    <div class="vaga-stat"><strong>${vaga.entrevistas}</strong><span>Entrevistas</span></div>
                    <div class="vaga-stat"><strong>${vaga.diasPublicada}d</strong><span>Publicada</span></div>
                </div>
                <div class="vaga-actions">
                    <button class="btn-vaga btn-vaga-primary btn-ver-candidatos">Ver Candidatos</button>
                    <button class="btn-vaga btn-vaga-secondary btn-editar-vaga">Editar</button>
                </div>
            </div>
        `).join('');
    }

    function renderCandidatos() {
        const candidatosList = document.getElementById('candidatos-list');
        if (!candidatosList) return;

        candidatosList.innerHTML = candidatosData.map(candidato => `
            <div class="candidato-card" data-id="${candidato.id}">
                <div class="candidato-avatar">${candidato.nome.charAt(0)}</div>
                <div class="candidato-info">
                    <h4>${candidato.nome}</h4>
                    <p>Candidatou-se para: ${candidato.vaga}</p>
                    <div class="candidato-tags">
                        ${candidato.habilidades.map(h => `<span class="candidato-tag">${h}</span>`).join('')}
                    </div>
                </div>
                <div class="candidato-match">
                    <div class="match-score">${candidato.match}%</div>
                    <div class="match-label">Match</div>
                </div>
            </div>
        `).join('');
    }

    // ===== 3. ATUALIZAÇÃO DINÂMICA (Data, Saudação e Funil) =====
    function updateDashboardMeta() {
        // Data e Saudação
        const saudacaoEl = document.getElementById('saudacao');
        const dataHojeEl = document.getElementById('data-hoje');

        if (saudacaoEl) {
            const h = new Date().getHours();
            saudacaoEl.textContent = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
        }
        if (dataHojeEl) {
            const d = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
            dataHojeEl.textContent = d.charAt(0).toUpperCase() + d.slice(1);
        }

        // Estatísticas do Funil (Calculadas dinamicamente a partir dos dados)
        const totalCandidatos = vagasData.reduce((sum, v) => sum + v.candidatos, 0);
        const totalEntrevistas = vagasData.reduce((sum, v) => sum + v.entrevistas, 0);
        const vagasAtivas = vagasData.filter(v => v.status === 'ativa').length;
        const vagasPreenchidas = vagasData.filter(v => v.status === 'preenchida').length;

        const elCandidatos = document.getElementById('stat-candidatos');
        const elVagasAtivas = document.getElementById('stat-vagas-ativas');
        const elEntrevistas = document.getElementById('stat-entrevistas');
        const elContratados = document.getElementById('stat-contratados');

        if (elCandidatos) elCandidatos.textContent = totalCandidatos;
        if (elVagasAtivas) elVagasAtivas.textContent = vagasAtivas;
        if (elEntrevistas) elEntrevistas.textContent = totalEntrevistas;
        if (elContratados) elContratados.textContent = vagasPreenchidas;
    }

    // ===== 4. EVENT LISTENERS (Delegação de Eventos Profissional) =====
    // Em vez de "onclick" no HTML, usamos delegação no container. É mais limpo e seguro.
    const vagasGrid = document.getElementById('vagas-grid');
    if (vagasGrid) {
        vagasGrid.addEventListener('click', (e) => {
            const btnCandidatos = e.target.closest('.btn-ver-candidatos');
            const btnEditar = e.target.closest('.btn-editar-vaga');
            const card = e.target.closest('.vaga-card');

            if (!card) return;
            const titulo = card.querySelector('h3').textContent;
            const vagaId = card.dataset.id;

            if (btnCandidatos) {
                // No futuro, troque o alert por: window.location.href = `/Gerente/Candidatos?vagaId=${vagaId}`;
                alert(`Ver candidatos da vaga: ${titulo} (ID: ${vagaId})`);
            }
            if (btnEditar) {
                alert(`Editar vaga: ${titulo} (ID: ${vagaId})`);
            }
        });
    }

    // ===== 5. INICIALIZAÇÃO =====
    updateDashboardMeta();
    renderVagas();
    renderCandidatos();

    console.log('Painel do Gerente carregado com sucesso!');
});