// js/pages/OrdersPage.js
import { api } from '../api.js';
import { router } from '../router.js';
import { formatDate, formatPrice, getStatusClass } from '../utils.js';

export async function renderOrdersPage() {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="page-container">
            <h1>📦 My Orders</h1>
            <div id="orders-list">
                <div class="loading-spinner">Loading orders...</div>
            </div>
        </div>
    `;

    try {
        const orders = await api.getOrders();

        const container = document.getElementById('orders-list');

        if (!orders || orders.length === 0) {
            container.innerHTML = `
                <div class="empty-message">
                    <span class="empty-icon">📦</span>
                    You haven't placed any orders yet
                    <p style="margin-top:12px;"><a href="/" data-link class="btn btn-primary">Start Ordering</a></p>
                </div>
            `;
            setupDataLinks();
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="order-card" data-order-id="${order.id}" style="cursor:pointer;">
                <div class="order-header">
                    <span class="order-id">Order #${order.id}</span>
                    <span class="order-status ${getStatusClass(order.status)}">${order.status || 'Pending'}</span>
                </div>
                <div class="order-meta">
                    <span>📅 ${formatDate(order.orderTime || order.createdAt)}</span>
                    <span style="margin-left:16px;">📍 ${order.address || 'No address'}</span>
                    <span style="margin-left:16px;font-weight:600;color:#e74c3c;">${formatPrice(order.total || 0)}</span>
                </div>
                <div style="margin-top:8px;font-size:14px;color:#888;">
                    ${order.items ? `${order.items.length} items` : ''}
                </div>
            </div>
        `).join('');

        // Click to view order details
        container.querySelectorAll('.order-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.orderId;
                router.navigate(`/order/${id}`);
            });
        });

        setupDataLinks();

    } catch (error) {
        document.getElementById('orders-list').innerHTML = `
            <div class="empty-message">
                <span class="empty-icon">😕</span>
                Failed to load orders: ${error.message}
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