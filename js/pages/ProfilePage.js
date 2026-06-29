// js/pages/ProfilePage.js
import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { isValidPhone, formatPhone, formatDate } from '../utils.js';

export async function renderProfilePage() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="page-container">
            <h1>👤 Profile</h1>
            <div id="profile-content">
                <div class="loading-spinner">Loading profile...</div>
            </div>
        </div>
    `;

    try {
        let profile = await api.getProfile();
        const state = store.getState();
        // Merge with stored user data if available
        if (state.user) {
            profile = { ...profile, ...state.user };
        }

        const container = document.getElementById('profile-content');

        container.innerHTML = `
            <form id="profile-form" class="profile-form">
                <div class="form-row">
                    <div class="form-group">
                        <label for="profile-name">Full Name</label>
                        <input type="text" id="profile-name" value="${profile.fullName || ''}" required />
                        <span class="error-message" id="name-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="profile-email">Email</label>
                        <input type="email" id="profile-email" value="${profile.email || ''}" disabled />
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="profile-phone">Phone Number</label>
                        <input type="tel" id="profile-phone" value="${profile.phone || '+7'}" placeholder="+7 (xxx) xxx-xx-xx" />
                        <span class="error-message" id="phone-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="profile-birthdate">Birth Date</label>
                        <input type="date" id="profile-birthdate" value="${profile.birthDate || ''}" />
                        <span class="error-message" id="birthdate-error"></span>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group full-width">
                        <label for="profile-address">Address</label>
                        <textarea id="profile-address" rows="2">${profile.address || ''}</textarea>
                        <span class="error-message" id="address-error"></span>
                    </div>
                </div>
                <div class="form-group">
                    <span class="error-message form-error" id="form-error"></span>
                    <span class="success-message" id="success-message" style="color:#27ae60;display:none;"></span>
                </div>
                <button type="submit" class="btn btn-primary" id="save-profile-btn">Save Changes</button>
            </form>
        `;

        // Phone mask
        const phoneInput = document.getElementById('profile-phone');
        phoneInput.addEventListener('input', () => {
            const formatted = formatPhone(phoneInput.value);
            phoneInput.value = formatted;
        });

        // Form submission
        const form = document.getElementById('profile-form');
        const nameError = document.getElementById('name-error');
        const phoneError = document.getElementById('phone-error');
        const birthdateError = document.getElementById('birthdate-error');
        const addressError = document.getElementById('address-error');
        const formError = document.getElementById('form-error');
        const successMsg = document.getElementById('success-message');
        const submitBtn = document.getElementById('save-profile-btn');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            nameError.textContent = '';
            phoneError.textContent = '';
            birthdateError.textContent = '';
            addressError.textContent = '';
            formError.textContent = '';
            successMsg.style.display = 'none';

            const name = document.getElementById('profile-name').value.trim();
            const phone = document.getElementById('profile-phone').value;
            const birthDate = document.getElementById('profile-birthdate').value;
            const address = document.getElementById('profile-address').value.trim();

            let isValid = true;

            if (!name) {
                nameError.textContent = 'Name is required';
                isValid = false;
            }

            if (phone && !isValidPhone(phone)) {
                phoneError.textContent = 'Phone must be in format +7 (xxx) xxx-xx-xx';
                isValid = false;
            }

            if (birthDate) {
                const date = new Date(birthDate);
                if (isNaN(date.getTime())) {
                    birthdateError.textContent = 'Invalid date';
                    isValid = false;
                }
            }

            if (!isValid) return;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';

            try {
                const data = {
                    fullName: name,
                    phone: phone || null,
                    birthDate: birthDate || null,
                    address: address || null
                };

                const updated = await api.updateProfile(data);
                // Update store
                store.setState({ user: { ...store.getState().user, ...data } });
                successMsg.textContent = 'Profile updated successfully!';
                successMsg.style.display = 'block';
            } catch (error) {
                formError.textContent = error.message || 'Failed to update profile';
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Save Changes';
            }
        });

        setupDataLinks();

    } catch (error) {
        document.getElementById('profile-content').innerHTML = `
            <div class="empty-message">
                <span class="empty-icon">😕</span>
                Failed to load profile: ${error.message}
            </div>
        `;
    }
}

function setupDataLinks() {
    document.querySelectorAll('[data-link]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href) router.navigate(href);
        });
    });
}