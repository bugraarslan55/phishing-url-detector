const express = require('express');
const router = express.Router();

// Gerekli Modülleri İçeri Aktarma
const auth = require('../middleware/authMiddleware');
const analysisController = require('../controllers/analysisController'); // 🚨 YENİ: Kontrolcüyü içeri aktarıyoruz

// -----------------------------------------------------
// 1. URL ANALİZ VE KAYIT ROTASI (POST /api/analyses/analyze)
// -----------------------------------------------------

// @route   POST /api/analyses/analyze
// @desc    URL'yi analiz eder ve sonucu giriş yapmış kullanıcı adına kaydeder.
// @access  Private (JWT Token gereklidir)
router.post('/analyze', auth, analysisController.analyzeAndSaveUrl);


// -----------------------------------------------------
// 2. ANALİZ GEÇMİŞİ ROTASI (GET /api/analyses/history)
// -----------------------------------------------------

// @route   GET /api/analyses/history
// @desc    Giriş yapan kullanıcının tüm analiz geçmişini getirir.
// @access  Private (Sadece token ile erişilebilir)
router.get('/history', auth, analysisController.getAnalysisHistory);

// -----------------------------------------------------
// 3. ANALİZ SİLME ROTASI (DELETE /api/analyses/:id)
// -----------------------------------------------------

// @route   DELETE /api/analyses/:id
// @desc    Belirli bir analiz kaydını siler.
// @access  Private
router.delete('/:id', auth, analysisController.deleteAnalysis);

// -----------------------------------------------------
// 4. TÜM ANALİZLERİ SİLME ROTASI (DELETE /api/analyses/all)
// -----------------------------------------------------

// @route   DELETE /api/analyses/all
// @desc    Kullanıcının tüm analiz geçmişini siler.
// @access  Private
router.delete('/all/clear', auth, analysisController.deleteAllAnalyses);


module.exports = router;
