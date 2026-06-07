// src/app/components/shop/shop.component.ts
import {
  Component, OnInit, OnDestroy, inject, signal, computed, ChangeDetectionStrategy
} from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common'; // Added DatePipe here
import { PartsService } from '../../services/parts.service';
import { AuthService } from '../../services/auth.service';
import { PartCardComponent } from '../part-card/part-card.component';
import { Part, PartCategory } from '../../models/part.model';

type FilterCategory = PartCategory | 'ALL';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [NgFor, NgIf, DatePipe, PartCardComponent], // Included DatePipe for live updates
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shop-page">
      <!-- Hero Banner & Interactive Greeting Grid -->
      <div class="hero">
        <div class="hero-grid">
          
          <!-- Left Column: Core Brand Messaging & Live Weather Row -->
          <div class="hero-content">
            <h1 class="hero-title">GEAR UP.<br><span class="accent">RIDE ON.</span></h1>
            <p class="hero-sub">Premium motorcycle parts. Race-proven performance.</p>
            
            <!-- Sleek, standalone weather pill injected in the structural gap -->
            <div class="hero-live-meta">
              <span class="meta-time">{{ currentTime() | date:'hh:mm:ss a' }}</span>
              <span class="meta-divider">//</span>
              <span class="meta-date">{{ currentTime() | date:'EEE, MMM d' }}</span>
              <span class="meta-divider">//</span>
              <span class="meta-weather">📍 WAH: 30°C</span>
            </div>
          </div>
          
          <!-- Right Column: Contextual User Greeting Panel -->
          <div class="greeting-panel">
            <div class="greeting-wrapper">
              <h2 *ngIf="auth.isLoggedIn(); else guestGreeting" class="user-welcome">
                Welcome back, <span class="accent-username">{{ auth.currentUser()?.username }}</span>!
              </h2>
              <ng-template #guestGreeting>
                <h2 class="user-welcome">Welcome to <span class="brand-underline">MOTOMARKET</span></h2>
              </ng-template>
              <p class="subtitle-prompt">{{ getGreetingSubtitle() }}</p>
            </div>
          </div>

        </div>

        <!-- Background Decorative Elements -->
        <div class="hero-decoration">
          <div class="deco-ring"></div>
          <div class="deco-ring deco-ring-2"></div>
        </div>
      </div>

      <!-- Category Filter Tabs -->
      <div class="filter-bar">
        <button
          *ngFor="let cat of categories"
          class="filter-btn"
          [class.active]="activeFilter() === cat.value"
          (click)="setFilter(cat.value)">
          <span class="filter-icon">{{ cat.icon }}</span>
          {{ cat.label }}
          <span class="filter-count">{{ getCount(cat.value) }}</span>
        </button>
      </div>

      <!-- Loading / Error States -->
      <div *ngIf="partsService.isLoading()" class="state-message">
        <div class="spinner"></div>
        <p>Loading inventory...</p>
      </div>

      <div *ngIf="partsService.errorMessage()" class="state-message error">
        <span>⚠️</span>
        <p>{{ partsService.errorMessage() }}</p>
        <button class="btn-retry" (click)="loadParts()">Retry</button>
      </div>

      <!-- Cart Toast -->
      <div class="toast" [class.show]="toastVisible()">
        ✅ Added to cart!
      </div>

      <!-- Products Grid -->
      <div class="products-grid" *ngIf="!partsService.isLoading() && !partsService.errorMessage()">
        <div *ngIf="filteredParts().length === 0" class="empty-state">
          No parts found in this category.
        </div>
        <app-part-card
          *ngFor="let part of filteredParts(); trackBy: trackById"
          [part]="part"
          [disabled]="part.stock === 0"
          (addToCart)="onAddToCart($event)">
        </app-part-card>
      </div>
    </div>
  `,
  styles: [`
    .shop-page { background:#1a1a1a; min-height:100vh; }

    /* Split Grid Architecture for Hero & Greetings */
    .hero {
      position:relative; overflow:hidden;
      background:linear-gradient(135deg, #111 0%, #1e1e1e 50%, #151515 100%);
      padding:60px 40px; border-bottom:1px solid #2a2a2a;
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      align-items: center;
      position: relative;
      z-index: 2;
    }
    @media (max-width: 768px) {
      .hero-grid { grid-template-columns: 1fr; gap: 24px; }
    }
    
    /* Brand Message Layout */
    .hero-content { display: flex; flex-direction: column; align-items: flex-start; }
    .hero-title {
      font-family:'Impact',sans-serif; font-size:4rem;
      color:#fff; line-height:1; margin-bottom:16px; letter-spacing:2px;
    }
    .accent { color:#F15A24; }
    .hero-sub { color:#888; font-size:1.1rem; letter-spacing:1px; margin-bottom: 24px; }

    /* Sleek, minimal weather & runtime metrics line */
    .hero-live-meta {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-family: 'monospace', sans-serif;
      font-size: 0.95rem;
      font-weight: 700;
      color: #888;
      background: rgba(255, 255, 255, 0.03);
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #2e2e2e;
      backdrop-filter: blur(4px);
    }
    .meta-time { color: #fff; }
    .meta-weather { color: #F15A24; letter-spacing: 0.5px; }
    .meta-divider { color: #444; font-weight: 400; }

    /* Interactive Interface greeting panel */
    .greeting-panel {
      display: flex;
      justify-content: flex-start;
    }
    .greeting-wrapper {
      background: rgba(34, 34, 34, 0.6);
      backdrop-filter: blur(8px);
      border: 1px solid #2a2a2a;
      padding: 24px 32px;
      border-radius: 12px;
      max-width: 440px;
      width: 100%;
      animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .user-welcome {
      color: #fff;
      font-size: 1.8rem;
      font-weight: 800;
      margin: 0 0 10px 0;
      letter-spacing: -0.5px;
    }
    .accent-username { color: #F15A24; }
    .brand-underline { border-bottom: 2px solid #F15A24; }
    .subtitle-prompt {
      color: #aaa;
      font-size: 0.95rem;
      line-height: 1.5;
      margin: 0;
    }

    /* Abstract UI background rings */
    .hero-decoration { position:absolute; right:80px; top:50%; transform:translateY(-50%); z-index: 1; }
    .deco-ring {
      width:200px; height:200px; border-radius:50%;
      border:2px solid rgba(241,90,36,0.15); position:absolute;
      top:50%; left:50%; transform:translate(-50%,-50%);
    }
    .deco-ring-2 {
      width:320px; height:320px;
      border-color:rgba(241,90,36,0.06);
    }

    /* Filter Bar */
    .filter-bar {
      display:flex; gap:12px; padding:24px 40px;
      background:#1a1a1a; border-bottom:1px solid #2a2a2a;
      overflow-x:auto;
    }
    .filter-btn {
      display:flex; align-items:center; gap:8px;
      padding:10px 20px; background:#252525;
      border:1px solid #333; border-radius:6px;
      color:#aaa; font-size:0.88rem; font-weight:600;
      cursor:pointer; transition:all 0.2s; white-space:nowrap;
      text-transform:uppercase; letter-spacing:0.5px;
    }
    .filter-btn:hover { color:#fff; border-color:#555; }
    .filter-btn.active { background:rgba(241,90,36,0.15); border-color:#F15A24; color:#F15A24; }
    .filter-count {
      background:#333; color:#888; font-size:0.68rem;
      padding:2px 8px; border-radius:10px; font-weight:700;
    }
    .filter-btn.active .filter-count { background:rgba(241,90,36,0.3); color:#F15A24; }

    /* Grid */
    .products-grid {
      display:grid;
      grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));
      gap:24px; padding:40px;
    }
    .empty-state {
      grid-column:1/-1; text-align:center;
      color:#555; padding:60px; font-size:1.1rem;
    }

    /* States */
    .state-message {
      display:flex; flex-direction:column; align-items:center;
      gap:12px; padding:60px; color:#888; text-align:center;
    }
    .state-message.error { color:#ff6b35; }
    .spinner {
      width:36px; height:36px; border:3px solid #333;
      border-top-color:#F15A24; border-radius:50%;
      animation:spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform:rotate(360deg); } }
    .btn-retry {
      padding:8px 20px; background:#F15A24; color:#fff;
      border:none; border-radius:6px; cursor:pointer; font-weight:600;
    }

    /* Toast */
    .toast {
      position:fixed; bottom:24px; right:24px;
      background:#1e3a1e; border:1px solid #4caf50;
      color:#4caf50; padding:12px 24px; border-radius:8px;
      font-weight:600; z-index:999;
      transform:translateY(80px); opacity:0;
      transition:all 0.3s cubic-bezier(0.175,0.885,0.32,1.275);
    }
    .toast.show { transform:translateY(0); opacity:1; }

    /* Animations */
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(20px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `]
})
export class ShopComponent implements OnInit, OnDestroy {
  partsService = inject(PartsService);
  auth = inject(AuthService);

  activeFilter = signal<FilterCategory>('ALL');
  toastVisible = signal(false);
  
  // High-precision clock runtime state tracking
  currentTime = signal<Date>(new Date());
  private clockTimerId: any;

  categories = [
    { value: 'ALL' as FilterCategory, label: 'All Parts', icon: '🔧' },
    { value: 'HELMETS' as FilterCategory, label: 'Helmets', icon: '⛑️' },
    { value: 'TIRES' as FilterCategory, label: 'Tires', icon: '⚙️' },
    { value: 'ACCESSORIES' as FilterCategory, label: 'Accessories', icon: '📦' }
  ];

  filteredParts = computed(() => {
    const filter = this.activeFilter();
    const all = this.partsService.parts();
    return filter === 'ALL' ? all : all.filter(p => p.category === filter);
  });

  ngOnInit(): void {
    this.loadParts();
    
    // Spin up standard 1-second ticking engine
    this.clockTimerId = setInterval(() => {
      this.currentTime.set(new Date());
    }, 1000);
  }

  ngOnDestroy(): void {
    // Teardown background timers safely to ensure zero memory leaking
    if (this.clockTimerId) {
      clearInterval(this.clockTimerId);
    }
  }

  loadParts(): void {
    this.partsService.fetchParts().subscribe();
  }

  setFilter(cat: FilterCategory): void {
    this.activeFilter.set(cat);
  }

  getCount(cat: FilterCategory): number {
    const all = this.partsService.parts();
    return cat === 'ALL' ? all.length : all.filter(p => p.category === cat).length;
  }

  getGreetingSubtitle(): string {
    const user = this.auth.currentUser();
    if (!user) {
      return 'Sign in to access your custom garage dashboard, list machine parts, or complete pending checkouts.';
    }
    return user.role === 'seller'
      ? 'Fulfill active customer transactions or scale out your current marketplace mechanical inventory.'
      : 'What track-ready upgrades or precision components are we hunting down today?';
  }

  onAddToCart(part: Part): void {
    this.partsService.addToCart(part);
    this.toastVisible.set(true);
    setTimeout(() => this.toastVisible.set(false), 2200);
  }

  trackById(_: number, part: Part): number { return part.id; }
}