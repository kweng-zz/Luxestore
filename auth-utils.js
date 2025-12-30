// Authentication Utilities - Shared across all pages
// Handles user login state, dropdown menu, and logout functionality

class AuthManager {
    constructor() {
        this.apiBaseUrl = 'http://localhost:3000';
        this.userBtn = document.getElementById('user');
        this.userDropdown = document.getElementById('userDropdown');
        this.authContent = document.getElementById('authContent');
        this.init();
    }

    init() {
        this.handleOAuthCallback();
        // Check authentication status on page load
        this.updateAuthUI();
        
        // Toggle dropdown on user button click
        if (this.userBtn) {
            this.userBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown();
            });
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.relative')) {
                this.closeDropdown();
            }
        });

        // Close dropdown when clicking on a menu item
        if (this.authContent) {
            this.authContent.addEventListener('click', (e) => {
                if (e.target.closest('a') || e.target.closest('button')) {
                    this.closeDropdown();
                }
            });
        }
    }


    // NEW: Handle the Google Redirect automatically
    handleOAuthCallback() {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('access_token');
        const user = params.get('user');

        if (token && user) {
            AuthManager.setAuthData(token, JSON.parse(user));
            // Clean the URL bar
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    // NEW: Centralized Fetcher for Protected Routes
    async fetchWithAuth(endpoint, options = {}) {
        const token = AuthManager.getToken();
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${this.apiBaseUrl}${endpoint}`, {
            ...options,
            headers
        });

        if (response.status === 401) {
            this.logout(); // Auto logout if token is invalid/expired
            throw new Error('Session expired');
        }

        return response.json();
    }
    updateAuthUI() {
        const token = localStorage.getItem('access_token');
        const user = JSON.parse(localStorage.getItem('user') || 'null');

        if (token && user) {
            this.renderLoggedInUI(user);
        } else {
            this.renderLoggedOutUI();
        }
    }

    renderLoggedInUI(user) {
        const userName = user.firstName || user.email.split('@')[0];
        
        this.authContent.innerHTML = `
            <div class="px-4 py-3 border-b border-gray-200">
                <p class="text-sm font-semibold text-gray-800">Welcome!</p>
                <p class="text-xs text-gray-500">${user.email}</p>
            </div>
            <div class="py-2">
                <a href="profile.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <i class="fas fa-user-circle mr-2"></i>My Profile
                </a>
                <a href="orders.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <i class="fas fa-shopping-bag mr-2"></i>My Orders
                </a>
                <a href="wishlist.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <i class="fas fa-heart mr-2"></i>Wishlist
                </a>
                <a href="settings.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <i class="fas fa-cog mr-2"></i>Settings
                </a>
            </div>
            <div class="border-t border-gray-200 py-2">
                <button id="logoutBtn" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                    <i class="fas fa-sign-out-alt mr-2"></i>Logout
                </button>
            </div>
        `;

        // Add logout functionality
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    renderLoggedOutUI() {
        this.authContent.innerHTML = `
            <div class="py-2">
                <a href="login.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <i class="fas fa-sign-in-alt mr-2"></i>Login
                </a>
                <a href="login.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <i class="fas fa-user-plus mr-2"></i>Register
                </a>
            </div>
        `;
    }

    toggleDropdown() {
        if (this.userDropdown.classList.contains('hidden')) {
            this.openDropdown();
        } else {
            this.closeDropdown();
        }
    }

    openDropdown() {
        this.userDropdown.classList.remove('hidden');
    }

    closeDropdown() {
        this.userDropdown.classList.add('hidden');
    }

    logout() {
        // Clear localStorage
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');

        // Show logout message
        alert('You have been logged out successfully!');

        // Update UI
        this.updateAuthUI();

        // Redirect to home page
        window.location.href = 'index.html';
    }

    // Check if user is authenticated
    static isAuthenticated() {
        return !!localStorage.getItem('access_token');
    }

    // Get current user
    static getCurrentUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    // Get auth token
    static getToken() {
        return localStorage.getItem('access_token');
    }

    // Set auth data
    static setAuthData(token, user) {
        localStorage.setItem('access_token', token);
        localStorage.setItem('user', JSON.stringify(user));
    }

    // Clear auth data
    static clearAuthData() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
    }
}

// Initialize AuthManager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});
