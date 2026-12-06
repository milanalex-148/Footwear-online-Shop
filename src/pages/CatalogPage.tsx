import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BRAND_NAMES,
  CatalogFilters,
  PRODUCT_CATEGORIES,
  SortOption,
  UK_SIZES,
  UKSize,
} from '../types/store';
import { filterAndSortProducts, formatINR } from '../utils/commerce';
import { ProductCard } from '../components/ProductCard';

const COLOR_OPTIONS = [
  'All',
  'White',
  'Black',
  'Orange',
  'Grey',
  'Brown',
  'Taupe',
  'Sand',
  'Blue',
];

const PRICE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: 'All Prices', min: null, max: null },
  { label: 'Under ₹3,000', min: null, max: 2999 },
  { label: '₹3,000 – ₹6,000', min: 3000, max: 6000 },
  { label: '₹6,000 – ₹10,000', min: 6000, max: 10000 },
  { label: 'Above ₹10,000', min: 10001, max: null },
];

export const CatalogPage: React.FC = () => {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<CatalogFilters>(() => ({
    search: searchParams.get('q') ?? '',
    category: searchParams.get('category') ?? 'All',
    audience: searchParams.get('audience') ?? 'All',
    brand: searchParams.get('brand') ?? 'All',
    minPrice: null,
    maxPrice: null,
    size: null,
    color: 'All',
    sortBy: (searchParams.get('sort') as SortOption) || 'featured',
    onlyNewArrivals: searchParams.get('new') === '1',
  }));

  // Sync URL query params when user clicks navbar links while already on /catalog
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get('q') ?? '',
      category: searchParams.get('category') ?? 'All',
      audience: searchParams.get('audience') ?? 'All',
      brand: searchParams.get('brand') ?? 'All',
      sortBy: (searchParams.get('sort') as SortOption) || prev.sortBy || 'featured',
      onlyNewArrivals: searchParams.get('new') === '1',
    }));
  }, [searchParams]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  const clearAllFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      audience: 'All',
      brand: 'All',
      minPrice: null,
      maxPrice: null,
      size: null,
      color: 'All',
      sortBy: 'featured',
      onlyNewArrivals: false,
    });
    setSearchParams({});
  };

  const activeFilterCount = [
    filters.category !== 'All',
    filters.audience !== 'All',
    filters.brand !== 'All',
    filters.minPrice !== null || filters.maxPrice !== null,
    filters.size !== null,
    filters.color !== 'All',
    Boolean(filters.onlyNewArrivals),
    Boolean(filters.search.trim()),
  ].filter(Boolean).length;

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Audience */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-3">
          Shop For
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {['All', 'Men', 'Women', 'Kids'].map((aud) => (
            <button
              key={aud}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, audience: aud }))}
              className={`px-3 py-2 text-xs font-medium border text-left transition-colors ${
                filters.audience === aud
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
              }`}
            >
              {aud === 'All' ? 'Everyone' : aud}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="pt-5 border-t border-neutral-200">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          {['All', ...PRODUCT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, category: cat }))}
              className={`w-full text-left px-2.5 py-1.5 text-sm transition-colors ${
                filters.category === cat
                  ? 'font-semibold text-[#F36B35] bg-[#F5F5F5]'
                  : 'text-neutral-700 hover:text-[#171717]'
              }`}
            >
              {cat === 'All' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div className="pt-5 border-t border-neutral-200">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-3">
          Brand
        </h3>
        <div className="space-y-1.5">
          {['All', ...BRAND_NAMES].map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, brand }))}
              className={`w-full text-left px-2.5 py-1.5 text-sm transition-colors ${
                filters.brand === brand
                  ? 'font-semibold text-[#F36B35] bg-[#F5F5F5]'
                  : 'text-neutral-700 hover:text-[#171717]'
              }`}
            >
              {brand === 'All' ? 'All Brands' : brand}
            </button>
          ))}
        </div>
      </div>

      {/* UK Shoe Size (In-Stock Filter) */}
      <div className="pt-5 border-t border-neutral-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717]">
            UK Size (In Stock)
          </h3>
          {filters.size !== null && (
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, size: null }))}
              className="text-xs text-[#F36B35] hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {UK_SIZES.map((size: UKSize) => (
            <button
              key={size}
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, size: f.size === size ? null : size }))
              }
              className={`py-2 text-xs font-semibold tabular-nums border transition-colors ${
                filters.size === size
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-neutral-200 bg-white text-[#171717] hover:border-[#171717]'
              }`}
            >
              UK {size}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-5 border-t border-neutral-200">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-3">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active =
              filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    minPrice: preset.min,
                    maxPrice: preset.max,
                  }))
                }
                className={`w-full text-left px-2.5 py-1.5 text-sm transition-colors tabular-nums ${
                  active
                    ? 'font-semibold text-[#F36B35] bg-[#F5F5F5]'
                    : 'text-neutral-700 hover:text-[#171717]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colour */}
      <div className="pt-5 border-t border-neutral-200">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-3">
          Colourway
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {COLOR_OPTIONS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, color: col }))}
              className={`px-2.5 py-1.5 text-xs font-medium border transition-colors ${
                filters.color === col
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* New Arrivals Toggle */}
      <div className="pt-5 border-t border-neutral-200">
        <label className="flex items-center gap-2.5 cursor-pointer text-sm text-[#171717]">
          <input
            type="checkbox"
            checked={Boolean(filters.onlyNewArrivals)}
            onChange={(e) =>
              setFilters((f) => ({ ...f, onlyNewArrivals: e.target.checked }))
            }
            className="w-4 h-4 accent-[#F36B35]"
          />
          <span className="font-medium">Only New Arrivals</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <div className="bg-[#F5F5F5] border-b border-neutral-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F36B35]">
            YOUR BRAND Collection
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-1">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#171717]">
                {filters.onlyNewArrivals
                  ? 'New Arrivals'
                  : filters.category !== 'All'
                  ? filters.category
                  : filters.audience !== 'All'
                  ? `${filters.audience}'s Footwear`
                  : 'All Footwear'}
              </h1>
              <p className="text-sm text-neutral-600 mt-1 tabular-nums">
                Showing {filteredProducts.length} of {products.length} pairs
                {filters.minPrice !== null || filters.maxPrice !== null
                  ? ` · Price ${
                      filters.minPrice ? formatINR(filters.minPrice) : '₹0'
                    }–${filters.maxPrice ? formatINR(filters.maxPrice) : 'Any'}`
                  : ''}
              </p>
            </div>

            {/* Catalogue Search Bar */}
            <div className="w-full md:w-96 relative">
              <label htmlFor="catalog-search" className="sr-only">
                Search products by name, brand, or category
              </label>
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="catalog-search"
                type="search"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search by shoe name, brand, or category..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-300 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200 mb-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 border border-neutral-300 text-xs font-semibold uppercase tracking-wider text-[#171717]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F36B35] hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset all filters ({activeFilterCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <div className="flex items-center gap-2">
              <label htmlFor="catalog-sort" className="text-xs font-medium text-neutral-500">
                Sort by
              </label>
              <select
                id="catalog-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, sortBy: e.target.value as SortOption }))
                }
                className="border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-[#171717] focus:outline-none focus:border-[#171717]"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="bestsellers">Best Sellers</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div className="hidden sm:flex items-center border border-neutral-300">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-2 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#171717] text-white'
                    : 'bg-white text-neutral-600 hover:text-[#171717]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-2 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#171717] text-white'
                    : 'bg-white text-neutral-600 hover:text-[#171717]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Sidebar + Results */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="hidden lg:block lg:col-span-3">
            <FilterPanel />
          </aside>

          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#F5F5F5] border border-neutral-200 p-12 text-center">
                <h2 className="font-display text-xl font-bold text-[#171717]">
                  No footwear matches your current filters
                </h2>
                <p className="text-sm text-neutral-600 mt-2 mb-6">
                  Try adjusting your UK size, price band, or search keywords.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-5" data-testid="catalog-product-list">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} layout="list" />
                ))}
              </div>
            ) : (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                data-testid="catalog-product-grid"
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} layout="grid" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6 z-10 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6">
              <h2 className="font-display text-lg font-bold text-[#171717]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-neutral-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
            <div className="mt-8 pt-4 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
