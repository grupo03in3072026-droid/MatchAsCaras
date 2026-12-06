document.addEventListener('DOMContentLoaded', () => {
    const CANDIDATO_ID = 1;
    const CANDIDATO_NOME = 'Ana Silva';
    const CANDIDATO_INICIAL = 'AS';

    const seedConversations = [
        {
            id: 'conv_emp1_can1',
            empresaId: 1,
            empresaNome: 'Tech Solutions',
            empresaLogo: null,
            empresaIniciais: 'TS',
            candidatoId: CANDIDATO_ID,
            candidatoNome: CANDIDATO_NOME,
            candidatoInicial: CANDIDATO_INICIAL,
            vaga: 'Desenvolvedor Front-End Pleno',
            mensagens: [
                { id: 1, sender: 'company', type: 'text', text: 'Olá Ana! Analisamos seu perfil e ficamos interessados.', time: '10:15', timestamp: new Date(Date.now() - 3600000).toISOString() },
                { id: 2, sender: 'company', type: 'text', text: 'Gostaríamos de agendar uma conversa técnica. Teria disponibilidade na quinta às 14h?', time: '10:16', timestamp: new Date(Date.now() - 3500000).toISOString() },
                { id: 3, sender: 'candidate', type: 'text', text: 'Olá! Sim, tenho disponibilidade na quinta às 14h.', time: '10:28', timestamp: new Date(Date.now() - 3400000).toISOString() }
            ],
            ultimaMsg: 'Olá! Sim, tenho disponibilidade...',
            hora: '10:28',
            timestamp: new Date(Date.now() - 3400000).toISOString(),
            naoLidasEmpresa: 0,
            naoLidasCandidato: 0
        },
        {
            id: 'conv_emp2_can1',
            empresaId: 2,
            empresaNome: 'DataCorp Brasil',
            empresaLogo: null,
            empresaIniciais: 'DC',
            candidatoId: CANDIDATO_ID,
            candidatoNome: CANDIDATO_NOME,
            candidatoInicial: CANDIDATO_INICIAL,
            vaga: 'Analista de Sistemas Júnior',
            mensagens: [
                { id: 1, sender: 'candidate', type: 'text', text: 'Olá! Me candidatei à vaga. Estou muito interessada.', time: '14:20', timestamp: new Date(Date.now() - 86400000).toISOString() },
                { id: 2, sender: 'company', type: 'text', text: 'Olá! Recebemos sua candidatura. Retornaremos em breve.', time: '15:45', timestamp: new Date(Date.now() - 82800000).toISOString() }
            ],
            ultimaMsg: 'Olá! Recebemos sua candidatura...',
            hora: 'Ontem',
            timestamp: new Date(Date.now() - 82800000).toISOString(),
            naoLidasEmpresa: 0,
            naoLidasCandidato: 0
        },
        {
            id: 'conv_emp3_can1',
            empresaId: 3,
            empresaNome: 'Creative Studio',
            empresaLogo: null,
            empresaIniciais: 'CS',
            candidatoId: CANDIDATO_ID,
            candidatoNome: CANDIDATO_NOME,
            candidatoInicial: CANDIDATO_INICIAL,
            vaga: 'UX/UI Designer',
            mensagens: [
                { id: 1, sender: 'company', type: 'text', text: 'Olá Ana! Vimos seu portfólio e ficamos impressionados.', time: '09:00', timestamp: new Date(Date.now() - 172800000).toISOString() },
                { id: 2, sender: 'company', type: 'text', text: 'Gostaríamos de saber sua pretensão salarial.', time: '09:05', timestamp: new Date(Date.now() - 172700000).toISOString() }
            ],
            ultimaMsg: 'Gostaríamos de saber sua pretensão...',
            hora: 'Seg',
            timestamp: new Date(Date.now() - 172700000).toISOString(),
            naoLidasEmpresa: 0,
            naoLidasCandidato: 2
        }
    ];

    window.ChatCore.init({
        role: 'candidate',
        myId: CANDIDATO_ID,
        seedConversations
    });

    const convs = window.ChatCore.getConversations();
    if (convs.length > 0) {
        window.ChatCore.selectConversation(convs[0].id);
    }
});