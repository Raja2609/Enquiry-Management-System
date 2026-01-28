// Authentication Page Script

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    
    console.log('Login attempt with:', username);
    
    try {
        const result = await api.login(username, password, remember);
        console.log('Login result:', result);
        
        if (result.success) {
            showToast('Login successful!', 'success');
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 500);
        } else {
            showToast(result.error || 'Login failed', 'error');
            console.error('Login failed:', result.error);
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('An error occurred during login: ' + error.message, 'error');
    }
}

// Check if user is already logged in
async function checkAuthStatus() {
    try {
        const result = await api.checkSession();
        
        if (result.success && result.data.authenticated) {
            // User is logged in, redirect to dashboard
            window.location.href = 'dashboard.html';
        }
    } catch (error) {
        console.error('Auth check error:', error);
    }
}

// Run auth check when on login page
if (document.body.classList.contains('login-page')) {
    checkAuthStatus();
}
