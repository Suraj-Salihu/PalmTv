// Palm TV - PIN Security Management
// Handles PIN input, validation, and security flows

class PinManager {
    constructor() {
        this.currentPin = '';
        this.maxPinLength = 4;
        this.pinAttempts = 0;
        this.maxPinAttempts = 3;
        this.isPinSet = false;
        this.pinLockedUntil = null;
        
        this.init();
    }
    
    init() {
        this.loadPinState();
        this.setupPinEventListeners();
        this.setupPinModals();
        this.checkPinLock();
    }
    
    loadPinState() {
        // Load PIN state from localStorage
        const savedPinState = localStorage.getItem('palmTVPinState');
        if (savedPinState) {
            const state = JSON.parse(savedPinState);
            this.isPinSet = state.isPinSet || false;
            this.pinAttempts = state.pinAttempts || 0;
            this.pinLockedUntil = state.pinLockedUntil ? new Date(state.pinLockedUntil) : null;
        }
        
        // If app just installed, simulate PIN is set (for demo)
        if (!savedPinState) {
            this.isPinSet = true;
            this.savePinState();
        }
    }
    
    savePinState() {
        const state = {
            isPinSet: this.isPinSet,
            pinAttempts: this.pinAttempts,
            pinLockedUntil: this.pinLockedUntil
        };
        localStorage.setItem('palmTVPinState', JSON.stringify(state));
    }
    
    setupPinEventListeners() {
        // Global PIN digit buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('.digit-btn') || e.target.closest('.digit-btn')) {
                const button = e.target.matches('.digit-btn') ? e.target : e.target.closest('.digit-btn');
                this.addDigit(button.textContent);
            }
            
            if (e.target.matches('#pin-backspace') || e.target.closest('#pin-backspace')) {
                this.removeDigit();
            }
            
            if (e.target.matches('#pin-backspace-wallet') || e.target.closest('#pin-backspace-wallet')) {
                this.removeDigit('wallet');
            }
        });
        
        // PIN submission buttons
        const submitPinBtn = document.getElementById('submit-pin');
        if (submitPinBtn) {
            submitPinBtn.addEventListener('click', () => this.validatePin());
        }
        
        const submitPinWalletBtn = document.getElementById('submit-pin-wallet');
        if (submitPinWalletBtn) {
            submitPinWalletBtn.addEventListener('click', () => this.validatePin('wallet'));
        }
        
        // PIN modal close buttons
        const closePinBtns = document.querySelectorAll('.close-pin-modal, [data-close-pin]');
        closePinBtns.forEach(btn => {
            btn.addEventListener('click', () => this.closePinModal());
        });
        
        // Forgot PIN flow
        const forgotPinBtn = document.getElementById('forgot-pin-btn');
        if (forgotPinBtn) {
            forgotPinBtn.addEventListener('click', () => this.initiateForgotPinFlow());
        }
        
        // Change PIN flow
        const changePinBtn = document.getElementById('change-pin-btn');
        if (changePinBtn) {
            changePinBtn.addEventListener('click', () => this.initiateChangePinFlow());
        }
    }
    
    setupPinModals() {
        // Create PIN modal if it doesn't exist
        if (!document.getElementById('pin-modal')) {
            this.createPinModal();
        }
        
        // Create wallet PIN modal if needed
        if (!document.getElementById('wallet-pin-modal') && document.getElementById('wallet-page')) {
            this.createWalletPinModal();
        }
        
        // Create setup PIN modal if needed
        if (!document.getElementById('setup-pin-modal')) {
            this.createSetupPinModal();
        }
    }
    
    createPinModal() {
        const modal = document.createElement('div');
        modal.id = 'pin-modal';
        modal.className = 'fixed inset-0 z-50 hidden flex items-center justify-center bg-black/80 p-4';
        modal.innerHTML = `
            <div class="bg-slate-800 rounded-2xl w-full max-w-sm p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-bold">Enter PIN</h3>
                    <button class="close-pin-modal text-slate-400 hover:text-white">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="text-center mb-2">
                    <p class="text-slate-300">Enter your 4-digit PIN to continue</p>
                    <p id="pin-context" class="text-sm text-slate-400 mt-1">Unlock content</p>
                </div>
                
                <div class="flex justify-center space-x-3 my-8">
                    ${Array.from({length: 4}, (_, i) => `
                        <div class="pin-digit w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center text-xl font-bold"></div>
                    `).join('')}
                </div>
                
                <div class="grid grid-cols-3 gap-3">
                    ${[1,2,3,4,5,6,7,8,9].map(num => `
                        <button class="digit-btn h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-xl font-medium">${num}</button>
                    `).join('')}
                    <button class="h-14 rounded-xl bg-slate-800 hover:bg-slate-700">
                        <i class="fas fa-fingerprint"></i>
                    </button>
                    <button class="digit-btn h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-xl font-medium">0</button>
                    <button id="pin-backspace" class="h-14 rounded-xl bg-slate-800 hover:bg-slate-700">
                        <i class="fas fa-backspace"></i>
                    </button>
                </div>
                
                <div class="mt-6 flex justify-between text-sm">
                    <button id="forgot-pin-btn" class="text-slate-400 hover:text-blue-400">
                        <i class="fas fa-question-circle mr-1"></i> Forgot PIN?
                    </button>
                    <button id="submit-pin" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium">
                        Continue
                    </button>
                </div>
                
                <div id="pin-error" class="mt-4 text-red-400 text-sm hidden"></div>
                <div id="pin-attempts" class="mt-2 text-slate-400 text-sm hidden">
                    Attempts remaining: <span id="attempts-count">3</span>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    createWalletPinModal() {
        const modal = document.createElement('div');
        modal.id = 'wallet-pin-modal';
        modal.className = 'fixed inset-0 z-50 hidden flex items-center justify-center bg-black/80 p-4';
        modal.innerHTML = `
            <div class="bg-slate-800 rounded-2xl w-full max-w-sm p-6">
                <div class="text-center mb-6">
                    <div class="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-lock text-blue-400 text-2xl"></i>
                    </div>
                    <h3 class="text-xl font-bold mb-2">Confirm Withdrawal</h3>
                    <p id="wallet-pin-context" class="text-slate-300">Enter your PIN to withdraw</p>
                </div>
                
                <div class="flex justify-center space-x-3 my-6">
                    ${Array.from({length: 4}, (_, i) => `
                        <div class="wallet-pin-digit w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center text-xl font-bold"></div>
                    `).join('')}
                </div>
                
                <div class="grid grid-cols-3 gap-3">
                    ${[1,2,3,4,5,6,7,8,9].map(num => `
                        <button class="digit-btn h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-xl font-medium">${num}</button>
                    `).join('')}
                    <button class="h-14 rounded-xl bg-slate-800 hover:bg-slate-700">
                        <i class="fas fa-fingerprint"></i>
                    </button>
                    <button class="digit-btn h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-xl font-medium">0</button>
                    <button id="pin-backspace-wallet" class="h-14 rounded-xl bg-slate-800 hover:bg-slate-700">
                        <i class="fas fa-backspace"></i>
                    </button>
                </div>
                
                <div class="mt-6 flex justify-between">
                    <button id="cancel-withdrawal" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg">
                        Cancel
                    </button>
                    <button id="submit-pin-wallet" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium">
                        Confirm
                    </button>
                </div>
                
                <div id="wallet-pin-error" class="mt-4 text-red-400 text-sm hidden"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    createSetupPinModal() {
        const modal = document.createElement('div');
        modal.id = 'setup-pin-modal';
        modal.className = 'fixed inset-0 z-50 hidden flex items-center justify-center bg-black/80 p-4';
        modal.innerHTML = `
            <div class="bg-slate-800 rounded-2xl w-full max-w-sm p-6">
                <div class="text-center mb-6">
                    <div class="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-key text-blue-400 text-2xl"></i>
                    </div>
                    <h3 id="setup-pin-title" class="text-xl font-bold mb-2">Set Up PIN</h3>
                    <p id="setup-pin-subtitle" class="text-slate-300">Create a 4-digit PIN for secure transactions</p>
                </div>
                
                <div class="flex justify-center space-x-3 my-6">
                    ${Array.from({length: 4}, (_, i) => `
                        <div class="setup-pin-digit w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center text-xl font-bold"></div>
                    `).join('')}
                </div>
                
                <div class="grid grid-cols-3 gap-3">
                    ${[1,2,3,4,5,6,7,8,9].map(num => `
                        <button class="setup-digit-btn h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-xl font-medium">${num}</button>
                    `).join('')}
                    <button class="h-14 rounded-xl bg-slate-800 hover:bg-slate-700">
                        <i class="fas fa-fingerprint"></i>
                    </button>
                    <button class="setup-digit-btn h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-xl font-medium">0</button>
                    <button id="setup-pin-backspace" class="h-14 rounded-xl bg-slate-800 hover:bg-slate-700">
                        <i class="fas fa-backspace"></i>
                    </button>
                </div>
                
                <div class="mt-6 flex justify-between">
                    <button id="cancel-setup-pin" class="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg">
                        Cancel
                    </button>
                    <button id="submit-setup-pin" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium" disabled>
                        Continue
                    </button>
                </div>
                
                <div id="setup-pin-error" class="mt-4 text-red-400 text-sm hidden"></div>
                <div id="setup-pin-hint" class="mt-2 text-slate-400 text-sm">
                    PIN should be 4 digits, not sequential or repeating
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    addDigit(digit) {
        if (this.currentPin.length < this.maxPinLength) {
            this.currentPin += digit;
            this.updatePinDisplay();
            
            // Auto-submit if PIN is complete
            if (this.currentPin.length === this.maxPinLength) {
                // Small delay for UX
                setTimeout(() => {
                    if (document.getElementById('pin-modal')?.classList.contains('hidden') === false) {
                        this.validatePin();
                    } else if (document.getElementById('wallet-pin-modal')?.classList.contains('hidden') === false) {
                        this.validatePin('wallet');
                    } else if (document.getElementById('setup-pin-modal')?.classList.contains('hidden') === false) {
                        this.validateSetupPin();
                    }
                }, 200);
            }
        }
    }
    
    removeDigit(context = 'default') {
        if (this.currentPin.length > 0) {
            this.currentPin = this.currentPin.slice(0, -1);
            this.updatePinDisplay(context);
        }
    }
    
    updatePinDisplay(context = 'default') {
        let digitElements;
        
        switch(context) {
            case 'wallet':
                digitElements = document.querySelectorAll('.wallet-pin-digit');
                break;
            case 'setup':
                digitElements = document.querySelectorAll('.setup-pin-digit');
                break;
            default:
                digitElements = document.querySelectorAll('.pin-digit');
        }
        
        digitElements.forEach((digitEl, index) => {
            if (index < this.currentPin.length) {
                digitEl.textContent = '•';
                digitEl.classList.add('text-blue-400');
            } else {
                digitEl.textContent = '';
                digitEl.classList.remove('text-blue-400');
            }
        });
        
        // Enable/disable submit button for setup
        if (context === 'setup') {
            const submitBtn = document.getElementById('submit-setup-pin');
            if (submitBtn) {
                submitBtn.disabled = this.currentPin.length !== this.maxPinLength;
            }
        }
    }
    
    validatePin(context = 'default') {
        if (this.currentPin.length !== this.maxPinLength) {
            this.showPinError('Please enter 4-digit PIN', context);
            return false;
        }
        
        // Check if PIN is locked
        if (this.isPinLocked()) {
            const remainingTime = this.getRemainingLockTime();
            this.showPinError(`PIN locked. Try again in ${remainingTime}`, context);
            return false;
        }
        
        // Mock PIN validation - in real app, this would verify against stored hash
        const isValid = this.verifyPin(this.currentPin);
        
        if (isValid) {
            // Successful validation
            this.pinAttempts = 0;
            this.savePinState();
            this.closePinModal();
            this.onPinSuccess(context);
            return true;
        } else {
            // Failed validation
            this.pinAttempts++;
            this.savePinState();
            
            const attemptsLeft = this.maxPinAttempts - this.pinAttempts;
            
            if (attemptsLeft > 0) {
                this.showPinError(`Incorrect PIN. ${attemptsLeft} attempt${attemptsLeft > 1 ? 's' : ''} remaining.`, context);
            } else {
                // Lock PIN
                this.lockPin();
                const remainingTime = this.getRemainingLockTime();
                this.showPinError(`Too many attempts. PIN locked for ${remainingTime}.`, context);
            }
            
            this.currentPin = '';
            this.updatePinDisplay(context);
            return false;
        }
    }
    
    validateSetupPin() {
        if (this.currentPin.length !== this.maxPinLength) {
            this.showSetupPinError('Please enter 4-digit PIN');
            return false;
        }
        
        // Validate PIN strength
        if (!this.isPinStrong(this.currentPin)) {
            this.showSetupPinError('PIN is too weak. Avoid sequences or repeating digits.');
            return false;
        }
        
        // For demo, accept any 4-digit PIN
        this.setPin(this.currentPin);
        
        // Close modal and show success
        const modal = document.getElementById('setup-pin-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        
        window.PalmTV?.showToast('PIN set successfully!', 'success');
        
        this.currentPin = '';
        this.updatePinDisplay('setup');
        
        return true;
    }
    
    verifyPin(pin) {
        // Mock verification - in real app, compare with hashed PIN
        // For demo purposes, accept "1234" as valid PIN
        return pin === '1234';
    }
    
    setPin(pin) {
        // In real app, hash and store securely
        this.isPinSet = true;
        this.savePinState();
    }
    
    isPinStrong(pin) {
        // Check for weak patterns
        const repeating = /^(\d)\1{3}$/.test(pin); // All same digit
        const sequentialAsc = /^0123|1234|2345|3456|4567|5678|6789$/.test(pin);
        const sequentialDesc = /^9876|8765|7654|6543|5432|4321|3210$/.test(pin);
        
        return !(repeating || sequentialAsc || sequentialDesc);
    }
    
    showPinModal(context = 'Unlock content') {
        const modal = document.getElementById('pin-modal');
        if (modal) {
            // Update context
            const contextEl = document.getElementById('pin-context');
            if (contextEl) {
                contextEl.textContent = context;
            }
            
            // Reset
            this.currentPin = '';
            this.updatePinDisplay();
            
            // Hide any errors
            this.hidePinError();
            
            // Show modal
            modal.classList.remove('hidden');
        }
    }
    
    showWalletPinModal(amount) {
        const modal = document.getElementById('wallet-pin-modal');
        if (modal) {
            // Update context
            const contextEl = document.getElementById('wallet-pin-context');
            if (contextEl && amount) {
                contextEl.textContent = `Enter your PIN to withdraw ₦${amount.toLocaleString()}`;
            }
            
            // Reset
            this.currentPin = '';
            this.updatePinDisplay('wallet');
            
            // Hide any errors
            const errorEl = document.getElementById('wallet-pin-error');
            if (errorEl) {
                errorEl.classList.add('hidden');
            }
            
            // Show modal
            modal.classList.remove('hidden');
        }
    }
    
    showSetupPinModal() {
        const modal = document.getElementById('setup-pin-modal');
        if (modal) {
            // Reset
            this.currentPin = '';
            this.updatePinDisplay('setup');
            
            // Hide any errors
            this.hideSetupPinError();
            
            // Show modal
            modal.classList.remove('hidden');
        }
    }
    
    closePinModal() {
        const modals = ['pin-modal', 'wallet-pin-modal', 'setup-pin-modal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.add('hidden');
            }
        });
        
        this.currentPin = '';
        this.updatePinDisplay();
        this.updatePinDisplay('wallet');
        this.updatePinDisplay('setup');
        this.hidePinError();
        this.hideWalletPinError();
        this.hideSetupPinError();
    }
    
    showPinError(message, context = 'default') {
        let errorEl;
        
        switch(context) {
            case 'wallet':
                errorEl = document.getElementById('wallet-pin-error');
                break;
            case 'setup':
                errorEl = document.getElementById('setup-pin-error');
                break;
            default:
                errorEl = document.getElementById('pin-error');
        }
        
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
            
            // Also show attempts remaining for default context
            if (context === 'default') {
                const attemptsEl = document.getElementById('pin-attempts');
                const attemptsCountEl = document.getElementById('attempts-count');
                if (attemptsEl && attemptsCountEl) {
                    const attemptsLeft = this.maxPinAttempts - this.pinAttempts;
                    attemptsCountEl.textContent = attemptsLeft;
                    attemptsEl.classList.remove('hidden');
                }
            }
        }
    }
    
    hidePinError() {
        const errorEls = ['pin-error', 'wallet-pin-error', 'setup-pin-error', 'pin-attempts'];
        errorEls.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.classList.add('hidden');
            }
        });
    }
    
    showSetupPinError(message) {
        const errorEl = document.getElementById('setup-pin-error');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        }
    }
    
    hideSetupPinError() {
        const errorEl = document.getElementById('setup-pin-error');
        if (errorEl) {
            errorEl.classList.add('hidden');
        }
    }
    
    hideWalletPinError() {
        const errorEl = document.getElementById('wallet-pin-error');
        if (errorEl) {
            errorEl.classList.add('hidden');
        }
    }
    
    onPinSuccess(context) {
        // This would trigger the action that required PIN
        window.PalmTV?.showToast('PIN verified successfully', 'success');
        
        // Trigger any pending actions
        switch(context) {
            case 'wallet':
                // Complete wallet withdrawal
                if (window.WalletManager && window.WalletManager.pendingWithdrawal) {
                    window.WalletManager.processWithdrawal();
                }
                break;
            default:
                // Content unlock or other action
                if (window.FeedManager && window.FeedManager.pendingUnlock) {
                    // Handle content unlock
                }
        }
    }
    
    lockPin() {
        // Lock PIN for 5 minutes
        this.pinLockedUntil = new Date(Date.now() + 5 * 60 * 1000);
        this.pinAttempts = this.maxPinAttempts;
        this.savePinState();
    }
    
    isPinLocked() {
        if (!this.pinLockedUntil) return false;
        return new Date() < this.pinLockedUntil;
    }
    
    getRemainingLockTime() {
        if (!this.pinLockedUntil) return '0s';
        
        const remainingMs = this.pinLockedUntil - new Date();
        const minutes = Math.floor(remainingMs / (1000 * 60));
        const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);
        
        return `${minutes}m ${seconds}s`;
    }
    
    checkPinLock() {
        if (this.isPinLocked()) {
            const remainingTime = this.getRemainingLockTime();
            console.log(`PIN is locked. Time remaining: ${remainingTime}`);
        }
    }
    
    initiateForgotPinFlow() {
        this.closePinModal();
        
        // Show forgot PIN flow
        window.PalmTV?.showToast('Forgot PIN flow would start here', 'info');
        
        // In real app, this would:
        // 1. Verify identity (email/phone OTP)
        // 2. Allow PIN reset
        // 3. Possibly require additional KYC for high-risk accounts
    }
    
    initiateChangePinFlow() {
        this.showSetupPinModal();
        
        // Update modal for change PIN
        const titleEl = document.getElementById('setup-pin-title');
        const subtitleEl = document.getElementById('setup-pin-subtitle');
        
        if (titleEl) titleEl.textContent = 'Change PIN';
        if (subtitleEl) subtitleEl.textContent = 'Enter new 4-digit PIN';
    }
    
    // Utility method to require PIN for sensitive actions
    requirePin(action, context = '') {
        return new Promise((resolve, reject) => {
            if (!this.isPinSet) {
                // PIN not set, ask to set one
                this.showSetupPinModal();
                
                // Setup success callback
                const originalOnSuccess = this.onPinSuccess;
                this.onPinSuccess = () => {
                    this.onPinSuccess = originalOnSuccess;
                    resolve(true);
                };
                
                return;
            }
            
            if (this.isPinLocked()) {
                const remainingTime = this.getRemainingLockTime();
                window.PalmTV?.showToast(`PIN locked. Try again in ${remainingTime}`, 'error');
                reject(new Error('PIN locked'));
                return;
            }
            
            // Show PIN modal
            this.showPinModal(context);
            
            // Setup success callback
            const originalOnSuccess = this.onPinSuccess;
            this.onPinSuccess = () => {
                this.onPinSuccess = originalOnSuccess;
                resolve(true);
            };
        });
    }
}

// Initialize PIN manager
document.addEventListener('DOMContentLoaded', () => {
    window.PinManager = new PinManager();
});