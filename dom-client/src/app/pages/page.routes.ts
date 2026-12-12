import { Routes } from '@angular/router';
import { consentGuard } from '../guards/consent.guard';

export const PageConfiguration: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home').then((r) => r.Home),
  },
  {
    path: 'dom',
    canActivate: [consentGuard],
    loadComponent: () => import('./dom/dom').then((r) => r.Dom),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
