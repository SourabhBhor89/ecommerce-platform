import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatRippleModule } from '@angular/material/core';
import { DecimalPipe } from '@angular/common';

import { ProductResponse } from '../../../models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { NotificationService } from '../../../core/services/notification.service';
import { formatCurrency } from '../../utils/http.util';
import { RatingComponent } from '../rating/rating.component';

import { handleImageError } from '../../utils/image.util';

/**
 * Reusable product card component.
 */
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [
    RouterLink,
    DecimalPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatRippleModule,
    RatingComponent,
  ],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: ProductResponse;
  @Input() compact = false; // Compact mode for mobile/list views
  @Input() inStock = true;
  @Input() stockQuantity?: number;
  @Output() addedToCart = new EventEmitter<ProductResponse>();
  @Output() addedToWishlist = new EventEmitter<ProductResponse>();

  private readonly cartService = inject(CartService);
  private readonly notification = inject(NotificationService);

  get isAvailable(): boolean {
    if (!this.product.active) {
      return false;
    }
    if (this.inStock === false) {
      return false;
    }
    if (this.stockQuantity !== undefined && this.stockQuantity <= 0) {
      return false;
    }
    return true;
  }

  // Mock rating
  readonly mockRating = 4.3;
  readonly mockReviewCount = 128;

  formatPrice(price: number): string {
    return formatCurrency(price);
  }

  onAddToCart(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.cartService.addItem(this.product, 1);
    this.notification.success(`${this.product.name} added to cart`);
    this.addedToCart.emit(this.product);
  }

  onAddToWishlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.notification.info(`Wishlist feature coming soon!`);
    this.addedToWishlist.emit(this.product);
  }

  onImageError(event: Event): void {
    handleImageError(event);
  }
}
