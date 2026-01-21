const User = require('../models/User');
const bcrypt = require('bcryptjs'); // Şifre güncellemek için gerekebilir

// @route   GET /api/profile/me
// @desc    Giriş yapmış kullanıcının profil bilgilerini getirir.
// @access  Private
exports.getUserProfile = async (req, res) => {
    try {
        // authMiddleware tarafından req.user.id ayarlanır
        const user = await User.findById(req.user.id).select('-password'); // Şifreyi gösterme

        if (!user) {
            return res.status(404).json({ msg: 'Kullanıcı bulunamadı.' });
        }

        res.json(user);

    } catch (err) {
        console.error('Kullanıcı profili getirme hatası:', err.message);
        res.status(500).send('Sunucu Hatası: Profil alınamadı.');
    }
};

// @route   PUT /api/profile/me
// @desc    Giriş yapmış kullanıcının profil bilgilerini günceller.
// @access  Private
exports.updateUserProfile = async (req, res) => {
    const { email, phoneNumber, password } = req.body; // Şifre de güncellenebilir

    // Güncellenecek alanları içeren bir obje oluştur
    const profileFields = {};
    if (email) profileFields.email = email;
    if (phoneNumber) profileFields.phoneNumber = phoneNumber;

    try {
        let user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ msg: 'Kullanıcı bulunamadı.' });
        }

        // Eğer email güncelleniyorsa, benzersizliğini kontrol et
        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser && existingUser.id !== req.user.id) {
                return res.status(400).json({ msg: 'Bu e-posta adresi zaten kullanımda.' });
            }
        }

        // Eğer şifre güncelleniyorsa, hash'le
        if (password) {
            const salt = await bcrypt.genSalt(10);
            profileFields.password = await bcrypt.hash(password, salt);
        }

        // Profili güncelle
        user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: profileFields },
            { new: true, runValidators: true } // new: true güncellenmiş belgeyi döndürür, runValidators: true şema doğrulamalarını çalıştırır
        ).select('-password');

        res.json({ msg: 'Profil başarıyla güncellendi.', user });

    } catch (err) {
        console.error('Profil güncelleme hatası:', err.message);
        // E-posta benzersizliği gibi MongoDB hatalarını yakalamak için
        if (err.code === 11000) { // Duplicate key error
            return res.status(400).json({ msg: 'Bu e-posta adresi zaten kullanımda.' });
        }
        res.status(500).send('Sunucu Hatası: Profil güncellenemedi.');
    }
};

