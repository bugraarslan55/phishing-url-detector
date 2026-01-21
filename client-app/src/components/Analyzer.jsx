// client-app/src/components/Analyzer.jsx

import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_BASE_URL;

function Analyzer() {
    const [url, setUrl] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const { token } = useAuth(); // Token'ı Auth Context'ten çekiyoruz

    const handleAnalyze = async (e) => {
        e.preventDefault();
        setResult(null);
        setMessage('');
        setLoading(true);

        // Token kontrolü: Giriş yapılmadan analiz yapılamaz
        if (!token) {
            setMessage('Lütfen analiz yapmadan önce giriş yapın.');
            setLoading(false);
            return;
        }

        try {
            // Backend'deki POST /api/analyses/analyze rotasına istek atıyoruz
            const response = await axios.post(`${API_URL}/analyses/analyze`, { url }, {
                headers: {
                    // Korumalı rota olduğu için token'ı header'a ekliyoruz
                    'x-auth-token': token, 
                }
            });
            
            setResult(response.data.result);
            setMessage(`Analiz Başarılı: Risk Sınıflandırması ${response.data.message}`);

        } catch (error) {
            // Backend'den gelen hata mesajını yakalama
            const errorMsg = error.response?.data?.msg || 'Analiz sırasında beklenmeyen bir hata oluştu.';
            setMessage(`Hata: ${errorMsg}`);
            setResult(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', textAlign: 'left' }}>
            <h2>URL Risk Analiz Aracı</h2>
            <p>Phishing riski taşıyan bir URL'yi kontrol edin.</p>
            
            <form onSubmit={handleAnalyze} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <input 
                    type="url" 
                    placeholder="Analiz edilecek URL'yi girin (örn: http://example.com)" 
                    value={url} 
                    onChange={(e) => setUrl(e.target.value)} 
                    required 
                    style={{ flexGrow: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
                <button type="submit" disabled={loading} style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: loading ? 0.6 : 1 }}>
                    {loading ? 'Analiz Ediliyor...' : 'Analiz Et'}
                </button>
            </form>

            {message && <p style={{ color: message.startsWith('Hata') ? 'red' : 'green', fontWeight: 'bold' }}>{message}</p>}

            {result && (
                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                    <h3>Analiz Sonucu</h3>
                    <p><strong>URL:</strong> {result.url}</p>
                    <p><strong>Risk Puanı:</strong> <span style={{ color: result.score >= 50 ? 'red' : 'green', fontWeight: 'bold' }}>{result.score}</span></p>
                    <p><strong>Sınıflandırma:</strong> <span style={{ color: result.classification === 'PHISHING' ? 'red' : 'green', fontWeight: 'bold' }}>{result.classification}</span></p>
                    
                    <h4>Risk Nedenleri:</h4>
                    <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                        {result.reasons.map((reason, index) => (
                            <li key={index}>{reason}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default Analyzer;