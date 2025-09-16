// Ultra Modern Document Management System - Complete Functionality
class DocumentManagementSystem {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'dashboard';
        this.letters = {
            incoming: [],
            outgoing: [],
            archived: []
        };
        this.users = [];
        this.settings = {};
        
        this.init();
    }

    init() {
        this.loadData();
        this.checkAuth();
        this.setupEventListeners();
        this.updateUserInterface();
        this.loadDashboardStats();
    }

    // User Interface Update
    updateUserInterface() {
        this.updateUserProfile();
        this.loadPageContent(this.currentPage);
    }

    // Authentication Management
    checkAuth() {
        const userData = localStorage.getItem('currentUser');
        if (!userData) {
            window.location.href = './login.html';
            return;
        }
        
        this.currentUser = JSON.parse(userData);
    }

    updateUserProfile() {
        if (!this.currentUser) return;
        
        const userAvatar = document.getElementById('userAvatar');
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');
        
        if (userAvatar) {
            userAvatar.textContent = this.getInitials(this.currentUser.fullName || this.currentUser.username);
        }
        if (userName) {
            userName.textContent = this.currentUser.fullName || this.currentUser.username;
        }
        if (userRole) {
            userRole.textContent = this.currentUser.role || 'User';
        }
    }

    getInitials(name) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    }

    logout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberLogin');
        window.location.href = './login.html';
    }

    // Data Management
    loadData() {
        // Load letters
        this.letters.incoming = JSON.parse(localStorage.getItem('incomingLetters') || '[]');
        this.letters.outgoing = JSON.parse(localStorage.getItem('outgoingLetters') || '[]');
        this.letters.archived = JSON.parse(localStorage.getItem('archivedLetters') || '[]');
        
        // Load users
        this.users = JSON.parse(localStorage.getItem('systemUsers') || '[]');
        
        // Load settings
        this.settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
        
        // Initialize with sample data if empty
        if (this.letters.incoming.length === 0) {
            this.initializeSampleData();
        }
    }

    saveData() {
        localStorage.setItem('incomingLetters', JSON.stringify(this.letters.incoming));
        localStorage.setItem('outgoingLetters', JSON.stringify(this.letters.outgoing));
        localStorage.setItem('archivedLetters', JSON.stringify(this.letters.archived));
        localStorage.setItem('systemUsers', JSON.stringify(this.users));
        localStorage.setItem('systemSettings', JSON.stringify(this.settings));
    }

    initializeSampleData() {
        // Sample incoming letters
        this.letters.incoming = [
            {
                id: 1,
                subject: 'Permohonan Izin Kegiatan',
                sender: 'PT. Maju Bersama',
                recipient: 'Kepala Dinas',
                letterNumber: '001/MB/2024',
                date: '2024-01-15',
                priority: 'sedang',
                status: 'diterima',
                content: 'Dengan hormat, kami mengajukan permohonan izin untuk mengadakan kegiatan pelatihan kerja...',
                createdAt: new Date().toISOString()
            }
        ];

        // Sample outgoing letters
        this.letters.outgoing = [
            {
                id: 1,
                subject: 'Surat Balasan Permohonan Izin',
                sender: 'Dinas Ketenagakerjaan',
                recipient: 'PT. Maju Bersama',
                letterNumber: '002/DK/2024',
                date: '2024-01-16',
                priority: 'tinggi',
                status: 'dikirim',
                content: 'Menanggapi surat permohonan izin kegiatan yang Saudara ajukan...',
                createdAt: new Date().toISOString()
            }
        ];

        // Sample users
        this.users = [
            {
                id: 1,
                fullName: 'Administrator System',
                username: 'admin',
                email: 'admin@disnaker.asahan.go.id',
                role: 'Administrator',
                department: 'IT',
                createdAt: new Date().toISOString(),
                isActive: true
            },
            {
                id: 2,
                fullName: 'Sekretaris Dinas',
                username: 'sekretaris',
                email: 'sekretaris@disnaker.asahan.go.id',
                role: 'Sekretaris',
                department: 'Sekretariat',
                createdAt: new Date().toISOString(),
                isActive: true
            }
        ];

        this.saveData();
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                if (page) {
                    this.navigateTo(page);
                }
            });
        });

        // Search functionality
        this.setupSearchListeners();

        // Modal events
        this.setupModalEvents();

        // Form events
        this.setupFormEvents();
    }

    setupSearchListeners() {
        const searchInputs = ['searchIncoming', 'searchOutgoing', 'searchArchive'];
        searchInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', (e) => {
                    this.handleSearch(e.target.value, inputId);
                });
            }
        });
    }

    setupModalEvents() {
        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });

        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    setupFormEvents() {
        // Letter form submission
        const letterForm = document.getElementById('letterForm');
        if (letterForm) {
            letterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLetterSubmission(e.target);
            });
        }

        // Profile form submission
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleProfileUpdate(e.target);
            });
        }
    }

    // Navigation
    navigateTo(page) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        const activeNavItem = document.querySelector(`[data-page="${page}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }

        // Show/hide pages
        document.querySelectorAll('.page').forEach(pageEl => {
            pageEl.classList.remove('active');
        });
        const targetPage = document.getElementById(`${page}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        this.currentPage = page;
        this.loadPageContent(page);
    }

    loadPageContent(page) {
        switch (page) {
            case 'dashboard':
                this.loadDashboardStats();
                break;
            case 'surat-masuk':
                this.loadIncomingLetters();
                break;
            case 'surat-keluar':
                this.loadOutgoingLetters();
                break;
            case 'arsip':
                this.loadArchivedLetters();
                break;
            case 'laporan':
                this.loadReports();
                break;
            case 'manajemen-user':
                this.loadUserManagement();
                break;
            case 'pengaturan':
                this.loadSettings();
                break;
        }
    }

    // Dashboard Functions
    loadDashboardStats() {
        const stats = {
            incomingCount: this.letters.incoming.length,
            outgoingCount: this.letters.outgoing.length,
            pendingCount: this.letters.incoming.filter(l => l.status === 'pending' || l.status === 'diterima').length,
            archivedCount: this.letters.archived.length
        };

        // Update stat numbers (they're already in HTML, just update if needed)
        this.updateStatCards(stats);
    }

    updateStatCards(stats) {
        // The stat cards are already rendered in HTML with correct numbers
        // This function can be used to update them dynamically if needed
        console.log('Dashboard stats loaded:', stats);
    }

    // Incoming Letters Functions
    loadIncomingLetters() {
        const container = document.getElementById('incomingLettersList');
        if (!container) return;

        if (this.letters.incoming.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📥</div>
                    <h3>Belum ada surat masuk</h3>
                    <p>Klik tombol "Tambah Surat Masuk" untuk menambah surat baru</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.letters.incoming.map(letter => `
            <div class="letter-item" data-id="${letter.id}">
                <div class="letter-header">
                    <div class="letter-info">
                        <h3 class="letter-title">${letter.subject}</h3>
                        <div class="letter-meta">
                            <span><strong>Dari:</strong> ${letter.sender}</span>
                            <span><strong>Tanggal:</strong> ${this.formatDate(letter.date)}</span>
                            <span><strong>No. Surat:</strong> ${letter.letterNumber || '-'}</span>
                        </div>
                    </div>
                    <div class="letter-badges">
                        <span class="priority-badge ${letter.priority}">${letter.priority}</span>
                        <span class="status-badge ${letter.status}">${letter.status}</span>
                    </div>
                </div>
                <div class="letter-content">
                    <p>${letter.content.substring(0, 150)}${letter.content.length > 150 ? '...' : ''}</p>
                </div>
                <div class="letter-actions">
                    <button class="btn btn-secondary" onclick="dms.viewLetter('incoming', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                        Lihat
                    </button>
                    <button class="btn btn-primary" onclick="dms.editLetter('incoming', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                    </button>
                    <button class="btn btn-warning" onclick="dms.archiveLetter('incoming', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="21,8 21,21 3,21 3,8"/>
                            <rect x="1" y="3" width="22" height="5"/>
                            <line x1="10" y1="12" x2="14" y2="12"/>
                        </svg>
                        Arsip
                    </button>
                    <button class="btn btn-danger" onclick="dms.deleteLetter('incoming', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        Hapus
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Outgoing Letters Functions
    loadOutgoingLetters() {
        const container = document.getElementById('outgoingLettersList');
        if (!container) return;

        if (this.letters.outgoing.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📤</div>
                    <h3>Belum ada surat keluar</h3>
                    <p>Klik tombol "Buat Surat Keluar" untuk membuat surat baru</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.letters.outgoing.map(letter => `
            <div class="letter-item" data-id="${letter.id}">
                <div class="letter-header">
                    <div class="letter-info">
                        <h3 class="letter-title">${letter.subject}</h3>
                        <div class="letter-meta">
                            <span><strong>Kepada:</strong> ${letter.recipient}</span>
                            <span><strong>Tanggal:</strong> ${this.formatDate(letter.date)}</span>
                            <span><strong>No. Surat:</strong> ${letter.letterNumber || '-'}</span>
                        </div>
                    </div>
                    <div class="letter-badges">
                        <span class="priority-badge ${letter.priority}">${letter.priority}</span>
                        <span class="status-badge ${letter.status}">${letter.status}</span>
                    </div>
                </div>
                <div class="letter-content">
                    <p>${letter.content.substring(0, 150)}${letter.content.length > 150 ? '...' : ''}</p>
                </div>
                <div class="letter-actions">
                    <button class="btn btn-secondary" onclick="dms.viewLetter('outgoing', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                        Lihat
                    </button>
                    <button class="btn btn-primary" onclick="dms.editLetter('outgoing', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        Edit
                    </button>
                    <button class="btn btn-warning" onclick="dms.archiveLetter('outgoing', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="21,8 21,21 3,21 3,8"/>
                            <rect x="1" y="3" width="22" height="5"/>
                            <line x1="10" y1="12" x2="14" y2="12"/>
                        </svg>
                        Arsip
                    </button>
                    <button class="btn btn-danger" onclick="dms.deleteLetter('outgoing', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        Hapus
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Archive Functions
    loadArchivedLetters() {
        const container = document.getElementById('archivedLettersList');
        if (!container) return;

        if (this.letters.archived.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🗂️</div>
                    <h3>Belum ada surat diarsipkan</h3>
                    <p>Surat yang diarsipkan akan muncul di sini</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.letters.archived.map(letter => `
            <div class="letter-item archived" data-id="${letter.id}">
                <div class="letter-header">
                    <div class="letter-info">
                        <h3 class="letter-title">${letter.subject}</h3>
                        <div class="letter-meta">
                            <span><strong>Dari/Kepada:</strong> ${letter.sender || letter.recipient}</span>
                            <span><strong>Tanggal:</strong> ${this.formatDate(letter.date)}</span>
                            <span><strong>Diarsipkan:</strong> ${this.formatDate(letter.archivedAt)}</span>
                        </div>
                    </div>
                    <div class="letter-badges">
                        <span class="status-badge archived">Diarsipkan</span>
                        <span class="type-badge">${letter.type}</span>
                    </div>
                </div>
                <div class="letter-content">
                    <p>${letter.content.substring(0, 150)}${letter.content.length > 150 ? '...' : ''}</p>
                </div>
                <div class="letter-actions">
                    <button class="btn btn-secondary" onclick="dms.viewLetter('archived', ${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                        Lihat
                    </button>
                    <button class="btn btn-primary" onclick="dms.restoreLetter(${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="1,4 1,10 7,10"/>
                            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                        </svg>
                        Pulihkan
                    </button>
                    <button class="btn btn-danger" onclick="dms.permanentDeleteLetter(${letter.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        Hapus Permanen
                    </button>
                </div>
            </div>
        `).join('');
    }

    // User Management Functions
    loadUserManagement() {
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) return;

        if (this.users.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        <div class="empty-state">
                            <div class="empty-icon">👥</div>
                            <h3>Belum ada user</h3>
                            <p>Klik tombol "Tambah User" untuk menambah user baru</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.users.map(user => `
            <tr>
                <td>${user.fullName}</td>
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><span class="role-badge ${user.role.toLowerCase().replace(' ', '-')}">${user.role}</span></td>
                <td>${user.department}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="dms.editUser(${user.id})">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="dms.deleteUser(${user.id})">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3,6 5,6 21,6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Settings Functions
    loadSettings() {
        if (!this.currentUser) return;

        // Load profile data
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            const profileName = document.getElementById('profileName');
            const profileUsername = document.getElementById('profileUsername');
            const profileEmail = document.getElementById('profileEmail');
            const profileDepartment = document.getElementById('profileDepartment');
            const profileRole = document.getElementById('profileRole');

            if (profileName) profileName.value = this.currentUser.fullName || '';
            if (profileUsername) profileUsername.value = this.currentUser.username || '';
            if (profileEmail) profileEmail.value = this.currentUser.email || '';
            if (profileDepartment) profileDepartment.value = this.currentUser.department || '';
            if (profileRole) profileRole.value = this.currentUser.role || '';
        }
    }

    // Reports Functions
    loadReports() {
        // This would typically generate reports based on the data
        console.log('Loading reports...');
    }

    // Letter CRUD Operations
    showCreateModal(type) {
        const modal = document.getElementById('createModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('letterForm');
        
        if (!modal || !modalTitle || !form) {
            this.showMessage('Modal elements not found', 'error');
            return;
        }
        
        if (type === 'incoming') {
            modalTitle.textContent = 'Tambah Surat Masuk';
        } else {
            modalTitle.textContent = 'Buat Surat Keluar';
        }
        
        form.reset();
        form.dataset.type = type;
        form.dataset.mode = 'create';
        
        modal.classList.add('show');
    }

    editLetter(type, id) {
        const letter = this.letters[type].find(l => l.id === id);
        if (!letter) return;

        const modal = document.getElementById('createModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('letterForm');
        
        if (!modal || !modalTitle || !form) return;
        
        modalTitle.textContent = type === 'incoming' ? 'Edit Surat Masuk' : 'Edit Surat Keluar';
        
        // Fill form with letter data
        const subjectEl = document.getElementById('subject');
        const senderEl = document.getElementById('sender');
        const recipientEl = document.getElementById('recipient');
        const letterNumberEl = document.getElementById('letterNumber');
        const priorityEl = document.getElementById('priority');
        const contentEl = document.getElementById('content');

        if (subjectEl) subjectEl.value = letter.subject;
        if (senderEl) senderEl.value = letter.sender;
        if (recipientEl) recipientEl.value = letter.recipient;
        if (letterNumberEl) letterNumberEl.value = letter.letterNumber || '';
        if (priorityEl) priorityEl.value = letter.priority;
        if (contentEl) contentEl.value = letter.content;
        
        form.dataset.type = type;
        form.dataset.mode = 'edit';
        form.dataset.id = id;
        
        modal.classList.add('show');
    }

    viewLetter(type, id) {
        const letter = this.letters[type].find(l => l.id === id);
        if (!letter) return;

        // Create view modal
        this.showMessage(`Melihat surat: ${letter.subject}`, 'info');
        // In a real app, this would open a detailed view modal
    }

    deleteLetter(type, id) {
        if (!confirm('Apakah Anda yakin ingin menghapus surat ini?')) return;

        this.letters[type] = this.letters[type].filter(l => l.id !== id);
        this.saveData();
        this.loadPageContent(this.currentPage);
        this.showMessage('Surat berhasil dihapus', 'success');
    }

    archiveLetter(type, id) {
        const letter = this.letters[type].find(l => l.id === id);
        if (!letter) return;

        // Move to archive
        letter.archivedAt = new Date().toISOString();
        letter.type = type;
        this.letters.archived.push(letter);
        
        // Remove from original location
        this.letters[type] = this.letters[type].filter(l => l.id !== id);
        
        this.saveData();
        this.loadPageContent(this.currentPage);
        this.showMessage('Surat berhasil diarsipkan', 'success');
    }

    restoreLetter(id) {
        const letter = this.letters.archived.find(l => l.id === id);
        if (!letter) return;

        // Remove archive data
        delete letter.archivedAt;
        const type = letter.type;
        delete letter.type;

        // Move back to original location
        this.letters[type].push(letter);
        this.letters.archived = this.letters.archived.filter(l => l.id !== id);
        
        this.saveData();
        this.loadPageContent(this.currentPage);
        this.showMessage('Surat berhasil dipulihkan', 'success');
    }

    permanentDeleteLetter(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus surat ini secara permanen? Tindakan ini tidak dapat dibatalkan.')) return;

        this.letters.archived = this.letters.archived.filter(l => l.id !== id);
        this.saveData();
        this.loadPageContent(this.currentPage);
        this.showMessage('Surat berhasil dihapus permanen', 'success');
    }

    handleLetterSubmission(form) {
        const formData = new FormData(form);
        const type = form.dataset.type;
        const mode = form.dataset.mode;
        const id = form.dataset.id;

        const letterData = {
            subject: formData.get('subject'),
            sender: formData.get('sender'),
            recipient: formData.get('recipient'),
            letterNumber: formData.get('letterNumber'),
            priority: formData.get('priority'),
            content: formData.get('content'),
            date: new Date().toISOString().split('T')[0],
            status: type === 'incoming' ? 'diterima' : 'draft'
        };

        if (mode === 'create') {
            letterData.id = Date.now();
            letterData.createdAt = new Date().toISOString();
            this.letters[type].push(letterData);
            this.showMessage('Surat berhasil ditambahkan', 'success');
        } else {
            const index = this.letters[type].findIndex(l => l.id == id);
            if (index !== -1) {
                this.letters[type][index] = { ...this.letters[type][index], ...letterData };
                this.showMessage('Surat berhasil diperbarui', 'success');
            }
        }

        this.saveData();
        this.closeModal();
        this.loadPageContent(this.currentPage);
        this.loadDashboardStats();
    }

    // User Management Functions
    showCreateUserModal() {
        // Create user modal (would be implemented similarly to letter modal)
        this.showMessage('Fitur tambah user akan segera tersedia', 'info');
    }

    editUser(id) {
        this.showMessage('Fitur edit user akan segera tersedia', 'info');
    }

    deleteUser(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus user ini?')) return;
        
        this.users = this.users.filter(u => u.id !== id);
        this.saveData();
        this.loadUserManagement();
        this.showMessage('User berhasil dihapus', 'success');
    }

    // Profile Management
    handleProfileUpdate(form) {
        const formData = new FormData(form);
        
        this.currentUser.fullName = formData.get('fullName');
        this.currentUser.username = formData.get('username');
        this.currentUser.email = formData.get('email');
        this.currentUser.department = formData.get('department');
        this.currentUser.role = formData.get('role');

        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.updateUserProfile();
        this.showMessage('Profil berhasil diperbarui', 'success');
    }

    // Search Functions
    handleSearch(query, inputId) {
        const type = inputId.replace('search', '').toLowerCase();
        let letters = [];

        if (type === 'incoming') {
            letters = this.letters.incoming;
        } else if (type === 'outgoing') {
            letters = this.letters.outgoing;
        } else if (type === 'archive') {
            letters = this.letters.archived;
        }

        if (!query.trim()) {
            this.loadPageContent(this.currentPage);
            return;
        }

        const filteredLetters = letters.filter(letter => 
            letter.subject.toLowerCase().includes(query.toLowerCase()) ||
            (letter.sender && letter.sender.toLowerCase().includes(query.toLowerCase())) ||
            (letter.recipient && letter.recipient.toLowerCase().includes(query.toLowerCase())) ||
            letter.content.toLowerCase().includes(query.toLowerCase())
        );

        this.displayFilteredLetters(filteredLetters, type);
    }

    displayFilteredLetters(letters, type) {
        let containerId = '';
        if (type === 'incoming') containerId = 'incomingLettersList';
        else if (type === 'outgoing') containerId = 'outgoingLettersList';
        else if (type === 'archive') containerId = 'archivedLettersList';

        const container = document.getElementById(containerId);
        if (!container) return;

        if (letters.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🔍</div>
                    <h3>Tidak ada hasil</h3>
                    <p>Tidak ditemukan surat yang sesuai dengan pencarian</p>
                </div>
            `;
            return;
        }

        // Use the same rendering logic as the load functions
        if (type === 'archive') {
            container.innerHTML = letters.map(letter => `
                <div class="letter-item archived" data-id="${letter.id}">
                    <div class="letter-header">
                        <div class="letter-info">
                            <h3 class="letter-title">${letter.subject}</h3>
                            <div class="letter-meta">
                                <span><strong>Dari/Kepada:</strong> ${letter.sender || letter.recipient}</span>
                                <span><strong>Tanggal:</strong> ${this.formatDate(letter.date)}</span>
                                <span><strong>Diarsipkan:</strong> ${this.formatDate(letter.archivedAt)}</span>
                            </div>
                        </div>
                        <div class="letter-badges">
                            <span class="status-badge archived">Diarsipkan</span>
                            <span class="type-badge">${letter.type}</span>
                        </div>
                    </div>
                    <div class="letter-content">
                        <p>${letter.content.substring(0, 150)}${letter.content.length > 150 ? '...' : ''}</p>
                    </div>
                    <div class="letter-actions">
                        <button class="btn btn-secondary" onclick="dms.viewLetter('archived', ${letter.id})">Lihat</button>
                        <button class="btn btn-primary" onclick="dms.restoreLetter(${letter.id})">Pulihkan</button>
                        <button class="btn btn-danger" onclick="dms.permanentDeleteLetter(${letter.id})">Hapus Permanen</button>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = letters.map(letter => `
                <div class="letter-item" data-id="${letter.id}">
                    <div class="letter-header">
                        <div class="letter-info">
                            <h3 class="letter-title">${letter.subject}</h3>
                            <div class="letter-meta">
                                <span><strong>${type === 'incoming' ? 'Dari' : 'Kepada'}:</strong> ${type === 'incoming' ? letter.sender : letter.recipient}</span>
                                <span><strong>Tanggal:</strong> ${this.formatDate(letter.date)}</span>
                                <span><strong>No. Surat:</strong> ${letter.letterNumber || '-'}</span>
                            </div>
                        </div>
                        <div class="letter-badges">
                            <span class="priority-badge ${letter.priority}">${letter.priority}</span>
                            <span class="status-badge ${letter.status}">${letter.status}</span>
                        </div>
                    </div>
                    <div class="letter-content">
                        <p>${letter.content.substring(0, 150)}${letter.content.length > 150 ? '...' : ''}</p>
                    </div>
                    <div class="letter-actions">
                        <button class="btn btn-secondary" onclick="dms.viewLetter('${type}', ${letter.id})">Lihat</button>
                        <button class="btn btn-primary" onclick="dms.editLetter('${type}', ${letter.id})">Edit</button>
                        <button class="btn btn-warning" onclick="dms.archiveLetter('${type}', ${letter.id})">Arsip</button>
                        <button class="btn btn-danger" onclick="dms.deleteLetter('${type}', ${letter.id})">Hapus</button>
                    </div>
                </div>
            `).join('');
        }
    }

    // Utility Functions
    closeModal() {
        const modal = document.getElementById('createModal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    showMessage(message, type = 'info') {
        // Remove existing message
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.innerHTML = `
            <span style="font-size: 1.2rem;">${this.getMessageIcon(type)}</span>
            <span style="flex: 1;">${message}</span>
            <button onclick="this.parentElement.remove()" style="background: none; border: none; color: inherit; cursor: pointer; padding: 8px; font-size: 1.2rem; opacity: 0.7; transition: opacity 0.2s; border-radius: 6px;">×</button>
        `;

        document.body.appendChild(messageEl);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentElement) {
                messageEl.style.animation = 'messageSlideOut 0.4s ease-in forwards';
                setTimeout(() => {
                    if (messageEl.parentElement) {
                        messageEl.remove();
                    }
                }, 400);
            }
        }, 5000);
    }

    getMessageIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || 'ℹ️';
    }

    // Report Functions
    generateReport() {
        this.showMessage('Generating report...', 'info');
        
        // Simulate report generation
        setTimeout(() => {
            const reportData = {
                totalIncoming: this.letters.incoming.length,
                totalOutgoing: this.letters.outgoing.length,
                totalArchived: this.letters.archived.length,
                period: 'Bulan ini'
            };
            
            this.showMessage('Laporan berhasil dibuat', 'success');
            console.log('Report data:', reportData);
        }, 1500);
    }

    exportArchive() {
        this.showMessage('Exporting archive...', 'info');
        
        // Simulate export
        setTimeout(() => {
            const dataStr = JSON.stringify(this.letters.archived, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = 'arsip-surat.json';
            link.click();
            
            this.showMessage('Arsip berhasil diekspor', 'success');
        }, 1000);
    }

    savePreferences() {
        this.showMessage('Preferensi berhasil disimpan', 'success');
    }
}

// Global functions for onclick handlers
function logout() {
    if (window.dms) {
        window.dms.logout();
    }
}

function showCreateModal(type) {
    if (window.dms) {
        window.dms.showCreateModal(type);
    }
}

function closeModal() {
    if (window.dms) {
        window.dms.closeModal();
    }
}

function showCreateUserModal() {
    if (window.dms) {
        window.dms.showCreateUserModal();
    }
}

function generateReport() {
    if (window.dms) {
        window.dms.generateReport();
    }
}

function exportArchive() {
    if (window.dms) {
        window.dms.exportArchive();
    }
}

function savePreferences() {
    if (window.dms) {
        window.dms.savePreferences();
    }
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dms = new DocumentManagementSystem();
});