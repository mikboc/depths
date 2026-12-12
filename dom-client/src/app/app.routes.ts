import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'p',
    loadChildren: () => import('./pages/page.routes').then((x) => x.PageConfiguration),
  },
  // Must stay last: the router takes the first match, and this matches every URL.
  {
    path: '**',
    redirectTo: 'p',
  },
];
