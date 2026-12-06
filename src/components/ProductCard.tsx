import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { Product, UK_SIZES, UKSize } from '../types/store';
import { useStore } from '../context/StoreContext';
import {
  calculateDiscountPercent,
  formatINR,
  getAvailableSizes,
  getTotalStock,
} from '../utils/commerce';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, layout = 'grid' }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [justAddedSize, setJustAddedSize] = useState<UKSize | null>(null);

  const inWishlist = isInWishlist(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const availableSizes = getAvailableSizes(product);
  const totalStock = getTotalStock(product.inventory);
  const defaultColor = product.colors[0]?.name ?? 'Default';

  const handleQuickSizeSelect = (size: UKSize) => {
    const res = addToCart(product.id, size, defaultColor, 1, true);
    if (res.ok) {
      setJustAddedSize(size);
      setQuickAddOpen(false);
      window.setTimeout(() => setJustAddedSize(null), 1600);
    }
  };

  if (layout === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row border border-neutral-200 bg-white transition-transform duration-200 hover:-translate-y-0.5">
        <Link
          to={`/product/${product.id}`}
          className="relative sm:w-64 shrink-0 aspect-[4/3] bg-[#F5F5F5] overflow-hidden block"
        >
          <ProductImage
            src={product.images[0]}
            alt={`${product.brand} ${product.name}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            filterClass={product.colors[0]?.filterClass}
          />
        </Link>

        <div className="flex flex-1 flex-col justify-between p-5 gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1">
                <span className="font-medium uppercase tracking-wider text-neutral-600">
                  {product.brand}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.isNewArrival && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F36B35] font-semibold">New Arrival</span>
                  </>
                )}
              </div>
              <Link
                to={`/product/${product.id}`}
                className="font-display text-lg font-semibold text-[#171717] hover:text-[#F36B35] transition-colors"
              >
                {product.name}
              </Link>
              <p className="text-sm text-neutral-600 mt-1.5 line-clamp-2 max-w-xl">
                {product.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                inWishlist
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              className={`p-2.5 border transition-colors shrink-0 ${
                inWishlist
                  ? 'border-[#F36B35] text-[#F36B35] bg-[#F36B35]/5'
                  : 'border-neutral-200 text-neutral-600 hover:border-[#171717] hover:text-[#171717]'
              }`}
            >
              <Heart className={`w-4 h-4 ${inWishlist ? 'fill-[#F36B35]' : ''}`} />
            </button>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-neutral-100">
            <div>
              <div className="flex items-baseline gap-2.5 tabular-nums">
                <span className="text-lg font-bold text-[#171717]">
                  {formatINR(product.price)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-sm text-neutral-400 line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-[#F36B35]">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-neutral-500 mt-1 tabular-nums">
                {totalStock > 0
                  ? `UK Sizes: ${availableSizes.join(', ')}`
                  : 'Currently Out of Stock'}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {quickAddOpen ? (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-xs text-neutral-500 mr-1">UK:</span>
                  {UK_SIZES.map((size) => {
                    const stock = product.inventory[size] ?? 0;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={stock <= 0}
                        onClick={() => handleQuickSizeSelect(size)}
                        aria-label={`Quick add ${product.name} UK size ${size}`}
                        className={`px-2.5 py-1.5 text-xs font-medium tabular-nums border transition-colors ${
                          stock > 0
                            ? 'border-neutral-300 bg-white text-[#171717] hover:border-[#171717] hover:bg-[#171717] hover:text-white'
                            : 'border-neutral-200 bg-neutral-100 text-neutral-300 line-through cursor-not-allowed'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setQuickAddOpen(false)}
                    className="px-2 py-1.5 text-xs text-neutral-500 hover:text-[#171717]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={totalStock <= 0}
                  onClick={() => setQuickAddOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#171717] text-white hover:bg-[#F36B35] disabled:bg-neutral-200 disabled:text-neutral-500 transition-colors whitespace-nowrap shrink-0"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {totalStock <= 0 ? 'Sold Out' : 'Quick Add'}
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-white border border-neutral-200/80 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm">
      <div className="relative aspect-[4/3] bg-[#F5F5F5] overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ProductImage
            src={product.images[0]}
            alt={`${product.brand} ${product.name}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            filterClass={product.colors[0]?.filterClass}
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            inWishlist
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white/95 border transition-colors ${
            inWishlist
              ? 'border-[#F36B35] text-[#F36B35]'
              : 'border-neutral-200 text-neutral-700 hover:border-[#171717] hover:text-[#171717]'
          }`}
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-[#F36B35]' : ''}`} />
        </button>

        {quickAddOpen && (
          <div className="absolute inset-x-0 bottom-0 bg-white/95 backdrop-blur-xs border-t border-neutral-200 p-3 z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#171717]">
                Select UK Size
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                className="text-[11px] text-neutral-500 hover:text-[#171717]"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {UK_SIZES.map((size) => {
                const stock = product.inventory[size] ?? 0;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={stock <= 0}
                    onClick={() => handleQuickSizeSelect(size)}
                    aria-label={`Quick add ${product.name} UK size ${size}`}
                    className={`py-1.5 text-xs font-medium tabular-nums border transition-colors ${
                      stock > 0
                        ? 'border-neutral-300 bg-white text-[#171717] hover:border-[#171717] hover:bg-[#171717] hover:text-white'
                        : 'border-neutral-200 bg-neutral-100 text-neutral-300 line-through cursor-not-allowed'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 mb-1">
            <span className="font-medium uppercase tracking-wider text-neutral-600 truncate">
              {product.brand} · {product.subType}
            </span>
            {discount > 0 && (
              <span className="font-semibold text-[#F36B35] whitespace-nowrap shrink-0 tabular-nums">
                -{discount}%
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.id}`}
            className="block font-display text-base font-semibold text-[#171717] hover:text-[#F36B35] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
            <span className="text-[15px] font-bold text-[#171717]">
              {formatINR(product.price)}
            </span>
            {discount > 0 && (
              <span className="text-xs text-neutral-400 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        <div className="pt-2.5 border-t border-neutral-100 flex items-center justify-between gap-2">
          <span className="text-xs text-neutral-500 truncate tabular-nums">
            {totalStock > 0
              ? `UK ${availableSizes[0]}–${availableSizes[availableSizes.length - 1]}`
              : 'Out of stock'}
          </span>

          <button
            type="button"
            disabled={totalStock <= 0}
            onClick={() => setQuickAddOpen((prev) => !prev)}
            aria-label={`Quick add ${product.name}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#171717] text-white hover:bg-[#F36B35] disabled:bg-neutral-200 disabled:text-neutral-500 transition-colors whitespace-nowrap shrink-0"
          >
            {justAddedSize !== null ? (
              <>
                <Check className="w-3.5 h-3.5" />
                UK {justAddedSize} Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                {totalStock <= 0 ? 'Sold Out' : 'Quick Add'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
