import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatPKR, type Product } from '../data/storeConfig';

interface SearchOverlayProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export default function SearchOverlay({
  open,
  products,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.colourName.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search garments"
      className="fixed inset-0 z-50 flex flex-col"
    >
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="absolute inset-0 bg-[#171614]/38 backdrop-blur-[2px] animate-fade-in"
      />
      <div className="relative z-10 w-full border-b border-[#E5E0D8] bg-[#FAF9F6] shadow-lg animate-fade-in">
        <div className="mx-auto max-w-[960px] px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3 border-b border-[#171614] pb-2.5">
            <Search className="h-5 w-5 text-[#6C675F]" strokeWidth={1.7} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search waistcoats, coats, navy, charcoal, ivory..."
              className="flex-1 bg-transparent text-[16px] text-[#171614] placeholder:text-[#8E877C] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[12px] font-medium text-[#6C675F] hover:text-[#171614]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#171614] hover:bg-[#ECE8E0]"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>

          <div className="mt-4 max-h-[60vh] overflow-y-auto">
            {results.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-[#6C675F]">
                No garments match “{query}”. Try searching for waistcoat, coat, brown, or navy.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="flex items-center gap-3 border border-[#EAE5DC] bg-white p-2.5 text-left transition-colors hover:border-[#171614]"
                  >
                    <div className="h-16 w-14 shrink-0 overflow-hidden bg-[#F2EFE9]">
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        style={{ transform: `translateY(-${product.cropTopPercent}%)` }}
                        className="garment-blend h-[120%] w-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#171614]">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#6C675F]">{product.categoryLabel}</p>
                      <p className="mt-0.5 text-[12px] font-semibold tabular-nums text-[#171614]">
                        {formatPKR(product.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
