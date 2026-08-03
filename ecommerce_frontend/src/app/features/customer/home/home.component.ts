import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

import { ProductService } from '../../../core/services/product.service';
import { ProductResponse, CategoryResponse } from '../../../models/product.model';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { InventoryService } from '../../../core/services/inventory.service';
import { StockResponse } from '../../../models/inventory.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    ProductCardComponent,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly inventoryService = inject(InventoryService);

  readonly featuredProducts = signal<ProductResponse[]>([]);
  readonly categories = signal<CategoryResponse[]>([]);
  readonly stockMap = signal<Map<number, StockResponse>>(new Map());
  readonly loadingProducts = signal(true);
  readonly loadingCategories = signal(true);
  readonly error = signal<string | null>(null);

  readonly displayedProducts = computed(() => this.featuredProducts().slice(0, 8));

  ngOnInit(): void {
    this.loadCategories();
    this.loadFeaturedProducts();
  }

  private loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats.filter((c) => c.active));
        this.loadingCategories.set(false);
      },
      error: () => this.loadingCategories.set(false),
    });
  }

  private loadFeaturedProducts(): void {
    this.productService
      .searchProducts({ page: 0, size: 8, sortBy: 'createdAt', direction: 'desc' })
      .subscribe({
        next: (res) => {
          this.featuredProducts.set(res.data);
          this.loadingProducts.set(false);
          this.fetchStockForProducts(res.data);
        },
        error: () => {
          this.error.set('Failed to load products');
          this.loadingProducts.set(false);
        },
      });
  }

  private fetchStockForProducts(prods: ProductResponse[]): void {
    const ids = prods.map((p) => p.id);
    if (ids.length === 0) return;

    this.inventoryService.checkStock(ids).subscribe({
      next: (stocks) => {
        const map = new Map<number, StockResponse>();
        stocks.forEach((s) => map.set(s.productId, s));
        this.stockMap.set(map);

        // Sort products so in-stock products always appear on top
        const sorted = [...prods].sort((a, b) => {
          const stockA = map.get(a.id);
          const stockB = map.get(b.id);

          const availA = a.active && (stockA ? stockA.inStock && stockA.quantity > 0 : true);
          const availB = b.active && (stockB ? stockB.inStock && stockB.quantity > 0 : true);

          if (availA && !availB) return -1;
          if (!availA && availB) return 1;
          return 0;
        });

        this.featuredProducts.set(sorted);
      },
      error: () => {},
    });
  }

  readonly features = [
    { icon: 'local_shipping', title: 'Free Shipping', desc: 'On orders over ₹500' },
    { icon: 'verified_user', title: 'Secure Payment', desc: 'SSL encrypted checkout' },
    { icon: 'replay', title: 'Easy Returns', desc: '30-day return policy' },
    { icon: 'support_agent', title: '24/7 Support', desc: 'Always here to help' },
  ];
}
