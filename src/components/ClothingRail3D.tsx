import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MoveHorizontal,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import {
  formatPKR,
  type GarmentSize,
  type Product,
} from '../data/storeConfig';

interface ClothingRail3DProps {
  items: Product[];
  allProducts: Product[];
  activeProductId: string;
  selectedSize: GarmentSize;
  wishlistIds: string[];
  onActiveChange: (productId: string) => void;
  onSizeChange: (size: GarmentSize) => void;
  onInspectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: GarmentSize) => void;
  onToggleWishlist: (productId: string) => void;
  onJumpToProduct: (productId: string) => void;
}

/** Shortest signed distance on a circular ring of length `n` */
function wrappedOffset(index: number, position: number, length: number): number {
  if (length <= 0) return 0;
  let diff = ((index - position) % length + length) % length;
  if (diff > length / 2) diff -= length;
  return diff;
}

/** Keep floating carousel index cleanly inside [0, length) */
function wrapIndex(value: number, length: number): number {
  if (length <= 0) return 0;
  return ((value % length) + length) % length;
}

export default function ClothingRail3D({
  items,
  allProducts,
  activeProductId,
  selectedSize,
  wishlistIds,
  onActiveChange,
  onSizeChange,
  onInspectProduct,
  onAddToCart,
  onToggleWishlist,
  onJumpToProduct,
}: ClothingRail3DProps) {
  const count = items.length;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);

  // Responsive viewport dimensions for smooth curve math
  const [stageWidth, setStageWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  // Continuous rail position (animated via rAF for buttery 60fps physics)
  const initialIndex = Math.max(
    0,
    items.findIndex((p) => p.id === activeProductId)
  );
  const [position, setPosition] = useState<number>(initialIndex);
  const positionRef = useRef<number>(initialIndex);
  const targetRef = useRef<number>(initialIndex);
  const velocityRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartPosRef = useRef<number>(initialIndex);
  const dragDistanceRef = useRef<number>(0);
  const lastMoveXRef = useRef<number>(0);
  const lastMoveTimeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastAnnouncedRef = useRef<string>(items[initialIndex]?.id ?? '');
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  // Observe container width for exact responsive curve geometry
  useEffect(() => {
    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth);
      } else {
        setStageWidth(window.innerWidth);
      }
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', updateWidth);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  // Derived responsive geometry constants
  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;
  const garmentWidth = isMobile ? 215 : isTablet ? 255 : 292;
  const garmentHeight = Math.round(garmentWidth * 1.24);
  const stageHeight = isMobile ? 318 : isTablet ? 388 : 440;
  const railApexY = isMobile ? 26 : 34;
  const railEdgeDrop = isMobile ? 54 : isTablet ? 74 : 92;
  const radiusX = isMobile
    ? Math.min(285, stageWidth * 0.66)
    : isTablet
      ? Math.min(440, stageWidth * 0.56)
      : Math.min(545, stageWidth * 0.48);
  const radiusZ = isMobile ? 165 : 240;
  const angleStep = isMobile ? 0.56 : 0.48;
  const maxVisibleOffset = isMobile ? 2.15 : 2.85;
  const hookLength = isMobile ? 16 : 20;

  // Keep `position` snapped when activeProductId jumps externally (e.g., from grid or search)
  useEffect(() => {
    if (activeProductId === lastAnnouncedRef.current) return;
    const idx = items.findIndex((p) => p.id === activeProductId);
    if (idx === -1 || items.length === 0) return;

    const currentWrapped = wrapIndex(positionRef.current, items.length);
    const diff = wrappedOffset(idx, currentWrapped, items.length);
    if (Math.abs(diff) > 0.01 && !isDraggingRef.current) {
      targetRef.current = positionRef.current + diff;
      lastAnnouncedRef.current = activeProductId;
    }
  }, [activeProductId, items]);

  // Reset position safely when `items` array length changes (e.g., switching All -> Waistcoats -> Coats)
  const itemsSignature = items.map((p) => p.id).join('|');
  useEffect(() => {
    if (count === 0) return;
    const idx = Math.max(
      0,
      items.findIndex((p) => p.id === activeProductId)
    );
    positionRef.current = idx;
    targetRef.current = idx;
    velocityRef.current = 0;
    lastAnnouncedRef.current = items[idx]?.id ?? '';
    setPosition(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsSignature]);

  // Smooth rAF spring + inertia loop
  useEffect(() => {
    if (count === 0) return;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isDraggingRef.current) {
        const diff = targetRef.current - positionRef.current;
        if (Math.abs(diff) > 0.0008) {
          // Smooth critically-damped exponential approach
          const smoothing = 1 - Math.exp(-9.5 * dt);
          positionRef.current += diff * smoothing;
          setPosition(positionRef.current);

          // Announce nearest center item live as rail glides
          const nearestIdx = Math.round(wrapIndex(positionRef.current, count)) % count;
          const nearestId = items[nearestIdx]?.id;
          if (nearestId && nearestId !== lastAnnouncedRef.current) {
            lastAnnouncedRef.current = nearestId;
            onActiveChange(nearestId);
          }
        } else if (positionRef.current !== targetRef.current) {
          positionRef.current = targetRef.current;
          setPosition(positionRef.current);
          const nearestIdx = Math.round(wrapIndex(positionRef.current, count)) % count;
          const nearestId = items[nearestIdx]?.id;
          if (nearestId && nearestId !== lastAnnouncedRef.current) {
            lastAnnouncedRef.current = nearestId;
            onActiveChange(nearestId);
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [count, items, onActiveChange]);

  const stepBy = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      const base = Math.round(targetRef.current);
      targetRef.current = base + delta;
      velocityRef.current = 0;
    },
    [count]
  );

  const jumpToIndex = useCallback(
    (idx: number) => {
      if (count === 0) return;
      const current = wrapIndex(positionRef.current, count);
      const diff = wrappedOffset(idx, current, count);
      targetRef.current = positionRef.current + diff;
      velocityRef.current = 0;
    },
    [count]
  );

  // Pointer drag / touch swipe handlers (works seamlessly on mouse + mobile touch)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    // Ignore drags starting directly on arrow buttons
    if ((e.target as HTMLElement).closest('button[data-rail-nav]')) return;
    isDraggingRef.current = true;
    setIsDraggingUI(true);
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = positionRef.current;
    dragDistanceRef.current = 0;
    lastMoveXRef.current = e.clientX;
    lastMoveTimeRef.current = performance.now();
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));

    const sensitivity = isMobile ? 185 : 255;
    const nextPos = dragStartPosRef.current - dx / sensitivity;
    positionRef.current = nextPos;
    targetRef.current = nextPos;
    setPosition(nextPos);

    const now = performance.now();
    const dt = Math.max(1, now - lastMoveTimeRef.current);
    const instVel = -(e.clientX - lastMoveXRef.current) / sensitivity / (dt / 1000);
    velocityRef.current = velocityRef.current * 0.65 + instVel * 0.35;
    lastMoveXRef.current = e.clientX;
    lastMoveTimeRef.current = now;

    // Live-update center product metadata during drag
    const nearestIdx = Math.round(wrapIndex(positionRef.current, count)) % count;
    const nearestId = items[nearestIdx]?.id;
    if (nearestId && nearestId !== lastAnnouncedRef.current) {
      lastAnnouncedRef.current = nearestId;
      onActiveChange(nearestId);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingUI(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released
    }

    // Apply momentum glide clamped to ±2 items so a quick swipe feels lively yet controlled
    const momentumOffset = Math.max(-2, Math.min(2, velocityRef.current * 0.24));
    targetRef.current = Math.round(positionRef.current + momentumOffset);
  };

  // Horizontal mouse wheel / trackpad gesture support
  const wheelLockRef = useRef<number>(0);
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    const horizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!horizontalIntent) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 160) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 14) {
      stepBy(delta > 0 ? 1 : -1);
      wheelLockRef.current = now;
    }
  };

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'ArrowLeft') {
        stepBy(-1);
      } else if (e.key === 'ArrowRight') {
        stepBy(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepBy]);

  // Determine active centered product
  const centerIndex = count > 0 ? Math.round(wrapIndex(position, count)) % count : 0;
  const activeProduct = items[centerIndex] ?? items[0];

  // Auto-center active thumbnail pill inside bottom strip
  useEffect(() => {
    const strip = thumbStripRef.current;
    if (!strip || !activeProduct) return;
    const el = strip.querySelector<HTMLButtonElement>(`[data-thumb="${activeProduct.id}"]`);
    if (el) {
      const targetScroll = el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2;
      strip.scrollTo({ left: targetScroll, behavior: 'smooth' });
    }
  }, [activeProduct]);

  // Sibling colour variants in the same category (so colour dots switch smoothly between colours)
  const siblingVariants = useMemo(() => {
    if (!activeProduct) return [];
    return allProducts.filter((p) => p.category === activeProduct.category);
  }, [activeProduct, allProducts]);

  // Matching opposite-category piece in the exact same colour
  const matchingPiece = useMemo(() => {
    if (!activeProduct?.matchingProductId) return null;
    return allProducts.find((p) => p.id === activeProduct.matchingProductId) ?? null;
  }, [activeProduct, allProducts]);

  // Compute SVG curved steel rail path matching garment hook curve exactly
  const railSvgWidth = Math.max(stageWidth, 320);
  const railCenterX = railSvgWidth / 2;
  const railSpanHalf = Math.min(railSvgWidth * 0.56, isMobile ? 250 : 620);
  const railStartX = railCenterX - railSpanHalf;
  const railEndX = railCenterX + railSpanHalf;
  const railSideY = railApexY + railEdgeDrop * 1.15;
  // Quadratic curve whose midpoint at x=center sits right at railApexY
  const railControlY = 2 * railApexY - railSideY;

  if (!activeProduct) {
    return null;
  }

  const isWishlisted = wishlistIds.includes(activeProduct.id);
  const hasDiscount =
    typeof activeProduct.oldPrice === 'number' && activeProduct.oldPrice > activeProduct.price;

  return (
    <div className="relative w-full overflow-hidden">
      {/* ================================================================
          3D CURVED CLOTHING RAIL STAGE
         ================================================================ */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onWheel={handleWheel}
        role="region"
        aria-roledescription="carousel"
        aria-label="3D curved clothing rail"
        style={{
          height: `${stageHeight}px`,
          perspective: isMobile ? '980px' : '1380px',
          touchAction: 'pan-y',
        }}
        className={`relative mx-auto w-full max-w-[1440px] select-none ${
          isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Subtle curved studio floor plane */}
        <div
          aria-hidden="true"
          className="studio-floor pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
        />

        {/* Subtle floor horizon arc line */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${railSvgWidth} ${stageHeight}`}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id="railSteelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1A1917" stopOpacity="0" />
              <stop offset="10%" stopColor="#262421" stopOpacity="0.82" />
              <stop offset="50%" stopColor="#141311" stopOpacity="1" />
              <stop offset="90%" stopColor="#262421" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#1A1917" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="railHighlightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id="railShadowBlur" x="-10%" y="-40%" width="120%" height="260%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* Soft wall shadow cast behind the curved rail */}
          <path
            d={`M ${railStartX} ${railSideY + 14} Q ${railCenterX} ${railControlY + 14} ${railEndX} ${railSideY + 14}`}
            fill="none"
            stroke="rgba(23, 22, 20, 0.14)"
            strokeWidth={isMobile ? 5 : 7}
            strokeLinecap="round"
            filter="url(#railShadowBlur)"
          />

          {/* Main curved boutique clothing rail bar */}
          <path
            d={`M ${railStartX} ${railSideY} Q ${railCenterX} ${railControlY} ${railEndX} ${railSideY}`}
            fill="none"
            stroke="url(#railSteelGrad)"
            strokeWidth={isMobile ? 4.5 : 6}
            strokeLinecap="round"
          />

          {/* Top specular brushed highlight along the curved bar */}
          <path
            d={`M ${railStartX} ${railSideY - 1.2} Q ${railCenterX} ${railControlY - 1.2} ${railEndX} ${railSideY - 1.2}`}
            fill="none"
            stroke="url(#railHighlightGrad)"
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        </svg>

        {/* Left & Right arrow controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              data-rail-nav="prev"
              onClick={() => stepBy(-1)}
              aria-label="Previous garment"
              className="absolute left-2 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#DFD9CE] bg-[#FFFFFF]/88 text-[#171614] shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#171614] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40 sm:left-6 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              data-rail-nav="next"
              onClick={() => stepBy(1)}
              aria-label="Next garment"
              className="absolute right-2 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#DFD9CE] bg-[#FFFFFF]/88 text-[#171614] shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#171614] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40 sm:right-6 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </>
        )}

        {/* 3D Positioned Hanging Garments */}
        <div
          className="relative h-full w-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {items.map((product, index) => {
            const offset =
              count === 1 ? 0 : wrappedOffset(index, position, count);
            const absOffset = Math.abs(offset);

            if (absOffset > maxVisibleOffset + 0.35) {
              return null;
            }

            const angle = offset * angleStep;
            const translateX = Math.sin(angle) * radiusX;
            const translateZ = (Math.cos(angle) - 1) * radiusZ;

            // Compute exact point on the SVG quadratic rail parabola for this garment's X
            const normX = Math.max(-1, Math.min(1, translateX / railSpanHalf));
            const hookAnchorY = railApexY + (railSideY - railApexY) * (normX * normX);

            // Smooth perspective rotation, scaling, depth blur & opacity
            const rotateY = Math.max(-52, Math.min(52, -offset * (isMobile ? 27 : 23)));
            const scale = Math.max(0.62, 1.02 - absOffset * (isMobile ? 0.19 : 0.15));
            const opacity =
              absOffset > maxVisibleOffset
                ? Math.max(0, 1 - (absOffset - maxVisibleOffset) / 0.35)
                : absOffset > 1.7
                  ? 0.88 - (absOffset - 1.7) * 0.32
                  : 1 - absOffset * 0.08;
            const blurPx = absOffset < 0.2 ? 0 : Math.min(2.6, (absOffset - 0.18) * 1.15);
            const brightness = absOffset < 0.25 ? 1 : Math.max(0.86, 1 - absOffset * 0.06);
            const isCenter = absOffset < 0.36;
            const zIndex = Math.round(100 - absOffset * 20);
            const itemHasSale =
              typeof product.oldPrice === 'number' && product.oldPrice > product.price;

            return (
              <div
                key={product.id}
                role="group"
                aria-label={`${product.name}, ${formatPKR(product.price)}`}
                onClick={() => {
                  // Ignore click event if user was dragging the rail
                  if (dragDistanceRef.current > 8) return;
                  if (isCenter) {
                    onInspectProduct(product);
                  } else {
                    jumpToIndex(index);
                  }
                }}
                style={{
                  width: `${garmentWidth}px`,
                  top: `${hookAnchorY}px`,
                  left: '50%',
                  zIndex,
                  opacity,
                  transformOrigin: '50% 0%',
                  transform: `translate3d(calc(-50% + ${translateX.toFixed(1)}px), 0px, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  filter: `blur(${blurPx.toFixed(2)}px) brightness(${brightness.toFixed(2)})`,
                  willChange: 'transform, opacity, filter',
                }}
                className={`absolute cursor-pointer ${
                  isCenter ? 'pointer-events-auto' : 'pointer-events-auto'
                }`}
              >
                {/* Gentle hanging sway wrapper */}
                <div
                  className={isDraggingUI ? '' : 'animate-garment-sway'}
                  style={{
                    animationDelay: `${(index * 0.9) % 5.8}s`,
                  }}
                >
                  {/* Realistic hanger hook + clasp hugging the curved steel rail */}
                  <div
                    aria-hidden="true"
                    className="relative mx-auto flex flex-col items-center"
                    style={{ height: `${hookLength}px` }}
                  >
                    {/* Tiny hook ring wrapping over the bar */}
                    <div className="h-[8px] w-[7px] -mt-[4px] rounded-full border-[1.8px] border-[#1E1C1A] bg-transparent shadow-sm" />
                    {/* Vertical dark-steel hook stem down into the black wooden hanger */}
                    <div className="w-[1.8px] flex-1 bg-gradient-to-b from-[#171614] via-[#2C2A27] to-[#171614]" />
                  </div>

                  {/* Background-removed garment cutout for the carousel rail */}
                  <div
                    className="relative mx-auto transition-transform duration-300"
                    style={{
                      width: `${garmentWidth}px`,
                      height: `${garmentHeight}px`,
                      marginTop: '-3px',
                    }}
                  >
                    <img
                      src={product.cutout}
                      alt={product.name}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain object-top drop-shadow-[0_18px_18px_rgba(36,30,24,0.18)]"
                    />
                  </div>

                  {/* Subtle inverted floor reflection under center garment */}
                  {isCenter && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none mx-auto -mt-3 h-10 w-[68%] overflow-hidden opacity-[0.11] sm:h-12"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 100%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 100%)',
                      }}
                    >
                      <img
                        src={product.cutout}
                        alt=""
                        draggable={false}
                        className="h-[280px] w-full scale-y-[-1] object-contain object-bottom blur-[1.4px]"
                      />
                    </div>
                  )}

                  {/* Subtle Sale indicator pinned cleanly as unboxed micro-tag on focused item */}
                  {isCenter && itemHasSale && (
                    <div className="pointer-events-none absolute right-5 top-8 sm:right-7 sm:top-10">
                      <span className="bg-[#8B3328] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FAF9F6] shadow-sm">
                        Sale
                      </span>
                    </div>
                  )}
                </div>

                {/* Soft elliptical studio floor shadow anchored beneath the hanging piece */}
                <div
                  aria-hidden="true"
                  style={{
                    opacity: isCenter ? 0.24 : 0.13,
                  }}
                  className="pointer-events-none mx-auto -mt-5 h-3.5 w-[56%] rounded-full bg-[#241E18] blur-[10px]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle drag hint */}
      {count > 1 && (
        <div className="pointer-events-none relative z-20 -mt-2 mb-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#7C766D] sm:mb-4">
          <MoveHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>Drag, scroll, or tap garments · Click center piece for details</span>
        </div>
      )}

      {/* ================================================================
          CENTER PRODUCT CONSOLE (Info · Colour Dots · Size · Add to Bag)
         ================================================================ */}
      <div className="relative z-20 mx-auto max-w-[1160px] px-4 pb-6 pt-1 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[780px] flex-col items-center gap-5 border-t border-[#E3DDD2] pt-5 text-center sm:pt-6">
          {/* Kicker + Title + Price */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#6C675F]">
              <span>{activeProduct.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeProduct.colourName}</span>
              {hasDiscount && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#8B3328]">On Sale</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onInspectProduct(activeProduct)}
              className="group font-serif text-[30px] font-semibold leading-[1.08] tracking-[-0.015em] text-[#171614] transition-opacity hover:opacity-75 sm:text-[38px]"
            >
              {activeProduct.name}
            </button>

            <div className="mt-0.5 flex items-baseline gap-2.5 tabular-nums">
              <span className="text-[20px] font-semibold text-[#171614] sm:text-[22px]">
                {formatPKR(activeProduct.price)}
              </span>
              {hasDiscount && activeProduct.oldPrice && (
                <span className="text-[14px] text-[#8B847A] line-through">
                  {formatPKR(activeProduct.oldPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Colour Dots + Size Selector row */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {/* Colour switcher dots (slides rail smoothly to chosen colour) */}
            <div className="flex items-center gap-2.5">
              <span className="text-[12px] font-medium text-[#6C675F]">Colour</span>
              <div className="flex items-center gap-2" role="radiogroup" aria-label="Choose colour">
                {siblingVariants.map((variant) => {
                  const selected = variant.id === activeProduct.id;
                  const isLight = variant.colourHex.toLowerCase() === '#eceae1';
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={variant.colourName}
                      title={variant.colourName}
                      onClick={() => {
                        const localIdx = items.findIndex((p) => p.id === variant.id);
                        if (localIdx !== -1) {
                          jumpToIndex(localIdx);
                        } else {
                          onJumpToProduct(variant.id);
                        }
                      }}
                      className={`flex h-7 w-7 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/50 ${
                        selected
                          ? 'ring-2 ring-[#171614] ring-offset-2 ring-offset-[#F6F4EF]'
                          : 'hover:scale-110'
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full ${
                          isLight ? 'border border-[#C9C2B4]' : 'border border-black/10'
                        }`}
                        style={{ backgroundColor: variant.colourHex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size selector */}
            <div className="flex items-center gap-2.5">
              <span className="text-[12px] font-medium text-[#6C675F]">Size</span>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Select size">
                {activeProduct.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSizeChange(size)}
                      className={`h-9 min-w-[40px] rounded-full border px-3 text-[12px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/50 ${
                        active
                          ? 'border-[#171614] bg-[#171614] text-[#FAF9F6]'
                          : 'border-[#D7D0C4] bg-white/80 text-[#171614] hover:border-[#171614]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex w-full max-w-[460px] flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onAddToCart(activeProduct, selectedSize)}
              className="flex h-12 flex-1 min-w-[180px] items-center justify-center gap-2 rounded-full bg-[#171614] px-7 text-[13px] font-semibold tracking-[0.01em] text-[#FAF9F6] transition-all hover:bg-[#2C2925] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/50 focus-visible:ring-offset-2"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
              <span>Add to Bag</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(activeProduct.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/50 ${
                isWishlisted
                  ? 'border-[#171614] bg-[#171614] text-[#FAF9F6]'
                  : 'border-[#D7D0C4] bg-white/80 text-[#171614] hover:border-[#171614]'
              }`}
            >
              <Heart
                className="h-[18px] w-[18px]"
                strokeWidth={1.7}
                fill={isWishlisted ? 'currentColor' : 'none'}
              />
            </button>

            <button
              type="button"
              onClick={() => onInspectProduct(activeProduct)}
              className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-[#D7D0C4] bg-white/80 px-5 text-[13px] font-medium text-[#171614] transition-colors hover:border-[#171614] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/50"
            >
              <Plus className="h-4 w-4" strokeWidth={1.7} />
              <span>Details</span>
            </button>
          </div>

          {/* Matching set shortcut */}
          {matchingPiece && (
            <button
              type="button"
              onClick={() => {
                const localIdx = items.findIndex((p) => p.id === matchingPiece.id);
                if (localIdx !== -1) {
                  jumpToIndex(localIdx);
                } else {
                  onJumpToProduct(matchingPiece.id);
                }
              }}
              className="text-[12px] font-medium text-[#5C574F] underline decoration-[#C8C0B2] underline-offset-4 transition-colors hover:text-[#171614] hover:decoration-[#171614]"
            >
              Pair with matching {matchingPiece.name} ({formatPKR(matchingPiece.price)})
            </button>
          )}
        </div>

        {/* Bottom thumbnail strip to jump straight to any garment */}
        <div
          ref={thumbStripRef}
          className="no-scrollbar mt-7 flex items-center justify-start gap-2.5 overflow-x-auto pb-1 sm:justify-center sm:gap-3"
          aria-label="Jump to garment"
        >
          {items.map((product, index) => {
            const active = product.id === activeProduct.id;
            return (
              <button
                key={product.id}
                type="button"
                data-thumb={product.id}
                onClick={() => jumpToIndex(index)}
                className={`group flex shrink-0 items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-3.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40 ${
                  active
                    ? 'border-[#171614] bg-[#171614] text-[#FAF9F6] shadow-sm'
                    : 'border-[#DFD9CE] bg-white/80 text-[#3A3732] hover:border-[#171614]/60 hover:bg-white'
                }`}
              >
                <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#F5F3EE]">
                  <img
                    src={product.image}
                    alt={product.shortName}
                    referrerPolicy="no-referrer"
                    style={{ transform: `translateY(-${product.cropTopPercent}%)` }}
                    className="garment-blend h-[125%] w-full object-cover object-top"
                  />
                </span>
                <span className="text-[12px] font-medium whitespace-nowrap">
                  {product.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
