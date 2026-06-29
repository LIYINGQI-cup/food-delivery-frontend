// js/pages/RegistrationPage.js
import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { isValidEmail, isValidPhone, formatPhone } from '../utils.js';

export function renderRegistrationPage() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="page-container auth-page">
            <div class="auth-card">
                <h1>Create Account</h1>
                <p class="subtitle">Join us and start ordering</p>
                <form id="register-form">
                    <div class="form-group">
                        <label for="fullName">Full Name *</label>
                        <input type="text" id="fullName" placeholder="John Doe" required />
                        <span class="error-message" id="name-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="email">Email *</label>
                        <input type="email" id="email" placeholder="you@example.com" required />
                        <span class="error-message" id="email-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="password">Password *</label>
                        <input type="password" id="password" placeholder="Min 6 characters" required minlength="6" />
                        <span class="error-message" id="password-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="phone">Phone Number</label>
                        <input type="tel" id="phone" placeholder="+7 (999) 999-99-99" />
                        <span class="error-message" id="phone-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="birthDate">Birth Date</label>
                        <input type="date" id="birthDate" />
                        <span class="error-message" id="birthdate-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="address">Address</label>
                        <input type="text" id="address" placeholder="Your delivery address" />
                        <span class="error-message" id="address-error"></span>
                    </div>
                    <div class="form-group">
                        <span class="error-message form-error" id="form-error"></span>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block btn-lg" id="register-btn">Create Account</button>
                </form>
                <p class="auth-link">Already have an account? <a href="/login" data-link>Login</a></p>
            </div>
        </div>
    `;

    const form = document.getElementById('register-form');
    const nameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const phoneInput = document.getElementById('phone');
    const birthDateInput = document.getElementById('birthDate');
    const addressInput = document.getElementById('address');
    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const phoneError = document.getElementById('phone-error');
    const birthdateError = document.getElementById('birthdate-error');
    const addressError = document.getElementById('address-error');
    const formError = document.getElementById('form-error');
    const submitBtn = document.getElementById('register-btn');

    // Phone input mask
    phoneInput.addEventListener('input', () => {
        const formatted = formatPhone(phoneInput.value);
        phoneInput.value = formatted;
    });

    const validateForm = () => {
        let isValid = true;
        nameError.textContent = '';
        emailError.textContent = '';
        passwordError.textContent = '';
        phoneError.textContent = '';
        birthdateError.textContent = '';
        addressError.textContent = '';
        formError.textContent = '';

        if (!nameInput.value.trim()) {
            nameError.textContent = 'Name is required';
            isValid = false;
        }

        if (!isValidEmail(emailInput.value)) {
            emailError.textContent = 'Please enter a valid email address';
            isValid = false;
        }

        if (passwordInput.value.length < 6) {
            passwordError.textContent = 'Password must be at least 6 characters';
            isValid = false;
        }

        if (phoneInput.value && !isValidPhone(phoneInput.value)) {
            phoneError.textContent = 'Phone must be in format +7 (xxx) xxx-xx-xx';
            isValid = false;
        }

        if (birthDateInput.value) {
            const birthDate = new Date(birthDateInput.value);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            if (age < 0 || age > 120) {
                birthdateError.textContent = 'Please enter a valid birth date';
                isValid = false;
            }
        }

        return isValid;
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating account...';

        // 构建符合 API 要求的数据
        const data = {
            fullName: nameInput.value.trim(),
            password: passwordInput.value,
            email: emailInput.value,
            address: addressInput.value.trim() || null,
            birthDate: birthDateInput.value ? new Date(birthDateInput.value).toISOString() : null,
            phoneNumber: phoneInput.value || null
        };

        console.log('📝 注册数据:', data);

        try {
            const response = await api.register(data);
            console.log('✅ 注册成功:', response);
            
            // 保存 token 和用户信息
            if (response.token) {
                store.setAuth(response.token, response.user || { email: data.email, fullName: data.fullName });
                router.navigate('/');
            } else {
                throw new Error('服务器未返回 token');
            }
        } catch (error) {
            console.error('❌ 注册失败:', error);
            formError.textContent = error.message || 'Registration failed. Please try again.';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Account';
        }
    });

    // Handle data-link clicks
    document.querySelectorAll('[data-link]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href) router.navigate(href);
        });
    });
}