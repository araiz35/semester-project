// src/app/components/seller/seller.component.ts
import {
  Component, OnInit, inject, ChangeDetectionStrategy, signal
} from '@angular/core';
import {
  ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl
} from '@angular/forms';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { PartsService } from '../../services/parts.service';
import { Part, PartCategory } from '../../models/part.model';

@Component({
  selector: 'app-seller',
  standalone: true,
  imports: [ReactiveFormsModule, NgFor, NgIf, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="seller-page">
      <div class="page-header">
        <h1 class="page-title">Seller <span class="accent">Dashboard</span></h1>
        <p class="page-sub">Manage your inventory — eBay Motors style.</p>
      </div>

      <div class="dashboard-grid">
        <!-- ── ADD PART FORM ── -->
        <section class="panel form-panel">
          <h2 class="panel-title">➕ List a New Part</h2>

          <form [formGroup]="partForm" (ngSubmit)="onSubmit()" class="part-form" novalidate>

            <!-- Name -->
            <div class="field">
              <label>Part Name <span class="required">*</span></label>
              <input formControlName="name" placeholder="e.g. Shoei X-Fifteen Carbon" />
              <div class="error" *ngIf="f['name'].touched && f['name'].hasError('required')">
                Name is required.
              </div>
            </div>

            <!-- Category -->
            <div class="field">
              <label>Category <span class="required">*</span></label>
              <select formControlName="category" (change)="onCategoryChange()">
                <option value="">-- Select Category --</option>
                <option value="HELMETS">Helmets</option>
                <option value="TIRES">Tires</option>
                <option value="ACCESSORIES">Accessories</option>
              </select>
              <div class="error" *ngIf="f['category'].touched && f['category'].hasError('required')">
                Please select a category.
              </div>
            </div>

            <!-- Price & Stock -->
            <div class="field-row">
              <div class="field">
                <label>Price ($) <span class="required">*</span></label>
                <input formControlName="price" type="number" placeholder="0.00" step="0.01" />
                <div class="error" *ngIf="f['price'].touched && f['price'].hasError('required')">Price required.</div>
                <div class="error" *ngIf="f['price'].touched && f['price'].hasError('min')">Price must be > 0.</div>
              </div>
              <div class="field">
                <label>Stock Count <span class="required">*</span></label>
                <input formControlName="stockCount" type="number" placeholder="0" />
              </div>
            </div>

            <!-- Description -->
            <div class="field">
              <label>Description <span class="required">*</span></label>
              <textarea formControlName="description" rows="3" placeholder="Describe the part..."></textarea>
              <div class="error" *ngIf="f['description'].touched && f['description'].hasError('required')">
                Description is required.
              </div>
            </div>

            <!-- Dynamic Fields: HELMETS -->
            <ng-container *ngIf="selectedCategory() === 'HELMETS'">
              <div class="field-row category-fields">
                <div class="field">
                  <label>Safety Rating</label>
                  <input formControlName="safetyRating" placeholder="e.g. ECE 22.06" />
                </div>
                <div class="field">
                  <label>Shell Material</label>
                  <input formControlName="shellMaterial" placeholder="e.g. Carbon Fiber" />
                </div>
              </div>
            </ng-container>

            <!-- Dynamic Fields: TIRES -->
            <ng-container *ngIf="selectedCategory() === 'TIRES'">
              <div class="field-row category-fields">
                <div class="field">
                  <label>Rim Size</label>
                  <input formControlName="rimSize" placeholder="e.g. 17 inch" />
                </div>
                <div class="field">
                  <label>Compound Type</label>
                  <input formControlName="compoundType" placeholder="e.g. Sport-Touring" />
                </div>
              </div>
            </ng-container>

            <!-- Dynamic Fields: ACCESSORIES -->
            <ng-container *ngIf="selectedCategory() === 'ACCESSORIES'">
              <div class="field-row category-fields">
                <div class="field checkbox-field">
                  <label>
                    <input formControlName="isUniversalFit" type="checkbox" />
                    Universal Fit
                  </label>
                </div>
                <div class="field">
                  <label>Voltage (optional)</label>
                  <input formControlName="voltage" type="number" placeholder="e.g. 12" />
                </div>
              </div>
            </ng-container>

            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="resetForm()">Clear</button>
              <button type="submit" class="btn-primary" [disabled]="partForm.invalid || isSubmitting()">
                {{ isSubmitting() ? 'Listing...' : 'List Part' }}
              </button>
            </div>

            <div class="success-msg" *ngIf="successMessage()">{{ successMessage() }}</div>
            <div class="error-msg" *ngIf="submitError()">{{ submitError() }}</div>
          </form>
        </section>

        <!-- ── INVENTORY TABLE ── -->
        <section class="panel inventory-panel">
          <div class="panel-header">
            <h2 class="panel-title">📦 Your Listings</h2>
            <span class="item-count">{{ partsService.parts().length }} items</span>
          </div>

          <div *ngIf="partsService.isLoading()" class="loading-state">
            <div class="spinner"></div>Loading...
          </div>

          <div class="table-wrapper" *ngIf="!partsService.isLoading()">
            <table class="inventory-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let part of partsService.parts(); trackBy: trackById">
                  <td class="name-cell">{{ part.name }}</td>
                  <td><span class="badge" [attr.data-cat]="part.category">{{ part.category }}</span></td>
                  <td class="price-cell">{{ part.price | currency }}</td>
                  <td [class.low-stock]="part.stockCount < 5">{{ part.stockCount }}</td>
                  <td>
                    <button class="btn-delete" (click)="onDelete(part)" [disabled]="deletingId() === part.id">
                      {{ deletingId() === part.id ? '...' : '🗑' }}
                    </button>
                  </td>
                </tr>
                <tr *ngIf="partsService.parts().length === 0">
                  <td colspan="5" class="empty-row">No parts listed yet. Add one!</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .seller-page { background:#1a1a1a; min-height:100vh; padding:0 0 60px; }
    .page-header {
      padding:48px 40px 32px; background:#111; border-bottom:1px solid #2a2a2a;
    }
    .page-title {
      font-family:'Impact',sans-serif; font-size:2.5rem;
      color:#fff; letter-spacing:2px;
    }
    .accent { color:#F15A24; }
    .page-sub { color:#666; margin-top:8px; }

    .dashboard-grid {
      display:grid; grid-template-columns:400px 1fr;
      gap:24px; padding:32px 40px; align-items:start;
    }
    @media(max-width:900px) { .dashboard-grid { grid-template-columns:1fr; } }

    .panel {
      background:#222; border:1px solid #2e2e2e; border-radius:10px; overflow:hidden;
    }
    .panel-title { font-size:1rem; font-weight:700; color:#fff; letter-spacing:0.5px; }
    .panel-header { display:flex; justify-content:space-between; align-items:center; padding:20px 24px; border-bottom:1px solid #2e2e2e; }
    .item-count { background:#333; color:#888; font-size:0.75rem; padding:4px 12px; border-radius:20px; }

    /* Form */
    .form-panel { padding:24px; }
    .form-panel .panel-title { margin-bottom:20px; }
    .part-form { display:flex; flex-direction:column; gap:14px; }
    .field { display:flex; flex-direction:column; gap:6px; }
    .field label { font-size:0.8rem; font-weight:600; color:#aaa; text-transform:uppercase; letter-spacing:0.5px; }
    .field input, .field select, .field textarea {
      background:#1a1a1a; border:1px solid #333; border-radius:6px;
      color:#fff; padding:10px 14px; font-size:0.9rem;
      transition:border-color 0.2s; outline:none; width:100%;
    }
    .field input:focus, .field select:focus, .field textarea:focus { border-color:#F15A24; }
    .field select option { background:#1a1a1a; }
    .field textarea { resize:vertical; }
    .field-row { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
    .category-fields { background:rgba(241,90,36,0.05); padding:12px; border-radius:8px; border:1px solid rgba(241,90,36,0.2); }
    .checkbox-field label { flex-direction:row; align-items:center; gap:8px; cursor:pointer; }
    .checkbox-field input[type="checkbox"] { width:auto; accent-color:#F15A24; }
    .required { color:#F15A24; }
    .error { font-size:0.75rem; color:#ff6b35; margin-top:2px; }
    .form-actions { display:flex; gap:12px; margin-top:8px; }
    .btn-primary {
      flex:1; padding:12px; background:#F15A24; color:#fff;
      border:none; border-radius:6px; font-weight:700;
      font-size:0.9rem; cursor:pointer; transition:background 0.2s;
    }
    .btn-primary:hover:not(:disabled) { background:#d94e1f; }
    .btn-primary:disabled { background:#333; color:#555; cursor:not-allowed; }
    .btn-secondary {
      padding:12px 20px; background:#333; color:#aaa;
      border:1px solid #444; border-radius:6px; font-weight:600;
      cursor:pointer; transition:all 0.2s;
    }
    .btn-secondary:hover { background:#3a3a3a; color:#fff; }
    .success-msg { color:#4caf50; font-size:0.85rem; font-weight:600; text-align:center; }
    .error-msg { color:#ff6b35; font-size:0.85rem; font-weight:600; text-align:center; }

    /* Table */
    .table-wrapper { overflow-x:auto; }
    .inventory-table { width:100%; border-collapse:collapse; }
    .inventory-table th {
      background:#1a1a1a; color:#666; font-size:0.75rem;
      text-transform:uppercase; letter-spacing:1px;
      padding:12px 16px; text-align:left; font-weight:600;
    }
    .inventory-table td { padding:12px 16px; border-bottom:1px solid #2a2a2a; color:#ccc; font-size:0.88rem; }
    .inventory-table tr:hover td { background:#252525; }
    .name-cell { font-weight:600; color:#fff; }
    .price-cell { color:#F15A24; font-weight:600; }
    .low-stock { color:#ff6b35 !important; font-weight:700; }
    .badge {
      display:inline-block; padding:2px 10px; border-radius:20px;
      font-size:0.7rem; font-weight:700; letter-spacing:0.5px;
    }
    [data-cat="HELMETS"] { background:#1a3a5c; color:#5bc0f8; }
    [data-cat="TIRES"]   { background:#1a3a1a; color:#5bf85b; }
    [data-cat="ACCESSORIES"] { background:#3a2a1a; color:#f8b45b; }
    .empty-row { text-align:center; color:#555; padding:40px !important; }
    .btn-delete {
      background:rgba(255,59,48,0.1); border:1px solid rgba(255,59,48,0.3);
      color:#ff3b30; padding:6px 12px; border-radius:6px;
      cursor:pointer; font-size:0.85rem; transition:all 0.2s;
    }
    .btn-delete:hover:not(:disabled) { background:rgba(255,59,48,0.2); }
    .btn-delete:disabled { opacity:0.4; cursor:not-allowed; }
    .loading-state { display:flex; align-items:center; gap:12px; padding:40px; color:#666; }
    .spinner {
      width:24px; height:24px; border:2px solid #333;
      border-top-color:#F15A24; border-radius:50%;
      animation:spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform:rotate(360deg); } }
  `]
})
export class SellerComponent implements OnInit {
  partsService = inject(PartsService);

  selectedCategory = signal<PartCategory | ''>('');
  isSubmitting = signal(false);
  deletingId = signal<number | null>(null);
  successMessage = signal<string | null>(null);
  submitError = signal<string | null>(null);

  partForm = new FormGroup({
    name:         new FormControl('', [Validators.required]),
    category:     new FormControl<PartCategory | ''>('', [Validators.required]),
    price:        new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    stockCount:   new FormControl<number>(0, [Validators.required, Validators.min(0)]),
    description:  new FormControl('', [Validators.required]),
    // HELMETS
    safetyRating: new FormControl(''),
    shellMaterial:new FormControl(''),
    // TIRES
    rimSize:      new FormControl(''),
    compoundType: new FormControl(''),
    // ACCESSORIES
    isUniversalFit: new FormControl(false),
    voltage:        new FormControl<number | null>(null)
  });

  get f() { return this.partForm.controls; }

  ngOnInit(): void {
    if (this.partsService.parts().length === 0) {
      this.partsService.fetchParts().subscribe();
    }
  }

  onCategoryChange(): void {
    const cat = this.partForm.get('category')?.value as PartCategory | '';
    this.selectedCategory.set(cat);
  }

  onSubmit(): void {
    if (this.partForm.invalid) {
      this.partForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.successMessage.set(null);
    this.submitError.set(null);

    const v = this.partForm.value;
    const base = {
      name: v.name!, price: v.price!, category: v.category as PartCategory,
      stockCount: v.stockCount ?? 0, description: v.description!
    };

    let payload: any = { ...base };
    if (base.category === 'HELMETS') {
      payload = { ...payload, safetyRating: v.safetyRating || 'N/A', shellMaterial: v.shellMaterial || 'N/A' };
    } else if (base.category === 'TIRES') {
      payload = { ...payload, rimSize: v.rimSize || 'N/A', compoundType: v.compoundType || 'N/A' };
    } else if (base.category === 'ACCESSORIES') {
      payload = { ...payload, isUniversalFit: !!v.isUniversalFit, voltage: v.voltage ?? null };
    }

    this.partsService.addPart(payload).subscribe({
      next: (p) => {
        this.isSubmitting.set(false);
        this.successMessage.set(`✅ "${p.name}" listed successfully!`);
        this.resetForm();
        setTimeout(() => this.successMessage.set(null), 4000);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.submitError.set('Failed to list part. Check the server.');
      }
    });
  }

  onDelete(part: Part): void {
    if (!confirm(`Delete "${part.name}"? This cannot be undone.`)) return;
    this.deletingId.set(part.id);
    this.partsService.deletePart(part.id).subscribe({
      next: () => this.deletingId.set(null),
      error: () => this.deletingId.set(null)
    });
  }

  resetForm(): void {
    this.partForm.reset({ stockCount: 0, isUniversalFit: false });
    this.selectedCategory.set('');
  }

  trackById(_: number, part: Part): number { return part.id; }
}
