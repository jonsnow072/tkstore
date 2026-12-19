import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatPKR,
  storeConfig,
  type Product,
} from '../data/storeConfig';
import type { CartItem, ConfirmedOrder, PaymentMethod } from '../types';

type DrawerStep = 'cart' | 'checkout' | 'success';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderConfirmed: (order: ConfirmedOrder) => void;
}

const POPULAR_CITIES = [
  'Faisalabad',
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Multan',
  'Gujranwala',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Bahawalpur',
  'Sargodha',
];

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  note: string;
}> = [
  { id: 'cod', label: 'Cash on Delivery', note: 'Pay in cash when your parcel arrives' },
  { id: 'jazzcash', label: 'JazzCash Transfer', note: 'Send payment before dispatch' },
  { id: 'easypaisa', label: 'EasyPaisa Transfer', note: 'Send payment before dispatch' },
];

export default function CartDrawer({
  open,
  items,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  // Checkout form fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Faisalabad');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [formError, setFormError] = useState('');

  // Reset to cart view when reopened (unless showing the fresh confirmation)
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

  useEffect(() => {
    if (open && step === 'success' && items.length > 0) {
      setStep('cart');
    }
  }, [open, items.length, step]);

  const enrichedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter((entry): entry is CartItem & { product: Product } => entry !== null);
  }, [items, products]);

  const subtotal = enrichedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const qualifiesForFreeDelivery = subtotal >= storeConfig.freeDeliveryThreshold;
  const deliveryFee =
    enrichedItems.length === 0 || qualifiesForFreeDelivery
      ? 0
      : storeConfig.standardDeliveryFee;
  const total = subtotal + deliveryFee;
  const freeDeliveryRemaining = Math.max(0, storeConfig.freeDeliveryThreshold - subtotal);

  const buildCartWhatsAppMessage = () => {
    const lines = [
      `Assalam-o-Alaikum ${storeConfig.name},`,
      `I would like to place an order:`,
      '',
      ...enrichedItems.map(
        (entry) =>
          `• ${entry.product.name} (${entry.product.colourName}) — Size ${entry.size} × ${entry.quantity} = ${formatPKR(entry.product.price * entry.quantity)}`
      ),
      '',
      `Subtotal: ${formatPKR(subtotal)}`,
      `Delivery: ${deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}`,
      `Total: ${formatPKR(total)}`,
    ];
    return lines.join('\n');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!city.trim()) {
      setFormError('Please enter your city.');
      return;
    }
    if (!address.trim() || address.trim().length < 8) {
      setFormError('Please enter your complete delivery address.');
      return;
    }

    setFormError('');
    const orderId = `MS-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: ConfirmedOrder = {
      orderId,
      createdAt: new Date().toLocaleString('en-PK', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      notes: notes.trim() || undefined,
      paymentMethod,
      items: enrichedItems.map((e) => ({
        product: e.product,
        size: e.size,
        quantity: e.quantity,
      })),
      subtotal,
      deliveryFee,
      total,
    };

    setConfirmedOrder(newOrder);
    onOrderConfirmed(newOrder);
    onClearCart();
    setStep('success');
  };

  const handleClose = () => {
    onClose();
    if (step === 'success') {
      setTimeout(() => setStep('cart'), 260);
    }
  };

  if (!open) return null;

  const paymentLabel = (method: PaymentMethod) =>
    PAYMENT_OPTIONS.find((p) => p.id === method)?.label ?? 'Cash on Delivery';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Dimmed overlay */}
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={handleClose}
        className="absolute inset-0 bg-[#171614]/45 backdrop-blur-[2px] animate-fade-in"
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-[#FAF9F6] shadow-2xl animate-slide-in-right">
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to bag"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#171614] hover:bg-[#ECE8E0]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-serif text-[24px] font-semibold leading-none text-[#171614]">
              {step === 'cart' && `Your Bag (${enrichedItems.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'success' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#171614] hover:bg-[#ECE8E0]"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* ============================================================
            STEP 1: CART ITEMS
           ============================================================ */}
        {step === 'cart' && (
          <>
            {enrichedItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                <ShoppingBag className="h-10 w-10 text-[#BFB8AB]" strokeWidth={1.3} />
                <p className="font-serif text-[24px] font-semibold text-[#171614]">
                  Your bag is empty
                </p>
                <p className="text-[13px] text-[#6C675F]">
                  Spin the 3D rail to explore our tailored waistcoats and double-breasted coats.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-2 rounded-full bg-[#171614] px-6 py-2.5 text-[13px] font-semibold text-[#FAF9F6] hover:bg-[#2E2B27]"
                >
                  Browse Collection
                </button>
              </div>
            ) : (
              <>
                {/* Free delivery progress note */}
                <div className="border-b border-[#EFECE6] bg-[#F3F0EA] px-5 py-2.5 text-[12px] text-[#4E4A44] sm:px-6">
                  {qualifiesForFreeDelivery ? (
                    <span className="font-medium text-[#171614]">
                      You have unlocked free delivery across Pakistan.
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="tabular-nums text-[#171614]">
                        {formatPKR(freeDeliveryRemaining)}
                      </strong>{' '}
                      more for free delivery across Pakistan.
                    </span>
                  )}
                </div>

                {/* Item list */}
                <div className="flex-1 divide-y divide-[#E5E0D8] overflow-y-auto px-5 sm:px-6">
                  {enrichedItems.map((entry) => (
                    <div key={entry.key} className="flex gap-4 py-4">
                      <div className="h-24 w-[76px] shrink-0 overflow-hidden bg-[#F2EFE9]">
                        <img
                          src={entry.product.image}
                          alt={entry.product.name}
                          referrerPolicy="no-referrer"
                          style={{
                            transform: `translateY(-${entry.product.cropTopPercent}%)`,
                          }}
                          className="garment-blend h-[120%] w-full object-cover object-top"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-[#171614]">
                              {entry.product.name}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6C675F]">
                              {entry.product.colourName} · Size {entry.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(entry.key)}
                            aria-label={`Remove ${entry.product.name}`}
                            className="p-1 text-[#8B847A] transition-colors hover:text-[#8B3328]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex h-8 items-center rounded-full border border-[#D7D0C4] bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(entry.key, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-full w-8 items-center justify-center text-[#171614] hover:bg-[#F3F0EA] rounded-l-full"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-[12px] font-semibold tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(entry.key, 1)}
                              aria-label="Increase quantity"
                              className="flex h-full w-8 items-center justify-center text-[#171614] hover:bg-[#F3F0EA] rounded-r-full"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-[14px] font-semibold text-[#171614] tabular-nums">
                            {formatPKR(entry.product.price * entry.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary & actions */}
                <div className="border-t border-[#E5E0D8] bg-white px-5 py-5 sm:px-6">
                  <div className="flex flex-col gap-2 text-[13px]">
                    <div className="flex justify-between text-[#5C574F]">
                      <span>Subtotal</span>
                      <span className="tabular-nums text-[#171614]">{formatPKR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#5C574F]">
                      <span>Delivery</span>
                      <span className="tabular-nums text-[#171614]">
                        {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between border-t border-[#EFECE6] pt-2.5 text-[15px] font-semibold text-[#171614]">
                      <span>Total</span>
                      <span className="tabular-nums">{formatPKR(total)}</span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-[12px] text-[#6C675F]">{storeConfig.deliveryNote}</p>

                  <div className="mt-4 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="flex h-12 w-full items-center justify-center rounded-full bg-[#171614] text-[13px] font-semibold text-[#FAF9F6] transition-colors hover:bg-[#2E2B27]"
                    >
                      Proceed to Checkout · {formatPKR(total)}
                    </button>

                    <a
                      href={buildWhatsAppUrl(buildCartWhatsAppMessage())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#C9C2B4] bg-[#FAF9F6] text-[13px] font-medium text-[#171614] transition-colors hover:border-[#171614]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#236B42]" strokeWidth={1.8} />
                      <span>Order via WhatsApp</span>
                    </a>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ============================================================
            STEP 2: CHECKOUT FORM
           ============================================================ */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-[12px] font-medium text-[#4E4A44]"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Muhammad Usman"
                  className="h-11 w-full border border-[#D7D0C4] bg-white px-3.5 text-[14px] text-[#171614] placeholder:text-[#9D968B] focus:border-[#171614] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1.5 block text-[12px] font-medium text-[#4E4A44]"
                >
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300 1234567"
                  className="h-11 w-full border border-[#D7D0C4] bg-white px-3.5 text-[14px] text-[#171614] tabular-nums placeholder:text-[#9D968B] focus:border-[#171614] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="mb-1.5 block text-[12px] font-medium text-[#4E4A44]"
                >
                  City *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  list="pakistan-cities"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Faisalabad"
                  className="h-11 w-full border border-[#D7D0C4] bg-white px-3.5 text-[14px] text-[#171614] placeholder:text-[#9D968B] focus:border-[#171614] focus:outline-none"
                />
                <datalist id="pakistan-cities">
                  {POPULAR_CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 block text-[12px] font-medium text-[#4E4A44]"
                >
                  Complete Delivery Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Street / Sector / Nearby Landmark"
                  className="w-full resize-none border border-[#D7D0C4] bg-white px-3.5 py-2.5 text-[14px] text-[#171614] placeholder:text-[#9D968B] focus:border-[#171614] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="mb-1.5 block text-[12px] font-medium text-[#4E4A44]"
                >
                  Order Note (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred call time or gift note"
                  className="h-11 w-full border border-[#D7D0C4] bg-white px-3.5 text-[14px] text-[#171614] placeholder:text-[#9D968B] focus:border-[#171614] focus:outline-none"
                />
              </div>

              {/* Payment method choice */}
              <div className="pt-1">
                <p className="mb-2 text-[12px] font-medium text-[#4E4A44]">Payment Method *</p>
                <div className="flex flex-col gap-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const selected = paymentMethod === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-start gap-3 border px-3.5 py-3 transition-colors ${
                          selected
                            ? 'border-[#171614] bg-white'
                            : 'border-[#E5E0D8] bg-[#FAF9F6] hover:border-[#C9C2B4]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={option.id}
                          checked={selected}
                          onChange={() => setPaymentMethod(option.id)}
                          className="mt-1 accent-[#171614]"
                        />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#171614]">{option.label}</p>
                          <p className="text-[12px] text-[#6C675F]">{option.note}</p>
                          {selected && option.id === 'jazzcash' && (
                            <p className="mt-1.5 text-[12px] text-[#171614] tabular-nums">
                              JazzCash: <strong>{storeConfig.payments.jazzCashNumber}</strong> (
                              {storeConfig.payments.jazzCashTitle})
                            </p>
                          )}
                          {selected && option.id === 'easypaisa' && (
                            <p className="mt-1.5 text-[12px] text-[#171614] tabular-nums">
                              EasyPaisa: <strong>{storeConfig.payments.easyPaisaNumber}</strong> (
                              {storeConfig.payments.easyPaisaTitle})
                            </p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <p className="text-[12px] font-medium text-[#8B3328]">{formError}</p>
              )}
            </div>

            {/* Sticky checkout submit footer */}
            <div className="border-t border-[#E5E0D8] bg-white px-5 py-4 sm:px-6">
              <div className="mb-3 flex items-center justify-between text-[14px] font-semibold text-[#171614]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center rounded-full bg-[#171614] text-[13px] font-semibold text-[#FAF9F6] transition-colors hover:bg-[#2E2B27]"
              >
                Place Order
              </button>
            </div>
          </form>
        )}

        {/* ============================================================
            STEP 3: ORDER CONFIRMED RECEIPT
           ============================================================ */}
        {step === 'success' && confirmedOrder && (
          <div className="flex flex-1 flex-col overflow-y-auto px-5 py-6 sm:px-6">
            <div className="flex flex-col items-center border-b border-[#E5E0D8] pb-5 text-center">
              <CheckCircle2 className="h-11 w-11 text-[#236B42]" strokeWidth={1.6} />
              <p className="mt-3 text-[12px] font-medium text-[#6C675F] tabular-nums">
                Order #{confirmedOrder.orderId} · {confirmedOrder.createdAt}
              </p>
              <h3 className="mt-1 font-serif text-[28px] font-semibold text-[#171614]">
                Thank you, {confirmedOrder.customerName.split(' ')[0]}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5C574F]">
                Your order request has been recorded. Our Faisalabad team will confirm dispatch on{' '}
                <strong className="tabular-nums text-[#171614]">{confirmedOrder.phone}</strong>.
              </p>
            </div>

            <div className="divide-y divide-[#E5E0D8] py-4 text-[13px]">
              <div className="pb-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6C675F]">
                  Items Ordered
                </p>
                <ul className="mt-2 space-y-2">
                  {confirmedOrder.items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.size}`}
                      className="flex justify-between gap-2"
                    >
                      <span className="text-[#171614]">
                        {item.product.name} ({item.size}) × {item.quantity}
                      </span>
                      <span className="shrink-0 font-medium tabular-nums text-[#171614]">
                        {formatPKR(item.product.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 py-3.5">
                <div className="flex justify-between text-[#5C574F]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPKR(confirmedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5C574F]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {confirmedOrder.deliveryFee === 0
                      ? 'Free'
                      : formatPKR(confirmedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-[15px] font-semibold text-[#171614]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPKR(confirmedOrder.total)}</span>
                </div>
              </div>

              <div className="space-y-1 pt-3.5 text-[#4E4A44]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6C675F]">
                  Delivery Details
                </p>
                <p className="font-medium text-[#171614]">{confirmedOrder.customerName}</p>
                <p className="tabular-nums">{confirmedOrder.phone}</p>
                <p>
                  {confirmedOrder.address}, {confirmedOrder.city}
                </p>
                <p className="pt-1 text-[12px] text-[#6C675F]">
                  Payment: {paymentLabel(confirmedOrder.paymentMethod)}
                </p>
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-2.5 pt-4">
              <a
                href={buildWhatsAppUrl(
                  [
                    `Assalam-o-Alaikum ${storeConfig.name},`,
                    `I just placed Order #${confirmedOrder.orderId}:`,
                    ...confirmedOrder.items.map(
                      (i) =>
                        `• ${i.product.name} (${i.size}) × ${i.quantity} = ${formatPKR(i.product.price * i.quantity)}`
                    ),
                    `Total: ${formatPKR(confirmedOrder.total)}`,
                    `Payment: ${paymentLabel(confirmedOrder.paymentMethod)}`,
                    `Name: ${confirmedOrder.customerName}`,
                    `Phone: ${confirmedOrder.phone}`,
                    `Address: ${confirmedOrder.address}, ${confirmedOrder.city}`,
                  ].join('\n')
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#171614] text-[13px] font-semibold text-[#FAF9F6] transition-colors hover:bg-[#2E2B27]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
                <span>Send Order Summary on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="flex h-11 w-full items-center justify-center rounded-full border border-[#D7D0C4] bg-white text-[13px] font-medium text-[#171614] hover:border-[#171614]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
