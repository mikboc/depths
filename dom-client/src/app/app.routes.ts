import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '**',
    redirectTo: 'p',
    pathMatch: 'full',
  },
  {
    path: 'p',
    loadChildren: () => import('./pages/page.routes').then((x) => x.PageConfiguration),
  },
];
