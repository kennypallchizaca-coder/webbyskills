import { Routes } from '@angular/router';
import { authGuard } from '@core/services/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('@layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('@features/landing/landing.component').then(m => m.LandingComponent)
      },
      {
        path: 'login',
        loadComponent: () => import('@features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'catalogo',
        loadComponent: () => import('@features/catalog/catalog.component').then(m => m.CatalogComponent),
        data: { category: 'all' }
      },
      {
        path: 'favoritos',
        loadComponent: () => import('@features/catalog/catalog.component').then(m => m.CatalogComponent),
        data: { category: 'favourite' },
        canActivate: [authGuard] // Protected route example (Skill 12)
      },
      {
        path: 'estilo',
        loadComponent: () => import('@features/landing/landing.component').then(m => m.LandingComponent)
      },
      {
        path: 'cart',
        loadComponent: () => import('@features/cart/cart.component').then(m => m.CartComponent)
      },
      {
        path: '**',
        redirectTo: ''
      }
    ]
  }
];
