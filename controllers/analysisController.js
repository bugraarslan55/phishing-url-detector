const Analysis = require('../models/Analysis');
const { analyzeUrl: runUrlAnalyzer } = require('../utils/urlAnalyzer'); // analyzeUrl adını çakışmaması için değiştirdik

// @desc    URL'yi analiz eder ve sonucu giriş yapmış kullanıcı adına kaydeder.
// @route   POST /api/analyses/analyze
// @access  Private
exports.analyzeAndSaveUrl = async (req, res) => {
    const { url } = req.body;

    if (!url || typeof url !== 'string' || url.trim() === '') {
        return res.status(400).json({ msg: 'Geçerli bir URL dizesi (string) sağlanmalıdır.' });
    }

    try {
        const analysisResult = runUrlAnalyzer(url); // Yardımcı fonksiyonu çağırıyoruz

        const newAnalysis = new Analysis({
            user: req.user.id,
            url: analysisResult.url,
            score: analysisResult.score,
            classification: analysisResult.classification,
            reasons: analysisResult.reasons,
        });

        const savedAnalysis = await newAnalysis.save();

        res.status(201).json({
            success: true,
            message: `Analiz başarılı: ${analysisResult.classification}`,
            result: analysisResult,
            analysisId: savedAnalysis._id
        });

    } catch (err) {
        console.error('URL Analiz ve Kayıt Hatası:', err);
        console.error('Hata Stack:', err.stack);
        res.status(500).json({ msg: 'Sunucu analizi sırasında beklenmeyen bir hata oluştu.', error: err.message });
    }
};

// @desc    Giriş yapan kullanıcının tüm analiz geçmişini getirir.
// @route   GET /api/analyses/history
// @access  Private
exports.getAnalysisHistory = async (req, res) => {
    try {
        const history = await Analysis.find({ user: req.user.id })
            .select('-__v')
            .sort({ analyzedAt: -1 });

        if (history.length === 0) {
            return res.status(200).json({ msg: 'Henüz analiz geçmişiniz bulunmamaktadır.' });
        }

        res.json(history);

    } catch (err) {
        console.error('Geçmiş Getirme Hatası:', err.message);
        res.status(500).send('Sunucu Hatası: Geçmiş verileri alınamadı.');
    }
};

// @desc    Belirli bir analiz kaydını siler.
// @route   DELETE /api/analyses/:id
// @access  Private
exports.deleteAnalysis = async (req, res) => {
    try {
        let analysis = await Analysis.findById(req.params.id);

        if (!analysis) {
            return res.status(404).json({ msg: 'Analiz kaydı bulunamadı.' });
        }

        // Kaydın, istek yapan kullanıcıya ait olup olmadığını kontrol et
        if (analysis.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Yetkilendirme Hatası: Bu analizi silme yetkiniz yok.' });
        }

        await Analysis.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Analiz kaydı başarıyla silindi.' });

    } catch (err) {
        console.error('Analiz silme hatası:', err.message);
        res.status(500).send('Sunucu Hatası: Analiz silinemedi.');
    }
};

// @desc    Kullanıcının tüm analiz geçmişini siler.
// @route   DELETE /api/analyses/all
// @access  Private
exports.deleteAllAnalyses = async (req, res) => {
    try {
        const result = await Analysis.deleteMany({ user: req.user.id });

        res.json({
            msg: 'Tüm analiz geçmişi başarıyla silindi.',
            deletedCount: result.deletedCount
        });

    } catch (err) {
        console.error('Tüm analizleri silme hatası:', err.message);
        res.status(500).send('Sunucu Hatası: Analizler silinemedi.');
    }
};

