import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import emailjs from '@emailjs/browser';
import './Contact.css';

// EmailJS yapılandırması
const EMAILJS_SERVICE_ID = 'service_q2x12x1';
const EMAILJS_TEMPLATE_ID = 'template_jrohxkh';
const EMAILJS_PUBLIC_KEY = 'fA_qZ0PYrFf9XgwN7';

const Contact = () => {
    const { t } = useTranslation();
    const formRef = useRef(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const [status, setStatus] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    // Refs for animation
    const containerRef = useRef(null);
    const titleRef = useRef(null);
    const cardsRef = useRef(null);
    const formSectionRef = useRef(null);
    const mapSectionRef = useRef(null);

    useEffect(() => {
        // Initial animation
        const tl = gsap.timeline();

        tl.fromTo(containerRef.current,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
        )
            .fromTo(titleRef.current,
                { opacity: 0, y: -20 },
                { opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.7)" },
                "-=0.4"
            )
            .fromTo('.contact-info-card',
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" },
                "-=0.2"
            )
            .fromTo([formSectionRef.current, mapSectionRef.current],
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.6, stagger: 0.2, ease: "power2.out" },
                "-=0.2"
            );
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('sending');
        setErrorMessage('');

        const btn = document.querySelector('.submit-btn');
        if (btn) {
            gsap.to(btn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
        }

        try {
            // EmailJS ile e-posta gönder
            const result = await emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_TEMPLATE_ID,
                {
                    name: formData.name,
                    email: formData.email,
                    message: formData.message,
                    title: 'Yeni Mesaj',
                },
                EMAILJS_PUBLIC_KEY
            );

            if (result.status === 200) {
                setStatus('success');
                setFormData({ name: '', email: '', message: '' });
                setTimeout(() => setStatus(''), 5000);
            }
        } catch (error) {
            console.error('EmailJS hatası:', error);
            setStatus('error');
            setErrorMessage(
                'Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.'
            );
            setTimeout(() => setStatus(''), 5000);
        }
    };

    return (
        <div className="contact-page" ref={containerRef}>
            {/* Header Section */}
            <div className="contact-header-section" ref={titleRef}>
                <h1 className="contact-main-title">
                    {t('letsConnect') || "BİZE ULAŞIN"}
                </h1>
                <div className="header-underline"></div>
            </div>

            {/* Contact Info Cards */}
            <div className="contact-info-grid" ref={cardsRef}>
                <div className="contact-info-card">
                    <div className="card-icon location-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                        </svg>
                    </div>
                    <h3 className="card-title">{t('ourMainOffice') || 'MERKEZ OFİSİMİZ'}</h3>
                    <p className="card-text">Mimarsinan Mahallesi</p>
                    <p className="card-text">Atakum, Samsun</p>
                </div>

                <div className="contact-info-card">
                    <div className="card-icon phone-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                        </svg>
                    </div>
                    <h3 className="card-title">{t('phoneNumber') || 'TELEFON'}</h3>
                    <p className="card-text">+90 212 555 0123</p>
                    <p className="card-text-secondary">+90 532 555 0124 (Acil)</p>
                </div>

                <div className="contact-info-card">
                    <div className="card-icon fax-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 8h-1V3H6v5H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zM8 5h8v3H8V5zm8 14H8v-4h8v4zm2-4v-2H6v2H4v-4c0-.55.45-1 1-1h14c.55 0 1 .45 1 1v4h-2z" />
                        </svg>
                    </div>
                    <h3 className="card-title">{t('fax') || 'FAX'}</h3>
                    <p className="card-text">+90 212 555 0125</p>
                </div>

                <div className="contact-info-card">
                    <div className="card-icon mail-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                        </svg>
                    </div>
                    <h3 className="card-title">{t('mail') || 'E-POSTA'}</h3>
                    <p className="card-text">bugrarslann55@gmail.com</p>
                </div>
            </div>

            {/* Bottom Section - Form and Map */}
            <div className="contact-bottom-section">
                {/* Form Section */}
                <div className="form-section" ref={formSectionRef}>
                    <div className="form-header">
                        <h2 className="form-title">{t('freeEvaluation') || 'ÜCRETSİZ DEĞERLENDİRME ALIN!'}</h2>
                        <p className="form-subtitle">{t('available24') || '7/24 HİZMETİNİZDEYİZ!'}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="contact-form">
                        <div className="form-group">
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                placeholder={t('enterName') || "Adınızı Giriniz"}
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                placeholder={t('enterEmail') || "E-posta Adresinizi Giriniz"}
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <textarea
                                name="message"
                                className="form-textarea"
                                placeholder={t('enterMessage') || "Mesajınızı Giriniz"}
                                value={formData.message}
                                onChange={handleChange}
                                required
                                rows="5"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={status === 'sending'}
                        >
                            {status === 'sending' ? (t('sending') || 'Gönderiliyor...') : (t('submit') || 'Gönder')}
                        </button>

                        {status === 'success' && (
                            <div className="success-message">
                                {t('messageSent') || 'Mesajınız başarıyla gönderildi! En kısa sürede dönüş yapacağız.'}
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="error-message" style={{
                                marginTop: '15px',
                                padding: '12px 15px',
                                background: 'rgba(233, 69, 96, 0.1)',
                                border: '1px solid #e94560',
                                borderRadius: '8px',
                                color: '#e94560'
                            }}>
                                {errorMessage}
                            </div>
                        )}
                    </form>
                </div>

                {/* Map Section */}
                <div className="map-section" ref={mapSectionRef}>
                    <div className="map-header">
                        <h2 className="map-title">{t('weAreHere') || 'BURADAYIZ'}</h2>
                        <p className="map-subtitle">{t('officeHours') || 'Pzt-Cuma 08:30 - 17:00 / Telefonlar 7/24 Açık'}</p>
                    </div>

                    <div className="map-container">
                        <iframe
                            title="Office Location"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2987.847695583669!2d36.3095!3d41.3565!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x408877f0a1a1a1a1%3A0x1234567890abcdef!2sMimarsinan%2C%20Atakum%2FSamsun!5e0!3m2!1str!2str!4v1641234567890!5m2!1str!2str"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
