import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { storeConfig } from '../data/storeConfig';
import type { FilterKey } from '../types';

interface HeaderProps {
  activeFilter: FilterKey;
  cartCount: number;
  wishlistCount: number;
  onSelectNav: (target: 'new' | 'waistcoat' | 'coat' | 'sale' | 'contact') => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
}

const navItems: Array<{ label: string; target: 'new' | 'waistcoat' | 'coat' | 'sale' | 'contact' }> = [
  { label: 'New Arrivals', target: 'new' },
  { label: 'Waistcoats', target: 'waistcoat' },
  { label: 'Coats', target: 'coat' },
  { label: 'Sale', target: 'sale' },
  { label: 'Contact', target: 'contact' },
];

export default function Header({
  activeFilter,
  cartCount,
  wishlistCount,
  onSelectNav,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (target: 'new' | 'waistcoat' | 'coat' | 'sale' | 'contact') => {
    if (target === 'new') return activeFilter === 'all';
    if (target === 'waistcoat') return activeFilter === 'waistcoat';
    if (target === 'coat') return activeFilter === 'coat';
    if (target === 'sale') return activeFilter === 'sale';
    return false;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E0D8]/85 bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-10">
        {/* Zone 1: Single-line serif brand wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#171614] transition-colors hover:bg-[#ECE8E0] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectNav('new');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-[22px] font-semibold tracking-[-0.015em] text-[#171614] whitespace-nowrap shrink-0 sm:text-[26px]"
          >
            {storeConfig.shortWordmark}
          </a>
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9"
        >
          {navItems.map((item) => {
            const active = isActive(item.target);
            const isSale = item.target === 'sale';
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => onSelectNav(item.target)}
                className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40 focus-visible:ring-offset-2 ${
                  active
                    ? isSale
                      ? 'text-[#8B3328]'
                      : 'text-[#171614]'
                    : isSale
                      ? 'text-[#8B3328]/85 hover:text-[#8B3328]'
                      : 'text-[#6C675F] hover:text-[#171614]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full ${
                      isSale ? 'bg-[#8B3328]' : 'bg-[#171614]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Functional search, wishlist, and bag controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search garments"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#171614] transition-colors hover:bg-[#ECE8E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist (${wishlistCount} saved)`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#171614] transition-colors hover:bg-[#ECE8E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {wishlistCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#171614] px-1 text-[10px] font-semibold leading-none text-[#FAF9F6] tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${cartCount} items)`}
            className="relative flex h-10 items-center gap-1.5 rounded-full px-2.5 text-[#171614] transition-colors hover:bg-[#ECE8E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.7} />
            <span className="text-[12px] font-semibold tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Collapsible mobile nav drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5E0D8] bg-[#FAF9F6] px-4 py-3 md:hidden animate-fade-in"
        >
          <div className="flex flex-col">
            {navItems.map((item) => {
              const active = isActive(item.target);
              const isSale = item.target === 'sale';
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.target);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between border-b border-[#E5E0D8]/60 text-left text-[15px] font-medium last:border-b-0 ${
                    active
                      ? isSale
                        ? 'text-[#8B3328]'
                        : 'text-[#171614]'
                      : isSale
                        ? 'text-[#8B3328]/85'
                        : 'text-[#5A564F]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-[12px] font-normal text-[#6C675F]">Viewing</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
