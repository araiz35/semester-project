// src/app/components/cart/cart.component.ts
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PartsService } from '../../services/parts.service';
import { CartItem } from '../../models/part.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cart-page">
      <div class="page-header">
        <h1 class="page-title">Shopping <span class="accent">Cart</span></h1>
        <span class="item-count">{{ partsService.cartCount() }} item(s)</span>
      </div>

      <div class="cart-content" *ngIf="partsService.cartSignal().length > 0; else emptyCart">
        <div class="cart-items">
          <div class="cart-item" *ngFor="let item of partsService.cartSignal(); trackBy: trackById">
            <div class="item-info">
              <span class="item-cat">{{ item.part.category }}</span>
              <h3 class="item-name">{{ item.part.name }}</h3>
              <span class="item-unit">{{ item.part.price | currency }} each</span>
            </div>
            <div class="item-controls">
              <button class="qty-btn" (click)="partsService.decrementCartItem(item.part.id)">−</button>
              <span class="qty">{{ item.quantity }}</span>
              <button class="qty-btn" (click)="partsService.addToCart(item.part)">+</button>
            </div>
            <div class="item-total">{{ item.part.price * item.quantity | currency }}</div>
            <button class="remove-btn" (click)="partsService.removeFromCart(item.part.id)">✕</button>
          </div>
        </div>

        <div class="cart-summary">
          <h2 class="summary-title">Order Summary</h2>
          <div class="summary-row"><span>Subtotal</span><span>{{ partsService.cartTotal() | currency }}</span></div>
          <div class="summary-row"><span>Shipping</span><span class="free">FREE</span></div>
          <div class="summary-divider"></div>
          <div class="summary-row total"><span>Total</span><span>{{ partsService.cartTotal() | currency }}</span></div>
          <button class="btn-checkout" (click)="onProceedToCheckout()">Proceed to Checkout</button>
          <button class="btn-clear" (click)="partsService.clearCart()">Clear Cart</button>
          <a routerLink="/shop" class="btn-continue">← Continue Shopping</a>
        </div>
      </div>

      <ng-template #emptyCart>
        <div class="empty-cart">
          <div class="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Browse our premium motorcycle parts and add some gear!</p>
          <a routerLink="/shop" class="btn-shop">Shop Now</a>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .cart-page { background:#1a1a1a; min-height:100vh; }
    .page-header {
      display:flex; align-items:center; gap:20px;
      padding:48px 40px 32px; background:#111; border-bottom:1px solid #2a2a2a;
    }
    .page-title { font-family:'Impact',sans-serif; font-size:2.5rem; color:#fff; letter-spacing:2px; }
    .accent { color:#F15A24; }
    .item-count { background:#333; color:#888; padding:6px 16px; border-radius:20px; font-size:0.85rem; }

    .cart-content { display:grid; grid-template-columns:1fr 340px; gap:32px; padding:40px; align-items:start; }
    @media(max-width:900px) { .cart-content { grid-template-columns:1fr; } }

    .cart-items { display:flex; flex-direction:column; gap:12px; }
    .cart-item {
      display:flex; align-items:center; gap:20px;
      background:#222; border:1px solid #2e2e2e; border-radius:10px; padding:20px;
    }
    .item-info { flex:1; }
    .item-cat { font-size:0.7rem; color:#F15A24; font-weight:700; letter-spacing:1px; }
    .item-name { color:#fff; font-weight:700; margin:4px 0; }
    .item-unit { color:#666; font-size:0.82rem; }
    .item-controls { display:flex; align-items:center; gap:12px; }
    .qty-btn {
      width:30px; height:30px; background:#333; border:1px solid #444;
      color:#fff; border-radius:6px; cursor:pointer; font-size:1.1rem;
      display:flex; align-items:center; justify-content:center;
    }
    .qty-btn:hover { background:#F15A24; border-color:#F15A24; }
    .qty { font-weight:700; color:#fff; min-width:24px; text-align:center; }
    .item-total { font-weight:700; color:#F15A24; font-size:1.1rem; min-width:80px; text-align:right; }
    .remove-btn {
      background:none; border:none; color:#555; cursor:pointer;
      font-size:1rem; padding:4px 8px; border-radius:4px;
      transition:color 0.2s;
    }
    .remove-btn:hover { color:#ff3b30; }

    .cart-summary {
      background:#222; border:1px solid #2e2e2e; border-radius:10px;
      padding:28px; display:flex; flex-direction:column; gap:12px; position:sticky; top:80px;
    }
    .summary-title { font-size:1rem; font-weight:700; color:#fff; margin-bottom:8px; }
    .summary-row { display:flex; justify-content:space-between; color:#aaa; font-size:0.9rem; }
    .summary-row.total { color:#fff; font-weight:700; font-size:1.1rem; }
    .free { color:#4caf50; font-weight:700; }
    .summary-divider { border:none; border-top:1px solid #333; margin:4px 0; }
    .btn-checkout {
      width:100%; padding:14px; background:#F15A24; color:#fff; border:none;
      border-radius:8px; font-weight:700; font-size:1rem; cursor:pointer;
      transition:background 0.2s; margin-top:8px;
    }
    .btn-checkout:hover { background:#d94e1f; }
    .btn-clear {
      width:100%; padding:10px; background:#333; color:#aaa; border:1px solid #444;
      border-radius:8px; font-weight:600; cursor:pointer;
    }
    .btn-clear:hover { background:#3a3a3a; }
    .btn-continue { color:#F15A24; text-decoration:none; font-size:0.85rem; text-align:center; }

    .empty-cart {
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      padding:100px 40px; text-align:center;
    }
    .empty-icon { font-size:5rem; margin-bottom:24px; opacity:0.3; }
    .empty-cart h2 { color:#fff; font-size:1.5rem; margin-bottom:12px; }
    .empty-cart p { color:#666; margin-bottom:32px; }
    .btn-shop {
      padding:14px 40px; background:#F15A24; color:#fff; text-decoration:none;
      border-radius:8px; font-weight:700; font-size:1rem;
    }
    .btn-shop:hover { background:#d94e1f; }
  `]
})
export class CartComponent {
  partsService = inject(PartsService);

  trackById(_: number, item: CartItem): number { 
    return item.part.id; 
  }

  /**
   * Executes the checkout transaction loop
   */
  onProceedToCheckout(): void {
    // Structural confirmation check logic
    alert('🎉 Thank you for your shopping! Your order has been placed successfully.');
    
    // Clear out application reactive state values via signals loop
    this.partsService.clearCart();
  }
}