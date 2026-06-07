// src/app/components/part-card/part-card.component.ts
import {
  Component, Input, Output, EventEmitter, ChangeDetectionStrategy
} from '@angular/core';
import { CurrencyPipe, UpperCasePipe, NgIf } from '@angular/common';
import { Part, HelmetPart, TirePart, AccessoryPart } from '../../models/part.model';

@Component({
  selector: 'app-part-card',
  standalone: true,
  imports: [CurrencyPipe, UpperCasePipe, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card" [class.out-of-stock]="part.stockCount === 0">
      
      <div class="image-container">
        <img 
          [src]="part.imageUrl" 
          [alt]="part.name"
          (error)="onImageError($event)"
          class="part-image" 
        />
        <div class="image-overlay">
          <span class="category-badge">{{ part.category | uppercase }}</span>
          <span class="stock-indicator" [class.low]="part.stockCount < 5">
            {{ part.stockCount > 0 ? part.stockCount + ' left' : 'OUT OF STOCK' }}
          </span>
        </div>
      </div>

      <div class="card-body">
        <h3 class="part-name">{{ part.name }}</h3>
        <p class="part-desc">{{ part.description }}</p>

        <div *ngIf="isHelmet(part)" class="specs">
          <div class="spec"><span class="spec-label">Safety</span><span class="spec-value">{{ asHelmet(part).safetyRating }}</span></div>
          <div class="spec"><span class="spec-label">Shell</span><span class="spec-value">{{ asHelmet(part).shellMaterial }}</span></div>
        </div>

        <div *ngIf="isTire(part)" class="specs">
          <div class="spec"><span class="spec-label">Rim Size</span><span class="spec-value">{{ asTire(part).rimSize }}</span></div>
          <div class="spec"><span class="spec-label">Compound</span><span class="spec-value">{{ asTire(part).compoundType }}</span></div>
        </div>

        <div *ngIf="isAccessory(part)" class="specs">
          <div class="spec">
            <span class="spec-label">Universal Fit</span>
            <span class="spec-value">{{ asAccessory(part).isUniversalFit ? '✅ Yes' : '❌ Model Specific' }}</span>
          </div>
          <div class="spec" *ngIf="asAccessory(part).voltage">
            <span class="spec-label">Voltage</span>
            <span class="spec-value">{{ asAccessory(part).voltage }}V</span>
          </div>
        </div>
      </div>

      <div class="card-footer">
        <span class="price">{{ part.price | currency:'USD':'symbol':'1.2-2' }}</span>
        <button
          class="btn-add"
          [disabled]="part.stockCount === 0"
          (click)="addToCart.emit(part)">
          {{ part.stockCount > 0 ? '+ Add to Cart' : 'Unavailable' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .card {
      background:#222; border:1px solid #333; border-radius:10px;
      overflow:hidden; display:flex; flex-direction:column;
      transition:transform 0.2s, border-color 0.2s;
    }
    .card:hover { transform:translateY(-4px); border-color:#F15A24; }
    .card.out-of-stock { opacity:0.55; }
    
    /* Image Container & Animation Effects */
    .image-container {
      position: relative;
      width: 100%;
      height: 180px;
      background: #111;
      overflow: hidden;
      border-bottom: 1px solid #2e2e2e;
    }
    .part-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .card:hover .part-image {
      transform: scale(1.06);
    }
    .image-overlay {
      position: absolute;
      top: 0; left: 0; right: 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: linear-gradient(to bottom, rgba(17,17,17,0.85) 0%, rgba(17,17,17,0) 100%);
    }

    .category-badge {
      font-size:0.68rem; font-weight:700; letter-spacing:1.5px;
      color:#F15A24; background:rgba(241,90,36,0.12);
      padding:3px 10px; border-radius:20px; border:1px solid rgba(241,90,36,0.3);
      backdrop-filter: blur(4px);
    }
    .stock-indicator { 
      font-size:0.72rem; 
      color:#aaa; 
      font-weight:600;
      text-shadow: 0 1px 3px rgba(0,0,0,0.9);
    }
    .stock-indicator.low { color:#ff6b35; }
    
    .card-body { padding:16px; flex:1; }
    .part-name { font-size:1rem; font-weight:700; color:#fff; margin-bottom:8px; line-height:1.3; }
    .part-desc { font-size:0.82rem; color:#888; line-height:1.5; margin-bottom:14px; }
    .specs { display:flex; flex-direction:column; gap:6px; }
    .spec { display:flex; justify-content:space-between; font-size:0.8rem; }
    .spec-label { color:#666; }
    .spec-value { color:#ccc; font-weight:600; text-align:right; }
    .card-footer {
      display:flex; justify-content:space-between; align-items:center;
      padding:14px 16px; background:#1a1a1a; border-top:1px solid #2e2e2e;
    }
    .price { font-size:1.25rem; font-weight:700; color:#F15A24; }
    .btn-add {
      padding:8px 16px; background:#F15A24; color:#fff; border:none;
      border-radius:6px; font-weight:700; font-size:0.82rem; letter-spacing:0.5px;
      cursor:pointer; transition:background 0.2s;
    }
    .btn-add:hover:not(:disabled) { background:#d94e1f; }
    .btn-add:disabled { background:#333; color:#666; cursor:not-allowed; }
  `]
})
export class PartCardComponent {
  @Input({ required: true }) part!: Part;
  @Output() addToCart = new EventEmitter<Part>();

  isHelmet(p: Part): p is HelmetPart       { return p.category === 'HELMETS'; }
  isTire(p: Part): p is TirePart           { return p.category === 'TIRES'; }
  isAccessory(p: Part): p is AccessoryPart { return p.category === 'ACCESSORIES'; }
  
  asHelmet(p: Part): HelmetPart            { return p as HelmetPart; } // Fixed parameter type
  asTire(p: Part): TirePart                { return p as TirePart; }
  asAccessory(p: Part): AccessoryPart     { return p as AccessoryPart; }

  // Fallback fallback asset if target link fails
  onImageError(event: any) {
    event.target.src = 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=500&q=80'; 
  }
}