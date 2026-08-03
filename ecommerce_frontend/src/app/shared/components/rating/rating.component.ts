import {
  Component,
  Input,
  Output,
  EventEmitter,
  computed,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

/**
 * Reusable star rating component.
 *
 * Usage (read-only):
 *   <app-rating [value]="4.3" [count]="128" />
 *
 * Usage (interactive):
 *   <app-rating [value]="userRating" [interactive]="true" (ratingChange)="onRate($event)" />
 *
 * Renders full, half, and empty stars based on the decimal value.
 * Interactive mode shows hover state and emits on click.
 */
@Component({
  selector: 'app-rating',
  standalone: true,
  imports: [MatIconModule, DecimalPipe],
  template: `
    <div
      class="rating"
      [class.rating--interactive]="interactive"
      [attr.aria-label]="ariaLabel()"
      [attr.role]="interactive ? 'slider' : 'img'"
      [attr.aria-valuenow]="interactive ? (hovered() || value) : null"
      [attr.aria-valuemin]="interactive ? 1 : null"
      [attr.aria-valuemax]="interactive ? maxStars : null"
    >
      @for (star of stars(); track $index) {
        @if (interactive) {
          <button
            type="button"
            class="rating__star rating__star--btn"
            [class.rating__star--filled]="($index + 1) <= (hovered() || value)"
            [class.rating__star--hovered]="($index + 1) <= hovered()"
            (mouseenter)="onHover($index + 1)"
            (mouseleave)="onHoverEnd()"
            (click)="onSelect($index + 1)"
            [attr.aria-label]="'Rate ' + ($index + 1) + ' out of ' + maxStars"
          >
            <mat-icon>{{ getStarIcon($index + 1) }}</mat-icon>
          </button>
        } @else {
          <span
            class="rating__star"
            [class.rating__star--filled]="star === 'full'"
            [class.rating__star--half]="star === 'half'"
          >
            <mat-icon>{{ star === 'full' ? 'star' : star === 'half' ? 'star_half' : 'star_border' }}</mat-icon>
          </span>
        }
      }

      @if (count !== null && !interactive) {
        <span class="rating__count">({{ count | number }})</span>
      }
    </div>
  `,
  styles: `
    .rating {
      display: inline-flex;
      align-items: center;
      gap: 1px;

      &--interactive {
        gap: 2px;
      }

      &__star {
        display: inline-flex;
        color: #ffc107;
        font-size: 1rem;

        mat-icon {
          font-size: 1.1rem;
          width: 1.1rem;
          height: 1.1rem;
        }

        &--btn {
          background: none;
          border: none;
          padding: 2px;
          cursor: pointer;
          border-radius: 50%;
          transition: transform 150ms ease, background 150ms ease;

          &:hover {
            transform: scale(1.2);
            background: rgba(255, 193, 7, 0.12);
          }
        }

        &--filled mat-icon,
        &--hovered mat-icon {
          color: #ffc107;
        }

        mat-icon {
          color: #e0e0e0;
        }

        &--half mat-icon {
          color: #ffc107;
        }
      }

      &__count {
        font-size: 0.75rem;
        color: var(--text-secondary);
        margin-left: 4px;
        white-space: nowrap;
      }
    }
  `,
})
export class RatingComponent {
  @Input() value: number = 0;
  @Input() maxStars: number = 5;
  @Input() count: number | null = null;
  @Input() interactive: boolean = false;
  @Output() ratingChange = new EventEmitter<number>();

  readonly hovered = signal(0);

  readonly ariaLabel = computed(() =>
    `Rating: ${this.value} out of ${this.maxStars} stars${this.count !== null ? `, ${this.count} reviews` : ''}`
  );

  readonly stars = computed<('full' | 'half' | 'empty')[]>(() => {
    const result: ('full' | 'half' | 'empty')[] = [];
    for (let i = 1; i <= this.maxStars; i++) {
      if (i <= Math.floor(this.value)) result.push('full');
      else if (i - 0.5 <= this.value) result.push('half');
      else result.push('empty');
    }
    return result;
  });

  getStarIcon(index: number): string {
    const active = this.hovered() || this.value;
    return index <= active ? 'star' : 'star_border';
  }

  onHover(index: number): void {
    if (this.interactive) this.hovered.set(index);
  }

  onHoverEnd(): void {
    if (this.interactive) this.hovered.set(0);
  }

  onSelect(index: number): void {
    if (this.interactive) {
      this.ratingChange.emit(index);
    }
  }
}
