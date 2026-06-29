// js/pages/ItemPage.js
import { api } from '../api.js';
import { store } from '../store.js';
import { router } from '../router.js';
import { formatDate } from '../utils.js';

export async function renderItemPage({ params }) {
    const content = document.getElementById('content');
    const id = params.id;

    content.innerHTML = `
        <div class="page-container">
            <div class="loading-spinner">Loading dish...</div>
        </div>
    `;

    try {
        const dish = await api.getDish(id);
        const isAuth = store.isAuthenticated();
        const isInCart = store.isInCart(dish.id);
        const cartItem = store.getCartItem(dish.id);
        const userRating = dish.userRating || 0;
        const canRate = dish.canRate || false;

        content.innerHTML = `
            <div class="page-container">
                <a href="/" data-link class="btn btn-link">← Back to Menu</a>
                <div class="item-detail">
                    <div class="item-image">
                        <img src="${dish.image || 'https://via.placeholder.com/600x400/eee/999?text=No+Image'}" 
                             alt="${dish.name}"
                             onerror="this.src='https://via.placeholder.com/600x400/eee/999?text=No+Image'" />
                    </div>
                    <div class="item-info">
                        <h1>${dish.name}</h1>
                        ${dish.vegetarian ? '<span class="veg-badge" style="display:inline-block;margin-bottom:12px;">🌱 Vegetarian</span>' : ''}
                        <p class="description">${dish.description || 'No description available.'}</p>
                        <div class="meta">
                            <span class="meta-item"><strong>Price:</strong> ${Number(dish.price).toFixed(2)} ₽</span>
                            <span class="meta-item"><strong>Rating:</strong> ⭐ ${dish.rating ? dish.rating.toFixed(1) : 'No ratings'}</span>
                            ${dish.rating ? `<span class="meta-item"><strong>Reviews:</strong> ${dish.ratingCount || 0}</span>` : ''}
                        </div>
                        <div class="dish-actions" style="margin-top:16px;">
                            ${isInCart ? `
                                <div class="cart-controls">
                                    <button class="btn btn-outline" data-update-cart="${dish.id}" data-change="-1">−</button>
                                    <span class="quantity" style="font-size:18px;min-width:32px;">${cartItem.quantity}</span>
                                    <button class="btn btn-outline" data-update-cart="${dish.id}" data-change="1">+</button>
                                    <button class="btn btn-danger" data-remove-from-cart="${dish.id}">Remove</button>
                                </div>
                            ` : `
                                <button class="btn btn-primary btn-lg" data-add-to-cart="${dish.id}">Add to Cart — ${Number(dish.price).toFixed(2)} ₽</button>
                            `}
                        </div>
                        ${isAuth && canRate ? `
                            <div class="rating-section">
                                <h3>Rate this dish</h3>
                                <div class="stars" id="rating-stars">
                                    ${[1,2,3,4,5].map(i => `
                                        <button class="star-btn ${i <= userRating ? 'active' : ''}" data-value="${i}">★</button>
                                    `).join('')}
                                </div>
                                <span class="error-message" id="rating-error"></span>
                            </div>
                        ` : ''}
                        ${!isAuth ? `
                            <div class="rating-section">
                                <p style="color:#888;">Login to rate this dish</p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        // Setup cart controls
        setupItemCartControls(content, dish);

        // Setup rating
        if (isAuth && canRate) {
            setupRating(content, dish.id);
        }

        // Data links
        document.querySelectorAll('[data-link]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href) router.navigate(href);
            });
        });

    } catch (error) {
        content.innerHTML = `
            <div class="page-container">
                <h1>Dish Not Found</h1>
                <p>${error.message}</p>
                <a href="/" data-link class="btn btn-primary">Back to Menu</a>
            </div>
        `;
        document.querySelectorAll('[data-link]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href) router.navigate(href);
            });
        });
    }
}

function setupItemCartControls(container, dish) {
    container.addEventListener('click', (e) => {
        const addBtn = e.target.closest('[data-add-to-cart]');
        if (addBtn) {
            e.preventDefault();
            store.addToCart(dish);
            // Re-render the page to update UI
            const id = dish.id;
            renderItemPage({ params: { id } });
            return;
        }

        const updateBtn = e.target.closest('[data-update-cart]');
        if (updateBtn) {
            e.preventDefault();
            const id = parseInt(updateBtn.dataset.updateCart);
            const change = parseInt(updateBtn.dataset.change);
            const currentItem = store.getState().cart.find(item => item.id === id);
            if (currentItem) {
                const newQuantity = currentItem.quantity + change;
                store.updateCartQuantity(id, newQuantity);
                // Re-render
                renderItemPage({ params: { id } });
            }
        }

        const removeBtn = e.target.closest('[data-remove-from-cart]');
        if (removeBtn) {
            e.preventDefault();
            const id = parseInt(removeBtn.dataset.removeFromCart);
            store.removeFromCart(id);
            renderItemPage({ params: { id } });
        }
    });
}

function setupRating(container, dishId) {
    const stars = container.querySelectorAll('.star-btn');
    const errorEl = document.getElementById('rating-error');
    let selectedRating = 0;

    stars.forEach(btn => {
        btn.addEventListener('click', async () => {
            const value = parseInt(btn.dataset.value);
            selectedRating = value;
            errorEl.textContent = '';

            try {
                await api.rateDish(dishId, value);
                // Update UI
                stars.forEach(b => {
                    b.classList.toggle('active', parseInt(b.dataset.value) <= value);
                });
                // Show success feedback
                const msg = document.createElement('p');
                msg.style.color = '#27ae60';
                msg.textContent = '✓ Rating saved!';
                container.querySelector('.rating-section').appendChild(msg);
                setTimeout(() => msg.remove(), 3000);
            } catch (error) {
                errorEl.textContent = error.message || 'Failed to save rating';
            }
        });

        btn.addEventListener('mouseenter', () => {
            const value = parseInt(btn.dataset.value);
            stars.forEach(b => {
                b.classList.toggle('active', parseInt(b.dataset.value) <= value);
            });
        });

        btn.addEventListener('mouseleave', () => {
            const currentRating = parseInt(container.querySelector('.star-btn.active')?.dataset.value) || 0;
            stars.forEach(b => {
                b.classList.toggle('active', parseInt(b.dataset.value) <= currentRating);
            });
        });
    });
}