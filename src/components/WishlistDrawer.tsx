import { useEffect } from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPKR, type GarmentSize, type Product } from '../data/storeConfig';

interface WishlistDrawerProps {
  open: boolean;
  wishlistIds: string[];
  products: Product[];
  defaultSize: GarmentSize;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onMoveToCart: (product: Product, size: GarmentSize) => void;
  onInspectProduct: (product: Product) => void;
}

export default function WishlistDrawer({
  open,
  wishlistIds,
  products,
  defaultSize,
  onClose,
  onToggleWishlist,
  onMoveToCart,
  onInspectProduct,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <button
        type="button"
        aria-label="Close wishlist"
        onClick={onClose}
        className="absolute inset-0 bg-[#171614]/45 backdrop-blur-[2px] animate-fade-in"
      />
      <aside className="relative z-10 flex h-full w-full max-w-[400px] flex-col bg-[#FAF9F6] shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-4 sm:px-6">
          <h2 className="font-serif text-[24px] font-semibold leading-none text-[#171614]">
            Saved Pieces ({savedProducts.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist drawer"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#171614] hover:bg-[#ECE8E0]"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <Heart className="h-10 w-10 text-[#BFB8AB]" strokeWidth={1.3} />
            <p className="font-serif text-[24px] font-semibold text-[#171614]">No saved pieces yet</p>
            <p className="text-[13px] text-[#6C675F]">
              Tap the heart icon on any waistcoat or double-breasted coat to save it for later.
            </p>
          </div>
        ) : (
          <div className="flex-1 divide-y divide-[#E5E0D8] overflow-y-auto px-5 sm:px-6">
            {savedProducts.map((product) => (
              <div key={product.id} className="flex gap-4 py-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectProduct(product);
                  }}
                  className="h-24 w-[76px] shrink-0 overflow-hidden bg-[#F2EFE9]"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    style={{ transform: `translateY(-${product.cropTopPercent}%)` }}
                    className="garment-blend h-[120%] w-full object-cover object-top"
                  />
                </button>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspectProduct(product);
                        }}
                        className="truncate text-left text-[14px] font-semibold text-[#171614] hover:underline"
                      >
                        {product.name}
                      </button>
                      <p className="mt-0.5 text-[12px] text-[#6C675F]">
                        {product.colourName} · {formatPKR(product.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-1 text-[#8B847A] hover:text-[#8B3328]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onMoveToCart(product, defaultSize);
                      onClose();
                    }}
                    className="mt-3 flex h-9 w-fit items-center gap-1.5 rounded-full bg-[#171614] px-4 text-[12px] font-medium text-[#FAF9F6] hover:bg-[#2E2B27]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>Add Size {defaultSize} to Bag</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
