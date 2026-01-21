const jwt = require('jsonwebtoken');

// Token'ı doğrulayan bir middleware fonksiyonu
module.exports = function (req, res, next) {
    // 1. Header'dan Token'ı Al
    // Kullanıcılar token'ı 'x-auth-token' başlığı altında göndermelidir
    const token = req.header('x-auth-token'); 

    // 2. Token Yoksa Erişim Reddi (401 Yetkilendirilmedi hatası)
    if (!token) {
        return res.status(401).json({ msg: 'Token bulunamadı, yetkilendirme reddedildi.' });
    }

    try {
        // 3. Token'ı Doğrula ve Çöz
        // process.env.JWT_SECRET ile imzalanmış mı kontrol eder
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Token Geçerliyse Kullanıcı Bilgisini İsteğe Ekle
        // decoded.user, token içine gömdüğümüz { id: user.id } objesidir.
        req.user = decoded.user; 
        
        // 5. Bir sonraki fonksiyona (yani rotaya) geç
        next();

    } catch (e) {
        // Doğrulama başarısız olursa (token süresi doldu veya geçersizse)
        res.status(401).json({ msg: 'Token geçersizdir.' });
    }
};