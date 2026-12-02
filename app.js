const API_URL = 'http://localhost:3000/api';

// --- LÓGICA DA TELA DE LOGIN (login.html) ---
const formLogin = document.getElementById('formLogin');
const divMensagemLogin = document.getElementById('mensagem');

if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();

        const campoUsuario = document.getElementById('matricula') || document.getElementById('login');
        const login = campoUsuario ? campoUsuario.value.trim() : '';
        const senha = document.getElementById('senha') ? document.getElementById('senha').value.trim() : '';

        if (!login || !senha) {
            if (divMensagemLogin) {
                divMensagemLogin.style.color = 'red';
                divMensagemLogin.textContent = 'Por favor, preencha todos os campos.';
            }
            return;
        }

        if (divMensagemLogin) {
            divMensagemLogin.style.color = '#007bff';
            divMensagemLogin.textContent = 'Autenticando...';
        }

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ matricula: login, login: login, senha: senha })
            });

            const dados = await response.json();

            if (response.ok && (dados.sucesso || dados.usuario)) {
                if (divMensagemLogin) {
                    divMensagemLogin.style.color = 'green';
                    divMensagemLogin.textContent = 'Login realizado com sucesso! Redirecionando...';
                }
                
                localStorage.setItem('usuario', JSON.stringify(dados.usuario || dados));

                setTimeout(() => {
                    window.location.href = 'menu.html';
                }, 1000);
            } else {
                if (divMensagemLogin) {
                    divMensagemLogin.style.color = 'red';
                    divMensagemLogin.textContent = dados.mensagem || dados.erro || 'Erro ao realizar login.';
                }
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            if (divMensagemLogin) {
                divMensagemLogin.style.color = 'red';
                divMensagemLogin.textContent = 'Erro ao conectar com o servidor.';
            }
        }
    });
}

// --- LÓGICA DO FORMULÁRIO DINÂMICO DE TEARES (index.html) ---
const formChecklist = document.getElementById('formChecklist');

if (formChecklist) {
    const linhaSalva = localStorage.getItem('linha_selecionada') || 'Linha 1';
    const campoLinha = document.getElementById('linha_teares');
    if (campoLinha) {
        campoLinha.value = linhaSalva;
    }

    const usuarioSalvo = JSON.parse(localStorage.getItem('usuario') || '{}');
    const campoTecelao = document.getElementById('tecelao');
    if (campoTecelao && usuarioSalvo.nome) {
        campoTecelao.value = usuarioSalvo.nome;
    }

    const mapaInicioTear = {
        'Linha 1': 1,
        'Linha 2': 16,
        'Linha 3': 31,
        'Linha 4': 46
    };

    const inicioTear = mapaInicioTear[linhaSalva] || 1;
    const quantidadeTeares = 15;
    
    const listaTeares = Array.from({ length: quantidadeTeares }, (_, i) => {
        const num = inicioTear + i;
        return `P${String(num).padStart(2, '0')}`;
    });

    let indiceTearAtual = 0;
    const respostasTeares = {};

    const tituloTearAtual = document.getElementById('tituloTearAtual');
    const btnAnterior = document.getElementById('btnAnterior');
    const btnProximo = document.getElementById('btnProximo');
    const btnSalvarChecklist = document.getElementById('btnSalvarChecklist');
    const btnVoltarMenuChecklist = document.getElementById('btnVoltarMenuChecklist');
    const divMensagemChecklist = document.getElementById('mensagem');

    function confirmarEVoltarAoMenu() {
        const confirmar = confirm('Deseja realmente cancelar o preenchimento e voltar ao Menu? Os dados não salvos deste checklist serão perdidos.');
        if (confirmar) {
            window.location.href = 'menu.html';
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.key === 'Esc') {
            confirmarEVoltarAoMenu();
        }
    });

    if (btnVoltarMenuChecklist) {
        btnVoltarMenuChecklist.addEventListener('click', (e) => {
            e.preventDefault();
            confirmarEVoltarAoMenu();
        });
    }

    function carregarRespostasDoTear(tear) {
        const dadosDoTear = respostasTeares[tear] || {};
        for (let i = 1; i <= 9; i++) {
            const campo = document.getElementById(`item_${i}`) || document.getElementById(`item${i}`);
            if (campo) {
                campo.value = dadosDoTear[`item_${i}`] || '';
            }
        }
    }

    function validarTearAtual() {
        for (let i = 1; i <= 9; i++) {
            const campo = document.getElementById(`item_${i}`) || document.getElementById(`item${i}`);
            if (!campo || !campo.value || campo.value.trim() === '') {
                return false;
            }
        }
        return true;
    }

    function salvarRespostasTearAtual() {
        const tearAtual = listaTeares[indiceTearAtual];
        respostasTeares[tearAtual] = {};
        for (let i = 1; i <= 9; i++) {
            const campo = document.getElementById(`item_${i}`) || document.getElementById(`item${i}`);
            if (campo) {
                respostasTeares[tearAtual][`item_${i}`] = campo.value;
            }
        }
    }

    function atualizarInterfaceTear() {
        const tearAtual = listaTeares[indiceTearAtual];
        const numeroTearAtual = inicioTear + indiceTearAtual;
        const totalGeralTeares = inicioTear + quantidadeTeares - 1;

        if (tituloTearAtual) {
            tituloTearAtual.textContent = `Avaliando: TEAR ${tearAtual} (${numeroTearAtual} de ${totalGeralTeares})`;
        }

        if (btnAnterior) {
            btnAnterior.style.display = indiceTearAtual > 0 ? 'inline-block' : 'none';
        }

        if (indiceTearAtual === listaTeares.length - 1) {
            if (btnProximo) btnProximo.style.display = 'none';
            if (btnSalvarChecklist) btnSalvarChecklist.style.display = 'inline-block';
        } else {
            if (btnProximo) {
                btnProximo.style.display = 'inline-block';
                btnProximo.textContent = `Próximo Tear (${listaTeares[indiceTearAtual + 1]}) →`;
            }
            if (btnSalvarChecklist) btnSalvarChecklist.style.display = 'none';
        }

        carregarRespostasDoTear(tearAtual);
    }

    if (btnProximo) {
        btnProximo.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            if (!validarTearAtual()) {
                alert(`Por favor, responda todas as 9 perguntas referentes ao TEAR ${listaTeares[indiceTearAtual]} antes de avançar.`);
                return;
            }

            salvarRespostasTearAtual();
            indiceTearAtual++;
            atualizarInterfaceTear();
        });
    }

    if (btnAnterior) {
        btnAnterior.addEventListener('click', (e) => {
            e.preventDefault();
            salvarRespostasTearAtual();
            indiceTearAtual--;
            atualizarInterfaceTear();
        });
    }

    formChecklist.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validarTearAtual()) {
            alert(`Por favor, responda todas as 9 perguntas referentes ao TEAR ${listaTeares[indiceTearAtual]}.`);
            return;
        }

        salvarRespostasTearAtual();

        const usuario = JSON.parse(localStorage.getItem('usuario')) || {};

        const dadosChecklistConsolidado = {
            usuario_id: usuario.id,
            data_registro: document.getElementById('data_registro')?.value || new Date().toISOString(),
            tecelao: document.getElementById('tecelao')?.value || usuario.nome || usuario.login || '',
            respostas: {
                turno: document.getElementById('turno')?.value || '',
                linha_teares: document.getElementById('linha_teares')?.value || linhaSalva,
                observacao: document.getElementById('observacao')?.value || '',
                teares: respostasTeares
            }
        };

        try {
            if (divMensagemChecklist) {
                divMensagemChecklist.style.color = '#007bff';
                divMensagemChecklist.textContent = 'Enviando checklist com os teares...';
            }

            const resposta = await fetch(`${API_URL}/fgr1211`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dadosChecklistConsolidado)
            });

            const dados = await resposta.json();

            if (resposta.ok) {
                if (divMensagemChecklist) {
                    divMensagemChecklist.style.color = 'green';
                    divMensagemChecklist.textContent = `Checklist da ${linhaSalva} salvo com sucesso! Redirecionando para o menu...`;
                }

                setTimeout(() => {
                    window.location.href = 'menu.html';
                }, 1500);
            } else {
                if (divMensagemChecklist) {
                    divMensagemChecklist.style.color = 'red';
                    divMensagemChecklist.textContent = dados.erro || dados.mensagem || 'Erro ao salvar o checklist.';
                }
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            if (divMensagemChecklist) {
                divMensagemChecklist.style.color = 'red';
                divMensagemChecklist.textContent = 'Erro de conexão com o servidor.';
            }
        }
    });

    atualizarInterfaceTear();
}

// --- LÓGICA DA TELA DE HISTÓRICO (historico.html) ---
const tabelaChecklists = document.getElementById('tabelaChecklists');
const btnSairHistorico = document.getElementById('btnSairHistorico');

if (tabelaChecklists) {
    const usuarioSalvo = localStorage.getItem('usuario');
    if (!usuarioSalvo) {
        window.location.href = 'login.html';
    }

    if (btnSairHistorico) {
        btnSairHistorico.addEventListener('click', () => {
            localStorage.removeItem('usuario');
            window.location.href = 'login.html';
        });
    }

    let todosOsChecklists = [];

    const filtroLinha = document.getElementById('filtroLinha');
    const filtroTear = document.getElementById('filtroTear');

    function atualizarOpcoesFiltroTear(linhaSelecionada) {
        if (!filtroTear) return;

        filtroTear.innerHTML = '<option value="">Todos os Teares</option>';

        const mapaInicioTear = {
            'Linha 1': 1,
            'Linha 2': 16,
            'Linha 3': 31,
            'Linha 4': 46
        };

        let inicio = 1;
        let quantidade = 60;

        if (linhaSelecionada && mapaInicioTear[linhaSelecionada]) {
            inicio = mapaInicioTear[linhaSelecionada];
            quantidade = 15;
        }

        for (let i = 0; i < quantidade; i++) {
            const num = inicio + i;
            const valorTear = `P${String(num).padStart(2, '0')}`;
            const option = document.createElement('option');
            option.value = valorTear;
            option.textContent = valorTear;
            filtroTear.appendChild(option);
        }
    }

    if (filtroLinha) {
        filtroLinha.addEventListener('change', (e) => {
            const linha = e.target.value;
            atualizarOpcoesFiltroTear(linha);
        });
    }

    if (filtroLinha) {
        atualizarOpcoesFiltroTear(filtroLinha.value);
    }

    function renderizarTabela(checklists, tearFiltrado = '') {
        const corpoTabela = document.getElementById('corpoTabela');
        if (!corpoTabela) return;

        corpoTabela.innerHTML = '';
        const mapaTurnos = {
            '1': 'Turno A',
            '2': 'Turno B',
            '3': 'Turno C',
            '4': 'Turno D'
        };

        if (!Array.isArray(checklists) || checklists.length === 0) {
            corpoTabela.innerHTML = 
            `<tr>
                <td colspan="15" style="text-align:center; padding:15px;">Nenhum checklist encontrado para os filtros selecionados.</td>
                <td class="col-pbox">${item.respostas.ponte01_box || '-'}</td>
                <td class="col-pbox">${item.respostas.ponte02_box || '-'}</td>
                <td class="col-ppux">${item.respostas.p_puxadas1 || '-'}</td>
                <td class="col-ppux">${item.respostas.p_puxadas2 || '-'}</td>
                <td class="col-pbox">${item.respostas.ponte01_box || '-'}</td>
                <td class="col-pbox">${item.respostas.ponte02_box || '-'}</td>
                <td class="col-ppux">${item.respostas.p_puxadas1 || '-'}</td>
                <td class="col-ppux">${item.respostas.p_puxadas2 || '-'}</td>
                <td class="col-observacao">${item.respostas.observacao || '-'}</td><td class="col-observacao">${item.respostas.observacao || '-'}</td>
            </tr>`;
            return;
        }

        let linhasInseridas = 0;

        checklists.forEach(c => {
            const dataFormatada = c.data_registro ? new Date(c.data_registro).toLocaleDateString('pt-BR') : (c.data || '-');
            let respostas = c.respostas;
            
            if (typeof respostas === 'string') {
                try {
                    respostas = JSON.parse(respostas);
                } catch (e) {
                    console.warn('Falha no parse do JSON:', e);
                    respostas = {};
                }
            }
            respostas = respostas || {};

            const valorTurnoOriginal = String(respostas.turno || c.turno || '').trim();
            const turnoExibicao = mapaTurnos[valorTurnoOriginal] || valorTurnoOriginal || '-';
            const linha = respostas.linha_teares || c.linha || '-';
            const observacao = respostas.observacao || c.observacao || '-';
            const teares = respostas.teares || null;

            if (teares && typeof teares === 'object' && Object.keys(teares).length > 0) {
                let listaNomesTeares = Object.keys(teares);
                if (tearFiltrado) {
                    listaNomesTeares = listaNomesTeares.filter(t => t.toLowerCase() === tearFiltrado.toLowerCase());
                }

                const totalTeares = listaNomesTeares.length;

                listaNomesTeares.forEach((nomeTear, index) => {
                    const dadosTear = teares[nomeTear] || {};
                    const tr = document.createElement('tr');
                    let htmlLinha = '';

                    if (index === 0) {
                        htmlLinha += `
                            <td rowspan="${totalTeares}" style="padding: 10px; border: 1px solid #444; vertical-align: middle;">${dataFormatada}</td>
                            <td rowspan="${totalTeares}" style="padding: 10px; border: 1px solid #444; vertical-align: middle;">${turnoExibicao}</td>
                            <td rowspan="${totalTeares}" style="padding: 10px; border: 1px solid #444; vertical-align: middle;">${linha}</td>
                            <td rowspan="${totalTeares}" style="padding: 10px; border: 1px solid #444; vertical-align: middle;">${c.tecelao || '-'}</td>
                        `;
                    }

                    htmlLinha += `
                        <td style="padding: 10px; border: 1px solid #444; color: #007bff; font-weight: bold;">${nomeTear}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_1 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_2 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_3 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_4 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_5 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_6 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_7 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_8 || 'C'}</td>
                        <td style="padding: 10px; border: 1px solid #444;">${dadosTear.item_9 || 'C'}</td>
                    `;

                    if (index === 0) {
                        htmlLinha += `
                            <td rowspan="${totalTeares}" style="padding: 10px; border: 1px solid #444; vertical-align: middle; max-width: 200px; word-wrap: break-word;">${observacao}</td>
                        `;
                    }

                    tr.innerHTML = htmlLinha;
                    corpoTabela.appendChild(tr);
                    linhasInseridas++;
                });
            } else {
                const tearRegistro = String(c.tear || '').trim();
                if (!tearFiltrado || tearRegistro.toLowerCase() === tearFiltrado.toLowerCase()) {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td style="padding: 10px; border: 1px solid #ddd;">${dataFormatada}</td>
                        <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${turnoExibicao}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${linha}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${c.tecelao || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${tearRegistro || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_1 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_2 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_3 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_4 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_5 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_6 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_7 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_8 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${respostas.item_9 || '-'}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${observacao}</td>
                    `;
                    corpoTabela.appendChild(tr);
                    linhasInseridas++;
                }
            }
        });

        if (linhasInseridas === 0) {
            corpoTabela.innerHTML = `<tr><td colspan="15" style="text-align:center; padding:15px;">Nenhum checklist encontrado para os filtros selecionados.</td></tr>`;
        }
    }

    const buscarChecklists = async () => {
        try {
            const resposta = await fetch(`${API_URL}/fgr1211`);
            todosOsChecklists = await resposta.json();
            renderizarTabela(todosOsChecklists);
        } catch (error) {
            console.error('Erro ao carregar lista:', error);
            const divMensagemHistorico = document.getElementById('mensagem');
            if (divMensagemHistorico) {
                divMensagemHistorico.style.color = 'red';
                divMensagemHistorico.textContent = 'Erro ao carregar a lista de checklists.';
            }
        }
    };

    const btnFiltrar = document.getElementById('btnFiltrar');
    const btnLimparFiltro = document.getElementById('btnLimparFiltro');

    if (btnFiltrar) {
        btnFiltrar.addEventListener('click', () => {
            const dataInicio = document.getElementById('filtroDataInicio')?.value;
            const dataFim = document.getElementById('filtroDataFim')?.value;
            const turnoSelecionado = document.getElementById('filtroTurno')?.value;
            const linhaSelecionada = document.getElementById('filtroLinha')?.value;
            const tearSelecionado = document.getElementById('filtroTear')?.value;

            const mapaTurnos = {
                'Turno A': '1',
                'Turno B': '2',
                'Turno C': '3',
                'Turno D': '4'
            };

            const dadosFiltrados = todosOsChecklists.filter(c => {
                let respostas = c.respostas;
                if (typeof respostas === 'string') {
                    try { respostas = JSON.parse(respostas); } catch (e) { respostas = {}; }
                }
                respostas = respostas || {};
                
                const turnoRegistro = String(respostas.turno || c.turno || '').trim().toLowerCase();
                const linhaRegistro = String(respostas.linha_teares || c.linha || '').trim().toLowerCase();

                if (turnoSelecionado) {
                    const equivalenciaNumero = mapaTurnos[turnoSelecionado] || '';
                    const textoSelecionado = turnoSelecionado.toLowerCase();

                    const coincideTexto = turnoRegistro.includes(textoSelecionado);
                    const coincideNumero = equivalenciaNumero && turnoRegistro === equivalenciaNumero;

                    if (!coincideTexto && !coincideNumero) {
                        return false;
                    }
                }

                if (linhaSelecionada && !linhaRegistro.includes(linhaSelecionada.toLowerCase())) {
                    return false;
                }

                if (tearSelecionado) {
                    const teares = respostas.teares;
                    if (teares && typeof teares === 'object') {
                        const possuiTear = Object.keys(teares).some(t => t.toLowerCase() === tearSelecionado.toLowerCase());
                        if (!possuiTear) return false;
                    } else if (c.tear && c.tear.toLowerCase() !== tearSelecionado.toLowerCase()) {
                        return false;
                    }
                }

                const rawDate = c.data_registro || c.data;
                if (rawDate) {
                    const dataRegistro = String(rawDate).substring(0, 10);
                    if (dataInicio && dataRegistro < dataInicio) return false;
                    if (dataFim && dataRegistro > dataFim) return false;
                } else if (dataInicio || dataFim) {
                    return false;
                }

                return true;
            });

            renderizarTabela(dadosFiltrados, tearSelecionado);
        });
    }

    if (btnLimparFiltro) {
        btnLimparFiltro.addEventListener('click', () => {
            if (document.getElementById('filtroDataInicio')) document.getElementById('filtroDataInicio').value = '';
            if (document.getElementById('filtroDataFim')) document.getElementById('filtroDataFim').value = '';
            if (document.getElementById('filtroTurno')) document.getElementById('filtroTurno').value = '';
            if (document.getElementById('filtroLinha')) document.getElementById('filtroLinha').value = '';
            
            atualizarOpcoesFiltroTear('');
            renderizarTabela(todosOsChecklists);
        });
    }

    buscarChecklists();
}

// --- LÓGICA DA TELA DE MENU (menu.html) ---
if (window.location.pathname.includes('menu.html')) {
    const usuarioSalvo = localStorage.getItem('usuario');
    if (!usuarioSalvo) {
        window.location.href = 'login.html';
    } else {
        const usuario = JSON.parse(usuarioSalvo);
        const divInfo = document.getElementById('infoUsuario') || document.getElementById('nomeOperador');
        if (divInfo) {
            divInfo.textContent = `Operador: ${usuario.nome || usuario.login || usuario.matricula || ''}`;
        }
    }

    const btnSairMenu = document.getElementById('btnSairMenu');
    if (btnSairMenu) {
        btnSairMenu.addEventListener('click', () => {
            localStorage.removeItem('usuario');
            window.location.href = 'login.html';
        });
    }

    // FILTRO EM TEMPO REAL DOS FGRs NO MENU
    const filtroMenuFGR = document.getElementById('filtroMenuFGR');
    const cardsFGR = document.querySelectorAll('.card-fgr');

    if (filtroMenuFGR && cardsFGR.length > 0) {
        filtroMenuFGR.addEventListener('input', (e) => {
            const termoBusca = e.target.value.toLowerCase().trim();

            cardsFGR.forEach(card => {
                const textoCard = (card.getAttribute('data-busca') || card.textContent).toLowerCase();

                if (textoCard.includes(termoBusca)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }
}

// --- LÓGICA DA TELA FGR 1225 (fgr1225.html) ---
const formFGR1225 = document.getElementById('formFGR1225');

if (formFGR1225) {
    const usuarioSalvo = localStorage.getItem('usuario');
    const campoResponsavel = document.getElementById('responsavel');
    
    if (!usuarioSalvo) {
        window.location.href = 'login.html';
    } else if (campoResponsavel) {
        const usuario = JSON.parse(usuarioSalvo);
        campoResponsavel.value = usuario.nome || usuario.login || usuario.matricula || '';
    }

    const campoData = document.getElementById('data_inspecao');
    if (campoData && !campoData.value) {
        campoData.value = new Date().toISOString().split('T')[0];
    }

    // --- LÓGICA DE BLOQUEIO / DESBLOQUEIO DE BOX E PUXADAS ---
    const radiosPonte = document.querySelectorAll('input[name="ponte_rolante"]');
    const campoPonte01Box = document.getElementById('ponte01_box');
    const campoPonte02Box = document.getElementById('ponte02_box');
    const campoPPuxadas1 = document.getElementById('p_puxadas1');
    const campoPPuxadas2 = document.getElementById('p_puxadas2');

    function aplicarRegraPonteRolante(valorSelecionado) {
        // Normaliza o texto para evitar problemas de acentuação/símbolos (nº vs n°)
        const valorNormalizado = valorSelecionado ? valorSelecionado.replace('nº', 'n°') : '';

        if (valorNormalizado.includes('1')) {
            // Se for Ponte 1: Bloqueia e preenche Ponte 2 com N/A
            if (campoPonte02Box) {
                campoPonte02Box.value = 'N/A';
                campoPonte02Box.disabled = true;
            }
            if (campoPPuxadas2) {
                campoPPuxadas2.value = 'N/A';
                campoPPuxadas2.disabled = true;
            }

            // Libera Ponte 1 caso estivesse bloqueada
            if (campoPonte01Box) {
                campoPonte01Box.disabled = false;
                if (campoPonte01Box.value === 'N/A') campoPonte01Box.value = '';
            }
            if (campoPPuxadas1) {
                campoPPuxadas1.disabled = false;
                if (campoPPuxadas1.value === 'N/A') campoPPuxadas1.value = '';
            }

        } else if (valorNormalizado.includes('2')) {
            // Se for Ponte 2: Bloqueia e preenche Ponte 1 com N/A
            if (campoPonte01Box) {
                campoPonte01Box.value = 'N/A';
                campoPonte01Box.disabled = true;
            }
            if (campoPPuxadas1) {
                campoPPuxadas1.value = 'N/A';
                campoPPuxadas1.disabled = true;
            }

            // Libera Ponte 2 caso estivesse bloqueada
            if (campoPonte02Box) {
                campoPonte02Box.disabled = false;
                if (campoPonte02Box.value === 'N/A') campoPonte02Box.value = '';
            }
            if (campoPPuxadas2) {
                campoPPuxadas2.disabled = false;
                if (campoPPuxadas2.value === 'N/A') campoPPuxadas2.value = '';
            }
        }
    }

    // Escuta a troca dos radio buttons
    radiosPonte.forEach(radio => {
        radio.addEventListener('change', (e) => {
            aplicarRegraPonteRolante(e.target.value);
        });
    });

    // Aplica a regra na inicialização (pois a opção 'Ponte Rolante nº 1' já vem checked no HTML)
    const radioInicial = document.querySelector('input[name="ponte_rolante"]:checked');
    if (radioInicial) {
        aplicarRegraPonteRolante(radioInicial.value);
    }

    // --- SUBMIT DO FORMULÁRIO ---
    formFGR1225.addEventListener('submit', async (e) => {
        e.preventDefault();

        const divMensagem = document.getElementById('mensagem');
        const formData = new FormData(formFGR1225);
        const dadosForm = Object.fromEntries(formData.entries());

        const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : {};
        const radioPonteSelecionado = document.querySelector('input[name="ponte_rolante"]:checked');

        const payload = {
            usuario_id: usuario.id,
            data_inspecao: dadosForm.data_inspecao,
            turno: dadosForm.turno,
            responsavel: campoResponsavel ? campoResponsavel.value : '',
            ponte_rolante: radioPonteSelecionado ? radioPonteSelecionado.value : '',
            respostas: {
                item_1: dadosForm.item_1,
                item_2: dadosForm.item_2,
                item_3: dadosForm.item_3,
                item_4: dadosForm.item_4,
                item_5: dadosForm.item_5,
                item_6: dadosForm.item_6,
                item_7: dadosForm.item_7,
                item_8: dadosForm.item_8,
                item_9: dadosForm.item_9,
                item_10: dadosForm.item_10,
                item_11: dadosForm.item_11,
                // Leitura direta dos elementos para enviar 'N/A' mesmo se estiverem disabled
                ponte01_box: campoPonte01Box ? campoPonte01Box.value : 'N/A',
                ponte02_box: campoPonte02Box ? campoPonte02Box.value : 'N/A',
                p_puxadas1: campoPPuxadas1 ? campoPPuxadas1.value : 'N/A',
                p_puxadas2: campoPPuxadas2 ? campoPPuxadas2.value : 'N/A',
                observacao: dadosForm.observacao || ''
            }
        };

        try {
            if (divMensagem) {
                divMensagem.style.color = '#007bff';
                divMensagem.textContent = 'Salvando checklist FGR 1225...';
            }

            const resposta = await fetch(`${API_URL}/fgr1225`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const resultado = await resposta.json();

            if (resposta.ok) {
                if (divMensagem) {
                    divMensagem.style.color = 'green';
                    divMensagem.textContent = 'Checklist salvo com sucesso! Redirecionando...';
                }
                setTimeout(() => {
                    window.location.href = 'menu.html';
                }, 1500);
            } else {
                if (divMensagem) {
                    divMensagem.style.color = 'red';
                    divMensagem.textContent = resultado.erro || resultado.mensagem || 'Erro ao salvar checklist.';
                }
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            if (divMensagem) {
                divMensagem.style.color = 'red';
                divMensagem.textContent = 'Erro ao conectar com o servidor.';
            }
        }
    });
}

// --- LÓGICA DA TELA DE SELEÇÃO DE LINHA (selecionar-linha.html) ---
const botoesLinha = document.querySelectorAll('.btn-linha');

if (botoesLinha.length > 0) {
    const usuarioSalvo = localStorage.getItem('usuario');
    if (!usuarioSalvo) {
        window.location.href = 'login.html';
    }

    botoesLinha.forEach(botao => {
        botao.addEventListener('click', () => {
            const linhaSelecionada = botao.getAttribute('data-linha') || botao.textContent.trim();
            localStorage.setItem('linha_selecionada', linhaSelecionada);
            window.location.href = 'index.html';
        });
    });
}

// --- LÓGICA DE TEMA (CLARO/ESCURO) E TAMANHO DE FONTE ---
(function initAccessibility() {
    const defaultFontSize = 16;
    let currentFontSize = parseInt(localStorage.getItem('user_font_size')) || defaultFontSize;
    let currentTheme = localStorage.getItem('user_theme') || 'light';

    function applyTheme(theme) {
        const logoTopo = document.getElementById('logo-topo');
        if (logoTopo) {
            logoTopo.src = theme === 'dark'
                ? 'logo-institucional-escuro.png'
                : 'logo-institucional.png';
        }

        if (theme === 'dark') {
            document.body.classList.add('dark-theme');
            const btnTheme = document.getElementById('btnThemeToggle');
            if (btnTheme) btnTheme.textContent = '☀️ Modo Claro';
        } else {
            document.body.classList.remove('dark-theme');
            const btnTheme = document.getElementById('btnThemeToggle');
            if (btnTheme) btnTheme.textContent = '🌙 Modo Escuro';
        }
    }

    function applyFontSize(size) {
        document.documentElement.style.setProperty('--font-base-size', size + 'px');
    }

    applyTheme(currentTheme);
    applyFontSize(currentFontSize);

    document.addEventListener('DOMContentLoaded', () => {
        const btnThemeToggle = document.getElementById('btnThemeToggle');
        const btnFontIncrease = document.getElementById('btnFontIncrease');
        const btnFontDecrease = document.getElementById('btnFontDecrease');
        const btnFontReset = document.getElementById('btnFontReset');

        if (btnThemeToggle) {
            btnThemeToggle.addEventListener('click', () => {
                currentTheme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
                localStorage.setItem('user_theme', currentTheme);
                applyTheme(currentTheme);
            });
        }

        if (btnFontIncrease) {
            btnFontIncrease.addEventListener('click', () => {
                if (currentFontSize < 24) {
                    currentFontSize += 2;
                    localStorage.setItem('user_font_size', currentFontSize);
                    applyFontSize(currentFontSize);
                }
            });
        }

        if (btnFontDecrease) {
            btnFontDecrease.addEventListener('click', () => {
                if (currentFontSize > 12) {
                    currentFontSize -= 2;
                    localStorage.setItem('user_font_size', currentFontSize);
                    applyFontSize(currentFontSize);
                }
            });
        }

        if (btnFontReset) {
            btnFontReset.addEventListener('click', () => {
                currentFontSize = defaultFontSize;
                localStorage.setItem('user_font_size', currentFontSize);
                applyFontSize(currentFontSize);
            });
        }
    });
})();
// --- LÓGICA DA TELA DE HISTÓRICO DO FGR 1225 (historico-fgr1225.html) ---
const tabelaFGR1225 = document.getElementById('tabelaFGR1225');

if (tabelaFGR1225) {
    const usuarioSalvo = localStorage.getItem('usuario');
    if (!usuarioSalvo) {
        window.location.href = 'login.html';
    }

    let todosOsChecklists1225 = [];

    const formatarStatus = (val) => {
        if (!val) return '-';
        if (val === 'SIM') return `<span class="status-sim">SIM</span>`;
        if (val === 'NÃO') return `<span class="status-nao">NÃO</span>`;
        return val;
    };

    function renderizarTabela1225(checklists) {
        const corpoTabela = document.getElementById('corpoTabela1225');
        if (!corpoTabela) return;

        corpoTabela.innerHTML = '';

        if (!Array.isArray(checklists) || checklists.length === 0) {
            corpoTabela.innerHTML = `<tr><td colspan="20" style="text-align:center; padding:15px;">Nenhum registro encontrado.</td></tr>`;
            return;
        }

        checklists.forEach(c => {
            let respostas = c.respostas || {};
            if (typeof respostas === 'string') {
                try { respostas = JSON.parse(respostas); } catch (e) { respostas = {}; }
            }

            const dataFormatada = c.data_inspecao ? new Date(c.data_inspecao + 'T00:00:00').toLocaleDateString('pt-BR') : '-';
            const tr = document.createElement('tr');

            // Na função renderizarTabela1225 no app.js:
            tr.innerHTML = `
                <td>${dataFormatada}</td>
                <td>${c.turno || '-'}</td>
                <td>${c.responsavel || '-'}</td>
                <td style="font-weight: bold; color: var(--primary-color);">${c.ponte_rolante || '-'}</td>
                <td class="col-item">${formatarStatus(respostas.item_1)}</td>
                <td class="col-item">${formatarStatus(respostas.item_2)}</td>
                <td class="col-item">${formatarStatus(respostas.item_3)}</td>
                <td class="col-item">${formatarStatus(respostas.item_4)}</td>
                <td class="col-item">${formatarStatus(respostas.item_5)}</td>
                <td class="col-item">${formatarStatus(respostas.item_6)}</td>
                <td class="col-item">${formatarStatus(respostas.item_7)}</td>
                <td class="col-item">${formatarStatus(respostas.item_8)}</td>
                <td class="col-item">${formatarStatus(respostas.item_9)}</td>
                <td class="col-item">${formatarStatus(respostas.item_10)}</td>
                <td class="col-item">${formatarStatus(respostas.item_11)}</td>
                <td class="col-pbox">${respostas.ponte01_box || 'N/A'}</td>
                <td class="col-pbox">${respostas.ponte02_box || 'N/A'}</td>
                <td class="col-ppux">${respostas.p_puxadas1 || 'N/A'}</td>
                <td class="col-ppux">${respostas.p_puxadas2 || 'N/A'}</td>
                <td class="col-observacao">${respostas.observacao || '-'}</td>
            `;

            corpoTabela.appendChild(tr);
        });
    }

    const buscarChecklists1225 = async () => {
        try {
            const resposta = await fetch(`${API_URL}/fgr1225`);
            if (resposta.ok) {
                todosOsChecklists1225 = await resposta.json();
                renderizarTabela1225(todosOsChecklists1225);
            } else {
                throw new Error('Erro na resposta do servidor');
            }
        } catch (error) {
            console.error('Erro ao buscar histórico FGR 1225:', error);
            const divMensagem = document.getElementById('mensagem');
            if (divMensagem) {
                divMensagem.style.color = 'red';
                divMensagem.textContent = 'Erro ao carregar os dados do histórico.';
            }
        }
    };

    // Lógica de Filtros
    const btnFiltrar = document.getElementById('btnFiltrar1225');
    const btnLimpar = document.getElementById('btnLimparFiltro1225');

    if (btnFiltrar) {
        btnFiltrar.addEventListener('click', () => {
            const dataInicio = document.getElementById('filtroDataInicio')?.value;
            const dataFim = document.getElementById('filtroDataFim')?.value;
            const turno = document.getElementById('filtroTurno')?.value;
            const ponte = document.getElementById('filtroPonte')?.value;

            const filtrados = todosOsChecklists1225.filter(c => {
                if (turno && c.turno !== turno) return false;
                if (ponte && c.ponte_rolante !== ponte) return false;

                if (c.data_inspecao) {
                    const dataReg = c.data_inspecao.substring(0, 10);
                    if (dataInicio && dataReg < dataInicio) return false;
                    if (dataFim && dataReg > dataFim) return false;
                }

                return true;
            });

            renderizarTabela1225(filtrados);
        });
    }

    if (btnLimpar) {
        btnLimpar.addEventListener('click', () => {
            if (document.getElementById('filtroDataInicio')) document.getElementById('filtroDataInicio').value = '';
            if (document.getElementById('filtroDataFim')) document.getElementById('filtroDataFim').value = '';
            if (document.getElementById('filtroTurno')) document.getElementById('filtroTurno').value = '';
            if (document.getElementById('filtroPonte')) document.getElementById('filtroPonte').value = '';

            renderizarTabela1225(todosOsChecklists1225);
        });
    }

    buscarChecklists1225();
}