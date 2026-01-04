// Palm TV - Video Player Management
// Handles video playback, controls, and paywall flow

class VideoPlayer {
    constructor() {
        this.videoElement = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.isFullscreen = false;
        this.controlsVisible = true;
        this.controlsTimeout = null;
        
        this.init();
    }
    
    init() {
        this.setupVideoElement();
        this.setupControls();
        this.setupEventListeners();
        this.hideControlsAfterDelay();
    }
    
    setupVideoElement() {
        this.videoElement = document.getElementById('video-player');
        if (!this.videoElement) {
            // Create placeholder if no video element exists
            this.videoElement = document.createElement('div');
            this.videoElement.id = 'video-player';
            this.videoElement.className = 'w-full h-full bg-black';
            
            const playerContainer = document.querySelector('.player-container');
            if (playerContainer) {
                playerContainer.prepend(this.videoElement);
            }
        }
    }
    
    setupControls() {
        // Play/Pause button
        const playPauseBtn = document.getElementById('play-pause-btn');
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        
        // Fullscreen button
        const fullscreenBtn = document.getElementById('fullscreen-btn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        }
        
        // Seek bar
        const seekBar = document.getElementById('seek-bar');
        if (seekBar) {
            seekBar.addEventListener('input', (e) => this.seekTo(e.target.value));
        }
        
        // Volume control
        const volumeBtn = document.getElementById('volume-btn');
        if (volumeBtn) {
            volumeBtn.addEventListener('click', () => this.toggleMute());
        }
        
        // Skip buttons
        const skipBackBtn = document.getElementById('skip-back-btn');
        const skipForwardBtn = document.getElementById('skip-forward-btn');
        
        if (skipBackBtn) {
            skipBackBtn.addEventListener('click', () => this.skip(-10));
        }
        
        if (skipForwardBtn) {
            skipForwardBtn.addEventListener('click', () => this.skip(10));
        }
    }
    
    setupEventListeners() {
        // Show controls on interaction
        const playerArea = document.querySelector('.player-container');
        if (playerArea) {
            playerArea.addEventListener('mousemove', () => this.showControls());
            playerArea.addEventListener('touchstart', () => this.showControls());
            
            // Double tap for play/pause
            let lastTap = 0;
            playerArea.addEventListener('touchend', (e) => {
                const currentTime = new Date().getTime();
                const tapLength = currentTime - lastTap;
                
                if (tapLength < 500 && tapLength > 0) {
                    this.togglePlayPause();
                    e.preventDefault();
                }
                lastTap = currentTime;
            });
        }
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch(e.key) {
                case ' ':
                case 'k':
                    this.togglePlayPause();
                    e.preventDefault();
                    break;
                case 'f':
                    this.toggleFullscreen();
                    e.preventDefault();
                    break;
                case 'm':
                    this.toggleMute();
                    e.preventDefault();
                    break;
                case 'ArrowLeft':
                    this.skip(-5);
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                    this.skip(5);
                    e.preventDefault();
                    break;
                case 'ArrowUp':
                    this.adjustVolume(0.1);
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                    this.adjustVolume(-0.1);
                    e.preventDefault();
                    break;
            }
        });
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
        this.showControls();
    }
    
    play() {
        this.isPlaying = true;
        const playIcon = document.querySelector('#play-pause-btn i');
        if (playIcon) {
            playIcon.classList.remove('fa-play');
            playIcon.classList.add('fa-pause');
        }
        
        // In a real implementation, this would play actual video
        console.log('Video playing');
        
        // Simulate time updates
        this.startTimeUpdates();
    }
    
    pause() {
        this.isPlaying = false;
        const playIcon = document.querySelector('#play-pause-btn i');
        if (playIcon) {
            playIcon.classList.remove('fa-pause');
            playIcon.classList.add('fa-play');
        }
        
        console.log('Video paused');
        this.stopTimeUpdates();
    }
    
    startTimeUpdates() {
        // Simulate time progression
        this.timeUpdateInterval = setInterval(() => {
            if (this.isPlaying) {
                this.currentTime += 1;
                this.updateSeekBar();
                this.updateTimeDisplay();
                
                // Auto-hide controls after delay
                this.hideControlsAfterDelay();
            }
        }, 1000);
    }
    
    stopTimeUpdates() {
        if (this.timeUpdateInterval) {
            clearInterval(this.timeUpdateInterval);
        }
    }
    
    updateSeekBar() {
        const seekBar = document.getElementById('seek-bar');
        const progress = document.getElementById('seek-progress');
        
        if (seekBar && this.duration > 0) {
            const percentage = (this.currentTime / this.duration) * 100;
            seekBar.value = percentage;
            
            if (progress) {
                progress.style.width = `${percentage}%`;
            }
        }
    }
    
    updateTimeDisplay() {
        const currentTimeEl = document.getElementById('current-time');
        const durationEl = document.getElementById('duration');
        
        if (currentTimeEl) {
            currentTimeEl.textContent = this.formatTime(this.currentTime);
        }
        
        if (durationEl && this.duration > 0) {
            durationEl.textContent = this.formatTime(this.duration);
        }
    }
    
    seekTo(percentage) {
        this.currentTime = (percentage / 100) * this.duration;
        this.updateSeekBar();
        this.updateTimeDisplay();
        this.showControls();
    }
    
    skip(seconds) {
        this.currentTime = Math.max(0, Math.min(this.duration, this.currentTime + seconds));
        this.updateSeekBar();
        this.updateTimeDisplay();
        this.showControls();
    }
    
    toggleMute() {
        const volumeIcon = document.querySelector('#volume-btn i');
        if (volumeIcon) {
            const isMuted = volumeIcon.classList.contains('fa-volume-mute');
            volumeIcon.classList.toggle('fa-volume-mute', !isMuted);
            volumeIcon.classList.toggle('fa-volume-up', isMuted);
        }
        this.showControls();
    }
    
    adjustVolume(delta) {
        // Volume adjustment logic
        this.showControls();
    }
    
    toggleFullscreen() {
        this.isFullscreen = !this.isFullscreen;
        const fullscreenIcon = document.querySelector('#fullscreen-btn i');
        
        if (fullscreenIcon) {
            if (this.isFullscreen) {
                fullscreenIcon.classList.remove('fa-expand');
                fullscreenIcon.classList.add('fa-compress');
                
                const playerContainer = document.querySelector('.player-container');
                if (playerContainer) {
                    playerContainer.classList.add('fixed', 'inset-0', 'z-50');
                    document.body.style.overflow = 'hidden';
                }
            } else {
                fullscreenIcon.classList.remove('fa-compress');
                fullscreenIcon.classList.add('fa-expand');
                
                const playerContainer = document.querySelector('.player-container');
                if (playerContainer) {
                    playerContainer.classList.remove('fixed', 'inset-0', 'z-50');
                    document.body.style.overflow = '';
                }
            }
        }
        this.showControls();
    }
    
    showControls() {
        const controls = document.querySelector('.player-controls');
        if (controls) {
            controls.classList.remove('opacity-0');
            controls.classList.add('opacity-100');
        }
        
        // Clear existing timeout
        if (this.controlsTimeout) {
            clearTimeout(this.controlsTimeout);
        }
        
        // Set new timeout
        this.controlsTimeout = setTimeout(() => {
            this.hideControls();
        }, 3000);
    }
    
    hideControls() {
        if (this.isPlaying) {
            const controls = document.querySelector('.player-controls');
            if (controls) {
                controls.classList.remove('opacity-100');
                controls.classList.add('opacity-0');
            }
        }
    }
    
    hideControlsAfterDelay() {
        if (this.controlsTimeout) {
            clearTimeout(this.controlsTimeout);
        }
        
        this.controlsTimeout = setTimeout(() => {
            this.hideControls();
        }, 3000);
    }
    
    formatTime(seconds) {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hrs > 0) {
            return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        }
    }
    
    loadVideo(videoData) {
        // Set video metadata
        this.duration = this.parseDuration(videoData.duration);
        this.currentTime = 0;
        
        // Update UI
        this.updateSeekBar();
        this.updateTimeDisplay();
        
        // Update video info
        this.updateVideoInfo(videoData);
    }
    
    parseDuration(durationStr) {
        // Parse "HH:MM:SS" or "MM:SS" format
        const parts = durationStr.split(':').map(Number);
        
        if (parts.length === 3) {
            return parts[0] * 3600 + parts[1] * 60 + parts[2];
        } else if (parts.length === 2) {
            return parts[0] * 60 + parts[1];
        }
        return 0;
    }
    
    updateVideoInfo(videoData) {
        // Update video title, creator, etc.
        const titleEl = document.getElementById('video-title');
        const creatorEl = document.getElementById('video-creator');
        const descriptionEl = document.getElementById('video-description');
        
        if (titleEl) titleEl.textContent = videoData.title;
        if (creatorEl) creatorEl.textContent = `By ${videoData.creator}`;
        if (descriptionEl) descriptionEl.textContent = videoData.caption;
    }
    
    // Paywall unlock flow
    initPaywallUnlock(price) {
        const paywallModal = document.getElementById('paywall-modal');
        if (paywallModal) {
            paywallModal.classList.remove('hidden');
            
            // Update price display
            const priceEl = document.getElementById('paywall-price');
            if (priceEl) {
                priceEl.textContent = `₦${price}`;
            }
            
            // Setup unlock button
            const unlockBtn = document.getElementById('paywall-unlock-btn');
            if (unlockBtn) {
                unlockBtn.onclick = () => {
                    this.processUnlock(price);
                };
            }
        }
    }
    
    processUnlock(price) {
        if (window.PalmTV) {
            // Check if content is already unlocked
            const videoId = this.getCurrentVideoId();
            
            if (window.PalmTV.isContentUnlocked(videoId)) {
                this.hidePaywall();
                return;
            }
            
            // Show PIN modal
            const pinModal = document.getElementById('pin-modal');
            if (pinModal) {
                pinModal.classList.remove('hidden');
                
                // Setup PIN submission
                const submitPin = () => {
                    // Mock PIN validation
                    const success = window.PalmTV.unlockContent(videoId, price);
                    
                    if (success) {
                        pinModal.classList.add('hidden');
                        this.hidePaywall();
                        window.PalmTV.showToast(`Content unlocked! ₦${price} deducted`, 'success');
                    } else {
                        window.PalmTV.showToast('Unlock failed. Please try again.', 'error');
                    }
                };
                
                document.getElementById('submit-pin').onclick = submitPin;
            }
        }
    }
    
    hidePaywall() {
        const paywallModal = document.getElementById('paywall-modal');
        if (paywallModal) {
            paywallModal.classList.add('hidden');
        }
    }
    
    getCurrentVideoId() {
        // Get video ID from URL or data attribute
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id') || '3';
    }
}

// Initialize player
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.player-container')) {
        window.VideoPlayer = new VideoPlayer();
        
        // Load sample video data
        setTimeout(() => {
            const sampleVideo = {
                id: "3",
                title: "The Last Journey",
                creator: "Incodreams",
                duration: "45:00",
                caption: "Epic adventure through uncharted territories. A story of hope and resilience in the face of overwhelming odds.",
                price: 150
            };
            
            window.VideoPlayer.loadVideo(sampleVideo);
            
            // Check if paywall should be shown
            if (window.PalmTV && !window.PalmTV.isContentUnlocked(sampleVideo.id)) {
                window.VideoPlayer.initPaywallUnlock(sampleVideo.price);
            }
        }, 500);
    }
});