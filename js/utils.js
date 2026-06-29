// js/utils.js

// Phone number mask: +7 (xxx) xxx-xx-xx
export function formatPhone(value) {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // Limit to 11 digits (7 + 10)
    const limited = digits.slice(0, 11);
    
    if (limited.length === 0) return '+7';
    
    let formatted = '+7';
    if (limited.length > 1) {
        formatted += ' (' + limited.slice(1, 4);
    }
    if (limited.length >= 4) {
        formatted += ') ' + limited.slice(4, 7);
    }
    if (limited.length >= 7) {
        formatted += '-' + limited.slice(7, 9);
    }
    if (limited.length >= 9) {
        formatted += '-' + limited.slice(9, 11);
    }
    
    return formatted;
}

// Validate phone number (must be +7 (xxx) xxx-xx-xx format)
export function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length === 11 && digits.startsWith('7');
}

// Validate email
export function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Format date for display
export function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format price
export function formatPrice(price) {
    return `${Number(price).toFixed(2)} ₽`;
}

// Get status class
export function getStatusClass(status) {
    const map = {
        'In Process': 'in-process',
        'Delivered': 'delivered',
        'Cancelled': 'cancelled'
    };
    return map[status] || '';
}

// Debounce helper
export function debounce(fn, delay = 300) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), delay);
    };
}

// Generate star rating HTML
export function renderStars(rating, interactive = false, onRate = null) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const total = 5;
    
    let html = '';
    for (let i = 1; i <= total; i++) {
        if (interactive) {
            html += `<button class="star-btn" data-value="${i}" ${i <= rating ? 'active' : ''}>★</button>`;
        } else {
            if (i <= fullStars) {
                html += '★';
            } else if (i === fullStars + 1 && hasHalf) {
                html += '☆';
            } else {
                html += '☆';
            }
        }
    }
    
    if (interactive && onRate) {
        // Add event listeners after render
        setTimeout(() => {
            document.querySelectorAll('.star-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const value = parseInt(btn.dataset.value);
                    onRate(value);
                });
                btn.addEventListener('mouseenter', () => {
                    const value = parseInt(btn.dataset.value);
                    document.querySelectorAll('.star-btn').forEach(b => {
                        b.classList.toggle('active', parseInt(b.dataset.value) <= value);
                    });
                });
                btn.addEventListener('mouseleave', () => {
                    document.querySelectorAll('.star-btn').forEach(b => {
                        b.classList.toggle('active', parseInt(b.dataset.value) <= rating);
                    });
                });
            });
        }, 0);
    }
    
    return html;
}