const db = require('../config/database');

// Salvar / Criar novo formulário FGR1211
exports.criar = async (req, res) => {
    try {
        const { usuario_id, data_registro, tecelao, supervisor, auditor, respostas } = req.body;

        const [resultado] = await db.query(
            `INSERT INTO fgr1211 (usuario_id, data_registro, tecelao, supervisor, auditor, respostas) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [usuario_id, data_registro, tecelao, supervisor, auditor, JSON.stringify(respostas)]
        );

        res.status(201).json({
            mensagem: 'Checklist FGR1211 salvo com sucesso!',
            id: resultado.insertId
        });
    } catch (error) {
        console.error('Erro ao salvar FGR1211:', error);
        res.status(500).json({ erro: 'Erro ao salvar o checklist.' });
    }
};

// Listar todos os checklists salvos
exports.listar = async (req, res) => {
    try {
        const [linhas] = await db.query('SELECT * FROM fgr1211 ORDER BY id DESC');
        res.json(linhas);
    } catch (error) {
        console.error('Erro ao listar FGR1211:', error);
        res.status(500).json({ erro: 'Erro ao buscar registros.' });
    }
};

// Buscar um checklist específico pelo ID
exports.buscarPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const [linhas] = await db.query('SELECT * FROM fgr1211 WHERE id = ?', [id]);

        if (linhas.length === 0) {
            return res.status(404).json({ erro: 'Checklist não encontrado.' });
        }

        res.json(linhas[0]);
    } catch (error) {
        console.error('Erro ao buscar FGR1211 por ID:', error);
        res.status(500).json({ erro: 'Erro ao buscar o registro.' });
    }
};