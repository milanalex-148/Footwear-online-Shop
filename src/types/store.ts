export type UKSize = 5 | 6 | 7 | 8 | 9 | 10 | 11;

export const UK_SIZES: UKSize[] = [5, 6, 7, 8, 9, 10, 11];

export type SizeInventory = Record<UKSize, number>;

export type ProductCategory =
  | "Men's Footwear"
  | "Women's Footwear"
  | 'Sports Shoes'
  | 'Casual Shoes'
  | "Kids' Footwear"
  | 'Sandals & Slippers';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Men's Footwear",
  "Women's Footwear",
  'Sports Shoes',
  'Casual Shoes',
  "Kids' Footwear",
  'Sandals & Slippers',
];

export type FootwearSubType =
  | 'Running Shoes'
  | 'Walking Shoes'
  | 'Sneakers'
  | 'Formal Shoes'
  | 'Casual Shoes'
  | 'Sandals'
  | 'Slippers';

export type BrandName =
  | 'Nike'
  | 'Adidas'
  | 'Puma'
  | 'New Balance'
  | 'Skechers'
  | 'Reebok'
  | 'YOUR BRAND';

export const BRAND_NAMES: BrandName[] = [
  'Nike',
  'Adidas',
  'Puma',
  'New Balance',
  'Skechers',
  'Reebok',
  'YOUR BRAND',
];

export interface ProductColor {
  name: string;
  hex: string;
  filterClass?: string;
}

export interface ProductSpecs {
  upperMaterial: string;
  soleMaterial: string;
  closure: string;
  weight: string;
  heelDrop: string;
  occasion: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: BrandName;
  category: ProductCategory;
  subType: FootwearSubType;
  audience: 'Men' | 'Women' | 'Kids' | 'Unisex';
  price: number;
  originalPrice: number;
  description: string;
  images: string[];
  colors: ProductColor[];
  inventory: SizeInventory;
  featured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  rating: number;
  reviewCount: number;
  specs: ProductSpecs;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  size: UKSize;
  colorName: string;
  quantity: number;
}

export type CouponType = 'percentage' | 'fixed';

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  expiryDate: string; // YYYY-MM-DD
  active: boolean;
  description: string;
}

export type PaymentMethod = 'COD' | 'ONLINE_DEMO';

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  brand: string;
  image: string;
  size: UKSize;
  colorName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface CustomerAddress {
  id: string;
  label: string;
  fullName: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  mobile: string;
  passwordHash: string; // Demo-only local storage simulation
  joinedAt: string;
  addresses: CustomerAddress[];
}

export interface Order {
  id: string; // e.g., YB-20261206-0001
  customerId?: string;
  customerName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending COD' | 'Paid (Demo Mode)';
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
}

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'bestsellers';

export interface CatalogFilters {
  search: string;
  category: string;
  audience: string;
  brand: string;
  minPrice: number | null;
  maxPrice: number | null;
  size: UKSize | null;
  color: string;
  sortBy: SortOption;
  onlyNewArrivals?: boolean;
}
