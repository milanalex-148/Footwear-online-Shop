import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/commerce';
import { ProductImage } from '../components/ProductImage';

export const CartPage: React.FC = () => {
  const {
    products,
    cart,
    coupons,
    appliedCoupon,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    applyCouponCode,
    removeCouponCode,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{
    valid: boolean;
    text: string;
  } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMessage({ valid: res.valid, text: res.message });
    if (res.valid) {
      setCouponInput('');
    }
  };

  const activeDemoCoupons = coupons.filter(
    (c) => c.active && c.expiryDate >= new Date().toISOString().slice(0, 10)
  );

  if (cart.length === 0) {
    return (
      <div className="bg-white min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center py-16">
          <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-[#171717]">
            Your Shopping Bag is Empty
          </h1>
          <p className="text-sm text-neutral-600 mt-2 mb-8">
            Looks like you haven&apos;t added any pairs yet. Explore our latest running, court, and
            formal footwear.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors"
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-neutral-200 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F36B35]">
              YOUR BRAND Bag
            </p>
            <h1 className="font-display text-3xl font-extrabold text-[#171717] mt-1">
              Shopping Cart ({cartTotals.itemCount})
            </h1>
          </div>
          <Link
            to="/catalog"
            className="text-sm font-semibold text-[#171717] hover:text-[#F36B35] transition-colors"
          >
            ← Continue Shopping
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 divide-y divide-neutral-200 border-y border-neutral-200">
            {cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const stockForSize = product.inventory[item.size] ?? 0;

              return (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="py-6 flex flex-col sm:flex-row gap-5"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="w-full sm:w-32 aspect-[4/3] bg-[#F5F5F5] shrink-0 overflow-hidden"
                  >
                    <ProductImage
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                          {product.brand} · {product.category}
                        </p>
                        <Link
                          to={`/product/${product.id}`}
                          className="font-display text-lg font-bold text-[#171717] hover:text-[#F36B35] transition-colors"
                        >
                          {product.name}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                          <span>
                            Size: <strong className="text-[#171717]">UK {item.size}</strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Colour: <strong className="text-[#171717]">{item.colorName}</strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums text-neutral-500">
                            {stockForSize} left in UK {item.size}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.size, item.colorName)}
                        aria-label={`Remove ${product.name} UK ${item.size}`}
                        className="p-2 text-neutral-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-neutral-300">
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
                          className="p-2 text-neutral-600 hover:text-[#171717]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          disabled={item.quantity >= stockForSize}
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.size,
                              item.colorName,
                              item.quantity + 1
                            )
                          }
                          className="p-2 text-neutral-600 hover:text-[#171717] disabled:text-neutral-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right tabular-nums">
                        <div className="text-base font-bold text-[#171717]">
                          {formatINR(product.price * item.quantity)}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {formatINR(product.price)} / pair
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary & Coupon */}
          <aside className="lg:col-span-4 bg-[#F5F5F5] border border-neutral-200 p-6 space-y-6">
            <h2 className="font-display text-lg font-bold text-[#171717]">Order Summary</h2>

            {/* Coupon Code */}
            <div className="space-y-2.5">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <label htmlFor="cart-coupon-input" className="sr-only">
                  Coupon code
                </label>
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="cart-coupon-input"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon code (e.g. STEP10)"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-neutral-300 text-xs font-mono-tabular uppercase focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
                >
                  Apply
                </button>
              </form>

              {appliedCoupon && cartTotals.couponValid && (
                <div className="flex items-center justify-between text-xs bg-white border border-emerald-200 px-3 py-2 text-emerald-700">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {appliedCoupon.code} applied (-{formatINR(cartTotals.discountAmount)})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeCouponCode();
                      setCouponMessage(null);
                    }}
                    className="text-neutral-500 hover:text-red-600 underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {couponMessage && !couponMessage.valid && (
                <p className="text-xs text-red-600 inline-flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {couponMessage.text}
                </p>
              )}

              {activeDemoCoupons.length > 0 && (
                <div className="text-[11px] text-neutral-500 pt-1">
                  Available codes:{' '}
                  {activeDemoCoupons.map((cp, i) => (
                    <React.Fragment key={cp.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setCouponInput(cp.code);
                          const res = applyCouponCode(cp.code);
                          setCouponMessage({ valid: res.valid, text: res.message });
                        }}
                        className="font-mono-tabular font-semibold text-[#171717] hover:text-[#F36B35] underline"
                      >
                        {cp.code}
                      </button>
                      {i < activeDemoCoupons.length - 1 ? ', ' : ''}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-neutral-200 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-medium text-[#171717] tabular-nums">
                  {formatINR(cartTotals.subtotal)}
                </span>
              </div>

              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span className="font-medium tabular-nums">
                    -{formatINR(cartTotals.discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-neutral-600">
                <span>Estimated Delivery</span>
                <span className="font-medium text-[#171717] tabular-nums">
                  {cartTotals.deliveryCharge === 0
                    ? 'FREE'
                    : formatINR(cartTotals.deliveryCharge)}
                </span>
              </div>

              <div className="flex justify-between pt-3 border-t border-neutral-300 text-base font-bold text-[#171717]">
                <span>Total Amount</span>
                <span className="tabular-nums" data-testid="cart-total-amount">
                  {formatINR(cartTotals.totalAmount)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#F36B35] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#d95a28] transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/catalog"
                className="w-full block text-center py-3 px-6 border border-neutral-300 bg-white text-xs font-semibold uppercase tracking-widest text-[#171717] hover:border-[#171717] transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
