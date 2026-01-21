const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Kullanıcı kayıt rotası
// POST /api/auth/register isteği geldiğinde, authController.registerUser fonksiyonunu çalıştır
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);

module.exports = router;