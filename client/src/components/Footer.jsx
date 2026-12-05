import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="container-page grid gap-8 py-10 text-sm text-slate-600 sm:grid-cols-3">
        <div>
          <p className="font-bold text-slate-900">Tuna<span className="text-brand-600">Core</span> Labs</p>
          <p className="mt-2">PC components and peripherals for builders, gamers and creators.</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Shop</p>
          <ul className="mt-2 space-y-1">
            <li><Link to="/products" className="hover:text-brand-700">All products</Link></li>
            <li><Link to="/products?sort=rating" className="hover:text-brand-700">Top rated</Link></li>
            <li><Link to="/products?featured=true" className="hover:text-brand-700">Featured</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Account</p>
          <ul className="mt-2 space-y-1">
            <li><Link to="/account" className="hover:text-brand-700">My account</Link></li>
            <li><Link to="/orders" className="hover:text-brand-700">Track orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-brand-700">Wishlist</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        Capstone demo store. Payments are simulated; no real card data is collected.
      </p>
    </footer>
  );
}
