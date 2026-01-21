import React from 'react';
import { useTranslation } from 'react-i18next'; // 🚨 YENİ: useTranslation import edildi

function ConfirmationDialog({ message, onConfirm, onCancel, isVisible }) {
    const { t } = useTranslation(); // 🚨 YENİ: useTranslation hook'unu kullandık

    if (!isVisible) return null; 

    return (
        <div style={{
            position: 'fixed', 
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.7)', 
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999, 
            backdropFilter: 'blur(5px)' 
        }}>
            <div style={{
                background: 'linear-gradient(145deg, #1a1a2e, #16213e)', 
                padding: '30px',
                borderRadius: '15px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.7)',
                maxWidth: '400px',
                width: '90%',
                textAlign: 'center',
                color: '#e0e0e0',
                border: '1px solid #0f3460'
            }}>
                <p style={{ fontSize: '1.2em', marginBottom: '25px' }}>{message}</p>
                <div style={{ display: 'flex', justifyContent: 'space-around', gap: '15px' }}>
                    <button 
                        onClick={onConfirm}
                        style={{
                            backgroundColor: '#e94560', 
                            color: 'white',
                            padding: '12px 25px',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '1em',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s ease',
                            flex: 1
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#d43050'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#e94560'}
                    >
                        {t('yesDelete')}
                    </button>
                    <button 
                        onClick={onCancel}
                        style={{
                            backgroundColor: '#00ccff', 
                            color: 'white',
                            padding: '12px 25px',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '1em',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s ease',
                            flex: 1
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#00aacc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00ccff'}
                    >
                        {t('cancel')}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmationDialog;
