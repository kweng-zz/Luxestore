const container = document.getElementById('container');
const registerBtn = document.getElementById('register');
const loginBtn = document.getElementById('login');

// API Configuration
const API_BASE_URL = 'http://localhost:3000';

// Toggle between login and register forms
registerBtn.addEventListener('click', () => {
  container.classList.add('active');
});

loginBtn.addEventListener('click', () => {
  container.classList.remove('active');
});

// Handle Login Form Submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const messageDiv = document.getElementById('loginMessage');
  
  try {
    messageDiv.textContent = 'Signing in...';
    messageDiv.className = 'message loading';
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }
    
    // Store token and user data
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    messageDiv.textContent = 'Login successful! Redirecting...';
    messageDiv.className = 'message success';
    
    // Redirect to home page after 1 second
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
    
  } catch (error) {
    console.error('Login error:', error);
    messageDiv.textContent = error.message || 'Login failed. Please try again.';
    messageDiv.className = 'message error';
  }
});

// Handle Register Form Submission
document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const firstName = document.getElementById('registerFirstName').value;
  const lastName = document.getElementById('registerLastName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  const messageDiv = document.getElementById('registerMessage');
  
  // Validate passwords match
  if (password !== confirmPassword) {
    messageDiv.textContent = 'Passwords do not match';
    messageDiv.className = 'message error';
    return;
  }
  
  // Validate password strength (at least 6 characters)
  if (password.length < 6) {
    messageDiv.textContent = 'Password must be at least 6 characters long';
    messageDiv.className = 'message error';
    return;
  }
  
  try {
    messageDiv.textContent = 'Creating account...';
    messageDiv.className = 'message loading';
    
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
      }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }
    
    // Store token and user data
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    messageDiv.textContent = 'Account created successfully! Redirecting...';
    messageDiv.className = 'message success';
    
    // Redirect to home page after 1 second
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
    
  } catch (error) {
    console.error('Registration error:', error);
    messageDiv.textContent = error.message || 'Registration failed. Please try again.';
    messageDiv.className = 'message error';
  }
});

// Handle Google OAuth callback
window.addEventListener('load', () => {
  const params = new URLSearchParams(window.location.search);
  const accessToken = params.get('access_token');
  const userParam = params.get('user');
  
  if (accessToken && userParam) {
    try {
      const user = JSON.parse(decodeURIComponent(userParam));
      
      // Store token and user data
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Show success message
      const messageDiv = document.getElementById('loginMessage');
      messageDiv.textContent = 'Google login successful! Redirecting...';
      messageDiv.className = 'message success';
      
      // Redirect to home page
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } catch (error) {
      console.error('Error processing Google callback:', error);
      const messageDiv = document.getElementById('loginMessage');
      messageDiv.textContent = 'Error processing login. Please try again.';
      messageDiv.className = 'message error';
    }
  }
  
  // Check for error parameter
  const error = params.get('error');
  if (error) {
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.textContent = 'Google authentication failed. Please try again.';
    messageDiv.className = 'message error';
  }
});
