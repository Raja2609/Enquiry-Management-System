// Dashboard Page Script

let currentUser = null;
let currentPage = 'dashboard';
let currentPageNum = 1;

document.addEventListener('DOMContentLoaded', async function() {
    await initializeDashboard();
    setupEventListeners();
});

async function initializeDashboard() {
    // Check if user is authenticated
    const result = await api.checkSession();
    
    if (!result.success || (result.data && !result.data.authenticated)) {
        window.location.href = 'login.html';
        return;
    }
    
    // If authenticated property is not found or is falsy, redirect to login
    if (!result.data || !result.data.authenticated) {
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = result.data.user;
    updateUserDisplay();
    
    // Show/hide admin menu
    if (currentUser.role === 'admin') {
        document.getElementById('adminMenu').style.display = 'block';
    }
    
    // Load initial page
    loadPage('dashboard');
}

function setupEventListeners() {
    // Menu items
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            if (item.id === 'logoutBtn') {
                e.preventDefault();
                handleLogout();
            } else if (item.dataset.page) {
                e.preventDefault();
                loadPage(item.dataset.page);
                updateActiveMenu(item);
            }
        });
    });
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });
    
    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', () => {
        loadPage(currentPage);
    });
    
    // Export button
    document.getElementById('exportBtn').addEventListener('click', () => {
        if (currentPage === 'enquiries') {
            openModal('exportModal');
        }
    });
    
    // Export CSV
    document.getElementById('exportCsvBtn').addEventListener('click', () => {
        window.location.href = `${API_BASE_URL}/enquiries/export/csv`;
        closeModal('exportModal');
    });
    
    // Export Excel
    document.getElementById('exportExcelBtn').addEventListener('click', () => {
        window.location.href = `${API_BASE_URL}/enquiries/export/excel`;
        closeModal('exportModal');
    });
    
    // Toggle sidebar on mobile
    document.getElementById('toggleSidebar').addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('active');
    });
    
    // Close sidebar when menu item clicked on mobile
    const sidebar = document.querySelector('.sidebar');
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }
        });
    });
    
    // Enquiry page filters
    document.getElementById('searchInput').addEventListener('input', () => {
        currentPageNum = 1;
        loadEnquiries();
    });
    
    document.getElementById('statusFilter').addEventListener('change', () => {
        currentPageNum = 1;
        loadEnquiries();
    });
    
    document.getElementById('dateFilter').addEventListener('change', () => {
        currentPageNum = 1;
        loadEnquiries();
    });
    
    document.getElementById('sortFilter').addEventListener('change', () => {
        currentPageNum = 1;
        loadEnquiries();
    });
    
    // User form
    document.getElementById('userForm').addEventListener('submit', handleUserSubmit);
    
    // Reminder form
    document.getElementById('reminderForm').addEventListener('submit', handleReminderSubmit);
    
    // Add user button
    document.getElementById('addUserBtn').addEventListener('click', () => {
        document.getElementById('userForm').reset();
        document.getElementById('userModalTitle').textContent = 'Add User';
        document.getElementById('userForm').dataset.userId = '';
        openModal('userModal');
    });
}

function updateUserDisplay() {
    document.getElementById('userDisplay').textContent = currentUser.username;
}

function updateActiveMenu(item) {
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    item.classList.add('active');
}

function loadPage(page) {
    currentPage = page;
    currentPageNum = 1;
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    
    // Update page title and active menu
    let title = 'Dashboard';
    let menuItem = document.querySelector(`[data-page="${page}"]`);
    
    switch(page) {
        case 'dashboard':
            document.getElementById('dashboard-page').style.display = 'block';
            title = 'Dashboard';
            loadDashboard();
            break;
        case 'enquiries':
            document.getElementById('enquiries-page').style.display = 'block';
            title = 'All Enquiries';
            loadEnquiries();
            break;
        case 'reminders':
            document.getElementById('reminders-page').style.display = 'block';
            title = "Today's Reminders";
            loadTodayReminders();
            break;
        case 'pending':
            document.getElementById('pending-page').style.display = 'block';
            title = 'Pending Follow-ups';
            loadPendingReminders();
            break;
        case 'users':
            document.getElementById('users-page').style.display = 'block';
            title = 'User Management';
            loadUsers();
            break;
    }
    
    document.getElementById('pageTitle').textContent = title;
    if (menuItem) {
        updateActiveMenu(menuItem);
    }
}

async function loadDashboard() {
    try {
        const result = await api.getAnalytics();
        
        if (result.success) {
            const data = result.data;
            
            // Update stat cards
            document.getElementById('totalEnquiries').textContent = data.total_enquiries;
            document.getElementById('convertedCount').textContent = data.converted;
            document.getElementById('followupCount').textContent = data.followup;
            document.getElementById('todayRemindersCount').textContent = data.today_reminders;
            document.getElementById('conversionRate').textContent = data.conversion_rate + '%';
            
            // Draw status chart
            drawStatusChart(data);
            
            // Draw sources chart
            drawSourcesChart(data.sources);
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error loading dashboard', 'error');
    }
}

function drawStatusChart(data) {
    const container = document.getElementById('statusChart');
    if (container && container.tagName !== 'CANVAS') {
        return; // If chart library not available
    }
}

function drawSourcesChart(sources) {
    const container = document.getElementById('sourceChart');
    if (!container) return;
    
    container.innerHTML = '';
    
    let maxCount = Math.max(...Object.values(sources), 1);
    
    Object.entries(sources).forEach(([source, count]) => {
        const percentage = (count / maxCount) * 100;
        const html = `
            <div class="chart-item">
                <div style="min-width: 100px; text-align: right; font-size: 13px;">${source}:</div>
                <div class="chart-bar" style="width: ${percentage}%">${count}</div>
            </div>
        `;
        container.innerHTML += html;
    });
}

async function loadEnquiries() {
    try {
        const search = document.getElementById('searchInput').value;
        const status = document.getElementById('statusFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;
        const sortBy = document.getElementById('sortFilter').value;
        
        const filters = {};
        if (search) filters.search = search;
        if (status) filters.status = status;
        if (dateFilter) filters.start_date = new Date(dateFilter).toISOString();
        filters.sort_by = sortBy;
        
        const result = await api.listEnquiries(currentPageNum, 20, filters);
        
        if (result.success) {
            displayEnquiriesTable(result.data.enquiries);
            displayPagination(result.data);
        }
    } catch (error) {
        console.error('Error loading enquiries:', error);
        showToast('Error loading enquiries', 'error');
    }
}

function displayEnquiriesTable(enquiries) {
    const tbody = document.getElementById('enquiriesTableBody');
    
    if (enquiries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">No enquiries found</td></tr>';
        return;
    }
    
    tbody.innerHTML = enquiries.map(e => `
        <tr>
            <td>#${e.id}</td>
            <td>${e.customer_name}</td>
            <td>${e.mobile_number}</td>
            <td>${e.email || '-'}</td>
            <td>${e.enquiry_source}</td>
            <td>${e.product_service}</td>
            <td><span class="status-badge ${getStatusBadgeClass(e.status)}">${e.status}</span></td>
            <td>${formatDate(e.created_at)}</td>
            <td>${formatDate(e.last_contact_date)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="viewEnquiry(${e.id})">View</button>
                    <button class="action-btn" onclick="editEnquiry(${e.id})" title="Edit">✏️</button>
                    <button class="action-btn" onclick="setReminderModal(${e.id})" title="Reminder">🔔</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function displayPagination(data) {
    const container = document.getElementById('paginationContainer');
    if (data.pages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    for (let i = 1; i <= data.pages; i++) {
        html += `<button class="btn ${i === data.current_page ? 'btn-primary' : 'btn-secondary'}" onclick="goToPage(${i})">${i}</button>`;
    }
    
    container.innerHTML = html;
}

function goToPage(page) {
    currentPageNum = page;
    loadEnquiries();
    window.scrollTo(0, 0);
}

async function viewEnquiry(enquiryId) {
    try {
        const result = await api.getEnquiry(enquiryId);
        
        if (result.success) {
            const enquiry = result.data.enquiry;
            const reminders = result.data.reminders;
            
            let html = `
                <div class="modal-body">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                        <div>
                            <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Customer Name</h4>
                            <p>${enquiry.customer_name}</p>
                        </div>
                        <div>
                            <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Mobile Number</h4>
                            <p><a href="tel:${enquiry.mobile_number}">${enquiry.mobile_number}</a></p>
                        </div>
                        <div>
                            <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Email</h4>
                            <p>${enquiry.email || '-'}</p>
                        </div>
                        <div>
                            <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Source</h4>
                            <p>${enquiry.enquiry_source}</p>
                        </div>
                        <div>
                            <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Status</h4>
                            <p><span class="status-badge ${getStatusBadgeClass(enquiry.status)}">${enquiry.status}</span></p>
                        </div>
                        <div>
                            <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Created Date</h4>
                            <p>${formatDate(enquiry.created_at)}</p>
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Product/Service</h4>
                        <p>${enquiry.product_service}</p>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <h4 style="margin-bottom: 10px; font-size: 12px; color: #999; text-transform: uppercase;">Notes</h4>
                        <p>${enquiry.notes || '-'}</p>
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <a href="tel:${enquiry.mobile_number}" class="btn btn-success">☎️ Call</a>
                        <a href="https://wa.me/${enquiry.mobile_number.replace(/\D/g, '')}" target="_blank" class="btn btn-info">💬 WhatsApp</a>
                        <button class="btn btn-warning" onclick="setReminderModal(${enquiry.id})">🔔 Set Reminder</button>
                    </div>
                </div>
            `;
            
            document.getElementById('enquiryModalBody').innerHTML = html;
            openModal('enquiryModal');
        }
    } catch (error) {
        console.error('Error viewing enquiry:', error);
        showToast('Error loading enquiry details', 'error');
    }
}

async function editEnquiry(enquiryId) {
    try {
        const result = await api.getEnquiry(enquiryId);
        
        if (result.success) {
            const enquiry = result.data.enquiry;
            
            let html = `
                <form onsubmit="saveEnquiry(event, ${enquiry.id})">
                    <div class="form-group">
                        <label>Status</label>
                        <select id="editStatus" required>
                            <option value="New" ${enquiry.status === 'New' ? 'selected' : ''}>New</option>
                            <option value="Contacted" ${enquiry.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
                            <option value="Follow-up" ${enquiry.status === 'Follow-up' ? 'selected' : ''}>Follow-up</option>
                            <option value="Converted" ${enquiry.status === 'Converted' ? 'selected' : ''}>Converted</option>
                            <option value="Lost" ${enquiry.status === 'Lost' ? 'selected' : ''}>Lost</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Product/Service</label>
                        <input type="text" id="editProduct" value="${enquiry.product_service}" required>
                    </div>
                    <div class="form-group">
                        <label>Notes</label>
                        <textarea id="editNotes" rows="3">${enquiry.notes || ''}</textarea>
                    </div>
                    <div class="modal-actions">
                        <button type="submit" class="btn btn-primary">Save Changes</button>
                        <button type="button" class="btn btn-secondary" onclick="closeModal('enquiryModal')">Cancel</button>
                    </div>
                </form>
            `;
            
            document.getElementById('enquiryModalBody').innerHTML = html;
            openModal('enquiryModal');
        }
    } catch (error) {
        console.error('Error editing enquiry:', error);
        showToast('Error loading enquiry for editing', 'error');
    }
}

async function saveEnquiry(event, enquiryId) {
    event.preventDefault();
    
    const status = document.getElementById('editStatus').value;
    const productService = document.getElementById('editProduct').value;
    const notes = document.getElementById('editNotes').value;
    
    try {
        const result = await api.updateEnquiry(enquiryId, {
            status,
            product_service: productService,
            notes,
            last_contact_date: new Date().toISOString(),
        });
        
        if (result.success) {
            closeModal('enquiryModal');
            loadEnquiries();
            showToast('Enquiry updated successfully', 'success');
        }
    } catch (error) {
        console.error('Error saving enquiry:', error);
        showToast('Error saving enquiry', 'error');
    }
}

async function setReminderModal(enquiryId) {
    document.getElementById('reminderForm').dataset.enquiryId = enquiryId;
    
    // Set default reminder time to 1 hour from now
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('reminderDate').value = tomorrow.toISOString().slice(0, 16);
    
    openModal('reminderModal');
}

async function handleReminderSubmit(e) {
    e.preventDefault();
    
    const enquiryId = this.dataset.enquiryId;
    const reminderDate = document.getElementById('reminderDate').value;
    const reminderType = document.getElementById('reminderType').value;
    const reminderNotes = document.getElementById('reminderNotes').value;
    
    try {
        const result = await api.setReminder(enquiryId, {
            reminder_date: new Date(reminderDate).toISOString(),
            reminder_type: reminderType,
            notes: reminderNotes,
        });
        
        if (result.success) {
            closeModal('reminderModal');
            showToast('Reminder set successfully', 'success');
            loadPage(currentPage);
        }
    } catch (error) {
        console.error('Error setting reminder:', error);
        showToast('Error setting reminder', 'error');
    }
}

async function loadTodayReminders() {
    try {
        const result = await api.getTodayReminders();
        
        if (result.success) {
            displayReminders(result.data.reminders, 'today');
        }
    } catch (error) {
        console.error('Error loading today reminders:', error);
        showToast('Error loading reminders', 'error');
    }
}

async function loadPendingReminders() {
    try {
        const result = await api.getPendingReminders();
        
        if (result.success) {
            displayReminders(result.data.reminders, 'pending');
        }
    } catch (error) {
        console.error('Error loading pending reminders:', error);
        showToast('Error loading reminders', 'error');
    }
}

function displayReminders(reminders, type) {
    const containerId = type === 'today' ? 'todayRemindersContainer' : 'pendingRemindersContainer';
    const container = document.getElementById(containerId);
    
    if (!reminders || reminders.length === 0) {
        container.innerHTML = '<p class="text-center">No reminders to display</p>';
        return;
    }
    
    container.innerHTML = reminders.map(r => {
        const reminder = r.reminder;
        const enquiry = r.enquiry;
        const reminderTime = new Date(reminder.reminder_date);
        
        return `
            <div class="reminder-card">
                <div class="reminder-content">
                    <div class="reminder-header">
                        <span class="reminder-time">${reminderTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span class="reminder-customer">📞 ${enquiry.customer_name}</span>
                    </div>
                    <div class="reminder-details">
                        <p><strong>Mobile:</strong> ${enquiry.mobile_number}</p>
                        <p><strong>Product:</strong> ${enquiry.product_service}</p>
                        ${reminder.notes ? `<p><strong>Notes:</strong> ${reminder.notes}</p>` : ''}
                    </div>
                </div>
                <div class="reminder-actions">
                    <button class="btn btn-sm btn-success" onclick="completeReminder(${reminder.id})">✓ Complete</button>
                    <button class="btn btn-sm btn-warning" onclick="snoozeReminder(${reminder.id})">⏱ Snooze</button>
                    <a href="https://wa.me/${enquiry.mobile_number.replace(/\D/g, '')}" target="_blank" class="btn btn-sm btn-info">💬 WhatsApp</a>
                </div>
            </div>
        `;
    }).join('');
}

async function completeReminder(reminderId) {
    try {
        const result = await api.completeReminder(reminderId);
        
        if (result.success) {
            showToast('Reminder marked as completed', 'success');
            loadPage(currentPage);
        }
    } catch (error) {
        console.error('Error completing reminder:', error);
        showToast('Error completing reminder', 'error');
    }
}

async function snoozeReminder(reminderId) {
    try {
        const result = await api.snoozeReminder(reminderId, 24);
        
        if (result.success) {
            showToast('Reminder snoozed for 24 hours', 'success');
            loadPage(currentPage);
        }
    } catch (error) {
        console.error('Error snoozing reminder:', error);
        showToast('Error snoozing reminder', 'error');
    }
}

async function loadUsers() {
    try {
        const result = await api.getUsers();
        
        if (result.success) {
            displayUsersTable(result.data);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showToast('Error loading users', 'error');
    }
}

function displayUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map(u => `
        <tr>
            <td>#${u.id}</td>
            <td>${u.username}</td>
            <td>${u.email}</td>
            <td><span class="status-badge" style="background: #d1ecf1; color: #0c5460;">${u.role}</span></td>
            <td>${u.is_active ? '✓ Active' : '✗ Disabled'}</td>
            <td>${u.last_login ? formatDate(u.last_login) : '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="editUser(${u.id})">Edit</button>
                    <button class="action-btn" onclick="deleteUserConfirm(${u.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function handleUserSubmit(e) {
    e.preventDefault();
    
    const userId = this.dataset.userId;
    const username = document.getElementById('userUsername').value;
    const email = document.getElementById('userEmail').value;
    const password = document.getElementById('userPassword').value;
    const role = document.getElementById('userRole').value;
    
    try {
        if (userId) {
            // Update user
            const result = await api.updateUser(userId, role, true);
            if (result.success) {
                closeModal('userModal');
                loadUsers();
                showToast('User updated successfully', 'success');
            }
        } else {
            // Create new user
            const result = await api.createUser(username, email, password, role);
            if (result.success) {
                closeModal('userModal');
                loadUsers();
                showToast('User created successfully', 'success');
            }
        }
    } catch (error) {
        console.error('Error saving user:', error);
        showToast('Error saving user', 'error');
    }
}

function editUser(userId) {
    // Simplified edit - would need to fetch user details
    document.getElementById('userForm').dataset.userId = userId;
    document.getElementById('userModalTitle').textContent = 'Edit User';
    openModal('userModal');
}

async function deleteUserConfirm(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        try {
            const result = await api.deleteUser(userId);
            if (result.success) {
                loadUsers();
                showToast('User deleted successfully', 'success');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            showToast('Error deleting user', 'error');
        }
    }
}

async function handleLogout() {
    try {
        await api.logout();
        showToast('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 500);
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = 'login.html';
    }
}
