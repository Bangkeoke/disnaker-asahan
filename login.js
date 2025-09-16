// Enhanced Login System - Professional & Secure
class LoginSystem {
    constructor() {
        this.currentForm = 'login';
        this.isLoading = false;
        this.validationRules = {
            username: {
                minLength: 3,
                maxLength: 50,
                pattern: /^[a-zA-Z0-9._@-]+$/
            },
            email: {
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            },
            password: {
                minLength: 6,
                maxLength: 100,
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/
            },
            fullName: {
                minLength: 2,
                maxLength: 100,
                pattern: /^[a-zA-Z\s]+$/
            }
        };
        
        this.init();
    }

    init() {
        this.checkExistingSession();
        this.setupEventListeners();
        this.setupFormValidation();
        this.setupPasswordToggle();
        this.setupKeyboardNavigation();
        this.focusFirstInput();
    }

    // Session Management
    checkExistingSession() {
        const currentUser = localStorage.getItem('currentUser');
        const rememberLogin = localStorage.getItem('rememberLogin');
        
        if (currentUser && rememberLogin === 'true') {
            this.showMessage('Anda sudah login. Mengalihkan ke dashboard...', 'info');
            setTimeout(() => {
                window.location.href = './index.html';
            }, 1500);
        }
    }

    // Event Listeners Setup
    setupEventListeners() {
        // Form submissions
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Form switching
        window.showLoginForm = () => this.showLoginForm();
        window.showRegisterForm = () => this.showRegisterForm();
        window.showForgotPassword = () => this.showForgotPassword();

        // Real-time validation
        this.setupRealTimeValidation();
    }

    setupRealTimeValidation() {
        // Login form validation
        const loginInputs = ['username', 'password'];
        loginInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', () => this.validateField(inputId, input.value));
                input.addEventListener('blur', () => this.validateField(inputId, input.value, true));
                input.addEventListener('focus', () => this.clearFieldError(inputId));
            }
        });

        // Register form validation
        const registerInputs = ['registerFullName', 'registerUsername', 'registerEmail', 'registerPassword', 'registerConfirmPassword'];
        registerInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', () => this.validateRegisterField(inputId, input.value));
                input.addEventListener('blur', () => this.validateRegisterField(inputId, input.value, true));
                input.addEventListener('focus', () => this.clearRegisterFieldError(inputId));
            }
        });
    }

    setupPasswordToggle() {
        const toggleButton = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');
        
        if (toggleButton && passwordInput) {
            toggleButton.addEventListener('click', () => {
                const isPassword = passwordInput.type === 'password';
                passwordInput.type = isPassword ? 'text' : 'password';
                
                const eyeOpen = toggleButton.querySelector('.eye-open');
                const eyeClosed = toggleButton.querySelector('.eye-closed');
                
                if (isPassword) {
                    eyeOpen.style.display = 'none';
                    eyeClosed.style.display = 'block';
                } else {
                    eyeOpen.style.display = 'block';
                    eyeClosed.style.display = 'none';
                }
            });
        }
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Enter key to submit form
            if (e.key === 'Enter' && !e.shiftKey) {
                const activeElement = document.activeElement;
                if (activeElement && activeElement.form) {
                    e.preventDefault();
                    const submitButton = activeElement.form.querySelector('button[type="submit"]');
                    if (submitButton && !submitButton.disabled) {
                        submitButton.click();
                    }
                }
            }
            
            // Escape key to clear errors
            if (e.key === 'Escape') {
                this.clearAllErrors();
            }
        });
    }

    focusFirstInput() {
        setTimeout(() => {
            const firstInput = document.querySelector('#loginForm input:first-of-type');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    }

    // Form Switching
    showLoginForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
            this.currentForm = 'login';
            this.clearAllErrors();
            this.focusFirstInput();
        }
    }

    showRegisterForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
            this.currentForm = 'register';
            this.clearAllErrors();
            
            setTimeout(() => {
                const firstInput = document.querySelector('#registerForm input:first-of-type');
                if (firstInput) {
                    firstInput.focus();
                }
            }, 100);
        }
    }

    showForgotPassword() {
        this.showMessage('Fitur reset password akan segera tersedia. Silakan hubungi administrator sistem.', 'info');
    }

    // Validation Functions
    validateField(fieldId, value, showError = false) {
        const errorElement = document.getElementById(`${fieldId}Error`);
        const successElement = document.getElementById(`${fieldId}Success`);
        const inputElement = document.getElementById(fieldId);
        
        if (!errorElement || !inputElement) return true;

        let isValid = true;
        let errorMessage = '';

        // Clear previous states
        this.clearFieldError(fieldId);

        if (fieldId === 'username') {
            if (!value.trim()) {
                if (showError) {
                    errorMessage = 'Username atau email wajib diisi';
                    isValid = false;
                }
            } else if (value.length < this.validationRules.username.minLength) {
                errorMessage = `Username minimal ${this.validationRules.username.minLength} karakter`;
                isValid = false;
            } else if (!this.validationRules.username.pattern.test(value) && !this.validationRules.email.pattern.test(value)) {
                errorMessage = 'Format username atau email tidak valid';
                isValid = false;
            } else {
                this.showFieldSuccess(fieldId, 'Username valid');
            }
        }

        if (fieldId === 'password') {
            if (!value.trim()) {
                if (showError) {
                    errorMessage = 'Password wajib diisi';
                    isValid = false;
                }
            } else if (value.length < this.validationRules.password.minLength) {
                errorMessage = `Password minimal ${this.validationRules.password.minLength} karakter`;
                isValid = false;
            } else {
                this.showFieldSuccess(fieldId, 'Password valid');
            }
        }

        if (errorMessage && (showError || value.trim())) {
            this.showFieldError(fieldId, errorMessage);
        }

        return isValid;
    }

    validateRegisterField(fieldId, value, showError = false) {
        const fieldName = fieldId.replace('register', '').toLowerCase();
        let isValid = true;
        let errorMessage = '';

        // Clear previous states
        this.clearRegisterFieldError(fieldId);

        switch (fieldName) {
            case 'fullname':
                if (!value.trim()) {
                    if (showError) {
                        errorMessage = 'Nama lengkap wajib diisi';
                        isValid = false;
                    }
                } else if (value.length < this.validationRules.fullName.minLength) {
                    errorMessage = `Nama minimal ${this.validationRules.fullName.minLength} karakter`;
                    isValid = false;
                } else if (!this.validationRules.fullName.pattern.test(value)) {
                    errorMessage = 'Nama hanya boleh mengandung huruf dan spasi';
                    isValid = false;
                }
                break;

            case 'username':
                if (!value.trim()) {
                    if (showError) {
                        errorMessage = 'Username wajib diisi';
                        isValid = false;
                    }
                } else if (value.length < this.validationRules.username.minLength) {
                    errorMessage = `Username minimal ${this.validationRules.username.minLength} karakter`;
                    isValid = false;
                } else if (!this.validationRules.username.pattern.test(value)) {
                    errorMessage = 'Username hanya boleh mengandung huruf, angka, titik, underscore, dan dash';
                    isValid = false;
                } else if (this.isUsernameExists(value)) {
                    errorMessage = 'Username sudah digunakan';
                    isValid = false;
                }
                break;

            case 'email':
                if (!value.trim()) {
                    if (showError) {
                        errorMessage = 'Email wajib diisi';
                        isValid = false;
                    }
                } else if (!this.validationRules.email.pattern.test(value)) {
                    errorMessage = 'Format email tidak valid';
                    isValid = false;
                } else if (this.isEmailExists(value)) {
                    errorMessage = 'Email sudah digunakan';
                    isValid = false;
                }
                break;

            case 'password':
                if (!value.trim()) {
                    if (showError) {
                        errorMessage = 'Password wajib diisi';
                        isValid = false;
                    }
                } else if (value.length < this.validationRules.password.minLength) {
                    errorMessage = `Password minimal ${this.validationRules.password.minLength} karakter`;
                    isValid = false;
                }
                break;

            case 'confirmpassword':
                const password = document.getElementById('registerPassword').value;
                if (!value.trim()) {
                    if (showError) {
                        errorMessage = 'Konfirmasi password wajib diisi';
                        isValid = false;
                    }
                } else if (value !== password) {
                    errorMessage = 'Konfirmasi password tidak cocok';
                    isValid = false;
                }
                break;
        }

        if (errorMessage && (showError || value.trim())) {
            this.showRegisterFieldError(fieldId, errorMessage);
        }

        return isValid;
    }

    // Helper Functions for Validation
    isUsernameExists(username) {
        const users = JSON.parse(localStorage.getItem('systemUsers') || '[]');
        return users.some(user => user.username.toLowerCase() === username.toLowerCase());
    }

    isEmailExists(email) {
        const users = JSON.parse(localStorage.getItem('systemUsers') || '[]');
        return users.some(user => user.email.toLowerCase() === email.toLowerCase());
    }

    // Error/Success Display Functions
    showFieldError(fieldId, message) {
        const errorElement = document.getElementById(`${fieldId}Error`);
        const inputElement = document.getElementById(fieldId);
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        if (inputElement) {
            inputElement.classList.add('error');
            inputElement.classList.remove('success');
        }
    }

    showFieldSuccess(fieldId, message) {
        const successElement = document.getElementById(`${fieldId}Success`);
        const inputElement = document.getElementById(fieldId);
        
        if (successElement) {
            successElement.textContent = message;
            successElement.style.display = 'block';
        }
        
        if (inputElement) {
            inputElement.classList.add('success');
            inputElement.classList.remove('error');
        }
    }

    clearFieldError(fieldId) {
        const errorElement = document.getElementById(`${fieldId}Error`);
        const successElement = document.getElementById(`${fieldId}Success`);
        const inputElement = document.getElementById(fieldId);
        
        if (errorElement) {
            errorElement.style.display = 'none';
            errorElement.textContent = '';
        }
        
        if (successElement) {
            successElement.style.display = 'none';
            successElement.textContent = '';
        }
        
        if (inputElement) {
            inputElement.classList.remove('error', 'success');
        }
    }

    showRegisterFieldError(fieldId, message) {
        const fieldName = fieldId.replace('register', '').toLowerCase();
        let errorElementId = '';
        
        switch (fieldName) {
            case 'fullname':
                errorElementId = 'fullNameError';
                break;
            case 'username':
                errorElementId = 'registerUsernameError';
                break;
            case 'email':
                errorElementId = 'registerEmailError';
                break;
            case 'password':
                errorElementId = 'registerPasswordError';
                break;
            case 'confirmpassword':
                errorElementId = 'confirmPasswordError';
                break;
            default:
                errorElementId = `${fieldName}Error`;
        }
        
        const errorElement = document.getElementById(errorElementId);
        const inputElement = document.getElementById(fieldId);
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        if (inputElement) {
            inputElement.classList.add('error');
        }
    }

    clearRegisterFieldError(fieldId) {
        const fieldName = fieldId.replace('register', '').toLowerCase();
        let errorElementId = '';
        
        switch (fieldName) {
            case 'fullname':
                errorElementId = 'fullNameError';
                break;
            case 'username':
                errorElementId = 'registerUsernameError';
                break;
            case 'email':
                errorElementId = 'registerEmailError';
                break;
            case 'password':
                errorElementId = 'registerPasswordError';
                break;
            case 'confirmpassword':
                errorElementId = 'confirmPasswordError';
                break;
            default:
                errorElementId = `${fieldName}Error`;
        }
        
        const errorElement = document.getElementById(errorElementId);
        const inputElement = document.getElementById(fieldId);
        
        if (errorElement) {
            errorElement.style.display = 'none';
            errorElement.textContent = '';
        }
        
        if (inputElement) {
            inputElement.classList.remove('error');
        }
    }

    clearAllErrors() {
        // Clear login form errors
        const loginFields = ['username', 'password'];
        loginFields.forEach(field => this.clearFieldError(field));
        
        // Clear register form errors
        const registerFields = ['registerFullName', 'registerUsername', 'registerEmail', 'registerPassword', 'registerConfirmPassword'];
        registerFields.forEach(field => this.clearRegisterFieldError(field));
    }

    // Form Submission Handlers
    async handleLogin(e) {
        e.preventDefault();
        
        if (this.isLoading) return;
        
        const formData = new FormData(e.target);
        const username = formData.get('username').trim();
        const password = formData.get('password');
        const rememberMe = formData.get('rememberMe') === 'on';
        
        // Validate form
        const isUsernameValid = this.validateField('username', username, true);
        const isPasswordValid = this.validateField('password', password, true);
        
        if (!isUsernameValid || !isPasswordValid) {
            this.showMessage('Mohon perbaiki kesalahan pada form', 'error');
            return;
        }
        
        // Show loading state
        this.setLoadingState(true, 'login');
        
        try {
            // Simulate API call delay
            await this.delay(1500);
            
            // Authenticate user
            const authResult = this.authenticateUser(username, password);
            
            if (authResult.success) {
                // Store user session
                localStorage.setItem('currentUser', JSON.stringify(authResult.user));
                
                if (rememberMe) {
                    localStorage.setItem('rememberLogin', 'true');
                } else {
                    localStorage.removeItem('rememberLogin');
                }
                
                this.showMessage('Login berhasil! Mengalihkan ke dashboard...', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = './index.html';
                }, 1500);
                
            } else {
                this.showMessage(authResult.message, 'error');
            }
            
        } catch (error) {
            console.error('Login error:', error);
            this.showMessage('Terjadi kesalahan sistem. Silakan coba lagi.', 'error');
        } finally {
            this.setLoadingState(false, 'login');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        if (this.isLoading) return;
        
        const formData = new FormData(e.target);
        const userData = {
            fullName: formData.get('fullName').trim(),
            username: formData.get('username').trim(),
            email: formData.get('email').trim(),
            department: formData.get('department'),
            role: formData.get('role'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword')
        };
        
        // Validate all fields
        let isValid = true;
        isValid &= this.validateRegisterField('registerFullName', userData.fullName, true);
        isValid &= this.validateRegisterField('registerUsername', userData.username, true);
        isValid &= this.validateRegisterField('registerEmail', userData.email, true);
        isValid &= this.validateRegisterField('registerPassword', userData.password, true);
        isValid &= this.validateRegisterField('registerConfirmPassword', userData.confirmPassword, true);
        
        // Validate select fields
        if (!userData.department) {
            this.showRegisterFieldError('registerDepartment', 'Departemen wajib dipilih');
            isValid = false;
        }
        
        if (!userData.role) {
            this.showRegisterFieldError('registerRole', 'Role wajib dipilih');
            isValid = false;
        }
        
        if (!isValid) {
            this.showMessage('Mohon perbaiki kesalahan pada form', 'error');
            return;
        }
        
        // Show loading state
        this.setLoadingState(true, 'register');
        
        try {
            // Simulate API call delay
            await this.delay(2000);
            
            // Register user
            const registerResult = this.registerUser(userData);
            
            if (registerResult.success) {
                this.showMessage('Registrasi berhasil! Silakan login dengan akun baru Anda.', 'success');
                
                // Switch to login form and clear register form
                setTimeout(() => {
                    this.showLoginForm();
                    document.getElementById('registerForm').reset();
                    
                    // Pre-fill username in login form
                    document.getElementById('username').value = userData.username;
                }, 1500);
                
            } else {
                this.showMessage(registerResult.message, 'error');
            }
            
        } catch (error) {
            console.error('Registration error:', error);
            this.showMessage('Terjadi kesalahan sistem. Silakan coba lagi.', 'error');
        } finally {
            this.setLoadingState(false, 'register');
        }
    }

    // Authentication Functions
    authenticateUser(username, password) {
        // Get existing users
        const users = JSON.parse(localStorage.getItem('systemUsers') || '[]');
        
        // Check if user exists
        const user = users.find(u => 
            (u.username.toLowerCase() === username.toLowerCase() || 
             u.email.toLowerCase() === username.toLowerCase()) &&
            u.password === password
        );
        
        if (user) {
            // Create session user object (without password)
            const sessionUser = {
                id: user.id,
                username: user.username,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                department: user.department,
                loginTime: new Date().toISOString()
            };
            
            return {
                success: true,
                user: sessionUser
            };
        } else {
            return {
                success: false,
                message: 'Username/email atau password tidak valid'
            };
        }
    }

    registerUser(userData) {
        try {
            // Get existing users
            const users = JSON.parse(localStorage.getItem('systemUsers') || '[]');
            
            // Check if username or email already exists
            const existingUser = users.find(u => 
                u.username.toLowerCase() === userData.username.toLowerCase() ||
                u.email.toLowerCase() === userData.email.toLowerCase()
            );
            
            if (existingUser) {
                return {
                    success: false,
                    message: 'Username atau email sudah digunakan'
                };
            }
            
            // Create new user
            const newUser = {
                id: Date.now(),
                fullName: userData.fullName,
                username: userData.username,
                email: userData.email,
                department: userData.department,
                role: userData.role,
                password: userData.password, // In production, this should be hashed
                createdAt: new Date().toISOString(),
                isActive: true
            };
            
            // Add to users array
            users.push(newUser);
            
            // Save to localStorage
            localStorage.setItem('systemUsers', JSON.stringify(users));
            
            return {
                success: true,
                user: newUser
            };
            
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: 'Terjadi kesalahan saat mendaftar'
            };
        }
    }

    // UI Helper Functions
    setLoadingState(isLoading, formType) {
        this.isLoading = isLoading;
        
        const button = document.getElementById(formType === 'login' ? 'loginButton' : 'registerButton');
        const btnContent = button.querySelector('.btn-content');
        const btnLoading = button.querySelector('.btn-loading');
        
        if (isLoading) {
            button.disabled = true;
            btnContent.style.display = 'none';
            btnLoading.style.display = 'flex';
            button.classList.add('loading');
        } else {
            button.disabled = false;
            btnContent.style.display = 'flex';
            btnLoading.style.display = 'none';
            button.classList.remove('loading');
        }
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.toast-message');
        existingMessages.forEach(msg => msg.remove());
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `toast-message toast-${type}`;
        messageEl.innerHTML = `
            <div class="toast-content">
                <div class="toast-icon">${this.getMessageIcon(type)}</div>
                <div class="toast-text">${message}</div>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        // Add to container
        let container = document.getElementById('messageContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'messageContainer';
            container.className = 'message-container';
            document.body.appendChild(container);
        }
        
        container.appendChild(messageEl);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentElement) {
                messageEl.style.animation = 'slideOut 0.4s ease-in forwards';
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

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Form Validation Setup
    setupFormValidation() {
        // Add validation classes and attributes
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('invalid', (e) => {
                e.preventDefault();
                const fieldId = input.id;
                const message = input.validationMessage || 'Field ini tidak valid';
                
                if (fieldId.startsWith('register')) {
                    this.showRegisterFieldError(fieldId, message);
                } else {
                    this.showFieldError(fieldId, message);
                }
            });
        });
    }
}

// Initialize login system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.loginSystem = new LoginSystem();
});

// Export for global access
window.LoginSystem = LoginSystem;