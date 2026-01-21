// client-app/src/components/AuthForm.jsx - Modern Light Theme Design

import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import './AuthForm.css';

const API_URL = import.meta.env.VITE_API_BASE_URL;

// SVG Icons
const LoginIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
);

const EmailIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
);

const LockIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
);

// Eye icon - shows strikethrough when password should be hidden
const PasswordEyeIcon = ({ isVisible }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 20, height: 20 }}>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
        {isVisible && <line x1="4" y1="4" x2="20" y2="20" strokeWidth="2.5" />}
    </svg>
);

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
);

const FacebookIcon = () => (
    <svg viewBox="0 0 24 24">
        <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
);

const AppleIcon = () => (
    <svg viewBox="0 0 24 24">
        <path fill="#000000" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
);

function AuthForm() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const { login } = useAuth();
    const { t } = useTranslation();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setMessageType('');

        const endpoint = isLogin ? 'login' : 'register';
        const url = `${API_URL}/auth/${endpoint}`;

        try {
            const response = await axios.post(url, { email, password });

            setMessage(t(isLogin ? 'loginSuccess' : 'registerSuccess'));
            setMessageType('success');

            if (isLogin && response.data.token) {
                const userNickname = response.data.user?.nickname || response.data.nickname || `Agent${Math.floor(1000 + Math.random() * 9000)}`;
                login(response.data.token, {
                    email: email,
                    nickname: userNickname
                });
            }

            if (!isLogin) {
                setIsLogin(true);
            }

        } catch (error) {
            const backendMsg = error.response?.data?.msg;
            let errorKey = 'serverError';
            if (backendMsg && backendMsg.includes('alanları doldurun')) {
                errorKey = 'missingFields';
            } else if (backendMsg && backendMsg.includes('e-posta adresi zaten kayıtlı')) {
                errorKey = 'emailExists';
            } else if (backendMsg && backendMsg.includes('Geçersiz kimlik bilgileri')) {
                errorKey = 'invalidCredentials';
            }

            setMessage(`${t('error')}: ${t(errorKey)}`);
            setMessageType('error');
            console.error('Auth Error:', error);
        }
    };

    const handleSocialLogin = (provider) => {
        // Placeholder for OAuth integration
        alert(`${provider} ile giriş yakında aktif olacak!`);
    };

    return (
        <div className="auth-card">
            {/* Header Icon */}
            <div className="auth-header-icon">
                <LoginIcon />
            </div>

            {/* Title */}
            <h2 className="auth-title">
                {t(isLogin ? 'signInWithEmail' : 'createAccount')}
            </h2>

            {/* Subtitle */}
            <p className="auth-subtitle">
                {t(isLogin ? 'signInSubtitle' : 'createAccountSubtitle')}
            </p>

            {/* Message */}
            {message && (
                <div className={`auth-message ${messageType}`}>
                    {message}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>
                {/* Email Input */}
                <div className="input-group">
                    <EmailIcon />
                    <input
                        type="email"
                        className="auth-input"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                {/* Password Input */}
                <div className="input-group">
                    <LockIcon />
                    <input
                        type={showPassword ? 'text' : 'password'}
                        className="auth-input"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="button"
                        className={`password-eye-toggle ${!password ? 'hidden' : ''}`}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        <PasswordEyeIcon isVisible={!showPassword} />
                    </button>
                </div>

                {/* Forgot Password */}
                {isLogin && (
                    <div className="forgot-password">
                        <a href="#" onClick={(e) => { e.preventDefault(); alert(t('forgotPassword')); }}>
                            {t('forgotPasswordLink')}
                        </a>
                    </div>
                )}

                {/* Submit Button */}
                <button type="submit" className="auth-submit-btn">
                    {t(isLogin ? 'getStarted' : 'signUp')}
                </button>
            </form>

            {/* Divider */}
            <div className="auth-divider">
                <span>{t('orSignInWith')}</span>
            </div>

            {/* Social Login Buttons */}
            <div className="social-login">
                <button className="social-btn google" onClick={() => handleSocialLogin('Google')}>
                    <GoogleIcon />
                </button>
                <button className="social-btn facebook" onClick={() => handleSocialLogin('Facebook')}>
                    <FacebookIcon />
                </button>
                <button className="social-btn apple" onClick={() => handleSocialLogin('Apple')}>
                    <AppleIcon />
                </button>
            </div>

            {/* Switch Auth Mode */}
            <div className="auth-switch">
                {t(isLogin ? 'noAccountQuestion' : 'hasAccountQuestion')}
                <button onClick={() => setIsLogin(!isLogin)}>
                    {t(isLogin ? 'signUpNow' : 'loginNow')}
                </button>
            </div>
        </div>
    );
}

export default AuthForm;
