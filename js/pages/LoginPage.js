// js/pages/LoginPage.js
import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { isValidEmail } from '../utils.js';

export function renderLoginPage() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="page-container auth-page">
            <div class="auth-card">
                <h1>Welcome Back</h1>
                <p class="subtitle">Login to your account</p>
                <form id="login-form">
                    <div class="form-group">
                        <label for="email">Email</label>
                        <input type="email" id="email" placeholder="you@example.com" required autocomplete="email" />
                        <span class="error-message" id="email-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" placeholder="Enter your password" required autocomplete="current-password" />
                        <span class="error-message" id="password-error"></span>
                    </div>
                    <div class="form-group">
                        <span class="error-message form-error" id="form-error"></span>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block btn-lg" id="login-btn">Login</button>
                </form>
                <p class="auth-link">Don't have an account? <a href="/registration" data-link>Register</a></p>
            </div>
        </div>
    `;

    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');
    const formError = document.getElementById('form-error');
    const submitBtn = document.getElementById('login-btn');

    const validateForm = () => {
        let isValid = true;
        emailError.textContent = '';
        passwordError.textContent = '';
        formError.textContent = '';

        if (!isValidEmail(emailInput.value)) {
            emailError.textContent = 'Please enter a valid email address';
            isValid = false;
        }

        if (passwordInput.value.length < 6) {
            passwordError.textContent = 'Password must be at least 6 characters';
            isValid = false;
        }

        return isValid;
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in...';

        try {
            const data = await api.login(emailInput.value, passwordInput.value);
            console.log('✅ 登录成功:', data);
            
            if (data.token) {
                store.setAuth(data.token, data.user || { email: emailInput.value });
                router.navigate('/');
            } else {
                throw new Error('服务器未返回 token');
            }
        } catch (error) {
            console.error('❌ 登录失败:', error);
            formError.textContent = error.message || 'Login failed. Please try again.';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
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