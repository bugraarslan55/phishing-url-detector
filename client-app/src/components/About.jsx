import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import './About.css';

gsap.registerPlugin(ScrollTrigger);

function About() {
    const { t } = useTranslation();

    // Animation Refs
    const heroRef = useRef(null);
    const statsRef = useRef(null);
    const missionRef = useRef(null);
    const featuresRef = useRef(null);
    const teamRef = useRef(null);
    const ctaRef = useRef(null);

    useEffect(() => {
        // Hero Animation
        gsap.fromTo(heroRef.current,
            { opacity: 0, y: -50 },
            { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
        );

        // Stats Animation
        gsap.fromTo(statsRef.current.children,
            { opacity: 0, scale: 0.5 },
            {
                opacity: 1,
                scale: 1,
                duration: 0.8,
                stagger: 0.2,
                scrollTrigger: {
                    trigger: statsRef.current,
                    start: "top 80%",
                }
            }
        );

        // Mission Animation
        gsap.fromTo(missionRef.current,
            { opacity: 0, x: -50 },
            {
                opacity: 1,
                x: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: missionRef.current,
                    start: "top 75%",
                }
            }
        );

        // Features Animation
        gsap.fromTo(featuresRef.current.children,
            { opacity: 0, y: 50 },
            {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.2,
                scrollTrigger: {
                    trigger: featuresRef.current,
                    start: "top 75%",
                }
            }
        );

        // Team Animation (Simple Fade Up)
        gsap.fromTo(teamRef.current,
            { opacity: 0, y: 30 },
            {
                opacity: 1,
                y: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: teamRef.current,
                    start: "top 85%"
                }
            }
        );

        // CTA Animation
        gsap.fromTo(ctaRef.current,
            { opacity: 0, scale: 0.9 },
            {
                opacity: 1,
                scale: 1,
                duration: 0.8,
                scrollTrigger: {
                    trigger: ctaRef.current,
                    start: "top 90%",
                }
            }
        );

    }, []);

    return (
        <div className="about-container">
            {/* Hero Section */}
            <div ref={heroRef} className="about-hero">
                <h1 className="about-title">{t('aboutPageTitle')}</h1>
                <p className="about-intro">
                    {t('aboutParagraph1')}
                </p>
            </div>

            {/* Stats Section */}
            <div ref={statsRef} className="stats-container">
                <div className="stat-item">
                    <span className="stat-number">5M+</span>
                    <span className="stat-label">{t('statsAnalyzed')}</span>
                </div>
                <div className="stat-item">
                    <span className="stat-number">99.9%</span>
                    <span className="stat-label">{t('statsAccuracy')}</span>
                </div>
                <div className="stat-item">
                    <span className="stat-number">1.2M+</span>
                    <span className="stat-label">{t('statsBlocked')}</span>
                </div>
            </div>

            {/* Mission Section */}
            <div ref={missionRef} className="mission-section">
                <div className="mission-content">
                    <h2 className="mission-title">{t('missionTitle')}</h2>
                    <p className="mission-text">{t('missionText')}</p>
                    <p className="mission-text" style={{ marginTop: '15px' }}>{t('aboutParagraph2')}</p>
                </div>
            </div>

            {/* Features Section */}
            <div className="features-section">
                <h2 className="team-title">{t('featuresTitle')}</h2>
                <div ref={featuresRef} className="features-grid">
                    <div className="feature-card">
                        <span className="feature-icon">⚡</span>
                        <h3 className="feature-title">{t('feature1Title')}</h3>
                        <p className="feature-desc">{t('feature1Desc')}</p>
                    </div>
                    <div className="feature-card">
                        <span className="feature-icon">🤖</span>
                        <h3 className="feature-title">{t('feature2Title')}</h3>
                        <p className="feature-desc">{t('feature2Desc')}</p>
                    </div>
                    <div className="feature-card">
                        <span className="feature-icon">📊</span>
                        <h3 className="feature-title">{t('feature3Title')}</h3>
                        <p className="feature-desc">{t('feature3Desc')}</p>
                    </div>
                </div>
            </div>

            {/* Team Section (Optional/Simple) */}
            <div ref={teamRef} className="team-section">
                <h2 className="team-title">{t('teamTitle')}</h2>
                <div className="team-card">
                    <div style={{
                        width: '80px',
                        height: '80px',
                        background: '#ddd',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        marginBottom: '10px',
                        color: '#333'
                    }}>
                        👨‍💻
                    </div>
                    <span className="developer-name">Buğra Arslan</span>
                    <span className="developer-role">Pentester</span>
                </div>
            </div>

            {/* CTA Section */}
            <div ref={ctaRef} className="cta-section">
                <h2 className="cta-title">{t('joinUsTitle')}</h2>
                <p className="about-intro" style={{ maxWidth: '600px' }}>{t('joinUsText')}</p>
                <Link to="/contact" className="cta-button">
                    {t('contactUs')}
                </Link>
            </div>
        </div>
    );
}

export default About;
