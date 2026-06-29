// js/components/Navbar.js
import { store } from '../store.js';
import { router } from '../router.js';

let navbarElement = null;

export function renderNavbar() {
    navbarElement = document.getElementById('navbar');
    const state = store.getState();
    const isAuth = store.isAuthenticated();
    const cartCount = store.getCartCount();

    navbarElement.innerHTML = `
        <nav class="navbar">
            <div class="nav-brand">
                <a href="/" data-link>🍕 Food Delivery</a>
            </div>
            <div class="nav-links">
                ${isAuth ? `
                    <a href="/" data-link>Menu</a>
                    <a href="/cart" data-link>Cart ${cartCount > 0 ? `<span class="badge">${cartCount}</span>` : ''}</a>
                    <a href="/orders" data-link>Orders</a>
                    <a href="/profile" data-link>Profile</a>
                    <button id="logout-btn" class="btn btn-outline btn-sm">Logout</button>
                ` : `
                    <a href="/login" data-link>Login</a>
                    <a href="/registration" data-link>Register</a>
                `}
            </div>
        </nav>
    `;

    // Handle logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            store.clearAuth();
            router.navigate('/login');
        });
    }

    // Handle data-link clicks (delegated through router)
    document.querySelectorAll('[data-link]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href) {
                router.navigate(href);
            }
        });
    });
}

// Subscribe to store changes to update navbar
store.subscribe(() => {
    if (navbarElement) {
        renderNavbar();
    }
});