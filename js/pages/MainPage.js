// js/pages/MainPage.js
import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { renderDishCard } from '../components/DishCard.js';
import { renderPagination } from '../components/Pagination.js';

const CATEGORIES = ['Wok', 'Pizza', 'Soup', 'Dessert', 'Drink'];

// 存储 dishes 数据
let cachedDishes = [];

export async function renderMainPage({ query } = {}) {
    const content = document.getElementById('content');

    const categories = query.categories 
        ? (Array.isArray(query.categories) ? query.categories : [query.categories])
        : [];
    const vegetarian = query.vegetarian === 'true';
    const sorting = query.sorting || 'NameAsc';
    const page = parseInt(query.page) || 1;
    const pageSize = parseInt(query.pageSize) || 10;

    store.setFilters({ categories, vegetarian, sorting, page, pageSize });

    content.innerHTML = `
        <div class="page-container">
            <h1>🍕 Menu</h1>
            <div class="filters-section">
                <div class="filter-group">
                    <label>Categories</label>
                    <div class="category-checkboxes">
                        ${CATEGORIES.map(cat => `
                            <label class="checkbox-label">
                                <input type="checkbox" value="${cat}" ${categories.includes(cat) ? 'checked' : ''} />
                                ${cat}
                            </label>
                        `).join('')}
                    </div>
                </div>
                <div class="filter-group">
                    <label>
                        <input type="checkbox" id="vegetarian-filter" ${vegetarian ? 'checked' : ''} />
                        🌱 Vegetarian Only
                    </label>
                </div>
                <div class="filter-group">
                    <label>Sort by</label>
                    <select id="sorting-select">
                        <option value="NameAsc" ${sorting === 'NameAsc' ? 'selected' : ''}>Name A→Z</option>
                        <option value="NameDesc" ${sorting === 'NameDesc' ? 'selected' : ''}>Name Z→A</option>
                        <option value="PriceAsc" ${sorting === 'PriceAsc' ? 'selected' : ''}>Price ↑</option>
                        <option value="PriceDesc" ${sorting === 'PriceDesc' ? 'selected' : ''}>Price ↓</option>
                        <option value="RatingAsc" ${sorting === 'RatingAsc' ? 'selected' : ''}>Rating ↑</option>
                        <option value="RatingDesc" ${sorting === 'RatingDesc' ? 'selected' : ''}>Rating ↓</option>
                    </select>
                </div>
            </div>
            <div id="dishes-container" class="dishes-grid">
                <div class="loading-spinner">Loading</div>
            </div>
            <div id="pagination-container"></div>
        </div>
    `;

    let dishes = [];
    let pagination = { currentPage: page, totalPages: 1, totalCount: 0 };

    try {
        const data = await api.getDishes({
            categories,
            vegetarian,
            sorting,
            page,
            pageSize
        });

        dishes = data.dishes || data.items || [];
        pagination = {
            currentPage: data.currentPage || page,
            totalPages: data.totalPages || 1,
            totalCount: data.totalCount || dishes.length
        };

        store.update(s => ({ ...s, pagination }));
    } catch (error) {
        document.getElementById('dishes-container').innerHTML = `
            <div class="empty-message">
                <span class="empty-icon">😕</span>
                Failed to load dishes: ${error.message}
            </div>
        `;
        setupFilterEvents();
        setupDataLinks();
        return;
    }

    // ✅ 保存菜品数据到缓存
    cachedDishes = dishes;

    // 渲染菜品
    const container = document.getElementById('dishes-container');
    if (!dishes || dishes.length === 0) {
        container.innerHTML = `
            <div class="empty-message">
                <span class="empty-icon">🍽️</span>
                No dishes found
            </div>
        `;
    } else {
        container.innerHTML = dishes.map(dish => renderDishCard(dish)).join('');
    }

    // ✅ 设置全局事件监听
    setupGlobalEventListeners();
    setupFilterEvents();
    setupPaginationEvents(pagination);
    setupDataLinks();
}

// ===== 全局事件监听 =====
let globalListenersSetup = false;

function setupGlobalEventListeners() {
    if (globalListenersSetup) {
        console.log('⚠️ 全局事件已存在，跳过重复绑定');
        return;
    }
    
    globalListenersSetup = true;

    console.log('✅ 全局事件监听已设置，菜品数量:', cachedDishes.length);
    console.log('📋 菜品ID列表:', cachedDishes.map(d => d.id));

    document.addEventListener('click', function(e) {
        // 1. Add to Cart
        const addBtn = e.target.closest('[data-add-to-cart]');
        if (addBtn) {
            e.preventDefault();
            e.stopPropagation();
            const dishId = addBtn.dataset.addToCart;
            console.log('🔍 点击 Add to Cart, dishId:', dishId, '类型:', typeof dishId);
            
            // ✅ 使用 == 比较（自动类型转换）
            const dish = cachedDishes.find(d => d.id == dishId);
            if (dish) {
                console.log('🛒 添加菜品到购物车:', dish.name);
                store.addToCart(dish);
                setTimeout(() => {
                    renderMainPageFromCurrentState();
                }, 100);
            } else {
                console.error('❌ 找不到菜品 ID:', dishId);
                console.log('可用的 ID:', cachedDishes.map(d => d.id));
            }
            return;
        }

        // 2. Update quantity
        const updateBtn = e.target.closest('[data-update-cart]');
        if (updateBtn) {
            e.preventDefault();
            e.stopPropagation();
            const dishId = updateBtn.dataset.updateCart;
            const change = parseInt(updateBtn.dataset.change);
            console.log('🔄 更新数量, dishId:', dishId, 'change:', change);
            
            const currentItem = store.getState().cart.find(item => item.id == dishId);
            if (currentItem) {
                const newQuantity = currentItem.quantity + change;
                store.updateCartQuantity(dishId, newQuantity);
                setTimeout(() => {
                    renderMainPageFromCurrentState();
                }, 100);
            }
            return;
        }

        // 3. Remove from cart
        const removeBtn = e.target.closest('[data-remove-from-cart]');
        if (removeBtn) {
            e.preventDefault();
            e.stopPropagation();
            const dishId = removeBtn.dataset.removeFromCart;
            console.log('🗑️ 从购物车移除, dishId:', dishId);
            store.removeFromCart(dishId);
            setTimeout(() => {
                renderMainPageFromCurrentState();
            }, 100);
            return;
        }
    });
}

// ===== 重新渲染 =====
function renderMainPageFromCurrentState() {
    console.log('🔄 重新渲染页面...');
    const state = store.getState();
    const filters = state.menuFilters;
    const params = new URLSearchParams();
    filters.categories.forEach(cat => params.append('categories', cat));
    if (filters.vegetarian) params.append('vegetarian', 'true');
    if (filters.sorting && filters.sorting !== 'NameAsc') params.append('sorting', filters.sorting);
    params.append('page', filters.page);
    router.navigate(`/?${params.toString()}`, true);
}

// ===== 筛选事件 =====
function setupFilterEvents() {
    const categoryCheckboxes = document.querySelectorAll('.category-checkboxes input[type="checkbox"]');
    const vegetarianFilter = document.getElementById('vegetarian-filter');
    const sortingSelect = document.getElementById('sorting-select');

    const updateFilters = () => {
        const selectedCategories = [];
        categoryCheckboxes.forEach(cb => {
            if (cb.checked) selectedCategories.push(cb.value);
        });
        const isVegetarian = vegetarianFilter ? vegetarianFilter.checked : false;
        const sortValue = sortingSelect ? sortingSelect.value : 'NameAsc';

        const params = new URLSearchParams();
        selectedCategories.forEach(cat => params.append('categories', cat));
        if (isVegetarian) params.append('vegetarian', 'true');
        if (sortValue && sortValue !== 'NameAsc') params.append('sorting', sortValue);
        params.append('page', 1);

        router.navigate(`/?${params.toString()}`);
    };

    categoryCheckboxes.forEach(cb => {
        cb.removeEventListener('change', updateFilters);
        cb.addEventListener('change', updateFilters);
    });
    
    if (vegetarianFilter) {
        vegetarianFilter.removeEventListener('change', updateFilters);
        vegetarianFilter.addEventListener('change', updateFilters);
    }
    
    if (sortingSelect) {
        sortingSelect.removeEventListener('change', updateFilters);
        sortingSelect.addEventListener('change', updateFilters);
    }
}

// ===== 分页事件 =====
function setupPaginationEvents(pagination) {
    const paginationContainer = document.getElementById('pagination-container');
    if (!paginationContainer) return;

    const filters = store.getState().menuFilters;
    
    const onPageChange = (newPage) => {
        const params = new URLSearchParams();
        filters.categories.forEach(cat => params.append('categories', cat));
        if (filters.vegetarian) params.append('vegetarian', 'true');
        if (filters.sorting && filters.sorting !== 'NameAsc') params.append('sorting', filters.sorting);
        params.append('page', newPage);
        router.navigate(`/?${params.toString()}`);
    };

    paginationContainer.innerHTML = renderPagination({
        currentPage: pagination.currentPage,
        totalPages: pagination.totalPages,
        onPageChange
    });
}

// ===== 数据链接 =====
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