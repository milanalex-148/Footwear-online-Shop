import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin, X } from 'lucide-react';

type PolicyKey = 'about' | 'shipping' | 'returns' | 'privacy' | 'terms' | null;

const POLICY_CONTENT: Record<Exclude<PolicyKey, null>, { title: string; body: string[] }> = {
  about: {
    title: 'About YOUR BRAND',
    body: [
      'YOUR BRAND is a modern Indian footwear retail destination built around intentional design, everyday comfort, and curated athletic & lifestyle silhouettes.',
      'From responsive road-running trainers and heritage suede sneakers to hand-finished leather formals, every pair is sourced directly from authorised brand partners and verified workshops.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    body: [
      'Orders placed before 2:00 PM IST are dispatched the same business day from our Mumbai and Bengaluru fulfilment hubs.',
      'Free express shipping applies automatically to all orders above ₹2,999. Standard orders under ₹2,999 carry a flat ₹149 shipping fee.',
      'Metro deliveries arrive within 2–3 business days; pan-India deliveries arrive within 4–6 business days.',
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    body: [
      'Enjoy a 15-day hassle-free return and size-exchange window on all unworn footwear with original tags and shoebox intact.',
      'Reverse pickup is arranged free of charge across 18,000+ serviceable Indian PIN codes.',
      'Refunds for prepaid orders reflect within 3–5 business days; COD orders are refunded via instant bank transfer or store credit.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'YOUR BRAND collects only the contact and delivery information needed to fulfil your footwear orders and manage your customer account.',
      'In this demonstration prototype, all orders, cart items, and simulated sessions are stored locally in your browser via localStorage and never transmitted to external third parties.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All prices displayed on YOUR BRAND are in Indian Rupees (INR) inclusive of applicable GST.',
      'Online payments and user authentication in this storefront showcase operate strictly in demonstration mode with simulated confirmation.',
    ],
  },
};

export const Footer: React.FC = () => {
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);

  return (
    <footer className="bg-[#171717] text-white border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & About */}
          <div className="space-y-4">
            <Link to="/" className="font-display text-xl font-extrabold tracking-tight text-white">
              YOUR BRAND
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Curated performance runners, everyday court classics, and crafted formal footwear
              engineered for every step of your journey across India.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  setActivePolicy('about');
                }}
                aria-label="YOUR BRAND on Instagram"
                className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#F36B35] hover:text-[#F36B35] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#twitter"
                onClick={(e) => {
                  e.preventDefault();
                  setActivePolicy('about');
                }}
                aria-label="YOUR BRAND on Twitter"
                className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#F36B35] hover:text-[#F36B35] transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => {
                  e.preventDefault();
                  setActivePolicy('about');
                }}
                aria-label="YOUR BRAND on Facebook"
                className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#F36B35] hover:text-[#F36B35] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#youtube"
                onClick={(e) => {
                  e.preventDefault();
                  setActivePolicy('about');
                }}
                aria-label="YOUR BRAND on YouTube"
                className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#F36B35] hover:text-[#F36B35] transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
              Shop Footwear
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <Link to="/catalog?audience=Men" className="hover:text-white transition-colors">
                  Men&apos;s Footwear
                </Link>
              </li>
              <li>
                <Link to="/catalog?audience=Women" className="hover:text-white transition-colors">
                  Women&apos;s Footwear
                </Link>
              </li>
              <li>
                <Link to="/catalog?audience=Kids" className="hover:text-white transition-colors">
                  Kids&apos; Footwear
                </Link>
              </li>
              <li>
                <Link
                  to="/catalog?category=Sports+Shoes"
                  className="hover:text-white transition-colors"
                >
                  Sports &amp; Running
                </Link>
              </li>
              <li>
                <Link to="/catalog?new=1" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support & Policies */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
              Customer Support &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('about')}
                  className="hover:text-white transition-colors text-left"
                >
                  About YOUR BRAND
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('shipping')}
                  className="hover:text-white transition-colors text-left"
                >
                  Shipping Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('returns')}
                  className="hover:text-white transition-colors text-left"
                >
                  Return &amp; Exchange Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('privacy')}
                  className="hover:text-white transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActivePolicy('terms')}
                  className="hover:text-white transition-colors text-left"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info & Admin */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-4">
              Contact Information
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-neutral-300">
              <MapPin className="w-4 h-4 text-[#F36B35] shrink-0 mt-0.5" />
              <span>Level 4, Linking Road Flagship, Bandra West, Mumbai 400050</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-neutral-300">
              <Phone className="w-4 h-4 text-[#F36B35] shrink-0" />
              <span className="tabular-nums">+91 22 4890 3210 (Mon–Sat, 10 AM–7 PM)</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-neutral-300">
              <Mail className="w-4 h-4 text-[#F36B35] shrink-0" />
              <span>support@yourbrand.in</span>
            </div>
            <div className="pt-3 border-t border-neutral-800">
              <Link
                to="/admin"
                className="text-xs font-medium text-neutral-400 hover:text-[#F36B35] transition-colors"
              >
                Admin Console (/admin) →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} YOUR BRAND Footwear Pvt. Ltd. All rights reserved.</p>
          <p>Demo Storefront Showcase · Prices in INR (₹) inclusive of taxes</p>
        </div>
      </div>

      {/* Policy Reader Modal */}
      {activePolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-modal-title"
            className="bg-white text-[#171717] max-w-lg w-full p-6 shadow-2xl border border-neutral-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h2 id="policy-modal-title" className="font-display text-lg font-bold">
                {POLICY_CONTENT[activePolicy].title}
              </h2>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close policy dialog"
                className="p-1.5 text-neutral-500 hover:text-[#171717]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-neutral-700 leading-relaxed">
              {POLICY_CONTENT[activePolicy].body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="px-5 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F36B35] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
