// Palm TV - Wallet and Payment Management
// Handles wallet balance, transactions, and payment flows

class WalletManager {
    constructor() {
        this.transactions = [];
        this.paymentMethods = [];
        this.pendingWithdrawal = null;
        
        this.init();
    }
    
    async init() {
        await this.loadWalletData();
        this.setupEventListeners();
        this.renderWalletBalance();
        this.renderTransactions();
        this.renderPaymentMethods();
    }
    
    async loadWalletData() {
        // Mock API data
        this.transactions = [
            {
                id: "txn_001",
                type: "debit",
                amount: 150,
                description: "Content Purchase: The Last Journey",
                date: new Date('2024-01-15T14:32:00'),
                status: "completed",
                reference: "PAY-3A7B9C"
            },
            {
                id: "txn_002",
                type: "credit",
                amount: 5000,
                description: "Wallet Top-up via Paystack",
                date: new Date('2024-01-14T09:15:00'),
                status: "completed",
                reference: "TOPUP-8D4E7F"
            },
            {
                id: "txn_003",
                type: "debit",
                amount: 200,
                description: "Content Purchase: Midnight Dreams",
                date: new Date('2024-01-12T16:45:00'),
                status: "completed",
                reference: "PAY-2B5C9D"
            },
            {
                id: "txn_004",
                type: "debit",
                amount: 250,
                description: "Content Purchase: Echoes of Time",
                date: new Date('2024-01-10T11:20:00'),
                status: "completed",
                reference: "PAY-7E3A1F"
            }
        ];
        
        this.paymentMethods = [
            {
                id: "pay_001",
                type: "card",
                provider: "Paystack",
                lastFour: "4582",
                expiry: "12/25",
                isDefault: true
            },
            {
                id: "pay_002",
                type: "bank",
                provider: "Flutterwave",
                bankName: "GTBank",
                accountNumber: "0123456789"
            }
        ];
    }
    
    setupEventListeners() {
        // Top-up button
        const topUpBtn = document.getElementById('top-up-btn');
        if (topUpBtn) {
            topUpBtn.addEventListener('click', () => this.showTopUpModal());
        }
        
        // Withdraw button
        const withdrawBtn = document.getElementById('withdraw-btn');
        if (withdrawBtn) {
            withdrawBtn.addEventListener('click', () => this.initiateWithdrawal());
        }
        
        // Payment method selection
        document.addEventListener('click', (e) => {
            if (e.target.closest('.payment-method')) {
                const methodId = e.target.closest('.payment-method').dataset.id;
                this.selectPaymentMethod(methodId);
            }
        });
        
        // PIN submission for withdrawals
        const confirmWithdrawalBtn = document.getElementById('confirm-withdrawal');
        if (confirmWithdrawalBtn) {
            confirmWithdrawalBtn.addEventListener('click', () => this.processWithdrawal());
        }
        
        const cancelWithdrawalBtn = document.getElementById('cancel-withdrawal');
        if (cancelWithdrawalBtn) {
            cancelWithdrawalBtn.addEventListener('click', () => this.cancelWithdrawal());
        }
    }
    
    renderWalletBalance() {
        if (window.PalmTV) {
            const balance = window.PalmTV.userState.walletBalance;
            
            // Update all balance displays
            const balanceElements = document.querySelectorAll('.wallet-balance, .balance-amount');
            balanceElements.forEach(el => {
                el.textContent = `₦ ${balance.toLocaleString()}`;
            });
            
            // Update balance in top-up modal if open
            const modalBalance = document.getElementById('modal-balance');
            if (modalBalance) {
                modalBalance.textContent = `₦ ${balance.toLocaleString()}`;
            }
        }
    }
    
    renderTransactions() {
        const transactionsList = document.getElementById('transactions-list');
        if (!transactionsList) return;
        
        transactionsList.innerHTML = '';
        
        // Sort transactions by date (newest first)
        const sortedTransactions = [...this.transactions].sort((a, b) => b.date - a.date);
        
        sortedTransactions.forEach(txn => {
            const txnElement = this.createTransactionElement(txn);
            transactionsList.appendChild(txnElement);
        });
    }
    
    createTransactionElement(txn) {
        const element = document.createElement('div');
        element.className = 'transaction-item bg-slate-800 rounded-xl p-4 mb-3';
        
        const isCredit = txn.type === 'credit';
        const icon = isCredit ? 'fa-arrow-down text-green-400' : 'fa-arrow-up text-red-400';
        const amountClass = isCredit ? 'text-green-400' : 'text-red-400';
        const amountPrefix = isCredit ? '+' : '-';
        
        element.innerHTML = `
            <div class="flex justify-between items-center">
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-full ${isCredit ? 'bg-green-500/20' : 'bg-red-500/20'} flex items-center justify-center">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div>
                        <h4 class="font-medium">${txn.description}</h4>
                        <p class="text-slate-400 text-sm">${this.formatDate(txn.date)} • ${txn.reference}</p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="${amountClass} font-medium">${amountPrefix}₦${txn.amount.toLocaleString()}</p>
                    <p class="text-slate-400 text-sm">${txn.status}</p>
                </div>
            </div>
        `;
        
        return element;
    }
    
    renderPaymentMethods() {
        const methodsContainer = document.getElementById('payment-methods');
        if (!methodsContainer) return;
        
        methodsContainer.innerHTML = '';
        
        this.paymentMethods.forEach(method => {
            const methodElement = this.createPaymentMethodElement(method);
            methodsContainer.appendChild(methodElement);
        });
        
        // Add "Add Payment Method" button
        const addButton = document.createElement('div');
        addButton.className = 'payment-method bg-slate-800 rounded-xl p-4 flex items-center justify-center border-2 border-dashed border-slate-600 cursor-pointer hover:border-slate-500';
        addButton.innerHTML = `
            <div class="text-center">
                <i class="fas fa-plus text-slate-400 text-xl mb-2"></i>
                <p class="text-slate-400">Add Payment Method</p>
            </div>
        `;
        addButton.addEventListener('click', () => this.showAddPaymentMethodModal());
        methodsContainer.appendChild(addButton);
    }
    
    createPaymentMethodElement(method) {
        const element = document.createElement('div');
        element.className = 'payment-method bg-slate-800 rounded-xl p-4 cursor-pointer hover:bg-slate-700';
        element.dataset.id = method.id;
        
        let methodDetails = '';
        
        if (method.type === 'card') {
            methodDetails = `
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span class="text-blue-600 font-bold">${method.provider.charAt(0)}</span>
                    </div>
                    <div>
                        <h4 class="font-medium">${method.provider}</h4>
                        <p class="text-slate-400 text-sm">•••• ${method.lastFour} • Expires ${method.expiry}</p>
                    </div>
                </div>
            `;
        } else if (method.type === 'bank') {
            methodDetails = `
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <span class="text-green-600 font-bold">${method.provider.charAt(0)}</span>
                    </div>
                    <div>
                        <h4 class="font-medium">${method.provider}</h4>
                        <p class="text-slate-400 text-sm">${method.bankName} •••• ${method.accountNumber.slice(-4)}</p>
                    </div>
                </div>
            `;
        }
        
        element.innerHTML = methodDetails;
        return element;
    }
    
    showTopUpModal() {
        // Create or show top-up modal
        let modal = document.getElementById('topup-modal');
        
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'topup-modal';
            modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 hidden';
            modal.innerHTML = `
                <div class="bg-slate-800 rounded-2xl w-full max-w-sm p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-lg font-bold">Top Up Wallet</h3>
                        <button class="close-topup-modal text-slate-400 hover:text-white">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="mb-6">
                        <p class="text-slate-400 mb-2">Current Balance</p>
                        <p id="modal-balance" class="text-2xl font-bold">₦ ${window.PalmTV?.userState.walletBalance.toLocaleString() || '0'}</p>
                    </div>
                    
                    <div class="mb-6">
                        <p class="text-slate-400 mb-3">Select Amount</p>
                        <div class="grid grid-cols-3 gap-3">
                            <button class="amount-option py-3 bg-slate-700 hover:bg-slate-600 rounded-lg" data-amount="500">₦500</button>
                            <button class="amount-option py-3 bg-slate-700 hover:bg-slate-600 rounded-lg" data-amount="1000">₦1,000</button>
                            <button class="amount-option py-3 bg-slate-700 hover:bg-slate-600 rounded-lg" data-amount="2000">₦2,000</button>
                            <button class="amount-option py-3 bg-slate-700 hover:bg-slate-600 rounded-lg" data-amount="5000">₦5,000</button>
                            <button class="amount-option py-3 bg-slate-700 hover:bg-slate-600 rounded-lg" data-amount="10000">₦10,000</button>
                            <button class="amount-option py-3 bg-slate-700 hover:bg-slate-600 rounded-lg" data-amount="20000">₦20,000</button>
                        </div>
                    </div>
                    
                    <div class="mb-6">
                        <p class="text-slate-400 mb-3">Custom Amount</p>
                        <input type="number" id="custom-amount" placeholder="Enter amount" class="w-full bg-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <button id="proceed-to-payment" class="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium">
                        Proceed to Payment
                    </button>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Setup modal event listeners
            this.setupTopUpModalListeners(modal);
        }
        
        modal.classList.remove('hidden');
    }
    
    setupTopUpModalListeners(modal) {
        // Close button
        modal.querySelector('.close-topup-modal').addEventListener('click', () => {
            modal.classList.add('hidden');
        });
        
        // Amount options
        modal.querySelectorAll('.amount-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons
                modal.querySelectorAll('.amount-option').forEach(b => {
                    b.classList.remove('bg-blue-600', 'text-white');
                    b.classList.add('bg-slate-700', 'hover:bg-slate-600');
                });
                
                // Add active class to clicked button
                e.target.classList.remove('bg-slate-700', 'hover:bg-slate-600');
                e.target.classList.add('bg-blue-600', 'text-white');
                
                // Update custom amount input
                const amount = e.target.dataset.amount;
                modal.querySelector('#custom-amount').value = amount;
            });
        });
        
        // Custom amount input
        const customAmountInput = modal.querySelector('#custom-amount');
        customAmountInput.addEventListener('input', () => {
            // Remove active class from amount options
            modal.querySelectorAll('.amount-option').forEach(b => {
                b.classList.remove('bg-blue-600', 'text-white');
                b.classList.add('bg-slate-700', 'hover:bg-slate-600');
            });
        });
        
        // Proceed to payment
        modal.querySelector('#proceed-to-payment').addEventListener('click', () => {
            const amount = parseInt(customAmountInput.value) || 0;
            
            if (amount < 100) {
                window.PalmTV?.showToast('Minimum top-up amount is ₦100', 'error');
                return;
            }
            
            this.processTopUp(amount);
            modal.classList.add('hidden');
        });
    }
    
    async processTopUp(amount) {
        // Show loading
        window.PalmTV?.showToast('Processing payment...', 'info');
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Update wallet balance
        if (window.PalmTV) {
            window.PalmTV.userState.walletBalance += amount;
            window.PalmTV.saveUserState();
            
            // Add transaction record
            this.transactions.unshift({
                id: `txn_${Date.now()}`,
                type: "credit",
                amount: amount,
                description: "Wallet Top-up",
                date: new Date(),
                status: "completed",
                reference: `TOPUP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
            });
            
            // Update UI
            this.renderWalletBalance();
            this.renderTransactions();
            
            window.PalmTV.showToast(`Successfully topped up ₦${amount.toLocaleString()}`, 'success');
        }
    }
    
    initiateWithdrawal() {
        if (!window.PalmTV || window.PalmTV.userState.walletBalance < 1000) {
            window.PalmTV?.showToast('Minimum withdrawal amount is ₦1,000', 'error');
            return;
        }
        
        // Show withdrawal modal
        let modal = document.getElementById('withdrawal-modal');
        
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'withdrawal-modal';
            modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 hidden';
            modal.innerHTML = `
                <div class="bg-slate-800 rounded-2xl w-full max-w-sm p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-lg font-bold">Withdraw Funds</h3>
                        <button class="close-withdrawal-modal text-slate-400 hover:text-white">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="mb-6">
                        <p class="text-slate-400 mb-2">Available Balance</p>
                        <p class="text-2xl font-bold">₦ ${window.PalmTV?.userState.walletBalance.toLocaleString() || '0'}</p>
                    </div>
                    
                    <div class="mb-6">
                        <p class="text-slate-400 mb-3">Withdrawal Amount</p>
                        <input type="number" id="withdrawal-amount" placeholder="Enter amount" class="w-full bg-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" min="1000" max="${window.PalmTV?.userState.walletBalance || 0}">
                        <p class="text-slate-400 text-xs mt-2">Minimum: ₦1,000 • Maximum: ₦${window.PalmTV?.userState.walletBalance || 0}</p>
                    </div>
                    
                    <div class="mb-6">
                        <p class="text-slate-400 mb-3">Bank Account</p>
                        <select id="bank-account" class="w-full bg-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="001">GTBank •••• 7890 (Primary)</option>
                            <option value="002">Zenith Bank •••• 4567</option>
                        </select>
                    </div>
                    
                    <button id="confirm-withdrawal-amount" class="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium">
                        Continue
                    </button>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Setup event listeners
            modal.querySelector('.close-withdrawal-modal').addEventListener('click', () => {
                modal.classList.add('hidden');
            });
            
            modal.querySelector('#confirm-withdrawal-amount').addEventListener('click', () => {
                const amount = parseInt(modal.querySelector('#withdrawal-amount').value) || 0;
                
                if (amount < 1000) {
                    window.PalmTV?.showToast('Minimum withdrawal is ₦1,000', 'error');
                    return;
                }
                
                if (amount > (window.PalmTV?.userState.walletBalance || 0)) {
                    window.PalmTV?.showToast('Insufficient balance', 'error');
                    return;
                }
                
                this.pendingWithdrawal = {
                    amount: amount,
                    bankAccount: modal.querySelector('#bank-account').value
                };
                
                modal.classList.add('hidden');
                this.showWithdrawalPinModal();
            });
        }
        
        modal.classList.remove('hidden');
    }
    
    showWithdrawalPinModal() {
        const pinModal = document.getElementById('wallet-pin-modal');
        if (pinModal) {
            pinModal.classList.remove('hidden');
        }
    }
    
    processWithdrawal() {
        if (!this.pendingWithdrawal || !window.PalmTV) return;
        
        const { amount } = this.pendingWithdrawal;
        
        // Deduct from balance
        window.PalmTV.userState.walletBalance -= amount;
        window.PalmTV.saveUserState();
        
        // Add transaction record
        this.transactions.unshift({
            id: `txn_${Date.now()}`,
            type: "debit",
            amount: amount,
            description: "Withdrawal to Bank Account",
            date: new Date(),
            status: "processing",
            reference: `WTH-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
        });
        
        // Update UI
        this.renderWalletBalance();
        this.renderTransactions();
        
        // Hide PIN modal
        const pinModal = document.getElementById('wallet-pin-modal');
        if (pinModal) {
            pinModal.classList.add('hidden');
        }
        
        // Show success message
        window.PalmTV.showToast(`Withdrawal request of ₦${amount.toLocaleString()} submitted. Funds will arrive in 24 hours.`, 'success');
        
        this.pendingWithdrawal = null;
    }
    
    cancelWithdrawal() {
        this.pendingWithdrawal = null;
        const pinModal = document.getElementById('wallet-pin-modal');
        if (pinModal) {
            pinModal.classList.add('hidden');
        }
    }
    
    selectPaymentMethod(methodId) {
        // Highlight selected payment method
        document.querySelectorAll('.payment-method').forEach(method => {
            method.classList.remove('ring-2', 'ring-blue-500');
        });
        
        const selectedMethod = document.querySelector(`.payment-method[data-id="${methodId}"]`);
        if (selectedMethod) {
            selectedMethod.classList.add('ring-2', 'ring-blue-500');
        }
    }
    
    showAddPaymentMethodModal() {
        window.PalmTV?.showToast('Add payment method feature coming soon', 'info');
    }
    
    formatDate(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffMins < 1) {
            return 'Just now';
        } else if (diffMins < 60) {
            return `${diffMins} min ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hr ago`;
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
}

// Initialize wallet manager
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('wallet-page')) {
        window.WalletManager = new WalletManager();
    }
});