// src/app/components/navbar/navbar.component.ts
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { PartsService } from '../../services/parts.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="navbar">
      <div class="navbar-brand">
        <span class="brand-icon">🏍</span>
        <span class="brand-name">MOTO<span class="accent">MARKET</span></span>
      </div>
      <div class="navbar-links">
        <a routerLink="/shop" routerLinkActive="active" class="nav-link">Shop</a>
        
        <a *ngIf="auth.isSeller()" routerLink="/seller" routerLinkActive="active" class="nav-link">Seller Dashboard</a>
        
        <a routerLink="/cart" routerLinkActive="active" class="nav-link cart-link">
          <span class="cart-icon">🛒</span>
          <span class="cart-badge" [class.has-items]="partsService.cartCount() > 0">
            {{ partsService.cartCount() }}
          </span>
          <span>Cart</span>
        </a>

        <a *ngIf="!auth.isLoggedIn()" routerLink="/login" routerLinkActive="active" class="nav-link">Login</a>
        <button *ngIf="auth.isLoggedIn()" (click)="auth.logout()" class="nav-link btn-logout">Logout</button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display:flex; align-items:center; justify-content:space-between;
      padding:0 40px; height:64px;
      background:#111; border-bottom:2px solid #F15A24;
      position:sticky; top:0; z-index:100;
    }
    .navbar-brand { display:flex; align-items:center; gap:10px; }
    .brand-icon { font-size:1.6rem; }
    .brand-name { font-family:'Impact',sans-serif; font-size:1.5rem; letter-spacing:3px; color:#fff; }
    .accent { color:#F15A24; }
    .navbar-links { display:flex; align-items:center; gap:8px; }
    .nav-link {
      padding:8px 18px; color:#aaa; text-decoration:none;
      font-size:0.9rem; font-weight:600; letter-spacing:1px;
      border-radius:4px; transition:all 0.2s; text-transform:uppercase;
    }
    .nav-link:hover { color:#fff; background:rgba(241,90,36,0.1); }
    .nav-link.active { color:#F15A24; }
    .btn-logout {
      background: none;
      border: none;
      font-family: inherit;
      cursor: pointer;
      text-align: left;
    }
    .cart-link { display:flex; align-items:center; gap:6px; }
    .cart-badge {
      background:#333; color:#888; font-size:0.7rem; font-weight:700;
      min-width:20px; height:20px; border-radius:10px;
      display:flex; align-items:center; justify-content:center; transition:all 0.3s;
    }
    .cart-badge.has-items { background:#F15A24; color:#fff; }
  `]
})
export class NavbarComponent {
  partsService = inject(PartsService);
  auth = inject(AuthService);
}