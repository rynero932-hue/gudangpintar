export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  sku: string;
  supplier?: string;
  minStock?: number;
  image?: string;
  description?: string;
  barcode?: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  total: number;
  profit: number;
  paymentMethod: 'cash' | 'transfer' | 'card' | 'qris';
  customerName?: string;
  notes?: string;
  type: 'offline' | 'online';
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  buyPrice: number;
}

export interface Settings {
  storeName: string;
  lowStockThreshold: number;
  currency: string;
  language: 'id' | 'en';
  notifications: boolean;
  taxRate?: number;
  receiptFooter?: string;
  businessAddress?: string;
  businessPhone?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}
