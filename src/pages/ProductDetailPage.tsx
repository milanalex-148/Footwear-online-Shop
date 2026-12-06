import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Ruler,
  Truck,
  RefreshCw,
  ShoppingBag,
  Zap,
  Star,
  Check,
  AlertCircle,
  X,
  Plus,
  Minus,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UK_SIZES, UKSize } from '../types/store';
import {
  calculateDiscountPercent,
  checkPincodeDelivery,
  formatINR,
  getStockForSize,
  getTotalStock,
} from '../utils/commerce';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';

const SIZE_GUIDE_ROWS = [
  { uk: 5, us: 6, eu: 39, cm: '24.1' },
  { uk: 6, us: 7, eu: 40, cm: '24.8' },
  { uk: 7, us: 8, eu: 41, cm: '25.7' },
  { uk: 8, us: 9, eu: 42.5, cm: '26.7' },
  { uk: 9, us: 10, eu: 44, cm: '27.6' },
  { uk: 10, us: 11, eu: 45, cm: '28.6' },
  { uk: 11, us: 12, eu: 46, cm: '29.4' },
];

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, cart, addToCart, toggleWishlist, isInWishlist } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<UKSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState<ReturnType<
    typeof checkPincodeDelivery
  > | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedColorIdx(0);
    setSelectedSize(null);
    setQuantity(1);
    setSizeError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#171717]">Product not found</h1>
        <p className="text-sm text-neutral-600 mt-2 mb-6">
          This footwear item may have been removed or updated.
        </p>
        <Link
          to="/catalog"
          className="inline-block px-6 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const totalStock = getTotalStock(product.inventory);
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const inWishlist = isInWishlist(product.id);

  const sizeStock = getStockForSize(product, selectedSize);
  const qtyInCartForSelectedSize =
    selectedSize === null
      ? 0
      : cart
          .filter((item) => item.productId === product.id && item.size === selectedSize)
          .reduce((sum, item) => sum + item.quantity, 0);
  const maxAddableForSelectedSize = Math.max(0, sizeStock - qtyInCartForSelectedSize);

  const gallerySlides = [
    {
      label: 'Studio Profile',
      type: 'photo' as const,
      src: product.images[0],
      extraClass: '',
    },
    {
      label: 'Upper & Sole Detail',
      type: 'photo' as const,
      src: product.images[0],
      extraClass: 'scale-125 object-center',
    },
    {
      label: 'Alternate Angle',
      type: 'photo' as const,
      src: product.images[1] ?? product.images[0],
      extraClass: '',
    },
    {
      label: 'Technical Spec',
      type: 'blueprint' as const,
      src: '',
      extraClass: '',
    },
  ];

  const handleSizeClick = (size: UKSize) => {
    setSelectedSize(size);
    setSizeError(null);
    const stock = getStockForSize(product, size);
    const inBag = cart
      .filter((item) => item.productId === product.id && item.size === size)
      .reduce((sum, item) => sum + item.quantity, 0);
    const maxAvail = Math.max(1, stock - inBag);
    if (quantity > maxAvail) {
      setQuantity(maxAvail);
    }
  };

  const handleAddToCart = (buyNow = false) => {
    if (selectedSize === null) {
      setSizeError('Please select a UK shoe size before adding to your bag.');
      return;
    }
    const res = addToCart(
      product.id,
      selectedSize,
      activeColor?.name ?? 'Default',
      quantity,
      !buyNow
    );
    if (!res.ok) {
      setSizeError(res.error ?? 'Unable to add selected quantity.');
      return;
    }
    setSizeError(null);
    if (buyNow) {
      navigate('/checkout');
    }
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeResult(checkPincodeDelivery(pincode));
  };

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-neutral-500 mb-8">
          <Link to="/" className="hover:text-[#171717]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/catalog" className="hover:text-[#171717]">
            Catalogue
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to={`/catalog?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#171717]"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#171717] font-medium truncate">{product.name}</span>
        </nav>

        {/* Contiguous PDP Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Product Image Gallery */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div className="aspect-[4/3] bg-[#F5F5F5] border border-neutral-200 overflow-hidden relative">
              {gallerySlides[activeImageIdx]?.type === 'blueprint' ? (
                <div className="w-full h-full flex flex-col justify-between p-8 sm:p-12 bg-[#F5F5F5]">
                  <div className="flex items-center justify-between text-xs font-mono-tabular text-neutral-500">
                    <span>SKU: {product.sku}</span>
                    <span>ANATOMICAL FIT PROFILE</span>
                  </div>
                  <svg
                    viewBox="0 0 420 180"
                    className="w-full max-w-md mx-auto stroke-[#171717] fill-none"
                    strokeWidth="2"
                  >
                    <path d="M40 132 C55 95, 110 88, 165 44 L212 68 C265 92, 325 94, 382 115 C388 128, 380 142, 360 142 L55 142 C42 142, 36 138, 40 132 Z" />
                    <path d="M45 124 L376 124" strokeDasharray="4 4" stroke="#F36B35" />
                    <line x1="85" y1="142" x2="85" y2="162" stroke="#737373" strokeWidth="1" />
                    <line x1="335" y1="142" x2="335" y2="162" stroke="#737373" strokeWidth="1" />
                    <line x1="85" y1="158" x2="335" y2="158" stroke="#737373" strokeWidth="1" />
                  </svg>
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-neutral-300 text-xs">
                    <div>
                      <span className="text-neutral-500 block">Weight</span>
                      <span className="font-semibold text-[#171717] font-mono-tabular">
                        {product.specs.weight}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Heel Drop</span>
                      <span className="font-semibold text-[#171717] font-mono-tabular">
                        {product.specs.heelDrop}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Upper</span>
                      <span className="font-semibold text-[#171717] truncate block">
                        {product.specs.upperMaterial}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <ProductImage
                  src={gallerySlides[activeImageIdx].src}
                  alt={`${product.brand} ${product.name} — ${gallerySlides[activeImageIdx].label}`}
                  className={`w-full h-full object-cover transition-transform duration-300 ${gallerySlides[activeImageIdx].extraClass}`}
                  filterClass={activeColor?.filterClass}
                />
              )}
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-3">
              {gallerySlides.map((slide, idx) => (
                <button
                  key={slide.label}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[4/3] bg-[#F5F5F5] border overflow-hidden text-left transition-colors ${
                    activeImageIdx === idx
                      ? 'border-[#171717] ring-1 ring-[#171717]'
                      : 'border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {slide.type === 'blueprint' ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-[11px] font-medium text-neutral-700">
                      <Ruler className="w-4 h-4 mb-1 text-[#F36B35]" />
                      <span>Tech Spec</span>
                    </div>
                  ) : (
                    <ProductImage
                      src={slide.src}
                      alt={slide.label}
                      className={`w-full h-full object-cover ${slide.extraClass}`}
                      filterClass={activeColor?.filterClass}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                <span className="font-semibold uppercase tracking-widest text-neutral-600">
                  {product.brand} · {product.subType}
                </span>
                <span className="inline-flex items-center gap-1 text-[#171717] font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#F36B35] text-[#F36B35]" />
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171717] mt-2">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 mt-4 tabular-nums">
                <span className="font-display text-2xl font-bold text-[#171717]">
                  {formatINR(product.price)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-base text-neutral-400 line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="text-sm font-semibold text-[#F36B35]">
                      Save {discount}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-neutral-500 mt-1">Inclusive of all taxes · SKU {product.sku}</p>
            </div>

            <p className="text-sm text-neutral-700 leading-relaxed">{product.description}</p>

            {/* Colour Selector */}
            <div className="pt-4 border-t border-neutral-200">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold uppercase tracking-wider text-[#171717]">
                  Colour: <span className="font-normal text-neutral-600">{activeColor?.name}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select colour ${color.name}`}
                    className={`inline-flex items-center gap-2 px-3 py-2 border text-xs font-medium transition-colors ${
                      selectedColorIdx === idx
                        ? 'border-[#171717] bg-[#F5F5F5] text-[#171717]'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 border border-black/20 shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            {/* UK Size Selector (5–11) */}
            <div className="pt-4 border-t border-neutral-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                  Select UK Size
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F36B35] hover:underline"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" data-testid="pdp-size-grid">
                {UK_SIZES.map((size) => {
                  const stock = getStockForSize(product, size);
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={stock <= 0}
                      onClick={() => handleSizeClick(size)}
                      aria-label={`UK Size ${size}${stock <= 0 ? ' (Out of stock)' : ''}`}
                      className={`py-2.5 text-sm font-semibold tabular-nums border transition-colors ${
                        stock <= 0
                          ? 'border-neutral-200 bg-neutral-100 text-neutral-300 line-through cursor-not-allowed'
                          : isSelected
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-neutral-300 bg-white text-[#171717] hover:border-[#171717]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {/* Live Stock Feedback for Selected Size */}
              <div className="mt-2.5 min-h-[20px]">
                {selectedSize !== null ? (
                  <p className="text-xs font-medium tabular-nums">
                    {sizeStock <= 0 ? (
                      <span className="text-red-600">UK {selectedSize} is currently out of stock.</span>
                    ) : sizeStock <= 3 ? (
                      <span className="text-[#F36B35]">
                        Low stock: Only {sizeStock} pair{sizeStock === 1 ? '' : 's'} left in UK{' '}
                        {selectedSize}
                        {qtyInCartForSelectedSize > 0
                          ? ` (${qtyInCartForSelectedSize} in your bag)`
                          : ''}
                      </span>
                    ) : (
                      <span className="text-emerald-700 inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        In Stock: {sizeStock} pairs available in UK {selectedSize}
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="text-xs text-neutral-500 tabular-nums">
                    {totalStock > 0
                      ? `${totalStock} total pairs available across in-stock UK sizes.`
                      : 'Currently out of stock across all sizes.'}
                  </p>
                )}
              </div>

              {sizeError && (
                <div
                  role="alert"
                  className="mt-2 p-2.5 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{sizeError}</span>
                </div>
              )}
            </div>

            {/* Quantity & Primary Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-neutral-300">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-neutral-600 hover:text-[#171717]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span
                    data-testid="pdp-quantity"
                    className="px-4 text-sm font-semibold tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={
                      selectedSize !== null && quantity >= Math.max(1, maxAddableForSelectedSize)
                    }
                    onClick={() =>
                      setQuantity((q) =>
                        selectedSize !== null
                          ? Math.min(Math.max(1, maxAddableForSelectedSize), q + 1)
                          : q + 1
                      )
                    }
                    className="p-2.5 text-neutral-600 hover:text-[#171717] disabled:text-neutral-300"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={totalStock <= 0}
                  onClick={() => handleAddToCart(false)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] disabled:bg-neutral-300 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  disabled={totalStock <= 0}
                  onClick={() => handleAddToCart(true)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#F36B35] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#d95a28] disabled:bg-neutral-300 transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`w-full inline-flex items-center justify-center gap-2 py-3 px-6 border text-xs font-semibold uppercase tracking-widest transition-colors ${
                  inWishlist
                    ? 'border-[#F36B35] text-[#F36B35] bg-[#F36B35]/5'
                    : 'border-neutral-300 text-[#171717] hover:border-[#171717]'
                }`}
              >
                <Heart className={`w-4 h-4 ${inWishlist ? 'fill-[#F36B35]' : ''}`} />
                {inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            {/* Delivery PIN Code Checker */}
            <div className="p-4 bg-[#F5F5F5] border border-neutral-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#171717]">
                <Truck className="w-4 h-4 text-[#F36B35]" />
                <span>Check Delivery Availability</span>
              </div>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <label htmlFor="pdp-pincode" className="sr-only">
                  Enter 6-digit PIN code
                </label>
                <input
                  id="pdp-pincode"
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter PIN code (e.g. 400001)"
                  className="flex-1 px-3 py-2 bg-white border border-neutral-300 text-xs font-mono-tabular focus:outline-none focus:border-[#171717]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
                >
                  Check
                </button>
              </form>
              {pincodeResult && (
                <div
                  className={`text-xs ${
                    pincodeResult.serviceable ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  <p className="font-medium">{pincodeResult.message}</p>
                  {pincodeResult.serviceable && (
                    <p className="text-neutral-600 mt-0.5">
                      Estimated arrival: <strong>{pincodeResult.estimatedDays}</strong> · Cash on
                      Delivery available
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Specifications & Return Policy */}
            <div className="pt-4 border-t border-neutral-200 space-y-5">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-3">
                  Product Specifications
                </h2>
                <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                  <dt className="text-neutral-500">Upper Material</dt>
                  <dd className="font-medium text-[#171717]">{product.specs.upperMaterial}</dd>
                  <dt className="text-neutral-500">Sole Construction</dt>
                  <dd className="font-medium text-[#171717]">{product.specs.soleMaterial}</dd>
                  <dt className="text-neutral-500">Closure</dt>
                  <dd className="font-medium text-[#171717]">{product.specs.closure}</dd>
                  <dt className="text-neutral-500">Weight / Heel Drop</dt>
                  <dd className="font-medium text-[#171717] tabular-nums">
                    {product.specs.weight} · {product.specs.heelDrop}
                  </dd>
                  <dt className="text-neutral-500">Occasion</dt>
                  <dd className="font-medium text-[#171717]">{product.specs.occasion}</dd>
                </dl>
              </div>

              <div className="pt-4 border-t border-neutral-200 flex items-start gap-3 text-xs text-neutral-600">
                <RefreshCw className="w-4 h-4 text-[#F36B35] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#171717]">15-Day Free Exchange &amp; Returns:</strong>{' '}
                  Unworn pairs with original box and tags qualify for free doorstep pickup.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-neutral-200">
            <h2 className="font-display text-2xl font-bold text-[#171717] mb-8">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            className="bg-white max-w-lg w-full p-6 shadow-2xl border border-neutral-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h2 id="size-guide-title" className="font-display text-lg font-bold text-[#171717]">
                YOUR BRAND Footwear Size Guide
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="p-1.5 text-neutral-500 hover:text-[#171717]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-neutral-600 mt-3 mb-4">
              Measure your foot length from heel to longest toe in centimetres. If between sizes,
              choose the next UK size up for running shoes.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono-tabular">
                <thead>
                  <tr className="border-b border-neutral-300 bg-[#F5F5F5]">
                    <th className="py-2.5 px-3 font-semibold">UK / India</th>
                    <th className="py-2.5 px-3 font-semibold">US Men</th>
                    <th className="py-2.5 px-3 font-semibold">EU</th>
                    <th className="py-2.5 px-3 font-semibold">Foot Length (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {SIZE_GUIDE_ROWS.map((row) => (
                    <tr key={row.uk}>
                      <td className="py-2 px-3 font-semibold">UK {row.uk}</td>
                      <td className="py-2 px-3">{row.us}</td>
                      <td className="py-2 px-3">{row.eu}</td>
                      <td className="py-2 px-3">{row.cm} cm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="px-5 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
