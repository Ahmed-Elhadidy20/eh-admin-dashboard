import { Injectable, computed, signal } from '@angular/core';
import { CloudSync } from '@shared/cloud';
import { load } from '@shared/format';
import { seed } from './data.seed';
import { Customer, Order, OrderStatus, Product } from './models';

const KEY = 'demo-dashboard-v1';

/** App state. Loaded from Firestore (see shared/cloud.ts) with a localStorage cache as fallback. */
@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly initial = load(KEY, seed());
  readonly products = signal<Product[]>(this.initial.products);
  readonly customers = signal<Customer[]>(this.initial.customers);
  readonly orders = signal<Order[]>(this.initial.orders);

  constructor() {
    new CloudSync('dashboard', KEY, { products: this.products, customers: this.customers, orders: this.orders }, { orders: (a: any, b: any) => b.date.localeCompare(a.date) });
  }

  private readonly productMap = computed(() => new Map(this.products().map((p) => [p.id, p])));
  private readonly customerMap = computed(() => new Map(this.customers().map((c) => [c.id, c])));
  product = (id: number) => this.productMap().get(id);
  customer = (id: number) => this.customerMap().get(id);
  orderTotal = (o: Order) => (this.product(o.productId)?.price ?? 0) * o.qty;

  // ---- derived KPIs ----
  readonly validOrders = computed(() => this.orders().filter((o) => o.status !== 'cancelled'));
  readonly revenue = computed(() => this.validOrders().reduce((s, o) => s + this.orderTotal(o), 0));
  /** Revenue of the last 30 days and of the 30 days before that (for the KPI trend). */
  readonly trend = computed(() => {
    const now = Date.now(), day = 86400000;
    const sum = (from: number, to: number) => this.validOrders()
      .filter((o) => { const t = new Date(o.date).getTime(); return t >= now - to * day && t < now - from * day; })
      .reduce((s, o) => s + this.orderTotal(o), 0);
    return { last: sum(0, 30), before: sum(30, 60) };
  });
  readonly lowStock = computed(() => this.products().filter((p) => p.stock <= 20));

  /** Revenue for the last 6 months, oldest first. */
  readonly monthly = computed(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 5 + i, 1));
    return months.map((m) => {
      const total = this.validOrders()
        .filter((o) => { const d = new Date(o.date); return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear(); })
        .reduce((s, o) => s + this.orderTotal(o), 0);
      return { label: new Intl.DateTimeFormat('ar-EG', { month: 'short' }).format(m), total };
    });
  });

  readonly byCategory = computed(() => {
    const map = new Map<string, number>();
    for (const o of this.validOrders()) {
      const cat = this.product(o.productId)?.category ?? '-';
      map.set(cat, (map.get(cat) ?? 0) + this.orderTotal(o));
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  });

  // ---- mutations ----
  setStatus(id: number, status: OrderStatus) {
    this.orders.update((l) => l.map((o) => (o.id === id ? { ...o, status } : o)));
  }
  saveProduct(p: Omit<Product, 'id'> & { id?: number }) {
    if (p.id) this.products.update((l) => l.map((x) => (x.id === p.id ? { ...x, ...p } as Product : x)));
    else this.products.update((l) => [...l, { ...p, id: Math.max(0, ...l.map((x) => x.id)) + 1 } as Product]);
  }
  deleteProduct(id: number) { this.products.update((l) => l.filter((p) => p.id !== id)); }
  addCustomer(c: Omit<Customer, 'id' | 'joined'>) {
    this.customers.update((l) => [{ ...c, id: Math.max(0, ...l.map((x) => x.id)) + 1, joined: new Date().toISOString() }, ...l]);
  }
  deleteCustomer(id: number) { this.customers.update((l) => l.filter((c) => c.id !== id)); }
  resetDemo() {
    const s = seed();
    this.products.set(s.products); this.customers.set(s.customers); this.orders.set(s.orders);
  }
}
