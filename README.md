README.md
markdown
# Palm TV - Entertainment & Social Platform Frontend

![Palm TV Banner](https://via.placeholder.com/1200x400/0f172a/3b82f6?text=Palm+TV+%E2%80%94+Watch.+Connect.+Earn.)

A mobile-first web frontend for Africa's leading digital entertainment and community hub. Combining streaming, social features, creator monetization, and secure microtransactions.

**Live Demo:** [Coming Soon]

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![ES6](https://img.shields.io/badge/JavaScript-ES6+-yellow)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38b2ac)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Screens](#screens)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

Palm TV is a complete frontend implementation for an all-in-one entertainment platform targeting the African market. This project delivers a production-ready, mobile-first web application that mimics native app behavior with smooth transitions, gesture support, and comprehensive user flows.

The frontend implements all core features from the Palm TV master document including content discovery, pay-per-view unlocking, wallet management, chat functionality, and creator monetization tools.

## ✨ Features

### 🎥 Content & Streaming
- **Smart Feed**: Shorts, Movies, and Series tabs with auto-play previews
- **Video Player**: Fullscreen player with gesture controls and paywall integration
- **Content Discovery**: Personalized feed with like, comment, and share functionality
- **Offline Viewing**: Watch later and downloads UI with storage management

### 💳 Wallet & Payments
- **Virtual Wallet**: Balance display with transaction history
- **Secure Transactions**: PIN-protected purchases and withdrawals
- **Payment Integration**: Support for Paystack, Flutterwave (UI placeholders)
- **Ledger System**: Double-entry transaction tracking

### 👥 Social & Communication
- **Chat Interface**: Real-time messaging with presence indicators
- **Voice/Video Calls**: WebRTC-ready UI with call controls
- **Creator Channels**: Profile pages with content tabs and analytics
- **Community Features**: Comments, tagging, and sharing

### 🛠️ Creator Tools
- **Dashboard**: Analytics for views, earnings, and subscribers
- **Content Management**: Upload and monetization controls
- **Revenue Tracking**: Payout summaries and transaction history

### 🔒 Security
- **PIN Protection**: 4-6 digit PIN for sensitive actions
- **Auto Lock**: Session timeout and inactivity protection
- **Secure Flows**: Encrypted PIN storage simulation
- **Compliance**: GDPR/NDPR privacy-ready UI

## 📱 Screens

| Home Feed | Video Player | Wallet |
|-----------|--------------|--------|
| ![Home](https://via.placeholder.com/300x600/1e293b/ffffff?text=Home+Feed) | ![Player](https://via.placeholder.com/300x600/1e293b/ffffff?text=Video+Player) | ![Wallet](https://via.placeholder.com/300x600/1e293b/ffffff?text=Wallet) |

| Chat | Creator Dashboard | Channel |
|------|-------------------|---------|
| ![Chat](https://via.placeholder.com/300x600/1e293b/ffffff?text=Chat) | ![Dashboard](https://via.placeholder.com/300x600/1e293b/ffffff?text=Dashboard) | ![Channel](https://via.placeholder.com/300x600/1e293b/ffffff?text=Channel) |

## 🛠️ Tech Stack

**Frontend:**
- **HTML5**: Semantic markup and structure
- **Tailwind CSS**: Utility-first styling via CDN
- **Vanilla JavaScript (ES6+)**: No frameworks, no build tools
- **Font Awesome**: Icon library via CDN
- **Google Fonts**: Inter font family

**Key Libraries:**
- None! This project intentionally avoids frameworks to demonstrate pure browser capabilities

**Design Principles:**
- Mobile-first responsive design
- Dark theme by default
- App-like feel with fixed navigation
- Touch-friendly interactions
- Accessibility (WCAG 2.1 compliant)

## 🚀 Quick Start

### Prerequisites
- A modern web browser (Chrome 90+, Firefox 88+, Safari 14+)
- Local web server (for development)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/palm-tv-frontend.git
   cd palm-tv-frontend
Serve the files
Using Python:

bash
# Python 3
python -m http.server 8000
Using Node.js:

bash
npx serve .
Or simply open index.html directly in your browser (some features may be limited due to CORS).

Open in browser
Navigate to http://localhost:8000 (or your chosen port)

Development Setup
No build tools or package managers required! The project uses CDN-hosted resources:

Tailwind CSS: https://cdn.tailwindcss.com

Font Awesome: https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css

Google Fonts: https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap

📁 Project Structure
text
palm-tv-frontend/
├── index.html                 # Home feed (main entry point)
├── player.html               # Video player page
├── channel.html              # Creator channel page
├── wallet.html               # Wallet and payments page
├── chat.html                 # Chat and calls page
├── creator.html              # Creator dashboard page
│
├── js/                       # JavaScript modules
│   ├── app.js               # Main application logic
│   ├── feed.js              # Feed management
│   ├── player.js            # Video player controls
│   ├── wallet.js            # Wallet and payments
│   ├── chat.js              # Chat functionality
│   ├── pin.js               # PIN security management
│   ├── api.js               # Mock API service
│   ├── utils.js             # Utility functions
│   └── config.js            # App configuration
│
└── README.md                # This file
🔌 API Integration
This frontend is designed to connect to a backend API with the following endpoints:

Authentication
POST /auth/login - User login

POST /auth/register - User registration

POST /auth/verify-pin - PIN verification

Content
GET /feed/home - Get feed items

GET /videos/:id - Get video details

POST /videos/unlock - Unlock paid content

POST /feed/like - Like/unlike content

Wallet
GET /wallet/balance - Get wallet balance

GET /wallet/transactions - Get transaction history

POST /wallet/topup - Top up wallet

POST /wallet/withdraw - Withdraw funds

Chat
GET /chat/conversations - Get conversations

GET /chat/messages/:id - Get messages

POST /chat/send - Send message

Mock API
The project includes a fully functional mock API (js/api.js) that simulates all backend responses for development and demonstration.

🏗️ Development
Adding New Features
Create HTML page (if needed)

Use the mobile container pattern: <div class="mobile-container md:max-w-md md:mx-auto">

Include consistent header and bottom navigation

Add JavaScript module

javascript
// js/new-feature.js
class NewFeature {
    constructor() {
        this.init();
    }
    
    init() {
        // Initialize feature
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('feature-container')) {
        window.NewFeature = new NewFeature();
    }
});
Update navigation

Add link to bottom nav in all HTML files

Update active state based on current page

Styling Guidelines
Use Tailwind utility classes exclusively

Follow the dark theme color palette:

Background: #0f172a (slate-900)

Cards: #1e293b (slate-800)

Text: #f8fafc (slate-50) for primary, #cbd5e1 (slate-300) for secondary

Accent: #3b82f6 (blue-500)

JavaScript Patterns
Use ES6+ classes for organization

Store state in window.PalmTV global object

Use event delegation for dynamic elements

Implement proper error handling

Add loading states for async operations

Testing
Since this is a frontend-only prototype:

Manual testing on different screen sizes

Browser developer tools for debugging

Console logs for tracking state changes

Network tab for API request simulation

🚢 Deployment
Static Hosting
Deploy to any static hosting service:

Netlify:

bash
# Connect your repository to Netlify
# Set build command to: (none)
# Set publish directory to: ./
Vercel:

bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
GitHub Pages:

Push to main branch

Go to Repository Settings → Pages

Select branch: main, folder: / (root)

Save

Production Considerations
CDN Hosting: Replace CDN URLs with self-hosted versions for reliability

API Configuration: Update js/config.js with production API endpoints

Analytics: Add analytics tracking code

PWA: Add service worker for offline capability

Security Headers: Configure appropriate CSP headers

Environment Variables
Update js/config.js for different environments:

javascript
const AppConfig = {
    APP_ENV: 'production', // development, staging, production
    API_BASE_URL: 'https://api.palm.tv/v1',
    // ... other config
};
🤝 Contributing
We welcome contributions! Please follow these steps:

Fork the repository

Create a feature branch

bash
git checkout -b feature/amazing-feature
Commit your changes

bash
git commit -m 'Add some amazing feature'
Push to the branch

bash
git push origin feature/amazing-feature
Open a Pull Request

Development Workflow
Create an issue describing the feature/bug

Assign the issue to yourself

Work on the feature branch

Test thoroughly across browsers

Submit PR with clear description

Code Standards
HTML: Semantic markup, proper accessibility attributes

CSS: Tailwind classes only, no custom CSS files

JavaScript: ES6+, descriptive variable names, JSDoc comments

Commits: Conventional commits format

Performance: Optimize images, minimize render-blocking resources

📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

📞 Support
Issues: GitHub Issues

Documentation: Master Document (included in project)

Email: support@palm.tv

🙏 Acknowledgments
Design inspired by modern streaming platforms

Tailwind CSS for the excellent utility framework

Font Awesome for the comprehensive icon set

All contributors and testers

Palm TV - Watch. Connect. Earn. For Africa and beyond.

Built with ❤️ for the future of African digital entertainment.

text

---

## Additional Repository Files

### LICENSE (MIT License)
```text
MIT License

Copyright (c) 2024 Palm TV

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
.gitignore
gitignore
# Dependencies
node_modules/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
*.pid
*.seed
*.pid.lock

# Coverage directory
coverage/

# Build output
dist/
build/
out/

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS files
.DS_Store
Thumbs.db

# Temporary files
tmp/
temp/

# Custom
*.log
.cache/
CONTRIBUTING.md
markdown
# Contributing to Palm TV Frontend

Thank you for considering contributing to Palm TV! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful and inclusive. Harassment and exclusionary behavior are not acceptable.

## How Can I Contribute?

### Reporting Bugs
1. Check if the bug has already been reported
2. Use the bug report template
3. Include steps to reproduce, expected behavior, and actual behavior

### Suggesting Enhancements
1. Check if the enhancement has already been suggested
2. Use the feature request template
3. Explain why this enhancement would be useful

### Pull Requests
1. Fork the repository
2. Create a branch from `main`
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Development Setup

### Local Development
1. Clone the repository
2. Serve with a local web server
3. No build step required!

### Coding Standards

#### HTML
- Use semantic elements
- Include proper ARIA attributes
- Follow accessibility guidelines

#### CSS
- Use Tailwind classes only
- No custom CSS files
- Follow the design system colors

#### JavaScript
- Use ES6+ features
- Add JSDoc comments for public methods
- Handle errors gracefully
- Use descriptive variable names

### Testing
- Test on multiple screen sizes
- Test in different browsers
- Check accessibility
- Verify all user flows

## Commit Messages

Use conventional commits format:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test changes
- `chore:` Maintenance tasks

Example: `feat: add dark mode toggle`

## Review Process
1. PRs are reviewed within 48 hours
2. Two approvals required for merge
3. All tests must pass
4. Code must follow standards

Thank you for contributing to Palm TV! 🎉
