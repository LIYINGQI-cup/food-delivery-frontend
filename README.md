# Food Delivery Frontend

A food delivery service frontend application built with vanilla JavaScript, HTML, and CSS - a Single Page Application (SPA) with complete user authentication, menu browsing, shopping cart management, order processing, and user profile features.

---

## 📋 Project Description

This is a pure frontend food delivery platform built entirely with vanilla web technologies. The project strictly follows academic requirements and does not use any frontend frameworks (React, Vue, Angular, etc.). All logic is implemented using plain JavaScript with modular architecture.

---

## ✨ Features

### Authentication
- 📝 User Registration (email, password, name, phone, address)
- 🔐 User Login (JWT Token authentication)
- 🚪 User Logout

### Menu Browsing
- 🍕 Dish list with pagination and category filtering
- 🌱 Vegetarian filter
- 🔄 Sorting (by name, price, rating)
- 📄 URL parameter driven (state preserved on refresh)

### Shopping Cart
- ➕ Add dishes to cart
- ➖ Update dish quantity
- 🗑️ Remove dishes
- 💰 Automatic total calculation
- 🔄 Server synchronization

### Order Management
- 📋 View order history
- 📄 Order details
- ✅ Confirm delivery (only for "In Process" orders)

### User Profile
- 👤 View/Edit personal information
- 📱 Phone number validation (+7 (xxx) xxx-xx-xx)
- 📅 Birth date management

### Additional Features
- 🧭 Client-side routing (History API)
- 💾 Centralized state management
- 📱 Responsive design
- 🎯 404 error handling

---

## 🛠️ Technology Stack

| Technology | Description |
|------------|-------------|
| HTML5 | Semantic markup |
| CSS3 | Native styles, responsive design |
| JavaScript (ES6+) | Vanilla JS, modular development |
| Fetch API | HTTP requests |
| History API | Client-side routing |
| localStorage | State persistence |

> ⚠️ **Important**: This project strictly follows academic requirements. No frontend frameworks (React, Vue, Angular, etc.) are used. All logic is implemented with vanilla JavaScript.

---

## 📁 Project Structure

```
food-delivery-frontend/
├── index.html                 # Entry page
├── README.md                  # Project documentation
├── css/
│   ├── style.css              # Global styles
│   └── components.css         # Component styles
├── js/
│   ├── app.js                 # Application entry, route registration
│   ├── router.js              # Client-side router
│   ├── store.js               # State management
│   ├── api.js                 # API service
│   ├── utils.js               # Utility functions
│   ├── components/
│   │   ├── Navbar.js          # Navigation component
│   │   ├── DishCard.js        # Dish card component
│   │   └── Pagination.js      # Pagination component
│   └── pages/
│       ├── LoginPage.js       # Login page
│       ├── RegistrationPage.js # Registration page
│       ├── ProfilePage.js     # User profile page
│       ├── MainPage.js        # Main menu page
│       ├── ItemPage.js        # Dish details page
│       ├── CartPage.js        # Shopping cart page
│       ├── OrdersPage.js      # Order list page
│       ├── OrderDetailsPage.js # Order details page
│       ├── PurchasePage.js    # Checkout page
│       └── NotFoundPage.js    # 404 page
└── assets/
    └── images/                # Image assets
```

---

## 🚀 Quick Start

### Prerequisites

- Modern browser (Chrome 80+ / Firefox 75+ / Edge 80+)
- Local web server (VS Code Live Server or similar)

### Installation & Running

**1. Clone the repository**

```bash
git clone https://git.hits.tsu.ru/your-username/food-delivery-frontend.git
cd food-delivery-frontend
```

**2. Start local server**

Using VS Code Live Server:
- Right-click `index.html` → Open with Live Server

Or using Python:
```bash
python -m http.server 5500
```

**3. Access the application**

Open browser: `http://localhost:5500`

---

## 🔧 Configuration

### API Base URL

The application uses the following API endpoint:

```
https://food-delivery.int.kreosoft.space/api
```

To change the API address, edit the `BASE_URL` variable in `js/api.js`.

### Route Configuration

Routes are registered in `js/app.js`:

```javascript
router.addRoute('/', renderMainPage);
router.addRoute('/login', renderLoginPage);
router.addRoute('/registration', renderRegistrationPage);
router.addRoute('/profile', renderProfilePage, { protected: true });
router.addRoute('/item/:id', renderItemPage);
router.addRoute('/cart', renderCartPage, { protected: true });
router.addRoute('/orders', renderOrdersPage, { protected: true });
router.addRoute('/order/:id', renderOrderDetailsPage, { protected: true });
router.addRoute('/purchase', renderPurchasePage, { protected: true });
```

---

## 📖 API Documentation

API Documentation URL:
```
https://food-delivery.int.kreosoft.space/swagger/index.html
```

### Main Endpoints

| Feature | Method | Endpoint |
|---------|--------|----------|
| User Registration | POST | `/api/account/register` |
| User Login | POST | `/api/account/login` |
| Get User Profile | GET | `/api/account/profile` |
| Update User Profile | PUT | `/api/account/profile` |
| Get Dishes | GET | `/api/dish` |
| Get Dish Details | GET | `/api/dish/{id}` |
| Rate Dish | POST | `/api/dish/{id}/rating` |
| Get Cart | GET | `/api/basket` |
| Add to Cart | POST | `/api/basket/dish/{dishId}` |
| Remove from Cart | DELETE | `/api/basket/dish/{dishId}?increase=false` |
| Create Order | POST | `/api/order` |
| Get Orders | GET | `/api/order` |
| Get Order Details | GET | `/api/order/{id}` |
| Confirm Delivery | POST | `/api/order/{id}/status` |

---

## 🎯 Feature Demo

### 1. User Registration

1. Click "Register" in navigation
2. Fill in registration form (name, email, password)
3. Click "Create Account"
4. Automatically logged in upon success

### 2. Browse Menu

1. Log in and go to home page `/`
2. Use category filters, vegetarian filter, and sorting
3. Click on a dish card to view details

### 3. Shopping Cart

1. Click "Add to Cart" on menu page
2. Modify quantity or delete items in cart page
3. Click "Proceed to Checkout" to place order

### 4. Place Order

1. Select delivery time (at least 60 minutes from now)
2. Enter delivery address
3. Click "Place Order"
4. View order details

---

## 📱 Responsive Design

The application supports the following screen sizes:
- **Desktop**: 1200px and above
- **Tablet**: 768px - 1199px
- **Mobile**: 375px - 767px

---

## ⚠️ Common Issues

### 1. Registration fails with "Request failed"

**Cause**: API server may be unavailable or network issues.

**Solution**:
- Check network connection
- Verify API address is correct
- Check browser console for errors

### 2. Cart is empty after login

**Cause**: Local cart not synced with server.

**Solution**:
- Re-login to trigger sync
- Manually add dishes to cart

### 3. Order fails with "Empty basket"

**Cause**: Local cart not synced to server.

**Solution**:
- Go to cart page to trigger sync
- Re-add dishes to cart

### 4. Order details 404

**Cause**: Route parameter extraction failed.

**Solution**:
- Check URL format is correct
- Refresh the page and retry

---

## 🧪 Test Account

To test the application, please register a new account:

1. Go to registration page `/registration`
2. Fill in information:
   - Name: Test User
   - Email: your-email@example.com
   - Password: 123456 (minimum 6 characters)
3. Click register

---


**Project Completion Date**: June 2026