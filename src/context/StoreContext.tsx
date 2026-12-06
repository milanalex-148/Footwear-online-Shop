import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  Coupon,
  Customer,
  CustomerAddress,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  SizeInventory,
  UKSize,
} from '../types/store';
import {
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from '../data/seedData';
import {
  calculateCartTotals,
  canAddToCart,
  CartTotals,
  computeEstimatedDeliveryDate,
  deductInventoryForOrder,
  generateOrderId,
  validateAndApplyCoupon,
} from '../utils/commerce';

const STORAGE_KEYS = {
  PRODUCTS: 'yb_store_v1_products',
  CART: 'yb_store_v1_cart',
  WISHLIST: 'yb_store_v1_wishlist',
  ORDERS: 'yb_store_v1_orders',
  CUSTOMERS: 'yb_store_v1_customers',
  COUPONS: 'yb_store_v1_coupons',
  APPLIED_COUPON: 'yb_store_v1_applied_coupon',
  CUSTOMER_SESSION: 'yb_store_v1_customer_session',
  ADMIN_SESSION: 'yb_store_v1_admin_session',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export interface PlaceOrderInput {
  customerName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
}

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  customers: Customer[];
  coupons: Coupon[];
  appliedCouponCode: string | null;
  appliedCoupon: Coupon | undefined;
  cartTotals: CartTotals;
  currentCustomer: Customer | null;
  isAdminAuthenticated: boolean;
  isCartDrawerOpen: boolean;
  toastMessage: string | null;
  setCartDrawerOpen: (open: boolean) => void;
  showToast: (msg: string) => void;

  // Cart & Wishlist
  addToCart: (
    productId: string,
    size: UKSize,
    colorName: string,
    quantity?: number,
    openDrawer?: boolean
  ) => { ok: boolean; error?: string };
  updateCartQuantity: (
    productId: string,
    size: UKSize,
    colorName: string,
    nextQuantity: number
  ) => { ok: boolean; error?: string };
  removeFromCart: (productId: string, size: UKSize, colorName: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Coupons & Checkout
  applyCouponCode: (code: string) => { valid: boolean; message: string };
  removeCouponCode: () => void;
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; order?: Order; error?: string };

  // Simulated Local Customer Auth
  loginCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  registerCustomer: (data: {
    name: string;
    email: string;
    mobile: string;
    password: string;
  }) => { ok: boolean; error?: string };
  logoutCustomer: () => void;
  updateCustomerProfile: (data: { name: string; mobile: string }) => void;
  addCustomerAddress: (address: Omit<CustomerAddress, 'id'>) => void;
  removeCustomerAddress: (addressId: string) => void;

  // Simulated Demo Admin Auth & Management
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateProductInventory: (id: string, inventory: SizeInventory) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addCoupon: (coupon: Omit<Coupon, 'id'>) => void;
  toggleCouponActive: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  resetDemoStore: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.WISHLIST, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.ORDERS, SEED_ORDERS)
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    readStorage(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS)
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    readStorage(STORAGE_KEYS.COUPONS, SEED_COUPONS)
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() =>
    readStorage(STORAGE_KEYS.APPLIED_COUPON, null)
  );
  const [customerId, setCustomerId] = useState<string | null>(() =>
    readStorage(STORAGE_KEYS.CUSTOMER_SESSION, null)
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.ADMIN_SESSION, false)
  );

  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => writeStorage(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.CART, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.WISHLIST, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.ORDERS, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.CUSTOMERS, customers), [customers]);
  useEffect(() => writeStorage(STORAGE_KEYS.COUPONS, coupons), [coupons]);
  useEffect(() => writeStorage(STORAGE_KEYS.APPLIED_COUPON, appliedCouponCode), [appliedCouponCode]);
  useEffect(() => writeStorage(STORAGE_KEYS.CUSTOMER_SESSION, customerId), [customerId]);
  useEffect(() => writeStorage(STORAGE_KEYS.ADMIN_SESSION, isAdminAuthenticated), [isAdminAuthenticated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return undefined;
    return coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase());
  }, [appliedCouponCode, coupons]);

  const cartTotals = useMemo(
    () => calculateCartTotals(cart, products, appliedCoupon),
    [cart, products, appliedCoupon]
  );

  const currentCustomer = useMemo(
    () => (customerId ? customers.find((c) => c.id === customerId) ?? null : null),
    [customerId, customers]
  );

  const addToCart: StoreContextValue['addToCart'] = (
    productId,
    size,
    colorName,
    quantity = 1,
    openDrawer = true
  ) => {
    const product = products.find((p) => p.id === productId);
    const existingQtyForSize = cart
      .filter((item) => item.productId === productId && item.size === size)
      .reduce((sum, item) => sum + item.quantity, 0);

    const check = canAddToCart(product, size, quantity, existingQtyForSize);
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return { ok: false, error: check.reason };
    }

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === productId && item.size === size && item.colorName === colorName
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { productId, size, colorName, quantity }];
    });

    if (product) {
      showToast(`Added ${product.name} (UK ${size}) to bag`);
    }
    if (openDrawer) {
      setCartDrawerOpen(true);
    }
    return { ok: true };
  };

  const updateCartQuantity: StoreContextValue['updateCartQuantity'] = (
    productId,
    size,
    colorName,
    nextQuantity
  ) => {
    if (nextQuantity <= 0) {
      removeFromCart(productId, size, colorName);
      return { ok: true };
    }

    const product = products.find((p) => p.id === productId);
    const otherColorSameSizeQty = cart
      .filter(
        (item) =>
          item.productId === productId && item.size === size && item.colorName !== colorName
      )
      .reduce((sum, item) => sum + item.quantity, 0);

    const check = canAddToCart(product, size, nextQuantity, otherColorSameSizeQty);
    if (!check.allowed) {
      if (check.reason) showToast(check.reason);
      return { ok: false, error: check.reason };
    }

    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.size === size && item.colorName === colorName
          ? { ...item, quantity: nextQuantity }
          : item
      )
    );
    return { ok: true };
  };

  const removeFromCart = (productId: string, size: UKSize, colorName: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.size === size && item.colorName === colorName)
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return next;
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const applyCouponCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      return { valid: false, message: 'Enter a coupon code.' };
    }
    const found = coupons.find((c) => c.code.toUpperCase() === clean);
    const result = validateAndApplyCoupon(found, cartTotals.subtotal);
    if (result.valid && found) {
      setAppliedCouponCode(found.code);
    }
    return { valid: result.valid, message: result.message };
  };

  const removeCouponCode = () => {
    setAppliedCouponCode(null);
  };

  const placeOrder: StoreContextValue['placeOrder'] = (input) => {
    if (cart.length === 0) {
      return { ok: false, error: 'Your shopping bag is empty.' };
    }

    const deduction = deductInventoryForOrder(products, cart);
    if (deduction.error) {
      return { ok: false, error: deduction.error };
    }

    const orderItems: OrderItem[] = [];
    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) {
        return { ok: false, error: 'A product in your bag is no longer available.' };
      }
      orderItems.push({
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        brand: prod.brand,
        image: prod.images[0] ?? '',
        size: item.size,
        colorName: item.colorName,
        quantity: item.quantity,
        unitPrice: prod.price,
        subtotal: prod.price * item.quantity,
      });
    }

    const now = new Date();
    const orderId = generateOrderId(orders, now);
    const newOrder: Order = {
      id: orderId,
      customerId: currentCustomer?.id,
      customerName: input.customerName.trim(),
      mobile: input.mobile.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: input.pincode.trim(),
      items: orderItems,
      subtotal: cartTotals.subtotal,
      discountAmount: cartTotals.couponValid ? cartTotals.discountAmount : 0,
      couponCode: cartTotals.couponValid && appliedCoupon ? appliedCoupon.code : undefined,
      deliveryCharge: cartTotals.deliveryCharge,
      totalAmount: cartTotals.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'ONLINE_DEMO' ? 'Paid (Demo Mode)' : 'Pending COD',
      status: 'Pending',
      createdAt: now.toISOString(),
      estimatedDelivery: computeEstimatedDeliveryDate(input.pincode, now),
    };

    setProducts(deduction.updatedProducts);
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return { ok: true, order: newOrder };
  };

  // Demo Customer Auth (Simulated Local Session — Not Production Auth)
  const loginCustomer: StoreContextValue['loginCustomer'] = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const found = customers.find((c) => c.email.toLowerCase() === cleanEmail);
    if (!found || found.passwordHash !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    setCustomerId(found.id);
    showToast(`Welcome back, ${found.name}`);
    return { ok: true };
  };

  const registerCustomer: StoreContextValue['registerCustomer'] = ({
    name,
    email,
    mobile,
    password,
  }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (customers.some((c) => c.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      mobile: mobile.trim(),
      passwordHash: password,
      joinedAt: new Date().toISOString().slice(0, 10),
      addresses: [],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setCustomerId(newCustomer.id);
    showToast(`Demo account created for ${newCustomer.name}`);
    return { ok: true };
  };

  const logoutCustomer = () => {
    setCustomerId(null);
    showToast('Signed out of customer account');
  };

  const updateCustomerProfile: StoreContextValue['updateCustomerProfile'] = ({ name, mobile }) => {
    if (!customerId) return;
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, name: name.trim(), mobile: mobile.trim() } : c))
    );
    showToast('Profile updated');
  };

  const addCustomerAddress: StoreContextValue['addCustomerAddress'] = (addr) => {
    if (!customerId) return;
    const newAddr: CustomerAddress = { ...addr, id: `addr-${Date.now()}` };
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        const base = addr.isDefault
          ? c.addresses.map((a) => ({ ...a, isDefault: false }))
          : c.addresses;
        return { ...c, addresses: [newAddr, ...base] };
      })
    );
    showToast('Address saved');
  };

  const removeCustomerAddress = (addressId: string) => {
    if (!customerId) return;
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, addresses: c.addresses.filter((a) => a.id !== addressId) }
          : c
      )
    );
    showToast('Address removed');
  };

  // Demo Admin Auth (Simulated Demo Console Gate)
  const loginAdmin: StoreContextValue['loginAdmin'] = (email, password) => {
    if (email.trim().toLowerCase() === 'admin@yourbrand.in' && password === 'admin123') {
      setIsAdminAuthenticated(true);
      return { ok: true };
    }
    return { ok: false, error: 'Invalid demo admin credentials.' };
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
  };

  const addProduct: StoreContextValue['addProduct'] = (productInput) => {
    const newProduct: Product = {
      ...productInput,
      id: `p-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Product "${newProduct.name}" added`);
    return newProduct;
  };

  const updateProduct: StoreContextValue['updateProduct'] = (id, updates) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    showToast('Product updated');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
    setWishlist((prev) => prev.filter((wId) => wId !== id));
    showToast('Product deleted');
  };

  const updateProductInventory = (id: string, inventory: SizeInventory) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, inventory } : p)));
    showToast('Size-wise inventory updated');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order ${orderId} marked as ${status}`);
  };

  const addCoupon: StoreContextValue['addCoupon'] = (couponInput) => {
    const newCoupon: Coupon = {
      ...couponInput,
      id: `cp-${Date.now()}`,
      code: couponInput.code.trim().toUpperCase(),
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    showToast(`Coupon ${newCoupon.code} created`);
  };

  const toggleCouponActive = (couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, active: !c.active } : c))
    );
  };

  const deleteCoupon = (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    showToast('Coupon deleted');
  };

  const resetDemoStore = () => {
    setProducts(SEED_PRODUCTS);
    setCart([]);
    setWishlist([]);
    setOrders(SEED_ORDERS);
    setCustomers(SEED_CUSTOMERS);
    setCoupons(SEED_COUPONS);
    setAppliedCouponCode(null);
    showToast('Demo store data restored to defaults');
  };

  const value: StoreContextValue = {
    products,
    cart,
    wishlist,
    orders,
    customers,
    coupons,
    appliedCouponCode,
    appliedCoupon,
    cartTotals,
    currentCustomer,
    isAdminAuthenticated,
    isCartDrawerOpen,
    toastMessage,
    setCartDrawerOpen,
    showToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isInWishlist,
    applyCouponCode,
    removeCouponCode,
    placeOrder,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    updateCustomerProfile,
    addCustomerAddress,
    removeCustomerAddress,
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
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
