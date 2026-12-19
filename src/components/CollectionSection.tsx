import { useState } from 'react';
import {
  Banknote,
  Heart,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {
  formatPKR,
  storeConfig,
  type GarmentSize,
  type Product,
} from '../data/storeConfig';
import type { FilterKey } from '../types';

interface CollectionSectionProps {
  products: Product[];
  activeFilter: FilterKey;
  wishlistIds: string[];
  onFilterChange: (filter: FilterKey) => void;
  onInspectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: GarmentSize) => void;
  onToggleWishlist: (productId: string) => void;
  onFocusOnRail: (productId: string) => void;
}

const promiseIcons = [ShieldCheck, Banknote, RefreshCw, Truck];

export default function CollectionSection({
  products,
  activeFilter,
  wishlistIds,
  onFilterChange,
  onInspectProduct,
  onAddToCart,
  onToggleWishlist,
  onFocusOnRail,
}: CollectionSectionProps) {
  // Per-card quick size selection inside the grid
  const [gridSizes, setGridSizes] = useState<Record<string, GarmentSize>>({});

  const visibleProducts = products.filter((p) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'waistcoat') return p.category === 'waistcoat';
    if (activeFilter === 'coat') return p.category === 'coat';
    if (activeFilter === 'sale') return typeof p.oldPrice === 'number' && p.oldPrice > p.price;
    return true;
  });

  const tabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: 'all', label: 'All Pieces', count: products.length },
    {
      key: 'waistcoat',
      label: 'Waistcoats',
      count: products.filter((p) => p.category === 'waistcoat').length,
    },
    {
      key: 'coat',
      label: 'Coats',
      count: products.filter((p) => p.category === 'coat').length,
    },
    {
      key: 'sale',
      label: 'Sale',
      count: products.filter((p) => typeof p.oldPrice === 'number' && p.oldPrice > p.price).length,
    },
  ];

  return (
    <>
      {/* ================================================================
          WHY SHOP WITH US — Editorial 4-column hairline promise strip
         ================================================================ */}
      <section
        aria-labelledby="promises-heading"
        className="border-y border-[#E5E0D8] bg-[#FAF9F6]"
      >
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="mb-8 flex flex-col gap-1 sm:mb-10">
            <h2
              id="promises-heading"
              className="font-serif text-[28px] font-semibold tracking-[-0.01em] text-[#171614] sm:text-[34px]"
            >
              Why shop with {storeConfig.shortWordmark}
            </h2>
            <p className="text-[14px] text-[#6C675F]">
              Tailored directly in Faisalabad with nationwide doorstep delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {storeConfig.promises.map((item, idx) => {
              const Icon = promiseIcons[idx] ?? ShieldCheck;
              return (
                <div key={item.title} className="flex flex-col gap-2.5 border-t border-[#E5E0D8] pt-5">
                  <Icon className="h-5 w-5 text-[#171614]" strokeWidth={1.5} />
                  <h3 className="text-[15px] font-semibold text-[#171614]">{item.title}</h3>
                  <p className="text-[13px] leading-[1.6] text-[#6C675F]">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          FULL COLLECTION GRID
         ================================================================ */}
      <section
        id="collection"
        aria-labelledby="collection-heading"
        className="bg-[#F6F4EF] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <h2
                id="collection-heading"
                className="font-serif text-[32px] font-semibold leading-[1.1] tracking-[-0.015em] text-[#171614] sm:text-[40px]"
              >
                The Collection
              </h2>
              <p className="mt-1.5 text-[14px] text-[#6C675F]">
                Band-collar waistcoats and double-breasted coats in matched colourways.
              </p>
            </div>

            {/* Interactive filter tabs */}
            <div
              role="tablist"
              aria-label="Filter collection"
              className="flex flex-wrap items-center gap-1 rounded-full border border-[#DFD9CE] bg-white/80 p-1"
            >
              {tabs.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onFilterChange(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#171614] text-[#FAF9F6]'
                        : 'text-[#5C574F] hover:text-[#171614]'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {visibleProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              const hasDiscount =
                typeof product.oldPrice === 'number' && product.oldPrice > product.price;
              const selectedSize = gridSizes[product.id] ?? 'M';

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-transparent transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {/* Uniform aspect-ratio image frame */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE8E0]">
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        style={{
                          transform: `translateY(-${Math.max(0, product.cropTopPercent - 3)}%)`,
                        }}
                        className="garment-blend h-[110%] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>

                    {/* Optional single restrained text tag */}
                    {hasDiscount && (
                      <span className="pointer-events-none absolute left-3 top-3 bg-[#8B3328] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FAF9F6]">
                        Sale
                      </span>
                    )}

                    {/* Wishlist toggle */}
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={
                        isWishlisted
                          ? `Remove ${product.name} from wishlist`
                          : `Save ${product.name} to wishlist`
                      }
                      className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                        isWishlisted
                          ? 'border-[#171614] bg-[#171614] text-[#FAF9F6]'
                          : 'border-[#DCD6CA] bg-white/90 text-[#171614] hover:border-[#171614]'
                      }`}
                    >
                      <Heart
                        className="h-4 w-4"
                        strokeWidth={1.7}
                        fill={isWishlisted ? 'currentColor' : 'none'}
                      />
                    </button>

                    {/* View on 3D Rail hover/focus trigger */}
                    <button
                      type="button"
                      onClick={() => onFocusOnRail(product.id)}
                      className="absolute bottom-3 left-3 rounded-full border border-[#DCD6CA] bg-white/92 px-3 py-1.5 text-[11px] font-medium text-[#171614] opacity-95 backdrop-blur-sm transition-all hover:bg-[#171614] hover:text-white sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      View on 3D Rail
                    </button>
                  </div>

                  {/* Clean card metadata + inline purchase bar */}
                  <div className="flex flex-1 flex-col pt-3.5">
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#6C675F]">
                      <div className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: product.colourHex }}
                        />
                        <span>{product.colourName}</span>
                      </div>
                      <span>{product.category === 'waistcoat' ? 'Waistcoat' : 'Coat'}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="mt-1 text-left font-serif text-[22px] font-semibold leading-[1.15] text-[#171614] transition-opacity hover:opacity-75"
                    >
                      {product.name}
                    </button>

                    <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                      <span className="text-[15px] font-semibold text-[#171614]">
                        {formatPKR(product.price)}
                      </span>
                      {hasDiscount && product.oldPrice && (
                        <span className="text-[13px] text-[#8B847A] line-through">
                          {formatPKR(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    {/* Quick size chips + Add to Bag */}
                    <div className="mt-3.5 flex items-center gap-2 border-t border-[#E5E0D8] pt-3">
                      <div className="flex items-center gap-1" aria-label={`Size for ${product.name}`}>
                        {product.sizes.map((size) => {
                          const active = selectedSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() =>
                                setGridSizes((prev) => ({ ...prev, [product.id]: size }))
                              }
                              className={`h-8 min-w-[30px] rounded-full border px-1.5 text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'border-[#171614] bg-[#171614] text-[#FAF9F6]'
                                  : 'border-[#D7D0C4] bg-white text-[#4E4A44] hover:border-[#171614]'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product, selectedSize)}
                        className="ml-auto flex h-9 items-center gap-1.5 rounded-full bg-[#171614] px-4 text-[12px] font-semibold text-[#FAF9F6] transition-colors hover:bg-[#2E2B27] whitespace-nowrap"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
