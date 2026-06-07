// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'shop', pathMatch: 'full' },
  {
    path: 'shop',
    loadComponent: () => import('./components/shop/shop.component').then(m => m.ShopComponent)
  },
  {
    path: 'seller',
    loadComponent: () => import('./components/seller/seller.component').then(m => m.SellerComponent),
    canActivate: [authGuard] // Secures this path from unauthorized guests
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent)
  },
  { path: '**', redirectTo: 'shop' }
];