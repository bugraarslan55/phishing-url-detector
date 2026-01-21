import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { gsap } from 'gsap';
import ConfirmationDialog from './ConfirmationDialog';
import { useTranslation } from 'react-i18next';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

ChartJS.register(ArcElement, Tooltip, Legend);

const API_URL = import.meta.env.VITE_API_BASE_URL;

function Dashboard() {
    const { token, logout } = useAuth();
    const [urlToAnalyze, setUrlToAnalyze] = useState('');
    const [analysisResult, setAnalysisResult] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteAllLoading, setDeleteAllLoading] = useState(false);

    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false);
    const [analysisToDeleteId, setAnalysisToDeleteId] = useState(null);

    const historyItemRefs = useRef(new Map());
    const { t } = useTranslation(); // 🚨 YENİ: useTranslation hook'unu kullandık

    const fetchHistory = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get(`${API_URL}/analyses/history`, {
                headers: {
                    'x-auth-token': token
                }
            });
            if (Array.isArray(response.data)) {
                setHistory(response.data);
            } else {
                setHistory([]);
            }
        } catch (err) {
            console.error('Geçmiş yüklenirken hata oluştu:', err);
            setError(t('analysisHistoryLoadError')); // 🚨 ÇEVİRİ KULLANDIK
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setLoading(false);
        }
    }, [token, t, logout]);

    useEffect(() => {
        if (token) {
            fetchHistory();
        }
    }, [token, fetchHistory]);

    const handleAnalyzeUrl = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setAnalysisResult(null);

        if (!urlToAnalyze) {
            setError(t('enterValidUrl')); // 🚨 ÇEVİRİ KULLANDIK
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_URL}/analyses/analyze`, { url: urlToAnalyze }, {
                headers: {
                    'x-auth-token': token
                }
            });
            setAnalysisResult(response.data.result);
            setUrlToAnalyze('');
            fetchHistory();
        } catch (err) {
            console.error('URL analiz edilirken hata oluştu:', err);
            const backendMsg = err.response?.data?.msg;
            // 🚨 ÇEVİRİ KULLANDIK: Hata mesajlarını çeviri anahtarlarıyla eşleştir
            let errorKey = 'serverError';
            if (backendMsg && backendMsg.includes('Geçerli bir URL dizesi')) {
                errorKey = 'enterValidUrl';
            }
            setError(t(errorKey)); // Varsayılan sunucu hatası için
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setLoading(false);
        }
    };

    const confirmDelete = (id) => {
        setAnalysisToDeleteId(id);
        setShowConfirmDialog(true);
    };

    const performDelete = async () => {
        if (!analysisToDeleteId) return;

        setShowConfirmDialog(false);
        setDeleteLoading(true);
        setError('');
        try {
            const itemRef = historyItemRefs.current.get(analysisToDeleteId);
            if (itemRef) {
                await gsap.to(itemRef, {
                    opacity: 0,
                    x: -100,
                    height: 0,
                    paddingTop: 0,
                    paddingBottom: 0,
                    marginTop: 0,
                    marginBottom: 0,
                    duration: 0.4,
                    ease: "power2.inOut"
                });
            }

            await axios.delete(`${API_URL}/analyses/${analysisToDeleteId}`, {
                headers: {
                    'x-auth-token': token
                }
            });
            setHistory(currentHistory => currentHistory.filter(item => item._id !== analysisToDeleteId));
            setAnalysisToDeleteId(null);

        } catch (err) {
            console.error('Analiz silinirken hata oluştu:', err);
            const backendMsg = err.response?.data?.msg;
            setError(backendMsg || t('analysisDeleteError')); // 🚨 ÇEVİRİ KULLANDIK
            const itemRef = historyItemRefs.current.get(analysisToDeleteId);
            if (itemRef) {
                gsap.to(itemRef, { opacity: 1, x: 0, height: 'auto', paddingTop: '20px', paddingBottom: '20px', marginTop: '0', marginBottom: '15px', duration: 0.4 });
            }
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setDeleteLoading(false);
        }
    };

    const cancelDelete = () => {
        setShowConfirmDialog(false);
        setAnalysisToDeleteId(null);
    };

    // Tüm geçmişi silme fonksiyonu
    const handleDeleteAll = async () => {
        setShowDeleteAllDialog(false);
        setDeleteAllLoading(true);
        setError('');
        try {
            await axios.delete(`${API_URL}/analyses/all/clear`, {
                headers: {
                    'x-auth-token': token
                }
            });
            setHistory([]);
            setAnalysisResult(null);
        } catch (err) {
            console.error('Tüm analizler silinirken hata oluştu:', err);
            setError(t('deleteAllError'));
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setDeleteAllLoading(false);
        }
    };

    // İstatistik Hesaplamaları (generatePDF'den önce olmalı)
    const totalAnalyses = history.length;
    const phishingCount = history.filter(item => item.classification === 'PHISHING').length;
    const suspiciousCount = history.filter(item => item.classification === 'ŞÜPHELİ').length;
    const legitimateCount = history.filter(item => item.classification === 'MEŞRU').length;

    // PDF Rapor Oluşturma Fonksiyonu (İngilizce etiketlerle - encoding sorunlarını önlemek için)
    const generatePDF = () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // Header Background
        doc.setFillColor(15, 52, 96);
        doc.rect(0, 0, pageWidth, 45, 'F');

        // Title
        doc.setTextColor(0, 204, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('PHISHING URL ANALYSIS REPORT', pageWidth / 2, 22, { align: 'center' });

        // Subtitle
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(180, 180, 180);
        doc.text(`Generated: ${new Date().toLocaleString('en-US')}`, pageWidth / 2, 35, { align: 'center' });

        // Statistics Section Title
        doc.setTextColor(15, 52, 96);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('STATISTICS OVERVIEW', 14, 60);

        // Divider line
        doc.setDrawColor(0, 204, 255);
        doc.setLineWidth(0.5);
        doc.line(14, 63, 80, 63);

        // Statistics Boxes (English labels)
        const stats = [
            { label: 'Total', value: totalAnalyses, color: [0, 204, 255] },
            { label: 'Phishing', value: phishingCount, color: [233, 69, 96] },
            { label: 'Suspicious', value: suspiciousCount, color: [255, 193, 7] },
            { label: 'Safe', value: legitimateCount, color: [40, 167, 69] }
        ];

        let xPos = 14;
        stats.forEach((stat) => {
            // Box background
            doc.setFillColor(...stat.color);
            doc.roundedRect(xPos, 70, 44, 30, 3, 3, 'F');

            // Label
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text(stat.label, xPos + 22, 80, { align: 'center' });

            // Value
            doc.setFontSize(18);
            doc.text(String(stat.value), xPos + 22, 92, { align: 'center' });
            xPos += 47;
        });

        // Analysis History Table
        if (history.length > 0) {
            doc.setTextColor(15, 52, 96);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('ANALYSIS HISTORY', 14, 115);

            // Divider line
            doc.line(14, 118, 80, 118);

            // Prepare table data with English classification labels
            const tableData = history.map(item => {
                let classificationEN = item.classification;
                if (item.classification === 'MEŞRU') classificationEN = 'SAFE';
                if (item.classification === 'ŞÜPHELİ') classificationEN = 'SUSPICIOUS';

                return [
                    item.url.length > 45 ? item.url.substring(0, 45) + '...' : item.url,
                    classificationEN,
                    item.score,
                    new Date(item.analyzedAt).toLocaleDateString('en-US')
                ];
            });

            autoTable(doc, {
                startY: 123,
                head: [['URL', 'Classification', 'Score', 'Date']],
                body: tableData,
                theme: 'striped',
                headStyles: {
                    fillColor: [15, 52, 96],
                    textColor: [255, 255, 255],
                    fontSize: 10,
                    fontStyle: 'bold',
                    halign: 'center'
                },
                bodyStyles: {
                    fontSize: 9,
                    cellPadding: 4
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                columnStyles: {
                    0: { cellWidth: 85 },
                    1: { cellWidth: 35, halign: 'center' },
                    2: { cellWidth: 25, halign: 'center' },
                    3: { cellWidth: 35, halign: 'center' }
                },
                didParseCell: function (data) {
                    if (data.column.index === 1 && data.section === 'body') {
                        if (data.cell.raw === 'PHISHING') {
                            data.cell.styles.textColor = [233, 69, 96];
                            data.cell.styles.fontStyle = 'bold';
                        } else if (data.cell.raw === 'SUSPICIOUS') {
                            data.cell.styles.textColor = [200, 150, 0];
                            data.cell.styles.fontStyle = 'bold';
                        } else if (data.cell.raw === 'SAFE') {
                            data.cell.styles.textColor = [40, 167, 69];
                            data.cell.styles.fontStyle = 'bold';
                        }
                    }
                },
                margin: { left: 14, right: 14 }
            });
        }

        // Footer on all pages
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);

            // Footer line
            doc.setDrawColor(200, 200, 200);
            doc.setLineWidth(0.3);
            doc.line(14, pageHeight - 18, pageWidth - 14, pageHeight - 18);

            // Footer text
            doc.setFontSize(8);
            doc.setTextColor(130, 130, 130);
            doc.setFont('helvetica', 'normal');
            doc.text(
                'Phishing URL Control System - Security Analysis Report',
                14,
                pageHeight - 12
            );
            doc.text(
                `Page ${i} of ${pageCount}`,
                pageWidth - 14,
                pageHeight - 12,
                { align: 'right' }
            );
        }

        // Save PDF
        doc.save(`phishing-report-${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const chartData = {
        labels: [t('phishing'), t('suspicious'), t('legitimate')], // 🚨 ÇEVİRİ KULLANDIK
        datasets: [
            {
                data: [phishingCount, suspiciousCount, legitimateCount],
                backgroundColor: ['#e94560', '#ffc107', '#28a745'],
                borderColor: ['#e94560', '#ffc107', '#28a745'],
                borderWidth: 1,
            },
        ],
    };

    const handleHistoryItemMouseEnter = (id) => {
        const ref = historyItemRefs.current.get(id);
        if (ref) {
            gsap.to(ref, { y: -5, boxShadow: '0 8px 20px rgba(0, 204, 255, 0.3)', duration: 0.2, ease: "power1.out" });
        }
    };

    const handleHistoryItemMouseLeave = (id) => {
        const ref = historyItemRefs.current.get(id);
        if (ref) {
            gsap.to(ref, { y: 0, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)', duration: 0.2, ease: "power1.out" });
        }
    };

    return (
        <div style={{
            padding: '40px 20px',
            maxWidth: '1000px',
            margin: 'auto',
            color: '#e0e0e0',
            fontFamily: 'Montserrat, sans-serif',
            background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
            borderRadius: '15px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)'
        }}>
            <div style={{ background: '#0f3460', padding: '30px', borderRadius: '12px', marginBottom: '40px', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)' }}>
                <h3 style={{ color: '#00ccff', marginBottom: '25px', fontSize: '1.8em' }}>{t('analyzeUrl')}</h3> {/* 🚨 ÇEVİRİ KULLANDIK */}
                <form onSubmit={handleAnalyzeUrl} style={{ display: 'flex', gap: '15px', flexDirection: 'column', alignItems: 'center' }}>
                    <input
                        type="text"
                        placeholder={t('pasteUrlPrompt')}
                        value={urlToAnalyze}
                        onChange={(e) => setUrlToAnalyze(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '15px',
                            borderRadius: '8px',
                            border: '1px solid #2e4a86',
                            background: '#1a1a2e',
                            color: '#e0e0e0',
                            fontSize: '1.1em',
                            boxSizing: 'border-box'
                        }}
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            backgroundColor: '#28a745',
                            color: 'white',
                            padding: '15px 35px',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '1.2em',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s ease',
                            width: '100%',
                            maxWidth: '300px'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#218838'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#28a745'}
                    >
                        {loading ? t('analyzing') : t('analyzeButton')} {/* 🚨 ÇEVİRİ KULLANDIK */}
                    </button>
                </form>
                {error && <p style={{ color: '#e94560', marginTop: '15px', fontSize: '1.1em' }}>{error}</p>}
                {analysisResult && (
                    <div style={{ marginTop: '30px', borderTop: '1px solid #2e4a86', paddingTop: '25px', textAlign: 'left' }}>
                        <h4 style={{ color: '#00ccff', fontSize: '1.5em', marginBottom: '15px' }}>{t('analysisResult')}:</h4> {/* 🚨 ÇEVİRİ KULLANDIK */}

                        {/* URL Input Box with Check Indicators */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '15px',
                            marginBottom: '20px',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{
                                flex: '1',
                                minWidth: '200px',
                                padding: '12px 15px',
                                background: '#1a1a2e',
                                border: '1px solid #2e4a86',
                                borderRadius: '8px',
                                color: '#e0e0e0',
                                wordBreak: 'break-all'
                            }}>
                                {analysisResult.url}
                            </div>

                            {/* AI Check Box */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '12px 15px',
                                background: '#1a1a2e',
                                border: `1px solid ${analysisResult.aiPassed ? '#28a745' : '#e94560'}`,
                                borderRadius: '8px',
                                minWidth: '120px'
                            }}>
                                <span style={{ color: '#a0a0a0' }}>{t('aiCheck') || 'AI Check'}:</span>
                                <span style={{
                                    fontSize: '1.3em',
                                    color: analysisResult.aiPassed ? '#28a745' : '#e94560'
                                }}>
                                    {analysisResult.aiPassed ? '✓' : '✗'}
                                </span>
                            </div>

                            {/* Algorithm Check Box */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '12px 15px',
                                background: '#1a1a2e',
                                border: `1px solid ${analysisResult.algorithmPassed ? '#28a745' : '#e94560'}`,
                                borderRadius: '8px',
                                minWidth: '150px'
                            }}>
                                <span style={{ color: '#a0a0a0' }}>{t('algorithmCheck') || 'Algorithm Check'}:</span>
                                <span style={{
                                    fontSize: '1.3em',
                                    color: analysisResult.algorithmPassed ? '#28a745' : '#e94560'
                                }}>
                                    {analysisResult.algorithmPassed ? '✓' : '✗'}
                                </span>
                            </div>
                        </div>

                        {/* Status Message */}
                        <div style={{
                            padding: '15px 20px',
                            background: analysisResult.classification === 'MEŞRU'
                                ? 'rgba(40, 167, 69, 0.1)'
                                : analysisResult.classification === 'ŞÜPHELİ'
                                    ? 'rgba(255, 193, 7, 0.1)'
                                    : 'rgba(233, 69, 96, 0.1)',
                            border: `1px solid ${analysisResult.classification === 'MEŞRU'
                                ? '#28a745'
                                : analysisResult.classification === 'ŞÜPHELİ'
                                    ? '#ffc107'
                                    : '#e94560'
                                }`,
                            borderRadius: '8px',
                            marginBottom: '20px'
                        }}>
                            <p style={{
                                margin: 0,
                                color: analysisResult.classification === 'MEŞRU'
                                    ? '#28a745'
                                    : analysisResult.classification === 'ŞÜPHELİ'
                                        ? '#ffc107'
                                        : '#e94560',
                                fontWeight: '500'
                            }}>
                                <strong>{t('status') || 'Status'}:</strong>{' '}
                                <em>
                                    {analysisResult.classification === 'MEŞRU'
                                        ? (t('statusSafe') || 'This URL was verified by AI and a custom algorithm and is not a phishing website.')
                                        : analysisResult.classification === 'ŞÜPHELİ'
                                            ? (t('statusSuspicious') || 'This URL was flagged as suspicious by our analysis. Proceed with caution.')
                                            : (t('statusDanger') || 'Warning! This URL was detected as a phishing website. Do not visit this site.')}
                                </em>
                            </p>
                        </div>

                        <p style={{ margin: '8px 0' }}><strong>{t('score')}:</strong> {analysisResult.score}</p> {/* 🚨 ÇEVİRİ KULLANDIK */}
                        <p style={{ margin: '8px 0' }}><strong>{t('classification')}:</strong> <span style={{
                            fontWeight: 'bold',
                            color: analysisResult.classification === 'PHISHING' ? '#e94560' :
                                analysisResult.classification === 'ŞÜPHELİ' ? '#ffc107' : '#28a745'
                        }}>{t(analysisResult.classification.toLowerCase())}</span></p> {/* 🚨 ÇEVİRİ KULLANDIK */}
                        {analysisResult.reasons && analysisResult.reasons.length > 0 && (
                            <div style={{ marginTop: '15px' }}>
                                <p style={{ margin: '8px 0' }}><strong>{t('reasons')}:</strong></p> {/* 🚨 ÇEVİRİ KULLANDIK */}
                                <ul style={{ listStyleType: 'disc', paddingLeft: '20px' }}>
                                    {analysisResult.reasons.map((reason, index) => (
                                        <li key={index} style={{ marginBottom: '5px' }}>{reason}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* İstatistikler */}
            <div style={{ background: '#0f3460', padding: '30px', borderRadius: '12px', marginBottom: '40px', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)' }}>
                {/* Başlık ve Tüm Geçmişi Sil butonu */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                    <h3 style={{ color: '#00ccff', margin: 0, fontSize: '1.8em' }}>{t('generalStatistics')}</h3>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {/* PDF İndir Butonu */}
                        {history.length > 0 && (
                            <button
                                onClick={generatePDF}
                                style={{
                                    backgroundColor: '#00ccff',
                                    color: '#1a1a2e',
                                    padding: '12px 24px',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '1em',
                                    fontWeight: 'bold',
                                    transition: 'all 0.3s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#00a3cc'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00ccff'}
                            >
                                📄 {t('downloadPDF')}
                            </button>
                        )}
                        {/* Tüm Geçmişi Sil Butonu */}
                        {history.length > 0 && (
                            <button
                                onClick={() => setShowDeleteAllDialog(true)}
                                disabled={deleteAllLoading}
                                style={{
                                    backgroundColor: '#e94560',
                                    color: 'white',
                                    padding: '12px 24px',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: deleteAllLoading ? 'not-allowed' : 'pointer',
                                    fontSize: '1em',
                                    fontWeight: 'bold',
                                    transition: 'all 0.3s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    opacity: deleteAllLoading ? 0.7 : 1
                                }}
                                onMouseEnter={(e) => !deleteAllLoading && (e.currentTarget.style.backgroundColor = '#d43050')}
                                onMouseLeave={(e) => !deleteAllLoading && (e.currentTarget.style.backgroundColor = '#e94560')}
                            >
                                🗑️ {deleteAllLoading ? t('deleting') : t('deleteAllHistory')}
                            </button>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
                    <StatBox title={t('totalAnalyses')} value={totalAnalyses} color="#00ccff" /> {/* 🚨 ÇEVİRİ KULLANDIK */}
                    <StatBox title={t('phishing')} value={phishingCount} color="#e94560" /> {/* 🚨 ÇEVİRİ KULLANDIK */}
                    <StatBox title={t('suspicious')} value={suspiciousCount} color="#ffc107" /> {/* 🚨 ÇEVİRİ KULLANDIK */}
                    <StatBox title={t('legitimate')} value={legitimateCount} color="#28a745" /> {/* 🚨 ÇEVİRİ KULLANDIK */}
                </div>

                {totalAnalyses > 0 && (
                    <div style={{ maxWidth: '300px', margin: 'auto' }}>
                        <Doughnut data={chartData} />
                    </div>
                )}
            </div>

            {/* Analiz Geçmişi */}
            <div style={{ background: '#0f3460', padding: '30px', borderRadius: '12px', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)' }}>
                <h3 style={{ color: '#00ccff', marginBottom: '25px', fontSize: '1.8em' }}>{t('analysisHistory')}</h3> {/* 🚨 ÇEVİRİ KULLANDIK */}
                {loading && <p style={{ fontSize: '1.1em' }}>{t('loadingHistory')}</p>} {/* 🚨 ÇEVİRİ KULLANDIK */}
                {history.length === 0 && !loading && <p style={{ fontSize: '1.1em' }}>{t('noHistory')}</p>} {/* 🚨 ÇEVİRİ KULLANDIK */}
                {history.length > 0 && (
                    <ul style={{ listStyleType: 'none', padding: 0 }}>
                        {history.map(item => (
                            <li
                                key={item._id}
                                ref={(el) => historyItemRefs.current.set(item._id, el)}
                                style={{
                                    background: '#1a1a2e',
                                    padding: '20px',
                                    borderRadius: '10px',
                                    marginBottom: '15px',
                                    borderLeft: `6px solid ${item.classification === 'PHISHING' ? '#e94560' :
                                        item.classification === 'ŞÜPHELİ' ? '#ffc107' : '#28a745'
                                        }`,
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                                    textAlign: 'left',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={() => handleHistoryItemMouseEnter(item._id)}
                                onMouseLeave={() => handleHistoryItemMouseLeave(item._id)}
                            >
                                <div>
                                    <p style={{ margin: '5px 0' }}><strong>{t('url')}:</strong> <span style={{ wordBreak: 'break-all' }}>{item.url}</span></p>
                                    <p style={{ margin: '5px 0' }}><strong>{t('classification')}:</strong> <span style={{
                                        fontWeight: 'bold',
                                        color: item.classification === 'PHISHING' ? '#e94560' :
                                            item.classification === 'ŞÜPHELİ' ? '#ffc107' : '#28a745'
                                    }}>{t(item.classification.toLowerCase())}</span></p>
                                    <p style={{ margin: '5px 0' }}><strong>{t('score')}:</strong> {item.score}</p>
                                    <p style={{ margin: '5px 0' }}><strong>{t('analysisDate')}:</strong> {new Date(item.analyzedAt).toLocaleString()}</p>
                                </div>
                                <button
                                    onClick={() => confirmDelete(item._id)}
                                    disabled={deleteLoading}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#e94560',
                                        cursor: 'pointer',
                                        fontSize: '1.8em',
                                        marginLeft: '15px',
                                        transition: 'color 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = '#d43050'}
                                    onMouseLeave={(e) => e.currentTarget.style.color = '#e94560'}
                                >
                                    🗑️
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <ConfirmationDialog
                message={t('confirmDeleteMessage')}
                onConfirm={performDelete}
                onCancel={cancelDelete}
                isVisible={showConfirmDialog}
            />

            {/* Tüm Geçmişi Sil Onay Dialog'u */}
            <ConfirmationDialog
                message={t('confirmDeleteAllMessage')}
                onConfirm={handleDeleteAll}
                onCancel={() => setShowDeleteAllDialog(false)}
                isVisible={showDeleteAllDialog}
            />
        </div>
    );
}

const StatBox = ({ title, value, color }) => (
    <div style={{
        background: '#1a1a2e',
        padding: '25px 30px',
        borderRadius: '10px',
        textAlign: 'center',
        minWidth: '180px',
        maxWidth: 'calc(50% - 20px)',
        flex: '1 1 auto',
        borderBottom: `4px solid ${color}`,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
    }}>
        <h4 style={{ color: color, margin: '0 0 12px 0', fontSize: '1.2em' }}>{title}</h4>
        <p style={{ fontSize: '2.8em', fontWeight: 'bold', margin: 0, color: '#e0e0e0' }}>{value}</p>
    </div>
);

export default Dashboard;
