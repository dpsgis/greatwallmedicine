export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  benefits: string[];
  ingredients: string[];
  price: number;
  category: 'external' | 'internal' | 'wellness';
  imgUrl: string;
  volume: string;
  sku: string;
  originalPrice?: number;
}

export interface BasketItem {
  product: Product;
  quantity: number;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address?: string;
  notes?: string;
}

export interface Order {
  id: string;
  items: BasketItem[];
  customerInfo: CustomerInfo;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  timestamp: string;
  status?: string;
  cancelReason?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar: string;
}
