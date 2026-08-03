import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

/**
 * Reusable empty state component.
 *
 * Used whenever a list, search, or page has no data to show.
 *
 * Usage:
 *   <!-- No products found after search -->
 *   <app-empty-state
 *     icon="search_off"
 *     title="No products found"
 *     message="Try adjusting your filters or search term"
 *     actionLabel="Clear Filters"
 *     (action)="clearFilters()"
 *   />
 *
 *   <!-- Empty cart -->
 *   <app-empty-state
 *     icon="shopping_cart"
 *     title="Your cart is empty"
 *     message="Start shopping to add items to your cart"
 *     actionLabel="Browse Products"
 *     actionRoute="/products"
 *   />
 */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, RouterLink],
  template: `
    <div class="empty-state">
      <div class="empty-state__icon-wrapper">
        <mat-icon class="empty-state__icon">{{ icon }}</mat-icon>
      </div>

      <div class="empty-state__text">
        <h3 class="empty-state__title">{{ title }}</h3>
        @if (message) {
          <p class="empty-state__message">{{ message }}</p>
        }
      </div>

      @if (actionLabel) {
        @if (actionRoute) {
          <a
            mat-raised-button
            color="primary"
            [routerLink]="actionRoute"
            class="empty-state__action"
          >
            {{ actionLabel }}
          </a>
        } @else {
          <button
            mat-raised-button
            color="primary"
            (click)="action.emit()"
            class="empty-state__action"
          >
            {{ actionLabel }}
          </button>
        }
      }
    </div>
  `,
  styles: `
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-md);
      padding: var(--spacing-2xl) var(--spacing-lg);
      text-align: center;
      min-height: 240px;

      &__icon-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: var(--gray-100);
      }

      &__icon {
        font-size: 2.5rem;
        width: 2.5rem;
        height: 2.5rem;
        color: var(--gray-400);
      }

      &__text {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xs);
        max-width: 360px;
      }

      &__title {
        font-size: var(--font-size-xl);
        font-weight: 600;
        color: var(--text-primary);
      }

      &__message {
        font-size: var(--font-size-sm);
        color: var(--text-secondary);
        line-height: 1.6;
      }

      &__action {
        margin-top: var(--spacing-xs);
        text-decoration: none;
      }
    }
  `,
})
export class EmptyStateComponent {
  @Input({ required: true }) icon = 'inbox';
  @Input({ required: true }) title = 'Nothing here yet';
  @Input() message = '';
  @Input() actionLabel = '';
  @Input() actionRoute = '';
  @Output() action = new EventEmitter<void>();
}
