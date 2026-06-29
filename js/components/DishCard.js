// js/components/DishCard.js
import { store } from '../store.js';

export function renderDishCard(dish) {
    const cart = store.getState().cart;
    const inCart = cart.find(item => item.id === dish.id);
    const isVegetarian = dish.vegetarian || false;
    const rating = dish.rating || 0;

    // ✅ 确保 id 是有效的
    const dishId = dish.id;
    console.log('渲染菜品:', dish.name, 'ID:', dishId, '类型:', typeof dishId);

    return `
        <div class="dish-card" data-dish-id="${dishId}">
            <div class="dish-image">
                <img src="${dish.image || 'https://picsum.photos/300/200?random=' + dishId}" 
                     alt="${dish.name}" 
                     loading="lazy"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22200%22><rect fill=%22%23eee%22 width=%22300%22 height=%22200%22/><text x=%2250%%22 y=%2250%%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22>No Image</text></svg>'" />
                ${isVegetarian ? '<span class="veg-badge">🌱 Vegetarian</span>' : ''}
            </div>
            <div class="dish-info">
                <h3><a href="/item/${dishId}" data-link>${dish.name}</a></h3>
                <p class="dish-description">${dish.description || ''}</p>
                <div class="dish-meta">
                    <span class="dish-price">${Number(dish.price).toFixed(2)} ₽</span>
                    <span class="dish-rating">⭐ ${rating > 0 ? rating.toFixed(1) : 'No ratings'}</span>
                </div>
                <div class="dish-actions">
                    ${inCart ? `
                        <div class="cart-controls">
                            <button class="btn btn-outline btn-sm" data-update-cart="${dishId}" data-change="-1">−</button>
                            <span class="quantity">${inCart.quantity}</span>
                            <button class="btn btn-outline btn-sm" data-update-cart="${dishId}" data-change="1">+</button>
                            <button class="btn btn-danger btn-sm" data-remove-from-cart="${dishId}">✕</button>
                        </div>
                    ` : `
                        <button class="btn btn-primary btn-sm" data-add-to-cart="${dishId}">Add to Cart</button>
                    `}
                </div>
            </div>
        </div>
    `;
}

export function setupDishCardEvents(container) {
    container.addEventListener('click', (e) => {
        // Add to cart
        const addBtn = e.target.closest('[data-add-to-cart]');
        if (addBtn) {
            e.preventDefault();
            const id = parseInt(addBtn.dataset.addToCart);
            // Find the dish data from the card
            const card = addBtn.closest('.dish-card');
            const name = card.querySelector('h3 a')?.textContent || '';
            const price = parseFloat(card.querySelector('.dish-price')?.textContent || '0');
            const image = card.querySelector('.dish-image img')?.src || '';
            const dish = { id, name, price, image };
            store.addToCart(dish);
            // Update the card UI
            updateCardUI(card, dish);
        }

        // Update cart quantity
        const updateBtn = e.target.closest('[data-update-cart]');
        if (updateBtn) {
            e.preventDefault();
            const id = parseInt(updateBtn.dataset.updateCart);
            const change = parseInt(updateBtn.dataset.change);
            const currentItem = store.getState().cart.find(item => item.id === id);
            if (currentItem) {
                const newQuantity = currentItem.quantity + change;
                store.updateCartQuantity(id, newQuantity);
            }
        }

        // Remove from cart
        const removeBtn = e.target.closest('[data-remove-from-cart]');
        if (removeBtn) {
            e.preventDefault();
            const id = parseInt(removeBtn.dataset.removeFromCart);
            store.removeFromCart(id);
        }
    });
}

function updateCardUI(card, dish) {
    const actions = card.querySelector('.dish-actions');
    if (!actions) return;

    const inCart = store.getState().cart.find(item => item.id === dish.id);
    
    if (inCart) {
        actions.innerHTML = `
            <div class="cart-controls">
                <button class="btn btn-outline btn-sm" data-update-cart="${dish.id}" data-change="-1">−</button>
                <span class="quantity">${inCart.quantity}</span>
                <button class="btn btn-outline btn-sm" data-update-cart="${dish.id}" data-change="1">+</button>
                <button class="btn btn-danger btn-sm" data-remove-from-cart="${dish.id}">✕</button>
            </div>
        `;
    } else {
        actions.innerHTML = `
            <button class="btn btn-primary btn-sm" data-add-to-cart="${dish.id}">Add to Cart</button>
        `;
    }
}