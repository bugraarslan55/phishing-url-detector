// client-app/src/components/History.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; 

const API_URL = import.meta.env.VITE_API_BASE_URL;

function History() {
  const { token } = useAuth(); // JWT Token'ı Auth Context'ten alıyoruz
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Component yüklendiğinde veya token değiştiğinde çalışır
    if (!token) {
      setError('Giriş yapılmadığı için geçmiş yüklenemedi.');
      setLoading(false);
      return;
    }

    const fetchHistory = async () => {
      try {
        // Backend'deki GET /api/analyses/history rotasına istek atıyoruz
        const response = await axios.get(`${API_URL}/analyses/history`, {
          headers: {
            // Korumalı rota olduğu için token'ı header'a ekliyoruz (Çok Önemli)
            'x-auth-token': token, 
          },
        });
        
        // Backend'den "Henüz analiz geçmişiniz bulunmamaktadır." mesajı gelirse
        if (Array.isArray(response.data)) {
             setAnalyses(response.data);
        } else {
             // Eğer boş kayıt döndüyse ve sadece mesaj geldiyse
             setAnalyses([]);
        }

      } catch (err) {
        console.error("Geçmiş çekme hatası:", err.response ? err.response.data : err.message);
        setError('Geçmiş verileri çekilemedi. Lütfen sunucunun çalıştığından emin olun.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [token]);


  if (loading) return <div style={{ textAlign: 'center', marginTop: '20px' }}>Geçmiş Yükleniyor...</div>;
  if (error) return <div style={{ color: 'red', textAlign: 'center', marginTop: '20px' }}>Hata: {error}</div>;
  if (analyses.length === 0) return <div style={{ textAlign: 'center', marginTop: '20px', padding: '10px', border: '1px dashed #ccc' }}>Henüz kayıtlı analiz geçmişiniz yok.</div>;


  return (
    <div className="history-container" style={{ maxWidth: '800px', margin: '40px auto', textAlign: 'left' }}>
      <h2>Analiz Geçmişi ({analyses.length} Kayıt)</h2>
      {analyses.map((analysis) => (
        <div key={analysis._id} className="analysis-item" style={{ border: '1px solid #ddd', padding: '15px', margin: '15px 0', borderRadius: '6px', backgroundColor: '#f9f9f9', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h4>URL: {analysis.url}</h4>
          <p>Risk Puanı: 
            <strong style={{ color: analysis.score >= 50 ? 'red' : 'green' }}> {analysis.score}</strong>
          </p>
          <p>Sınıflandırma: 
            <span style={{ color: analysis.classification === 'PHISHING' ? 'red' : 'green', fontWeight: 'bold' }}> {analysis.classification}</span>
          </p>
          <p>Analiz Tarihi: {new Date(analysis.analyzedAt).toLocaleDateString()} {new Date(analysis.analyzedAt).toLocaleTimeString()}</p>
          
          <h5 style={{ marginTop: '10px' }}>Risk Nedenleri:</h5>
          <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
            {analysis.reasons.map((reason, index) => (
                <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default History;