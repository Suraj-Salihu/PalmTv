// Palm TV - Main Application File
// Initializes the app and handles global functionality

class PalmTVApp {
    constructor() {
        this.currentPage = this.getCurrentPage();
        this.userState = {
            isLoggedIn: true,
            userId: 'user_12345',
            username: 'palm_user',
            pinSet: true,
            walletBalance: 12450,
            likedVideos: new Set(['3', '5']), // IDs of liked videos
            unlockedContent: new Set() // IDs of unlocked paid content
        };
        
        this.init();
    }
    
    init() {
        console.log('Palm TV App Initialized');
        this.loadUserState();
        this.setupGlobalEventListeners();
        this.updateUIForUserState();
        
        // Initialize page-specific functionality
        this.initializePage();
    }
    
    getCurrentPage() {
        const path = window.location.pathname;
        const page = path.split('/').pop() || 'index.html';
        return page;
    }
    
    initializePage() {
        switch(this.currentPage) {
            case 'index.html':
            case '':
            case '/':
                // Feed is initialized in feed.js
                console.log('Initializing Home Feed');
                break;
            case 'player.html':
                console.log('Initializing Player');
                // Player specific init
                break;
            case 'wallet.html':
                console.log('Initializing Wallet');
                // Wallet specific init
                break;
            case 'chat.html':
                console.log('Initializing Chat');
                // Chat specific init
                break;
            case 'creator.html':
                console.log('Initializing Creator Dashboard');
                // Creator dashboard specific init
                break;
        }
    }
    
    loadUserState() {
        // Try to load from localStorage
        const savedState = localStorage.getItem('palmTVUserState');
        if (savedState) {
            const parsed = JSON.parse(savedState);
            this.userState = {
                ...this.userState,
                ...parsed,
                likedVideos: new Set(parsed.likedVideos || []),
                unlockedContent: new Set(parsed.unlockedContent || [])
            };
        }
    }
    
    saveUserState() {
        const stateToSave = {
            ...this.userState,
            likedVideos: Array.from(this.userState.likedVideos),
            unlockedContent: Array.from(this.userState.unlockedContent)
        };
        localStorage.setItem('palmTVUserState', JSON.stringify(stateToSave));
    }
    
    setupGlobalEventListeners() {
        // Global logout/inactivity timer
        this.setupInactivityTimer();
        
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Escape key closes modals
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }
    
    setupInactivityTimer() {
        let inactivityTime = 0;
        const maxInactivity = 30 * 60 * 1000; // 30 minutes in milliseconds
        
        const resetTimer = () => {
            inactivityTime = 0;
        };
        
        const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
        activityEvents.forEach(event => {
            document.addEventListener(event, resetTimer);
        });
        
        setInterval(() => {
            inactivityTime += 1000;
            if (inactivityTime >= maxInactivity) {
                this.lockApp();
            }
        }, 1000);
    }
    
    lockApp() {
        // Show lock screen
        console.log('App locked due to inactivity');
        // In a real app, this would show a lock screen requiring PIN
    }
    
    closeAllModals() {
        const modals = document.querySelectorAll('.modal, [role="dialog"]');
        modals.forEach(modal => {
            modal.style.display = 'none';
            modal.classList.add('hidden');
        });
    }
    
    updateUIForUserState() {
        // Update wallet balance display
        const balanceElements = document.querySelectorAll('.wallet-balance, .balance-amount');
        balanceElements.forEach(el => {
            if (el) {
                el.textContent = `₦ ${this.userState.walletBalance.toLocaleString()}`;
            }
        });
        
        // Update like buttons
        this.updateLikeButtons();
    }
    
    updateLikeButtons() {
        // This would be called after loading state to update UI
        this.userState.likedVideos.forEach(videoId => {
            const likeBtn = document.querySelector(`.like-btn[data-id="${videoId}"]`);
            if (likeBtn) {
                const icon = likeBtn.querySelector('i');
                if (icon) {
                    icon.classList.remove('far');
                    icon.classList.add('fas', 'text-red-500');
                }
            }
        });
    }
    
    toggleLike(videoId) {
        if (this.userState.likedVideos.has(videoId)) {
            this.userState.likedVideos.delete(videoId);
        } else {
            this.userState.likedVideos.add(videoId);
        }
        this.saveUserState();
    }
    
    isContentUnlocked(contentId) {
        return this.userState.unlockedContent.has(contentId);
    }
    
    unlockContent(contentId, price) {
        if (this.userState.walletBalance >= price) {
            this.userState.walletBalance -= price;
            this.userState.unlockedContent.add(contentId);
            this.saveUserState();
            this.updateUIForUserState();
            return true;
        }
        return false;
    }
    
    // Navigation helper
    navigateTo(page) {
        window.location.href = page;
    }
    
    // Toast notification
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 px-4 py-3 rounded-lg z-50 transform transition-transform duration-300 translate-x-full ${
            type === 'success' ? 'bg-green-600' :
            type === 'error' ? 'bg-red-600' :
            type === 'warning' ? 'bg-yellow-600' :
            'bg-blue-600'
        }`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.PalmTV = new PalmTVApp();
});