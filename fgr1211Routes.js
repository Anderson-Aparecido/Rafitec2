const express = require('express');
const router = express.Router();
const fgr1211Controller = require('../controllers/fgr1211Controller');

router.post('/', fgr1211Controller.criar);
router.get('/', fgr1211Controller.listar);
router.get('/:id', fgr1211Controller.buscarPorId); // <--- Nova rota adicionada

module.exports = router;