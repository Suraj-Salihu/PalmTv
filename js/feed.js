// Palm TV - Feed Management
// Handles feed rendering, tab switching, and content display

class FeedManager {
    constructor() {
        this.currentTab = 'movies';
        this.feedData = {
            shorts: [],
            movies: [],
            series: []
        };
        
        this.init();
    }
    
    async init() {
        await this.loadFeedData();
        this.setupTabListeners();
        this.renderFeed();
        this.setupLikeListeners();
        this.setupUnlockListeners();
    }
    
    async loadFeedData() {
        // Mock API call - in reality this would fetch from backend
        this.feedData = {
            shorts: [
                {
                    id: "1",
                    creator: "mindcarc",
                    handle: "@sine_retrees",
                    avatarColor: "from-purple-500 to-pink-500",
                    title: "New desutmechis",
                    thumbnailColor: "from-blue-400 to-cyan-400",
                    likes: 1700,
                    comments: 243,
                    views: 12400,
                    caption: "Exploring new design techniques for modern interfaces",
                    duration: "0:45",
                    isShort: true
                },
                {
                    id: "2",
                    creator: "12th lon",
                    handle: "@tird_eese",
                    avatarColor: "from-green-500 to-emerald-500",
                    title: "Weekend Vibes",
                    thumbnailColor: "from-orange-500 to-red-500",
                    likes: 2800,
                    comments: 417,
                    views: 28900,
                    caption: "Chilling with friends and creating memories #weekendvibes",
                    duration: "1:15",
                    isShort: true
                }
            ],
            movies: [
                {
                    id: "3",
                    creator: "Incodreams",
                    handle: "@incodreams",
                    avatarColor: "from-blue-500 to-indigo-600",
                    title: "The Last Journey",
                    thumbnailColor: "from-slate-700 to-slate-900",
                    likes: 18200,
                    comments: 2400,
                    views: 180900,
                    caption: "Epic adventure through uncharted territories. A story of hope and resilience.",
                    duration: "45:00",
                    price: 150,
                    locked: true,
                    category: "Action",
                    rating: "4.8"
                },
                {
                    id: "4",
                    creator: "himklotat",
                    handle: "@himklotat",
                    avatarColor: "from-amber-500 to-orange-500",
                    title: "Midnight Dreams",
                    thumbnailColor: "from-purple-700 to-violet-900",
                    likes: 9700,
                    comments: 1200,
                    views: 89500,
                    caption: "A cinematic experience about dreams and reality. 2 hours of pure visual storytelling.",
                    duration: "2:05:00",
                    price: 200,
                    locked: true,
                    category: "Drama",
                    rating: "4.6"
                }
            ],
            series: [
                {
                    id: "5",
                    creator: "SamWise",
                    handle: "@samwise_creates",
                    avatarColor: "from-teal-500 to-cyan-500",
                    title: "Echoes of Time",
                    thumbnailColor: "from-rose-700 to-pink-900",
                    likes: 24500,
                    comments: 3100,
                    views: 210300,
                    caption: "Time travel has never been depicted like this before. Mind-bending sequences.",
                    duration: "38:00",
                    price: 250,
                    locked: true,
                    episodes: 8,
                    season: 2
                },
                {
                    id: "6",
                    creator: "Wallnn",
                    handle: "@wallnn_prod",
                    avatarColor: "from-red-500 to-pink-600",
                    title: "Digital Revolution S2",
                    thumbnailColor: "from-cyan-500 to-blue-600",
                    likes: 32100,
                    comments: 4700,
                    views: 305800,
                    caption: "Season 2 continues the story of tech pioneers changing the world",
                    duration: "52:00",
                    price: 300,
                    locked: true,
                    episodes: 10,
                    season: 2
                }
            ]
        };
    }
    
    setupTabListeners() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const tab = e.target.id.replace('tab-', '');
                this.switchTab(tab);
            });
        });
    }
    
    switchTab(tab) {
        this.currentTab = tab;
        
        // Update tab UI
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('tab-active', 'text-white', 'bg-blue-600');
            btn.classList.add('bg-slate-800', 'text-slate-300');
        });
        
        const activeTab = document.getElementById(`tab-${tab}`);
        if (activeTab) {
            activeTab.classList.add('tab-active', 'text-white', 'bg-blue-600');
            activeTab.classList.remove('bg-slate-800', 'text-slate-300');
        }
        
        // Render new feed
        this.renderFeed();
    }
    
    renderFeed() {
        const feedContainer = document.getElementById('feed-container');
        if (!feedContainer) return;
        
        feedContainer.innerHTML = '';
        const items = this.feedData[this.currentTab];
        
        items.forEach(item => {
            const feedItem = this.createFeedItem(item);
            feedContainer.appendChild(feedItem);
        });
    }
    
    createFeedItem(item) {
        const isLocked = item.locked && !window.PalmTV?.isContentUnlocked(item.id);
        const isLiked = window.PalmTV?.userState.likedVideos.has(item.id);
        
        const itemElement = document.createElement('div');
        itemElement.className = 'feed-item bg-slate-800 rounded-2xl overflow-hidden card-hover mb-6';
        itemElement.dataset.id = item.id;
        
        itemElement.innerHTML = `
            <div class="p-4">
                <div class="flex items-start justify-between">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br ${item.avatarColor}"></div>
                        <div>
                            <h4 class="font-semibold">${item.creator}</h4>
                            <p class="text-slate-400 text-sm">${item.handle}</p>
                        </div>
                    </div>
                    <button class="text-slate-400 hover:text-white more-options" data-id="${item.id}">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                </div>
                
                <div class="mt-4 relative">
                    <div class="h-48 rounded-xl bg-gradient-to-br ${item.thumbnailColor} flex items-center justify-center relative overflow-hidden">
                        ${isLocked ? `
                            <div class="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <div class="text-center">
                                    <div class="w-14 h-14 bg-slate-800/80 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <i class="fas fa-lock text-xl"></i>
                                    </div>
                                    <p class="font-semibold">Premium Content</p>
                                    <p class="text-sm text-slate-300 mt-1">Unlock for ₦${item.price}</p>
                                </div>
                            </div>
                        ` : ''}
                        <div class="w-16 h-16 rounded-full bg-black/40 flex items-center justify-center">
                            <i class="fas fa-play text-2xl"></i>
                        </div>
                        
                        ${item.duration ? `
                            <div class="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                ${item.duration}
                            </div>
                        ` : ''}
                    </div>
                    
                    ${isLocked ? `
                        <button class="unlock-btn absolute bottom-4 right-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 rounded-lg font-medium text-sm flex items-center space-x-2" data-id="${item.id}" data-price="${item.price}">
                            <i class="fas fa-unlock-alt"></i>
                            <span>Unlock</span>
                        </button>
                    ` : ''}
                </div>
                
                <div class="mt-4">
                    <h3 class="font-bold text-lg mb-2">${item.title}</h3>
                    <p class="text-slate-300 text-sm mb-4">${item.caption}</p>
                    
                    ${item.category ? `
                        <div class="flex flex-wrap gap-2 mb-4">
                            <span class="px-2 py-1 bg-slate-700 rounded text-xs">${item.category}</span>
                            ${item.rating ? `<span class="px-2 py-1 bg-amber-500/20 text-amber-400 rounded text-xs">⭐ ${item.rating}</span>` : ''}
                        </div>
                    ` : ''}
                    
                    <div class="flex justify-between text-slate-400">
                        <div class="flex items-center space-x-4">
                            <button class="like-btn flex items-center space-x-2 hover:text-red-400" data-id="${item.id}">
                                <i class="${isLiked ? 'fas text-red-500' : 'far'} fa-heart"></i>
                                <span>${this.formatCount(item.likes)}</span>
                            </button>
                            <button class="comment-btn flex items-center space-x-2 hover:text-blue-400" data-id="${item.id}">
                                <i class="far fa-comment"></i>
                                <span>${this.formatCount(item.comments)}</span>
                            </button>
                            <button class="share-btn flex items-center space-x-2 hover:text-green-400" data-id="${item.id}">
                                <i class="fas fa-share-alt"></i>
                            </button>
                        </div>
                        <div class="flex items-center space-x-1">
                            <i class="far fa-eye"></i>
                            <span>${this.formatCount(item.views)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        return itemElement;
    }
    
    setupLikeListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.like-btn')) {
                const likeBtn = e.target.closest('.like-btn');
                const videoId = likeBtn.dataset.id;
                this.handleLike(videoId, likeBtn);
            }
        });
    }
    
    setupUnlockListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.unlock-btn')) {
                const unlockBtn = e.target.closest('.unlock-btn');
                const contentId = unlockBtn.dataset.id;
                const price = parseInt(unlockBtn.dataset.price);
                this.initiateUnlock(contentId, price);
            }
        });
    }
    
    handleLike(videoId, likeBtn) {
        const icon = likeBtn.querySelector('i');
        const countSpan = likeBtn.querySelector('span');
        
        if (window.PalmTV) {
            window.PalmTV.toggleLike(videoId);
            const isLiked = window.PalmTV.userState.likedVideos.has(videoId);
            
            if (isLiked) {
                icon.classList.remove('far');
                icon.classList.add('fas', 'text-red-500');
                // Update count
                const currentCount = this.parseCount(countSpan.textContent);
                countSpan.textContent = this.formatCount(currentCount + 1);
                
                window.PalmTV.showToast('Added to liked videos', 'success');
            } else {
                icon.classList.remove('fas', 'text-red-500');
                icon.classList.add('far');
                // Update count
                const currentCount = this.parseCount(countSpan.textContent);
                countSpan.textContent = this.formatCount(Math.max(0, currentCount - 1));
            }
        }
    }
    
    initiateUnlock(contentId, price) {
        if (!window.PalmTV) return;
        
        // Show PIN modal
        const pinModal = document.getElementById('pin-modal');
        if (pinModal) {
            pinModal.classList.remove('hidden');
            
            // Set up PIN submission
            const submitPinBtn = document.getElementById('submit-pin');
            const closePinBtn = document.getElementById('close-pin-modal');
            
            const handleSubmit = () => {
                // Mock PIN validation
                const pinDigits = document.querySelectorAll('.pin-digit');
                const pin = Array.from(pinDigits).map(d => d.textContent).join('');
                
                if (pin.length === 4) {
                    // Process payment
                    const success = window.PalmTV.unlockContent(contentId, price);
                    
                    if (success) {
                        pinModal.classList.add('hidden');
                        window.PalmTV.showToast(`Content unlocked! ₦${price} deducted`, 'success');
                        
                        // Update UI
                        this.updateItemUnlockState(contentId);
                    } else {
                        window.PalmTV.showToast('Insufficient balance', 'error');
                    }
                } else {
                    window.PalmTV.showToast('Please enter 4-digit PIN', 'error');
                }
            };
            
            const handleClose = () => {
                pinModal.classList.add('hidden');
                submitPinBtn.removeEventListener('click', handleSubmit);
                closePinBtn.removeEventListener('click', handleClose);
            };
            
            submitPinBtn.addEventListener('click', handleSubmit);
            closePinBtn.addEventListener('click', handleClose);
        }
    }
    
    updateItemUnlockState(contentId) {
        const itemElement = document.querySelector(`.feed-item[data-id="${contentId}"]`);
        if (itemElement) {
            // Remove lock overlay
            const lockOverlay = itemElement.querySelector('.absolute.bg-black\\/60');
            const unlockBtn = itemElement.querySelector('.unlock-btn');
            
            if (lockOverlay) lockOverlay.remove();
            if (unlockBtn) unlockBtn.remove();
        }
    }
    
    formatCount(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }
    
    parseCount(str) {
        if (str.includes('M')) {
            return parseFloat(str) * 1000000;
        } else if (str.includes('K')) {
            return parseFloat(str) * 1000;
        }
        return parseInt(str) || 0;
    }
}

// Initialize feed manager
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('feed-container')) {
        window.FeedManager = new FeedManager();
    }
});