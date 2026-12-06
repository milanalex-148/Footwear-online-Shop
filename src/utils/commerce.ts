import {
  CartItem,
  CatalogFilters,
  Coupon,
  Order,
  Product,
  SizeInventory,
  UK_SIZES,
  UKSize,
} from '../types/store';

export const FREE_DELIVERY_THRESHOLD = 2999;
export const STANDARD_DELIVERY_CHARGE = 149;

export function formatINR(amount: number): string {
  const safeAmount = Math.round(Number.isFinite(amount) ? amount : 0);
  return '₹' + safeAmount.toLocaleString('en-IN');
}

export function calculateDiscountPercent(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getTotalStock(inventory: SizeInventory): number {
  return UK_SIZES.reduce((sum, size) => sum + Math.max(0, inventory[size] ?? 0), 0);
}

export function getStockForSize(product: Product | undefined, size: UKSize | null): number {
  if (!product || size === null) return 0;
  return Math.max(0, product.inventory[size] ?? 0);
}

export function getAvailableSizes(product: Product): UKSize[] {
  return UK_SIZES.filter((size) => (product.inventory[size] ?? 0) > 0);
}

export function canAddToCart(
  product: Product | undefined,
  size: UKSize | null,
  requestedQty: number,
  currentCartQty: number
): { allowed: boolean; maxAvailable: number; reason?: string } {
  if (!product) {
    return { allowed: false, maxAvailable: 0, reason: 'Product not found.' };
  }
  if (size === null) {
    return { allowed: false, maxAvailable: 0, reason: 'Please select a UK shoe size first.' };
  }
  const availableStock = getStockForSize(product, size);
  if (availableStock <= 0) {
    return { allowed: false, maxAvailable: 0, reason: `UK ${size} is currently out of stock.` };
  }
  if (requestedQty <= 0) {
    return { allowed: false, maxAvailable: availableStock, reason: 'Quantity must be at least 1.' };
  }
  const remaining = availableStock - currentCartQty;
  if (requestedQty > remaining) {
    return {
      allowed: false,
      maxAvailable: Math.max(0, remaining),
      reason:
        remaining > 0
          ? `Only ${remaining} more pair${remaining === 1 ? '' : 's'} available in UK ${size}.`
          : `Maximum available stock (${availableStock}) for UK ${size} is already in your bag.`,
    };
  }
  return { allowed: true, maxAvailable: remaining };
}

export interface CouponValidationResult {
  valid: boolean;
  discountAmount: number;
  message: string;
}

export function validateAndApplyCoupon(
  coupon: Coupon | undefined,
  subtotal: number,
  referenceDateIso: string = new Date().toISOString().slice(0, 10)
): CouponValidationResult {
  if (!coupon) {
    return { valid: false, discountAmount: 0, message: 'Invalid coupon code.' };
  }
  if (!coupon.active) {
    return { valid: false, discountAmount: 0, message: 'This coupon is currently inactive.' };
  }
  if (coupon.expiryDate < referenceDateIso) {
    return { valid: false, discountAmount: 0, message: `Coupon ${coupon.code} has expired.` };
  }
  if (subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Minimum order of ${formatINR(coupon.minOrderValue)} required for ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = Math.round(coupon.value);
  }

  discount = Math.min(discount, subtotal);
  return {
    valid: true,
    discountAmount: discount,
    message: `Coupon ${coupon.code} applied — you saved ${formatINR(discount)}!`,
  };
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  freeDeliveryRemaining: number;
  couponFeedback?: string;
  couponValid: boolean;
}

export function calculateCartTotals(
  items: CartItem[],
  products: Product[],
  appliedCoupon?: Coupon,
  referenceDateIso: string = new Date().toISOString().slice(0, 10)
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const qty = Math.max(0, item.quantity);
    itemCount += qty;
    subtotal += product.price * qty;
  }

  if (itemCount === 0 || subtotal === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      discountAmount: 0,
      deliveryCharge: 0,
      totalAmount: 0,
      freeDeliveryRemaining: FREE_DELIVERY_THRESHOLD,
      couponValid: false,
    };
  }

  let discountAmount = 0;
  let couponFeedback: string | undefined;
  let couponValid = false;

  if (appliedCoupon) {
    const res = validateAndApplyCoupon(appliedCoupon, subtotal, referenceDateIso);
    couponValid = res.valid;
    discountAmount = res.discountAmount;
    couponFeedback = res.message;
  }

  const netSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryCharge = netSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
  const totalAmount = netSubtotal + deliveryCharge;
  const freeDeliveryRemaining = Math.max(0, FREE_DELIVERY_THRESHOLD - netSubtotal);

  return {
    itemCount,
    subtotal,
    discountAmount,
    deliveryCharge,
    totalAmount,
    freeDeliveryRemaining,
    couponFeedback,
    couponValid,
  };
}

export function generateOrderId(
  existingOrders: Pick<Order, 'id'>[],
  date: Date = new Date()
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const datePart = `${year}${month}${day}`;
  const prefix = `YB-${datePart}-`;

  let maxSeq = 0;
  for (const order of existingOrders) {
    if (order.id.startsWith(prefix)) {
      const suffix = order.id.slice(prefix.length);
      const parsed = parseInt(suffix, 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(4, '0');
  return `${prefix}${nextSeq}`;
}

export function deductInventoryForOrder(
  products: Product[],
  items: Pick<CartItem, 'productId' | 'size' | 'quantity'>[]
): { updatedProducts: Product[]; error?: string } {
  const cloned = products.map((p) => ({
    ...p,
    inventory: { ...p.inventory },
  }));

  for (const item of items) {
    const target = cloned.find((p) => p.id === item.productId);
    if (!target) {
      return { updatedProducts: products, error: `Product ${item.productId} no longer exists.` };
    }
    const available = target.inventory[item.size] ?? 0;
    if (item.quantity > available) {
      return {
        updatedProducts: products,
        error: `Insufficient stock for ${target.name} (UK ${item.size}). Available: ${available}, requested: ${item.quantity}.`,
      };
    }
    target.inventory[item.size] = available - item.quantity;
  }

  return { updatedProducts: cloned };
}

export function filterAndSortProducts(products: Product[], filters: CatalogFilters): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (query) {
      const haystack = [
        product.name,
        product.brand,
        product.category,
        product.subType,
        product.audience,
        product.description,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (filters.category && filters.category !== 'All') {
      if (product.category !== filters.category) return false;
    }

    if (filters.audience && filters.audience !== 'All') {
      if (
        filters.audience === 'Men' &&
        product.audience !== 'Men' &&
        product.audience !== 'Unisex'
      ) {
        return false;
      }
      if (
        filters.audience === 'Women' &&
        product.audience !== 'Women' &&
        product.audience !== 'Unisex'
      ) {
        return false;
      }
      if (filters.audience === 'Kids' && product.audience !== 'Kids') {
        return false;
      }
    }

    if (filters.brand && filters.brand !== 'All') {
      if (product.brand !== filters.brand) return false;
    }

    if (filters.minPrice !== null && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (filters.size !== null) {
      if ((product.inventory[filters.size] ?? 0) <= 0) return false;
    }

    if (filters.color && filters.color !== 'All') {
      const targetColor = filters.color.toLowerCase();
      const hasColor = product.colors.some((c) => c.name.toLowerCase().includes(targetColor));
      if (!hasColor) return false;
    }

    if (filters.onlyNewArrivals && !product.isNewArrival) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      sorted.sort((a, b) => {
        if (a.isNewArrival !== b.isNewArrival) return a.isNewArrival ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
      break;
    case 'bestsellers':
      sorted.sort((a, b) => {
        if (a.isBestSeller !== b.isBestSeller) return a.isBestSeller ? -1 : 1;
        return b.reviewCount - a.reviewCount;
      });
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.rating - a.rating;
      });
      break;
  }

  return sorted;
}

export interface PincodeCheckResult {
  serviceable: boolean;
  message: string;
  estimatedDays: string;
  codAvailable: boolean;
}

export function checkPincodeDelivery(pincode: string): PincodeCheckResult {
  const clean = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return {
      serviceable: false,
      message: 'Enter a valid 6-digit Indian PIN code (e.g. 400001).',
      estimatedDays: '',
      codAvailable: false,
    };
  }

  const metroPrefixes = ['11', '40', '56', '60', '70', '50', '41', '38'];
  const prefix = clean.slice(0, 2);
  if (metroPrefixes.includes(prefix)) {
    return {
      serviceable: true,
      message: `Express delivery available to ${clean}.`,
      estimatedDays: '2–3 business days',
      codAvailable: true,
    };
  }

  return {
    serviceable: true,
    message: `Standard delivery available to ${clean}.`,
    estimatedDays: '4–6 business days',
    codAvailable: true,
  };
}

export function computeEstimatedDeliveryDate(pincode: string, fromDate: Date = new Date()): string {
  const check = checkPincodeDelivery(pincode);
  const daysToAdd = check.estimatedDays.includes('2–3') ? 3 : 5;
  const target = new Date(fromDate);
  target.setDate(target.getDate() + daysToAdd);
  return target.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
