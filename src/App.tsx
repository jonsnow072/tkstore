import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import CartDrawer from './components/CartDrawer';
import ClothingRail3D from './components/ClothingRail3D';
import CollectionSection from './components/CollectionSection';
import Footer from './components/Footer';
import Header from './components/Header';
import ProductModal from './components/ProductModal';
import SearchOverlay from './components/SearchOverlay';
import WishlistDrawer from './components/WishlistDrawer';
import {
  buildWhatsAppUrl,
  products,
  storeConfig,
  type GarmentSize,
  type Product,
} from './data/storeConfig';
import type { CartItem, ConfirmedOrder, FilterKey } from './types';

const CART_STORAGE_KEY = 'ms_garments_cart_v1';
const WISHLIST_STORAGE_KEY = 'ms_garments_wishlist_v1';
const LAST_ORDER_STORAGE_KEY = 'ms_garments_last_order_v1';

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [activeProductId, setActiveProductId] = useState<string>(products[0].id);
  const [selectedSize, setSelectedSize] = useState<GarmentSize>('M');

  // Persisted cart & wishlist state
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );

  // Overlays & drawers
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Minimal feedback toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Sync cart & wishlist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [wishlistIds]);

  // Filtered list driving the 3D curved clothing rail
  const railProducts = useMemo(() => {
    if (activeFilter === 'all') return products;
    if (activeFilter === 'waistcoat') return products.filter((p) => p.category === 'waistcoat');
    if (activeFilter === 'coat') return products.filter((p) => p.category === 'coat');
    return products.filter((p) => typeof p.oldPrice === 'number' && p.oldPrice > p.price);
  }, [activeFilter]);

  // Ensure activeProductId stays valid when changing filters
  useEffect(() => {
    if (!railProducts.some((p) => p.id === activeProductId) && railProducts.length > 0) {
      setActiveProductId(railProducts[0].id);
    }
  }, [railProducts, activeProductId]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const handleAddToCart = useCallback(
    (product: Product, size: GarmentSize, quantity = 1) => {
      const key = `${product.id}__${size}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item
          );
        }
        return [...prev, { key, productId: product.id, size, quantity }];
      });
      showToast(`Added ${product.shortName} (${size}) to bag`);
      setCartOpen(true);
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const item = products.find((p) => p.id === productId);
        if (exists) {
          if (item) showToast(`Removed ${item.shortName} from saved`);
          return prev.filter((id) => id !== productId);
        }
        if (item) showToast(`Saved ${item.shortName} to wishlist`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const handleOrderConfirmed = useCallback((order: ConfirmedOrder) => {
    try {
      window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const handleFocusOnRail = useCallback((productId: string) => {
    setActiveFilter('all');
    setActiveProductId(productId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleHeaderNav = useCallback((target: 'new' | 'waistcoat' | 'coat' | 'sale' | 'contact') => {
    if (target === 'contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const nextFilter: FilterKey = target === 'new' ? 'all' : target;
    setActiveFilter(nextFilter);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const heroFilterTabs: Array<{ key: FilterKey; label: string }> = [
    { key: 'all', label: `All (${products.length})` },
    {
      key: 'waistcoat',
      label: `Waistcoats (${products.filter((p) => p.category === 'waistcoat').length})`,
    },
    { key: 'coat', label: `Coats (${products.filter((p) => p.category === 'coat').length})` },
    {
      key: 'sale',
      label: `Sale (${products.filter((p) => typeof p.oldPrice === 'number' && p.oldPrice > p.price).length})`,
    },
  ];

  return (
    <div id="top" className="min-h-screen bg-[#F6F4EF] text-[#171614]">
      <Header
        activeFilter={activeFilter}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onSelectNav={handleHeaderNav}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        {/* ================================================================
            HERO + 3D CURVED CLOTHING RAIL SHOWCASE
           ================================================================ */}
        <section
          aria-labelledby="hero-heading"
          className="studio-spotlight relative w-full overflow-hidden pb-6 pt-5 sm:pb-10 sm:pt-7"
        >
          {/* Minimal centered editorial hero heading above the curved rail */}
          <div className="mx-auto flex max-w-[820px] flex-col items-center px-4 text-center sm:px-6">
            <h1
              id="hero-heading"
              className="font-serif text-[36px] font-semibold leading-[1.04] tracking-[-0.02em] text-[#171614] [text-wrap:balance] sm:text-[50px]"
            >
              {activeFilter === 'all' && storeConfig.heroTitle}
              {activeFilter === 'waistcoat' && 'Band-Collar Waistcoats'}
              {activeFilter === 'coat' && 'Double-Breasted Coats'}
              {activeFilter === 'sale' && 'Seasonal Sale'}
            </h1>
            <p className="mt-1.5 text-[13px] text-[#6C675F] sm:text-[15px]">
              {storeConfig.heroSubtitle}
            </p>

            {/* Category switcher tabs driving the 3D rail */}
            <div
              role="tablist"
              aria-label="Clothing rail categories"
              className="mt-4 flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#DFD9CE] bg-white/75 p-1 backdrop-blur-sm"
            >
              {heroFilterTabs.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171614]/40 ${
                      active
                        ? 'bg-[#171614] text-[#FAF9F6]'
                        : 'text-[#5C574F] hover:text-[#171614]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive 3D Curved Clothing Rail */}
          <div className="mt-3 sm:mt-4">
            <ClothingRail3D
              items={railProducts}
              allProducts={products}
              activeProductId={activeProductId}
              selectedSize={selectedSize}
              wishlistIds={wishlistIds}
              onActiveChange={setActiveProductId}
              onSizeChange={setSelectedSize}
              onInspectProduct={setInspectedProduct}
              onAddToCart={(product, size) => handleAddToCart(product, size, 1)}
              onToggleWishlist={handleToggleWishlist}
              onJumpToProduct={handleFocusOnRail}
            />
          </div>
        </section>

        {/* Scrollable Promises Strip + Complete Collection Grid */}
        <CollectionSection
          products={products}
          activeFilter={activeFilter}
          wishlistIds={wishlistIds}
          onFilterChange={setActiveFilter}
          onInspectProduct={setInspectedProduct}
          onAddToCart={(product, size) => handleAddToCart(product, size, 1)}
          onToggleWishlist={handleToggleWishlist}
          onFocusOnRail={handleFocusOnRail}
        />
      </main>

      <Footer
        onSelectNav={(target) => {
          handleHeaderNav(target);
        }}
      />

      {/* Quiet floating WhatsApp button (compact mobile-safe bottom-right trigger) */}
      <a
        href={buildWhatsAppUrl(
          `Assalam-o-Alaikum ${storeConfig.name}, I would like help choosing a size or placing an order.`
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order or ask on WhatsApp"
        className="fixed bottom-4 right-4 z-30 flex h-11 items-center gap-2 rounded-full border border-[#1E5C39]/25 bg-[#1F6A40] px-4 text-[12px] font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] sm:bottom-6 sm:right-6"
      >
        <MessageCircle className="h-4 w-4" strokeWidth={1.9} />
        <span className="hidden sm:inline">WhatsApp Order</span>
      </a>

      {/* Transient confirmation toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#171614] px-4 py-2.5 text-[12px] font-medium text-[#FAF9F6] shadow-xl whitespace-nowrap animate-fade-in sm:bottom-6"
        >
          <Check className="h-3.5 w-3.5 text-[#7BD19B]" strokeWidth={2.2} />
          <span>{toast}</span>
        </div>
      )}

      {/* Interactive Overlays & Drawers */}
      <ProductModal
        product={inspectedProduct}
        allProducts={products}
        initialSize={selectedSize}
        wishlistIds={wishlistIds}
        onClose={() => setInspectedProduct(null)}
        onSelectProduct={(next) => {
          setInspectedProduct(next);
          if (railProducts.some((p) => p.id === next.id)) {
            setActiveProductId(next.id);
          }
        }}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={products}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <WishlistDrawer
        open={wishlistOpen}
        wishlistIds={wishlistIds}
        products={products}
        defaultSize={selectedSize}
        onClose={() => setWishlistOpen(false)}
        onToggleWishlist={handleToggleWishlist}
        onMoveToCart={(product, size) => handleAddToCart(product, size, 1)}
        onInspectProduct={setInspectedProduct}
      />

      <SearchOverlay
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(product) => setInspectedProduct(product)}
      />
    </div>
  );
}
