// src/app/services/parts.service.ts

import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Part, CartItem, PartCategory } from '../models/part.model';

@Injectable({ providedIn: 'root' })
export class PartsService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api/parts';

  // ── Signals ────────────────────────────────────────────────────────────────

  /** Master inventory signal — source of truth from the backend */
  private partsSignal = signal<Part[]>([]);

  /** Shopping cart signal — list of items with quantities */
  cartSignal = signal<CartItem[]>([]);

  /** Loading & error state signals */
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // ── Computed Signals ───────────────────────────────────────────────────────

  /** All parts (read-only public access) */
  readonly parts = computed(() => this.partsSignal());

  /** Filtered by category */
  readonly helmets = computed(() =>
    this.partsSignal().filter(p => p.category === 'HELMETS')
  );
  readonly tires = computed(() =>
    this.partsSignal().filter(p => p.category === 'TIRES')
  );
  readonly accessories = computed(() =>
    this.partsSignal().filter(p => p.category === 'ACCESSORIES')
  );

  /** Total number of items in cart (sum of quantities) */
  readonly cartCount = computed(() =>
    this.cartSignal().reduce((sum, item) => sum + item.quantity, 0)
  );

  /** Total cart dollar value */
  readonly cartTotal = computed(() =>
    this.cartSignal().reduce((sum, item) => sum + item.part.price * item.quantity, 0)
  );

  // ── HTTP Methods ───────────────────────────────────────────────────────────

  /** Fetch all parts from Express backend with updated helmet assets */
  fetchParts(): Observable<Part[]> {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    return this.http.get<Part[]>(this.API_URL).pipe(
      map((parts: Part[]) => {
        return parts.map((part, index) => {
          const nameLower = part.name.toLowerCase();
          let uniqueImage = '';
          
          // Strict identification matching based on item title strings
          if (nameLower.includes('helmet')) {
            // Updated high-fidelity, track-ready helmet assets
            uniqueImage = index % 2 === 0 
              ? 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=600&q=80' // Carbon racing profile
              : 'https://images.unsplash.com/photo-1542438408-aff260654126?w=600&q=80';  // Matte black precision helmet
          } else if (nameLower.includes('tire') || nameLower.includes('tyre')) {
            uniqueImage = nameLower.includes('radial') || nameLower.includes('evo')
              ? 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=600&q=80'
              : 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=600&q=80';
          } else if (nameLower.includes('grip') || nameLower.includes('handlebar')) {
            uniqueImage = 'https://images.unsplash.com/photo-1615887023516-9b6bcd559e87?w=600&q=80';
          } else {
            // Structural fallback based on category context if explicit title keywords are absent
            if (part.category === 'HELMETS') {
              uniqueImage = 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=600&q=80';
            } else if (part.category === 'TIRES') {
              uniqueImage = 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=600&q=80';
            } else {
              uniqueImage = 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&q=80';
            }
          }

          return {
            ...part,
            imageUrl: part.imageUrl || uniqueImage
          };
        });
      }),
      tap({
        next: (parts) => {
          this.partsSignal.set(parts);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.errorMessage.set('Failed to load inventory. Is the server running?');
          this.isLoading.set(false);
          console.error('[PartsService] fetchParts error:', err);
        }
      })
    );
  }

  /** Add a new part via POST */
  addPart(partData: Omit<Part, 'id'>): Observable<Part> {
    return this.http.post<Part>(this.API_URL, partData).pipe(
      tap({
        next: (newPart) => {
          this.partsSignal.update(parts => [...parts, newPart]);
        },
        error: (err) => console.error('[PartsService] addPart error:', err)
      })
    );
  }

  /** Delete a part via DELETE */
  deletePart(id: number): Observable<{ message: string; id: number }> {
    return this.http.delete<{ message: string; id: number }>(`${this.API_URL}/${id}`).pipe(
      tap({
        next: () => {
          this.partsSignal.update(parts => parts.filter(p => p.id !== id));
          this.cartSignal.update(cart => cart.filter(item => item.part.id !== id));
        },
        error: (err) => console.error('[PartsService] deletePart error:', err)
      })
    );
  }

  // ── Cart Methods ───────────────────────────────────────────────────────────

  /** Add a part to cart (or increment quantity if already in cart) */
  addToCart(part: Part): void {
    this.cartSignal.update(cart => {
      const existing = cart.find(item => item.part.id === part.id);
      if (existing) {
        return cart.map(item =>
          item.part.id === part.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...cart, { part, quantity: 1 }];
    });
  }

  /** Remove a part entirely from cart */
  removeFromCart(partId: number): void {
    this.cartSignal.update(cart => cart.filter(item => item.part.id !== partId));
  }

  /** Decrement cart item quantity, remove if reaches 0 */
  decrementCartItem(partId: number): void {
    this.cartSignal.update(cart =>
      cart
        .map(item => item.part.id === partId
          ? { ...item, quantity: item.quantity - 1 }
          : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  /** Clear entire cart */
  clearCart(): void {
    this.cartSignal.set([]);
  }
}