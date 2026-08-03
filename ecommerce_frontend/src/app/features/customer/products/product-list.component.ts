import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { DecimalPipe } from '@angular/common';

import { ProductService } from '../../../core/services/product.service';
import { ProductResponse, CategoryResponse } from '../../../models/product.model';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

import { InventoryService } from '../../../core/services/inventory.service';
import { StockResponse } from '../../../models/inventory.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    DecimalPipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    ProductCardComponent,
    PaginationComponent,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  private readonly inventoryService = inject(InventoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  readonly products = signal<ProductResponse[]>([]);
  readonly allProducts = signal<ProductResponse[]>([]);
  readonly categories = signal<CategoryResponse[]>([]);
  readonly stockMap = signal<Map<number, StockResponse>>(new Map());
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly currentPage = signal(0);
  readonly pageSize = signal(12);

  readonly filterForm: FormGroup = this.fb.group({
    keyword: [''],
    categoryId: [null],
    minPrice: [null],
    maxPrice: [null],
    sortBy: ['createdAt'],
    direction: ['desc'],
  });

  readonly sortOptions = [
    { value: 'createdAt', label: 'Newest First', dir: 'desc' },
    { value: 'price', label: 'Price: Low to High', dir: 'asc' },
    { value: 'price', label: 'Price: High to Low', dir: 'desc' },
    { value: 'name', label: 'Name: A-Z', dir: 'asc' },
    { value: 'name', label: 'Name: Z-A', dir: 'desc' },
  ];

  // Signal tracking form value for reactive computed state
  private readonly formValues = signal(this.filterForm.value);

  readonly hasActiveFilters = computed(() => {
    const f = this.formValues();
    return !!(f.keyword || f.categoryId || f.minPrice || f.maxPrice);
  });

  readonly pageSizeOptions = [12, 24, 48];

  ngOnInit(): void {
    this.loadCategories();

    // Watch query params for initial route state
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const patch: any = {};
      if (params['keyword'] !== undefined) patch.keyword = params['keyword'];
      if (params['categoryId'] !== undefined) patch.categoryId = params['categoryId'] ? Number(params['categoryId']) : null;
      if (Object.keys(patch).length > 0) {
        this.filterForm.patchValue(patch, { emitEvent: false });
        this.formValues.set(this.filterForm.value);
      }
      this.currentPage.set(0);
      this.loadProducts();
    });

    // Listen to filterForm changes with 300ms debounce
    this.filterForm.valueChanges
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe((val) => {
        this.formValues.set(val);
        this.currentPage.set(0);
        this.updateQueryParams();
        this.loadProducts();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats.filter((c) => c.active)),
      error: () => {},
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);

    const f = this.filterForm.value;
    this.productService
      .searchProducts({
        keyword: f.keyword || undefined,
        categoryId: f.categoryId || undefined,
        minPrice: f.minPrice || undefined,
        maxPrice: f.maxPrice || undefined,
        page: 0,
        size: 100,
        sortBy: f.sortBy,
        direction: f.direction,
      })
      .subscribe({
        next: (res) => {
          this.fetchStockAndSortProducts(res.data);
        },
        error: () => {
          this.error.set('Failed to load products. Please try again.');
          this.loading.set(false);
        },
      });
  }

  private fetchStockAndSortProducts(prods: ProductResponse[]): void {
    const f = this.filterForm.value;

    // Additional client-side filter pass for guaranteed filter precision
    let filtered = [...prods];
    if (f.categoryId != null) {
      filtered = filtered.filter((p) => p.categoryId === Number(f.categoryId));
    }
    if (f.minPrice != null && f.minPrice !== '') {
      const min = Number(f.minPrice);
      if (!isNaN(min)) filtered = filtered.filter((p) => p.price >= min);
    }
    if (f.maxPrice != null && f.maxPrice !== '') {
      const max = Number(f.maxPrice);
      if (!isNaN(max)) filtered = filtered.filter((p) => p.price <= max);
    }
    if (f.keyword && f.keyword.trim() !== '') {
      const kw = f.keyword.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(kw) ||
          p.description?.toLowerCase().includes(kw) ||
          p.categoryName?.toLowerCase().includes(kw)
      );
    }

    if (filtered.length === 0) {
      this.allProducts.set([]);
      this.products.set([]);
      this.totalElements.set(0);
      this.totalPages.set(0);
      this.loading.set(false);
      return;
    }

    const ids = filtered.map((p) => p.id);
    this.inventoryService.checkStock(ids).subscribe({
      next: (stocks) => {
        const map = new Map<number, StockResponse>();
        stocks.forEach((s) => map.set(s.productId, s));
        this.stockMap.set(map);

        // Sort globally: in-stock products come first on top, out-of-stock last
        const sorted = [...filtered].sort((a, b) => {
          const stockA = map.get(a.id);
          const stockB = map.get(b.id);

          const availA = a.active && (stockA ? stockA.inStock && stockA.quantity > 0 : true);
          const availB = b.active && (stockB ? stockB.inStock && stockB.quantity > 0 : true);

          if (availA && !availB) return -1;
          if (!availA && availB) return 1;
          return 0;
        });

        this.allProducts.set(sorted);
        this.totalElements.set(sorted.length);
        this.totalPages.set(Math.ceil(sorted.length / this.pageSize()) || 1);
        this.updatePageProducts();
        this.loading.set(false);
      },
      error: () => {
        this.allProducts.set(filtered);
        this.totalElements.set(filtered.length);
        this.totalPages.set(Math.ceil(filtered.length / this.pageSize()) || 1);
        this.updatePageProducts();
        this.loading.set(false);
      },
    });
  }

  private updatePageProducts(): void {
    const all = this.allProducts();
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    this.products.set(all.slice(start, end));
  }

  onSortChange(selected: string): void {
    const [sortBy, direction] = selected.split('_');
    this.filterForm.patchValue({ sortBy, direction });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.updatePageProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(0);
    this.totalPages.set(Math.ceil(this.allProducts().length / size) || 1);
    this.updatePageProducts();
  }

  clearFilters(): void {
    this.filterForm.patchValue({
      keyword: '',
      categoryId: null,
      minPrice: null,
      maxPrice: null,
      sortBy: 'createdAt',
      direction: 'desc',
    });
    this.formValues.set(this.filterForm.value);
    this.currentPage.set(0);
    this.router.navigate(['/products']);
  }

  private updateQueryParams(): void {
    const keyword = this.filterForm.get('keyword')?.value;
    const categoryId = this.filterForm.get('categoryId')?.value;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        keyword: keyword || null,
        categoryId: categoryId || null,
      },
      queryParamsHandling: 'merge',
    });
  }

  trackById(_: number, item: ProductResponse): number {
    return item.id;
  }
}
