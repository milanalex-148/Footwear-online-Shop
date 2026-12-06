import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Trash2,
  Plus,
  Minus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/commerce';
import { ProductImage } from './ProductImage';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Men', to: '/catalog?audience=Men' },
  { label: 'Women', to: '/catalog?audience=Women' },
  { label: 'Kids', to: '/catalog?audience=Kids' },
  { label: 'Sports', to: '/catalog?category=Sports+Shoes' },
  { label: 'New Arrivals', to: '/catalog?new=1' },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    products,
    cart,
    wishlist,
    cartTotals,
    currentCustomer,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    toastMessage,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile menu toggle + Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 text-[#171717] hover:text-[#F36B35] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/"
              className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#171717] whitespace-nowrap shrink-0"
            >
              YOUR BRAND
            </Link>
          </div>

          {/* Primary Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-neutral-700"
          >
            {NAV_LINKS.map((item) => {
              const currentFull = location.pathname + location.search;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : currentFull === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#F36B35] text-[#171717] font-semibold'
                      : 'border-transparent hover:text-[#171717] hover:border-neutral-300'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search footwear"
              className="p-2 sm:p-2.5 text-[#171717] hover:text-[#F36B35] transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/account"
              aria-label={currentCustomer ? `Account: ${currentCustomer.name}` : 'Customer account'}
              className="p-2 sm:p-2.5 text-[#171717] hover:text-[#F36B35] transition-colors relative"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              to="/account?tab=wishlist"
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="p-2 sm:p-2.5 text-[#171717] hover:text-[#F36B35] transition-colors relative"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-0.5 sm:top-1.5 sm:right-1 min-w-[16px] h-4 px-1 flex items-center justify-center bg-[#171717] text-white text-[10px] font-bold tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Shopping bag (${cartTotals.itemCount} items)`}
              className="p-2 sm:p-2.5 text-[#171717] hover:text-[#F36B35] transition-colors relative inline-flex items-center gap-1"
            >
              <ShoppingBag className="w-5 h-5" />
              <span
                data-testid="navbar-cart-count"
                className={`min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-bold tabular-nums ${
                  cartTotals.itemCount > 0
                    ? 'bg-[#F36B35] text-white'
                    : 'bg-[#F5F5F5] text-[#171717]'
                }`}
              >
                {cartTotals.itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-neutral-200 bg-[#F5F5F5]">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-neutral-500 shrink-0" />
              <label htmlFor="navbar-search-input" className="sr-only">
                Search products by name, brand, or category
              </label>
              <input
                id="navbar-search-input"
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Nike, Adidas, running shoes, loafers..."
                className="flex-1 bg-white border border-neutral-300 px-3.5 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="p-2 text-neutral-500 hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col justify-between p-6 shadow-xl z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-neutral-200">
                <span className="font-display text-lg font-extrabold tracking-tight text-[#171717]">
                  YOUR BRAND
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-neutral-600 hover:text-[#171717]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3 px-2 text-base font-medium text-[#171717] hover:bg-[#F5F5F5] flex items-center justify-between border-b border-neutral-100"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4 text-neutral-400" />
                  </Link>
                ))}
                <Link
                  to="/catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-2 text-base font-medium text-[#F36B35] hover:bg-[#F5F5F5] flex items-center justify-between border-b border-neutral-100"
                >
                  <span>All Footwear Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-neutral-200 flex flex-col gap-3">
              <Link
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-4 border border-neutral-300 text-sm font-medium text-center text-[#171717] hover:border-[#171717]"
              >
                {currentCustomer ? `Account (${currentCustomer.name})` : 'Sign In / Register'}
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-4 bg-[#171717] text-white text-sm font-semibold text-center"
              >
                View Bag ({cartTotals.itemCount})
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-neutral-500 text-center pt-2 hover:text-[#171717]"
              >
                Store Admin Console
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Slide-Over Quick Cart Drawer */}
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setCartDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Shopping bag drawer"
            className="relative w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl z-10"
          >
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Shopping Bag ({cartTotals.itemCount})
              </h2>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 text-neutral-500 hover:text-[#171717]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-neutral-100">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                  <p className="text-base font-medium text-[#171717]">Your shopping bag is empty</p>
                  <p className="text-sm text-neutral-500 mt-1 mb-6">
                    Explore our latest sneakers, runners, and formal silhouettes.
                  </p>
                  <Link
                    to="/catalog"
                    onClick={() => setCartDrawerOpen(false)}
                    className="inline-block px-6 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
                  >
                    Browse Catalogue
                  </Link>
                </div>
              ) : (
                cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const maxForSize = product.inventory[item.size] ?? 0;
                  return (
                    <div
                      key={`${item.productId}-${item.size}-${item.colorName}`}
                      className="py-4 flex gap-4"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="w-20 h-20 bg-[#F5F5F5] shrink-0 overflow-hidden"
                      >
                        <ProductImage
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${product.id}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="text-sm font-semibold text-[#171717] hover:text-[#F36B35] truncate"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.productId, item.size, item.colorName)
                            }
                            aria-label={`Remove ${product.name} UK ${item.size}`}
                            className="text-neutral-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs text-neutral-500 mt-0.5">
                          UK {item.size} · {item.colorName}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-neutral-200">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${product.name}`}
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.size,
                                  item.colorName,
                                  item.quantity - 1
                                )
                              }
                              className="p-1.5 text-neutral-600 hover:text-[#171717]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${product.name}`}
                              disabled={item.quantity >= maxForSize}
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.size,
                                  item.colorName,
                                  item.quantity + 1
                                )
                              }
                              className="p-1.5 text-neutral-600 hover:text-[#171717] disabled:text-neutral-300"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#171717] tabular-nums">
                            {formatINR(product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-200 p-6 bg-[#F5F5F5] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#171717] tabular-nums">
                      {formatINR(cartTotals.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>Estimated Delivery</span>
                    <span className="font-medium text-[#171717] tabular-nums">
                      {cartTotals.deliveryCharge === 0
                        ? 'FREE'
                        : formatINR(cartTotals.deliveryCharge)}
                    </span>
                  </div>
                  {cartTotals.freeDeliveryRemaining > 0 && (
                    <p className="text-xs text-[#F36B35] pt-1">
                      Add {formatINR(cartTotals.freeDeliveryRemaining)} more for free shipping.
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="py-2.5 px-4 border border-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-wider text-center hover:bg-white transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="py-2.5 px-4 bg-[#F36B35] text-white text-xs font-semibold uppercase tracking-wider text-center hover:bg-[#d95a28] transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Subtle Bottom-Right Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#171717] text-white px-4 py-3 text-sm font-medium shadow-lg border-l-2 border-[#F36B35] max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
};
