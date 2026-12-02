const express = require('express');
const router = express.Router();
const db = require('../config/database');

async function criarTabelaSeNaoExistir() {
    await db.query(`
        CREATE TABLE IF NOT EXISTS checklist_fgr1221 (
            id INT AUTO_INCREMENT PRIMARY KEY,
            data_abastecimento DATE NOT NULL,
            abastecedor VARCHAR(2) NOT NULL,
            nome VARCHAR(100) NOT NULL,
            turno VARCHAR(10) NOT NULL,
            registros JSON NOT NULL,
            criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

function dataValida(data) {
    if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        return false;
    }

    const dataConvertida = new Date(`${data}T00:00:00.000Z`);
    return !Number.isNaN(dataConvertida.getTime())
        && dataConvertida.toISOString().slice(0, 10) === data;
}

router.post('/', async (req, res) => {
    const { data_abastecimento, abastecedor, nome, turno, registros } = req.body;

    if (!dataValida(data_abastecimento)) {
        return res.status(400).json({ erro: 'Informe uma data válida.' });
    }

    if (!['P1', 'P2'].includes(abastecedor)) {
        return res.status(400).json({ erro: 'Abastecedor inválido.' });
    }

    if (typeof nome !== 'string' || !nome.trim() || nome.trim().length > 100) {
        return res.status(400).json({ erro: 'Informe um nome de abastecedor válido.' });
    }

    if (!['A', 'B', 'C', 'D'].includes(turno)) {
        return res.status(400).json({ erro: 'Selecione um turno válido.' });
    }

    if (!Array.isArray(registros) || registros.length === 0) {
        return res.status(400).json({ erro: 'Preencha ao menos uma linha do checklist.' });
    }

    const camposObrigatorios = ['estilo_trama', 'etiqueta_trama', 'tear', 'numero_op'];
    const registrosValidados = [];

    for (const registro of registros) {
        if (!registro || typeof registro !== 'object' || Array.isArray(registro)) {
            return res.status(400).json({ erro: 'Uma das linhas do checklist é inválida.' });
        }

        const registroValidado = {};
        for (const campo of camposObrigatorios) {
            const valor = registro[campo];
            if (typeof valor !== 'string' || !valor.trim()) {
                return res.status(400).json({ erro: 'Preencha todos os campos de cada linha.' });
            }
            registroValidado[campo] = valor.trim();
        }

        if (!/^[0-9]{3}\.[0-9]{2}$/.test(registroValidado.estilo_trama)) {
            return res.status(400).json({
                erro: 'O estilo da trama deve seguir o formato 000.00, por exemplo 140.20.'
            });
        }

        if (!/^[0-9]{8,12}$/.test(registroValidado.etiqueta_trama)) {
            return res.status(400).json({
                erro: 'O número da etiqueta da trama deve conter de 8 a 12 dígitos.'
            });
        }

        if (!/^P(?:0[1-9]|[1-5][0-9]|60)$/.test(registroValidado.tear)) {
            return res.status(400).json({
                erro: 'O tear deve estar entre P01 e P60.'
            });
        }

        if (!/^[0-9]{5,11}$/.test(registroValidado.numero_op)) {
            return res.status(400).json({
                erro: 'O número da OP deve conter de 5 a 11 dígitos.'
            });
        }

        registrosValidados.push(registroValidado);
    }

    try {
        await criarTabelaSeNaoExistir();

        const [resultado] = await db.query(
            `INSERT INTO checklist_fgr1221
                (data_abastecimento, abastecedor, nome, turno, registros)
             VALUES (?, ?, ?, ?, ?)`,
            [
                data_abastecimento,
                abastecedor,
                nome.trim(),
                turno,
                JSON.stringify(registrosValidados)
            ]
        );

        return res.status(201).json({
            sucesso: true,
            id: resultado.insertId,
            mensagem: 'Checklist FGR 1221 salvo com sucesso!'
        });
    } catch (error) {
        console.error('Erro ao salvar FGR 1221:', error);
        return res.status(500).json({ erro: 'Erro ao salvar o checklist no banco de dados.' });
    }
});

module.exports = router;
