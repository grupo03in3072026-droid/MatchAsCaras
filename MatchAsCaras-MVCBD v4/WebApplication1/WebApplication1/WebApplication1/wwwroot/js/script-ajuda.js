/* ===================================================================
   SCRIPT-AJUDA.JS - Página de Ajuda (Candidato e Gerente)
   =================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tutorialSections = document.querySelectorAll('.tutorial-section');
    const faqItems = document.querySelectorAll('.faq-item');
    const searchInput = document.querySelector('.quick-search input') || document.getElementById('search-input');

    // Navegação entre Tabs
    if (tabButtons.length > 0) {
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-target');
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                tutorialSections.forEach(section => section.classList.remove('active'));

                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.classList.add('active');
                    window.scrollTo({ top: targetSection.offsetTop - 100, behavior: 'smooth' });
                }
            });
        });
        // Destacar primeira seção
        const firstSection = document.getElementById('recomendacoes') || document.getElementById('painel');
        if (firstSection) firstSection.classList.add('active');
    }

    // FAQ Accordion
    faqItems.forEach(item => {
        item.querySelector('.faq-question').addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach(other => other.classList.remove('active'));
            if (!isActive) item.classList.add('active');
        });
    });

    // Busca Rápida
    if (searchInput && tutorialSections.length > 0) {
        searchInput.addEventListener('input', () => {
            const term = searchInput.value.toLowerCase();
            if (term.length < 3) return;

            tutorialSections.forEach(section => {
                if (section.textContent.toLowerCase().includes(term)) {
                    const sectionId = section.id;
                    tabButtons.forEach(btn => {
                        btn.classList.toggle('active', btn.getAttribute('data-target') === sectionId);
                    });
                    tutorialSections.forEach(sec => sec.classList.remove('active'));
                    section.classList.add('active');
                    window.scrollTo({ top: section.offsetTop - 100, behavior: 'smooth' });
                }
            });
        });
    }

    console.log('Sistema de Ajuda inicializado.');
});