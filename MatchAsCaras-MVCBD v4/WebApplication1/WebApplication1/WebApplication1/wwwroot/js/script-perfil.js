document.addEventListener('DOMContentLoaded', () => {
    // Tenta obter o perfil do localStorage, ou usa um objeto vazio se não existir
    const personalProfile = JSON.parse(localStorage.getItem('personalProfile') || '{}');

    // Percorre todos os elementos que possuem o atributo data-profile
    document.querySelectorAll('[data-profile]').forEach((element) => {
        // Pega o valor correspondente à chave (ex: 'nome', 'email', 'cidade')
        const value = personalProfile[element.dataset.profile];

        // Se o valor existir e não for vazio, atualiza o texto do elemento
        if (value) {
            element.textContent = value;

            // Bônus: Se for o elemento do avatar, pega a primeira letra do nome
            if (element.classList.contains('pf-avatar-initial') && value.length > 0) {
                element.textContent = value.charAt(0).toUpperCase();
            }
        }
    });
});