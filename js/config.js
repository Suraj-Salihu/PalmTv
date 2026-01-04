// Palm TV - Configuration
// App configuration and constants

const AppConfig = {
    // App Info
    APP_NAME: 'Palm TV',
    APP_VERSION: '1.0.0',
    APP_ENV: 'development', // development, staging, production
    
    // API Configuration
    API_BASE_URL: 'https://api.palm.tv/v1',
    API_TIMEOUT: 30000, // 30 seconds
    
    // Feature Flags
    FEATURES: {
        ENABLE_PAYMENTS: true,
        ENABLE_CHAT: true,
        ENABLE_CALLS: true,
        ENABLE_DOWNLOADS: true,
        ENABLE_CREATOR_MODE: true,
        ENABLE_AI_RECOMMENDATIONS: false,
        ENABLE_DUBBING: false
    },
    
    // Payment Configuration
    PAYMENT: {
        DEFAULT_CURRENCY: 'NGN',
        MIN_TOPUP_AMOUNT: 100,
        MAX_TOPUP_AMOUNT: 1000000,
        MIN_WITHDRAWAL_AMOUNT: 1000,
        MAX_WITHDRAWAL_AMOUNT: 500000,
        PROVIDERS: ['paystack', 'flutterwave', 'stripe']
    },
    
    // Video Configuration
    VIDEO: {
        MAX_UPLOAD_SIZE: 1024 * 1024 * 1024, // 1GB
        ALLOWED_FORMATS: ['mp4', 'mov', 'avi', 'mkv', 'webm'],
        MAX_DURATION: 2 * 60 * 60, // 2 hours in seconds
        MIN_DURATION: 5, // 5 seconds
        DEFAULT_QUALITY: '720p',
        AVAILABLE_QUALITIES: ['360p', '480p', '720p', '1080p']
    },
    
    // Security Configuration
    SECURITY: {
        PIN_LENGTH: 4,
        MAX_PIN_ATTEMPTS: 3,
        PIN_LOCK_DURATION: 5 * 60 * 1000, // 5 minutes
        SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
        REQUIRE_PIN_FOR: ['purchase', 'withdrawal', 'settings_change']
    },
    
    // UI Configuration
    UI: {
        THEME: 'dark',
        PRIMARY_COLOR: '#3b82f6',
        SECONDARY_COLOR: '#8b5cf6',
        SUCCESS_COLOR: '#10b981',
        WARNING_COLOR: '#f59e0b',
        ERROR_COLOR: '#ef4444',
        
        // Animation
        ANIMATION_DURATION: 300,
        TRANSITION_DURATION: 200,
        
        // Layout
        MAX_CONTENT_WIDTH: '28rem', // 448px
        BORDER_RADIUS: {
            sm: '0.25rem',
            md: '0.5rem',
            lg: '0.75rem',
            xl: '1rem',
            '2xl': '1.5rem'
        }
    },
    
    // Localization
    LOCALE: {
        DEFAULT: 'en',
        SUPPORTED: ['en', 'fr', 'sw', 'yo', 'ig', 'ha'],
        CURRENCY_FORMATS: {
            NGN: {
                symbol: '₦',
                decimal: '.',
                thousand: ',',
                precision: 2
            },
            USD: {
                symbol: '$',
                decimal: '.',
                thousand: ',',
                precision: 2
            }
        }
    },
    
    // Cache Configuration
    CACHE: {
        ENABLED: true,
        DEFAULT_TTL: 5 * 60 * 1000, // 5 minutes
        USER_TTL: 24 * 60 * 60 * 1000, // 24 hours
        FEED_TTL: 10 * 60 * 1000, // 10 minutes
        VIDEO_TTL: 60 * 60 * 1000 // 1 hour
    },
    
    // Analytics Configuration
    ANALYTICS: {
        ENABLED: true,
        PROVIDER: 'mixpanel', // mixpanel, google-analytics, amplitude
        TRACK_EVENTS: [
            'page_view',
            'video_play',
            'video_pause',
            'video_complete',
            'content_purchase',
            'wallet_topup',
            'wallet_withdrawal',
            'user_signup',
            'user_login'
        ]
    },
    
    // Offline Configuration
    OFFLINE: {
        ENABLED: true,
        MAX_STORAGE: 1024 * 1024 * 1024, // 1GB
        DOWNLOAD_QUALITY: '720p',
        LICENSE_DURATION: 7 * 24 * 60 * 60 * 1000 // 7 days
    },
    
    // Notifications
    NOTIFICATIONS: {
        ENABLED: true,
        TYPES: {
            NEW_VIDEO: true,
            NEW_MESSAGE: true,
            PAYMENT_SUCCESS: true,
            PAYMENT_FAILED: true,
            WITHDRAWAL_PROCESSED: true,
            SYSTEM_UPDATE: true
        },
        PUSH_ENABLED: false
    },
    
    // Testing Configuration
    TESTING: {
        MOCK_API: true,
        LOG_LEVEL: 'debug', // debug, info, warn, error
        SKIP_SPLASH_SCREEN: false,
        AUTO_LOGIN: true
    },
    
    // Get configuration value with fallback
    get(key, defaultValue = null) {
        const keys = key.split('.');
        let value = this;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return defaultValue;
            }
        }
        
        return value;
    },
    
    // Set configuration value
    set(key, value) {
        const keys = key.split('.');
        let config = this;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const k = keys[i];
            if (!(k in config) || typeof config[k] !== 'object') {
                config[k] = {};
            }
            config = config[k];
        }
        
        config[keys[keys.length - 1]] = value;
    },
    
    // Check if feature is enabled
    isFeatureEnabled(feature) {
        return this.FEATURES[feature] === true;
    },
    
    // Get currency format
    getCurrencyFormat(currency = this.PAYMENT.DEFAULT_CURRENCY) {
        return this.LOCALE.CURRENCY_FORMATS[currency] || this.LOCALE.CURRENCY_FORMATS[this.PAYMENT.DEFAULT_CURRENCY];
    },
    
    // Format currency amount
    formatCurrency(amount, currency = this.PAYMENT.DEFAULT_CURRENCY) {
        const format = this.getCurrencyFormat(currency);
        const value = parseFloat(amount).toFixed(format.precision);
        const parts = value.split('.');
        
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, format.thousand);
        
        return `${format.symbol}${parts.join(format.decimal)}`;
    },
    
    // Get current environment
    getEnvironment() {
        return this.APP_ENV;
    },
    
    // Check if in development
    isDevelopment() {
        return this.APP_ENV === 'development';
    },
    
    // Check if in production
    isProduction() {
        return this.APP_ENV === 'production';
    },
    
    // Get API URL
    getApiUrl(endpoint = '') {
        const baseUrl = this.isDevelopment() && this.TESTING.MOCK_API ? '' : this.API_BASE_URL;
        return `${baseUrl}${endpoint}`;
    },
    
    // Get build info
    getBuildInfo() {
        return {
            name: this.APP_NAME,
            version: this.APP_VERSION,
            environment: this.APP_ENV,
            timestamp: new Date().toISOString(),
            features: Object.keys(this.FEATURES).filter(k => this.FEATURES[k])
        };
    }
};

// Make config available globally
window.AppConfig = AppConfig;

// Log build info in development
if (AppConfig.isDevelopment()) {
    console.log('Palm TV Config:', AppConfig.getBuildInfo());
}