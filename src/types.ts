import type { GarmentSize, Product } from './data/storeConfig';

export type FilterKey = 'all' | 'waistcoat' | 'coat' | 'sale';

export type PaymentMethod = 'cod' | 'jazzcash' | 'easypaisa';

export interface CartItem {
  key: string; // `${productId}__${size}`
  productId: string;
  size: GarmentSize;
  quantity: number;
}

export interface ConfirmedOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    product: Product;
    size: GarmentSize;
    quantity: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
}
