document.addEventListener('DOMContentLoaded', () => {
    const EMPRESA_ID = 1;
    const EMPRESA_NOME = 'Tech Solutions';
    const EMPRESA_INICIAIS = 'TS';

    const seedConversations = [
        {
            id: 'conv_emp1_can1',
            empresaId: EMPRESA_ID,
            empresaNome: EMPRESA_NOME,
            empresaLogo: null,
            empresaIniciais: EMPRESA_INICIAIS,
            candidatoId: 1,
            candidatoNome: 'Ana Silva',
            candidatoInicial: 'AS',
            vaga: 'Desenvolvedor Front-End Pleno',
            mensagens: [
                { id: 1, sender: 'company', type: 'text', text: 'Olá Ana! Analisamos seu perfil e ficamos interessados.', time: '10:15', timestamp: new Date(Date.now() - 3600000).toISOString() },
                { id: 2, sender: 'company', type: 'text', text: 'Gostaríamos de agendar uma conversa técnica. Teria disponibilidade na quinta às 14h?', time: '10:16', timestamp: new Date(Date.now() - 3500000).toISOString() },
                { id: 3, sender: 'candidate', type: 'text', text: 'Olá! Sim, tenho disponibilidade na quinta às 14h.', time: '10:28', timestamp: new Date(Date.now() - 3400000).toISOString() }
            ],
            ultimaMsg: 'Olá! Sim, tenho disponibilidade...',
            hora: '10:28',
            timestamp: new Date(Date.now() - 3400000).toISOString(),
            naoLidasEmpresa: 1,
            naoLidasCandidato: 0
        },
        {
            id: 'conv_emp1_can2',
            empresaId: EMPRESA_ID,
            empresaNome: EMPRESA_NOME,
            empresaLogo: null,
            empresaIniciais: EMPRESA_INICIAIS,
            candidatoId: 2,
            candidatoNome: 'Carlos Santos',
            candidatoInicial: 'CS',
            vaga: 'Analista de Marketing Digital',
            mensagens: [
                { id: 1, sender: 'company', type: 'text', text: 'Olá Carlos! Gostaríamos de avançar com seu processo.', time: '09:00', timestamp: new Date(Date.now() - 86400000).toISOString() },
                { id: 2, sender: 'candidate', type: 'text', text: 'Ótimo! Estou muito interessado na vaga.', time: '09:15', timestamp: new Date(Date.now() - 86300000).toISOString() },
                { id: 3, sender: 'company', type: 'text', text: 'Podemos agendar uma entrevista para terça às 10h?', time: '09:20', timestamp: new Date(Date.now() - 86200000).toISOString() },
                { id: 4, sender: 'candidate', type: 'text', text: 'Perfeito! Confirmado para terça às 10h.', time: '09:25', timestamp: new Date(Date.now() - 86100000).toISOString() }
            ],
            ultimaMsg: 'Perfeito! Confirmado para terça...',
            hora: 'Ontem',
            timestamp: new Date(Date.now() - 86100000).toISOString(),
            naoLidasEmpresa: 0,
            naoLidasCandidato: 0
        },
        {
            id: 'conv_emp1_can3',
            empresaId: EMPRESA_ID,
            empresaNome: EMPRESA_NOME,
            empresaLogo: null,
            empresaIniciais: EMPRESA_INICIAIS,
            candidatoId: 3,
            candidatoNome: 'Mariana Costa',
            candidatoInicial: 'MC',
            vaga: 'Designer UX/UI',
            mensagens: [
                { id: 1, sender: 'candidate', type: 'text', text: 'Acabei de me candidatar à vaga. Estou muito animada!', time: '11:45', timestamp: new Date(Date.now() - 43200000).toISOString() }
            ],
            ultimaMsg: 'Acabei de me candidatar à vaga...',
            hora: '11:45',
            timestamp: new Date(Date.now() - 43200000).toISOString(),
            naoLidasEmpresa: 2,
            naoLidasCandidato: 0
        }
    ];

    window.ChatCore.init({
        role: 'company',
        myId: EMPRESA_ID,
        seedConversations
    });

    const convs = window.ChatCore.getConversations();
    if (convs.length > 0) {
        window.ChatCore.selectConversation(convs[0].id);
    }
});