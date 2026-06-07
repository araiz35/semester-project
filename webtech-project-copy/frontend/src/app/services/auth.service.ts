// src/app/services/auth.service.ts
import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'buyer' | 'seller';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API = 'http://localhost:3000/api/auth';
  
  private userSignal = signal<User | null>(this.loadUser());
  
  readonly currentUser = computed(() => this.userSignal());
  readonly isLoggedIn = computed(() => !!this.userSignal());
  readonly isSeller = computed(() => this.userSignal()?.role === 'seller');

  private loadUser(): User | null {
    try {
      const u = localStorage.getItem('moto_user');
      return u ? JSON.parse(u) : null;
    } catch { 
      return null; 
    }
  }

  register(data: { username: string; email: string; password: string; role: string }) {
    return this.http.post<{ token: string; user: User }>(`${this.API}/register`, data).pipe(
      tap(res => this.saveSession(res.token, res.user))
    );
  }

  login(data: { email: string; password: string }) {
    return this.http.post<{ token: string; user: User }>(`${this.API}/login`, data).pipe(
      tap(res => this.saveSession(res.token, res.user))
    );
  }

  logout() {
    localStorage.removeItem('moto_token');
    localStorage.removeItem('moto_user');
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('moto_token');
  }

  private saveSession(token: string, user: User) {
    localStorage.setItem('moto_token', token);
    localStorage.setItem('moto_user', JSON.stringify(user));
    this.userSignal.set(user);
  }
}