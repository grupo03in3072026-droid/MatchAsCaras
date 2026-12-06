/* ===================================================================
   GLOBAL.JS - Lógica compartilhada em todas as páginas
   =================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar Tema
    //const savedTheme = localStorage.getItem('theme') || 'dark';
    //document.documentElement.setAttribute('data-theme', savedTheme);

    // 2. Lógica do Botão de Tema
    const themeButton = document.querySelector('.theme-toggle');
    if (themeButton) {
        themeButton.setAttribute('role', 'button');
        themeButton.setAttribute('tabindex', '0');
        themeButton.setAttribute('aria-label', 'Alternar tema');

        const toggleTheme = () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        };

        themeButton.addEventListener('click', toggleTheme);
        themeButton.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTheme(); }
        });
    }

    // 3. Fechar Modais ao clicar fora ou pressionar ESC
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            e.target.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal-overlay.active');
            if (activeModal) {
                activeModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('footerMenuBtn');
    const menu = document.getElementById('footerMenu');
    const overlay = document.getElementById('menuOverlay');
    const closeBtn = document.getElementById('menuCloseBtn');

    function openMenu() {
        menu?.classList.add('active');
        overlay?.classList.add('active');
        menuBtn?.classList.add('active');
        document.body.style.overflow = 'hidden'; // Impede rolagem do fundo
    }

    function closeMenu() {
        menu?.classList.remove('active');
        overlay?.classList.remove('active');
        menuBtn?.classList.remove('active');
        document.body.style.overflow = ''; // Restaura rolagem
    }

    // Abrir/Fechar ao clicar no botão hambúrguer
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            menu.classList.contains('active') ? closeMenu() : openMenu();
        });
    }

    // Fechar ao clicar no "X" ou no fundo escuro
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    if (overlay) overlay.addEventListener('click', closeMenu);

    // Fechar ao pressionar a tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu?.classList.contains('active')) {
            closeMenu();
        }
    });
});