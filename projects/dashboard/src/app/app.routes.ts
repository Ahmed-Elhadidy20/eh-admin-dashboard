import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  { path: 'overview', title: 'نظرة عامة', loadComponent: () => import('./pages/overview').then((m) => m.Overview) },
  { path: 'orders', title: 'الطلبات', loadComponent: () => import('./pages/orders').then((m) => m.Orders) },
  { path: 'products', title: 'المنتجات', loadComponent: () => import('./pages/products').then((m) => m.Products) },
  { path: 'customers', title: 'العملاء', loadComponent: () => import('./pages/customers').then((m) => m.Customers) },
  { path: 'settings', title: 'الإعدادات', loadComponent: () => import('./pages/settings').then((m) => m.Settings) },
  { path: '**', redirectTo: 'overview' },
];
