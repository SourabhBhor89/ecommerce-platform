import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';

/**
 * 403 Access Denied page.
 * Shown when a user navigates to a route they don't have permission for.
 * Will receive full styling in Phase 4 (Shared Components).
 */
@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="access-denied">
      <mat-icon class="icon">lock</mat-icon>
      <h1>403</h1>
      <h2>Access Denied</h2>
      <p>You don't have permission to view this page.</p>
      <a mat-raised-button color="primary" [routerLink]="homeRoute">Go to Dashboard</a>
    </div>
  `,
  styles: `
    .access-denied {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      gap: 1rem;
      text-align: center;
      padding: 2rem;

      .icon {
        font-size: 5rem;
        width: 5rem;
        height: 5rem;
        color: var(--warn);
      }

      h1 {
        font-size: 6rem;
        font-weight: 700;
        color: var(--gray-300);
        line-height: 1;
      }

      h2 {
        font-size: 1.5rem;
        color: var(--text-primary);
      }

      p {
        font-size: 1.125rem;
        color: var(--text-secondary);
      }
    }
  `,
})
export class AccessDeniedComponent {
  private readonly authService = inject(AuthService);

  get homeRoute(): string {
    return this.authService.isAdmin() ? '/admin/dashboard' : '/home';
  }
}
