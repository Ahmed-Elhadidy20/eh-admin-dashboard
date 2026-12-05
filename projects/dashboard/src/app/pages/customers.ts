import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { dateAr, egp } from '@shared/format';
import { DataService } from '../core/data.service';

@Component({
  selector: 'app-customers',
  imports: [FormsModule],
  template: `
    <div class="card">
      <div class="toolbar" style="margin-bottom: 14px">
        <input class="input grow" placeholder="🔍 ابحث بالاسم أو المدينة" [ngModel]="q()" (ngModelChange)="q.set($event)" />
        <button class="btn primary" (click)="adding.set(true)">＋ عميل جديد</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>العميل</th><th>المدينة</th><th>الهاتف</th><th>عدد الطلبات</th><th>إجمالي الشراء</th><th>تاريخ الانضمام</th><th></th></tr></thead>
          <tbody>
            @for (c of list(); track c.id) {
              <tr>
                <td><span class="row"><span class="avatar">{{ c.name[0] }}</span> {{ c.name }}</span></td>
                <td>{{ c.city }}</td>
                <td dir="ltr" style="text-align: right">{{ c.phone }}</td>
                <td>{{ stats(c.id).count }}</td>
                <td>{{ egp(stats(c.id).total) }}</td>
                <td>{{ date(c.joined) }}</td>
                <td><button class="btn sm danger" (click)="remove(c.id, c.name)">حذف</button></td>
              </tr>
            } @empty { <tr><td colspan="7" class="empty">لا يوجد عملاء</td></tr> }
          </tbody>
        </table>
      </div>
    </div>

    @if (adding()) {
      <div class="modal-back" (click)="adding.set(false)">
        <form class="modal" (click)="$event.stopPropagation()" (ngSubmit)="submit()">
          <h2>عميل جديد</h2>
          <div class="form-grid">
            <div class="field full"><label>الاسم</label><input class="input" name="name" required [(ngModel)]="form.name" /></div>
            <div class="field"><label>المدينة</label><input class="input" name="city" required [(ngModel)]="form.city" /></div>
            <div class="field"><label>الهاتف</label><input class="input" name="phone" required [(ngModel)]="form.phone" /></div>
          </div>
          <div class="actions">
            <button class="btn primary" type="submit">حفظ</button>
            <button class="btn" type="button" (click)="adding.set(false)">إلغاء</button>
          </div>
        </form>
      </div>
    }
  `,
})
export class Customers {
  private readonly data = inject(DataService);
  protected readonly egp = egp;
  protected readonly date = dateAr;
  protected readonly q = signal('');
  protected readonly adding = signal(false);
  protected form = { name: '', city: '', phone: '' };

  protected readonly list = computed(() =>
    this.data.customers().filter((c) => !this.q() || (c.name + c.city).includes(this.q().trim())));

  protected readonly statMap = computed(() => {
    const m = new Map<number, { count: number; total: number }>();
    for (const o of this.data.validOrders()) {
      const s = m.get(o.customerId) ?? { count: 0, total: 0 };
      s.count++; s.total += this.data.orderTotal(o);
      m.set(o.customerId, s);
    }
    return m;
  });
  protected stats = (id: number) => this.statMap().get(id) ?? { count: 0, total: 0 };

  submit() {
    this.data.addCustomer({ ...this.form });
    this.form = { name: '', city: '', phone: '' };
    this.adding.set(false);
  }
  remove(id: number, name: string) {
    if (confirm(`حذف العميل "${name}"؟`)) this.data.deleteCustomer(id);
  }
}
