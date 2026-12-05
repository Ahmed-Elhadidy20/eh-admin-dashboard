import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { egp, num } from '@shared/format';
import { DataService } from '../core/data.service';
import { Product } from '../core/models';

type Draft = Omit<Product, 'id'> & { id?: number };
const blank = (): Draft => ({ name: '', category: '', price: 0, stock: 0, emoji: '📦' });

@Component({
  selector: 'app-products',
  imports: [FormsModule],
  template: `
    <div class="card">
      <div class="toolbar" style="margin-bottom: 14px">
        <input class="input grow" placeholder="🔍 ابحث عن منتج" [ngModel]="q()" (ngModelChange)="q.set($event)" />
        <button class="btn primary" (click)="draft.set(blank())">＋ منتج جديد</button>
      </div>
      <div class="grid g-3">
        @for (p of list(); track p.id) {
          <div class="card" style="box-shadow: none">
            <div class="row">
              <span style="font-size: 36px">{{ p.emoji }}</span>
              <div style="flex: 1">
                <div class="bold">{{ p.name }}</div>
                <div class="muted small">{{ p.category }}</div>
              </div>
            </div>
            <div class="row" style="margin-top: 12px; justify-content: space-between">
              <span class="bold">{{ egp(p.price) }}</span>
              <span class="badge" [class]="p.stock <= 10 ? 'badge b-danger' : p.stock <= 20 ? 'badge b-warn' : 'badge b-success'">المخزون: {{ n(p.stock) }}</span>
            </div>
            <div class="row" style="margin-top: 12px">
              <button class="btn sm" (click)="draft.set({ ...p })">تعديل</button>
              <button class="btn sm danger" (click)="remove(p)">حذف</button>
            </div>
          </div>
        } @empty { <div class="empty" style="grid-column: 1/-1">لا توجد منتجات</div> }
      </div>
    </div>

    @if (draft(); as d) {
      <div class="modal-back" (click)="draft.set(null)">
        <form class="modal" (click)="$event.stopPropagation()" (ngSubmit)="submit()">
          <h2>{{ d.id ? 'تعديل منتج' : 'منتج جديد' }}</h2>
          <div class="form-grid">
            <div class="field full"><label>اسم المنتج</label><input class="input" name="name" required [(ngModel)]="d.name" /></div>
            <div class="field"><label>الفئة</label><input class="input" name="cat" required [(ngModel)]="d.category" /></div>
            <div class="field"><label>الأيقونة</label><input class="input" name="emoji" [(ngModel)]="d.emoji" /></div>
            <div class="field"><label>السعر (ج.م)</label><input class="input" type="number" min="0" name="price" required [(ngModel)]="d.price" /></div>
            <div class="field"><label>الكمية بالمخزون</label><input class="input" type="number" min="0" name="stock" required [(ngModel)]="d.stock" /></div>
          </div>
          <div class="actions">
            <button class="btn primary" type="submit">حفظ</button>
            <button class="btn" type="button" (click)="draft.set(null)">إلغاء</button>
          </div>
        </form>
      </div>
    }
  `,
})
export class Products {
  private readonly data = inject(DataService);
  protected readonly egp = egp;
  protected readonly n = num;
  protected readonly blank = blank;
  protected readonly q = signal('');
  protected readonly draft = signal<Draft | null>(null);
  protected readonly list = computed(() =>
    this.data.products().filter((p) => !this.q() || (p.name + p.category).includes(this.q().trim())));

  submit() {
    const d = this.draft();
    if (!d || !d.name || !d.category) return;
    this.data.saveProduct({ ...d, price: Number(d.price), stock: Number(d.stock) });
    this.draft.set(null);
  }
  remove(p: Product) {
    if (confirm(`حذف "${p.name}"؟`)) this.data.deleteProduct(p.id);
  }
}
