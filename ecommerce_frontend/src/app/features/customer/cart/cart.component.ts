import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { CurrencyPipe } from '@angular/common';

import { CartService } from '../../../core/services/cart.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { formatCurrency } from '../../../shared/utils/http.util';
import { handleImageError } from '../../../shared/utils/image.util';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    EmptyStateComponent,
  ],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss',
})
export class CartComponent {
  readonly cartService = inject(CartService);

  readonly cartItems = this.cartService.cartItems;
  readonly summary = this.cartService.summary;

  formatPrice = formatCurrency;

  readonly shippingCost = 0; // Free shipping over ₹500
  readonly estimatedTaxRate = 0.08;

  get estimatedTax(): number {
    return this.summary().subtotal * this.estimatedTaxRate;
  }

  get grandTotal(): number {
    return this.summary().subtotal + this.estimatedTax + this.shippingCost;
  }

  updateQuantity(productId: number, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: number): void {
    this.cartService.removeItem(productId);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }

  onImageError(event: Event): void {
    handleImageError(event);
  }
}
