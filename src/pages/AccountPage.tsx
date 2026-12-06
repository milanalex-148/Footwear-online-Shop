import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Heart,
  LogOut,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types/store';
import { formatINR } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

type AccountTab = 'profile' | 'orders' | 'addresses' | 'wishlist';
type AuthMode = 'login' | 'register' | 'forgot';

export const AccountPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    products,
    wishlist,
    orders,
    currentCustomer,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    updateCustomerProfile,
    addCustomerAddress,
    removeCustomerAddress,
  } = useStore();

  const initialTab = (searchParams.get('tab') as AccountTab) || 'profile';
  const [activeTab, setActiveTab] = useState<AccountTab>(
    ['profile', 'orders', 'addresses', 'wishlist'].includes(initialTab)
      ? initialTab
      : 'profile'
  );

  useEffect(() => {
    const t = searchParams.get('tab') as AccountTab;
    if (t && ['profile', 'orders', 'addresses', 'wishlist'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  // Auth form states
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [authFeedback, setAuthFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  // Profile edit state
  const [profileName, setProfileName] = useState(currentCustomer?.name ?? '');
  const [profileMobile, setProfileMobile] = useState(currentCustomer?.mobile ?? '');
  useEffect(() => {
    if (currentCustomer) {
      setProfileName(currentCustomer.name);
      setProfileMobile(currentCustomer.mobile);
    }
  }, [currentCustomer]);

  // Add Address state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrMobile, setAddrMobile] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Maharashtra');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);

  // Selected Order Detail Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const customerOrders = currentCustomer
    ? orders.filter(
        (o) =>
          o.customerId === currentCustomer.id ||
          o.email.toLowerCase() === currentCustomer.email.toLowerCase()
      )
    : [];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthFeedback(null);
    if (!loginEmail.trim() || !loginPassword) {
      setAuthFeedback({ type: 'error', text: 'Enter both email and password.' });
      return;
    }
    const res = loginCustomer(loginEmail, loginPassword);
    if (!res.ok) {
      setAuthFeedback({ type: 'error', text: res.error ?? 'Sign in failed.' });
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthFeedback(null);
    if (regName.trim().length < 2) {
      setAuthFeedback({ type: 'error', text: 'Enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setAuthFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(regMobile.trim())) {
      setAuthFeedback({ type: 'error', text: 'Enter a valid 10-digit mobile number.' });
      return;
    }
    if (regPassword.length < 4) {
      setAuthFeedback({ type: 'error', text: 'Password must be at least 4 characters.' });
      return;
    }
    const res = registerCustomer({
      name: regName,
      email: regEmail,
      mobile: regMobile,
      password: regPassword,
    });
    if (!res.ok) {
      setAuthFeedback({ type: 'error', text: res.error ?? 'Registration failed.' });
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setAuthFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    setAuthFeedback({
      type: 'success',
      text: `Demo password reset instructions simulated for ${forgotEmail.trim()}. (Demo accounts use password: demo1234)`,
    });
  };

  const handleAddAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    if (!addrName.trim() || !addrLine.trim() || !addrCity.trim() || !/^[1-9][0-9]{5}$/.test(addrPincode.trim())) {
      setAddrError('Please fill in all address fields with a valid 6-digit PIN code.');
      return;
    }
    addCustomerAddress({
      label: addrLabel || 'Home',
      fullName: addrName.trim(),
      mobile: addrMobile.trim() || currentCustomer?.mobile || '',
      addressLine: addrLine.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      pincode: addrPincode.trim(),
      isDefault: (currentCustomer?.addresses.length ?? 0) === 0,
    });
    setShowAddAddress(false);
    setAddrName('');
    setAddrMobile('');
    setAddrLine('');
    setAddrCity('');
    setAddrPincode('');
  };

  // Unauthenticated View (Plus Wishlist accessible locally)
  if (!currentCustomer) {
    return (
      <div className="bg-[#F5F5F5] min-h-screen py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Demo Auth Box */}
          <div className="lg:col-span-6 bg-white border border-neutral-200 p-6 sm:p-8">
            <div className="p-3 bg-[#F5F5F5] border border-neutral-200 text-xs text-neutral-700 flex items-start gap-2.5 mb-6">
              <Info className="w-4 h-4 text-[#F36B35] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#171717] block">
                  Demonstration Session (Simulated Local Auth)
                </strong>
                <span>
                  Customer accounts operate locally in browser storage for prototype demonstration.
                </span>
              </div>
            </div>

            {/* Auth Mode Tabs */}
            <div className="flex border-b border-neutral-200 mb-6">
              {[
                { key: 'login' as const, label: 'Sign In' },
                { key: 'register' as const, label: 'Register' },
                { key: 'forgot' as const, label: 'Forgot Password' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setAuthMode(t.key);
                    setAuthFeedback(null);
                  }}
                  className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                    authMode === t.key
                      ? 'border-[#F36B35] text-[#171717]'
                      : 'border-transparent text-neutral-500 hover:text-[#171717]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {authFeedback && (
              <div
                role="alert"
                className={`mb-5 p-3 text-xs flex items-start gap-2 border ${
                  authFeedback.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}
              >
                {authFeedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{authFeedback.text}</span>
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="aarav.mehta@example.com"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label htmlFor="login-pass" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Password
                  </label>
                  <input
                    id="login-pass"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors"
                >
                  Sign In
                </button>
                <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
                  <span>Demo user: aarav.mehta@example.com / demo1234</span>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail('aarav.mehta@example.com');
                      setLoginPassword('demo1234');
                    }}
                    className="font-semibold text-[#F36B35] hover:underline whitespace-nowrap"
                  >
                    Auto-fill Demo
                  </button>
                </div>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-mobile" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Mobile Number (10 digits)
                  </label>
                  <input
                    id="reg-mobile"
                    type="tel"
                    maxLength={10}
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm font-mono-tabular focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Create Password
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors"
                >
                  Create Demo Account
                </button>
              </form>
            )}

            {authMode === 'forgot' && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-neutral-600">
                  Enter the email address associated with your account to simulate a password
                  reset request.
                </p>
                <div>
                  <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="aarav.mehta@example.com"
                    className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors"
                >
                  Send Reset Link (Demo)
                </button>
              </form>
            )}
          </div>

          {/* Right: Local Wishlist Preview */}
          <div className="lg:col-span-6 bg-white border border-neutral-200 p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Your Saved Wishlist ({wishlistProducts.length})
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Saved pairs persist in this browser even before signing in.
                </p>
              </div>
              <Heart className="w-5 h-5 text-[#F36B35]" />
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-neutral-600 mb-4">
                  No footwear saved to your wishlist yet.
                </p>
                <Link
                  to="/catalog"
                  className="inline-block px-5 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Explore Footwear
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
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
              Customer Account (Demo Session)
            </p>
            <h1 className="font-display text-3xl font-extrabold text-[#171717] mt-1">
              Welcome, {currentCustomer.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={logoutCustomer}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-300 text-xs font-semibold uppercase tracking-wider text-[#171717] hover:border-[#171717]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Account Navigation */}
          <aside className="lg:col-span-3 border border-neutral-200 bg-[#F5F5F5] p-2">
            <nav aria-label="Account sections" className="flex lg:flex-col gap-1 overflow-x-auto">
              {[
                { key: 'profile' as const, label: 'My Profile', icon: User },
                {
                  key: 'orders' as const,
                  label: `My Orders (${customerOrders.length})`,
                  icon: Package,
                },
                {
                  key: 'addresses' as const,
                  label: `Saved Addresses (${currentCustomer.addresses.length})`,
                  icon: MapPin,
                },
                {
                  key: 'wishlist' as const,
                  label: `Wishlist (${wishlistProducts.length})`,
                  icon: Heart,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2.5 px-4 py-3 text-sm font-medium whitespace-nowrap text-left transition-colors ${
                      activeTab === tab.key
                        ? 'bg-[#171717] text-white'
                        : 'text-neutral-700 hover:bg-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Account Panel */}
          <div className="lg:col-span-9">
            {activeTab === 'profile' && (
              <div className="border border-neutral-200 p-6 sm:p-8 max-w-xl">
                <h2 className="font-display text-xl font-bold text-[#171717] mb-5">
                  Profile Details
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateCustomerProfile({ name: profileName, mobile: profileMobile });
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-semibold mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-email" className="block text-xs font-semibold mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="prof-email"
                      type="email"
                      disabled
                      value={currentCustomer.email}
                      className="w-full px-3.5 py-2.5 border border-neutral-200 bg-[#F5F5F5] text-sm text-neutral-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-mobile" className="block text-xs font-semibold mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      id="prof-mobile"
                      type="tel"
                      maxLength={10}
                      value={profileMobile}
                      onChange={(e) => setProfileMobile(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm font-mono-tabular focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
                  >
                    Save Profile
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#171717]">My Orders</h2>
                {customerOrders.length === 0 ? (
                  <div className="bg-[#F5F5F5] border border-neutral-200 p-10 text-center">
                    <p className="text-sm text-neutral-600 mb-4">
                      You haven&apos;t placed any orders yet.
                    </p>
                    <Link
                      to="/catalog"
                      className="inline-block px-5 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  customerOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-neutral-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                          <span className="font-mono-tabular font-bold text-[#171717]">
                            {order.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#F36B35]">{order.status}</span>
                        </div>
                        <p className="text-sm font-medium text-[#171717] mt-1">
                          {order.items.map((i) => `${i.name} (UK ${i.size})`).join(', ')}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">
                          Total:{' '}
                          <strong className="text-[#171717] tabular-nums">
                            {formatINR(order.totalAmount)}
                          </strong>{' '}
                          · {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Paid (Demo)'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="px-4 py-2 border border-neutral-300 text-xs font-semibold uppercase tracking-wider hover:border-[#171717]"
                        >
                          Order Details
                        </button>
                        <Link
                          to={`/order-confirmation/${order.id}`}
                          className="px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35]"
                        >
                          Track
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#171717]">
                    Saved Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Address
                  </button>
                </div>

                {showAddAddress && (
                  <form
                    onSubmit={handleAddAddressSubmit}
                    className="bg-[#F5F5F5] border border-neutral-200 p-5 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="addr-label" className="block text-xs font-semibold mb-1">
                          Label (Home / Work)
                        </label>
                        <input
                          id="addr-label"
                          type="text"
                          value={addrLabel}
                          onChange={(e) => setAddrLabel(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-neutral-300 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="addr-name" className="block text-xs font-semibold mb-1">
                          Recipient Name *
                        </label>
                        <input
                          id="addr-name"
                          type="text"
                          value={addrName}
                          onChange={(e) => setAddrName(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-neutral-300 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="addr-line" className="block text-xs font-semibold mb-1">
                          Street Address *
                        </label>
                        <input
                          id="addr-line"
                          type="text"
                          value={addrLine}
                          onChange={(e) => setAddrLine(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-neutral-300 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="addr-city" className="block text-xs font-semibold mb-1">
                          City *
                        </label>
                        <input
                          id="addr-city"
                          type="text"
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-neutral-300 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="addr-pin" className="block text-xs font-semibold mb-1">
                          PIN Code *
                        </label>
                        <input
                          id="addr-pin"
                          type="text"
                          maxLength={6}
                          value={addrPincode}
                          onChange={(e) => setAddrPincode(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-full px-3 py-2 bg-white border border-neutral-300 text-sm font-mono-tabular"
                        />
                      </div>
                    </div>
                    {addrError && <p className="text-xs text-red-600">{addrError}</p>}
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
                      >
                        Save Address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="px-4 py-2 border border-neutral-300 bg-white text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentCustomer.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="border border-neutral-200 p-5 flex items-start justify-between gap-3"
                    >
                      <div className="text-sm">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F36B35] block mb-1">
                          {addr.label}
                          {addr.isDefault ? ' · Default' : ''}
                        </span>
                        <p className="font-semibold text-[#171717]">{addr.fullName}</p>
                        <p className="text-neutral-600 mt-0.5">{addr.addressLine}</p>
                        <p className="text-neutral-600">
                          {addr.city}, {addr.state} -{' '}
                          <span className="font-mono-tabular">{addr.pincode}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete address ${addr.label}`}
                        onClick={() => removeCustomerAddress(addr.id)}
                        className="p-1.5 text-neutral-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-[#171717]">
                  Saved Wishlist ({wishlistProducts.length})
                </h2>
                {wishlistProducts.length === 0 ? (
                  <div className="bg-[#F5F5F5] border border-neutral-200 p-10 text-center">
                    <p className="text-sm text-neutral-600 mb-4">Your wishlist is empty.</p>
                    <Link
                      to="/catalog"
                      className="inline-block px-5 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      Discover Footwear
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {wishlistProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white max-w-lg w-full p-6 shadow-2xl border border-neutral-200 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <div>
                <h3 className="font-display text-lg font-bold text-[#171717]">
                  Order {selectedOrder.id}
                </h3>
                <p className="text-xs text-neutral-500">
                  Status: <strong className="text-[#F36B35]">{selectedOrder.status}</strong> ·{' '}
                  {selectedOrder.paymentStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="p-1.5 text-neutral-500 hover:text-[#171717]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 divide-y divide-neutral-100">
              {selectedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="pt-3 flex items-center gap-3"
                >
                  <div className="w-14 h-12 bg-[#F5F5F5] shrink-0">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 text-xs">
                    <p className="font-semibold text-[#171717]">{item.name}</p>
                    <p className="text-neutral-500">
                      UK {item.size} · {item.colorName} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold tabular-nums">
                    {formatINR(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-200 text-xs space-y-1">
              <p className="text-neutral-600">
                Shipping to: {selectedOrder.address}, {selectedOrder.city} -{' '}
                {selectedOrder.pincode}
              </p>
              <p className="text-sm font-bold text-[#171717] pt-1 tabular-nums">
                Total: {formatINR(selectedOrder.totalAmount)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
