document.addEventListener('DOMContentLoaded', () => {
    const behaviorQuestions = [...document.querySelectorAll('.behavior-question')];
    const progressText = document.querySelector('.progress-text');
    const progressFill = document.querySelector('.progress-fill');
    const nextBehaviorButton = document.querySelector('#next-behavior-question');
    const totalBehaviorQuestions = behaviorQuestions.length;

    // ===== NAVEGAÇÃO ENTRE ETAPAS GERAIS =====
    window.nextStep = function (step) {
        document.querySelectorAll('.form-step').forEach(s => {
            s.classList.remove('active');
            s.hidden = true;
        });
        const targetStep = document.getElementById('step' + step);
        if (targetStep) {
            targetStep.classList.add('active');
            targetStep.hidden = false;
            updateGeneralProgress(step);
        }
    };

    window.prevStep = function (step) {
        window.nextStep(step);
    };

    function updateGeneralProgress(step) {
        const progress = (step / 4) * 100;
        if (progressFill) progressFill.style.width = progress + '%';
        if (progressText) progressText.textContent = `Etapa ${step} de 4`;

        // Atualiza o stepper visual
        document.querySelectorAll('.stepper li').forEach((li, index) => {
            li.classList.remove('is-current', 'is-done');
            if (index + 1 < step) li.classList.add('is-done');
            if (index + 1 === step) li.classList.add('is-current');
        });
    }

    // ===== LÓGICA DO QUESTIONÁRIO COMPORTAMENTAL =====
    if (nextBehaviorButton && totalBehaviorQuestions > 0) {
        nextBehaviorButton.addEventListener('click', () => {
            const activeQuestion = document.querySelector('.behavior-question.active');
            if (!activeQuestion) return;

            const selectedAnswer = activeQuestion.querySelector('input[type="radio"]:checked');

            // Validação
            if (!selectedAnswer) {
                activeQuestion.classList.add('needs-answer');
                setTimeout(() => activeQuestion.classList.remove('needs-answer'), 2000);
                return;
            }

            const currentIndex = behaviorQuestions.indexOf(activeQuestion);
            activeQuestion.classList.remove('active');
            activeQuestion.hidden = true;

            const nextQuestion = behaviorQuestions[currentIndex + 1];

            if (nextQuestion) {
                nextQuestion.classList.add('active');
                nextQuestion.hidden = false;

                const currentQNum = currentIndex + 2;
                progressText.textContent = `Pergunta ${currentQNum} de ${totalBehaviorQuestions}`;
                const percent = (currentQNum / totalBehaviorQuestions) * 25; // 25% é o tamanho da etapa 1
                progressFill.style.width = `${percent}%`;

                nextQuestion.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                // Fim das perguntas comportamentais, vai para Etapa 2
                progressText.textContent = 'Etapa 2 de 4';
                progressFill.style.width = '50%';
                window.nextStep(2);
                document.querySelector('.evaluation-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    // ===== SUBMISSÃO DO FORMULÁRIO =====
    const evaluationForm = document.querySelector('.evaluation-form');
    if (evaluationForm) {
        evaluationForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Simulação de envio. No MVC real, aqui você faria um fetch ou deixaria o form submeter.
            document.querySelector('.av-evaluation').style.display = 'none';
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.style.display = 'block';
                resultsSection.hidden = false;
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    // Inicialização
    if (behaviorQuestions.length > 0 && !behaviorQuestions[0].classList.contains('active')) {
        behaviorQuestions[0].classList.add('active');
        behaviorQuestions[0].hidden = false;
    }
});