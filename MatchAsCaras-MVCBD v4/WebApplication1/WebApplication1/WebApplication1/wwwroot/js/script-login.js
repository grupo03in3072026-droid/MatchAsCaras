// Login (Login.cshtml): alternância candidato/empresa, validação, modo demonstração e Gov.br simulado.
// Os dados ficam só no localStorage (demonstração, sem backend).
(() => {
    const ROLES = {
        candidate: { redirect: '/Candidato/Index', emailLabel: 'E-mail', placeholder: 'seu.email@exemplo.com', demoEmail: 'demo.candidato@exemplo.com' },
        company: { redirect: '/Gerente/Index', emailLabel: 'E-mail corporativo', placeholder: 'contato@empresa.com', demoEmail: 'demo.empresa@exemplo.com' }
    };

    const root = document.getElementById('ac');
    const tabs = [...document.querySelectorAll('.ac-switch [role="tab"]')];
    const form = document.getElementById('ac-form');
    const emailInput = document.getElementById('ac-email');
    const passInput = document.getElementById('ac-senha');
    const rememberBox = document.getElementById('ac-remember');
    const submitBtn = document.getElementById('ac-submit');
    const statusEl = document.getElementById('ac-status');
    const toggleBtn = document.getElementById('ac-toggle-pass');

    const storage = {
        get(key, fallback = null) {
            try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* armazenamento indisponível */ }
        },
        raw(key) {
            try { return localStorage.getItem(key); } catch { return null; }
        },
        setRaw(key, value) {
            try { localStorage.setItem(key, value); } catch { /* idem */ }
        }
    };

    let role = 'candidate';
    let redirecting = false;

    // ----- tipo de acesso -----
    const roleFromUrl = () => {
        const wanted = new URLSearchParams(location.search).get('tipo') || location.hash.slice(1);
        const map = { candidato: 'candidate', candidate: 'candidate', empresa: 'company', company: 'company', gerente: 'company' };
        return map[String(wanted).toLowerCase()] || null;
    };

    const remembered = () => storage.get('loginRememberedEmail', {});

    function setRole(next, { focusTab = false } = {}) {
        role = next;
        root.dataset.role = role;

        tabs.forEach((tab) => {
            const selected = tab.dataset.role === role;
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
            if (selected) {
                form.setAttribute('aria-labelledby', tab.id);
                if (focusTab) tab.focus();
            }
        });

        document.getElementById('ac-email-label').textContent = ROLES[role].emailLabel;
        emailInput.placeholder = ROLES[role].placeholder;

        const saved = remembered()[role] || '';
        emailInput.value = saved;
        rememberBox.checked = Boolean(saved);
        passInput.value = '';
        clearErrors();
        statusEl.textContent = '';

        storage.setRaw('loginUserType', role);
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => setRole(tab.dataset.role));
        tab.addEventListener('keydown', (event) => {
            const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: tabs.length - 1 - index };
            if (!(event.key in keys)) return;
            event.preventDefault();
            const target = tabs[(index + keys[event.key] + tabs.length) % tabs.length];
            setRole(target.dataset.role, { focusTab: true });
        });
    });

    // ----- erros de campo -----
    function setFieldError(input, errorEl, message) {
        errorEl.textContent = message;
        errorEl.hidden = !message;
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
    }

    function clearErrors() {
        setFieldError(emailInput, document.getElementById('ac-email-error'), '');
        setFieldError(passInput, document.getElementById('ac-senha-error'), '');
    }

    // ----- entrar -----
    function loginAs(chosenRole, extra = {}) {
        if (redirecting) return;
        redirecting = true;
        submitBtn.disabled = true;
        statusEl.textContent = 'Entrando...';

        storage.set('userData', { userType: chosenRole, loginDate: new Date().toISOString(), ...extra });
        storage.setRaw('userRole', chosenRole);

        setTimeout(() => { window.location.href = ROLES[chosenRole].redirect; }, 700);
    }

    form.addEventListener('submit', (event) => {
        // NOTA PARA MVC: Quando quiser que o formulário envie dados para o Controller,
        // remova o event.preventDefault() e deixe o form submeter normalmente.
        // Por enquanto, mantemos a lógica de localStorage para prototipagem.
        event.preventDefault();

        const email = emailInput.value.trim();
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
        const passOk = passInput.value.length > 0;

        setFieldError(emailInput, document.getElementById('ac-email-error'), emailOk ? '' : 'Digite um e-mail válido, como nome@exemplo.com.');
        setFieldError(passInput, document.getElementById('ac-senha-error'), passOk ? '' : 'Digite sua senha.');

        if (!emailOk) { emailInput.focus(); return; }
        if (!passOk) { passInput.focus(); return; }

        const all = remembered();
        if (rememberBox.checked) all[role] = email; else delete all[role];
        storage.set('loginRememberedEmail', all);

        loginAs(role, { email });
    });

    emailInput.addEventListener('input', () => setFieldError(emailInput, document.getElementById('ac-email-error'), ''));
    passInput.addEventListener('input', () => setFieldError(passInput, document.getElementById('ac-senha-error'), ''));

    toggleBtn.addEventListener('click', () => {
        const show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        toggleBtn.textContent = show ? 'Ocultar' : 'Mostrar';
        toggleBtn.setAttribute('aria-pressed', String(show));
        toggleBtn.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
    });

    document.getElementById('ac-demo').addEventListener('click', () => {
        loginAs(role, { email: ROLES[role].demoEmail, demo: true });
    });

    // ----- Gov.br (simulado, só candidato) -----
    const dialog = document.getElementById('ac-govbr');
    const steps = { cpf: 'gb-cpf', senha: 'gb-senha', loading: 'gb-loading', ok: 'gb-ok' };
    const cpfInput = document.getElementById('gb-cpf-input');
    const gbSenhaInput = document.getElementById('gb-senha-input');
    const cpfError = document.getElementById('gb-cpf-error');
    const gbSenhaError = document.getElementById('gb-senha-error');
    let govTimers = [];

    function showGovStep(name) {
        Object.values(steps).forEach((id) => document.getElementById(id).classList.remove('is-active'));
        document.getElementById(steps[name]).classList.add('is-active');
    }

    function resetGov() {
        govTimers.forEach(clearTimeout);
        govTimers = [];
        cpfInput.value = '';
        gbSenhaInput.value = '';
        setFieldError(cpfInput, cpfError, '');
        setFieldError(gbSenhaInput, gbSenhaError, '');
        showGovStep('cpf');
    }

    const validCpf = (digits) => {
        if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) return false;
        const check = (len) => {
            let sum = 0;
            for (let i = 0; i < len; i++) sum += Number(digits[i]) * (len + 1 - i);
            const rest = (sum * 10) % 11;
            return (rest === 10 ? 0 : rest) === Number(digits[len]);
        };
        return check(9) && check(10);
    };

    cpfInput.addEventListener('input', () => {
        const d = cpfInput.value.replace(/\D/g, '').slice(0, 11);
        cpfInput.value = d
            .replace(/^(\d{3})(\d)/, '$1.$2')
            .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
            .replace(/\.(\d{3})(\d)/, '.$1-$2');
        setFieldError(cpfInput, cpfError, '');
    });

    document.getElementById('ac-govbr-open').addEventListener('click', () => {
        resetGov();
        dialog.showModal();
        cpfInput.focus();
    });

    dialog.querySelectorAll('[data-gb-close]').forEach((btn) => btn.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', resetGov);
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

    document.getElementById('gb-cpf').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!validCpf(cpfInput.value.replace(/\D/g, ''))) {
            setFieldError(cpfInput, cpfError, 'CPF inválido. Confira os números.');
            cpfInput.focus();
            return;
        }
        showGovStep('senha');
        gbSenhaInput.focus();
    });

    document.getElementById('gb-back').addEventListener('click', () => {
        showGovStep('cpf');
        cpfInput.focus();
    });

    document.getElementById('gb-senha').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!gbSenhaInput.value) {
            setFieldError(gbSenhaInput, gbSenhaError, 'Digite sua senha Gov.br.');
            gbSenhaInput.focus();
            return;
        }
        gbSenhaInput.value = ''; // a senha não é guardada em lugar nenhum
        showGovStep('loading');
        govTimers.push(setTimeout(() => showGovStep('ok'), 1400));
        govTimers.push(setTimeout(() => loginAs('candidate', { provider: 'govbr' }), 2300));
    });

    // ----- início -----
    setRole(roleFromUrl() || (storage.raw('loginUserType') === 'company' ? 'company' : 'candidate'));
})();