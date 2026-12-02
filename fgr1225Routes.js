const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Função para garantir que a tabela existe no banco
async function criarTabelaSeNaoExistir() {
    const sql = `
        CREATE TABLE IF NOT EXISTS checklist_fgr1225 (
            id INT AUTO_INCREMENT PRIMARY KEY,
            data_inspecao DATE NOT NULL,
            turno VARCHAR(10) NOT NULL,
            responsavel VARCHAR(100) NOT NULL,
            ponte_rolante VARCHAR(30) NOT NULL,
            item_1 VARCHAR(10),
            item_2 VARCHAR(10),
            item_3 VARCHAR(10),
            item_4 VARCHAR(10),
            item_5 VARCHAR(10),
            item_6 VARCHAR(10),
            item_7 VARCHAR(10),
            item_8 VARCHAR(10),
            item_9 VARCHAR(10),
            item_10 VARCHAR(10),
            item_11 VARCHAR(10),
            ponte01_box VARCHAR(20),
            ponte02_box VARCHAR(20),
            p_puxadas1 VARCHAR(20),
            p_puxadas2 VARCHAR(20),
            observacao TEXT,
            criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;
    try {
        await db.query(sql);
        console.log('✅ Tabela checklist_fgr1225 verificada/criada com sucesso!');
    } catch (err) {
        console.error('❌ Erro ao criar tabela no MySQL:', err);
    }
}

criarTabelaSeNaoExistir();

// Auxiliar para formatar datas no padrão DD/MM/YYYY com segurança
function formatarDataBR(data) {
    if (!data) return '';
    
    // Se já for uma instância de Date ou String, converte para ISO no formato YYYY-MM-DD
    const strData = data instanceof Date ? data.toISOString().split('T')[0] : String(data).split('T')[0];
    const partes = strData.split('-');
    
    if (partes.length === 3) {
        const [ano, mes, dia] = partes;
        return `${dia}/${mes}/${ano}`;
    }
    
    return strData;
}

// 1. ROTA GET - BUSCAR HISTÓRICO FGR 1225
// Na rota GET de fgr1225Routes.js
router.get('/', async (req, res) => {
    try {
        const [registros] = await db.query('SELECT * FROM checklist_fgr1225 ORDER BY id DESC');

        const resultadoFormatado = registros.map(item => {
            // Garante envio no formato YYYY-MM-DD ou ISO aceito por construtores de Date
            let dataStr = item.data_inspecao;
            if (dataStr instanceof Date) {
                dataStr = dataStr.toISOString().split('T')[0];
            }

            return {
                id: item.id,
                data_inspecao: dataStr,
                data: dataStr, // Mapeia ambas as chaves caso o frontend busque por item.data ou item.data_inspecao
                turno: item.turno,
                responsavel: item.responsavel,
                ponte_rolante: item.ponte_rolante,
                respostas: {
                    item_1: item.item_1,
                    item_2: item.item_2,
                    item_3: item.item_3,
                    item_4: item.item_4,
                    item_5: item.item_5,
                    item_6: item.item_6,
                    item_7: item.item_7,
                    item_8: item.item_8,
                    item_9: item.item_9,
                    item_10: item.item_10,
                    item_11: item.item_11,
                    ponte01_box: item.ponte01_box,
                    ponte02_box: item.ponte02_box,
                    p_puxadas1: item.p_puxadas1,
                    p_puxadas2: item.p_puxadas2,
                    observacao: item.observacao
                }
            };
        });

        return res.status(200).json(resultadoFormatado);
    } catch (error) {
        console.error('Erro ao buscar registros do FGR 1225:', error);
        return res.status(500).json({ erro: 'Erro interno ao carregar o histórico.' });
    }
});

// 2. ROTA POST - SALVAR NOVO CHECKLIST FGR 1225
router.post('/', async (req, res) => {
    try {
        const { data_inspecao, turno, responsavel, ponte_rolante, respostas } = req.body;

        if (!turno || !ponte_rolante) {
            return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
        }

        const resp = respostas || {};

        const query = `
            INSERT INTO checklist_fgr1225 (
                data_inspecao, turno, responsavel, ponte_rolante,
                item_1, item_2, item_3, item_4, item_5, item_6,
                item_7, item_8, item_9, item_10, item_11,
                ponte01_box, ponte02_box, p_puxadas1, p_puxadas2, observacao
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await db.query(query, [
            data_inspecao,
            turno,
            responsavel,
            ponte_rolante,
            resp.item_1 || null,
            resp.item_2 || null,
            resp.item_3 || null,
            resp.item_4 || null,
            resp.item_5 || null,
            resp.item_6 || null,
            resp.item_7 || null,
            resp.item_8 || null,
            resp.item_9 || null,
            resp.item_10 || null,
            resp.item_11 || null,
            resp.ponte01_box || 'N/A',
            resp.ponte02_box || 'N/A',
            resp.p_puxadas1 || 'N/A',
            resp.p_puxadas2 || 'N/A',
            resp.observacao || null
        ]);

        return res.status(201).json({ sucesso: true, mensagem: 'Checklist FGR 1225 salvo com sucesso!' });
    } catch (error) {
        console.error('Erro ao salvar FGR 1225:', error);
        return res.status(500).json({ erro: 'Erro ao salvar o checklist no banco de dados.' });
    }
});

module.exports = router;