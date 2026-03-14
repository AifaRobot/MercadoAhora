export type UserRole = 'BUYER' | 'SELLER' | 'ADMIN';

export type EcoScore = 'AGROECOLOGICAL' | 'ORGANIC' | 'ARTISANAL' | 'INDUSTRIAL_LOCAL' | 'HIGH_IMPACT';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
}

export interface Session {
  access_token: string;
  user: User;
}

export interface ProductImage {
  id: number;
  url: string;
  isPrimary: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock: number;
  ecoScore: EcoScore;
  categoryId: number;
  isActive: boolean;
  createdAt: string;
  images: ProductImage[];
  seller: { id: number; username: string };
  category?: { id: number; name: string; slug: string };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
}

export interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    ecoScore: EcoScore;
    images?: ProductImage[];
  };
}

export interface Order {
  id: number;
  status: string;
  totalAmount: number;
  shippingAddress?: string;
  createdAt: string;
  items: Array<{
    id: number;
    quantity: number;
    unitPrice: number;
    productId: number;
  }>;
}
