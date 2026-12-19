import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatPKR,
  storeConfig,
  type GarmentSize,
  type Product,
} from '../data/storeConfig';

interface ProductModalProps {
  product: Product | null;
  allProducts: Product[];
  initialSize: GarmentSize;
  wishlistIds: string[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: GarmentSize, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export default function ProductModal({
  product,
  allProducts,
  initialSize,
  wishlistIds,
  onClose,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: ProductModalProps) {
  const [size, setSize] = useState<GarmentSize | null>(initialSize);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  // Sync size/qty whenever a different product is opened
  useEffect(() => {
    if (product) {
      setSize(initialSize);
      setQuantity(1);
      setSizeError(false);
    }
  }, [product, initialSize]);

  // Escape key close + lock body scroll while open
  useEffect(() => {
    if (!product) return;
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
  }, [product, onClose]);

  const siblingVariants = useMemo(() => {
    if (!product) return [];
    return allProducts.filter((p) => p.category === product.category);
  }, [product, allProducts]);

  const matchingPiece = useMemo(() => {
    if (!product?.matchingProductId) return null;
    return allProducts.find((p) => p.id === product.matchingProductId) ?? null;
  }, [product, allProducts]);

  if (!product) return null;

  const isWishlisted = wishlistIds.includes(product.id);
  const hasDiscount = typeof product.oldPrice === 'number' && product.oldPrice > product.price;
  const savings = hasDiscount && product.oldPrice ? product.oldPrice - product.price : 0;

  const handleAdd = () => {
    if (!size) {
      setSizeError(true);
      return;
    }
    onAddToCart(product, size, quantity);
    onClose();
  };

  const whatsappMessage = [
    `Assalam-o-Alaikum ${storeConfig.name},`,
    `I would like to order:`,
    `• ${product.name} (${product.colourName})`,
    `• Size: ${size ?? 'Not selected'}`,
    `• Quantity: ${quantity}`,
    `• Total: ${formatPKR(product.price * quantity)}`,
  ].join('\n');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
    >
      {/* Dimmed backdrop */}
      <button
        type="button"
        aria-label="Close product details"
        onClick={onClose}
        className="absolute inset-0 bg-[#171614]/45 backdrop-blur-[2px] animate-fade-in"
      />

      {/* Modal panel */}
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-t-[24px] bg-[#FAF9F6] shadow-2xl animate-modal-rise sm:rounded-[20px] md:grid md:grid-cols-12">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E0D8] bg-white/90 text-[#171614] shadow-sm transition-colors hover:bg-[#171614] hover:text-white"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>

        {/* Left: Full clean studio garment photograph */}
        <div className="relative flex items-center justify-center bg-[#F2EFE9] md:col-span-6 md:min-h-[560px]">
          <div className="aspect-[3/4] w-full max-w-[400px] overflow-hidden md:h-full md:max-w-none md:aspect-auto">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              style={{ transform: `translateY(-${Math.max(0, product.cropTopPercent - 3)}%)` }}
              className="garment-blend h-[110%] w-full object-cover object-top"
            />
          </div>
          {hasDiscount && (
            <span className="absolute left-4 top-4 bg-[#8B3328] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FAF9F6]">
              Save {formatPKR(savings)}
            </span>
          )}
        </div>

        {/* Right: Contiguous purchase module */}
        <div className="flex flex-col gap-5 overflow-y-auto p-5 sm:p-7 md:col-span-6 md:max-h-[90vh] md:p-8">
          <div className="flex flex-col gap-1.5 pr-8">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#6C675F]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.colourName}</span>
            </div>
            <h2
              id="product-modal-title"
              className="font-serif text-[30px] font-semibold leading-[1.08] tracking-[-0.015em] text-[#171614] sm:text-[34px]"
            >
              {product.name}
            </h2>
            <div className="mt-1 flex items-baseline gap-2.5 tabular-nums">
              <span className="text-[22px] font-semibold text-[#171614]">
                {formatPKR(product.price)}
              </span>
              {hasDiscount && product.oldPrice && (
                <span className="text-[15px] text-[#8B847A] line-through">
                  {formatPKR(product.oldPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-[14px] leading-[1.6] text-[#4E4A44]">{product.description}</p>

          {/* Colour switcher */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-medium text-[#6C675F]">
              Colour: <span className="text-[#171614]">{product.colourName}</span>
            </span>
            <div className="flex items-center gap-2.5">
              {siblingVariants.map((variant) => {
                const selected = variant.id === product.id;
                const isLight = variant.colourHex.toLowerCase() === '#eceae1';
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectProduct(variant)}
                    title={variant.colourName}
                    aria-label={`Switch to ${variant.colourName}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                      selected
                        ? 'ring-2 ring-[#171614] ring-offset-2 ring-offset-[#FAF9F6]'
                        : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full ${
                        isLight ? 'border border-[#C9C2B4]' : 'border border-black/10'
                      }`}
                      style={{ backgroundColor: variant.colourHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size selector + guide toggle */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#6C675F]">
                Select Size <span className="text-[#8B3328]">*</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide((open) => !open)}
                className="flex items-center gap-1 text-[12px] font-medium text-[#5C574F] hover:text-[#171614]"
              >
                <Ruler className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Size Guide</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showSizeGuide ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.sizes.map((s) => {
                const active = size === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                    className={`h-11 rounded-full border text-[13px] font-semibold transition-all ${
                      active
                        ? 'border-[#171614] bg-[#171614] text-[#FAF9F6]'
                        : 'border-[#D7D0C4] bg-white text-[#171614] hover:border-[#171614]'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            {sizeError && (
              <p className="text-[12px] font-medium text-[#8B3328]">
                Please choose a size before adding to your bag.
              </p>
            )}

            {showSizeGuide && (
              <div className="mt-1 overflow-hidden border border-[#E5E0D8] bg-white">
                <table className="w-full text-left text-[12px] tabular-nums">
                  <thead className="border-b border-[#E5E0D8] bg-[#F6F4EF] text-[#6C675F]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Size</th>
                      <th className="px-3 py-2 font-medium">Chest</th>
                      <th className="px-3 py-2 font-medium">Shoulder</th>
                      <th className="px-3 py-2 font-medium">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6] text-[#171614]">
                    {storeConfig.sizeGuide.map((row) => (
                      <tr key={row.size}>
                        <td className="px-3 py-1.5 font-semibold">{row.size}</td>
                        <td className="px-3 py-1.5">{row.chest}</td>
                        <td className="px-3 py-1.5">{row.shoulder}</td>
                        <td className="px-3 py-1.5">{row.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quantity + Primary Buttons */}
          <div className="flex flex-col gap-2.5 pt-1">
            <div className="flex items-center gap-2.5">
              {/* Quantity stepper */}
              <div className="flex h-12 items-center rounded-full border border-[#D7D0C4] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-10 items-center justify-center rounded-l-full text-[#171614] hover:bg-[#F3F0EA]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-[13px] font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-full w-10 items-center justify-center rounded-r-full text-[#171614] hover:bg-[#F3F0EA]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#171614] px-6 text-[13px] font-semibold text-[#FAF9F6] transition-colors hover:bg-[#2E2B27]"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
                <span>Add to Bag · {formatPKR(product.price * quantity)}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isWishlisted
                    ? 'border-[#171614] bg-[#171614] text-[#FAF9F6]'
                    : 'border-[#D7D0C4] bg-white text-[#171614] hover:border-[#171614]'
                }`}
              >
                <Heart
                  className="h-[18px] w-[18px]"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            <a
              href={buildWhatsAppUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#C9C2B4] bg-white px-5 text-[13px] font-medium text-[#171614] transition-colors hover:border-[#171614] hover:bg-[#F6F4EF]"
            >
              <MessageCircle className="h-4 w-4 text-[#236B42]" strokeWidth={1.8} />
              <span>Order this piece on WhatsApp</span>
            </a>
          </div>

          {/* Craftsmanship specifications */}
          <div className="border-t border-[#E5E0D8] pt-4">
            <h3 className="text-[12px] font-semibold text-[#171614]">Tailoring &amp; Fabric</h3>
            <p className="mt-1 text-[13px] text-[#6C675F]">{product.fabric}</p>
            <ul className="mt-2.5 flex flex-col gap-1.5 text-[13px] text-[#4E4A44]">
              {product.details.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#171614]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Matching counterpart link */}
          {matchingPiece && (
            <div className="flex items-center justify-between gap-3 border-t border-[#E5E0D8] pt-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-14 w-11 shrink-0 overflow-hidden bg-[#F2EFE9]">
                  <img
                    src={matchingPiece.image}
                    alt={matchingPiece.name}
                    referrerPolicy="no-referrer"
                    style={{ transform: `translateY(-${matchingPiece.cropTopPercent}%)` }}
                    className="garment-blend h-[120%] w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#6C675F]">Complete the set</p>
                  <p className="truncate text-[13px] font-semibold text-[#171614]">
                    {matchingPiece.name}
                  </p>
                  <p className="text-[12px] text-[#5C574F] tabular-nums">
                    {formatPKR(matchingPiece.price)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectProduct(matchingPiece)}
                className="shrink-0 rounded-full border border-[#171614] px-4 py-1.5 text-[12px] font-medium text-[#171614] transition-colors hover:bg-[#171614] hover:text-white"
              >
                View
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
