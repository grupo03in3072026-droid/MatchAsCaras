// Cadastro (candidato e empresa): máscaras, validação, upload de logo e gravação no localStorage.
// A senha é validada, mas NUNCA é guardada.
(() => {
    const form = document.querySelector('form[data-register]');
    if (!form) return;

    const kind = form.dataset.register; // 'candidate' | 'company'
    const statusEl = document.getElementById('ac-status');
    const submitBtn = form.querySelector('.ac-submit');
    const digits = (v) => v.replace(/\D/g, '');

    // ===== MÁSCARAS =====
    const masks = {
        phone(value) {
            const d = digits(value).slice(0, 11);
            if (d.length === 0) return '';
            if (d.length <= 2) return `(${d}`;
            if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
            if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
            return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
        },
        cnpj(value) {
            return digits(value).slice(0, 14)
                .replace(/^(\d{2})(\d)/, '$1.$2')
                .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/\.(\d{3})(\d)/, '.$1/$2')
                .replace(/(\d{4})(\d)/, '$1-$2');
        }
    };

    // ===== REGRAS DE VALIDAÇÃO =====
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const rules = {
        nome: (v) => v.trim().split(/\s+/).filter(Boolean).length >= 2 ? '' : 'Digite seu nome completo (nome e sobrenome).',
        email: (v) => EMAIL.test(v.trim()) ? '' : 'Digite um e-mail válido, como nome@exemplo.com.',
        telefone: (v) => [10, 11].includes(digits(v).length) ? '' : 'Digite o telefone com DDD, como (21) 99999-9999.',
        cnpj: (v) => {
            const d = digits(v);
            if (!d) return '';
            return d.length === 14 && !/^(\d)\1{13}$/.test(d) ? '' : 'Digite um CNPJ com 14 números.';
        },
        nascimento: (v) => {
            if (!v) return 'Informe sua data de nascimento.';
            const birth = new Date(`${v}T00:00:00`);
            const today = new Date();
            if (Number.isNaN(birth.getTime()) || birth > today) return 'A data de nascimento não pode ser no futuro.';
            let age = today.getFullYear() - birth.getFullYear();
            const hadBirthday = today.getMonth() > birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
            if (!hadBirthday) age -= 1;
            if (age < 14) return 'O cadastro é permitido a partir dos 14 anos.';
            return age > 100 ? 'Confira a data de nascimento.' : '';
        },
        senha: (v) => v.length >= 8 ? '' : 'A senha precisa ter pelo menos 8 caracteres.',
        confirmar: (v) => v === document.getElementById('senha').value ? '' : 'As senhas não são iguais.',
        required: (v, input) => v.trim() ? '' : (input.dataset.msg || 'Preencha este campo.')
    };

    const fields = [...form.querySelectorAll('[data-rule]')];
    const errorEl = (input) => document.getElementById(`${input.id}-error`);

    function setError(input, message) {
        aconst el = errorEl(input);
        if (el) {
            el.textContent = message;
            el.hidden = !message;
        }
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
    }

    const check = (input) => (rules[input.dataset.rule] || (() => ''))(input.value, input);

    fields.forEach((input) => {
        input.addEventListener('input', () => {
            const mask = masks[input.dataset.mask];
            if (mask) input.value = mask(input.value);
            if (input.hasAttribute('aria-invalid')) setError(input, check(input));
            if (input.id === 'senha') {
                const confirm = document.getElementById('confirmar');
                if (confirm && confirm.value) setError(confirm, check(confirm));
            }
        });
        input.addEventListener('blur', () => {
            if (input.value) setError(input, check(input));
        });
    });

    const birthInput = document.getElementById('nascimento');
    if (birthInput) birthInput.max = new Date().toISOString().slice(0, 10);

    // Mostrar/ocultar senha
    document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.dataset.togglePass);
            const show = target.type === 'password';
            target.type = show ? 'text' : 'password';
            btn.textContent = show ? 'Ocultar' : 'Mostrar';
            btn.setAttribute('aria-pressed', String(show));
            btn.setAttribute('aria-label', `${show ? 'Ocultar' : 'Mostrar'} ${btn.dataset.label || 'senha'}`);
        });
    });

    // ===== UPLOAD DE LOGO (apenas para empresa) =====
    const logoDropzone = document.getElementById('logo-dropzone');
    const logoInput = document.getElementById('company-logo');
    const logoPreview = document.getElementById('logo-preview');
    const btnRemoveLogo = document.getElementById('btn-remove-logo');
    let logoDataUrl = null;

    if (logoDropzone && logoInput) {
        logoDropzone.addEventListener('click', () => logoInput.click());
        logoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) handleLogoFile(file);
        });

        ['dragenter', 'dragover'].forEach(evt => {
            logoDropzone.addEventListener(evt, (e) => { e.preventDefault(); logoDropzone.classList.add('dragging'); });
        });
        ['dragleave', 'drop'].forEach(evt => {
            logoDropzone.addEventListener(evt, (e) => { e.preventDefault(); logoDropzone.classList.remove('dragging'); });
        });
        logoDropzone.addEventListener('drop', (e) => {
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) handleLogoFile(file);
        });
    }

    function handleLogoFile(file) {
        if (file.size > 2 * 1024 * 1024) {
            alert('⚠️ A imagem deve ter no máximo 2MB.');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            logoDataUrl = e.target.result;
            logoPreview.innerHTML = `<img src="${logoDataUrl}" alt="Logo da empresa">`;
            logoPreview.classList.add('has-image');
            if (btnRemoveLogo) btnRemoveLogo.hidden = false;
        };
        reader.readAsDataURL(file);
    }

    if (btnRemoveLogo) {
        btnRemoveLogo.addEventListener('click', (e) => {
            e.stopPropagation();
            logoDataUrl = null;
            logoInput.value = '';
            logoPreview.classList.remove('has-image');
            logoPreview.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="3"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <path d="M21 15l-5-5L5 21"/>
                </svg>
                <span>Clique ou arraste uma imagem</span>
                <small>PNG, JPG ou SVG (máx. 2MB)</small>
            `;
            btnRemoveLogo.hidden = true;
        });
    }

    // ===== GRAVAÇÃO =====
    function buildProfile(data) {
        if (kind === 'candidate') {
            return ['personalProfile', {
                nome: data.nome.trim(),
                email: data.email.trim(),
                nascimento: data.nascimento,
                telefone: data.telefone,
                bairro: data.bairro.trim(),
                cidade: data.cidade.trim()
            }];
        }

        const nomeFantasia = (data.nomeFantasia || '').trim();
        const profile = {
            razaoSocial: (data.razaoSocial || '').trim(),
            nomeFantasia,
            cnpj: data.cnpj || '',
            emailEmpresa: (data.emailEmpresa || '').trim(),
            telefoneEmpresa: data.telefoneEmpresa || '',
            segmento: (data.segmento || '').trim(),
            porte: data.porte || '',
            endereco: (data.endereco || '').trim(),
            descricao: (data.descricao || '').trim(),
            nome: nomeFantasia,
            inicial: nomeFantasia.charAt(0).toUpperCase(),
            localizacao: (data.endereco || '').trim(),
            email: (data.emailEmpresa || '').trim(),
            telefone: data.telefoneEmpresa || '',
            logo: logoDataUrl || null
        };

        if (profile.descricao) profile.sobre = profile.descricao;
        return ['companyProfile', profile];
    }

    form.addEventListener('submit', (event) => {
        // NOTA PARA MVC: Quando quiser que o formulário envie dados para o Controller, 
        // remova o event.preventDefault() e deixe o form submeter normalmente.
        // Por enquanto, mantemos a lógica de localStorage para prototipagem.
        event.preventDefault();

        let firstInvalid = null;
        fields.forEach((input) => {
            const message = check(input);
            setError(input, message);
            if (message && !firstInvalid) firstInvalid = input;
        });

        if (firstInvalid) {
            statusEl.textContent = 'Corrija os campos destacados para continuar.';
            firstInvalid.focus();
            return;
        }

        const data = Object.fromEntries(new FormData(form));
        delete data.senha;
        delete data.confirmar;
        delete data['company-logo'];

        try {
            const [key, profile] = buildProfile(data);
            localStorage.setItem(key, JSON.stringify(profile));
        } catch (error) {
            statusEl.textContent = 'Não foi possível salvar neste navegador.';
            return;
        }

        submitBtn.disabled = true;
        statusEl.textContent = kind === 'candidate'
            ? 'Perfil criado! Redirecionando...'
            : 'Perfil da empresa criado! Redirecionando...';

        setTimeout(() => {
            // Redirecionamento baseado no tipo de cadastro
            window.location.href = kind === 'candidate' ? '/Candidato/Avaliacao' : '/Gerente/Index';
        }, 900);
    });
})();