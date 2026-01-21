require('dotenv').config(); // .env dosyasını yüklüyoruz
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Rota dosyalarını içeri aktarıyoruz
const analysisRoutes = require('./routes/analysisRoutes');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const contactRoutes = require('./routes/contactRoutes'); // 🚨 YENİ: İletişim Rotası


const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/phishing-url';
if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'gizli_anahtar_fallback_degeri_12345';
    console.log('DEBUG: JWT_SECRET not found, using fallback.');
}

console.log('-----------------------------------');
console.log('DEBUG: MONGO_URI:', MONGO_URI);
console.log('DEBUG: Env File Loaded:', process.env.MONGO_URI ? 'Yes' : 'No (Using Fallback)');
console.log('-----------------------------------');

// Middleware: Gelen JSON verilerini Express'in işlemesini sağlar.
app.use(cors());
app.use(express.json());

// -----------------------------------------------------
// ROTA TANIMLAMA
// -----------------------------------------------------

// Yetkilendirme (Kayıt/Giriş) rotası
app.use('/api/auth', authRoutes);

// Analiz ve Analiz Geçmişi rotaları
app.use('/api/analyses', analysisRoutes);

// Profil rotası
app.use('/api/profile', profileRoutes);

// 🚨 YENİ: İletişim formu rotası
app.use('/api/contact', contactRoutes);



// Basit test rotası
app.get('/', (req, res) => {
    res.send('Phishing Kontrol Aracı API Çalışıyor!');
});


// -----------------------------------------------------
// GENEL HATA YAKALAYICI MIDDLEWARE (CRITICAL!)
// Tüm yakalanmayan hataları terminale yazar
// -----------------------------------------------------
app.use((err, req, res, next) => {
    console.error('SERVER LEVEL CRITICAL ERROR:', err.stack);
    res.status(500).json({ msg: 'Kritik Sunucu Hatası: Loglara bakınız.' });
});


// -----------------------------------------------------
// Veritabanı Bağlantısı Fonksiyonu ve Sunucu Başlatma
// -----------------------------------------------------

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ MongoDB bağlantısı başarılı.');
    } catch (err) {
        console.error('❌ MongoDB bağlantı hatası:', err.message);
        process.exit(1);
    }
};

// Veritabanına bağlan ve sunucuyu başlat
connectDB().then(() => {
    app.listen(PORT, () => console.log(`🚀 Sunucu http://localhost:${PORT} adresinde çalışıyor...`));
});
