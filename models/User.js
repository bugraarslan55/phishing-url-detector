const mongoose = require('mongoose');

// Kullanıcı Şemasını Tanımlıyoruz
const userSchema = new mongoose.Schema({
    // E-posta alanı, her kullanıcı için benzersiz olmalı ve gerekli (required)
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    phoneNumber: {
        type: String,
        required: false, // Telefon numarası zorunlu değil
        trim: true,
        // İsteğe bağlı olarak burada bir regex ile telefon numarası formatı doğrulaması eklenebilir.
    },
    nickname: {
        type: String,
        required: false
    },
    // Şifre alanı, hash'lenmiş şifreyi tutacaktır ve gerekli
    password: {
        type: String,
        required: true
    },
    // Bu alanı, kullanıcının ne zaman kaydedildiğini otomatik olarak izlemek için ekliyoruz
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// User modelini dışa aktarıyoruz
module.exports = mongoose.model('User', userSchema);
