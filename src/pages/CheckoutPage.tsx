import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types/store';
import { formatINR } from '../utils/commerce';
import { ProductImage } from '../components/ProductImage';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { products, cart, cartTotals, currentCustomer, placeOrder } = useStore();

  const defaultAddr =
    currentCustomer?.addresses.find((a) => a.isDefault) ?? currentCustomer?.addresses[0];

  const [customerName, setCustomerName] = useState(
    defaultAddr?.fullName ?? currentCustomer?.name ?? ''
  );
  const [mobile, setMobile] = useState(
    defaultAddr?.mobile ?? currentCustomer?.mobile ?? ''
  );
  const [email, setEmail] = useState(currentCustomer?.email ?? '');
  const [address, setAddress] = useState(defaultAddr?.addressLine ?? '');
  const [city, setCity] = useState(defaultAddr?.city ?? '');
  const [stateName, setStateName] = useState(defaultAddr?.state ?? 'Maharashtra');
  const [pincode, setPincode] = useState(defaultAddr?.pincode ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [demoOnlineChannel, setDemoOnlineChannel] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#171717]">
          No items in your bag for checkout
        </h1>
        <p className="text-sm text-neutral-600 mt-2 mb-6">
          Add footwear to your shopping bag before proceeding to checkout.
        </p>
        <Link
          to="/catalog"
          className="inline-block px-6 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  const handleSelectSavedAddress = (addrId: string) => {
    const found = currentCustomer?.addresses.find((a) => a.id === addrId);
    if (!found) return;
    setCustomerName(found.fullName);
    setMobile(found.mobile);
    setAddress(found.addressLine);
    setCity(found.city);
    setStateName(found.state);
    setPincode(found.pincode);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(mobile.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (address.trim().length < 6) {
      setFormError('Please enter your complete street/apartment delivery address.');
      return;
    }
    if (city.trim().length < 2) {
      setFormError('Please enter your city.');
      return;
    }
    if (!stateName.trim()) {
      setFormError('Please select your state.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setFormError('Please enter a valid 6-digit PIN code.');
      return;
    }

    setSubmitting(true);
    const result = placeOrder({
      customerName,
      mobile,
      email,
      address,
      city,
      state: stateName,
      pincode,
      paymentMethod,
    });
    setSubmitting(false);

    if (!result.ok || !result.order) {
      setFormError(result.error ?? 'Unable to place order. Please review your bag.');
      return;
    }

    navigate(`/order-confirmation/${result.order.id}`);
  };

  return (
    <div className="bg-white min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-6 border-b border-neutral-200 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F36B35]">
              Secure Demonstration Checkout
            </p>
            <h1 className="font-display text-3xl font-extrabold text-[#171717] mt-1">
              Delivery &amp; Payment
            </h1>
          </div>
          <Link to="/cart" className="text-sm font-medium text-neutral-600 hover:text-[#171717]">
            ← Return to Shopping Bag
          </Link>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-8">
            {currentCustomer && currentCustomer.addresses.length > 0 && (
              <div className="bg-[#F5F5F5] border border-neutral-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#171717] mb-2.5">
                  Saved Addresses ({currentCustomer.name})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentCustomer.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => handleSelectSavedAddress(addr.id)}
                      className="text-left p-3 bg-white border border-neutral-300 hover:border-[#171717] text-xs transition-colors"
                    >
                      <span className="font-bold text-[#171717] block">{addr.label}</span>
                      <span className="text-neutral-600 line-clamp-1">{addr.addressLine}</span>
                      <span className="text-neutral-500 font-mono-tabular">
                        {addr.city} - {addr.pincode}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Contact & Shipping Details */}
            <section className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#171717] pb-2 border-b border-neutral-200">
                1. Customer &amp; Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-mobile" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    id="chk-mobile"
                    type="tel"
                    required
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm font-mono-tabular focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-email" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-address" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Delivery Address (House/Flat, Street, Landmark) *
                  </label>
                  <textarea
                    id="chk-address"
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat 402, Sea Breeze Apartments, Linking Road"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-city" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    City *
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-state" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    State *
                  </label>
                  <select
                    id="chk-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#171717]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="chk-pincode" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    PIN Code (6 digits) *
                  </label>
                  <input
                    id="chk-pincode"
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="400050"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm font-mono-tabular focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  2. Payment Method
                </h2>
                <span className="text-[11px] font-medium text-neutral-500">
                  Demonstration Mode · No Real Charge
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 border text-left transition-colors flex items-start gap-3 ${
                    paymentMethod === 'COD'
                      ? 'border-[#171717] bg-[#F5F5F5]'
                      : 'border-neutral-300 bg-white hover:border-neutral-400'
                  }`}
                >
                  <Banknote className="w-5 h-5 text-[#F36B35] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-sm text-[#171717] block">
                      Cash on Delivery (COD)
                    </span>
                    <span className="text-xs text-neutral-600 mt-0.5 block">
                      Pay via cash or UPI at your doorstep upon delivery.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('ONLINE_DEMO')}
                  className={`p-4 border text-left transition-colors flex items-start gap-3 ${
                    paymentMethod === 'ONLINE_DEMO'
                      ? 'border-[#171717] bg-[#F5F5F5]'
                      : 'border-neutral-300 bg-white hover:border-neutral-400'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-[#F36B35] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-sm text-[#171717] block">
                      Online Payment (Demo Mode)
                    </span>
                    <span className="text-xs text-neutral-600 mt-0.5 block">
                      Simulates UPI / Card payment without processing real funds.
                    </span>
                  </div>
                </button>
              </div>

              {paymentMethod === 'ONLINE_DEMO' && (
                <div className="p-4 bg-[#F5F5F5] border border-neutral-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-neutral-700 font-medium">
                    <Lock className="w-3.5 h-3.5 text-[#F36B35]" />
                    <span>
                      Simulated Payment Gateway (Test Mode Only — no real card or UPI transaction
                      occurs)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['UPI', 'CARD', 'NETBANKING'] as const).map((channel) => (
                      <button
                        key={channel}
                        type="button"
                        onClick={() => setDemoOnlineChannel(channel)}
                        className={`px-3 py-1.5 text-xs font-semibold border ${
                          demoOnlineChannel === channel
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : 'border-neutral-300 bg-white text-neutral-700'
                        }`}
                      >
                        {channel === 'UPI'
                          ? 'Simulated UPI'
                          : channel === 'CARD'
                          ? 'Simulated Debit/Credit Card'
                          : 'Simulated NetBanking'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {formError && (
              <div
                role="alert"
                className="p-3.5 bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-[#F5F5F5] border border-neutral-200 p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-[#171717]">
              Order Summary ({cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'pair' : 'pairs'})
            </h2>

            <div className="divide-y divide-neutral-200 max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.colorName}`}
                    className="py-3 flex gap-3"
                  >
                    <div className="w-16 h-16 bg-white border border-neutral-200 shrink-0 overflow-hidden">
                      <ProductImage
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#171717] truncate">{prod.name}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        UK {item.size} · {item.colorName} · Qty {item.quantity}
                      </p>
                    </div>
                    <div className="text-sm font-semibold text-[#171717] tabular-nums">
                      {formatINR(prod.price * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-neutral-300 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-medium text-[#171717] tabular-nums">
                  {formatINR(cartTotals.subtotal)}
                </span>
              </div>

              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-medium tabular-nums">
                    -{formatINR(cartTotals.discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-neutral-600">
                <span>Delivery Charges</span>
                <span className="font-medium text-[#171717] tabular-nums">
                  {cartTotals.deliveryCharge === 0
                    ? 'FREE'
                    : formatINR(cartTotals.deliveryCharge)}
                </span>
              </div>

              <div className="flex justify-between pt-3 border-t border-neutral-300 text-base font-bold text-[#171717]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(cartTotals.totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 bg-[#F36B35] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#171717] transition-colors"
            >
              {submitting
                ? 'Placing Test Order...'
                : paymentMethod === 'ONLINE_DEMO'
                ? `Simulate Pay ${formatINR(cartTotals.totalAmount)} & Place Order`
                : `Place COD Order (${formatINR(cartTotals.totalAmount)})`}
            </button>

            <div className="flex items-center justify-center gap-4 text-[11px] text-neutral-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F36B35]" />
                Authentic Stock Check
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#F36B35]" />
                Free Returns (15 Days)
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
