import { Component, inject, signal, computed } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
import {
  getControlErrorMessage,
  matchFieldsValidator,
  passwordStrengthValidator,
} from '../../../shared/validators/form.validators';
import { getErrorMessage } from '../../../shared/utils/http.util';
import { RegisterRequest } from '../../../models/auth.model';

/**
 * Register page component.
 *
 * Features:
 * - Reactive form with full validation (name, email, password, confirm, phone)
 * - Password strength meter (4 levels: weak → strong)
 * - Confirm password cross-field validator via matchFieldsValidator()
 * - Show / hide toggle on both password fields
 * - Terms acceptance checkbox (required)
 * - Auto-login after successful registration (AuthService.register handles session)
 * - Role-based redirect: admin → /admin/dashboard, customer → /home
 */
@Component({
  selector: 'app-register',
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
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  // ── State ────────────────────────────────────────────────────────────
  readonly submitting = signal(false);
  readonly passwordVisible = signal(false);
  readonly confirmVisible = signal(false);

  // ── Form ─────────────────────────────────────────────────────────────
  readonly form: FormGroup = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName:  ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email:     ['', [Validators.required, Validators.email]],
      phone:     ['', [Validators.pattern(/^\+?[0-9\s\-()]{7,15}$/)]],
      password:  ['', [Validators.required, passwordStrengthValidator()]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue],
    },
    { validators: matchFieldsValidator('password', 'confirmPassword') }
  );

  // ── Password strength ────────────────────────────────────────────────
  readonly passwordStrength = computed(() => {
    const pw: string = this.form.get('password')?.value ?? '';
    return this.calcStrength(pw);
  });

  readonly strengthLabel = computed(() => {
    switch (this.passwordStrength()) {
      case 0: return '';
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Strong';
      default: return '';
    }
  });

  readonly strengthClass = computed(() => {
    switch (this.passwordStrength()) {
      case 1: return 'weak';
      case 2: return 'fair';
      case 3: return 'good';
      case 4: return 'strong';
      default: return '';
    }
  });

  // ── Helpers ──────────────────────────────────────────────────────────
  getError(field: string, label: string): string {
    return getControlErrorMessage(this.form.get(field), label);
  }

  getGroupError(field: string, label: string): string {
    return getControlErrorMessage(this.form.get(field), label);
  }

  get termsControl(): AbstractControl | null {
    return this.form.get('acceptTerms');
  }

  togglePassword(): void {
    this.passwordVisible.update((v) => !v);
  }

  toggleConfirm(): void {
    this.confirmVisible.update((v) => !v);
  }

  private calcStrength(pw: string): number {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8)  score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  }

  // ── Submit ────────────────────────────────────────────────────────────
  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) return;

    const { firstName, lastName, email, password, phone } =
      this.form.getRawValue() as {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        phone: string;
      };

    const request: RegisterRequest = {
      firstName,
      lastName,
      email,
      password,
      phone: phone || undefined,
    };

    this.submitting.set(true);
    this.form.disable();

    this.authService
      .register(request)
      .pipe(finalize(() => {
        this.submitting.set(false);
        this.form.enable();
      }))
      .subscribe({
        next: (token) => {
          this.notification.success(`Welcome to ShopZone, ${firstName}!`);
          const destination =
            token.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/home';
          this.router.navigateByUrl(destination);
        },
        error: (err) => {
          const msg = getErrorMessage(err, 'Registration failed. Please try again.');
          this.notification.error(msg);
          this.form.get('password')?.reset();
          this.form.get('confirmPassword')?.reset();
        },
      });
  }
}
