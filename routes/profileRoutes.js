const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const profileController = require('../controllers/profileController');

// @route   GET /api/profile/me
// @desc    Giriş yapmış kullanıcının profil bilgilerini getirir.
// @access  Private
router.get('/me', auth, profileController.getUserProfile);

// @route   PUT /api/profile/me
// @desc    Giriş yapmış kullanıcının profil bilgilerini günceller.
// @access  Private
router.put('/me', auth, profileController.updateUserProfile);

module.exports = router;

