// js/api.js
import { store } from './store.js';

const BASE_URL = 'https://food-delivery.int.kreosoft.space';

class ApiService {
    constructor() {
        this.baseUrl = BASE_URL;
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        const token = store.getState().token;
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            ...options,
            headers: {
                ...this.getHeaders(),
                ...options.headers
            }
        };

        console.log('📡 请求 URL:', url);

        try {
            const response = await fetch(url, config);
            console.log('📡 响应状态:', response.status);
            console.log('📡 Content-Type:', response.headers.get('content-type'));

            if (response.status === 401) {
                store.clearAuth();
                window.location.href = '/login';
                throw new Error('会话已过期，请重新登录');
            }

            if (response.status === 404) {
                const text = await response.text();
                throw new Error(`API 地址不存在 (404): ${url}`);
            }

            if (response.status === 204) {
                return null;
            }

            const text = await response.text();
            console.log('📡 原始响应:', text);

            if (!text || text.trim() === '') {
                if (response.ok) {
                    console.log('📡 响应为空，但状态码成功，返回空对象');
                    return {};
                }
                throw new Error(`服务器返回空响应 (状态码: ${response.status})`);
            }

            let data;
            try {
                data = JSON.parse(text);
            } catch (parseError) {
                if (text.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
                    return { id: text };
                }
                data = { _raw: text };
            }

            if (!response.ok) {
                let errorMessage = '请求失败';
                if (data) {
                    if (data.DuplicateUserName) {
                        errorMessage = data.DuplicateUserName;
                    } else if (data.message) {
                        errorMessage = data.message;
                    } else if (data.errors) {
                        errorMessage = typeof data.errors === 'string' ? data.errors : JSON.stringify(data.errors);
                    } else if (typeof data === 'string') {
                        errorMessage = data;
                    }
                }
                throw new Error(errorMessage);
            }

            return data;
        } catch (error) {
            console.error('❌ API错误:', error);
            if (error.message.includes('Failed to fetch')) {
                throw new Error('无法连接到服务器，请检查网络');
            }
            throw error;
        }
    }

    // ===== Auth =====
    async login(email, password) {
        return this.request('/api/account/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    async register(data) {
        return this.request('/api/account/register', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async logout() {
        return this.request('/api/account/logout', {
            method: 'POST'
        });
    }

    // ===== User =====
    async getProfile() {
        return this.request('/api/account/profile');
    }

    async updateProfile(data) {
        return this.request('/api/account/profile', {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // ===== Dishes =====
    async getDishes(params = {}) {
        const queryParams = new URLSearchParams();
        
        if (params.categories && params.categories.length) {
            params.categories.forEach(cat => queryParams.append('categories', cat));
        }
        if (params.vegetarian !== undefined && params.vegetarian !== null) {
            queryParams.append('vegetarian', String(params.vegetarian));
        }
        if (params.sorting) {
            queryParams.append('sorting', params.sorting);
        }
        if (params.page) {
            queryParams.append('page', String(params.page));
        }
        if (params.pageSize) {
            queryParams.append('pageSize', String(params.pageSize));
        }

        const query = queryParams.toString();
        return this.request(`/api/dish${query ? '?' + query : ''}`);
    }

    async getDish(id) {
        return this.request(`/api/dish/${id}`);
    }

    async rateDish(id, rating) {
        return this.request(`/api/dish/${id}/rating`, {
            method: 'POST',
            body: JSON.stringify({ rating })
        });
    }

    async checkCanRate(id) {
        return this.request(`/api/dish/${id}/rating/check`);
    }

    // ===== Basket (购物车) =====
    async getCart() {
        return this.request('/api/basket');
    }

    async addToCart(dishId) {
        return this.request(`/api/basket/dish/${dishId}`, {
            method: 'POST'
        });
    }

    async deleteFromCart(dishId, increase = false) {
        return this.request(`/api/basket/dish/${dishId}?increase=${increase}`, {
            method: 'DELETE'
        });
    }

    // ===== Orders =====
    async createOrder(deliveryTime, address) {
        let formattedTime = deliveryTime;
        
        if (formattedTime && !formattedTime.includes('Z') && !formattedTime.includes('+')) {
            if (formattedTime.includes('T')) {
                if (formattedTime.length === 16) {
                    formattedTime = formattedTime + ':00.000Z';
                } else if (formattedTime.length === 19) {
                    formattedTime = formattedTime + '.000Z';
                }
            } else {
                try {
                    const date = new Date(formattedTime);
                    if (!isNaN(date.getTime())) {
                        formattedTime = date.toISOString();
                    }
                } catch (e) {
                    console.warn('时间格式转换失败:', e);
                }
            }
        }
        
        console.log('📦 订单数据:', { deliveryTime: formattedTime, address });
        
        return this.request('/api/order', {
            method: 'POST',
            body: JSON.stringify({ 
                deliveryTime: formattedTime, 
                address: address 
            })
        });
    }

    async getOrders() {
        return this.request('/api/order');
    }

    // ✅ 修改这里：确保 getOrder 方法正确
    async getOrder(id) {
        return this.request(`/api/order/${id}`);
    }

    async confirmOrder(id) {
        return this.request(`/api/order/${id}/status`, {
            method: 'POST'
        });
    }
}

export const api = new ApiService();