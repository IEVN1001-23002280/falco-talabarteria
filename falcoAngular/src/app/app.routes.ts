import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'utl',
    loadChildren: () => import('./utl/utl.routes').then(m => m.UTL_ROUTES)
  },
  { path: '', redirectTo: 'utl/tienda', pathMatch: 'full' },
  { path: '**', redirectTo: 'utl/tienda' }
];