import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { dateAr, egp } from '@shared/format';
import { DataService } from '../core/data.service';
import { OrderStatus, STATUS_CLASS, STATUS_LABEL } from '../core/models';

@Component({
  selector: 'app-orders',
  imports: [FormsModule],
  template: `
    <div class="card">
      <div class="toolbar" style="margin-bottom: 14px">
        <input class="input grow" placeholder="🔍 ابحث برقم الطلب أو اسم العميل" [ngModel]="q()" (ngModelChange)="q.set($event)" />
        <select class="select" style="width: 170px" [ngModel]="status()" (ngModelChange)="status.set($event)">
          <option value="">كل الحالات</option>
          @for (s of statuses; track s) { <option [value]="s">{{ label[s] }}</option> }
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>رقم</th><th>العميل</th><th>المنتج</th><th>الكمية</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
          <tbody>
            @for (o of page(); track o.id) {
              <tr>
                <td class="bold">#{{ o.id }}</td>
                <td>{{ data.customer(o.customerId)?.name }}</td>
                <td>{{ data.product(o.productId)?.emoji }} {{ data.product(o.productId)?.name }}</td>
                <td>{{ o.qty }}</td>
                <td>{{ date(o.date) }}</td>
                <td>{{ egp(data.orderTotal(o)) }}</td>
                <td>
                  <select class="select" style="width: 140px; padding: 4px 8px" [ngModel]="o.status" (ngModelChange)="data.setStatus(o.id, $event)">
                    @for (s of statuses; track s) { <option [value]="s">{{ label[s] }}</option> }
                  </select>
                </td>
              </tr>
            } @empty { <tr><td colspan="7" class="empty">لا توجد نتائج</td></tr> }
          </tbody>
        </table>
      </div>
      <div class="toolbar" style="margin-top: 14px; justify-content: space-between">
        <span class="muted small">{{ filtered().length }} طلب</span>
        <div class="row">
          <button class="btn sm" (click)="p.set(p() - 1)" [disabled]="p() === 0">السابق</button>
          <span class="small">{{ p() + 1 }} / {{ pages() }}</span>
          <button class="btn sm" (click)="p.set(p() + 1)" [disabled]="p() + 1 >= pages()">التالي</button>
        </div>
      </div>
    </div>
  `,
})
export class Orders {
  protected readonly data = inject(DataService);
  protected readonly egp = egp;
  protected readonly date = dateAr;
  protected readonly label = STATUS_LABEL;
  protected readonly cls = STATUS_CLASS;
  protected readonly statuses = Object.keys(STATUS_LABEL) as OrderStatus[];
  protected readonly q = signal('');
  protected readonly status = signal('');
  protected readonly p = signal(0);
  private readonly size = 10;

  protected readonly filtered = computed(() => {
    const q = this.q().trim();
    return this.data.orders().filter((o) =>
      (!this.status() || o.status === this.status()) &&
      (!q || String(o.id).includes(q) || (this.data.customer(o.customerId)?.name ?? '').includes(q)));
  });
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.size)));
  protected readonly page = computed(() => this.filtered().slice(this.p() * this.size, (this.p() + 1) * this.size));
}
