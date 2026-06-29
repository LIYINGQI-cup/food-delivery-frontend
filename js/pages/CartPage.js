// js/pages/CartPage.js
import { store } from '../store.js';
import { router } from '../router.js';
import { formatPrice } from '../utils.js';

export function renderCartPage() {
    const content = document.getElementById('content');
    const state = store.getState();
    const cart = state.cart;

    if (!cart || cart.length === 0) {
        content.innerHTML = `
            <div class="page-container">
                <h1>🛒 Your Cart</h1>
                <div class="empty-message">
                    <span class="empty-icon">🛒</span>
                    Your cart is empty
                    <p style="margin-top:12px;"><a href="/" data-link class="btn btn-primary">Browse Menu</a></p>
                </div>
            </div>
        `;
        setupDataLinks();
        return;
    }

    const total = store.getCartTotal();

    content.innerHTML = `
        <div class="page-container">
            <h1>🛒 Your Cart</h1>
            <div id="cart-items">
                ${cart.map(item => `
                    <div class="cart-item" data-dish-id="${item.id}">
                        <div class="cart-item-image">
                            <img src="${item.image || 'https://picsum.photos/70/70?random=' + item.id}" 
                                 alt="${item.name}"
                                 onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2270%22 height=%2270%22><rect fill=%22%23eee%22 width=%2270%22 height=%2270%22/><text x=%2250%%22 y=%2250%%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22>Food</text></svg>'" />
                        </div>
                        <div class="cart-item-info">
                            <h4>${item.name}</h4>
                            <span class="item-price">${formatPrice(item.price)} each</span>
                        </div>
                        <div class="cart-item-controls">
                            <button class="btn btn-outline btn-sm" data-cart-update="${item.id}" data-change="-1">−</button>
                            <span style="font-weight:600;min-width:28px;text-align:center;">${item.quantity}</span>
                            <button class="btn btn-outline btn-sm" data-cart-update="${item.id}" data-change="1">+</button>
                            <button class="btn btn-danger btn-sm" data-cart-remove="${item.id}">✕</button>
                            <span style="font-weight:600;min-width:70px;text-align:right;">${formatPrice(item.price * item.quantity)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="cart-summary">
                <div>
                    <strong>Total:</strong>
                    <span class="total">${formatPrice(total)}</span>
                </div>
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                    <button class="btn btn-outline" id="clear-cart-btn">Clear Cart</button>
                    <a href="/purchase" data-link class="btn btn-primary btn-lg">Proceed to Checkout</a>
                </div>
            </div>
        </div>
    `;

    // 绑定购物车事件
    setupCartEvents();
    setupDataLinks();
}

function setupCartEvents() {
    const container = document.getElementById('cart-items');
    if (!container) return;

    // 移除旧的事件监听器（通过克隆替换）
    const newContainer = container.cloneNode(true);
    container.parentNode.replaceChild(newContainer, container);

    const cartContainer = document.getElementById('cart-items');
    
    // 使用事件委托
    cartContainer.addEventListener('click', function(e) {
        // 更新数量
        const updateBtn = e.target.closest('[data-cart-update]');
        if (updateBtn) {
            e.preventDefault();
            const id = parseInt(updateBtn.dataset.cartUpdate);
            const change = parseInt(updateBtn.dataset.change);
            const currentItem = store.getState().cart.find(item => item.id === id);
            if (currentItem) {
                const newQuantity = currentItem.quantity + change;
                store.updateCartQuantity(id, newQuantity);
                renderCartPage(); // 重新渲染
            }
            return;
        }

        // 移除单个商品
        const removeBtn = e.target.closest('[data-cart-remove]');
        if (removeBtn) {
            e.preventDefault();
            const id = parseInt(removeBtn.dataset.cartRemove);
            store.removeFromCart(id);
            renderCartPage(); // 重新渲染
            return;
        }
    });

    // 清空购物车
    const clearBtn = document.getElementById('clear-cart-btn');
    if (clearBtn) {
        // 移除旧监听器
        const newClearBtn = clearBtn.cloneNode(true);
        clearBtn.parentNode.replaceChild(newClearBtn, clearBtn);
        
        document.getElementById('clear-cart-btn').addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to clear your cart?')) {
                store.clearCart();
                renderCartPage();
            }
        });
    }
}

function setupDataLinks() {
    document.querySelectorAll('[data-link]').forEach(link => {
        link.removeEventListener('click', handleDataLinkClick);
        link.addEventListener('click', handleDataLinkClick);
    });
}

function handleDataLinkClick(e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    if (href) router.navigate(href);
}