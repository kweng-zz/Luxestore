// Configuration
// Use 127.0.0.1 for backend to match frontend origin
const API_BASE_URL = 'http://127.0.0.1:3000';

// Log for debugging
console.log('Frontend running on:', window.location.origin);
console.log('Backend API URL:', API_BASE_URL);

// DOM Elements
const container = document.querySelector('.container');
const registerBtn = document.querySelector('.register-btn');
const loginBtn = document.querySelector('.login-btn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const forgotPasswordForm = document.getElementById('forgotPasswordForm');
const forgotPasswordModal = document.getElementById('forgotPasswordModal');
const closeModal = document.querySelector('.close');
const socialBtns = document.querySelectorAll('.social-btn');

// Toggle between login and register
registerBtn.addEventListener('click', () => {
    container.classList.add('active');
});

loginBtn.addEventListener('click', () => {
    container.classList.remove('active');
});

// Login Form Handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    const loginBtnElement = document.getElementById('loginBtn');
    
    // Clear previous errors
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    // Validation
    if (!email || !password) {
        showError(errorDiv, 'Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError(errorDiv, 'Please enter a valid email address');
        return;
    }
    
    try {
        loginBtnElement.disabled = true;
        loginBtnElement.textContent = 'Logging in...';
        
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        
        // Store token and user data
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect to dashboard or home page
        window.location.href = '/index.html';
        
    } catch (error) {
        showError(errorDiv, error.message);
    } finally {
        loginBtnElement.disabled = false;
        loginBtnElement.textContent = 'Login';
    }
});

// Register Form Handler
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const errorDiv = document.getElementById('registerError');
    const registerBtnElement = document.getElementById('registerBtn');
    
    // Clear previous errors
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    // Validation
    if (!username || !email || !password) {
        showError(errorDiv, 'Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError(errorDiv, 'Please enter a valid email address');
        return;
    }
    
    if (password.length < 6) {
        showError(errorDiv, 'Password must be at least 6 characters long');
        return;
    }
    
    try {
        registerBtnElement.disabled = true;
        registerBtnElement.textContent = 'Registering...';
        
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }
        
        // Store token and user data
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect to dashboard or home page
        window.location.href = '/index.html';
        
    } catch (error) {
        showError(errorDiv, error.message);
    } finally {
        registerBtnElement.disabled = false;
        registerBtnElement.textContent = 'Register';
    }
});

// Forgot Password Modal
forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    forgotPasswordModal.style.display = 'block';
});

closeModal.addEventListener('click', () => {
    forgotPasswordModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === forgotPasswordModal) {
        forgotPasswordModal.style.display = 'none';
    }
});

// Forgot Password Form Handler
forgotPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('forgotEmail').value.trim();
    const errorDiv = document.getElementById('forgotError');
    const successDiv = document.getElementById('forgotSuccess');
    const submitBtn = forgotPasswordForm.querySelector('button[type="submit"]');
    
    // Clear previous messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    successDiv.textContent = '';
    successDiv.style.display = 'none';
    
    // Validation
    if (!email) {
        showError(errorDiv, 'Please enter your email address');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError(errorDiv, 'Please enter a valid email address');
        return;
    }
    
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        
        const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to send reset link');
        }
        
        // Show success message
        successDiv.textContent = data.message || 'Password reset link sent to your email';
        successDiv.style.display = 'block';
        
        // Clear form
        forgotPasswordForm.reset();
        
        // Close modal after 3 seconds
        setTimeout(() => {
            forgotPasswordModal.style.display = 'none';
        }, 3000);
        
    } catch (error) {
        showError(errorDiv, error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Reset Link';
    }
});

// Social Login Handlers
socialBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const provider = btn.dataset.provider;
        handleSocialLogin(provider);
    });
});

async function handleSocialLogin(provider) {
   if (provider === 'google') {
    window.location.href = `${API_BASE_URL}/auth/google/login`;
   } else {
    alert(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login integration coming soon`);
   }
}

// Utility Functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(element, message) {
    element.textContent = message;
    element.style.display = 'block';
}

// Check if user is already logged in
function checkAuthStatus() {
    //Check if there are any tokens in the URL (Google Callback)
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('access_token');
    const userString = urlParams.get('user');

    if (token) {
        localStorage.setItem('access_token', token);
        if (userString) {
            localStorage.setItem('user', userString);
        }

        window.history.replaceState({}, document.title, window.location.pathname);

        // Redirect to dashboard or home page
        window.location.href = '/index.html';
        return;
    }

    const existingToken = localStorage.getItem('access_token');
    if (existingToken && window.location.pathname.includes('login.html')) {
        window.location.href = '/index.html';
    }

    function processLoginCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('access_token');
    const userString = urlParams.get('user');

    if (token) {
        // 1. Save the JWT to localStorage
        localStorage.setItem('access_token', token);

        // 2. Save User Data
        if (userString) {
            localStorage.setItem('user', userString);
        }

        // 3. Clean the URL (removes the token from the browser bar)
        window.history.replaceState({}, document.title, window.location.pathname);

        console.log('Successfully logged in via Google!');
        
        // 4. Update the UI or Redirect
        updateUI(); 
    }
}

// Helper to update the UI after login
function updateUI() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        // Example: If you have a welcome message element
        const welcomeEl = document.getElementById('welcome-msg');
        if (welcomeEl) welcomeEl.textContent = `Welcome, ${user.firstName}!`;
        
        // Hide login buttons, show logout
        document.querySelector('.login-container')?.classList.add('hidden');
    }
}

// Run this as soon as the page loads
processLoginCallback();
}

// Initialize
checkAuthStatus();
