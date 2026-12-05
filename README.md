# TunaCore Labs: PC Components & Peripherals E-Commerce

Capstone project (Full-Stack Web Development, **Project 3: E-Commerce Platform**).
Customers browse PC parts, manage a cart and wishlist, place orders and track them. Admins manage the catalogue, stock and fulfilment.

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Axios, Lucide icons, plain CSS (responsive), Three.js / React Three Fiber / Drei (3D hero) |
| Backend | Node.js + Express (REST API, centralized error handling) |
| Database | MongoDB + Mongoose |
| Auth | JWT access token, password hashing with **bcrypt** , role-based authorization |
| Security extras | helmet, CORS allow-list, rate limiting on login/register/forgot-password, server-side price & stock validation |

> bcrypt is used instead of the native `bcrypt` package because it needs no compiler toolchain. If your evaluator requires `bcrypt` exactly, swap the import in `server/models/User.js`; the API is identical.

## Setup
Requirements: Node 18+, and MongoDB running locally (or a MongoDB Atlas URI).

```bash
# 1) Backend
cd server
cp .env.example .env          # then edit JWT_SECRET (and MONGO_URI if using Atlas)
npm install
npm run seed                  # demo categories, 33 products, 2 users, 1 order
npm run dev                   # http://localhost:5000/api

# 2) Frontend (new terminal)
cd client
cp .env.example .env          # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                   # http://localhost:5173
```
`npm run seed:reset` wipes and re-seeds everything.

### Environment variables
**server/.env**: `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `NODE_ENV`
**client/.env**: `VITE_API_URL`
Never commit `.env` (it is in `.gitignore`).

### Demo credentials
| Role | Email | Password |
|---|---|---|
| Admin | admin@tunacore.test | Admin@123 |
| Customer | customer@tunacore.test | Customer@123 |

## Features (mapped to the handbook)
- **Auth & profiles**: register, login, logout, forgot/reset password (email is simulated: the reset link is shown on screen in dev), change password, profile, saved addresses (add / set default / delete).
- **Authorization**: `customer` and `admin` roles. Enforced on the **backend** via `protect` + `authorize('admin')` middleware, plus ownership checks (a customer can only read/pay/cancel their own orders). Frontend `ProtectedRoute` is UX only.
- **Catalogue**: listing, category filter, brand filter, price range, in-stock filter, search, 5 sort options, server-side pagination, stock badges.
- **Product details**: image gallery, specs, variants (e.g. colour/switch), stock status, ratings & reviews (one per user, editable).
- **Cart & wishlist**: stored in the database per user (persists across devices), quantity controls with stock limits.
- **Checkout**: saved or new address, order summary (shipping free over ₹5,000, 18% GST), stock validated and **atomically reserved** at order time (rolled back if any line fails).
- **Payment simulation**: clearly labelled test gateway (Card / UPI / COD). No card data is collected or stored. A "simulate failure" toggle demonstrates the failure + retry path.
- **Orders**: history, detail, status tracker (Placed → Confirmed → Shipped → Delivered / Cancelled), customer cancellation (restores stock, marks refund).
- **Admin**: dashboard (revenue, orders, customers, 7-day sales chart, status breakdown, low-stock list), product CRUD (with draft/active, featured), category CRUD (blocked if products exist), order management with validated status transitions, user list with activate/deactivate.
- **UX**: responsive layout, loading / empty / error states, toast notifications, confirmation before destructive actions, 404 page, client **and** server validation.

## Folder structure
```
server/  config/ controllers/ middleware/ models/ routes/ utils/(seed, helpers) app.js server.js
client/  src/ components/ context/ pages/(admin/) services/ styles/ App.jsx main.jsx
```

## Database models
| Model | Key fields |
|---|---|
| User | name, email (unique), password (hashed, `select:false`), role, phone, isActive, addresses[] |
| Category | name, slug, description |
| Product | name, slug, brand, description, price, mrp, category→Category, images[], stock, variants[], specs[], status, featured, ratingAvg, numReviews |
| Cart | user→User (unique), items[{product, quantity, variant}] |
| Wishlist | user→User (unique), products[]→Product |
| Order | orderNumber, user→User, items[] (snapshot of name/price/image), address (snapshot), totals, paymentMethod/Status/Ref, orderStatus, statusHistory[] |
| Review | user, product, rating 1-5, comment (unique per user+product) |

## API endpoints (base `/api`)
Responses are JSON `{ success, ... }`; errors are `{ success:false, message }` with proper status codes (400, 401, 403, 404, 409).

**Auth**: `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me`🔒 · `PUT /auth/profile`🔒 · `PUT /auth/change-password`🔒 · `POST /auth/forgot-password` · `POST /auth/reset-password/:token` · `POST|PUT|DELETE /auth/addresses[/:id]`🔒
**Categories**: `GET /categories` · `POST|PUT|DELETE /categories[/:id]`👑
**Products**: `GET /products?q&category&brand&minPrice&maxPrice&inStock&featured&sort&page&limit` · `GET /products/brands` · `GET /products/:idOrSlug` · `POST|PUT|DELETE /products[/:id]`👑
**Reviews**: `GET /products/:id/reviews` · `POST /products/:id/reviews`🔒 · `DELETE /reviews/:reviewId`🔒 (owner or admin)
**Cart**: `GET /cart` · `POST /cart` · `PUT /cart/:itemId` · `DELETE /cart/:itemId` · `DELETE /cart` (all 🔒)
**Wishlist**: `GET /wishlist` · `GET /wishlist/ids` · `POST /wishlist/:productId` (toggle) (all 🔒)
**Orders**: `POST /orders` · `GET /orders/mine` · `GET /orders/:id` · `POST /orders/:id/pay` · `PUT /orders/:id/cancel` (all 🔒, ownership enforced)
**Admin** 👑: `GET /admin/stats` · `GET /admin/orders` · `PUT /admin/orders/:id/status` · `GET /admin/users` · `PUT /admin/users/:id/toggle-active`

🔒 = login required · 👑 = admin only

## Three routes to explain in the viva
1. `POST /orders` (`orderController.createOrder`): reads the cart from the DB, recalculates prices from live product data, atomically decrements stock with `updateOne({stock:{$gte:qty}})`, rolls back on failure, snapshots address/items, clears the cart.
2. `PUT /admin/orders/:id/status`: admin-only; validates allowed transitions (`NEXT` map), restores stock on cancel, marks COD as paid on delivery.
3. `GET /products`: builds a Mongo filter from query params (escaped regex search, price range, brand `$in`, category slug lookup), sorts, paginates; non-admins only ever see `status: 'active'`.

## Quick demo flow
Admin logs in → adds a category/product (or uses seeded data) → customer registers → searches/filters → adds to cart & wishlist → checkout with an address → test payment → admin moves the order Confirmed → Shipped → Delivered → customer sees tracking, then reviews the product.

## Deployment suggestion
Frontend → Vercel/Netlify (set `VITE_API_URL`; add an SPA rewrite to `index.html`). Backend → Render/Railway (set the server env vars, set `CLIENT_URL` to the frontend URL). Database → MongoDB Atlas.

## Credits
Product images in the seed data are generated placeholders (placehold.co). Admins can paste any real image URLs in the product form. Libraries: React, Vite, Express, Mongoose, Three.js, Lucide.
