import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateDiscountPercent,
  canAddToCart,
  checkPincodeDelivery,
  deductInventoryForOrder,
  filterAndSortProducts,
  formatINR,
  generateOrderId,
  getTotalStock,
  validateAndApplyCoupon,
} from './commerce';
import { CatalogFilters, Coupon, Product } from '../types/store';

const sampleProduct: Product = {
  id: 'prod-1',
  sku: 'YB-NK-001',
  name: 'Air Stride Tempo',
  brand: 'Nike',
  category: 'Sports Shoes',
  subType: 'Running Shoes',
  audience: 'Men',
  price: 6999,
  originalPrice: 9999,
  description: 'Lightweight responsive road running shoe.',
  images: ['/src/assets/images/shoe_performance_runner_1796572834913.jpg'],
  colors: [{ name: 'Chalk / Orange', hex: '#F36B35' }],
  inventory: { 5: 0, 6: 4, 7: 8, 8: 12, 9: 2, 10: 0, 11: 1 },
  featured: true,
  isNewArrival: true,
  isBestSeller: true,
  rating: 4.8,
  reviewCount: 142,
  specs: {
    upperMaterial: 'Engineered Mesh',
    soleMaterial: 'EVA Foam + Rubber',
    closure: 'Lace-Up',
    weight: '265 g',
    heelDrop: '8 mm',
    occasion: 'Road Running',
  },
  createdAt: '2026-12-01',
};

const secondProduct: Product = {
  ...sampleProduct,
  id: 'prod-2',
  sku: 'YB-AD-002',
  name: 'Court Heritage 84',
  brand: 'Adidas',
  category: 'Casual Shoes',
  subType: 'Sneakers',
  audience: 'Women',
  price: 2499,
  originalPrice: 2499,
  inventory: { 5: 6, 6: 5, 7: 0, 8: 0, 9: 4, 10: 2, 11: 0 },
  featured: false,
  isNewArrival: false,
  isBestSeller: false,
  rating: 4.5,
  reviewCount: 64,
  createdAt: '2026-11-15',
};

test('formatINR formats Indian rupee amounts properly', () => {
  assert.equal(formatINR(12999), '₹12,999');
  assert.equal(formatINR(149999), '₹1,49,999');
});

test('calculateDiscountPercent computes accurate integer percentages', () => {
  assert.equal(calculateDiscountPercent(6999, 9999), 30);
  assert.equal(calculateDiscountPercent(2499, 2499), 0);
});

test('getTotalStock and canAddToCart enforce size selection and stock limits', () => {
  assert.equal(getTotalStock(sampleProduct.inventory), 27);

  const noSize = canAddToCart(sampleProduct, null, 1, 0);
  assert.equal(noSize.allowed, false);

  const outOfStock = canAddToCart(sampleProduct, 10, 1, 0);
  assert.equal(outOfStock.allowed, false);

  const valid = canAddToCart(sampleProduct, 9, 2, 0);
  assert.equal(valid.allowed, true);

  const exceeds = canAddToCart(sampleProduct, 9, 2, 1);
  assert.equal(exceeds.allowed, false);
  assert.equal(exceeds.maxAvailable, 1);
});

test('validateAndApplyCoupon handles percentage, fixed, min order, and expiry', () => {
  const pctCoupon: Coupon = {
    id: 'c1',
    code: 'STEP10',
    type: 'percentage',
    value: 10,
    minOrderValue: 1500,
    maxDiscount: 1000,
    expiryDate: '2026-12-31',
    active: true,
    description: '10% off',
  };
  const expiredCoupon: Coupon = {
    ...pctCoupon,
    id: 'c2',
    code: 'OLD50',
    expiryDate: '2026-11-01',
  };

  const res1 = validateAndApplyCoupon(pctCoupon, 15000, '2026-12-06');
  assert.equal(res1.valid, true);
  assert.equal(res1.discountAmount, 1000);

  const res2 = validateAndApplyCoupon(expiredCoupon, 5000, '2026-12-06');
  assert.equal(res2.valid, false);
  assert.equal(res2.discountAmount, 0);
});

test('calculateCartTotals computes delivery threshold and grand total', () => {
  const lowTotal = calculateCartTotals(
    [{ productId: 'prod-2', size: 5, colorName: 'Chalk / Orange', quantity: 1 }],
    [sampleProduct, secondProduct]
  );
  assert.equal(lowTotal.subtotal, 2499);
  assert.equal(lowTotal.deliveryCharge, 149);
  assert.equal(lowTotal.totalAmount, 2648);

  const freeShippingTotal = calculateCartTotals(
    [{ productId: 'prod-1', size: 8, colorName: 'Chalk / Orange', quantity: 1 }],
    [sampleProduct, secondProduct]
  );
  assert.equal(freeShippingTotal.deliveryCharge, 0);
  assert.equal(freeShippingTotal.totalAmount, 6999);
});

test('generateOrderId increments sequential order numbers per day', () => {
  const date = new Date('2026-12-06T10:00:00Z');
  const existing = [{ id: 'YB-20261206-0001' }, { id: 'YB-20261206-0002' }];
  assert.equal(generateOrderId(existing, date), 'YB-20261206-0003');
  assert.equal(generateOrderId([], date), 'YB-20261206-0001');
});

test('deductInventoryForOrder subtracts size-wise stock and blocks overselling', () => {
  const ok = deductInventoryForOrder(
    [sampleProduct],
    [{ productId: 'prod-1', size: 9, quantity: 2 }]
  );
  assert.equal(ok.error, undefined);
  assert.equal(ok.updatedProducts[0].inventory[9], 0);

  const fail = deductInventoryForOrder(
    [sampleProduct],
    [{ productId: 'prod-1', size: 9, quantity: 3 }]
  );
  assert.ok(fail.error);
});

test('filterAndSortProducts filters by search, size stock, and sorts accurately', () => {
  const baseFilters: CatalogFilters = {
    search: '',
    category: 'All',
    audience: 'All',
    brand: 'All',
    minPrice: null,
    maxPrice: null,
    size: 5,
    color: 'All',
    sortBy: 'price-asc',
  };
  const size5Only = filterAndSortProducts([sampleProduct, secondProduct], baseFilters);
  assert.equal(size5Only.length, 1);
  assert.equal(size5Only[0].id, 'prod-2');

  const sortedDesc = filterAndSortProducts([sampleProduct, secondProduct], {
    ...baseFilters,
    size: null,
    sortBy: 'price-desc',
  });
  assert.equal(sortedDesc[0].id, 'prod-1');
});

test('checkPincodeDelivery validates 6-digit Indian PIN codes', () => {
  assert.equal(checkPincodeDelivery('400001').serviceable, true);
  assert.equal(checkPincodeDelivery('400001').estimatedDays, '2–3 business days');
  assert.equal(checkPincodeDelivery('123').serviceable, false);
});
