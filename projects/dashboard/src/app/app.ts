import { Component, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { SyncBadge } from '@shared/cloud';

@Component({
  selector: 'app-root',
  imports: [SyncBadge, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  readonly open = signal(false);
  readonly title = signal('');
  readonly links = [
    { path: '/overview', label: 'نظرة عامة', ico: '📊' },
    { path: '/orders', label: 'الطلبات', ico: '🧾' },
    { path: '/products', label: 'المنتجات', ico: '📦' },
    { path: '/customers', label: 'العملاء', ico: '👥' },
    { path: '/settings', label: 'الإعدادات', ico: '⚙️' },
  ];

  constructor(router: Router) {
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.open.set(false);
      this.title.set(this.links.find((l) => router.url.startsWith(l.path))?.label ?? '');
    });
    if (localStorage.getItem('demo-theme') === 'dark') document.documentElement.classList.add('dark');
  }
}
