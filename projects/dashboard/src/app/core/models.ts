export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
}
export interface Customer {
  id: number;
  name: string;
  city: string;
  phone: string;
  joined: string; // ISO date
}
export interface Order {
  id: number;
  customerId: number;
  productId: number;
  qty: number;
  date: string; // ISO date
  status: OrderStatus;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'جديد',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};
export const STATUS_CLASS: Record<OrderStatus, string> = {
  new: 'b-info',
  processing: 'b-warn',
  shipped: 'b-info',
  delivered: 'b-success',
  cancelled: 'b-danger',
};
