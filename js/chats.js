// Palm TV - Chat and Messaging
// Handles chat UI, messaging, and real-time communication simulation

class ChatManager {
    constructor() {
        this.conversations = [];
        this.activeConversation = null;
        this.messages = new Map(); // conversationId -> messages array
        this.users = new Map(); // userId -> user data
        
        this.init();
    }
    
    async init() {
        await this.loadChatData();
        this.setupEventListeners();
        this.renderConversations();
        
        // Auto-select first conversation if on chat page
        if (this.conversations.length > 0 && !this.activeConversation) {
            this.selectConversation(this.conversations[0].id);
        }
    }
    
    async loadChatData() {
        // Mock data - in reality this would come from API
        this.users = new Map([
            ['user_incodreams', {
                id: 'user_incodreams',
                name: 'Incodreams',
                handle: '@incodreams',
                avatarColor: 'from-blue-500 to-indigo-600',
                isOnline: true,
                lastSeen: new Date()
            }],
            ['user_mindcarc', {
                id: 'user_mindcarc',
                name: 'mindcarc',
                handle: '@sine_retrees',
                avatarColor: 'from-purple-500 to-pink-500',
                isOnline: false,
                lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
            }],
            ['user_12thlon', {
                id: 'user_12thlon',
                name: '12th lon',
                handle: '@tird_eese',
                avatarColor: 'from-green-500 to-emerald-500',
                isOnline: true,
                lastSeen: new Date()
            }]
        ]);
        
        this.conversations = [
            {
                id: 'conv_001',
                userId: 'user_incodreams',
                lastMessage: 'Thanks for watching my latest video! What did you think?',
                lastMessageTime: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
                unreadCount: 0,
                isPinned: true
            },
            {
                id: 'conv_002',
                userId: 'user_mindcarc',
                lastMessage: 'Let\'s collaborate on a new project!',
                lastMessageTime: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
                unreadCount: 1,
                isPinned: false
            },
            {
                id: 'conv_003',
                userId: 'user_12thlon',
                lastMessage: 'The event starts at 7 PM. Don\'t be late!',
                lastMessageTime: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                unreadCount: 0,
                isPinned: false
            }
        ];
        
        // Load messages for each conversation
        this.messages.set('conv_001', [
            {
                id: 'msg_001',
                senderId: 'user_incodreams',
                content: 'Hey there! Thanks for watching my latest video! What did you think?',
                timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
                isRead: true
            },
            {
                id: 'msg_002',
                senderId: 'current_user',
                content: 'Absolutely loved it! The cinematography was incredible. How long did it take to shoot?',
                timestamp: new Date(Date.now() - 7 * 60 * 1000), // 7 minutes ago
                isRead: true
            },
            {
                id: 'msg_003',
                senderId: 'user_incodreams',
                content: 'Thanks! It took about 3 weeks of shooting and 2 months of post-production. The desert scenes were challenging!',
                timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
                isRead: true
            },
            {
                id: 'msg_004',
                senderId: 'user_incodreams',
                content: 'I\'m planning a behind-the-scenes video. Would you be interested in seeing that?',
                timestamp: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
                isRead: false
            }
        ]);
        
        this.messages.set('conv_002', [
            {
                id: 'msg_005',
                senderId: 'user_mindcarc',
                content: 'Hey! I saw your work on Palm TV. Really impressive!',
                timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
                isRead: true
            },
            {
                id: 'msg_006',
                senderId: 'current_user',
                content: 'Thank you! I\'m a big fan of your design work too.',
                timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000), // 23 hours ago
                isRead: true
            },
            {
                id: 'msg_007',
                senderId: 'user_mindcarc',
                content: 'Let\'s collaborate on a new project! I have an idea for a short film about digital art.',
                timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
                isRead: false
            }
        ]);
    }
    
    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('chat-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterConversations(e.target.value);
            });
        }
        
        // New message button
        const newMessageBtn = document.getElementById('new-message-btn');
        if (newMessageBtn) {
            newMessageBtn.addEventListener('click', () => this.showNewMessageModal());
        }
        
        // Message input and send
        const messageInput = document.getElementById('message-input');
        const sendButton = document.getElementById('send-message-btn');
        
        if (messageInput && sendButton) {
            // Send on button click
            sendButton.addEventListener('click', () => {
                this.sendMessage(messageInput.value);
                messageInput.value = '';
            });
            
            // Send on Enter key (but allow Shift+Enter for new line)
            messageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage(messageInput.value);
                    messageInput.value = '';
                }
            });
        }
        
        // Call buttons (voice and video)
        const voiceCallBtn = document.getElementById('voice-call-btn');
        const videoCallBtn = document.getElementById('video-call-btn');
        
        if (voiceCallBtn) {
            voiceCallBtn.addEventListener('click', () => this.initiateVoiceCall());
        }
        
        if (videoCallBtn) {
            videoCallBtn.addEventListener('click', () => this.initiateVideoCall());
        }
        
        // Back to inbox button
        const backToInboxBtn = document.getElementById('back-to-inbox');
        if (backToInboxBtn) {
            backToInboxBtn.addEventListener('click', () => this.showInbox());
        }
    }
    
    renderConversations(searchQuery = '') {
        const conversationsList = document.getElementById('conversations-list');
        if (!conversationsList) return;
        
        conversationsList.innerHTML = '';
        
        // Filter conversations if search query provided
        let filteredConversations = this.conversations;
        if (searchQuery) {
            filteredConversations = this.conversations.filter(conv => {
                const user = this.users.get(conv.userId);
                return user && (
                    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    user.handle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
                );
            });
        }
        
        // Sort by pinned first, then by last message time
        filteredConversations.sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            return b.lastMessageTime - a.lastMessageTime;
        });
        
        filteredConversations.forEach(conv => {
            const conversationElement = this.createConversationElement(conv);
            conversationsList.appendChild(conversationElement);
        });
        
        // If no conversations found
        if (filteredConversations.length === 0) {
            conversationsList.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-comment-slash text-4xl text-slate-600 mb-4"></i>
                    <p class="text-slate-400">No conversations found</p>
                </div>
            `;
        }
    }
    
    createConversationElement(conversation) {
        const user = this.users.get(conversation.userId);
        if (!user) return document.createElement('div');
        
        const element = document.createElement('div');
        element.className = 'conversation-item bg-slate-800 rounded-xl p-4 mb-2 cursor-pointer hover:bg-slate-700';
        element.dataset.conversationId = conversation.id;
        
        const lastMessageTime = this.formatMessageTime(conversation.lastMessageTime);
        const unreadBadge = conversation.unreadCount > 0 ? 
            `<span class="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">${conversation.unreadCount}</span>` : '';
        
        element.innerHTML = `
            <div class="flex items-center space-x-3">
                <div class="relative">
                    <div class="w-12 h-12 rounded-full bg-gradient-to-br ${user.avatarColor}"></div>
                    <div class="w-3 h-3 ${user.isOnline ? 'bg-green-500' : 'bg-slate-500'} rounded-full absolute bottom-0 right-0 border-2 border-slate-800"></div>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center">
                        <h3 class="font-bold truncate">${user.name}</h3>
                        <span class="text-slate-400 text-sm">${lastMessageTime}</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <p class="text-slate-400 text-sm truncate">${conversation.lastMessage}</p>
                        ${unreadBadge}
                    </div>
                </div>
            </div>
        `;
        
        // Add click event to select conversation
        element.addEventListener('click', () => {
            this.selectConversation(conversation.id);
        });
        
        return element;
    }
    
    selectConversation(conversationId) {
        this.activeConversation = conversationId;
        this.showChatDetail(conversationId);
        
        // Mark messages as read
        this.markConversationAsRead(conversationId);
    }
    
    showChatDetail(conversationId) {
        const conversation = this.conversations.find(c => c.id === conversationId);
        const user = conversation ? this.users.get(conversation.userId) : null;
        
        if (!conversation || !user) return;
        
        // Hide inbox, show chat detail
        const inbox = document.getElementById('chat-inbox');
        const chatDetail = document.getElementById('chat-detail');
        
        if (inbox) inbox.classList.add('hidden');
        if (chatDetail) chatDetail.classList.remove('hidden');
        
        // Update chat header
        this.updateChatHeader(user);
        
        // Render messages
        this.renderMessages(conversationId);
        
        // Scroll to bottom
        this.scrollToBottom();
    }
    
    updateChatHeader(user) {
        const chatHeaderName = document.getElementById('chat-header-name');
        const chatHeaderStatus = document.getElementById('chat-header-status');
        const chatHeaderAvatar = document.getElementById('chat-header-avatar');
        
        if (chatHeaderName) chatHeaderName.textContent = user.name;
        if (chatHeaderStatus) {
            chatHeaderStatus.textContent = user.isOnline ? 'Online' : 'Offline';
            chatHeaderStatus.className = user.isOnline ? 'text-green-400 text-xs' : 'text-slate-400 text-xs';
        }
        if (chatHeaderAvatar) {
            chatHeaderAvatar.className = `w-10 h-10 rounded-full bg-gradient-to-br ${user.avatarColor}`;
        }
    }
    
    renderMessages(conversationId) {
        const messagesContainer = document.getElementById('messages-container');
        if (!messagesContainer) return;
        
        const messages = this.messages.get(conversationId) || [];
        messagesContainer.innerHTML = '';
        
        messages.forEach(message => {
            const messageElement = this.createMessageElement(message);
            messagesContainer.appendChild(messageElement);
        });
        
        // If no messages
        if (messages.length === 0) {
            messagesContainer.innerHTML = `
                <div class="text-center py-8">
                    <p class="text-slate-400">No messages yet. Start the conversation!</p>
                </div>
            `;
        }
    }
    
    createMessageElement(message) {
        const element = document.createElement('div');
        const isCurrentUser = message.senderId === 'current_user';
        
        element.className = `message-item flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-4`;
        
        const time = this.formatMessageTime(message.timestamp);
        const bubbleClass = isCurrentUser ? 
            'bg-blue-600 rounded-2xl rounded-br-none' : 
            'bg-slate-700 rounded-2xl rounded-bl-none';
        
        element.innerHTML = `
            <div class="max-w-xs">
                <div class="${bubbleClass} p-4">
                    <p class="text-white">${this.escapeHtml(message.content)}</p>
                    <span class="${isCurrentUser ? 'text-blue-200' : 'text-slate-300'} text-xs mt-2 block">${time}</span>
                </div>
            </div>
        `;
        
        return element;
    }
    
    async sendMessage(content) {
        if (!content.trim() || !this.activeConversation) return;
        
        // Create new message
        const newMessage = {
            id: `msg_${Date.now()}`,
            senderId: 'current_user',
            content: content.trim(),
            timestamp: new Date(),
            isRead: false
        };
        
        // Add to messages
        const messages = this.messages.get(this.activeConversation) || [];
        messages.push(newMessage);
        this.messages.set(this.activeConversation, messages);
        
        // Update conversation last message
        const conversation = this.conversations.find(c => c.id === this.activeConversation);
        if (conversation) {
            conversation.lastMessage = content.trim();
            conversation.lastMessageTime = new Date();
        }
        
        // Update UI
        this.renderMessages(this.activeConversation);
        this.renderConversations();
        this.scrollToBottom();
        
        // Simulate reply after delay
        setTimeout(() => {
            this.simulateReply();
        }, 1000 + Math.random() * 2000);
    }
    
    simulateReply() {
        if (!this.activeConversation) return;
        
        const conversation = this.conversations.find(c => c.id === this.activeConversation);
        if (!conversation) return;
        
        const user = this.users.get(conversation.userId);
        if (!user) return;
        
        // Sample replies based on user
        const replies = {
            'user_incodreams': [
                "That's great to hear!",
                "I'm working on something new right now.",
                "Would you like to collaborate?",
                "Check out my latest video when you get a chance!"
            ],
            'user_mindcarc': [
                "I'm glad you like the idea!",
                "When are you available to discuss?",
                "I'll send you some concept art.",
                "Let's schedule a call this week."
            ],
            'user_12thlon': [
                "See you there!",
                "Don't forget to bring your camera.",
                "The weather looks perfect for it.",
                "I'll send you the location details."
            ]
        };
        
        const userReplies = replies[conversation.userId] || ["Thanks for your message!"];
        const randomReply = userReplies[Math.floor(Math.random() * userReplies.length)];
        
        const replyMessage = {
            id: `msg_${Date.now()}`,
            senderId: conversation.userId,
            content: randomReply,
            timestamp: new Date(),
            isRead: false
        };
        
        // Add reply to messages
        const messages = this.messages.get(this.activeConversation) || [];
        messages.push(replyMessage);
        this.messages.set(this.activeConversation, messages);
        
        // Update conversation
        conversation.lastMessage = randomReply;
        conversation.lastMessageTime = new Date();
        
        // Update UI
        this.renderMessages(this.activeConversation);
        this.renderConversations();
        this.scrollToBottom();
    }
    
    showInbox() {
        const inbox = document.getElementById('chat-inbox');
        const chatDetail = document.getElementById('chat-detail');
        
        if (inbox) inbox.classList.remove('hidden');
        if (chatDetail) chatDetail.classList.add('hidden');
        
        this.activeConversation = null;
        this.renderConversations();
    }
    
    filterConversations(query) {
        this.renderConversations(query);
    }
    
    showNewMessageModal() {
        window.PalmTV?.showToast('New message feature coming soon', 'info');
    }
    
    initiateVoiceCall() {
        if (!this.activeConversation) return;
        
        const conversation = this.conversations.find(c => c.id === this.activeConversation);
        const user = conversation ? this.users.get(conversation.userId) : null;
        
        if (user) {
            window.PalmTV?.showToast(`Calling ${user.name}...`, 'info');
            
            // Simulate call UI
            setTimeout(() => {
                this.showCallInterface('voice', user);
            }, 500);
        }
    }
    
    initiateVideoCall() {
        if (!this.activeConversation) return;
        
        const conversation = this.conversations.find(c => c.id === this.activeConversation);
        const user = conversation ? this.users.get(conversation.userId) : null;
        
        if (user) {
            window.PalmTV?.showToast(`Video calling ${user.name}...`, 'info');
            
            // Simulate call UI
            setTimeout(() => {
                this.showCallInterface('video', user);
            }, 500);
        }
    }
    
    showCallInterface(type, user) {
        // Create call interface modal
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4';
        modal.id = 'call-interface';
        
        const callType = type === 'voice' ? 'Voice Call' : 'Video Call';
        
        modal.innerHTML = `
            <div class="bg-slate-800 rounded-2xl w-full max-w-md p-6 text-center">
                <div class="mb-6">
                    <div class="w-24 h-24 rounded-full bg-gradient-to-br ${user.avatarColor} mx-auto mb-4"></div>
                    <h3 class="text-xl font-bold">${user.name}</h3>
                    <p class="text-slate-400">${callType}</p>
                    <p id="call-timer" class="text-slate-300 mt-2">00:00</p>
                </div>
                
                <div class="flex justify-center space-x-6 mb-6">
                    <button class="call-control mic-toggle w-14 h-14 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center">
                        <i class="fas fa-microphone text-xl"></i>
                    </button>
                    <button class="call-control end-call w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center">
                        <i class="fas fa-phone-slash text-xl"></i>
                    </button>
                    <button class="call-control video-toggle w-14 h-14 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center ${type === 'voice' ? 'hidden' : ''}">
                        <i class="fas fa-video text-xl"></i>
                    </button>
                </div>
                
                ${type === 'video' ? `
                    <div class="mt-4 p-4 bg-slate-900 rounded-lg">
                        <p class="text-slate-400 text-sm">Video call in progress...</p>
                    </div>
                ` : ''}
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Call controls
        let callStartTime = Date.now();
        let timerInterval = null;
        
        // Update call timer
        const updateTimer = () => {
            const elapsed = Math.floor((Date.now() - callStartTime) / 1000);
            const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const seconds = (elapsed % 60).toString().padStart(2, '0');
            document.getElementById('call-timer').textContent = `${minutes}:${seconds}`;
        };
        
        timerInterval = setInterval(updateTimer, 1000);
        
        // Setup event listeners
        modal.querySelector('.end-call').addEventListener('click', () => {
            clearInterval(timerInterval);
            document.body.removeChild(modal);
            window.PalmTV?.showToast('Call ended', 'info');
        });
        
        modal.querySelector('.mic-toggle').addEventListener('click', (e) => {
            const icon = e.target.querySelector('i') || e.target;
            if (icon.classList.contains('fa-microphone')) {
                icon.classList.remove('fa-microphone');
                icon.classList.add('fa-microphone-slash', 'text-red-400');
            } else {
                icon.classList.remove('fa-microphone-slash', 'text-red-400');
                icon.classList.add('fa-microphone');
            }
        });
        
        if (type === 'video') {
            modal.querySelector('.video-toggle').addEventListener('click', (e) => {
                const icon = e.target.querySelector('i') || e.target;
                if (icon.classList.contains('fa-video')) {
                    icon.classList.remove('fa-video');
                    icon.classList.add('fa-video-slash', 'text-red-400');
                } else {
                    icon.classList.remove('fa-video-slash', 'text-red-400');
                    icon.classList.add('fa-video');
                }
            });
        }
    }
    
    markConversationAsRead(conversationId) {
        const conversation = this.conversations.find(c => c.id === conversationId);
        if (conversation) {
            conversation.unreadCount = 0;
        }
        
        // Mark all messages as read
        const messages = this.messages.get(conversationId) || [];
        messages.forEach(msg => {
            msg.isRead = true;
        });
        
        this.renderConversations();
    }
    
    formatMessageTime(timestamp) {
        const now = new Date();
        const messageDate = new Date(timestamp);
        const diffMs = now - messageDate;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffMins < 1) {
            return 'Now';
        } else if (diffMins < 60) {
            return `${diffMins}m`;
        } else if (diffHours < 24) {
            return `${diffHours}h`;
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays}d`;
        } else {
            return messageDate.toLocaleDateString();
        }
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('messages-container');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize chat manager
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('chat-page') || document.getElementById('chat-inbox')) {
        window.ChatManager = new ChatManager();
    }
});