const mongoose = require('mongoose');

// Analiz Şemasını Tanımlıyoruz
const analysisSchema = new mongoose.Schema({
    // Analizi yapan kullanıcıya referans veriyoruz. Bu, "Analysis" ile "User" arasında ilişki kurar (Foreign Key gibi)
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Hangi modele referans verdiğimizi belirtir
        required: true
    },
    // Analiz edilen URL
    url: {
        type: String,
        required: true
    },
    // Risk puanı (Örn: 75) - Yüksek riskli URL'ler için max kaldırıldı
    score: {
        type: Number,
        required: true,
        min: 0
    },
    // Sınıflandırma sonucu (PHISHING, ŞÜPHELİ vb.)
    classification: {
        type: String,
        required: true
    },
    // Risk nedenleri dizisi (Örn: "Güvensiz Protokol kullanılmış.")
    reasons: {
        type: [String] // String'lerden oluşan bir dizi
    },
    // Analizin yapıldığı tarih
    analyzedAt: {
        type: Date,
        default: Date.now
    }
});

// Analysis modelini dışa aktarıyoruz
module.exports = mongoose.model('Analysis', analysisSchema);