// js/pages/OrderDetailsPage.js
import { api } from '../api.js';
import { router } from '../router.js';
import { formatDate, formatPrice, getStatusClass } from '../utils.js';

export async function renderOrderDetailsPage({ params }) {
    const content = document.getElementById('content');
    const id = params.id;

    console.log('📦 订单详情页面加载，ID:', id);

    if (!id) {
        content.innerHTML = `
            <div class="page-container">
                <h1>订单ID无效</h1>
                <a href="/orders" data-link class="btn btn-primary">返回订单列表</a>
            </div>
        `;
        setupDataLinks();
        return;
    }

    content.innerHTML = `
        <div class="page-container">
            <div class="loading-spinner">加载订单详情...</div>
        </div>
    `;

    try {
        const order = await api.getOrder(id);
        console.log('📦 订单详情数据:', order);

        let orderData = order;
        if (Array.isArray(order) && order.length > 0) {
            orderData = order[0];
        }

        const dishes = orderData.dishes || orderData.items || [];

        content.innerHTML = `
            <div class="page-container order-details">
                <a href="/orders" data-link class="btn btn-link">← 返回订单列表</a>
                <h1>订单 #${orderData.id || id}</h1>
                
                <div style="margin:16px 0;display:flex;gap:24px;flex-wrap:wrap;">
                    <span><strong>状态:</strong> <span class="order-status ${getStatusClass(orderData.status)}" style="padding:4px 14px;border-radius:20px;">${orderData.status || '处理中'}</span></span>
                    <span><strong>下单时间:</strong> ${formatDate(orderData.orderTime)}</span>
                    <span><strong>配送时间:</strong> ${formatDate(orderData.deliveryTime)}</span>
                    <span><strong>地址:</strong> ${orderData.address || '无地址'}</span>
                    <span><strong>总价:</strong> ${formatPrice(orderData.price || orderData.total || 0)}</span>
                </div>

                ${orderData.status === 'InProcess' ? `
                    <button class="btn btn-success" id="confirm-delivery-btn">✓ 确认送达</button>
                ` : ''}

                <h2 style="margin-top:24px;">订单商品</h2>
                <div class="order-items-list">
                    ${dishes.length > 0 ? dishes.map(item => `
                        <div class="order-item">
                            <span>${item.name || `商品 #${item.dishId || item.id}`} × ${item.amount || item.quantity || 1}</span>
                            <span>${formatPrice((item.price || 0) * (item.amount || item.quantity || 1))}</span>
                        </div>
                    `).join('') : '<p>订单中无商品</p>'}
                </div>

                <div style="margin-top:16px;padding-top:16px;border-top:2px solid #eee;display:flex;justify-content:space-between;font-size:18px;">
                    <strong>总计</strong>
                    <strong style="color:#e74c3c;">${formatPrice(orderData.price || orderData.total || 0)}</strong>
                </div>
            </div>
        `;

        const confirmBtn = document.getElementById('confirm-delivery-btn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', async () => {
                if (confirm('确认此订单已送达？')) {
                    try {
                        await api.confirmOrder(id);
                        renderOrderDetailsPage({ params });
                    } catch (error) {
                        alert('确认送达失败: ' + error.message);
                    }
                }
            });
        }

        setupDataLinks();

    } catch (error) {
        console.error('❌ 加载订单详情失败:', error);
        content.innerHTML = `
            <div class="page-container">
                <h1>订单未找到</h1>
                <p>${error.message}</p>
                <a href="/orders" data-link class="btn btn-primary">返回订单列表</a>
            </div>
        `;
        setupDataLinks();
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