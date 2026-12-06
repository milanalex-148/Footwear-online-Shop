import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Lock, RefreshCw, Truck, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/seedData';
import { ProductCategory } from '../types/store';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

const CATEGORY_CARDS: {
  title: ProductCategory;
  subtitle: string;
  image: string;
  to: string;
}[] = [
  {
    title: "Men's Footwear",
    subtitle: 'Runners, sneakers & leather formals',
    image: IMAGES.SUEDE,
    to: '/catalog?category=' + encodeURIComponent("Men's Footwear"),
  },
  {
    title: "Women's Footwear",
    subtitle: 'Lightweight trainers & studio walkers',
    image: IMAGES.RUNNER,
    to: '/catalog?category=' + encodeURIComponent("Women's Footwear"),
  },
  {
    title: 'Sports Shoes',
    subtitle: 'Engineered cushioning for track & gym',
    image: IMAGES.HERO_EDITORIAL,
    to: '/catalog?category=' + encodeURIComponent('Sports Shoes'),
  },
  {
    title: 'Casual Shoes',
    subtitle: 'Minimalist court leather & suede lows',
    image: IMAGES.COURT,
    to: '/catalog?category=' + encodeURIComponent('Casual Shoes'),
  },
  {
    title: "Kids' Footwear",
    subtitle: 'Flexible soles built for active play',
    image: IMAGES.COURT,
    to: '/catalog?category=' + encodeURIComponent("Kids' Footwear"),
  },
  {
    title: 'Sandals & Slippers',
    subtitle: 'Contoured recovery slides & trail straps',
    image: IMAGES.SANDAL,
    to: '/catalog?category=' + encodeURIComponent('Sandals & Slippers'),
  },
];

const VALUE_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Authentic Products',
    description: '100% genuine footwear sourced directly from authorised brand partners.',
  },
  {
    icon: Lock,
    title: 'Secure Payments',
    description: 'Protected checkout with Cash on Delivery and verified digital options.',
  },
  {
    icon: RefreshCw,
    title: 'Easy Returns',
    description: '15-day hassle-free returns and complimentary size exchanges.',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Same-day dispatch and free express shipping above ₹2,999.',
  },
];

export const HomePage: React.FC = () => {
  const { products } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'idle' | 'error' | 'success';
    message: string;
  }>({ type: 'idle', message: '' });

  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setNewsletterStatus({
        type: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    setNewsletterStatus({
      type: 'success',
      message: `Subscribed ${clean} to YOUR BRAND drops & early-access releases.`,
    });
    setNewsletterEmail('');
  };

  return (
    <div className="bg-white">
      {/* 1. Editorial Hero Section */}
      <section className="relative overflow-hidden bg-[#F5F5F5] border-b border-neutral-200">
        {/* Full-Bleed Background Image */}
        <div className="absolute inset-0">
          <ProductImage
            src={IMAGES.HERO_EDITORIAL}
            alt="Runner ascending architectural concrete steps in white and orange performance sneakers"
            className="w-full h-full object-cover object-center lg:object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/15 lg:via-white/65 lg:to-transparent"
          />
        </div>

        <div className="relative max-w-7xl mx-auto min-h-[520px] lg:min-h-[620px] flex items-center">
          {/* Left Editorial Copy */}
          <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-16 lg:py-24 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F36B35] mb-4">
              YOUR BRAND · Seasonal Footwear Edit
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#171717] leading-[1.05] text-balance">
              STEP INTO YOUR STYLE.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-neutral-700 leading-relaxed max-w-lg">
              Discover footwear designed for every step of your journey. Precision athletic
              cushioning, architectural court leather, and effortless everyday silhouettes.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors whitespace-nowrap shrink-0"
              >
                SHOP NOW
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/catalog?sort=featured"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/90 border border-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-widest hover:bg-[#171717] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                EXPLORE COLLECTION
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
              Curated Departments
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:text-[#F36B35] transition-colors whitespace-nowrap"
          >
            View All Footwear
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.title}
              to={cat.to}
              className="group relative bg-[#F5F5F5] border border-neutral-200/80 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5F5F5]">
                <ProductImage
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5 bg-white border-t border-neutral-200/80 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#171717] group-hover:text-[#F36B35] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">{cat.subtitle}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#F36B35] group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products (8 Products) */}
      <section className="bg-[#F5F5F5] border-y border-neutral-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F36B35]">
                Editor&apos;s Selection
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                Featured Products
              </h2>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:text-[#F36B35] transition-colors whitespace-nowrap"
            >
              Browse Full Catalogue
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#171717] text-white overflow-hidden">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F36B35] mb-3">
              Precision Sizing · UK 5 to UK 11
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              FIND YOUR PERFECT FIT
            </h2>
            <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-md">
              Explore our latest collection and find the perfect pair for every occasion—from
              tempo road sessions to tailored evening wear.
            </p>
            <div className="mt-8">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#F36B35] text-white text-xs font-semibold uppercase tracking-widest hover:bg-white hover:text-[#171717] transition-colors whitespace-nowrap"
              >
                EXPLORE NOW
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] bg-neutral-900">
            <ProductImage
              src={IMAGES.FORMAL}
              alt="Curated leather footwear craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
              Just Landed
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/catalog?new=1"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:text-[#F36B35] transition-colors whitespace-nowrap"
          >
            Shop All New Arrivals
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Why Shop With Us */}
      <section className="bg-[#F5F5F5] border-t border-neutral-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-display text-2xl font-bold text-[#171717]">
              Why Shop With YOUR BRAND?
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {VALUE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="bg-white border border-neutral-200 p-6">
                  <Icon className="w-6 h-6 text-[#F36B35] mb-4" />
                  <h3 className="font-display text-base font-bold text-[#171717]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Newsletter */}
      <section className="bg-white border-t border-neutral-200 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F36B35]">
            Stay in Stride
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] mt-2">
            Early Access to New Drops &amp; Member Offers
          </h2>
          <p className="text-sm text-neutral-600 mt-2">
            Join the YOUR BRAND dispatch for seasonal lookbooks, restock alerts, and subscriber-only
            codes.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-7 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 border border-neutral-300 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#F36B35] transition-colors whitespace-nowrap shrink-0"
            >
              Subscribe
            </button>
          </form>

          {newsletterStatus.type !== 'idle' && (
            <p
              role="status"
              className={`mt-3 text-sm inline-flex items-center gap-1.5 ${
                newsletterStatus.type === 'success' ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {newsletterStatus.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              {newsletterStatus.message}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
