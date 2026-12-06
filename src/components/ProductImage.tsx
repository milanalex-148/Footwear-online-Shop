import React, { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  filterClass?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = '',
  filterClass = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5F5F5] text-[#171717]/40 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 120 60"
          className="w-24 h-12 mb-2 stroke-current fill-none"
          strokeWidth="2"
        >
          <path d="M12 44 C18 32, 34 28, 48 16 L60 22 C74 30, 92 32, 108 38 C110 42, 108 46, 102 46 L16 46 C12 46, 10 45, 12 44 Z" />
          <line x1="14" y1="50" x2="106" y2="50" />
        </svg>
        <span className="text-xs font-medium tracking-wide uppercase">YOUR BRAND</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${filterClass}`.trim()}
    />
  );
};
