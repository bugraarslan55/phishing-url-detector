import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next'; // 🚨 YENİ: useTranslation import edildi

function Home() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { t } = useTranslation(); // 🚨 YENİ: useTranslation hook'unu kullandık

    return (
        <div style={{
            padding: '50px 20px',
            maxWidth: '800px',
            margin: 'auto',
            color: '#e0e0e0',
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.6)',
            borderRadius: '15px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
            minHeight: '400px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            <h2 style={{ color: '#00ccff', fontSize: '2.5em', marginBottom: '20px' }}>
                {t('welcomeMessage')} <span style={{ color: '#e94560' }}>{user?.nickname || user?.email.split('@')[0]}</span>!
            </h2>
            <p style={{ fontSize: '1.2em', lineHeight: '1.6', marginBottom: '30px' }}>
                {t('homeDescription')}
            </p>
            <button
                onClick={() => navigate('/dashboard')}
                style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    padding: '15px 40px',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '1.3em',
                    fontWeight: 'bold',
                    transition: 'background-color 0.3s ease',
                    boxShadow: '0 4px 15px rgba(40, 167, 69, 0.4)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#218838'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#28a745'}
            >
                {t('goToAnalysisPage')}
            </button>
        </div>
    );
}

export default Home;
