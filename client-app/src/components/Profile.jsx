import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Profile.css';

const API_URL = import.meta.env.VITE_API_BASE_URL;

function Profile() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get(`${API_URL}/profile/me`, {
                headers: {
                    'x-auth-token': token
                }
            });
            setEmail(response.data.email);
            setPhoneNumber(response.data.phoneNumber || '');
        } catch (err) {
            console.error('Profil yüklenirken hata oluştu:', err);
            setError(t('profileLoadError'));
            if (err.response && err.response.status === 401) {
                logout();
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    }, [token, t, logout, navigate]);

    useEffect(() => {
        if (!token) {
            navigate('/');
            return;
        }
        fetchProfile();
    }, [token, navigate, fetchProfile]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        const updateData = {
            email,
            phoneNumber: phoneNumber || undefined,
        };

        if (newPassword) {
            updateData.password = newPassword;
        }

        try {
            await axios.put(`${API_URL}/profile/me`, updateData, {
                headers: {
                    'x-auth-token': token
                }
            });
            setMessage(t('profileUpdateSuccess'));
            setNewPassword('');
            fetchProfile();
        } catch (err) {
            console.error('Profil güncellenirken hata oluştu:', err);
            const backendMsg = err.response?.data?.msg;
            let errorKey = 'profileUpdateError';
            if (backendMsg && backendMsg.includes('Kullanıcı bulunamadı')) {
                errorKey = 'userNotFound';
            } else if (backendMsg && backendMsg.includes('e-posta adresi zaten kullanımda')) {
                errorKey = 'emailInUse';
            }
            setError(t(errorKey));
            if (err.response && err.response.status === 401) {
                logout();
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading && !email) {
        return (
            <div className="profile-loading">
                <div className="loading-spinner"></div>
                <p>{t('loadingProfile')}</p>
            </div>
        );
    }

    return (
        <div className="profile-container">
            <div className="profile-card">
                {/* Header Icon */}
                <div className="profile-header-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </div>

                {/* Header Title */}
                <h2 className="profile-title">{t('profile')}</h2>
                <p className="profile-subtitle">{t('profileSubtitle') || 'Hesap bilgilerinizi güncelleyin'}</p>

                {/* Messages */}
                {error && <div className="profile-message error">{error}</div>}
                {message && <div className="profile-message success">{message}</div>}

                {/* Form */}
                <form onSubmit={handleProfileUpdate}>
                    {/* Email Input */}
                    <div className="input-group">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                            <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                        <input
                            type="email"
                            className="profile-input"
                            placeholder={t('emailPlaceholder')}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {/* Phone Input */}
                    <div className="input-group">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                        <input
                            type="text"
                            className="profile-input"
                            placeholder={t('phonePlaceholder') || 'Telefon Numarası'}
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                        />
                    </div>

                    {/* New Password Input */}
                    <div className="input-group">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            className="profile-input password-input"
                            placeholder={t('newPasswordPlaceholder')}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className={`password-eye-toggle ${!newPassword ? 'hidden' : ''}`}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                    <line x1="1" y1="1" x2="23" y2="23"></line>
                                </svg>
                            ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="profile-submit-btn"
                        disabled={loading}
                    >
                        {loading ? t('updating') : t('updateProfile')}
                    </button>
                </form>

                {/* Back to Dashboard Link */}
                <div className="profile-back">
                    <span>{t('backToDashboard') || 'Kontrol paneline dönmek için'}</span>
                    <button onClick={() => navigate('/dashboard')}>
                        {t('goToDashboard') || 'Dashboard'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Profile;
