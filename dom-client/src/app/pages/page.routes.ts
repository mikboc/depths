import { Routes } from '@angular/router';

export const PageConfiguration: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home').then((r) => r.Home),
  },
  {
    path: 'dom',
    loadComponent: () => import('./dom/dom').then((r) => r.Dom),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
