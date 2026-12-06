import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  Search,
  Eye,
  X,
  Lock,
  ArrowLeft,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BRAND_NAMES,
  BrandName,
  CouponType,
  FootwearSubType,
  Order,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  SizeInventory,
  UK_SIZES,
} from '../types/store';
import { IMAGES } from '../data/seedData';
import { calculateDiscountPercent, formatINR, getTotalStock } from '../utils/commerce';
import { ProductImage } from '../components/ProductImage';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'coupons';

const SUB_TYPES: FootwearSubType[] = [
  'Running Shoes',
  'Walking Shoes',
  'Sneakers',
  'Formal Shoes',
  'Casual Shoes',
  'Sandals',
  'Slippers',
];

const STUDIO_IMAGE_PRESETS = [
  { label: 'Performance Runner', src: IMAGES.RUNNER },
  { label: 'Classic Court Sneaker', src: IMAGES.COURT },
  { label: 'Heritage Suede Runner', src: IMAGES.SUEDE },
  { label: 'Formal Leather Derby', src: IMAGES.FORMAL },
  { label: 'Recovery Sandal & Slide', src: IMAGES.SANDAL },
];

const DEFAULT_INVENTORY: SizeInventory = {
  5: 4,
  6: 6,
  7: 8,
  8: 10,
  9: 6,
  10: 4,
  11: 2,
};

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    orders,
    customers,
    coupons,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    addProduct,
    updateProduct,
    deleteProduct,
    updateProductInventory,
    updateOrderStatus,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    resetDemoStore,
  } = useStore();

  // Admin Login State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Products & Inventory State
  const [productSearch, setProductSearch] = useState('');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [inventoryModalProduct, setInventoryModalProduct] = useState<Product | null>(null);
  const [draftInventory, setDraftInventory] = useState<SizeInventory>(DEFAULT_INVENTORY);

  // Add/Edit Product Form State
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pBrand, setPBrand] = useState<BrandName>('Nike');
  const [pCategory, setPCategory] = useState<ProductCategory>('Sports Shoes');
  const [pSubType, setPSubType] = useState<FootwearSubType>('Running Shoes');
  const [pAudience, setPAudience] = useState<'Men' | 'Women' | 'Kids' | 'Unisex'>('Men');
  const [pPrice, setPPrice] = useState('4999');
  const [pOriginalPrice, setPOriginalPrice] = useState('5999');
  const [pDescription, setPDescription] = useState('');
  const [pImage, setPImage] = useState<string>(IMAGES.RUNNER);
  const [pFormInventory, setPFormInventory] = useState<SizeInventory>(DEFAULT_INVENTORY);
  const [pFormError, setPFormError] = useState<string | null>(null);

  // Orders State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  // Customers State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Coupon Form State
  const [cpCode, setCpCode] = useState('');
  const [cpType, setCpType] = useState<CouponType>('percentage');
  const [cpValue, setCpValue] = useState('15');
  const [cpMinOrder, setCpMinOrder] = useState('2000');
  const [cpExpiry, setCpExpiry] = useState('2027-06-30');
  const [cpDesc, setCpDesc] = useState('');
  const [cpError, setCpError] = useState<string | null>(null);

  // Analytics Computations
  const analytics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingOrders = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Processing'
    ).length;

    // Sales by category
    const categoryTotals: Record<string, number> = {};
    for (const cat of PRODUCT_CATEGORIES) {
      categoryTotals[cat] = 0;
    }
    const productSalesCount: Record<string, { name: string; brand: string; qty: number; revenue: number }> = {};

    for (const ord of validOrders) {
      for (const item of ord.items) {
        const prod = products.find((p) => p.id === item.productId);
        const cat = prod?.category ?? 'Sports Shoes';
        categoryTotals[cat] = (categoryTotals[cat] ?? 0) + item.subtotal;

        if (!productSalesCount[item.productId]) {
          productSalesCount[item.productId] = {
            name: item.name,
            brand: item.brand,
            qty: 0,
            revenue: 0,
          };
        }
        productSalesCount[item.productId].qty += item.quantity;
        productSalesCount[item.productId].revenue += item.subtotal;
      }
    }

    const categoryChart = Object.entries(categoryTotals).map(([category, amount]) => ({
      category: category.replace(' Footwear', '').replace(' Shoes', ''),
      amount,
    }));
    const maxCatAmount = Math.max(1, ...categoryChart.map((c) => c.amount));

    const bestSellers = Object.values(productSalesCount)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return { totalSales, pendingOrders, categoryChart, maxCatAmount, bestSellers };
  }, [orders, products]);

  // Admin Login Gate
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full p-8 border border-neutral-200 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F36B35]">
                YOUR BRAND Management
              </p>
              <h1 className="font-display text-2xl font-extrabold text-[#171717] mt-1">
                Admin Console Login
              </h1>
            </div>
            <Lock className="w-6 h-6 text-[#171717]" />
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 text-xs text-slate-700 mb-5">
            <strong className="block text-slate-900">Demo Admin Access Only</strong>
            Use demo credentials <span className="font-mono-tabular font-semibold">admin@yourbrand.in</span> /{' '}
            <span className="font-mono-tabular font-semibold">admin123</span>.
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAdminError(null);
              const res = loginAdmin(adminEmail, adminPassword);
              if (!res.ok) setAdminError(res.error ?? 'Invalid credentials');
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="adm-email" className="block text-xs font-semibold text-[#171717] mb-1.5">
                Admin Email
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@yourbrand.in"
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
              />
            </div>

            <div>
              <label htmlFor="adm-pass" className="block text-xs font-semibold text-[#171717] mb-1.5">
                Password
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#171717]"
              />
            </div>

            {adminError && <p className="text-xs text-red-600">{adminError}</p>}

            <button
              type="submit"
              className="w-full py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors"
            >
              Sign In to Admin Console
            </button>

            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setAdminEmail('admin@yourbrand.in');
                  setAdminPassword('admin123');
                }}
                className="font-semibold text-[#F36B35] hover:underline"
              >
                Auto-fill Demo Credentials
              </button>
              <Link to="/" className="text-neutral-600 hover:text-[#171717]">
                ← Back to Storefront
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const openAddProductModal = () => {
    setEditingProduct(null);
    setPName('');
    setPSku(`YB-NEW-${products.length + 101}`);
    setPBrand('YOUR BRAND');
    setPCategory('Sports Shoes');
    setPSubType('Running Shoes');
    setPAudience('Unisex');
    setPPrice('4999');
    setPOriginalPrice('5999');
    setPDescription('');
    setPImage(IMAGES.RUNNER);
    setPFormInventory({ ...DEFAULT_INVENTORY });
    setPFormError(null);
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPSku(prod.sku);
    setPBrand(prod.brand);
    setPCategory(prod.category);
    setPSubType(prod.subType);
    setPAudience(prod.audience);
    setPPrice(String(prod.price));
    setPOriginalPrice(String(prod.originalPrice));
    setPDescription(prod.description);
    setPImage(prod.images[0] ?? IMAGES.RUNNER);
    setPFormInventory({ ...prod.inventory });
    setPFormError(null);
    setProductModalOpen(true);
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setPFormError(null);
    const numPrice = Number(pPrice);
    const numOrig = Number(pOriginalPrice) || numPrice;

    if (pName.trim().length < 2) {
      setPFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setPFormError('Enter a valid selling price in ₹.');
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: pName.trim(),
        sku: pSku.trim() || editingProduct.sku,
        brand: pBrand,
        category: pCategory,
        subType: pSubType,
        audience: pAudience,
        price: numPrice,
        originalPrice: Math.max(numPrice, numOrig),
        description: pDescription.trim() || editingProduct.description,
        images: [pImage, ...editingProduct.images.slice(1)],
        inventory: { ...pFormInventory },
      });
    } else {
      addProduct({
        sku: pSku.trim() || `YB-${Date.now().toString().slice(-4)}`,
        name: pName.trim(),
        brand: pBrand,
        category: pCategory,
        subType: pSubType,
        audience: pAudience,
        price: numPrice,
        originalPrice: Math.max(numPrice, numOrig),
        description:
          pDescription.trim() ||
          `${pBrand} ${pName.trim()} engineered for everyday comfort and grip.`,
        images: [pImage],
        colors: [{ name: 'Signature', hex: '#171717' }],
        inventory: { ...pFormInventory },
        featured: true,
        isNewArrival: true,
        isBestSeller: false,
        rating: 4.8,
        reviewCount: 1,
        specs: {
          upperMaterial: 'Breathable Engineered Upper',
          soleMaterial: 'Cushioned EVA & Rubber Outsole',
          closure: 'Lace-Up',
          weight: '280 g (UK 8)',
          heelDrop: '8 mm',
          occasion: pSubType,
        },
      });
    }

    setProductModalOpen(false);
  };

  const filteredAdminProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const filteredAdminOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.mobile.includes(q) ||
      o.email.toLowerCase().includes(q)
    );
  });

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCpError(null);
    const code = cpCode.trim().toUpperCase();
    if (code.length < 3) {
      setCpError('Coupon code must be at least 3 characters.');
      return;
    }
    if (coupons.some((c) => c.code.toUpperCase() === code)) {
      setCpError('Coupon code already exists.');
      return;
    }
    const val = Number(cpValue);
    if (!Number.isFinite(val) || val <= 0) {
      setCpError('Enter a valid positive discount value.');
      return;
    }
    addCoupon({
      code,
      type: cpType,
      value: val,
      minOrderValue: Math.max(0, Number(cpMinOrder) || 0),
      maxDiscount: cpType === 'percentage' ? 2500 : undefined,
      expiryDate: cpExpiry || '2027-12-31',
      active: true,
      description:
        cpDesc.trim() ||
        (cpType === 'percentage' ? `${val}% off` : `Flat ${formatINR(val)} off`),
    });
    setCpCode('');
    setCpDesc('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col lg:flex-row">
      {/* Left Admin Console Sidebar (Distinct Industrial Dark Slate Theme) */}
      <aside className="lg:w-64 bg-[#0F172A] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight block">
                YOUR BRAND
              </span>
              <span className="text-[11px] font-mono-tabular text-slate-400">
                RETAIL ADMIN CONSOLE
              </span>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="p-3 space-y-1">
            {[
              { key: 'overview' as const, label: 'Dashboard Overview', icon: LayoutDashboard },
              { key: 'products' as const, label: 'Products & Inventory', icon: Package },
              { key: 'orders' as const, label: 'Order Management', icon: ShoppingCart },
              { key: 'customers' as const, label: 'Customers', icon: Users },
              { key: 'coupons' as const, label: 'Coupons & Promos', icon: Tag },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors text-left ${
                    activeTab === item.key
                      ? 'bg-[#F36B35] text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={resetDemoStore}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out Admin
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 font-medium">
            Admin Console <span aria-hidden="true">/</span>{' '}
            <span className="text-slate-900 font-semibold capitalize">{activeTab}</span>
          </div>
          <div className="text-xs text-slate-500 font-mono-tabular">
            Demo Session · admin@yourbrand.in
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 space-y-8">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <div className="bg-white border border-slate-200 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Sales
                  </span>
                  <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
                    {formatINR(analytics.totalSales)}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Orders
                  </span>
                  <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
                    {orders.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Products
                  </span>
                  <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
                    {products.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Customers
                  </span>
                  <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
                    {customers.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Pending Orders
                  </span>
                  <div className="font-mono-tabular text-2xl font-bold text-[#F36B35] mt-2">
                    {analytics.pendingOrders}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Sales Overview Bar Chart */}
                <div className="xl:col-span-7 bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
                    Sales Overview by Footwear Category
                  </h2>
                  <p className="text-xs text-slate-500 mb-6">
                    Cumulative revenue across active &amp; delivered orders (INR)
                  </p>
                  <div className="space-y-4">
                    {analytics.categoryChart.map((bar) => {
                      const pct = Math.max(4, Math.round((bar.amount / analytics.maxCatAmount) * 100));
                      return (
                        <div key={bar.category} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700">{bar.category}</span>
                            <span className="font-mono-tabular font-semibold text-slate-900">
                              {formatINR(bar.amount)}
                            </span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-[#F36B35] transition-all duration-300"
                              style={{ width: `${bar.amount > 0 ? pct : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Best Selling Products */}
                <div className="xl:col-span-5 bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                    Best-Selling Footwear
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {analytics.bestSellers.map((item) => (
                      <div key={item.name} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.brand} · {item.qty} {item.qty === 1 ? 'pair' : 'pairs'} sold
                          </p>
                        </div>
                        <span className="font-mono-tabular text-sm font-bold text-slate-900 shrink-0">
                          {formatINR(item.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white border border-slate-200">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-slate-900">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#F36B35] hover:underline"
                  >
                    Manage All Orders →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.slice(0, 6).map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900">
                            {ord.id}
                          </td>
                          <td className="py-3 px-4">{ord.customerName}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {ord.items.map((i) => `${i.name} (UK ${i.size})`).join(', ')}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800">{ord.status}</td>
                          <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                            {formatINR(ord.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* 2. PRODUCTS & SIZE-WISE INVENTORY */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-900">
                    Products &amp; Size-Wise Inventory
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage catalogue SKUs, pricing, discounts, and individual UK 5–11 stock levels.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search SKU, name, brand..."
                      className="pl-9 pr-3 py-2 bg-white border border-slate-300 text-xs focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Product
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Price</th>
                      <th className="py-3 px-4">Size-Wise Stock (UK 5–11)</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAdminProducts.map((prod) => {
                      const disc = calculateDiscountPercent(prod.price, prod.originalPrice);
                      const total = getTotalStock(prod.inventory);
                      return (
                        <tr key={prod.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-10 bg-slate-100 shrink-0 overflow-hidden">
                                <ProductImage
                                  src={prod.images[0]}
                                  alt={prod.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900">{prod.name}</p>
                                <p className="text-[11px] text-slate-500 font-mono-tabular">
                                  {prod.brand} · {prod.sku}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{prod.category}</td>
                          <td className="py-3 px-4 text-right font-mono-tabular">
                            <span className="font-semibold text-slate-900">
                              {formatINR(prod.price)}
                            </span>
                            {disc > 0 && (
                              <span className="block text-[11px] text-[#F36B35]">-{disc}%</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap gap-1.5 font-mono-tabular text-[11px]">
                              {UK_SIZES.map((sz) => {
                                const qty = prod.inventory[sz] ?? 0;
                                return (
                                  <span
                                    key={sz}
                                    className={`px-1.5 py-0.5 border ${
                                      qty === 0
                                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                                        : qty <= 3
                                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                                        : 'border-slate-200 bg-slate-50 text-slate-700'
                                    }`}
                                  >
                                    {sz}:{qty}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono-tabular font-bold">
                            {total}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setInventoryModalProduct(prod);
                                  setDraftInventory({ ...prod.inventory });
                                }}
                                className="px-2.5 py-1.5 border border-slate-300 text-[11px] font-semibold hover:border-slate-900"
                              >
                                Stock
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${prod.name}`}
                                onClick={() => openEditProductModal(prod)}
                                className="p-1.5 border border-slate-300 text-slate-700 hover:border-slate-900"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${prod.name}`}
                                onClick={() => deleteProduct(prod.id)}
                                className="p-1.5 border border-slate-300 text-rose-600 hover:border-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ORDER MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-900">
                    Order Management
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Search orders, inspect itemised sizes, and update fulfilment statuses.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Order ID, name, mobile..."
                      className="pl-9 pr-3 py-2 bg-white border border-slate-300 text-xs focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <select
                    aria-label="Filter orders by status"
                    value={orderStatusFilter}
                    onChange={(e) =>
                      setOrderStatusFilter(e.target.value as 'All' | OrderStatus)
                    }
                    className="px-3 py-2 bg-white border border-slate-300 text-xs font-medium"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Update Status / View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAdminOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900">
                          {ord.id}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-900 block">
                            {ord.customerName}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono-tabular">
                            {ord.mobile} · {ord.city}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{ord.paymentStatus}</td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                          {formatINR(ord.totalAmount)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`font-semibold ${
                              ord.status === 'Delivered'
                                ? 'text-emerald-700'
                                : ord.status === 'Cancelled'
                                ? 'text-rose-600'
                                : ord.status === 'Shipped'
                                ? 'text-blue-700'
                                : 'text-[#F36B35]'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                            <select
                              aria-label={`Change status for order ${ord.id}`}
                              value={ord.status}
                              onChange={(e) =>
                                updateOrderStatus(ord.id, e.target.value as OrderStatus)
                              }
                              className="px-2 py-1 border border-slate-300 bg-white text-[11px] font-medium"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                            <button
                              type="button"
                              aria-label={`View details for order ${ord.id}`}
                              onClick={() => setViewingOrder(ord)}
                              className="p-1.5 border border-slate-300 text-slate-700 hover:border-slate-900"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. CUSTOMER MANAGEMENT */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  Customer Management
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  View registered demo customers, contact details, and order histories.
                </p>
              </div>

              <div className="bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Joined</th>
                      <th className="py-3 px-4 text-right">Orders</th>
                      <th className="py-3 px-4 text-right">Total Spend</th>
                      <th className="py-3 px-4 text-right">History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((cust) => {
                      const custOrders = orders.filter(
                        (o) =>
                          o.customerId === cust.id ||
                          o.email.toLowerCase() === cust.email.toLowerCase()
                      );
                      const spend = custOrders
                        .filter((o) => o.status !== 'Cancelled')
                        .reduce((s, o) => s + o.totalAmount, 0);

                      return (
                        <React.Fragment key={cust.id}>
                          <tr className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-semibold text-slate-900">
                              {cust.name}
                            </td>
                            <td className="py-3 px-4">
                              <span className="block">{cust.email}</span>
                              <span className="text-[11px] text-slate-500 font-mono-tabular">
                                +91 {cust.mobile}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono-tabular text-slate-600">
                              {cust.joinedAt}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-tabular">
                              {custOrders.length}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                              {formatINR(spend)}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCustomerId((prev) =>
                                    prev === cust.id ? null : cust.id
                                  )
                                }
                                className="px-3 py-1 border border-slate-300 text-[11px] font-semibold hover:border-slate-900"
                              >
                                {selectedCustomerId === cust.id ? 'Hide' : 'View Orders'}
                              </button>
                            </td>
                          </tr>
                          {selectedCustomerId === cust.id && (
                            <tr>
                              <td colSpan={6} className="bg-slate-50 p-4 border-t border-slate-200">
                                {custOrders.length === 0 ? (
                                  <p className="text-xs text-slate-500">
                                    No orders placed by this customer yet.
                                  </p>
                                ) : (
                                  <div className="space-y-2">
                                    {custOrders.map((co) => (
                                      <div
                                        key={co.id}
                                        className="flex items-center justify-between bg-white border border-slate-200 px-3 py-2 text-xs"
                                      >
                                        <span className="font-mono-tabular font-semibold">
                                          {co.id}
                                        </span>
                                        <span className="text-slate-600">
                                          {co.items
                                            .map((i) => `${i.name} (UK ${i.size})`)
                                            .join(', ')}
                                        </span>
                                        <span className="font-semibold">{co.status}</span>
                                        <span className="font-mono-tabular font-bold">
                                          {formatINR(co.totalAmount)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. COUPON MANAGEMENT */}
          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 bg-white border border-slate-200 p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                  Create Discount Code
                </h2>
                <form onSubmit={handleCreateCoupon} className="space-y-4">
                  <div>
                    <label htmlFor="cp-code" className="block text-xs font-semibold mb-1">
                      Coupon Code
                    </label>
                    <input
                      id="cp-code"
                      type="text"
                      value={cpCode}
                      onChange={(e) => setCpCode(e.target.value.toUpperCase())}
                      placeholder="FESTIVE15"
                      className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular uppercase"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="cp-type" className="block text-xs font-semibold mb-1">
                        Discount Type
                      </label>
                      <select
                        id="cp-type"
                        value={cpType}
                        onChange={(e) => setCpType(e.target.value as CouponType)}
                        className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed Amount (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="cp-val" className="block text-xs font-semibold mb-1">
                        Value ({cpType === 'percentage' ? '%' : '₹'})
                      </label>
                      <input
                        id="cp-val"
                        type="number"
                        min={1}
                        value={cpValue}
                        onChange={(e) => setCpValue(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="cp-min" className="block text-xs font-semibold mb-1">
                        Min Order (₹)
                      </label>
                      <input
                        id="cp-min"
                        type="number"
                        min={0}
                        value={cpMinOrder}
                        onChange={(e) => setCpMinOrder(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label htmlFor="cp-exp" className="block text-xs font-semibold mb-1">
                        Expiry Date
                      </label>
                      <input
                        id="cp-exp"
                        type="date"
                        value={cpExpiry}
                        onChange={(e) => setCpExpiry(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cp-desc" className="block text-xs font-semibold mb-1">
                      Description
                    </label>
                    <input
                      id="cp-desc"
                      type="text"
                      value={cpDesc}
                      onChange={(e) => setCpDesc(e.target.value)}
                      placeholder="15% off on orders above ₹2,000"
                      className="w-full px-3 py-2 border border-slate-300 text-sm"
                    />
                  </div>
                  {cpError && <p className="text-xs text-rose-600">{cpError}</p>}
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35]"
                  >
                    Create Coupon
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Code</th>
                      <th className="py-3 px-4">Discount</th>
                      <th className="py-3 px-4">Min Order</th>
                      <th className="py-3 px-4">Expiry</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {coupons.map((cp) => (
                      <tr key={cp.id}>
                        <td className="py-3 px-4 font-mono-tabular font-bold text-slate-900">
                          {cp.code}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular">
                          {cp.type === 'percentage' ? `${cp.value}%` : formatINR(cp.value)}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular">
                          {formatINR(cp.minOrderValue)}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-slate-600">
                          {cp.expiryDate}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => toggleCouponActive(cp.id)}
                            className={`text-[11px] font-semibold underline ${
                              cp.active ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {cp.active ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            aria-label={`Delete coupon ${cp.code}`}
                            onClick={() => deleteCoupon(cp.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingProduct ? `Edit Product — ${editingProduct.name}` : 'Add New Footwear'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product modal"
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="p-name" className="block text-xs font-semibold mb-1">
                    Product Name *
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="p-sku" className="block text-xs font-semibold mb-1">
                    SKU Code
                  </label>
                  <input
                    id="p-sku"
                    type="text"
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="p-brand" className="block text-xs font-semibold mb-1">
                    Brand
                  </label>
                  <select
                    id="p-brand"
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value as BrandName)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    {BRAND_NAMES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="p-cat" className="block text-xs font-semibold mb-1">
                    Category
                  </label>
                  <select
                    id="p-cat"
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="p-sub" className="block text-xs font-semibold mb-1">
                    Sub-Type
                  </label>
                  <select
                    id="p-sub"
                    value={pSubType}
                    onChange={(e) => setPSubType(e.target.value as FootwearSubType)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    {SUB_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="p-aud" className="block text-xs font-semibold mb-1">
                    Audience
                  </label>
                  <select
                    id="p-aud"
                    value={pAudience}
                    onChange={(e) =>
                      setPAudience(e.target.value as 'Men' | 'Women' | 'Kids' | 'Unisex')
                    }
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="p-price" className="block text-xs font-semibold mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    id="p-price"
                    type="number"
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="p-mrp" className="block text-xs font-semibold mb-1">
                    Original MRP (₹)
                  </label>
                  <input
                    id="p-mrp"
                    type="number"
                    min={1}
                    value={pOriginalPrice}
                    onChange={(e) => setPOriginalPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="p-desc" className="block text-xs font-semibold mb-1">
                  Product Description
                </label>
                <textarea
                  id="p-desc"
                  rows={2}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              {/* Product Image Upload or Studio Preset */}
              <div className="p-3 bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">Product Image</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-300 text-xs font-medium cursor-pointer hover:border-slate-900">
                    <Upload className="w-3.5 h-3.5" />
                    Upload File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STUDIO_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPImage(preset.src)}
                      className={`px-2.5 py-1 text-[11px] border ${
                        pImage === preset.src
                          ? 'border-[#F36B35] bg-[#F36B35]/10 text-[#F36B35] font-semibold'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size-Wise Inventory Matrix */}
              <div>
                <span className="block text-xs font-semibold mb-2">
                  Size-Wise Stock (Pairs per UK Size)
                </span>
                <div className="grid grid-cols-7 gap-2">
                  {UK_SIZES.map((sz) => (
                    <div key={sz}>
                      <label
                        htmlFor={`p-inv-${sz}`}
                        className="block text-[11px] font-mono-tabular text-center text-slate-600 mb-1"
                      >
                        UK {sz}
                      </label>
                      <input
                        id={`p-inv-${sz}`}
                        type="number"
                        min={0}
                        value={pFormInventory[sz] ?? 0}
                        onChange={(e) =>
                          setPFormInventory((prev) => ({
                            ...prev,
                            [sz]: Math.max(0, parseInt(e.target.value, 10) || 0),
                          }))
                        }
                        className="w-full px-2 py-1.5 border border-slate-300 text-center text-xs font-mono-tabular"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {pFormError && <p className="text-xs text-rose-600">{pFormError}</p>}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35]"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Size-Wise Inventory Editor Modal */}
      {inventoryModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white max-w-md w-full p-6 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Size-Wise Inventory
                </h2>
                <p className="text-xs text-slate-500">
                  {inventoryModalProduct.brand} {inventoryModalProduct.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInventoryModalProduct(null)}
                aria-label="Close inventory modal"
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {UK_SIZES.map((sz) => (
                <div
                  key={sz}
                  className="flex items-center justify-between py-1.5 border-b border-slate-100"
                >
                  <label htmlFor={`stock-modal-${sz}`} className="text-sm font-medium text-slate-800">
                    UK Size {sz}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={`stock-modal-${sz}`}
                      type="number"
                      min={0}
                      value={draftInventory[sz] ?? 0}
                      onChange={(e) =>
                        setDraftInventory((prev) => ({
                          ...prev,
                          [sz]: Math.max(0, parseInt(e.target.value, 10) || 0),
                        }))
                      }
                      className="w-24 px-3 py-1.5 border border-slate-300 text-right text-sm font-mono-tabular"
                    />
                    <span className="text-xs text-slate-500 w-10">pairs</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between pt-3 border-t border-slate-200">
              <span className="text-xs font-semibold text-slate-700 font-mono-tabular">
                Total: {getTotalStock(draftInventory)} pairs
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setInventoryModalProduct(null)}
                  className="px-4 py-2 border border-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateProductInventory(inventoryModalProduct.id, draftInventory);
                    setInventoryModalProduct(null);
                  }}
                  className="px-5 py-2 bg-[#F36B35] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Save Stock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Order Details Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Order {viewingOrder.id}
                </h2>
                <p className="text-xs text-slate-500">
                  {viewingOrder.customerName} · +91 {viewingOrder.mobile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingOrder(null)}
                aria-label="Close order modal"
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 divide-y divide-slate-100">
              {viewingOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="pt-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-slate-500">
                      SKU {item.sku} · UK {item.size} · {item.colorName} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-bold">
                    {formatINR(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 text-xs space-y-1">
              <p>
                <strong>Address:</strong> {viewingOrder.address}, {viewingOrder.city},{' '}
                {viewingOrder.state} - {viewingOrder.pincode}
              </p>
              <p>
                <strong>Payment:</strong> {viewingOrder.paymentStatus}
              </p>
              <p className="text-sm font-bold text-slate-900 pt-1 font-mono-tabular">
                Total: {formatINR(viewingOrder.totalAmount)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
