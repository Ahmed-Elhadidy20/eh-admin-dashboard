import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BarChart, Donut, LineChart } from '@shared/charts';
import { dateAr, egp, num } from '@shared/format';
import { DataService } from '../core/data.service';
import { STATUS_CLASS, STATUS_LABEL } from '../core/models';

@Component({
  selector: 'app-overview',
  imports: [BarChart, LineChart, Donut, RouterLink],
  template: `
    <div class="grid g-4">
      @for (k of kpis(); track k.label) {
        <div class="card stat">
          <div class="icon">{{ k.icon }}</div>
          <div>
            <div class="label">{{ k.label }}</div>
            <div class="value">{{ k.value }}</div>
            <div class="delta" [class.up]="k.up" [class.down]="!k.up">{{ k.delta }}</div>
          </div>
        </div>
      }
    </div>

    <div class="grid g-21">
      <div class="card">
        <h3>الإيرادات الشهرية</h3>
        <app-line-chart [labels]="labels()" [values]="values()" />
      </div>
      <div class="card">
        <h3>المبيعات حسب الفئة</h3>
        <app-donut [labels]="catLabels()" [values]="catValues()" />
      </div>
    </div>

    <div class="grid g-21">
      <div class="card">
        <h3>آخر الطلبات <a routerLink="/orders" class="btn sm">عرض الكل</a></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>رقم</th><th>العميل</th><th>المنتج</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
            <tbody>
              @for (o of recent(); track o.id) {
                <tr>
                  <td>#{{ o.id }}</td>
                  <td>{{ data.customer(o.customerId)?.name }}</td>
                  <td>{{ data.product(o.productId)?.name }}</td>
                  <td>{{ date(o.date) }}</td>
                  <td>{{ egp(data.orderTotal(o)) }}</td>
                  <td><span class="badge" [class]="'badge ' + cls[o.status]">{{ label[o.status] }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3>تنبيهات المخزون</h3>
        @for (p of data.lowStock(); track p.id) {
          <div class="row" style="padding: 8px 0; border-bottom: 1px solid var(--border)">
            <span style="font-size: 22px">{{ p.emoji }}</span>
            <div style="flex: 1"><div class="bold small">{{ p.name }}</div><div class="muted small">{{ p.category }}</div></div>
            <span class="badge" [class]="p.stock < 10 ? 'badge b-danger' : 'badge b-warn'">متبقي {{ n(p.stock) }}</span>
          </div>
        } @empty { <div class="empty">المخزون جيد 👌</div> }
      </div>
    </div>

    <div class="card">
      <h3>أفضل المنتجات مبيعًا (عدد القطع)</h3>
      <app-bar-chart [labels]="topLabels()" [values]="topValues()" color="var(--brand-2)" />
    </div>
  `,
})
export class Overview {
  protected readonly data = inject(DataService);
  protected readonly egp = egp;
  protected readonly n = num;
  protected readonly date = dateAr;
  protected readonly cls = STATUS_CLASS;
  protected readonly label = STATUS_LABEL;

  protected readonly labels = computed(() => this.data.monthly().map((m) => m.label));
  protected readonly values = computed(() => this.data.monthly().map((m) => m.total));
  protected readonly catLabels = computed(() => this.data.byCategory().map((c) => c[0]));
  protected readonly catValues = computed(() => this.data.byCategory().map((c) => c[1]));
  protected readonly recent = computed(() => this.data.orders().slice(0, 6));

  private readonly top = computed(() => {
    const map = new Map<number, number>();
    for (const o of this.data.validOrders()) map.set(o.productId, (map.get(o.productId) ?? 0) + o.qty);
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  });
  protected readonly topLabels = computed(() => this.top().map(([id]) => this.data.product(id)?.name.split(' ').slice(0, 2).join(' ') ?? ''));
  protected readonly topValues = computed(() => this.top().map(([, q]) => q));

  protected readonly kpis = computed(() => {
    const { last: cur, before: prev } = this.data.trend();
    const pct = prev ? Math.round(((cur - prev) / prev) * 100) : 0;
    return [
      { icon: '💰', label: 'إجمالي الإيرادات', value: egp(this.data.revenue()), delta: `${pct >= 0 ? '▲' : '▼'} ${num(Math.abs(pct))}٪ آخر ٣٠ يومًا`, up: pct >= 0 },
      { icon: '🧾', label: 'عدد الطلبات', value: num(this.data.orders().length), delta: `${num(this.data.orders().filter((o) => o.status === 'new').length)} طلب جديد`, up: true },
      { icon: '👥', label: 'العملاء', value: num(this.data.customers().length), delta: '▲ عملاء جدد هذا الشهر', up: true },
      { icon: '⚠️', label: 'منتجات منخفضة المخزون', value: num(this.data.lowStock().length), delta: 'تحتاج إعادة طلب', up: false },
    ];
  });
}
