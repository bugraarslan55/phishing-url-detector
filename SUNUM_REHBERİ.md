# 🔐 PHISHING URL TESPİT VE ANALİZ SİSTEMİ
## Sunum Rehberi - Frontend Odaklı

---

# 📌 1. PROJE ÖZETİ

**Phishing URL Kontrol Sistemi**, kullanıcıların şüpheli web sitelerini tespit etmesine yardımcı olan **tam yığın (full-stack)** bir güvenlik uygulamasıdır.

| Özellik | Teknoloji |
|---------|-----------|
| **Frontend** | React.js, Vite, CSS3, GSAP Animasyonlar |
| **Backend** | Node.js, Express.js |
| **Veritabanı** | MongoDB Atlas |
| **Kimlik Doğrulama** | JWT (JSON Web Token) |
| **Grafik** | Chart.js (Doughnut Chart) |
| **PDF Rapor** | jsPDF + autoTable |
| **Çoklu Dil** | i18next (TR, EN, DE) |

---

# 🎨 2. FRONTEND ÖNE ÇIKAN ÖZELLİKLER (HOCA İÇİN!)

## 2.1 🌟 LOGIN SAYFASI - Modern Light Theme Design

### Dikkat Çekici Tasarım Özellikleri:

```
📍 DOSYA: client-app/src/components/AuthForm.jsx + AuthForm.css
```

| Özellik | Açıklama | CSS Değeri |
|---------|----------|------------|
| **Gradient Arka Plan** | Soft mavi tonları | `linear-gradient(145deg, #e8f4fc 0%, #d4eaf7 100%)` |
| **Glassmorphism Efekti** | Modern şeffaflık | `rgba(255, 255, 255, 0.7)` |
| **Box Shadow** | 3D derinlik hissi | `0 20px 60px rgba(0, 0, 0, 0.1)` |
| **Rounded Corners** | Yumuşak köşeler | `border-radius: 24px` |
| **Icon Animasyonları** | SVG bazlı ikonlar | EmailIcon, LockIcon, LoginIcon |

### 🔑 Öne Çıkan Login Özellikleri:

1. **Şifre Görünürlük Toggle**
   - Göz ikonu ile şifre görünür/gizli
   - Smooth transition animasyonu
   - Şifre girilmeden ikon görünmez (`opacity: 0`)

2. **Sosyal Giriş Butonları**
   - Google (renkli logo)
   - Facebook (mavi tema)
   - Apple (siyah tema)
   - Hover efekti: `translateY(-2px)` + shadow

3. **Form Validasyonu**
   - Real-time error/success mesajları
   - Renkli arka plan: Kırmızı (hata) / Yeşil (başarı)

4. **Responsive Design**
   - Mobil uyumlu: `@media (max-width: 420px)`
   - Esnek padding ve margin

---

## 2.2 📊 DASHBOARD - Analiz Sonuçları

```
📍 DOSYA: client-app/src/components/Dashboard.jsx
```

### Dikkat Çekici Özellikler:

| Özellik | Detay |
|---------|-------|
| **Dark Theme** | `linear-gradient(145deg, #1a1a2e, #16213e)` |
| **Neon Cyan Aksan** | `#00ccff` renk teması |
| **GSAP Animasyonlar** | Liste hover efektleri |
| **Doughnut Grafik** | Chart.js ile görsel istatistik |
| **PDF Export** | Profesyonel rapor çıktısı |

### 🖱️ Hover Efektleri:
```javascript
// GSAP ile liste animasyonu
gsap.to(ref, { 
    y: -5, 
    boxShadow: '0 8px 20px rgba(0, 204, 255, 0.3)', 
    duration: 0.2 
});
```

---

# 🤖 3. AI CHECK - KONTROL TERİMLERİ VE PUANLARI

## AI Check Nedir?
**AI Check**, URL'lerdeki şüpheli desenleri ve anahtar kelimeleri tespit eden **pattern/keyword bazlı** analiz sistemidir.

### 📊 AI CHECK PUANLAMA TABLOSU

| Kontrol Terimi | Puan | Açıklama |
|----------------|------|----------|
| **Suspicious Keywords** | Max 40 | URL'de "login", "verify", "password" gibi phishing kelimeleri |
| **Typosquatting** | 35 | "g00gle.com" gibi marka taklidi domain'ler |
| **Suspicious TLD** | 15 | ".xyz", ".tk", ".click" gibi şüpheli uzantılar |
| **Random Subdomain** | 20 | "abc123xyz.example.com" rastgele alt domain |
| **URL Encoding** | 12 | Aşırı `%20`, `%3D` gibi kodlamalar |
| **Multiple Hyphens** | 10 | "login-secure-bank-verify.com" çok fazla tire |
| **Homograph Attack** | 40 | Kiril karakterlerle benzer görünen harfler (а vs a) |
| **URL Shortener** | 20 | bit.ly, tinyurl.com kısaltma servisleri |
| **Dangerous Protocol** | 50 | `javascript:`, `data:` tehlikeli protokoller |
| **Suspicious Path** | 12 | `/admin/`, `/wp-admin/`, `.php?` gibi path'ler |
| **Punycode Abuse** | 35 | `xn--` ile başlayan IDN domain'ler |
| **Double Extension** | 25 | "document.pdf.exe" çift uzantı |
| **Non-Standard Port** | 15 | `:8888`, `:3000` standart dışı portlar |
| **Base64 Content** | 18 | URL'de Base64 encoded içerik |
| **High Entropy** | 15-25 | Rastgele üretilmiş domain isimleri |

### 🎯 AI Check Geçme Kriteri:
- **aiScore < 25** → ✅ AI Check PASSED
- **aiScore >= 25** → ❌ AI Check FAILED

---

# 📐 4. ALGORITHM CHECK - KURAL BAZLI ANALİZ

## Algorithm Check Nedir?
**Algorithm Check**, sabit kurallara dayalı **heuristic (sezgisel)** URL risk değerlendirmesidir.

### 📊 ALGORITHM CHECK PUANLAMA TABLOSU

| Kontrol Terimi | Puan | Açıklama |
|----------------|------|----------|
| **NO_HTTPS** | 20 | HTTP protokolü (Güvenli değil) |
| **HAS_AT_SYMBOL** | 25 | URL'de `@` işareti (Kimlik gizleme taktiği) |
| **HAS_IP_ADDRESS** | 30 | Domain yerine IP adresi (192.168.1.1) |
| **IS_LONG_URL** | 15 | 75 karakterden uzun URL |
| **HAS_TOO_MANY_SUBDOMAINS** | 10 | 3'ten fazla subdomain |

### 🎯 Algorithm Check Geçme Kriteri:
- **algorithmScore < 30** → ✅ Algorithm Check PASSED
- **algorithmScore >= 30** → ❌ Algorithm Check FAILED

---

# 📈 5. BİRLEŞİK PUANLAMA VE SINIFLANDIRMA

## Toplam Puan Hesaplama:
```
combinedScore = algorithmScore + aiScore
```

## Sınıflandırma Kuralları:

| Toplam Puan | Sınıflandırma | Güven Oranı |
|-------------|---------------|-------------|
| **>= 50** | 🔴 **PHISHING** | %70-95 |
| **35-49** | 🟡 **ŞÜPHELİ** | %50-80 |
| **20-34** | 🟡 **ŞÜPHELİ** | %40-70 |
| **< 20** | 🟢 **MEŞRU** | %60-95 |

---

# 🎯 6. SUNUM SLAYT ÖNERİLERİ

## Slayt 1: Giriş
- Proje adı ve amacı
- Kullanılan teknolojiler (logo'larla)

## Slayt 2: Login Sayfası DEMO ⭐
**CANLI GÖSTER:**
- Modern tasarımı göster
- Sosyal giriş butonlarının hover efektini göster
- Şifre göz ikonunu tıkla
- Kayıt/Giriş geçişini göster

## Slayt 3: Dashboard Tasarımı ⭐
**CANLI GÖSTER:**
- Dark theme tasarımı
- Donut grafik animasyonu
- Liste hover efektleri (GSAP)
- PDF indirme özelliği

## Slayt 4: AI Check Açıklaması
- Kontrol tablosunu göster
- Örnek phishing URL analizi

## Slayt 5: Algorithm Check Açıklaması
- Kural bazlı puanlama tablosu
- Örnek URL karşılaştırması

## Slayt 6: Canlı Analiz Demo
**CANLI TEST ET:**
```
✅ Güvenli: https://www.google.com
🔴 Phishing: http://g00gle-login-verify.tk/account/secure
```

## Slayt 7: Sonuç ve Gelecek Özellikler
- Projenin faydaları
- Mobil uygulama planı (opsiyonel)

---

# 💡 7. HOCAYA VURGULANABİLECEK NOKTALAR

## Frontend Highlights (Özellikle Vurgula!):

### 1. **Modern UI/UX Tasarımı**
- Light theme login (glassmorphism)
- Dark theme dashboard (neon aksan)
- Tutarlı renk paleti

### 2. **Animasyonlar ve Geçişler**
- GSAP kütüphanesi ile smooth animasyonlar
- CSS transitions (hover, focus)
- Chart.js animasyonlu grafikler

### 3. **Responsive Design**
- Mobil uyumlu break-point'ler
- Flexbox layout kullanımı
- Box-sizing: border-box

### 4. **Component Yapısı**
- Reusable bileşenler (StatBox, ConfirmationDialog)
- Context API ile state yönetimi
- Custom hooks (useAuth, useTranslation)

### 5. **Accessibility**
- Semantic HTML
- ARIA uyumlu form elemanları
- Focus visible durumları

---

# 🔧 8. TEKNİK NOTLAR

## Önemli Dosyalar:
```
📁 client-app/src/
├── components/
│   ├── AuthForm.jsx     ← Login sayfası ⭐
│   ├── AuthForm.css     ← Login stilleri ⭐
│   ├── Dashboard.jsx    ← Ana panel ⭐
│   └── ...
├── context/
│   └── AuthContext.jsx  ← Kimlik yönetimi
└── i18n.js              ← Çoklu dil

📁 utils/
└── urlAnalyzer.js       ← AI + Algorithm ⭐
```

## Çalıştırma:
```bash
# Backend
npm start

# Frontend
cd client-app
npm run dev
```

---

# ✨ SONUÇ

Bu proje, **modern frontend teknikleri** ile güçlü bir **güvenlik analiz sistemi**ni birleştirmektedir:

| Kategori | Özellik |
|----------|---------|
| **Tasarım** | Modern, responsive, animasyonlu |
| **Güvenlik** | JWT auth, AI + Algorithm check |
| **UX** | Kullanıcı dostu, çoklu dil |
| **Kod Kalitesi** | Component-based, clean code |

---

**🎓 Sunumda başarılar!**
