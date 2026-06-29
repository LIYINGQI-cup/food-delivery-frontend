// js/pages/PurchasePage.js
import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { formatPrice } from '../utils.js';

export async function renderPurchasePage() {
    const content = document.getElementById('content');
    
    await store.syncLocalCartToServer();
    
    const state = store.getState();
    const cart = state.cart;

    console.log('📦 本地购物车:', cart);

    if (!cart || cart.length === 0) {
        content.innerHTML = `
            <div class="page-container">
                <h1>📋 Checkout</h1>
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
            <h1>📋 Checkout</h1>
            
            <h2>Order Summary</h2>
            <div style="margin:12px 0;">
                ${cart.map(item => `
                    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f0;">
                        <span>${item.name} × ${item.quantity}</span>
                        <span>${formatPrice(item.price * item.quantity)}</span>
                    </div>
                `).join('')}
                <div style="display:flex;justify-content:space-between;padding:12px 0;font-size:18px;font-weight:700;border-top:2px solid #eee;">
                    <span>Total</span>
                    <span style="color:#e74c3c;">${formatPrice(total)}</span>
                </div>
            </div>

            <form id="order-form" style="margin-top:24px;">
                <div class="form-group">
                    <label for="delivery-time">Delivery Time *</label>
                    <input type="datetime-local" id="delivery-time" required />
                    <span class="error-message" id="time-error"></span>
                </div>
                <div class="form-group">
                    <label for="delivery-address">Delivery Address *</label>
                    <textarea id="delivery-address" placeholder="Enter your delivery address" required>${state.user?.address || ''}</textarea>
                    <span class="error-message" id="address-error"></span>
                </div>
                <div class="form-group">
                    <span class="error-message form-error" id="form-error"></span>
                </div>
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                    <button type="submit" class="btn btn-primary btn-lg" id="place-order-btn">Place Order</button>
                    <a href="/cart" data-link class="btn btn-outline">Back to Cart</a>
                </div>
            </form>
        </div>
    `;

    const timeInput = document.getElementById('delivery-time');
    
    // 设置最小时间为3小时后
    const now = new Date();
    const minTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const minTimeStr = minTime.toISOString().slice(0, 16);
    timeInput.min = minTimeStr;
    
    const defaultTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    timeInput.value = defaultTime.toISOString().slice(0, 16);
    
    console.log('⏰ 当前时间:', now.toISOString());
    console.log('⏰ 最小配送时间:', minTimeStr);
    console.log('⏰ 默认配送时间:', timeInput.value);

    const form = document.getElementById('order-form');
    const timeError = document.getElementById('time-error');
    const addressError = document.getElementById('address-error');
    const formError = document.getElementById('form-error');
    const submitBtn = document.getElementById('place-order-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        timeError.textContent = '';
        addressError.textContent = '';
        formError.textContent = '';

        const deliveryTime = timeInput.value;
        const address = document.getElementById('delivery-address').value.trim();

        let isValid = true;

        if (!deliveryTime) {
            timeError.textContent = '请选择配送时间';
            isValid = false;
        } else {
            const selected = new Date(deliveryTime);
            const now = new Date();
            const minDelivery = new Date(now.getTime() + 60 * 60 * 1000);
            
            if (selected < minDelivery) {
                timeError.textContent = '配送时间必须至少比当前时间晚60分钟';
                isValid = false;
            }
        }

        if (!address) {
            addressError.textContent = '请输入配送地址';
            isValid = false;
        }

        if (!isValid) return;

        submitBtn.disabled = true;
        submitBtn.textContent = '正在下单...';

        try {
            await store.syncLocalCartToServer();
            
            const verifyCart = await api.getCart();
            console.log('📦 下单前服务器购物车:', verifyCart);
            
            let cartItems = [];
            if (verifyCart) {
                if (Array.isArray(verifyCart)) {
                    cartItems = verifyCart;
                } else if (verifyCart.items && Array.isArray(verifyCart.items)) {
                    cartItems = verifyCart.items;
                }
            }
            
            if (cartItems.length === 0) {
                formError.textContent = '购物车同步失败，请返回购物车重新添加菜品';
                submitBtn.disabled = false;
                submitBtn.textContent = 'Place Order';
                return;
            }
            
            console.log('✅ 服务器购物车有', cartItems.length, '件商品，可以下单');
            
            const formattedTime = new Date(deliveryTime).toISOString();
            console.log('📦 格式化后时间:', formattedTime);
            console.log('📦 配送地址:', address);
            
            const response = await api.createOrder(formattedTime, address);
            console.log('✅ 订单创建响应:', response);
            
            let orderId = null;
            
            // 尝试从响应获取ID
            if (response && Object.keys(response).length > 0) {
                orderId = response.id || response.orderId;
                if (!orderId && typeof response === 'object') {
                    for (const key of Object.keys(response)) {
                        if (key.toLowerCase().includes('id')) {
                            orderId = response[key];
                            break;
                        }
                    }
                }
            }
            
            // ✅ 如果响应为空，从订单列表获取最新订单
            if (!orderId) {
                console.log('⚠️ 订单API返回空响应，从订单列表获取最新订单...');
                try {
                    const orders = await api.getOrders();
                    console.log('📦 订单列表:', orders);
                    if (orders && orders.length > 0) {
                        const latestOrder = orders[0];
                        orderId = latestOrder.id || latestOrder.orderId;
                        console.log('📦 从订单列表获取的订单ID:', orderId);
                    } else {
                        console.log('⚠️ 订单列表为空');
                    }
                } catch (e) {
                    console.warn('获取订单列表失败:', e.message);
                }
            }
            
            console.log('📦 最终订单ID:', orderId);
            
            if (!orderId) {
                formError.textContent = '订单创建失败，请查看订单列表确认';
                submitBtn.disabled = false;
                submitBtn.textContent = 'Place Order';
                return;
            }
            
            await store.clearCart();
            console.log('✅ 购物车已清空');
            
            router.navigate(`/order/${orderId}`);
        } catch (error) {
            console.error('❌ 下单失败:', error);
            formError.textContent = error.message || '下单失败，请重试';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Place Order';
        }
    });

    setupDataLinks();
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