import { Component, inject, signal } from '@angular/core';
import { DataService } from '../core/data.service';

@Component({
  selector: 'app-settings',
  template: `
    <div class="card" style="max-width: 640px">
      <h3>المظهر</h3>
      <div class="row" style="justify-content: space-between">
        <div><div class="bold">الوضع الداكن</div><div class="muted small">غيّر مظهر لوحة التحكم بالكامل</div></div>
        <button class="btn" (click)="toggle()">{{ dark() ? '☀️ فاتح' : '🌙 داكن' }}</button>
      </div>
    </div>
    <div class="card" style="max-width: 640px">
      <h3>بيانات العرض التجريبي</h3>
      <p class="muted small" style="margin-bottom: 12px">كل البيانات وهمية. التعديلات تُحفظ في قاعدة بيانات Firebase وتظهر على أي متصفح، وتُخزَّن نسخة محلية للعمل بدون إنترنت. يمكنك إعادة ضبطها لحالتها الأصلية في أي وقت قبل عرضها على عميل.</p>
      <button class="btn danger" (click)="reset()">إعادة ضبط البيانات التجريبية</button>
    </div>
  `,
})
export class Settings {
  private readonly data = inject(DataService);
  protected readonly dark = signal(document.documentElement.classList.contains('dark'));
  toggle() {
    const on = document.documentElement.classList.toggle('dark');
    localStorage.setItem('demo-theme', on ? 'dark' : 'light');
    this.dark.set(on);
  }
  reset() {
    if (confirm('إعادة ضبط كل البيانات؟')) this.data.resetDemo();
  }
}
