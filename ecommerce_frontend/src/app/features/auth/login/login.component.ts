import { Component, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { getControlErrorMessage } from '../../../shared/validators/form.validators';
import { getErrorMessage } from '../../../shared/utils/http.util';
import { LoginRequest } from '../../../models/auth.model';

/**
 * Login page component.
 *
 * Features:
 * - Reactive form with email + password validation
 * - Show / hide password toggle
 * - Remember Me checkbox (passes flag to AuthService.login)
 * - returnUrl query-param support — redirects back after successful login
 * - Inline field-level validation messages via getControlErrorMessage()
 * - Submitting state disables form + shows spinner in button
 * - Role-based redirect: admin → /admin/dashboard, customer → /home
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);

  // ── State ────────────────────────────────────────────────────────────
  readonly submitting = signal(false);
  readonly passwordVisible = signal(false);
  private returnUrl = '/home';

  // ── Form ─────────────────────────────────────────────────────────────
  readonly form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true],
  });

  // ── Lifecycle ────────────────────────────────────────────────────────
  ngOnInit(): void {
    // Capture returnUrl from query params (set by authGuard on redirect)
    this.returnUrl =
      this.route.snapshot.queryParamMap.get('returnUrl') ?? '/home';
  }

  // ── Helpers ──────────────────────────────────────────────────────────
  getError(field: string, label: string): string {
    return getControlErrorMessage(this.form.get(field), label);
  }

  togglePassword(): void {
    this.passwordVisible.update((v) => !v);
  }

  // ── Submit ────────────────────────────────────────────────────────────
  onSubmit(): void {
    if (this.form.invalid || this.submitting()) return;

    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { email, password, rememberMe } = this.form.getRawValue() as {
      email: string;
      password: string;
      rememberMe: boolean;
    };

    const request: LoginRequest = { email, password };

    this.submitting.set(true);
    this.form.disable();

    this.authService
      .login(request, rememberMe)
      .pipe(finalize(() => {
        this.submitting.set(false);
        this.form.enable();
      }))
      .subscribe({
        next: (token) => {
          this.notification.success(`Welcome back!`);
          const destination =
            token.role === 'ROLE_ADMIN' ? '/admin/dashboard' : this.returnUrl;
          this.router.navigateByUrl(destination);
        },
        error: (err) => {
          const msg = getErrorMessage(err, 'Invalid email or password');
          this.notification.error(msg);
          // Keep password field clear on error — security best practice
          this.form.get('password')?.reset();
        },
      });
  }
}
