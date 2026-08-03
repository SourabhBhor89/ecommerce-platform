import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * 404 Not Found page.
 * Shown when no route matches.
 * Will receive full styling in Phase 4 (Shared Components).
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found">
      <mat-icon class="icon">search_off</mat-icon>
      <h1>404</h1>
      <p>The page you're looking for doesn't exist.</p>
      <a mat-raised-button color="primary" routerLink="/home">Go Home</a>
    </div>
  `,
  styles: `
    .not-found {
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
        color: var(--gray-400);
      }

      h1 {
        font-size: 6rem;
        font-weight: 700;
        color: var(--gray-300);
        line-height: 1;
      }

      p {
        font-size: 1.25rem;
        color: var(--text-secondary);
      }
    }
  `,
})
export class NotFoundComponent {}
