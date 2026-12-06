// ===== DADOS DA EMPRESA =====
const companyData = {
    nome: "Tech Solutions Ltda",
    inicial: "T",
    tagline: "Inovação em tecnologia para transformar o futuro",
    localizacao: "São Paulo - SP",
    segmento: "Tecnologia da Informação",
    porte: "Média empresa (150-500 funcionários)",
    sobre: "A Tech Solutions Ltda é uma empresa líder em soluções tecnológicas, fundada em 2010 com a missão de transformar negócios através da inovação.\n\nNossa equipe é composta por profissionais apaixonados por tecnologia, comprometidos com a excelência e com um ambiente de trabalho colaborativo.",
    endereco: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
    email: "contato@techsolutions.com.br",
    telefone: "(11) 3456-7890",
    website: "www.techsolutions.com.br",
    logo: null,
    estatisticas: { vagas: 12, candidatos: 247, contratados: 18, avaliacao: 4.8 }
};

// ===== BENEFÍCIOS =====
const benefits = [
    { icon: "💰", nome: "Vale Refeição" }, { icon: "🏥", nome: "Plano de Saúde" },
    { icon: "🦷", nome: "Plano Odontológico" }, { icon: "🏋️", nome: "Gympass" },
    { icon: "🏠", nome: "Home Office Híbrido" }, { icon: "📚", nome: "Auxílio Educação" },
    { icon: "🎂", nome: "Day off no Aniversário" }, { icon: "💼", nome: "PLR" },
    { icon: "🚗", nome: "Vale Transporte" }, { icon: "📈", nome: "Previdência Privada" },
    { icon: "🎯", nome: "Stock Options" }, { icon: "🧘", nome: "Apoio Mental" }
];

// ===== VAGAS ATIVAS =====
const vacancies = [
    { titulo: "Desenvolvedor Front-End Pleno", status: "ativa", area: "TI", tipo: "CLT", candidatos: 45, dias: 12 },
    { titulo: "Analista de Marketing Digital", status: "ativa", area: "Marketing", tipo: "CLT", candidatos: 67, dias: 8 },
    { titulo: "Designer UX/UI", status: "pausada", area: "Design", tipo: "PJ", candidatos: 34, dias: 20 },
    { titulo: "Tech Lead - React", status: "ativa", area: "TI", tipo: "CLT", candidatos: 23, dias: 5 },
    { titulo: "Estagiário de TI", status: "ativa", area: "TI", tipo: "Estágio", candidatos: 89, dias: 15 },
    { titulo: "Analista de RH", status: "ativa", area: "RH", tipo: "CLT", candidatos: 56, dias: 10 }
];

// ===== AVALIAÇÕES =====
const reviews = [
    { autor: "Ana Silva", inicial: "A", cargo: "Desenvolvedora Front-End", estrelas: 5, texto: "Excelente ambiente de trabalho! A empresa valoriza muito o desenvolvimento profissional.", data: "15 Ago 2026" },
    { autor: "Carlos Santos", inicial: "C", cargo: "Analista de Marketing", estrelas: 5, texto: "Processo seletivo muito bem estruturado e transparente. Desde a primeira entrevista me senti acolhido.", data: "02 Set 2026" },
    { autor: "Mariana Costa", inicial: "M", cargo: "Candidata", estrelas: 4, texto: "Ótima experiência no processo seletivo. Comunicação clara em todas as etapas.", data: "28 Ago 2026" },
    { autor: "Pedro Oliveira", inicial: "P", cargo: "Tech Lead", estrelas: 5, texto: "Ambiente desafiador e inovador. Tenho autonomia para tomar decisões e a empresa investe pesado em tecnologia.", data: "20 Ago 2026" }
];

// ===== FUNÇÕES DE RENDERIZAÇÃO =====
function renderBenefits() {
    const benefitsGrid = document.getElementById('benefits-grid');
    if (!benefitsGrid) return;
    benefitsGrid.innerHTML = benefits.map(benefit => `
        <div class="benefit-card">
            <div class="benefit-icon">${benefit.icon}</div>
            <span>${benefit.nome}</span>
        </div>
    `).join('');
}

function renderVacancies() {
    const vacanciesGrid = document.getElementById('vacancies-grid');
    if (!vacanciesGrid) return;
    vacanciesGrid.innerHTML = vacancies.map(vacancy => `
        <div class="vacancy-card">
            <div class="vacancy-header">
                <h3>${vacancy.titulo}</h3>
                <span class="status-badge ${vacancy.status}">${vacancy.status}</span>
            </div>
            <div class="vacancy-tags">
                <span class="vacancy-tag">${vacancy.area}</span>
                <span class="vacancy-tag">${vacancy.tipo}</span>
            </div>
            <div class="vacancy-stats">
                <div class="vacancy-stat"><strong>${vacancy.candidatos}</strong><span>Candidatos</span></div>
                <div class="vacancy-stat"><strong>${vacancy.dias}d</strong><span>Publicada</span></div>
            </div>
        </div>
    `).join('');
}

function renderReviews() {
    const reviewsList = document.getElementById('reviews-list');
    if (!reviewsList) return;
    reviewsList.innerHTML = reviews.map(review => `
        <div class="review-card">
            <div class="review-header">
                <div class="review-author">
                    <div class="review-avatar">${review.inicial}</div>
                    <div class="review-info">
                        <h4>${review.autor}</h4>
                        <span>${review.cargo}</span>
                    </div>
                </div>
                <div class="review-stars">${'★'.repeat(review.estrelas)}${'☆'.repeat(5 - review.estrelas)}</div>
            </div>
            <p class="review-text">"${review.texto}"</p>
            <div class="review-date">${review.data}</div>
        </div>
    `).join('');
}

function populateCompanyData() {
    // Carregar do localStorage (cadastro da empresa)
    const savedData = JSON.parse(localStorage.getItem('companyProfile') || 'null');
    const data = savedData || companyData;

    // Preencher elementos
    const elements = {
        'company-initial': data.inicial,
        'company-name': data.nome || data.nomeFantasia,
        'company-tagline': data.tagline || '',
        'company-location': data.localizacao || data.endereco,
        'company-segment': data.segmento,
        'company-size': data.porte,
        'company-about': data.sobre || data.descricao,
        'company-address': data.endereco || data.localizacao,
        'company-email': data.email || data.emailEmpresa,
        'company-phone': data.telefone || data.telefoneEmpresa,
        'company-website': data.website,
        'stat-vagas': data.estatisticas?.vagas || 0,
        'stat-candidatos': data.estatisticas?.candidatos || 0,
        'stat-contratados': data.estatisticas?.contratados || 0,
        'stat-avaliacao': data.estatisticas?.avaliacao || 0,
        'rating-score': data.estatisticas?.avaliacao || 0
    };

    Object.keys(elements).forEach(id => {
        const element = document.getElementById(id);
        if (element && elements[id] !== undefined && elements[id] !== null && elements[id] !== '') {
            element.textContent = elements[id];
        }
    });

    // ===== LOGO DA EMPRESA (imagem ou inicial) =====
    const logoContainer = document.getElementById('company-logo-container');
    if (logoContainer) {
        if (data.logo) {
            logoContainer.innerHTML = `<img src="${data.logo}" alt="Logo da empresa">`;
        } else {
            const inicial = data.inicial || (data.nome || data.nomeFantasia || 'T').charAt(0).toUpperCase();
            logoContainer.innerHTML = `<span id="company-initial">${inicial}</span>`;
        }
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    populateCompanyData();
    renderBenefits();
    renderVacancies();
    renderReviews();

    console.log('✅ Perfil da empresa carregado com sucesso!');
});