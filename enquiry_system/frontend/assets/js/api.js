// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// API Helper Functions
const api = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const defaultHeaders = {
            'Content-Type': 'application/json',
        };
        
        const config = {
            credentials: 'include',  // Include cookies with requests
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        };
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'API request failed');
            }
            
            return { success: true, data };
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, error: error.message };
        }
    },
    
    // Authentication endpoints
    login(username, password, remember = false) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password, remember }),
        });
    },
    
    logout() {
        return this.request('/auth/logout', {
            method: 'POST',
        });
    },
    
    checkSession() {
        return this.request('/auth/check-session', {
            method: 'GET',
        });
    },
    
    getProfile() {
        return this.request('/auth/profile', {
            method: 'GET',
        });
    },
    
    getUsers() {
        return this.request('/auth/users', {
            method: 'GET',
        });
    },
    
    createUser(username, email, password, role) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password, role }),
        });
    },
    
    updateUser(userId, role, isActive) {
        return this.request(`/auth/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify({ role, is_active: isActive }),
        });
    },
    
    deleteUser(userId) {
        return this.request(`/auth/users/${userId}`, {
            method: 'DELETE',
        });
    },
    
    // Enquiry endpoints
    createEnquiry(data) {
        return this.request('/enquiries/', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },
    
    getEnquiry(enquiryId) {
        return this.request(`/enquiries/${enquiryId}`, {
            method: 'GET',
        });
    },
    
    listEnquiries(page = 1, perPage = 20, filters = {}) {
        const params = new URLSearchParams({
            page,
            per_page: perPage,
            ...filters,
        });
        return this.request(`/enquiries/?${params}`, {
            method: 'GET',
        });
    },
    
    updateEnquiry(enquiryId, data) {
        return this.request(`/enquiries/${enquiryId}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },
    
    deleteEnquiry(enquiryId) {
        return this.request(`/enquiries/${enquiryId}`, {
            method: 'DELETE',
        });
    },
    
    // Reminder endpoints
    setReminder(enquiryId, data) {
        return this.request(`/enquiries/${enquiryId}/reminder`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },
    
    getTodayReminders() {
        return this.request('/enquiries/reminders/today', {
            method: 'GET',
        });
    },
    
    getPendingReminders() {
        return this.request('/enquiries/reminders/pending', {
            method: 'GET',
        });
    },
    
    completeReminder(reminderId) {
        return this.request(`/enquiries/reminders/${reminderId}/complete`, {
            method: 'PUT',
        });
    },
    
    snoozeReminder(reminderId, hours = 24) {
        return this.request(`/enquiries/reminders/${reminderId}/snooze`, {
            method: 'PUT',
            body: JSON.stringify({ hours }),
        });
    },
    
    // Analytics endpoints
    getAnalytics() {
        return this.request('/enquiries/analytics', {
            method: 'GET',
        });
    },
    
    exportCSV() {
        return `/enquiries/export/csv`;
    },
    
    exportExcel() {
        return `/enquiries/export/excel`;
    },
};

// Toast Notification
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Utility Functions
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDateOnly(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function getStatusBadgeClass(status) {
    const classMap = {
        'New': 'status-new',
        'Contacted': 'status-contacted',
        'Follow-up': 'status-followup',
        'Converted': 'status-converted',
        'Lost': 'status-lost',
    };
    return classMap[status] || 'status-new';
}

// Validation Functions
function validateMobileNumber(mobile) {
    const mobileRegex = /^[0-9]{10}$/;
    return mobileRegex.test(mobile.replace(/\D/g, ''));
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
