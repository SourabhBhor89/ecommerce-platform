import { Component, Input } from '@angular/core';

export type SkeletonVariant =
  | 'product-card'
  | 'product-grid'
  | 'product-detail'
  | 'list-item'
  | 'table-row'
  | 'profile'
  | 'text'
  | 'rect';

/**
 * Reusable skeleton loader component.
 *
 * Renders animated shimmer placeholders while real content loads.
 * Uses CSS classes from global styles.scss (.skeleton keyframe).
 *
 * Usage:
 *   <!-- Product grid of 8 cards -->
 *   <app-skeleton variant="product-grid" [count]="8" />
 *
 *   <!-- Single product detail page -->
 *   <app-skeleton variant="product-detail" />
 *
 *   <!-- 5 table rows in admin -->
 *   <app-skeleton variant="table-row" [count]="5" />
 *
 *   <!-- Custom rectangle -->
 *   <app-skeleton variant="rect" width="200px" height="40px" />
 */
@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    @switch (variant) {

      <!-- ── Product Card ─────────────────────────────────────────── -->
      @case ('product-card') {
        @for (_ of items; track $index) {
          <div class="sk-product-card">
            <div class="skeleton sk-product-card__image"></div>
            <div class="sk-product-card__body">
              <div class="skeleton sk-product-card__tag"></div>
              <div class="skeleton sk-product-card__title"></div>
              <div class="skeleton sk-product-card__title sk-product-card__title--short"></div>
              <div class="skeleton sk-product-card__price"></div>
              <div class="skeleton sk-product-card__btn"></div>
            </div>
          </div>
        }
      }

      <!-- ── Product Grid ──────────────────────────────────────────── -->
      @case ('product-grid') {
        <div class="sk-grid">
          @for (_ of items; track $index) {
            <div class="sk-product-card">
              <div class="skeleton sk-product-card__image"></div>
              <div class="sk-product-card__body">
                <div class="skeleton sk-product-card__tag"></div>
                <div class="skeleton sk-product-card__title"></div>
                <div class="skeleton sk-product-card__title sk-product-card__title--short"></div>
                <div class="skeleton sk-product-card__price"></div>
                <div class="skeleton sk-product-card__btn"></div>
              </div>
            </div>
          }
        </div>
      }

      <!-- ── Product Detail ────────────────────────────────────────── -->
      @case ('product-detail') {
        <div class="sk-detail">
          <div class="sk-detail__image-col">
            <div class="skeleton sk-detail__main-image"></div>
          </div>
          <div class="sk-detail__info-col">
            <div class="skeleton sk-detail__category"></div>
            <div class="skeleton sk-detail__title"></div>
            <div class="skeleton sk-detail__title sk-detail__title--short"></div>
            <div class="skeleton sk-detail__rating"></div>
            <div class="skeleton sk-detail__price"></div>
            <div class="skeleton sk-detail__desc"></div>
            <div class="skeleton sk-detail__desc sk-detail__desc--short"></div>
            <div class="skeleton sk-detail__desc sk-detail__desc--mid"></div>
            <div class="sk-detail__actions">
              <div class="skeleton sk-detail__btn"></div>
              <div class="skeleton sk-detail__btn sk-detail__btn--sm"></div>
            </div>
          </div>
        </div>
      }

      <!-- ── List Item ─────────────────────────────────────────────── -->
      @case ('list-item') {
        @for (_ of items; track $index) {
          <div class="sk-list-item">
            <div class="skeleton sk-list-item__avatar"></div>
            <div class="sk-list-item__body">
              <div class="skeleton sk-list-item__title"></div>
              <div class="skeleton sk-list-item__sub"></div>
            </div>
            <div class="skeleton sk-list-item__action"></div>
          </div>
        }
      }

      <!-- ── Table Row ─────────────────────────────────────────────── -->
      @case ('table-row') {
        @for (_ of items; track $index) {
          <div class="sk-table-row">
            <div class="skeleton sk-table-row__cell sk-table-row__cell--sm"></div>
            <div class="skeleton sk-table-row__cell sk-table-row__cell--lg"></div>
            <div class="skeleton sk-table-row__cell"></div>
            <div class="skeleton sk-table-row__cell sk-table-row__cell--sm"></div>
            <div class="skeleton sk-table-row__cell sk-table-row__cell--sm"></div>
          </div>
        }
      }

      <!-- ── Profile ───────────────────────────────────────────────── -->
      @case ('profile') {
        <div class="sk-profile">
          <div class="sk-profile__header">
            <div class="skeleton sk-profile__avatar"></div>
            <div class="sk-profile__header-info">
              <div class="skeleton sk-profile__name"></div>
              <div class="skeleton sk-profile__email"></div>
            </div>
          </div>
          @for (_ of items; track $index) {
            <div class="skeleton sk-profile__field"></div>
          }
        </div>
      }

      <!-- ── Text Lines ─────────────────────────────────────────────── -->
      @case ('text') {
        @for (_ of items; track $index) {
          <div class="skeleton sk-text"
               [style.width]="$even ? '80%' : '100%'"
               [style.height]="height || '14px'"></div>
        }
      }

      <!-- ── Generic Rect ──────────────────────────────────────────── -->
      @case ('rect') {
        <div
          class="skeleton"
          [style.width]="width || '100%'"
          [style.height]="height || '40px'"
          [style.border-radius]="borderRadius || 'var(--border-radius-sm)'"
        ></div>
      }

    }
  `,
  styleUrl: './skeleton.component.scss',
})
export class SkeletonComponent {
  @Input() variant: SkeletonVariant = 'rect';
  @Input() count = 1;
  @Input() width?: string;
  @Input() height?: string;
  @Input() borderRadius?: string;

  get items(): number[] {
    return Array.from({ length: this.count }, (_, i) => i);
  }
}
