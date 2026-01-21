const User = require('../models/User'); // Mongoose Kullanıcı Modeli
const bcrypt = require('bcryptjs');     // Şifre hash'leme kütüphanesi
const jwt = require('jsonwebtoken');    // JWT (Token) oluşturma kütüphanesi

// *** 1. Kullanıcı Kayıt İşlemi ***
exports.registerUser = async (req, res) => {
    const { email, password } = req.body;

    // Alan Kontrolü
    if (!email || !password) {
        return res.status(400).json({ msg: 'Lütfen tüm alanları doldurun.' });
    }

    try {
        // Kullanıcının Var Olup Olmadığını Kontrol Etme
        let user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({ msg: 'Bu e-posta adresi zaten kayıtlı.' });
        }

        // 🚨 YENİ: Otomatik Takma Ad Oluşturma (Agent + 4 rastgele rakam)
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const nickname = `Agent${randomNum}`;

        // Yeni Kullanıcı Nesnesini Oluşturma
        user = new User({
            email,
            password,
            nickname // Takma adı ekle
        });

        // Şifreyi Hash'leme (Güvenlik)
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        // Veritabanına Kaydetme
        await user.save();

        // Başarılı kayıt mesajı gönderiyoruz
        res.status(201).json({
            msg: 'Kullanıcı kaydı başarıyla tamamlandı.',
            userId: user.id,
            nickname: user.nickname // Frontend için nickname'i dön
        });

    } catch (err) {
        console.error('Kayıt Hatası:', err.message);
        res.status(500).send('Sunucu Hatası: Kayıt işlemi başarısız oldu.');
    }
};

// *** 2. Kullanıcı Giriş İşlemi ***
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    // Alan Kontrolü
    if (!email || !password) {
        return res.status(400).json({ msg: 'Lütfen tüm alanları doldurun.' });
    }

    try {
        // Kullanıcının DB'de Var Olup Olmadığını Kontrol Etme
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ msg: 'Geçersiz kimlik bilgileri.' });
        }

        // Şifre Doğrulaması: Gelen şifre ile DB'deki hash'lenmiş şifreyi karşılaştırır
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ msg: 'Geçersiz kimlik bilgileri.' });
        }

        // JWT Token Oluşturma (Girişin Başarılı Olduğu Yer)
        const payload = {
            user: {
                id: user.id // Token'ın içine kullanıcının MongoDB ID'sini gömüyoruz
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET, // .env dosyasındaki gizli anahtarı kullanırız
            { expiresIn: '1h' },    // Token'ın geçerlilik süresi 1 saat
            (err, token) => {
                if (err) throw err;
                // 🚨 Frontend'e nickname'i de gönderiyoruz
                res.json({
                    token,
                    msg: 'Giriş başarılı.',
                    user: {
                        email: user.email,
                        nickname: user.nickname || `Agent${Math.floor(1000 + Math.random() * 9000)}` // Eski kullanıcılarda nickname yoksa geçici üret
                    }
                });
            }
        );

    } catch (err) {
        // 🚨 Hata detaylarını backend terminaline yazdır
        console.error('KAYIT İŞLEMİ KRİTİK HATASI:', err);

        // 🚨 Frontend'e daha detaylı bir hata mesajı gönder
        // Eğer bir Mongoose/Veritabanı doğrulama hatası varsa, mesajı içerir.
        res.status(500).json({
            msg: err.message || 'Sunucu Hatası: Kayıt işlemi sırasında beklenmeyen bir sorun oluştu.'
        });
    }
};