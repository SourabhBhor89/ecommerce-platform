import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DatePipe, CurrencyPipe } from '@angular/common';

import { OrderService } from '../../../../core/services/order.service';
import { ProductService } from '../../../../core/services/product.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { OrderResponse, ORDER_STATUS_STEPS, OrderStatus } from '../../../../models/order.model';
import { ProductResponse } from '../../../../models/product.model';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { formatCurrency } from '../../../../shared/utils/http.util';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatDialogModule,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss',
})
export class OrderDetailComponent implements OnInit {
  @Input() id!: string;

  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  readonly order = signal<OrderResponse | null>(null);
  readonly productsMap = signal<Map<number, ProductResponse>>(new Map());
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly statusSteps = ORDER_STATUS_STEPS;
  formatPrice = formatCurrency;

  ngOnInit(): void {
    const orderId = Number(this.id);
    if (!orderId) {
      this.error.set('Invalid order ID');
      this.loading.set(false);
      return;
    }
    this.loadOrder(orderId);
  }

  private loadOrder(orderId: number): void {
    this.loading.set(true);
    this.orderService.getOrderById(orderId).subscribe({
      next: (res) => {
        this.order.set(res);
        this.loading.set(false);
        this.loadProductsForItems(res);
      },
      error: () => {
        this.error.set('Order not found.');
        this.loading.set(false);
      },
    });
  }

  private loadProductsForItems(order: OrderResponse): void {
    const map = new Map<number, ProductResponse>();
    let remaining = order.items.length;
    if (remaining === 0) return;

    order.items.forEach((item) => {
      this.productService.getProductById(item.productId).subscribe({
        next: (p) => {
          map.set(item.productId, p);
          remaining--;
          if (remaining === 0) this.productsMap.set(new Map(map));
        },
        error: () => {
          remaining--;
          if (remaining === 0) this.productsMap.set(new Map(map));
        },
      });
    });
  }

  cancelOrder(): void {
    const o = this.order();
    if (!o) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      panelClass: 'confirm-dialog-panel',
      data: {
        title: 'Cancel Order',
        message: `Are you sure you want to cancel order #${o.id}?`,
        confirmLabel: 'Cancel Order',
        confirmColor: 'warn',
        icon: 'cancel',
      } satisfies ConfirmDialogData,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.orderService.cancelOrder(o.id).subscribe({
          next: (updated) => {
            this.notification.success(`Order #${o.id} has been cancelled.`);
            this.order.set(updated);
          },
          error: (err) => this.notification.error(err.error?.message || 'Failed to cancel order.'),
        });
      }
    });
  }

  isStepComplete(step: OrderStatus): boolean {
    const o = this.order();
    if (!o || o.status === 'CANCELLED') return false;
    const currentIdx = this.statusSteps.indexOf(o.status);
    const stepIdx = this.statusSteps.indexOf(step);
    return stepIdx <= currentIdx;
  }

  getProductName(productId: number): string {
    return this.productsMap().get(productId)?.name ?? `Product #${productId}`;
  }

  getProductImage(productId: number): string {
    return this.productsMap().get(productId)?.imageUrl ?? 'assets/placeholder-product.png';
  }
}
