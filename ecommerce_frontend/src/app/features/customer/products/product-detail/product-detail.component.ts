import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
  Input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { DecimalPipe, CurrencyPipe } from '@angular/common';

import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { InventoryService } from '../../../../core/services/inventory.service';
import { ProductResponse } from '../../../../models/product.model';
import { StockResponse } from '../../../../models/inventory.model';
import { RatingComponent } from '../../../../shared/components/rating/rating.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';
import { formatCurrency } from '../../../../shared/utils/http.util';
import { handleImageError } from '../../../../shared/utils/image.util';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    RouterLink,
    DecimalPipe,
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatBadgeModule,
    RatingComponent,
    SkeletonComponent,
    EmptyStateComponent,
    ProductCardComponent,
  ],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent implements OnInit {
  @Input() id!: string; // Route param via input binding

  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly notificationService = inject(NotificationService);
  private readonly inventoryService = inject(InventoryService);

  readonly product = signal<ProductResponse | null>(null);
  readonly stock = signal<StockResponse | null>(null);
  readonly relatedProducts = signal<ProductResponse[]>([]);
  readonly loading = signal(true);
  readonly loadingRelated = signal(false);
  readonly error = signal<string | null>(null);
  readonly quantity = signal(1);
  readonly wishlistAdded = signal(false);
  readonly addingToCart = signal(false);

  readonly inStock = computed(() => {
    const s = this.stock();
    if (!s) return true; // Optimistic
    return s.inStock && s.quantity > 0;
  });

  readonly stockQuantity = computed(() => this.stock()?.quantity ?? null);

  formatPrice = formatCurrency;

  ngOnInit(): void {
    const productId = Number(this.id);
    if (!productId) {
      this.error.set('Invalid product ID');
      this.loading.set(false);
      return;
    }
    this.loadProduct(productId);
  }

  private loadProduct(id: number): void {
    this.loading.set(true);
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.loading.set(false);
        this.loadStock(id);
        this.loadRelated(product.categoryId, id);
      },
      error: () => {
        this.error.set('Product not found or unavailable.');
        this.loading.set(false);
      },
    });
  }

  private loadStock(productId: number): void {
    this.inventoryService.getStock(productId).subscribe({
      next: (s) => this.stock.set(s),
      error: () => {}, // Non-critical — stock display is optional
    });
  }

  private loadRelated(categoryId: number, excludeId: number): void {
    this.loadingRelated.set(true);
    this.productService.getProductsByCategory(categoryId, 0, 4).subscribe({
      next: (res) => {
        this.relatedProducts.set(res.data.filter((p) => p.id !== excludeId));
        this.loadingRelated.set(false);
      },
      error: () => this.loadingRelated.set(false),
    });
  }

  incrementQty(): void {
    const max = this.stockQuantity() ?? 99;
    this.quantity.update((q) => Math.min(q + 1, max));
  }

  decrementQty(): void {
    this.quantity.update((q) => Math.max(q - 1, 1));
  }

  addToCart(): void {
    const p = this.product();
    if (!p) return;

    this.addingToCart.set(true);
    this.cartService.addItem(p, this.quantity());
    this.notificationService.success(`${p.name} (×${this.quantity()}) added to cart`);

    setTimeout(() => this.addingToCart.set(false), 600);
  }

  toggleWishlist(): void {
    this.wishlistAdded.update((v) => !v);
    const p = this.product();
    if (this.wishlistAdded()) {
      this.notificationService.success(`${p?.name} added to wishlist`);
    } else {
      this.notificationService.info(`${p?.name} removed from wishlist`);
    }
  }

  onImageError(event: Event): void {
    handleImageError(event);
  }
}
