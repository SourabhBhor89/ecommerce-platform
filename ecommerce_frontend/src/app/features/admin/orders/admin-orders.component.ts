import { Component, OnInit, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe, CurrencyPipe } from '@angular/common';

import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';
import { OrderResponse } from '../../../models/order.model';
import { ProductResponse } from '../../../models/product.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { formatCurrency } from '../../../shared/utils/http.util';
import { handleImageError } from '../../../shared/utils/image.util';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    DatePipe,
    CurrencyPipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.scss',
})
export class AdminOrdersComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);

  readonly orders = signal<OrderResponse[]>([]);
  readonly productsMap = signal<Map<number, ProductResponse>>(new Map());
  readonly expandedOrderId = signal<number | null>(null);

  readonly loading = signal(true);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly currentPage = signal(0);
  readonly pageSize = signal(10);

  formatPrice = formatCurrency;
  readonly displayedColumns = [
    'expand',
    'id',
    'userId',
    'itemsCount',
    'products',
    'totalPrice',
    'status',
    'createdAt',
    'actions',
  ];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);

    this.orderService.getAllOrders(this.currentPage(), this.pageSize()).subscribe({
      next: (res) => {
        this.orders.set(res.data);
        this.totalElements.set(res.totalElements);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
        this.loadProductsForOrders(res.data);
      },
      error: () => {
        const storedIds = this.orderService.getStoredOrderIds();
        if (storedIds.length > 0) {
          let loaded: OrderResponse[] = [];
          let count = 0;
          storedIds.forEach((id) => {
            this.orderService.getOrderById(id).subscribe({
              next: (res) => {
                loaded.push(res);
                count++;
                if (count === storedIds.length) {
                  this.orders.set(loaded);
                  this.totalElements.set(loaded.length);
                  this.totalPages.set(1);
                  this.loading.set(false);
                  this.loadProductsForOrders(loaded);
                }
              },
              error: () => {
                count++;
                if (count === storedIds.length) {
                  this.orders.set(loaded);
                  this.loading.set(false);
                }
              },
            });
          });
        } else {
          this.orders.set([]);
          this.loading.set(false);
        }
      },
    });
  }

  private loadProductsForOrders(orderList: OrderResponse[]): void {
    const map = new Map(this.productsMap());
    const productIdsToFetch = new Set<number>();

    orderList.forEach((order) => {
      order.items?.forEach((item) => {
        if (!map.has(item.productId)) {
          productIdsToFetch.add(item.productId);
        }
      });
    });

    if (productIdsToFetch.size === 0) {
      return;
    }

    productIdsToFetch.forEach((pId) => {
      this.productService.getProductById(pId).subscribe({
        next: (prod) => {
          map.set(pId, prod);
          this.productsMap.set(new Map(map));
        },
        error: () => {
          // If single fetch fails, ignore gracefully
        },
      });
    });
  }

  toggleExpand(orderId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.expandedOrderId() === orderId) {
      this.expandedOrderId.set(null);
    } else {
      this.expandedOrderId.set(orderId);
    }
  }

  getProductName(productId: number): string {
    return this.productsMap().get(productId)?.name ?? `Product #${productId}`;
  }

  getProductImage(productId: number): string {
    return this.productsMap().get(productId)?.imageUrl ?? '';
  }

  onImageError(event: Event): void {
    handleImageError(event);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadOrders();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(0);
    this.loadOrders();
  }
}
