const API_BASE = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

if (!token) {
    window.location.href = 'sign.html';
}

let currentSection = 'users';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
});

function showSection(section) {
    currentSection = section;
    document.getElementById('section-title').innerText = section === 'users' ? 'User Management' : 'Summary Logs';
    
    document.getElementById('nav-users').classList.toggle('active', section === 'users');
    document.getElementById('nav-summaries').classList.toggle('active', section === 'summaries');
    
    loadData();
}

async function loadData() {
    showLoading(true);
    try {
        if (currentSection === 'users') {
            await fetchUsers();
        } else {
            await fetchSummaries();
        }
    } catch (err) {
        console.error(err);
        alert('Failed to load data. Make sure you are an admin.');
        if (err.status === 403) window.location.href = 'index.html';
    } finally {
        showLoading(false);
    }
}

async function fetchUsers() {
    const res = await fetch(`${API_BASE}/admin/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw res;
    const users = await res.json();
    
    document.getElementById('count-users').innerText = users.length;
    renderUsers(users);
}

async function fetchSummaries() {
    const res = await fetch(`${API_BASE}/admin/summaries`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw res;
    const summaries = await res.json();
    
    document.getElementById('count-summaries').innerText = summaries.length;
    renderSummaries(summaries);
}

function renderUsers(users) {
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    users.forEach(user => {
        html += `
            <tr>
                <td>${user.id}</td>
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><span class="badge ${user.is_admin ? 'badge-admin' : 'badge-user'}">${user.is_admin ? 'Admin' : 'User'}</span></td>
                <td>${new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">Delete</button>
                    ${!user.is_admin ? `<button class="btn btn-sm" style="background-color: var(--primary-color); margin-left: 5px;" onclick="makeAdmin(${user.id})">Promote</button>` : ''}
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('content-area').innerHTML = html;
}

function renderSummaries(summaries) {
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Title</th>
                    <th>Mode</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    summaries.forEach(s => {
        html += `
            <tr>
                <td>${s.id}</td>
                <td>${s.user_name || 'Unknown'}</td>
                <td>${s.title}</td>
                <td>${s.mode}</td>
                <td>${new Date(s.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="deleteSummary(${s.id})">Delete</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    document.getElementById('content-area').innerHTML = html;
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
        await fetch(`${API_BASE}/admin/users/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        loadData();
    } catch (err) {
        alert('Delete failed');
    }
}

async function makeAdmin(id) {
    if (!confirm('Promote this user to admin?')) return;
    try {
        await fetch(`${API_BASE}/admin/users/${id}`, {
            method: 'PUT',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ is_admin: true })
        });
        loadData();
    } catch (err) {
        alert('Promotion failed');
    }
}

async function deleteSummary(id) {
    if (!confirm('Are you sure you want to delete this summary?')) return;
    try {
        await fetch(`${API_BASE}/admin/summaries/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        loadData();
    } catch (err) {
        alert('Delete failed');
    }
}

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'flex' : 'none';
    document.getElementById('content-area').style.display = show ? 'none' : 'block';
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'sign.html';
}
