// Gelişmiş URL ayrıştırma için kütüphaneyi içeri aktarıyoruz
const urlParse = require('url-parse');

// **********************************
// 1. RİSK PUANLAMA KURALLARI (HEURISTICS) - ALGORITHM CHECK
// **********************************
const RISK_THRESHOLDS = {
    MAX_URL_LENGTH: 75,
    MAX_SUBDOMAINS: 3,
    PHISHING_SCORE_THRESHOLD: 50,
};

const RISK_POINTS = {
    NO_HTTPS: 20,
    HAS_AT_SYMBOL: 25,
    HAS_IP_ADDRESS: 30,
    IS_LONG_URL: 15,
    HAS_TOO_MANY_SUBDOMAINS: 10,
    // Yeni risk puanları
    URL_SHORTENER: 20,
    DANGEROUS_PROTOCOL: 50,
    NON_STANDARD_PORT: 15,
    DOUBLE_EXTENSION: 25,
    BASE64_CONTENT: 18,
    PUNYCODE_USAGE: 35,
    SUSPICIOUS_PATH: 12,
};

// **********************************
// 2. AI CHECK - Şüpheli Pattern ve Keyword Analizi
// **********************************
const SUSPICIOUS_KEYWORDS = [
    // Orijinal keywords
    'login', 'signin', 'verify', 'update', 'secure', 'account',
    'banking', 'password', 'credential', 'confirm', 'suspended',
    'unusual', 'activity', 'click', 'urgent', 'immediately',
    'expire', 'validate', 'authenticate', 'wallet', 'paypal',
    'amazon', 'apple', 'microsoft', 'google', 'facebook', 'netflix',
    'instagram', 'whatsapp', 'telegram', 'crypto', 'bitcoin',
    // Yeni eklenen keywords
    'recovery', 'restore', 'unlock', 'reactivate', 'limited',
    'blocked', 'abnormal', 'compromised', 'breach', 'leak',
    'alert', 'warning', 'prize', 'winner', 'lottery', 'jackpot',
    'claim', 'redeem', 'gift', 'bonus', 'invoice', 'shipment',
    'delivery', 'tracking', 'refund', 'tax', 'irs', 'gov',
    'federal', 'official', 'verification', 'security', 'support',
    'helpdesk', 'admin', 'root', 'webmail', 'cpanel', 'ftp'
];

const TYPOSQUATTING_PATTERNS = [
    // Orijinal patterns
    { pattern: /g[o0]{2}gle/i, brand: 'Google' },
    { pattern: /go+gle/i, brand: 'Google' },
    { pattern: /faceb[o0]{2}k/i, brand: 'Facebook' },
    { pattern: /amaz[o0]n/i, brand: 'Amazon' },
    { pattern: /paypa[l1]/i, brand: 'PayPal' },
    { pattern: /netf[l1]ix/i, brand: 'Netflix' },
    { pattern: /micr[o0]s[o0]ft/i, brand: 'Microsoft' },
    { pattern: /app[l1]e/i, brand: 'Apple' },
    { pattern: /instag[r]?am/i, brand: 'Instagram' },
    { pattern: /wh[a4]ts[a4]pp/i, brand: 'WhatsApp' },
    // Yeni eklenen patterns
    { pattern: /tw[i1]tt[e3]r/i, brand: 'Twitter/X' },
    { pattern: /l[i1]nk[e3]d[i1]n/i, brand: 'LinkedIn' },
    { pattern: /dr[o0]pb[o0]x/i, brand: 'Dropbox' },
    { pattern: /sp[o0]t[i1]fy/i, brand: 'Spotify' },
    { pattern: /z[o0]{2}m/i, brand: 'Zoom' },
    { pattern: /sl[a4]ck/i, brand: 'Slack' },
    { pattern: /d[i1]sc[o0]rd/i, brand: 'Discord' },
    { pattern: /tr[e3]ll[o0]/i, brand: 'Trello' },
    { pattern: /b[i1]n[a4]nc[e3]/i, brand: 'Binance' },
    { pattern: /c[o0][i1]nb[a4]s[e3]/i, brand: 'Coinbase' },
    { pattern: /y[o0]utub[e3]/i, brand: 'YouTube' },
    { pattern: /g[i1]thub/i, brand: 'GitHub' },
    { pattern: /0utl[o0]{2}k/i, brand: 'Outlook' },
    { pattern: /yah[o0]{2}/i, brand: 'Yahoo' },
    { pattern: /eb[a4]y/i, brand: 'eBay' },
];

const SUSPICIOUS_TLD = [
    '.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.work',
    '.click', '.link', '.info', '.online', '.site', '.club',
    // Yeni eklenen şüpheli TLD'ler
    '.buzz', '.monster', '.rest', '.fit', '.sbs', '.icu',
    '.cam', '.live', '.space', '.store', '.fun', '.uno',
    '.vip', '.loan', '.racing', '.review', '.stream', '.download',
    '.win', '.bid', '.date', '.trade', '.webcam', '.party'
];

// **********************************
// 3. YENİ GÜVENLİK PATTERN'LERİ
// **********************************

// URL kısaltma servisleri
const URL_SHORTENERS = [
    'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly',
    'is.gd', 'buff.ly', 'adf.ly', 'cutt.ly', 'rb.gy',
    'shorturl.at', 'tiny.cc', 'bc.vc', 'po.st', 'shorte.st',
    'clck.ru', 'v.gd', 'u.to', 'qr.ae', 'lnkd.in'
];

// Tehlikeli protokoller
const DANGEROUS_PROTOCOLS = ['javascript:', 'data:', 'vbscript:', 'file:'];

// Şüpheli path pattern'leri
const SUSPICIOUS_PATH_PATTERNS = [
    /\.php\?.*=/i,           // PHP injection patterns
    /\/admin\//i,            // Admin panel impersonation
    /\/wp-admin/i,           // WordPress admin
    /\/cgi-bin/i,            // CGI exploitation
    /\/\.well-known/i,       // Hidden paths abuse
    /eval\(/i,               // Code execution
    /base64/i,               // Base64 in path
    /exec\(/i,               // Command execution
    /script>/i,              // XSS attempts
    /<iframe/i,              // Iframe injection
];

// Homograph attack karakterleri (Kiril vs Latin benzer karakterler)
const HOMOGRAPH_MAP = {
    'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y',
    'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'ԛ': 'q',
    'ա': 'a', 'հ': 'h', 'օ': 'o', 'ս': 'u', 'ν': 'v', 'ω': 'w',
    '0': 'o', '1': 'l', '3': 'e', '4': 'a', '5': 's', '8': 'b'
};

// Genişletilmiş güvenilir domainler
const LEGITIMATE_DOMAINS = [
    'google.com', 'facebook.com', 'amazon.com', 'microsoft.com',
    'apple.com', 'paypal.com', 'netflix.com', 'instagram.com',
    'twitter.com', 'x.com', 'github.com', 'linkedin.com', 'youtube.com',
    'gitlab.com', 'bitbucket.org', 'stackoverflow.com',
    'dropbox.com', 'zoom.us', 'slack.com', 'discord.com',
    'trello.com', 'notion.so', 'figma.com', 'canva.com',
    'binance.com', 'coinbase.com', 'kraken.com', 'reddit.com',
    'wikipedia.org', 'mozilla.org', 'cloudflare.com', 'aws.amazon.com',
    'azure.microsoft.com', 'cloud.google.com'
];

// Güvenilir TLD pattern'leri
const TRUSTED_TLD_PATTERNS = ['.gov', '.gov.tr', '.edu', '.edu.tr', '.mil', '.int'];

// **********************************
// 4. YENİ AI CHECK FONKSİYONLARI
// **********************************

/**
 * Homograph saldırı tespiti - Kiril/Latin karakter karışımı
 */
function checkHomographAttack(hostname) {
    let homographScore = 0;
    const reasons = [];
    let homographFound = false;

    for (const char of hostname) {
        if (HOMOGRAPH_MAP[char]) {
            homographFound = true;
            break;
        }
    }

    if (homographFound) {
        homographScore = 40;
        reasons.push('Homograph saldırısı tespit edildi: Unicode karakter manipülasyonu');
    }

    return { score: homographScore, reasons };
}

/**
 * URL kısaltıcı servisi tespiti
 */
function checkUrlShortener(hostname) {
    let score = 0;
    const reasons = [];

    const isShortener = URL_SHORTENERS.some(shortener =>
        hostname.includes(shortener)
    );

    if (isShortener) {
        score = RISK_POINTS.URL_SHORTENER;
        reasons.push('URL kısaltma servisi kullanılmış - gerçek hedef gizlenmiş olabilir');
    }

    return { score, reasons };
}

/**
 * Tehlikeli protokol tespiti
 */
function checkDangerousProtocol(url) {
    let score = 0;
    const reasons = [];

    const urlLower = url.toLowerCase();
    for (const protocol of DANGEROUS_PROTOCOLS) {
        if (urlLower.startsWith(protocol) || urlLower.includes(protocol)) {
            score = RISK_POINTS.DANGEROUS_PROTOCOL;
            reasons.push(`Tehlikeli protokol tespit edildi: ${protocol}`);
            break;
        }
    }

    return { score, reasons };
}

/**
 * Şüpheli path pattern'leri tespiti
 */
function checkSuspiciousPath(path) {
    let score = 0;
    const reasons = [];

    for (const pattern of SUSPICIOUS_PATH_PATTERNS) {
        if (pattern.test(path)) {
            score = RISK_POINTS.SUSPICIOUS_PATH;
            reasons.push('Şüpheli URL path pattern\'i tespit edildi');
            break;
        }
    }

    return { score, reasons };
}

/**
 * Punycode/IDN kötüye kullanım tespiti
 */
function checkPunycodeAbuse(hostname) {
    let score = 0;
    const reasons = [];

    // xn-- ile başlayan punycode domain'leri kontrol et
    if (hostname.includes('xn--')) {
        // Güvenilir TLD'ler için exception
        const hasTrustedTld = TRUSTED_TLD_PATTERNS.some(tld => hostname.endsWith(tld));
        if (!hasTrustedTld) {
            score = RISK_POINTS.PUNYCODE_USAGE;
            reasons.push('Punycode (IDN) domain tespit edildi - homograph saldırısı olabilir (YÜKSEK RİSK)');

            // Ek kontrol: Birden fazla xn-- segmenti varsa daha da tehlikeli
            const punycodeSegments = (hostname.match(/xn--/g) || []).length;
            if (punycodeSegments > 1) {
                score += 15;
                reasons.push('Çoklu Punycode segmenti - şüpheli IDN kombinasyonu');
            }
        }
    }

    return { score, reasons };
}

/**
 * Çift dosya uzantısı tespiti (document.pdf.exe gibi)
 */
function checkDoubleExtension(url) {
    let score = 0;
    const reasons = [];

    const dangerousExtensions = ['.exe', '.scr', '.bat', '.cmd', '.pif', '.msi', '.jar', '.vbs', '.js', '.hta'];
    const doubleExtPattern = /\.[a-z]{2,4}\.[a-z]{2,4}$/i;

    if (doubleExtPattern.test(url)) {
        const hasExecutable = dangerousExtensions.some(ext => url.toLowerCase().endsWith(ext));
        if (hasExecutable) {
            score = RISK_POINTS.DOUBLE_EXTENSION;
            reasons.push('Çift dosya uzantısı tespit edildi - zararlı dosya gizlenmiş olabilir');
        }
    }

    return { score, reasons };
}

/**
 * Standart dışı port kullanımı tespiti
 */
function checkNonStandardPort(url) {
    let score = 0;
    const reasons = [];

    const portMatch = url.match(/:(\d+)/);
    if (portMatch) {
        const port = parseInt(portMatch[1], 10);
        const standardPorts = [80, 443, 8080, 8443];

        if (!standardPorts.includes(port) && port !== 0) {
            score = RISK_POINTS.NON_STANDARD_PORT;
            reasons.push(`Standart dışı port kullanımı: ${port}`);
        }
    }

    return { score, reasons };
}

/**
 * URL'de Base64 içerik tespiti
 */
function checkBase64Content(url) {
    let score = 0;
    const reasons = [];

    // Base64 pattern: uzun alfanumerik string, olası padding
    const base64Pattern = /[A-Za-z0-9+/]{40,}={0,2}/;

    if (base64Pattern.test(url)) {
        score = RISK_POINTS.BASE64_CONTENT;
        reasons.push('URL\'de Base64 encoded içerik tespit edildi');
    }

    return { score, reasons };
}

/**
 * Domain entropi hesaplama - rastgelelik ölçümü
 */
function calculateEntropy(str) {
    if (!str || str.length === 0) return 0;

    const freq = {};
    for (const char of str) {
        freq[char] = (freq[char] || 0) + 1;
    }

    let entropy = 0;
    const len = str.length;
    for (const char in freq) {
        const p = freq[char] / len;
        entropy -= p * Math.log2(p);
    }

    return entropy;
}

/**
 * Yüksek entropi domain tespiti
 */
function checkHighEntropy(hostname) {
    let score = 0;
    const reasons = [];

    // Subdomain'i ayır
    const parts = hostname.split('.');
    if (parts.length >= 2) {
        const mainPart = parts.slice(0, -2).join('');
        const entropy = calculateEntropy(mainPart);

        // Yüksek entropi (>4.0) şüpheli, çok yüksek (>4.5) tehlikeli
        if (entropy > 4.5 && mainPart.length > 8) {
            score = 25;
            reasons.push(`Çok yüksek domain entropisi tespit edildi (${entropy.toFixed(2)}) - rastgele üretilmiş domain olabilir`);
        } else if (entropy > 4.0 && mainPart.length > 10) {
            score = 15;
            reasons.push(`Yüksek domain entropisi tespit edildi (${entropy.toFixed(2)})`);
        }
    }

    return { score, reasons };
}

/**
 * Güvenilir domain whitelist kontrolü
 */
function isWhitelistedDomain(hostname) {
    return LEGITIMATE_DOMAINS.some(domain =>
        hostname === domain || hostname.endsWith('.' + domain)
    );
}

// **********************************
// 5. MEVCUT FONKSİYONLAR (GÜNCELLENMİŞ)
// **********************************

/**
 * AI-based URL Check - Geliştirilmiş Pattern ve Keyword analizi
 * @param {string} url - Analiz edilecek URL
 * @param {string} hostname - URL'nin hostname'i
 * @param {string} path - URL'nin path'i
 * @returns {object} - AI check sonucu
 */
function performAICheck(url, hostname, path = '') {
    let aiScore = 0;
    const aiReasons = [];

    const urlLower = url.toLowerCase();
    const hostnameLower = hostname.toLowerCase();

    // Whitelist kontrolü - güvenilir domainler için bazı kontrolleri atla
    const isWhitelisted = isWhitelistedDomain(hostnameLower);

    // 1. Suspicious Keywords Check
    const foundKeywords = SUSPICIOUS_KEYWORDS.filter(keyword =>
        urlLower.includes(keyword) && !isLegitimateUse(hostnameLower, keyword)
    );

    if (foundKeywords.length > 0 && !isWhitelisted) {
        aiScore += Math.min(foundKeywords.length * 8, 40); // Max 40 puan
        aiReasons.push(`Şüpheli anahtar kelimeler tespit edildi: ${foundKeywords.slice(0, 3).join(', ')}`);
    }

    // 2. Typosquatting Detection
    for (const typo of TYPOSQUATTING_PATTERNS) {
        if (typo.pattern.test(hostnameLower) && !isOfficialDomain(hostnameLower, typo.brand)) {
            aiScore += 35;
            aiReasons.push(`Olası typosquatting tespit edildi: ${typo.brand} markasını taklit ediyor olabilir`);
            break;
        }
    }

    // 3. Suspicious TLD Check
    const hasSuspiciousTLD = SUSPICIOUS_TLD.some(tld => hostnameLower.endsWith(tld));
    if (hasSuspiciousTLD) {
        aiScore += 15;
        aiReasons.push('Şüpheli üst düzey alan adı (TLD) kullanılmış');
    }

    // 4. Random-looking subdomain check
    const subdomains = hostnameLower.split('.');
    if (subdomains.length > 2) {
        const firstSubdomain = subdomains[0];
        if (looksRandom(firstSubdomain)) {
            aiScore += 20;
            aiReasons.push('Rastgele görünümlü alt alan adı tespit edildi');
        }
    }

    // 5. Encoded characters check
    if (url.includes('%') && (url.match(/%[0-9A-Fa-f]{2}/g) || []).length > 3) {
        aiScore += 12;
        aiReasons.push('Aşırı URL kodlaması tespit edildi');
    }

    // 6. Multiple hyphens in domain
    if ((hostnameLower.match(/-/g) || []).length > 2) {
        aiScore += 10;
        aiReasons.push('Alan adında çok fazla tire (-) karakteri');
    }

    // ==========================================
    // YENİ AI CHECK'LER
    // ==========================================

    // 7. Homograph Attack Check
    if (!isWhitelisted) {
        const homographResult = checkHomographAttack(hostnameLower);
        aiScore += homographResult.score;
        aiReasons.push(...homographResult.reasons);
    }

    // 8. URL Shortener Check
    const shortenerResult = checkUrlShortener(hostnameLower);
    aiScore += shortenerResult.score;
    aiReasons.push(...shortenerResult.reasons);

    // 9. Dangerous Protocol Check
    const protocolResult = checkDangerousProtocol(url);
    aiScore += protocolResult.score;
    aiReasons.push(...protocolResult.reasons);

    // 10. Suspicious Path Check
    const pathResult = checkSuspiciousPath(path);
    aiScore += pathResult.score;
    aiReasons.push(...pathResult.reasons);

    // 11. Punycode Abuse Check
    const punycodeResult = checkPunycodeAbuse(hostnameLower);
    aiScore += punycodeResult.score;
    aiReasons.push(...punycodeResult.reasons);

    // 12. Double Extension Check
    const doubleExtResult = checkDoubleExtension(url);
    aiScore += doubleExtResult.score;
    aiReasons.push(...doubleExtResult.reasons);

    // 13. Non-Standard Port Check
    const portResult = checkNonStandardPort(url);
    aiScore += portResult.score;
    aiReasons.push(...portResult.reasons);

    // 14. Base64 Content Check
    const base64Result = checkBase64Content(url);
    aiScore += base64Result.score;
    aiReasons.push(...base64Result.reasons);

    // 15. High Entropy Check
    if (!isWhitelisted) {
        const entropyResult = checkHighEntropy(hostnameLower);
        aiScore += entropyResult.score;
        aiReasons.push(...entropyResult.reasons);
    }

    // Dinamik çarpan - birden fazla risk faktörü varsa
    const riskFactorCount = aiReasons.length;
    let multiplier = 1.0;
    if (riskFactorCount >= 5) multiplier = 1.3;
    if (riskFactorCount >= 7) multiplier = 1.5;
    if (riskFactorCount >= 10) multiplier = 1.8;

    aiScore = Math.round(aiScore * multiplier);

    // AI Check Result
    const aiPassed = aiScore < 25;

    return {
        aiPassed,
        aiScore,
        aiReasons
    };
}

/**
 * Check if keyword usage is legitimate (e.g., login.microsoft.com is OK)
 */
function isLegitimateUse(hostname, keyword) {
    return LEGITIMATE_DOMAINS.some(domain => hostname.includes(domain));
}

/**
 * Check if domain is the official brand domain
 */
function isOfficialDomain(hostname, brand) {
    const officialDomains = {
        'Google': ['google.com', 'google.co', 'googleapis.com', 'gstatic.com'],
        'Facebook': ['facebook.com', 'fb.com', 'fbcdn.net', 'meta.com'],
        'Amazon': ['amazon.com', 'amazon.co', 'amazonaws.com', 'amzn.com'],
        'PayPal': ['paypal.com', 'paypal.me'],
        'Netflix': ['netflix.com', 'nflxvideo.net'],
        'Microsoft': ['microsoft.com', 'live.com', 'outlook.com', 'azure.com', 'office.com', 'office365.com'],
        'Apple': ['apple.com', 'icloud.com', 'apple.co'],
        'Instagram': ['instagram.com', 'cdninstagram.com'],
        'WhatsApp': ['whatsapp.com', 'whatsapp.net'],
        'Twitter/X': ['twitter.com', 'x.com', 't.co', 'twimg.com'],
        'LinkedIn': ['linkedin.com', 'licdn.com'],
        'Dropbox': ['dropbox.com', 'dropboxapi.com'],
        'Spotify': ['spotify.com', 'scdn.co'],
        'Zoom': ['zoom.us', 'zoomgov.com'],
        'Slack': ['slack.com', 'slack-edge.com'],
        'Discord': ['discord.com', 'discord.gg', 'discordapp.com'],
        'Trello': ['trello.com'],
        'Binance': ['binance.com', 'binance.us'],
        'Coinbase': ['coinbase.com', 'coinbase.pro'],
        'YouTube': ['youtube.com', 'youtu.be', 'ytimg.com'],
        'GitHub': ['github.com', 'githubusercontent.com', 'github.io'],
        'Outlook': ['outlook.com', 'outlook.live.com'],
        'Yahoo': ['yahoo.com', 'yahooapis.com'],
        'eBay': ['ebay.com', 'ebayimg.com']
    };

    const domains = officialDomains[brand] || [];
    return domains.some(d => hostname.includes(d));
}

/**
 * Check if string looks like random characters
 */
function looksRandom(str) {
    if (str.length < 8) return false;

    // Check for too many consonants in a row
    const consonantSequence = str.match(/[bcdfghjklmnpqrstvwxyz]{5,}/i);
    if (consonantSequence) return true;

    // Check for number-letter mixing
    const hasNumbers = /\d/.test(str);
    const hasLetters = /[a-z]/i.test(str);
    if (hasNumbers && hasLetters && str.length > 10) {
        const digitRatio = (str.match(/\d/g) || []).length / str.length;
        if (digitRatio > 0.3 && digitRatio < 0.7) return true;
    }

    // Yeni: Çok fazla farklı karakter türü
    const uniqueChars = new Set(str).size;
    if (uniqueChars / str.length > 0.8 && str.length > 12) return true;

    return false;
}

/**
 * Verilen URL'den kural tabanlı puanlama için gerekli tüm özellikleri çıkarır.
 * @param {string} url - Analiz edilecek URL.
 * @returns {object} - Çıkarılan özellikler.
 */
function extractFeatures(url) {
    try {
        // URL'nin geçerli bir protokol ile başladığından emin ol
        let normalizedUrl = url.trim();
        if (!normalizedUrl.match(/^https?:\/\//i)) {
            normalizedUrl = 'http://' + normalizedUrl;
        }

        const parsedUrl = urlParse(normalizedUrl, true);

        // Hostname boşsa hata fırlat
        if (!parsedUrl.hostname || parsedUrl.hostname === '') {
            throw new Error('Invalid hostname');
        }

        const urlLength = url.length;
        const isLongUrl = urlLength > RISK_THRESHOLDS.MAX_URL_LENGTH;
        const isHttps = parsedUrl.protocol === 'https:';
        const hasAtSymbol = url.includes('@');
        const hasIpAddress = url.match(/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/) !== null;

        const subdomainParts = parsedUrl.hostname.split('.');
        const subdomainCount = subdomainParts.length > 2 ? subdomainParts.length - 2 : 0;
        const hasTooManySubdomains = subdomainCount > RISK_THRESHOLDS.MAX_SUBDOMAINS;

        return {
            url: url,
            hostname: parsedUrl.hostname,
            path: parsedUrl.pathname || '/',
            isHttps,
            hasAtSymbol,
            hasIpAddress,
            isLongUrl,
            hasTooManySubdomains,
            urlLength,
            subdomainCount,
        };
    } catch (error) {
        console.error('URL Parse Hatası:', error.message, 'URL:', url);
        // Fallback: Basit bir özellik seti döndür
        return {
            url: url,
            hostname: url.replace(/^https?:\/\//, '').split('/')[0] || 'unknown',
            path: '/',
            isHttps: url.startsWith('https://'),
            hasAtSymbol: url.includes('@'),
            hasIpAddress: url.match(/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/) !== null,
            isLongUrl: url.length > RISK_THRESHOLDS.MAX_URL_LENGTH,
            hasTooManySubdomains: false,
            urlLength: url.length,
            subdomainCount: 0,
        };
    }
}

/**
 * ALGORITHM CHECK - Kural tabanlı risk puanlaması
 * @param {object} features - extractFeatures'dan dönen özellik nesnesi.
 * @returns {object} - Algorithm check sonucu.
 */
function performAlgorithmCheck(features) {
    let totalScore = 0;
    const reasons = [];

    if (!features.isHttps) {
        totalScore += RISK_POINTS.NO_HTTPS;
        reasons.push('Güvensiz Protokol (HTTP kullanılmış).');
    }

    if (features.hasAtSymbol) {
        totalScore += RISK_POINTS.HAS_AT_SYMBOL;
        reasons.push('@ (At) işareti içeriyor (Kimlik bilgisi gizleme taktiği).');
    }

    if (features.hasIpAddress) {
        totalScore += RISK_POINTS.HAS_IP_ADDRESS;
        reasons.push('Alan adı yerine doğrudan IP adresi kullanılmış.');
    }

    if (features.isLongUrl) {
        totalScore += RISK_POINTS.IS_LONG_URL;
        reasons.push(`URL uzunluğu ${RISK_THRESHOLDS.MAX_URL_LENGTH} karakterden fazla.`);
    }

    if (features.hasTooManySubdomains) {
        totalScore += RISK_POINTS.HAS_TOO_MANY_SUBDOMAINS;
        reasons.push('Çok fazla alt alan adı (subdomain) içeriyor.');
    }

    const algorithmPassed = totalScore < 30;

    return {
        algorithmPassed,
        algorithmScore: totalScore,
        algorithmReasons: reasons
    };
}

/**
 * Ana analiz fonksiyonu - Hem AI hem de Algorithm kontrolü yapar
 * @param {string} url - Analiz edilecek URL.
 * @returns {object} - Tam analiz sonucu.
 */
function analyzeUrl(url) {
    const features = extractFeatures(url);

    // Algorithm Check (Kural Bazlı)
    const algorithmResult = performAlgorithmCheck(features);

    // AI Check (Pattern/Keyword Bazlı) - Artık path de dahil
    const aiResult = performAICheck(url, features.hostname, features.path);

    // Combined Score and Classification
    const combinedScore = algorithmResult.algorithmScore + aiResult.aiScore;
    const allReasons = [...algorithmResult.algorithmReasons, ...aiResult.aiReasons];

    let classification;
    let confidence;

    // Sınıflandırma: Sadece toplam puana göre değerlendirme
    if (combinedScore >= RISK_THRESHOLDS.PHISHING_SCORE_THRESHOLD) {
        classification = 'PHISHING';
        confidence = Math.min(95, 70 + (combinedScore - 50) * 0.5);
    } else if (combinedScore >= 35 || (!algorithmResult.algorithmPassed && !aiResult.aiPassed && combinedScore >= 40)) {
        classification = 'ŞÜPHELİ';
        confidence = Math.min(80, 50 + combinedScore * 0.5);
    } else if (combinedScore >= 20) {
        classification = 'ŞÜPHELİ';
        confidence = Math.min(70, 40 + combinedScore * 0.5);
    } else {
        classification = 'MEŞRU';
        confidence = Math.max(60, 95 - combinedScore * 2);
    }

    return {
        ...features,
        // Algorithm Check Results
        algorithmPassed: algorithmResult.algorithmPassed,
        algorithmScore: algorithmResult.algorithmScore,
        algorithmReasons: algorithmResult.algorithmReasons,
        // AI Check Results
        aiPassed: aiResult.aiPassed,
        aiScore: aiResult.aiScore,
        aiReasons: aiResult.aiReasons,
        // Combined Results
        score: combinedScore,
        classification,
        confidence: Math.round(confidence),
        reasons: allReasons,
        // Yeni: Analiz özeti
        riskLevel: combinedScore >= 50 ? 'YÜKSEK' : (combinedScore >= 30 ? 'ORTA' : 'DÜŞÜK'),
        checksPerformed: 15, // Toplam kontrol sayısı
    };
}

module.exports = {
    analyzeUrl,
};