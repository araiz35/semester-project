// src/app/components/login/login.component.ts
import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">🏍 MOTO<span class="accent">MARKET</span></div>
        <h2 class="auth-title">Welcome Back</h2>
        <p class="auth-sub">Sign in to your account</p>
        
        <!-- TYPO FIXED HERE: Removed the stray '/' from [formGroup] -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="field">
            <label>Email</label>
            <input formControlName="email" type="email" placeholder="you@email.com" />
            <div class="error" *ngIf="f['email'].touched && f['email'].invalid">Enter a valid email.</div>
          </div>
          
          <div class="field">
            <label>Password</label>
            <input formControlName="password" type="password" placeholder="••••••••" />
            <div class="error" *ngIf="f['password'].touched && f['password'].invalid">Password is required.</div>
          </div>
          
          <div class="server-error" *ngIf="errorMsg()">{{ errorMsg() }}</div>
          
          <button type="submit" class="btn-submit" [disabled]="isLoading()">
            {{ isLoading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
        
        <p class="auth-switch">Don't have an account? <a routerLink="/register">Register here</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; background: #1a1a1a;
      display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .auth-card {
      background: #222; border: 1px solid #333; border-radius: 12px;
      padding: 40px; width: 100%; max-width: 420px;
    }
    .auth-logo {
      font-family: 'Impact', sans-serif; font-size: 1.5rem;
      color: #fff; letter-spacing: 3px; margin-bottom: 24px; text-align: center;
    }
    .accent { color: #F15A24; }
    .auth-title { color: #fff; font-size: 1.5rem; font-weight: 700; text-align: center; }
    .auth-sub { color: #666; text-align: center; margin: 8px 0 28px; font-size: 0.9rem; }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: 0.8rem; font-weight: 600; color: #aaa; text-transform: uppercase; letter-spacing: 0.5px; }
    .field input {
      background: #1a1a1a; border: 1px solid #333; border-radius: 6px;
      color: #fff; padding: 12px 14px; font-size: 0.95rem; outline: none;
    }
    .field input:focus { border-color: #F15A24; }
    .error { font-size: 0.75rem; color: #ff6b35; }
    .server-error {
      background: rgba(255,59,48,0.1); border: 1px solid rgba(255,59,48,0.3);
      color: #ff3b30; padding: 10px 14px; border-radius: 6px; font-size: 0.85rem;
    }
    .btn-submit {
      padding: 14px; background: #F15A24; color: #fff; border: none;
      border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer;
      transition: background 0.2s; margin-top: 8px;
    }
    .btn-submit:hover:not(:disabled) { background: #d94e1f; }
    .btn-submit:disabled { background: #333; color: #555; cursor: not-allowed; }
    .auth-switch { text-align: center; color: #666; font-size: 0.88rem; margin-top: 20px; }
    .auth-switch a { color: #F15A24; text-decoration: none; font-weight: 600; }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  
  isLoading = signal(false);
  errorMsg = signal<string | null>(null);
  
  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required])
  });

  get f() { return this.form.controls; }

  onSubmit() {
    if (this.form.invalid) { 
      this.form.markAllAsTouched(); 
      return; 
    }
    
    this.isLoading.set(true);
    this.errorMsg.set(null);
    
    this.auth.login(this.form.value as any).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/shop']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMsg.set(err.error?.error || 'Login failed. Try again.');
      }
    });
  }
}