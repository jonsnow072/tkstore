/**
 * ============================================================================
 * TKSTORE — CENTRAL STORE CONFIGURATION
 * ============================================================================
 * Edit store details, phone/WhatsApp number, delivery fees, payment accounts,
 * product names, prices, sale badges, and add new items right here.
 * All changes automatically reflect across the 3D rail, grid, cart & checkout.
 */

export type ProductCategory = 'waistcoat' | 'coat';
export type GarmentSize = 'S' | 'M' | 'L' | 'XL';

export interface Product {
  id: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  categoryLabel: string;
  colourName: string;
  colourHex: string;
  price: number; // Current selling price in PKR
  oldPrice?: number; // Optional crossed-out price (triggers Sale badge automatically)
  isNew?: boolean;
  /** Exact image path inside /public */
  image: string;
  /** Transparent background-removed cutout used only on the 3D carousel rail */
  cutout: string;
  /** Crop offset (percentage from top) so the photo's flat top bar sits cleanly above the frame */
  cropTopPercent: number;
  /** Optional linked matching piece in the opposite category (same colour) */
  matchingProductId?: string;
  /** Tailored product description shown in the detail modal */
  description: string;
  details: string[];
  fabric: string;
  sizes: GarmentSize[];
}

export const storeConfig = {
  /** Store branding (appears in header, hero, checkout & footer) */
  name: 'TKSTORE',
  shortWordmark: 'TKSTORE',
  heroTitle: 'New Arrivals',
  heroSubtitle: 'Tailored Waistcoats & Double-Breasted Coats — Imported Suiting Fabric',
  tagline: 'Faisalabad Tailoring House',

  /** Contact & WhatsApp ordering (replace with your real number in international format, no + or spaces) */
  phoneDisplay: '+92 300 0000000',
  whatsappNumber: '923000000000',
  email: 'orders@tkstore.pk',

  /** Store location & opening hours */
  address: 'Katchery Bazar, Rail Bazar Road, Faisalabad, Punjab, Pakistan',
  openingHours: 'Mon – Sat: 11:00 AM – 9:30 PM · Sun: 2:00 PM – 8:00 PM',

  /** Currency & delivery settings */
  currency: 'Rs',
  standardDeliveryFee: 250,
  freeDeliveryThreshold: 12000,
  deliveryNote: 'Cash on Delivery available across Pakistan (2–5 working days)',

  /** Payment account placeholders (shown only when customer selects digital transfer at checkout) */
  payments: {
    jazzCashNumber: '0300-0000000',
    jazzCashTitle: 'TKSTORE',
    easyPaisaNumber: '0345-0000000',
    easyPaisaTitle: 'TKSTORE',
  },

  /** Standard sizing reference in inches */
  sizeGuide: [
    { size: 'S' as GarmentSize, chest: '38"', shoulder: '17"', length: '27.5"' },
    { size: 'M' as GarmentSize, chest: '40"', shoulder: '17.8"', length: '28.5"' },
    { size: 'L' as GarmentSize, chest: '42"', shoulder: '18.5"', length: '29.5"' },
    { size: 'XL' as GarmentSize, chest: '45"', shoulder: '19.5"', length: '30.5"' },
  ],

  /** Store promise points shown below the 3D rail */
  promises: [
    {
      title: 'Imported Suiting Fabric',
      body: 'Breathable woven wool-blend suiting with structured drape and clean interior lining.',
    },
    {
      title: 'Cash on Delivery',
      body: 'Pay at your doorstep anywhere in Pakistan, or transfer easily via JazzCash & EasyPaisa.',
    },
    {
      title: 'Easy Size Exchange',
      body: 'Need a different fit? Exchange unworn pieces within 7 days of delivery with no hassle.',
    },
    {
      title: 'Nationwide Delivery',
      body: 'Dispatched securely from Faisalabad with garment cover protection in 2–5 working days.',
    },
  ],
};

/**
 * ============================================================================
 * PRODUCT CATALOG — ALL 9 REAL UPLOADED GARMENT PHOTOS
 * ============================================================================
 * Prices are easily editable here. Adding an `oldPrice` automatically displays
 * a Sale tag and includes the piece in the Sale filter.
 */
export const products: Product[] = [
  // ---- BAND-COLLAR WAISTCOATS (4 colours) ----
  {
    id: 'waistcoat-charcoal-grey',
    name: 'Charcoal Grey Waistcoat',
    shortName: 'Grey Waistcoat',
    category: 'waistcoat',
    categoryLabel: 'Band-Collar Waistcoat',
    colourName: 'Charcoal Grey',
    colourHex: '#595B5E',
    price: 6499,
    oldPrice: 7499,
    isNew: true,
    image:  'assets/aistudio/1797708192935_0001a3b9.jpg',
    cutout:  'assets/cutouts/1797708192935_0001a3b9.webp',
    cropTopPercent: 10.6,
    matchingProductId: 'coat-charcoal-grey',
    description:
      'Refined band-collar waistcoat tailored from fine charcoal grey suiting. Features a five-button front closure, two clean double-welt hip pockets, a structured chest pocket with matching satin pocket square, and a smooth full interior lining built to layer effortlessly over shalwar kameez or dress shirts.',
    details: [
      'Mandarin / band collar with clean edge stitching',
      '5 matching matte-finish front buttons',
      'Chest welt pocket with matching silk pocket square',
      'Two lower double-welt pockets and side vents',
      'Full satin-blend interior lining',
    ],
    fabric: 'Imported fine-weave suiting blend',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'waistcoat-dark-brown',
    name: 'Dark Brown Waistcoat',
    shortName: 'Brown Waistcoat',
    category: 'waistcoat',
    categoryLabel: 'Band-Collar Waistcoat',
    colourName: 'Dark Brown',
    colourHex: '#4E382D',
    price: 6499,
    isNew: true,
    image:  'assets/aistudio/1797708201889_a6aced82.jpg',
    cutout:  'assets/cutouts/1797708201889_a6aced82.webp',
    cropTopPercent: 10.6,
    matchingProductId: 'coat-dark-brown',
    description:
      'Warm espresso-brown band-collar waistcoat cut in a sharp tailored silhouette. Finished with tonal five-button fastening, a folded matching pocket square, neatly darted chest panels, and crisp double-welt pockets for festive gatherings, nikkah ceremonies, and evening dinners.',
    details: [
      'Mandarin / band collar with tailored contour',
      '5 tonal four-hole buttons',
      'Chest welt pocket with matching pocket square',
      'Two lower double-welt pockets and side vents',
      'Smooth brown satin interior lining',
    ],
    fabric: 'Imported fine-weave suiting blend',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'waistcoat-navy-blue',
    name: 'Navy Blue Waistcoat',
    shortName: 'Navy Waistcoat',
    category: 'waistcoat',
    categoryLabel: 'Band-Collar Waistcoat',
    colourName: 'Navy Blue',
    colourHex: '#1F2B40',
    price: 6999,
    isNew: true,
    image:  'assets/aistudio/1797707476728_f4caea52.jpg',
    cutout:  'assets/cutouts/1797707476728_f4caea52.webp',
    cropTopPercent: 10.6,
    matchingProductId: 'coat-navy-blue',
    description:
      'Deep midnight navy band-collar waistcoat crafted for understated formal elegance. Clean front darts refine the torso line, complemented by five tonal buttons, a tucked navy pocket square, and twin welt pockets — ideal with white, cream, or charcoal eastern attire.',
    details: [
      'Structured mandarin / band collar',
      '5 tonal front buttons',
      'Chest welt pocket with matching pocket square',
      'Two lower double-welt pockets and clean hem curve',
      'Breathable full navy interior lining',
    ],
    fabric: 'Imported fine-weave suiting blend',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'waistcoat-ivory-cream',
    name: 'Ivory Cream Waistcoat',
    shortName: 'Ivory Waistcoat',
    category: 'waistcoat',
    categoryLabel: 'Band-Collar Waistcoat',
    colourName: 'Ivory Cream',
    colourHex: '#ECEAE1',
    price: 6499,
    image:  'assets/aistudio/1797708182191_b526ba2e.jpg',
    cutout:  'assets/cutouts/1797708182191_b526ba2e.webp',
    cropTopPercent: 10.6,
    matchingProductId: 'coat-ivory-cream',
    description:
      'Crisp ivory cream band-collar waistcoat tailored for daytime ceremonies, Eid, and summer receptions. Features tonal pearlized buttons, a matching ivory pocket square, subtle micro-texture suiting fabric, and clean welt pocket construction.',
    details: [
      'Mandarin / band collar',
      '5 tonal ivory buttons',
      'Chest welt pocket with matching pocket square',
      'Two lower double-welt pockets and side slits',
      'Full lightweight ivory interior lining',
    ],
    fabric: 'Imported fine-weave suiting blend',
    sizes: ['S', 'M', 'L', 'XL'],
  },

  // ---- DOUBLE-BREASTED COATS (5 colours) ----
  {
    id: 'coat-charcoal-grey',
    name: 'Charcoal Grey Double-Breasted Coat',
    shortName: 'Grey DB Coat',
    category: 'coat',
    categoryLabel: 'Double-Breasted Coat',
    colourName: 'Charcoal Grey',
    colourHex: '#595B5E',
    price: 8999,
    isNew: true,
    image:  'assets/aistudio/1797708124004_afa863bd.jpg',
    cutout:  'assets/cutouts/1797708124004_afa863bd.webp',
    cropTopPercent: 9.8,
    matchingProductId: 'waistcoat-charcoal-grey',
    description:
      'Architectural charcoal grey double-breasted coat featuring sweeping peak lapels, six tonal buttons, a chest welt pocket, and twin flap hip pockets. Structured shoulders hold a confident silhouette over both formal suiting and eastern kurtas.',
    details: [
      'Wide peak lapels with fine lapel buttonhole',
      '6×2 double-breasted front closure',
      'Chest welt pocket and two flap waist pockets',
      'Four-button tailored cuffs',
      'Full charcoal satin interior lining',
    ],
    fabric: 'Imported structured coat suiting',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'coat-dark-brown',
    name: 'Dark Brown Double-Breasted Coat',
    shortName: 'Brown DB Coat',
    category: 'coat',
    categoryLabel: 'Double-Breasted Coat',
    colourName: 'Dark Brown',
    colourHex: '#4E382D',
    price: 8999,
    oldPrice: 10499,
    image:  'assets/aistudio/1797708141452_d5c98535.jpg',
    cutout:  'assets/cutouts/1797708141452_d5c98535.webp',
    cropTopPercent: 9.8,
    matchingProductId: 'waistcoat-dark-brown',
    description:
      'Rich dark chocolate double-breasted coat tailored with confident peak lapels and a tapered waist. Six tonal buttons frame the double-breasted front alongside a chest welt pocket and structured flap pockets — a timeless winter and evening staple.',
    details: [
      'Sculpted peak lapels',
      '6×2 double-breasted front closure',
      'Chest welt pocket and two flap waist pockets',
      'Four-button tailored cuffs',
      'Full espresso interior lining',
    ],
    fabric: 'Imported structured coat suiting',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'coat-navy-blue',
    name: 'Navy Blue Double-Breasted Coat',
    shortName: 'Navy DB Coat',
    category: 'coat',
    categoryLabel: 'Double-Breasted Coat',
    colourName: 'Navy Blue',
    colourHex: '#1F2B40',
    price: 9499,
    isNew: true,
    image:  'assets/aistudio/1797708126682_7a065816.jpg',
    cutout:  'assets/cutouts/1797708126682_7a065816.webp',
    cropTopPercent: 9.8,
    matchingProductId: 'waistcoat-navy-blue',
    description:
      'Classic deep navy double-breasted coat balancing sharp boardroom tailoring with ceremonial versatility. Constructed with crisp peak lapels, six matching buttons, flap waist pockets, and finely padded shoulders for balanced posture.',
    details: [
      'Tailored peak lapels with stitched buttonhole',
      '6×2 double-breasted front closure',
      'Chest welt pocket and two flap waist pockets',
      'Four-button cuffs',
      'Full navy satin interior lining',
    ],
    fabric: 'Imported structured coat suiting',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'coat-jet-black',
    name: 'Jet Black Double-Breasted Coat',
    shortName: 'Black DB Coat',
    category: 'coat',
    categoryLabel: 'Double-Breasted Coat',
    colourName: 'Jet Black',
    colourHex: '#1F2022',
    price: 9499,
    isNew: true,
    image:  'assets/aistudio/1797707798006_e7897a45.jpg',
    cutout:  'assets/cutouts/1797707798006_e7897a45.webp',
    cropTopPercent: 9.8,
    description:
      'Sharp jet black double-breasted coat cut in a clean four-button silhouette. Generous peak lapels elongate the upper frame, finished with tonal jet buttons, twin flap pockets, chest welt pocket, and smooth interior lining for formal receptions.',
    details: [
      'Statement peak lapels',
      '4×2 double-breasted front closure',
      'Chest welt pocket and two flap waist pockets',
      'Four-button tailored cuffs',
      'Full jet black interior lining',
    ],
    fabric: 'Imported structured coat suiting',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'coat-ivory-cream',
    name: 'Ivory Cream Double-Breasted Coat',
    shortName: 'Ivory DB Coat',
    category: 'coat',
    categoryLabel: 'Double-Breasted Coat',
    colourName: 'Ivory Cream',
    colourHex: '#ECEAE1',
    price: 8999,
    image:  'assets/aistudio/1797708134291_6f2af258.jpg',
    cutout:  'assets/cutouts/1797708134291_6f2af258.webp',
    cropTopPercent: 9.8,
    matchingProductId: 'waistcoat-ivory-cream',
    description:
      'Clean ivory cream double-breasted coat designed for standout daytime weddings and festive occasions. Crisp peak lapels, six tonal ivory buttons, structured flap pockets, and breathable lining deliver effortless elegance from day into evening.',
    details: [
      'Tailored peak lapels',
      '6×2 double-breasted front closure',
      'Chest welt pocket and two flap waist pockets',
      'Four-button cuffs',
      'Full ivory satin interior lining',
    ],
    fabric: 'Imported structured coat suiting',
    sizes: ['S', 'M', 'L', 'XL'],
  },
];

/** Utility formatter for Pakistani Rupee prices */
export function formatPKR(amount: number): string {
  return `${storeConfig.currency} ${amount.toLocaleString('en-PK')}`;
}

/** Build a clean pre-filled WhatsApp order URL */
export function buildWhatsAppUrl(message: string): string {
  const digits = storeConfig.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
