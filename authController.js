const db = require('../config/database');

exports.login = async (req, res) => {
    // Log para monitorar as requisições no terminal
    console.log('📥 Requisição de login recebida:', req.body);

    // Mapeia tanto 'matricula' quanto 'login' recebidos do frontend
    const login = req.body.matricula || req.body.login;
    const senha = req.body.senha;

    if (!login || !senha) {
        return res.status(400).json({ erro: 'Login/Matrícula e senha são obrigatórios.' });
    }

    try {
        const [linhas] = await db.query(
            'SELECT id, nome, login, perfil FROM usuarios WHERE login = ? AND senha = ?',
            [login, senha]
        );

        if (linhas.length === 0) {
            console.log('⚠️ Usuário não encontrado ou senha incorreta.');
            return res.status(401).json({ mensagem: 'Usuário ou senha incorretos.' });
        }

        console.log('✅ Login realizado com sucesso:', linhas[0]);
        
        return res.json({
            sucesso: true,
            usuario: linhas[0]
        });

    } catch (error) {
        console.error('❌ Erro no processamento do login:', error);
        return res.status(500).json({ mensagem: 'Erro interno no servidor.' });
    }
};