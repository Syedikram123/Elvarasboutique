export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  createdAt: string;
  walletBalance?: number;
}

export type ProductCategory = 'Dresses' | 'Ethnic Wear' | 'Lehengas & Sets' | 'Fine Jewelry & Accessories';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  details: string[];
  price: number;
  originalPrice?: number;
  image: string;
  additionalImages?: string[];
  sizes: string[];
  colors: string[];
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  sku: string;
  featured?: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentMethod = 'Cash on Delivery' | 'Credit/Debit Card' | 'UPI' | 'NetBanking';
export type PaymentStatus = 'Pending' | 'Paid' | 'Cash on Delivery';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface DeliveryDetails {
  fullName: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  deliveryNotes?: string;
}

export interface OrderInvoice {
  attachmentName: string;
  invoiceNumber: string;
  total: number;
  subtotal: number;
  shippingFee: number;
  tax: number;
  itemCount: number;
}

export interface OrderConfirmation {
  to: string;
  from: string;
  sentAt: string;
  subject: string;
  invoice: OrderInvoice;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryDetails: DeliveryDetails;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt: string;
  timeline: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
  confirmation?: OrderConfirmation;
}
