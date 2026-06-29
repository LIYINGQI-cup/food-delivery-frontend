// js/store.js
import { api } from './api.js';

const STORAGE_KEY = 'food_delivery_state';

class Store {
    constructor() {
        this.state = this.loadState();
        this.listeners = [];
        if (this.isAuthenticated()) {
            this.syncCartOnLogin();
        }
    }

    getDefaultState() {
        return {
            user: null,
            token: null,
            cart: [],
            menuFilters: {
                categories: [],
                vegetarian: false,
                sorting: 'NameAsc',
                page: 1,
                pageSize: 10
            },
            pagination: {
                currentPage: 1,
                totalPages: 1,
                totalCount: 0
            }
        };
    }

    loadState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                const defaults = this.getDefaultState();
                return { ...defaults, ...parsed };
            }
        } catch (e) {
            console.warn('Failed to load state:', e);
        }
        return this.getDefaultState();
    }

    saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } catch (e) {
            console.warn('Failed to save state:', e);
        }
        this.notifyListeners();
    }

    getState() {
        return { ...this.state };
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.saveState();
    }

    update(updater) {
        this.state = updater(this.state);
        this.saveState();
    }

    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notifyListeners() {
        this.listeners.forEach(listener => listener(this.state));
    }

    // ===== Auth =====
    setAuth(token, user) {
        this.setState({ token, user });
        setTimeout(() => this.syncCartOnLogin(), 500);
    }

    clearAuth() {
        this.setState({ token: null, user: null, cart: [] });
    }

    isAuthenticated() {
        return !!this.state.token;
    }

    // ===== Cart =====
    async addToCart(dish, quantity = 1) {
        console.log('🛒 添加购物车:', dish.name, '数量:', quantity);
        
        if (this.isAuthenticated()) {
            try {
                for (let i = 0; i < quantity; i++) {
                    await api.addToCart(dish.id);
                }
                console.log('✅ 已同步到服务器');
            } catch (error) {
                console.warn('⚠️ 同步到服务器失败:', error.message);
            }
        }

        const existing = this.state.cart.find(item => item.id === dish.id);
        let newCart;
        if (existing) {
            newCart = this.state.cart.map(item =>
                item.id === dish.id
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            );
        } else {
            newCart = [...this.state.cart, { ...dish, quantity }];
        }
        this.setState({ cart: newCart });
    }

    async updateCartQuantity(dishId, quantity) {
        console.log('🔄 更新数量:', dishId, '->', quantity);
        
        if (this.isAuthenticated()) {
            try {
                const currentItem = this.state.cart.find(item => item.id == dishId);
                if (!currentItem) return;
                
                const currentQty = currentItem.quantity;
                
                if (quantity > currentQty) {
                    const diff = quantity - currentQty;
                    for (let i = 0; i < diff; i++) {
                        await api.addToCart(dishId);
                    }
                } else if (quantity < currentQty) {
                    const diff = currentQty - quantity;
                    for (let i = 0; i < diff; i++) {
                        await api.deleteFromCart(dishId, true);
                    }
                }
                console.log('✅ 已同步到服务器');
            } catch (error) {
                console.warn('⚠️ 同步到服务器失败:', error.message);
            }
        }

        if (quantity <= 0) {
            this.removeFromCart(dishId);
            return;
        }
        const newCart = this.state.cart.map(item =>
            item.id == dishId ? { ...item, quantity } : item
        );
        this.setState({ cart: newCart });
    }

    async removeFromCart(dishId) {
        console.log('🗑️ 移除购物车:', dishId);
        
        if (this.isAuthenticated()) {
            try {
                await api.deleteFromCart(dishId, false);
                console.log('✅ 已从服务器删除');
            } catch (error) {
                // 忽略 404 错误
                if (error.message && error.message.includes('404')) {
                    console.log(`ℹ️ 商品 ${dishId} 已不存在，跳过`);
                } else {
                    console.warn('⚠️ 从服务器删除失败:', error.message);
                }
            }
        }

        const newCart = this.state.cart.filter(item => item.id != dishId);
        this.setState({ cart: newCart });
    }

    // ✅ 修复：清空购物车 - 直接清空本地，不调用API
    async clearCart() {
        console.log('🗑️ 清空购物车');
        // 下单后服务器会自动清空购物车，直接清空本地即可
        this.setState({ cart: [] });
        console.log('✅ 购物车已清空');
    }

    async syncCartOnLogin() {
        if (!this.isAuthenticated()) {
            console.log('⚠️ 未登录，跳过同步');
            return;
        }

        console.log('🔄 正在从服务器同步购物车...');
        try {
            const serverCart = await api.getCart();
            console.log('📦 服务器购物车原始数据:', serverCart);
            
            let items = [];
            if (serverCart) {
                if (Array.isArray(serverCart)) {
                    items = serverCart;
                } else if (serverCart.items && Array.isArray(serverCart.items)) {
                    items = serverCart.items;
                } else {
                    for (const key of Object.keys(serverCart)) {
                        if (Array.isArray(serverCart[key])) {
                            items = serverCart[key];
                            break;
                        }
                    }
                }
            }
            
            console.log('📦 解析后的购物车:', items);

            if (items && items.length > 0) {
                const cartItems = items.map(item => ({
                    id: item.dishId || item.id,
                    name: item.name || 'Unknown',
                    price: item.price || 0,
                    image: item.image || '',
                    quantity: item.amount || item.quantity || 1
                }));
                this.setState({ cart: cartItems });
                console.log('✅ 已从服务器同步购物车:', cartItems.length, '件商品');
            } else {
                console.log('⚠️ 服务器购物车为空，保留本地购物车');
            }
        } catch (error) {
            console.warn('⚠️ 从服务器同步购物车失败:', error.message);
        }
    }

    // ✅ 修复：同步购物车时忽略404错误
    async syncLocalCartToServer() {
        const localCart = this.state.cart;
        
        if (!localCart || localCart.length === 0) {
            console.log('📦 本地购物车为空，无需同步');
            return;
        }

        console.log('🔄 正在同步购物车到服务器...');
        console.log('📦 本地购物车:', JSON.stringify(localCart, null, 2));

        if (!this.isAuthenticated()) {
            console.warn('⚠️ 未登录，无法同步');
            return;
        }

        try {
            let serverItems = [];
            try {
                const serverData = await api.getCart();
                console.log('📦 服务器购物车原始数据:', serverData);
                
                if (serverData) {
                    if (Array.isArray(serverData)) {
                        serverItems = serverData;
                    } else if (serverData.items && Array.isArray(serverData.items)) {
                        serverItems = serverData.items;
                    }
                }
                console.log('📦 服务器购物车商品数:', serverItems.length);
            } catch (e) {
                console.log('⚠️ 获取服务器购物车失败:', e.message);
            }

            // ✅ 清空服务器购物车时忽略404
            if (serverItems.length > 0) {
                console.log('🗑️ 清空服务器购物车...');
                for (const item of serverItems) {
                    const itemId = item.dishId || item.id;
                    if (itemId) {
                        try {
                            await api.deleteFromCart(itemId, false);
                            console.log(`🗑️ 删除: ${itemId}`);
                        } catch (e) {
                            if (e.message && e.message.includes('404')) {
                                console.log(`ℹ️ 商品 ${itemId} 已不存在，跳过`);
                            } else {
                                console.warn(`⚠️ 删除 ${itemId} 失败:`, e.message);
                            }
                        }
                    }
                }
            }

            const checkData = await api.getCart();
            console.log('📦 清空后服务器购物车:', checkData);

            console.log('📤 添加本地购物车到服务器...');
            for (const item of localCart) {
                const itemId = item.id;
                console.log(`📤 添加 ${item.name}，数量: ${item.quantity}`);
                for (let i = 0; i < item.quantity; i++) {
                    try {
                        await api.addToCart(itemId);
                        console.log(`✅ 添加 ${item.name} (${i + 1}/${item.quantity})`);
                    } catch (e) {
                        console.warn(`⚠️ 添加 ${item.name} 失败:`, e.message);
                    }
                }
            }

            const verifyData = await api.getCart();
            console.log('📦 同步后服务器购物车:', verifyData);
            
            if (verifyData && Array.isArray(verifyData) && verifyData.length > 0) {
                console.log('✅ 购物车同步完成！服务器购物车有', verifyData.length, '件商品');
            } else {
                console.warn('⚠️ 同步后服务器购物车仍为空，请检查');
            }
            
            console.log('✅ 购物车同步完成！');
        } catch (error) {
            console.error('❌ 同步购物车失败:', error);
            throw new Error('同步购物车失败: ' + error.message);
        }
    }

    getCartTotal() {
        return this.state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    getCartCount() {
        return this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    isInCart(dishId) {
        return this.state.cart.some(item => item.id == dishId);
    }

    getCartItem(dishId) {
        return this.state.cart.find(item => item.id == dishId);
    }

    setFilters(filters) {
        this.update(s => ({
            ...s,
            menuFilters: { ...s.menuFilters, ...filters }
        }));
    }
}

export const store = new Store();