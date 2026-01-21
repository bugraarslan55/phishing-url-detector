// client-app/src/context/AuthContext.jsx

import React, { createContext, useState, useContext, useEffect } from 'react'; // 🚨 useEffect'i de ekledik

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    // 🚨 YENİ: Kullanıcı bilgisini de localStorage'dan başlatıyoruz
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    // 🚨 YENİ KOD: Uygulama başladığında token'ı göster
    useEffect(() => {
        console.log('AuthContext yüklendi. Başlangıç tokenı:', token);
    }, [token]); // token değiştiğinde çalışır

    const login = (newToken, userData) => {
        localStorage.setItem('token', newToken); // Token'ı tarayıcıda sakla
        // 🚨 YENİ: Kullanıcı verisini de sakla
        localStorage.setItem('user', JSON.stringify(userData));

        setToken(newToken);
        setUser(userData);
        // 🚨 YENİ KOD: Token ayarlandığında ne olduğunu göster
        console.log('AuthContext: Token ayarlandı:', newToken);
        console.log('AuthContext: Kullanıcı verileri ayarlandı:', userData);
    };

    const logout = () => {
        localStorage.removeItem('token'); // Token'ı tarayıcıdan sil
        localStorage.removeItem('user');  // 🚨 Kullanıcı verisini de sil
        setToken(null);
        setUser(null);
        // 🚨 YENİ KOD: Çıkış yapıldığında ne olduğunu göster
        console.log('AuthContext: Çıkış yapıldı.');
    };

    const contextValue = {
        token,
        user,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};