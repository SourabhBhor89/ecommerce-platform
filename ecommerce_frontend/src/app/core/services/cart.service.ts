import { Injectable, computed, inject, signal } from '@angular/core';
import { CartItem, CartSummary } from '../../models/cart.model';
import { ProductResponse } from '../../models/product.model';
import { CART_STORAGE_KEY } from '../constants/app.constants';
import { ProductService } from './product.service';

// Re-export so existing consumers importing from this file still work
export { NotificationService } from './notification.service';
export { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly productService = inject(ProductService);
  private readonly items = signal<CartItem[]>(this.loadCart());

  readonly cartItems = computed(() => this.items());
  readonly itemCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );
  readonly summary = computed((): CartSummary => {
    const items = this.items();
    return {
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce(
        (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
        0
      ),
    };
  });

  constructor() {
    this.refreshMissingProductDetails();
  }

  addItem(product: ProductResponse, quantity = 1): void {
    const current = [...this.items()];
    const existing = current.find((i) => i.productId === product.id);
    if (existing) {
      existing.quantity += quantity;
      existing.product = product;
    } else {
      current.push({ productId: product.id, quantity, product });
    }
    this.persist(current);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    const current = this.items().map((item) =>
      item.productId === productId ? { ...item, quantity } : item
    );
    this.persist(current);
  }

  removeItem(productId: number): void {
    this.persist(this.items().filter((i) => i.productId !== productId));
  }

  clearCart(): void {
    this.persist([]);
  }

  enrichItems(products: ProductResponse[]): void {
    const map = new Map(products.map((p) => [p.id, p]));
    const enriched = this.items().map((item) => ({
      ...item,
      product: map.get(item.productId) ?? item.product,
    }));
    this.persist(enriched);
  }

  private refreshMissingProductDetails(): void {
    const currentItems = this.items();
    const missing = currentItems.filter((i) => !i.product || !i.product.price);
    if (missing.length === 0) {
      return;
    }

    missing.forEach((item) => {
      this.productService.getProductById(item.productId).subscribe({
        next: (product) => {
          const updated = this.items().map((i) =>
            i.productId === item.productId ? { ...i, product } : i
          );
          this.persist(updated);
        },
        error: (err) => {
          console.warn(`Could not fetch details for cart item #${item.productId}:`, err);
        },
      });
    });
  }

  private persist(items: CartItem[]): void {
    this.items.set(items);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }

  private loadCart(): CartItem[] {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw) as CartItem[];
    } catch {
      return [];
    }
  }
}
