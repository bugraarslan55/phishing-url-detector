const nodemailer = require('nodemailer');

// E-posta gönderim yapılandırması
// Gmail için: https://myaccount.google.com/apppasswords adresinden uygulama şifresi oluşturun
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// @desc    İletişim formundan gelen mesajı e-posta olarak gönderir
// @route   POST /api/contact
// @access  Public
exports.sendContactEmail = async (req, res) => {
    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            msg: 'Lütfen tüm alanları doldurun.'
        });
    }

    // Email options
    const mailOptions = {
        from: `"Phishing URL Kontrol Sistemi" <${process.env.EMAIL_USER || 'noreply@example.com'}>`,
        to: process.env.CONTACT_EMAIL || 'bugrarslann55@gmail.com',
        replyTo: email,
        subject: `[İletişim Formu] ${name} - Yeni Mesaj`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 10px;">
                <div style="background: linear-gradient(135deg, #0f3460, #16213e); padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: #00ccff; margin: 0;">🛡️ Phishing URL Kontrol Sistemi</h1>
                    <p style="color: #ccc; margin: 5px 0 0;">Yeni İletişim Formu Mesajı</p>
                </div>
                
                <div style="background: white; padding: 25px; border-radius: 0 0 10px 10px; border: 1px solid #eee;">
                    <h2 style="color: #333; border-bottom: 2px solid #00ccff; padding-bottom: 10px;">📧 Mesaj Detayları</h2>
                    
                    <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                        <tr>
                            <td style="padding: 10px; font-weight: bold; color: #666; width: 120px;">👤 Gönderen:</td>
                            <td style="padding: 10px; color: #333;">${name}</td>
                        </tr>
                        <tr style="background: #f5f5f5;">
                            <td style="padding: 10px; font-weight: bold; color: #666;">📧 E-posta:</td>
                            <td style="padding: 10px; color: #333;"><a href="mailto:${email}" style="color: #0066cc;">${email}</a></td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; font-weight: bold; color: #666;">📅 Tarih:</td>
                            <td style="padding: 10px; color: #333;">${new Date().toLocaleString('tr-TR')}</td>
                        </tr>
                    </table>
                    
                    <div style="margin-top: 20px; padding: 15px; background: #f0f8ff; border-left: 4px solid #00ccff; border-radius: 5px;">
                        <h3 style="color: #333; margin: 0 0 10px;">💬 Mesaj:</h3>
                        <p style="color: #555; line-height: 1.6; white-space: pre-wrap;">${message}</p>
                    </div>
                    
                    <div style="margin-top: 25px; padding: 15px; background: #e8f5e9; border-radius: 5px; text-align: center;">
                        <p style="color: #2e7d32; margin: 0;">
                            Bu mesajı yanıtlamak için doğrudan <strong>${email}</strong> adresine e-posta gönderebilirsiniz.
                        </p>
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 15px; color: #999; font-size: 12px;">
                    <p>Bu e-posta Phishing URL Kontrol Sistemi iletişim formundan otomatik olarak gönderilmiştir.</p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);

        console.log(`İletişim e-postası gönderildi: ${name} <${email}>`);

        res.status(200).json({
            success: true,
            msg: 'Mesajınız başarıyla gönderildi!'
        });

    } catch (error) {
        console.error('E-posta gönderim hatası:', error);

        res.status(500).json({
            success: false,
            msg: 'E-posta gönderilirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
