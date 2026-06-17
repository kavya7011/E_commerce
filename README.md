# 🛍 NexCart — Modern E-Commerce Store

**CodeAlpha Full Stack Internship — Task 1**

A fully-featured, modern e-commerce web application with a beautiful 2025-style UI/UX built with Node.js, Express, MongoDB, and vanilla JavaScript.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🏠 Product Listing | Grid with filters, search, category pills, sort, pagination |
| 🔍 Product Detail | Full detail page with related products, stock badges |
| 🛒 Shopping Cart | Add, update qty, remove, clear, live subtotal + tax |
| 💳 Checkout | 3-step wizard: Shipping → Review → Payment (mock) |
| 📦 Orders | Full history with expandable order details, status badges |
| 🔑 Auth | Register + Login with JWT, password strength meter |
| ⚙️ Admin Panel | Product CRUD + order status management |
| 🎨 Modern UI | Glass navbar, hero section, skeleton loaders, toast notifications |

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) or [MongoDB Atlas](https://www.mongodb.com/atlas) (cloud)

### 1. Clone & Install

```bash
cd codealpha-ecommerce-store/backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/codealpha_ecommerce
JWT_SECRET=your_very_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Start the Backend

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

### 4. Open the Frontend

Open `frontend/index.html` in your browser, or use Live Server:

```bash
# If you have VS Code Live Server extension, right-click index.html → "Open with Live Server"
# Or use any static file server:
npx serve frontend
```

> **Important:** The frontend expects the backend at `http://localhost:5000`. Make sure the backend is running first.

### 5. Seed Sample Products

Once the server is running, create an admin account first, then:

1. Register at `register.html`
2. Make your user admin via MongoDB Compass or the shell:
   ```js
   db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
   ```
3. Navigate to `admin.html` → Click **"Seed Products"** to load 12 sample products

---

## 📁 Project Structure

```
codealpha-ecommerce-store/
├── backend/
│   ├── server.js             # Express app entry point
│   ├── .env                  # Environment variables
│   ├── config/db.js          # MongoDB connection
│   ├── models/               # Mongoose schemas
│   ├── controllers/          # Business logic
│   ├── routes/               # API routes
│   ├── middleware/           # Auth, error handlers
│   └── utils/                # Token generation
│
└── frontend/
    ├── index.html            # Product listing + hero
    ├── product.html          # Product detail page
    ├── cart.html             # Shopping cart
    ├── checkout.html         # 3-step checkout
    ├── login.html            # Sign in
    ├── register.html         # Create account
    ├── orders.html           # Order history
    ├── admin.html            # Admin panel
    ├── css/
    │   ├── style.css         # Global design system
    │   └── components.css    # Component styles
    └── js/
        ├── api.js            # Fetch wrapper + utilities
        ├── auth.js           # Auth logic + nav render
        ├── products.js       # Product grid + filters
        ├── productDetail.js  # Product detail page
        ├── cart.js           # Cart management
        ├── checkout.js       # Checkout flow
        ├── orders.js         # Order history
        └── admin.js          # Admin panel logic
```

---

## 🎨 UI/UX Highlights

- **Glass morphism navbar** with blur backdrop
- **Gradient hero section** with animated radial glow
- **Skeleton loaders** while fetching data
- **Toast notifications** with auto-dismiss
- **Password strength meter** on registration
- **Sticky order summary** during checkout
- **Animated success screen** after order placement
- **Responsive** — works on mobile, tablet, desktop
- **Product card hover effects** with image zoom
- **Color-coded order status badges**

---

## 🔗 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, get token |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/products` | ❌ | List products (filter/search/sort/page) |
| GET | `/api/products/:id` | ❌ | Single product |
| POST | `/api/products` | ✅ Admin | Create product |
| PUT | `/api/products/:id` | ✅ Admin | Update product |
| DELETE | `/api/products/:id` | ✅ Admin | Delete product |
| GET | `/api/cart` | ✅ | Get user cart |
| POST | `/api/cart/add` | ✅ | Add to cart |
| PUT | `/api/cart/update` | ✅ | Update quantity |
| DELETE | `/api/cart/remove/:id` | ✅ | Remove item |
| DELETE | `/api/cart/clear` | ✅ | Clear cart |
| POST | `/api/orders` | ✅ | Create order from cart |
| GET | `/api/orders` | ✅ | User's order history |
| GET | `/api/orders/admin/all` | ✅ Admin | All orders |
| PUT | `/api/orders/admin/:id/status` | ✅ Admin | Update order status |

---

## 🛠 Tech Stack

- **Frontend:** HTML5, CSS3 (custom design system), Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT (jsonwebtoken), bcryptjs
- **Security:** express-rate-limit, CORS, env variables

---

## 📋 CodeAlpha Submission

- GitHub Repo: `CodeAlpha_EcommerceStore`
- LinkedIn: Tag @CodeAlpha with video walkthrough
- Submit via the official CodeAlpha submission form
