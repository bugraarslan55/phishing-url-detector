import React, { useState, useRef, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Home from './components/Home';
import About from './components/About';
import Contact from './components/Contact';

import { useAuth } from './context/AuthContext';
import backgroundVideo from './assets/videocyb.mp4';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';

function AppContent() {
    const { token, user, logout } = useAuth();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();

    const [isHeaderHover, setIsHeaderHover] = useState(false);
    const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);

    // Dil menüsünü kapatmak için useEffect
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (languageButtonRef.current && !languageButtonRef.current.contains(event.target) &&
                languageMenuRef.current && !languageMenuRef.current.contains(event.target)) {
                setIsLanguageMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const headerStyle = {
        background: 'linear-gradient(90deg, #1e1e2d 0%, #1a1a2e 100%)',
        width: '100%',
        padding: '15px 30px',
        color: 'white',
        borderBottom: `3px solid ${isHeaderHover ? '#e94560' : '#0f3460'}`,
        transition: 'border-bottom 0.3s ease',
        boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
        position: 'relative',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 1000
    };

    const dashboardLinkRef = useRef(null);
    const aboutLinkRef = useRef(null);
    const profileAreaRef = useRef(null);
    const logoutButtonRef = useRef(null);
    const languageButtonRef = useRef(null);
    const languageMenuRef = useRef(null);
    const langTRRef = useRef(null);
    const langENRef = useRef(null);
    const langDERef = useRef(null);
    const contactLinkRef = useRef(null);

    const handleMouseEnter = (ref, targetColor = '#00ccff', targetBg = 'rgba(0, 204, 255, 0.2)') => {
        if (!ref.current) return;
        gsap.to(ref.current, {
            y: -5,
            color: ref === dashboardLinkRef || ref === aboutLinkRef || ref === contactLinkRef ? targetColor : undefined,
            backgroundColor: ref === profileAreaRef ? targetBg : undefined,
            duration: 0.2,
            ease: "power1.out"
        });
    };

    const handleMouseLeave = (ref, originalColor = '#cccccc', originalBg = 'rgba(0, 204, 255, 0.1)') => {
        if (!ref.current) return;
        gsap.to(ref.current, {
            y: 0,
            color: ref === dashboardLinkRef || ref === aboutLinkRef || ref === contactLinkRef ? originalColor : undefined,
            backgroundColor: ref === profileAreaRef ? originalBg : undefined,
            duration: 0.2,
            ease: "power1.out"
        });
    };

    const handleLogoutMouseEnter = () => {
        if (!logoutButtonRef.current) return;
        gsap.to(logoutButtonRef.current, {
            y: -5,
            backgroundColor: '#d43050',
            duration: 0.2,
            ease: "power1.out"
        });
    };

    const handleLogoutMouseLeave = () => {
        if (!logoutButtonRef.current) return;
        gsap.to(logoutButtonRef.current, {
            y: 0,
            backgroundColor: '#e94560',
            duration: 0.2,
            ease: "power1.out"
        });
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        setIsLanguageMenuOpen(false);
    };

    const toggleLanguageMenu = () => {
        const newState = !isLanguageMenuOpen;
        setIsLanguageMenuOpen(newState);

        if (languageMenuRef.current) {
            if (newState) {
                gsap.fromTo(languageMenuRef.current,
                    { opacity: 0, scale: 0.8, y: -20, rotationX: -90 },
                    { opacity: 1, scale: 1, y: 0, rotationX: 0, duration: 0.4, ease: "back.out(1.7)" }
                );
            } else {
                gsap.to(languageMenuRef.current, {
                    opacity: 0, scale: 0.9, y: -10, rotationX: 45, duration: 0.2, ease: "power2.in"
                });
            }
        }
    };

    return (
        <div
            className="App"
            style={{
                fontFamily: 'Montserrat, sans-serif',
                textAlign: 'center',
                minHeight: '100vh',
                width: '100vw',
                margin: 0,
                padding: 0,
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            <video
                autoPlay
                loop
                muted
                style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    top: 0,
                    left: 0,
                    zIndex: 0
                }}
            >
                <source src={backgroundVideo} type="video/mp4" />
            </video>

            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                zIndex: 1
            }}></div>

            <header
                style={headerStyle}
                onMouseEnter={() => setIsHeaderHover(true)}
                onMouseLeave={() => setIsHeaderHover(false)}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Link to={token ? "/" : "/"} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <h1 style={{
                            margin: 0,
                            fontSize: '1.8em',
                            backgroundImage: 'linear-gradient(to right, #00ccff, #9933ff, #e94560)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                            color: 'transparent'
                        }}>
                            {t('appTitle')}
                        </h1>
                    </Link>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
                    {token ? (
                        <nav style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
                            <Link
                                ref={dashboardLinkRef}
                                to="/dashboard"
                                style={{ color: '#cccccc', textDecoration: 'none', fontSize: '1.1em' }}
                                onMouseEnter={() => handleMouseEnter(dashboardLinkRef)}
                                onMouseLeave={() => handleMouseLeave(dashboardLinkRef)}
                            >
                                {t('dashboard')}
                            </Link>

                            <Link
                                ref={aboutLinkRef}
                                to="/about"
                                style={{ color: '#cccccc', textDecoration: 'none', fontSize: '1.1em' }}
                                onMouseEnter={() => handleMouseEnter(aboutLinkRef)}
                                onMouseLeave={() => handleMouseLeave(aboutLinkRef)}
                            >
                                {t('aboutUs')}
                            </Link>

                            <Link
                                ref={contactLinkRef}
                                to="/contact"
                                style={{ color: '#cccccc', textDecoration: 'none', fontSize: '1.1em' }}
                                onMouseEnter={() => handleMouseEnter(contactLinkRef)}
                                onMouseLeave={() => handleMouseLeave(contactLinkRef)}
                            >
                                {t('contact') || 'İletişim'}
                            </Link>

                            <div
                                ref={profileAreaRef}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer',
                                    padding: '5px 10px', borderRadius: '5px', backgroundColor: 'rgba(0, 204, 255, 0.1)',
                                }}
                                onMouseEnter={() => handleMouseEnter(profileAreaRef, undefined, 'rgba(0, 204, 255, 0.3)')}
                                onMouseLeave={() => handleMouseLeave(profileAreaRef, undefined, 'rgba(0, 204, 255, 0.1)')}
                                onClick={() => navigate('/profile')}
                            >
                                <span style={{ color: '#00ccff', fontSize: '1.1em', fontWeight: 'bold' }}>
                                    {/* 🚨 YENİ: E-posta yerine takma adı (nickname) göster */}
                                    {user?.nickname || t('myAccount')}
                                </span>
                            </div>

                            <button
                                ref={logoutButtonRef}
                                onClick={(e) => { e.stopPropagation(); logout(); navigate('/'); }}
                                style={{
                                    padding: '8px 15px', backgroundColor: '#e94560', color: 'white',
                                    border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9em',
                                }}
                                onMouseEnter={handleLogoutMouseEnter}
                                onMouseLeave={handleLogoutMouseLeave}
                            >
                                {t('logout')}
                            </button>
                        </nav>
                    ) : (
                        <nav style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
                            <Link
                                to="/"
                                style={{
                                    background: 'linear-gradient(to right, #00ccff, #9933ff)', // Gradient background
                                    color: '#ffffff',
                                    textDecoration: 'none',
                                    fontSize: '1em',
                                    fontWeight: 'bold',
                                    padding: '10px 20px', // Increased padding
                                    borderRadius: '25px', // Rounded corners like language button
                                    boxShadow: '0 4px 15px rgba(0, 204, 255, 0.3)', // Glow effect
                                    border: 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.05)';
                                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 204, 255, 0.5)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 204, 255, 0.3)';
                                }}
                            >
                                {t('login')}
                            </Link>

                            <Link
                                ref={aboutLinkRef}
                                to="/about"
                                style={{
                                    color: '#cccccc',
                                    textDecoration: 'none',
                                    fontSize: '1.1em',
                                }}
                                onMouseEnter={() => handleMouseEnter(aboutLinkRef)}
                                onMouseLeave={() => handleMouseLeave(aboutLinkRef)}
                            >
                                {t('aboutUs')}
                            </Link>
                            <Link
                                ref={contactLinkRef}
                                to="/contact"
                                style={{
                                    color: '#cccccc',
                                    textDecoration: 'none',
                                    fontSize: '1.1em'
                                }}
                                onMouseEnter={() => handleMouseEnter(contactLinkRef)}
                                onMouseLeave={() => handleMouseLeave(contactLinkRef)}
                            >
                                {t('contact') || 'İletişim'}
                            </Link>
                        </nav>
                    )}

                    <div style={{ position: 'relative', marginLeft: '20px' }}>
                        <button
                            ref={languageButtonRef}
                            onClick={toggleLanguageMenu}
                            style={{
                                background: 'linear-gradient(135deg, #00ccff, #9933ff)',
                                color: '#ffffff',
                                border: 'none', padding: '10px 15px', borderRadius: '25px', cursor: 'pointer',
                                fontWeight: 'bold', fontSize: '0.9em', display: 'flex', alignItems: 'center', gap: '8px',
                                boxShadow: '0 4px 15px rgba(0, 204, 255, 0.3)', transition: 'all 0.3s ease',
                                position: 'relative', overflow: 'hidden', outline: 'none'
                            }}
                            onMouseEnter={() => gsap.to(languageButtonRef.current, { scale: 1.05, boxShadow: '0 6px 20px rgba(0, 204, 255, 0.4)', duration: 0.3 })}
                            onMouseLeave={() => gsap.to(languageButtonRef.current, { scale: 1, boxShadow: '0 4px 15px rgba(0, 204, 255, 0.3)', duration: 0.3 })}
                        >
                            <img src={`/flags/${i18n.language === 'en' ? 'abd' : i18n.language}.png`} alt={i18n.language.toUpperCase()} style={{ width: '16px', height: '12px', borderRadius: '1px', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
                            <span style={{ textTransform: 'uppercase' }}>{i18n.language}</span>
                            <span style={{ transform: isLanguageMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}>▼</span>
                        </button>

                        <div
                            ref={languageMenuRef}
                            style={{
                                position: 'absolute', top: '100%', right: 0,
                                background: 'linear-gradient(135deg, #1e1e2d, #16213e)', borderRadius: '15px',
                                padding: isLanguageMenuOpen ? '15px' : '0px', marginTop: '10px',
                                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 204, 255, 0.1)',
                                border: '1px solid rgba(0, 204, 255, 0.3)', backdropFilter: 'blur(10px)',
                                opacity: isLanguageMenuOpen ? 1 : 0,
                                transform: isLanguageMenuOpen ? 'translateY(0)' : 'translateY(-10px)',
                                pointerEvents: isLanguageMenuOpen ? 'auto' : 'none', transition: 'all 0.3s ease',
                                minWidth: '130px', zIndex: 1000
                            }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {['tr', 'en', 'de'].map((lang) => (
                                    <button
                                        key={lang}
                                        ref={lang === 'tr' ? langTRRef : lang === 'en' ? langENRef : langDERef}
                                        onClick={() => changeLanguage(lang)}
                                        style={{
                                            background: i18n.language === lang ? '#00ccff' : 'rgba(0, 204, 255, 0.1)',
                                            color: i18n.language === lang ? '#1e1e2d' : '#00ccff',
                                            border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer',
                                            fontWeight: 'bold', fontSize: '0.9em', transition: 'all 0.3s ease',
                                            display: 'flex', alignItems: 'center', gap: '8px', outline: 'none', width: '100%', justifyContent: 'flex-start'
                                        }}
                                        onMouseEnter={() => gsap.to((lang === 'tr' ? langTRRef : lang === 'en' ? langENRef : langDERef).current, { scale: 1.08, backgroundColor: i18n.language === lang ? '#00ccff' : 'rgba(0, 204, 255, 0.25)', boxShadow: '0 4px 15px rgba(0, 204, 255, 0.2)', duration: 0.25, ease: "power2.out" })}
                                        onMouseLeave={() => gsap.to((lang === 'tr' ? langTRRef : lang === 'en' ? langENRef : langDERef).current, { scale: 1, backgroundColor: i18n.language === lang ? '#00ccff' : 'rgba(0, 204, 255, 0.1)', boxShadow: 'none', duration: 0.25, ease: "power2.out" })}
                                    >
                                        <img src={`/flags/${lang === 'en' ? 'abd' : lang}.png`} alt={lang} style={{ width: '20px', height: '15px', borderRadius: '2px', objectFit: 'cover' }} />
                                        {lang === 'tr' ? 'Türkçe' : lang === 'en' ? 'English' : 'Deutsch'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flexGrow: 1, width: '100%', padding: '20px 0', zIndex: 2 }}>
                <Routes>
                    <Route path="/" element={!token ? <AuthForm /> : <Home />} />
                    <Route path="/dashboard" element={token ? <Dashboard /> : <AuthForm />} />
                    <Route path="/profile" element={token ? <Profile /> : <AuthForm />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                </Routes>
            </div>

            <footer style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', width: '100%', padding: '20px 0', color: '#cccccc', fontSize: '0.9em', borderTop: '1px solid #0f3460', marginTop: 'auto' }}>
                <p>&copy; {new Date().getFullYear()} {t('copyright')}</p>
                <p style={{ marginTop: '10px' }}>
                    {t('contact')} <a href="mailto:bugrarslann55@gmail.com" style={{ color: '#00ccff', textDecoration: 'none' }}>bugrarslann55@gmail.com</a>
                </p>
            </footer>
        </div>
    );
}

function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

export default App;
