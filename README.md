# Phishing URL Dedektörü & Güvenlik Asistanı

Bu proje, kullanıcıların şüpheli URL'leri analiz etmesine, phishing saldırılarından korunmasına ve yapay zeka destekli bir asistan ile siber güvenlik konularında bilgi almasına olanak tanıyan bir web uygulamasıdır.

## Özellikler

- **URL Analizi**: Yapay zeka destekli URL taraması ve risk analizi.
- **AI Güvenlik Asistanı (Chatbot)**:
  - 7/24 Siber güvenlik danışmanlığı.
  - Phishing, parola güvenliği ve sosyal mühendislik konularında eğitim.
  - Sohbet geçmişi kaydı.
- **Kullanıcı Profili**: Analiz geçmişi takibi.
- **Modern Arayüz**: React ile geliştirilmiş, animasyonlu ve responsive tasarım.

## Kurulum

### Ön Gereksinimler
- Node.js (v14+)
- MongoDB (Yerel veya Atlas)

### Kurulum Adımları

1. Repoyu klonlayın:
   ```bash
   git clone <repo-url>
   cd phishing-url
   ```

2. Bağımlılıkları yükleyin:
   ```bash
   # Ana dizin (Backend)
   npm install

   # Client dizini (Frontend)
   cd client-app
   npm install
   ```

3. Çevresel Değişkenleri Ayarlayın:
   - Ana dizinde `.env.example` dosyasını `.env` olarak kopyalayın ve gerekli alanları doldurun:
     ```
     MONGO_URI=mongodb+srv://...
     JWT_SECRET=super_secret_key
     OPENAI_API_KEY=sk-...
     ```

4. Uygulamayı Başlatın:
   ```bash
   # Ana dizinde (Backend)
   npm start

   # Client dizininde (Frontend ayrı terminalde)
   npm run dev
   ```

## Teknolojiler

- **Backend**: Node.js, Express, MongoDB, Mongoose, OpenAI API
- **Frontend**: React, Vite, CSS Modules, Context API

## Katkıda Bulunma

1. Forklayın
2. Branch oluşturun (`git checkout -b feature/yeniozellik`)
3. Commit atın (`git commit -m 'Yeni özellik eklendi'`)
4. Pushlayın (`git push origin feature/yeniozellik`)
5. Pull Request açın
