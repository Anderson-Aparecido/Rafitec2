const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Importação das Rotas
const authRoutes = require('./src/routes/authRoutes');
const fgr1211Routes = require('./src/routes/fgr1211Routes');
const fgr1221Routes = require('./src/routes/fgr1221Routes');
const fgr1225Routes = require('./src/routes/fgr1225Routes');

const app = express();

// Middlewares Globais
app.use(cors());
app.use(express.json());

// Configuração dos arquivos estáticos do Frontend
app.use(express.static(path.join(__dirname, 'src/frontend')));

// Registro de Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/fgr1211', fgr1211Routes);
app.use('/api/fgr1221', fgr1221Routes);
app.use('/api/fgr1225', fgr1225Routes);

// Rota raiz servindo o login.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'src/frontend/login.html'));
});

// Inicialização do Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});