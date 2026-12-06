// ===== SISTEMA DE CRIAÇÃO DE VAGAS =====
document.addEventListener('DOMContentLoaded', () => {
    let currentStep = 1;
    const totalSteps = 4;
    let logoDataUrl = null;

    const form = document.getElementById('vacancy-form');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    const stepIndicators = document.querySelectorAll('.step-indicator');

    function goToStep(step) {
        if (step < 1 || step > totalSteps) return;
        if (step > currentStep && !validateStep(currentStep)) return;

        document.getElementById(`step-${currentStep}`).classList.remove('active');
        currentStep = step;
        document.getElementById(`step-${currentStep}`).classList.add('active');

        updateProgress();
        if (currentStep === 4) updatePreview();

        const formSection = document.querySelector('.cv-main');
        if (formSection) {
            window.scrollTo({ top: formSection.offsetTop - 20, behavior: 'smooth' });
        }
    }

    function updateProgress() {
        const percentage = (currentStep / totalSteps) * 100;
        progressFill.style.width = percentage + '%';
        progressText.textContent = `Etapa ${currentStep} de ${totalSteps}`;

        stepIndicators.forEach((indicator, index) => {
            const stepNum = index + 1;
            indicator.classList.remove('active', 'completed');
            if (stepNum === currentStep) indicator.classList.add('active');
            else if (stepNum < currentStep) indicator.classList.add('completed');
        });
    }

    function validateStep(step) {
        const stepElement = document.getElementById(`step-${step}`);
        const requiredFields = stepElement.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            field.style.borderColor = '';
            if (field.type === 'radio') {
                const radioGroup = stepElement.querySelectorAll(`input[name="${field.name}"]`);
                let isChecked = false;
                radioGroup.forEach(radio => { if (radio.checked) isChecked = true; });
                if (!isChecked) {
                    isValid = false;
                    showError('Por favor, selecione uma opção de modalidade.');
                }
            } else if (field.type === 'checkbox') {
                if (!field.checked) {
                    isValid = false;
                    showError('Você deve aceitar os termos.');
                }
            } else {
                if (field.value.trim() === '') {
                    isValid = false;
                    field.style.borderColor = 'var(--color-danger)';
                    field.focus();
                }
            }
        });
        return isValid;
    }

    function showError(message) {
        const existingError = document.querySelector('.form-error');
        if (existingError) existingError.remove();

        const error = document.createElement('div');
        error.className = 'form-error';
        error.textContent = message;
        error.style.cssText = `
            background: rgba(234, 67, 53, 0.1);
            border: 1px solid var(--color-danger);
            color: var(--color-danger);
            padding: 12px 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-size: 14px;
            font-weight: 600;
        `;

        const activeStep = document.querySelector('.form-step.active');
        activeStep.insertBefore(error, activeStep.firstChild);
        setTimeout(() => { if (error.parentNode) error.remove(); }, 4000);
    }

    function setupDynamicList(listId, btnAddId) {
        const list = document.getElementById(listId);
        const btnAdd = document.getElementById(btnAddId);
        if (!list || !btnAdd) return;

        btnAdd.addEventListener('click', () => {
            const item = document.createElement('div');
            item.className = 'dynamic-item';
            item.innerHTML = `
                <input type="text" class="dynamic-input" placeholder="Digite aqui...">
                <button type="button" class="btn-remove" aria-label="Remover">
                    <svg viewBox="0 0 24 24" fill="#fff"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
                </button>
            `;
            item.querySelector('.btn-remove').addEventListener('click', () => {
                if (list.children.length > 1) item.remove();
            });
            list.appendChild(item);
            item.querySelector('.dynamic-input').focus();
        });

        list.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                if (list.children.length > 1) btn.closest('.dynamic-item').remove();
            });
        });
    }

    setupDynamicList('requisitos-list', 'btn-add-requisito');
    setupDynamicList('diferenciais-list', 'btn-add-diferencial');

    function updatePreview() {
        const titulo = document.getElementById('titulo').value || 'Título da Vaga';
        const area = document.getElementById('area').value;
        const tipo = document.getElementById('tipo').value;
        const nivel = document.getElementById('nivel').value;
        const modalidade = document.querySelector('input[name="modalidade"]:checked')?.value;
        const cidade = document.getElementById('cidade').value;
        const bairro = document.getElementById('bairro').value;
        const salarioMin = document.getElementById('salario-min').value;
        const prazo = document.getElementById('prazo').value;
        const numVagas = document.getElementById('num-vagas').value;
        const descricao = document.getElementById('descricao').value;

        document.getElementById('preview-titulo').textContent = titulo;

        const previewLogoContainer = document.getElementById('preview-logo-container');
        if (logoDataUrl && previewLogoContainer) {
            previewLogoContainer.innerHTML = `<img src="${logoDataUrl}" alt="Logo" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">`;
        } else if (previewLogoContainer) {
            previewLogoContainer.innerHTML = `<span id="preview-logo-initial">${titulo.charAt(0).toUpperCase()}</span>`;
        }

        const tagsContainer = document.getElementById('preview-tags');
        const tags = [area, tipo, nivel, modalidade].filter(Boolean);
        if (cidade && bairro) tags.push(`📍 ${cidade} - ${bairro}`);
        else if (cidade) tags.push(`📍 ${cidade}`);
        tagsContainer.innerHTML = tags.map(tag => `<span class="preview-tag">${tag}</span>`).join('');

        document.getElementById('preview-descricao').textContent = descricao || 'A descrição da vaga aparecerá aqui...';

        const requisitosList = document.getElementById('preview-requisitos');
        const requisitos = Array.from(document.querySelectorAll('#requisitos-list .dynamic-input')).map(input => input.value.trim()).filter(value => value !== '');
        requisitosList.innerHTML = requisitos.length > 0 ? requisitos.map(req => `<li>${req}</li>`).join('') : '<li>Nenhum requisito adicionado</li>';

        const diferenciaisList = document.getElementById('preview-diferenciais');
        const diferenciais = Array.from(document.querySelectorAll('#diferenciais-list .dynamic-input')).map(input => input.value.trim()).filter(value => value !== '');
        diferenciaisList.innerHTML = diferenciais.length > 0 ? diferenciais.map(diff => `<li>${diff}</li>`).join('') : '<li>Nenhum diferencial adicionado</li>';

        const localizacao = modalidade === 'Remoto' ? 'Remoto' : (cidade && bairro ? `${cidade} - ${bairro}` : cidade || 'Não informado');
        document.getElementById('preview-localizacao').textContent = localizacao;

        const salario = salarioMin ? `A partir de R$ ${parseInt(salarioMin).toLocaleString('pt-BR')}` : 'A combinar';
        document.getElementById('preview-salario').textContent = salario;

        if (prazo) {
            const date = new Date(prazo + 'T00:00:00');
            document.getElementById('preview-prazo').textContent = date.toLocaleDateString('pt-BR');
        } else {
            document.getElementById('preview-prazo').textContent = 'Não definido';
        }

        document.getElementById('preview-num-vagas').textContent = numVagas || '1';
    }

    function collectFormData() {
        const requisitos = Array.from(document.querySelectorAll('#requisitos-list .dynamic-input')).map(input => input.value.trim()).filter(value => value !== '');
        const diferenciais = Array.from(document.querySelectorAll('#diferenciais-list .dynamic-input')).map(input => input.value.trim()).filter(value => value !== '');

        return {
            id: Date.now(),
            titulo: document.getElementById('titulo').value,
            area: document.getElementById('area').value,
            departamento: document.getElementById('departamento').value,
            tipo: document.getElementById('tipo').value,
            nivel: document.getElementById('nivel').value,
            numVagas: parseInt(document.getElementById('num-vagas').value) || 1,
            modalidade: document.querySelector('input[name="modalidade"]:checked')?.value,
            cidade: document.getElementById('cidade').value,
            bairro: document.getElementById('bairro').value,
            salarioMin: parseInt(document.getElementById('salario-min').value) || 0,
            prazo: document.getElementById('prazo').value,
            descricao: document.getElementById('descricao').value,
            requisitos: requisitos,
            diferenciais: diferenciais,
            logo: logoDataUrl || null,
            status: 'ativa',
            candidatos: 0,
            entrevistas: 0,
            diasPublicada: 0,
            dataCriacao: new Date().toISOString()
        };
    }

    function saveVacancy(isDraft = false) {
        const vacancy = collectFormData();
        vacancy.rascunho = isDraft;
        const savedVacancies = JSON.parse(localStorage.getItem('companyVacancies') || '[]');
        savedVacancies.push(vacancy);
        localStorage.setItem('companyVacancies', JSON.stringify(savedVacancies));
        return vacancy;
    }

    document.getElementById('btn-next-1').addEventListener('click', () => goToStep(2));
    document.getElementById('btn-next-2').addEventListener('click', () => goToStep(3));
    document.getElementById('btn-next-3').addEventListener('click', () => goToStep(4));
    document.getElementById('btn-back-2').addEventListener('click', () => goToStep(1));
    document.getElementById('btn-back-3').addEventListener('click', () => goToStep(2));
    document.getElementById('btn-back-4').addEventListener('click', () => goToStep(3));

    document.getElementById('btn-save-draft').addEventListener('click', () => {
        const vacancy = saveVacancy(true);
        alert(`✅ Rascunho salvo com sucesso!\n\nVaga: "${vacancy.titulo}"\n\nVocê pode continuar editando depois.`);
    });

    form.addEventListener('submit', (e) => {
        // Se quiser que o MVC processe o form, remova o e.preventDefault() e deixe o form submeter.
        // Por enquanto, mantemos a lógica de localStorage para demonstração:
        e.preventDefault();
        if (!validateStep(4)) return;

        const vacancy = saveVacancy(false);
        alert(`🎉 Vaga publicada com sucesso!\n\nTítulo: ${vacancy.titulo}\nÁrea: ${vacancy.area}\nNível: ${vacancy.nivel}\n\nA vaga já está visível para os candidatos.`);

        // ✅ ROTA MVC CORRIGIDA
        window.location.href = '/Gerente/Vagas';
    });

    const logoDropzone = document.getElementById('logo-dropzone');
    const logoInput = document.getElementById('company-logo');
    const logoPreview = document.getElementById('logo-preview');
    const btnRemoveLogo = document.getElementById('btn-remove-logo');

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
            btnRemoveLogo.hidden = false;

            const previewLogoContainer = document.getElementById('preview-logo-container');
            if (previewLogoContainer) {
                previewLogoContainer.innerHTML = `<img src="${logoDataUrl}" alt="Logo" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">`;
            }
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
                <small>PNG, JPG ou SVG · até 2 MB</small>
            `;
            btnRemoveLogo.hidden = true;

            const previewLogoContainer = document.getElementById('preview-logo-container');
            if (previewLogoContainer) {
                const titulo = document.getElementById('titulo').value || 'T';
                previewLogoContainer.innerHTML = `<span id="preview-logo-initial">${titulo.charAt(0).toUpperCase()}</span>`;
            }
        });
    }

    updateProgress();
    const today = new Date().toISOString().split('T')[0];
    const prazoInput = document.getElementById('prazo');
    if (prazoInput) prazoInput.setAttribute('min', today);

    console.log('✅ Sistema de criação de vagas inicializado.');
});