// js/app.js
import { router } from './router.js';
import { store } from './store.js';
import { renderNavbar } from './components/Navbar.js';

// Import page renderers
import { renderLoginPage } from './pages/LoginPage.js';
import { renderRegistrationPage } from './pages/RegistrationPage.js';
import { renderProfilePage } from './pages/ProfilePage.js';
import { renderMainPage } from './pages/MainPage.js';
import { renderItemPage } from './pages/ItemPage.js';
import { renderCartPage } from './pages/CartPage.js';
import { renderOrdersPage } from './pages/OrdersPage.js';
import { renderOrderDetailsPage } from './pages/OrderDetailsPage.js';
import { renderPurchasePage } from './pages/PurchasePage.js';
import { renderNotFoundPage } from './pages/NotFoundPage.js';

// Register all routes
router.addRoute('/', renderMainPage);
router.addRoute('/login', renderLoginPage);
router.addRoute('/registration', renderRegistrationPage);
router.addRoute('/profile', renderProfilePage, { protected: true });
router.addRoute('/item/:id', renderItemPage);
router.addRoute('/cart', renderCartPage, { protected: true });
router.addRoute('/orders', renderOrdersPage, { protected: true });
router.addRoute('/order/:id', renderOrderDetailsPage, { protected: true });
router.addRoute('/purchase', renderPurchasePage, { protected: true });

// Set 404 handler
router.setNotFound(renderNotFoundPage);

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    renderNavbar();
    router.init();
});

window.__app = { router, store };