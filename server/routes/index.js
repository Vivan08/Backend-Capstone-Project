import { Router } from 'express';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import * as auth from '../controllers/authController.js';
import * as cat from '../controllers/categoryController.js';
import * as prod from '../controllers/productController.js';
import * as cart from '../controllers/cartController.js';
import * as order from '../controllers/orderController.js';
import * as admin from '../controllers/adminController.js';

const r = Router();
const adminOnly = [protect, authorize('admin')];

// Auth
r.post('/auth/register', auth.register);
r.post('/auth/login', auth.login);
r.post('/auth/logout', auth.logout);
r.post('/auth/forgot-password', auth.forgotPassword);
r.post('/auth/reset-password/:token', auth.resetPassword);
r.get('/auth/me', protect, auth.getMe);
r.put('/auth/profile', protect, auth.updateProfile);
r.put('/auth/change-password', protect, auth.changePassword);
r.post('/auth/addresses', protect, auth.addAddress);
r.put('/auth/addresses/:id', protect, auth.updateAddress);
r.delete('/auth/addresses/:id', protect, auth.deleteAddress);

// Categories
r.get('/categories', cat.listCategories);
r.post('/categories', ...adminOnly, cat.createCategory);
r.put('/categories/:id', ...adminOnly, cat.updateCategory);
r.delete('/categories/:id', ...adminOnly, cat.deleteCategory);

// Products & reviews
r.get('/products', optionalAuth, prod.listProducts);
r.get('/products/brands', prod.listBrands);
r.get('/products/:id', optionalAuth, prod.getProduct);
r.post('/products', ...adminOnly, prod.createProduct);
r.put('/products/:id', ...adminOnly, prod.updateProduct);
r.delete('/products/:id', ...adminOnly, prod.deleteProduct);
r.get('/products/:id/reviews', prod.listReviews);
r.post('/products/:id/reviews', protect, prod.upsertReview);
r.delete('/reviews/:reviewId', protect, prod.deleteReview);

// Cart & wishlist
r.get('/cart', protect, cart.getCart);
r.post('/cart', protect, cart.addToCart);
r.delete('/cart', protect, cart.clearCart);
r.put('/cart/:itemId', protect, cart.updateCartItem);
r.delete('/cart/:itemId', protect, cart.removeCartItem);
r.get('/wishlist', protect, cart.getWishlist);
r.get('/wishlist/ids', protect, cart.wishlistIds);
r.post('/wishlist/:productId', protect, cart.toggleWishlist);

// Orders (customer)
r.post('/orders', protect, order.createOrder);
r.get('/orders/mine', protect, order.myOrders);
r.get('/orders/:id', protect, order.getOrder);
r.post('/orders/:id/pay', protect, order.payOrder);
r.put('/orders/:id/cancel', protect, order.cancelOrder);

// Admin
r.get('/admin/stats', ...adminOnly, admin.stats);
r.get('/admin/orders', ...adminOnly, order.adminListOrders);
r.put('/admin/orders/:id/status', ...adminOnly, order.adminUpdateStatus);
r.get('/admin/users', ...adminOnly, admin.listUsers);
r.put('/admin/users/:id/toggle-active', ...adminOnly, admin.toggleUserActive);

export default r;
