import { daysFromNow, seeded } from '@shared/format';
import type { Customer, Order, OrderStatus, Product } from './models';

/** Sample data. Everything is fake. Used by the offline fallback and by scripts/seed.ts. */
export function seed() {
  const products: Product[] = [
    ['سماعة بلوتوث', 'إكسسوارات', 450, 120, '🎧'],
    ['شاحن سريع 30 وات', 'إكسسوارات', 220, 200, '🔌'],
    ['كشاف LED ذكي', 'منزل ذكي', 380, 60, '💡'],
    ['كاميرا مراقبة داخلية', 'أمان', 1250, 35, '📷'],
    ['ماوس لاسلكي', 'كمبيوتر', 310, 90, '🖱️'],
    ['كيبورد ميكانيكي', 'كمبيوتر', 890, 40, '⌨️'],
    ['باور بانك 20000', 'إكسسوارات', 640, 18, '🔋'],
    ['راوتر واي فاي 6', 'شبكات', 1480, 25, '📡'],
    ['هارد خارجي 1 تيرا', 'تخزين', 1700, 12, '💾'],
    ['شاشة 24 بوصة', 'كمبيوتر', 3900, 8, '🖥️'],
  ].map(([name, category, price, stock, emoji], i) => ({
    id: i + 1, name, category, price, stock, emoji,
  })) as Product[];

  const names = ['محمد سمير', 'أحمد عادل', 'سارة حسن', 'منى خالد', 'يوسف علي', 'نور إبراهيم', 'هدى مصطفى',
    'كريم طارق', 'ليلى ناصر', 'عمر فتحي', 'دينا رمضان', 'مصطفى جمال', 'آية محمود', 'حسام الدين', 'ريم صلاح'];
  const cities = ['المنصورة', 'القاهرة', 'الإسكندرية', 'طنطا', 'الزقازيق', 'بلقاس', 'دمياط', 'الجيزة'];
  const r = seeded(7);
  const customers: Customer[] = names.map((name, i) => ({
    id: i + 1, name, city: cities[Math.floor(r() * cities.length)],
    phone: '010' + String(10000000 + Math.floor(r() * 89999999)),
    joined: daysFromNow(-Math.floor(r() * 300) - 20).toISOString(),
  }));

  const statuses: OrderStatus[] = ['delivered', 'delivered', 'delivered', 'shipped', 'processing', 'new', 'cancelled'];
  const orders: Order[] = Array.from({ length: 140 }, (_, i) => {
    const age = Math.floor(180 * Math.pow(r(), 1.35));
    return {
      id: 1001 + i,
      customerId: 1 + Math.floor(r() * customers.length),
      productId: 1 + Math.floor(r() * products.length),
      qty: 1 + Math.floor(r() * 3),
      date: daysFromNow(-age).toISOString(),
      status: age < 3 ? 'new' : age < 10 ? statuses[3 + Math.floor(r() * 2)] : statuses[Math.floor(r() * 7)],
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
  return { products, customers, orders };
}
