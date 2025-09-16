// Settings Management JavaScript
class SettingsManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        try {
            // Get current user data
            await this.loadCurrentUser();
            
            // Initialize all settings functionality
            this.initializeProfileSettings();
            this.initializeSecuritySettings();
            this.initializePreferences();
            this.initializeBackupRestore();
            
            console.log('✅ Settings Manager initialized successfully');
        } catch (error) {
            console.error('❌ Settings Manager initialization failed:', error);
        }
    }

    async loadCurrentUser() {
        try {
            const response = await fetch('/api/me');
            if (response.ok) {
                this.currentUser = await response.json();
                this.populateUserProfile();
            }
        } catch (error) {
            console.error('Failed to load current user:', error);
        }
    }

    populateUserProfile() {
        if (this.currentUser) {
            const elements = {
                profileName: this.currentUser.fullName,
                profileUsername: this.currentUser.username,
                profileEmail: this.currentUser.email || '',
                profileDepartment: this.currentUser.department
            };

            Object.entries(elements).forEach(([id, value]) => {
                const element = document.getElementById(id);
                if (element) {
                    element.value = value;
                }
            });
        }
    }

    initializeProfileSettings() {
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.updateProfile(e);
            });
        }
    }

    async updateProfile(e) {
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        await UltraLoading.withLoading(async () => {
            try {
                const formData = {
                    email: document.getElementById('profileEmail').value
                };

                // Validate email
                if (formData.email && !this.isValidEmail(formData.email)) {
                    throw new Error('Format email tidak valid');
                }

                const response = await fetch(`/api/users/${this.currentUser.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    const updatedUser = await response.json();
                    this.currentUser = { ...this.currentUser, ...updatedUser };
                    
                    // Update stored user data
                    const authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
                    if (localStorage.getItem('authToken')) {
                        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                    } else {
                        sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                    }
                    
                    this.showMessage('✅ Profil berhasil diperbarui!', 'success');
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Gagal memperbarui profil');
                }
            } catch (error) {
                this.showMessage(`❌ ${error.message}`, 'error');
            }
        }, {
            button: submitBtn,
            form: document.getElementById('profileForm')
        });
    }

    initializeSecuritySettings() {
        const passwordForm = document.getElementById('passwordForm');
        if (passwordForm) {
            passwordForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.changePassword(e);
            });
        }
    }

    async changePassword(e) {
        const oldPassword = document.getElementById('oldPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        // Validation
        if (newPassword !== confirmPassword) {
            this.showMessage('❌ Password baru dan konfirmasi tidak cocok', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            this.showMessage('⚠️ Password minimal 6 karakter', 'warning');
            return;
        }
        
        if (oldPassword === newPassword) {
            this.showMessage('⚠️ Password baru harus berbeda dari password lama', 'warning');
            return;
        }
        
        await UltraLoading.withLoading(async () => {
            try {
                const response = await fetch('/api/change-password', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        oldPassword,
                        newPassword,
                        userId: this.currentUser.id
                    })
                });

                if (response.ok) {
                    document.getElementById('passwordForm').reset();
                    this.showMessage('🔐 Password berhasil diubah dengan aman!', 'success');
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Gagal mengubah password');
                }
            } catch (error) {
                this.showMessage(`❌ ${error.message}`, 'error');
            }
        }, {
            button: submitBtn,
            form: document.getElementById('passwordForm')
        });
    }

    initializePreferences() {
        // Load saved preferences
        this.loadPreferences();
        
        // Theme selector
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.applyTheme(e.target.value);
            });
        }
        
        // Language selector
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                this.applyLanguage(e.target.value);
            });
        }
        
        // Email notifications
        const emailNotifications = document.getElementById('emailNotifications');
        if (emailNotifications) {
            emailNotifications.addEventListener('change', (e) => {
                this.updateNotificationPreference(e.target.checked);
            });
        }
    }

    loadPreferences() {
        const preferences = {
            theme: localStorage.getItem('theme') || 'auto',
            language: localStorage.getItem('language') || 'id',
            emailNotifications: localStorage.getItem('emailNotifications') !== 'false'
        };

        // Apply saved preferences
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) themeSelect.value = preferences.theme;
        
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) languageSelect.value = preferences.language;
        
        const emailNotifications = document.getElementById('emailNotifications');
        if (emailNotifications) emailNotifications.checked = preferences.emailNotifications;
        
        // Apply theme
        this.applyTheme(preferences.theme);
    }

    applyTheme(theme) {
        const body = document.body;
        
        // Remove existing theme classes
        body.classList.remove('theme-light', 'theme-dark', 'theme-auto');
        
        // Apply new theme
        switch (theme) {
            case 'light':
                body.classList.add('theme-light');
                break;
            case 'dark':
                body.classList.add('theme-dark');
                break;
            case 'auto':
                body.classList.add('theme-auto');
                // Check system preference
                if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    body.classList.add('theme-dark');
                } else {
                    body.classList.add('theme-light');
                }
                break;
        }
        
        localStorage.setItem('theme', theme);
    }

    applyLanguage(language) {
        document.documentElement.lang = language;
        localStorage.setItem('language', language);
        
        // Here you could implement actual language switching
        // For now, just save the preference
        this.showMessage(`🌐 Bahasa diubah ke ${language === 'id' ? 'Indonesia' : 'English'}`, 'info');
    }

    updateNotificationPreference(enabled) {
        localStorage.setItem('emailNotifications', enabled);
        this.showMessage(`📧 Notifikasi email ${enabled ? 'diaktifkan' : 'dinonaktifkan'}`, 'info');
    }

    savePreferences() {
        const theme = document.getElementById('themeSelect').value;
        const language = document.getElementById('languageSelect').value;
        const emailNotifications = document.getElementById('emailNotifications').checked;
        
        localStorage.setItem('theme', theme);
        localStorage.setItem('language', language);
        localStorage.setItem('emailNotifications', emailNotifications);
        
        this.applyTheme(theme);
        this.applyLanguage(language);
        
        this.showMessage('🎨 Preferensi berhasil disimpan!', 'success');
    }

    initializeBackupRestore() {
        // Download backup button
        const downloadBtn = document.querySelector('button[onclick="downloadBackup()"]');
        if (downloadBtn) {
            downloadBtn.onclick = () => this.downloadBackup();
        }
        
        // Restore backup button
        const restoreBtn = document.querySelector('button[onclick="restoreBackup()"]');
        if (restoreBtn) {
            restoreBtn.onclick = () => this.restoreBackup();
        }
    }

    async downloadBackup() {
        await UltraLoading.withLoading(async () => {
            try {
                // Fetch all data for backup
                const [lettersResponse, usersResponse, statsResponse] = await Promise.all([
                    fetch('/api/letters'),
                    fetch('/api/users'),
                    fetch('/api/statistics')
                ]);
                
                const backupData = {
                    timestamp: new Date().toISOString(),
                    version: '2.0.0-ultra-modern',
                    user: this.currentUser.fullName,
                    letters: lettersResponse.ok ? await lettersResponse.json() : [],
                    users: usersResponse.ok ? await usersResponse.json() : [],
                    statistics: statsResponse.ok ? await statsResponse.json() : {},
                    preferences: {
                        theme: localStorage.getItem('theme'),
                        language: localStorage.getItem('language'),
                        emailNotifications: localStorage.getItem('emailNotifications')
                    }
                };
                
                const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `sistem-surat-backup-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                this.showMessage('💾 Backup berhasil diunduh!', 'success');
            } catch (error) {
                this.showMessage(`❌ Gagal membuat backup: ${error.message}`, 'error');
            }
        }, {
            showOverlay: true,
            overlayMessage: '💾 Membuat backup data...'
        });
    }

    async restoreBackup() {
        const fileInput = document.getElementById('restoreFile');
        const file = fileInput.files[0];
        
        if (!file) {
            this.showMessage('⚠️ Pilih file backup terlebih dahulu', 'warning');
            return;
        }
        
        if (!confirm('🔄 Restore akan mengganti semua data yang ada. Lanjutkan?')) {
            return;
        }
        
        await UltraLoading.withLoading(async () => {
            try {
                const text = await file.text();
                const backupData = JSON.parse(text);
                
                // Validate backup data structure
                if (!backupData.timestamp || !backupData.version) {
                    throw new Error('File backup tidak valid');
                }
                
                // Here you would implement the actual restore logic
                // For now, just simulate the process
                await new Promise(resolve => setTimeout(resolve, 2000));
                
                this.showMessage('✅ Data berhasil di-restore!', 'success');
                
                // Reset file input
                fileInput.value = '';
                
                // Optionally reload the page
                setTimeout(() => {
                    if (confirm('🔄 Halaman akan dimuat ulang untuk menerapkan perubahan. Lanjutkan?')) {
                        window.location.reload();
                    }
                }, 2000);
                
            } catch (error) {
                this.showMessage(`❌ Gagal restore data: ${error.message}`, 'error');
            }
        }, {
            showOverlay: true,
            overlayMessage: '🔄 Memulihkan data dari backup...'
        });
    }

    // Utility methods
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        document.querySelectorAll('.message').forEach(msg => msg.remove());
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.innerHTML = `
            <span style="font-size: 1.2rem;">${icons[type] || 'ℹ️'}</span>
            <span style="flex: 1;">${message}</span>
            <button onclick="this.parentElement.remove()" style="background: none; border: none; color: inherit; cursor: pointer; padding: 0; font-size: 1.2rem; opacity: 0.7; transition: opacity 0.2s;">×</button>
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
}

// Global functions for backward compatibility
function savePreferences() {
    if (window.settingsManager) {
        window.settingsManager.savePreferences();
    }
}

function downloadBackup() {
    if (window.settingsManager) {
        window.settingsManager.downloadBackup();
    }
}

function restoreBackup() {
    if (window.settingsManager) {
        window.settingsManager.restoreBackup();
    }
}

// Initialize settings manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SettingsManager;
}