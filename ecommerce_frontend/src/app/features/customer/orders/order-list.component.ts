import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DatePipe, CurrencyPipe } from '@angular/common';

import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderResponse, OrderStatus } from '../../../models/order.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { formatCurrency } from '../../../shared/utils/http.util';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.scss',
})
export class OrderListComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly authService = inject(AuthService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  readonly orders = signal<OrderResponse[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  formatPrice = formatCurrency;

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const userId = this.authService.userId();
    if (!userId) {
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.orderService.getOrdersByUser(userId, 0, 50).subscribe({
      next: (res) => {
        this.orders.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        // Fallback: try fetching stored order IDs if API endpoint isn't fully seeded
        const storedIds = this.orderService.getStoredOrderIds();
        if (storedIds.length > 0) {
          this.fetchStoredOrders(storedIds);
        } else {
          this.orders.set([]);
          this.loading.set(false);
        }
      },
    });
  }

  private fetchStoredOrders(ids: number[]): void {
    let loaded: OrderResponse[] = [];
    let count = 0;

    ids.forEach((id) => {
      this.orderService.getOrderById(id).subscribe({
        next: (order) => {
          loaded.push(order);
          count++;
          if (count === ids.length) {
            this.orders.set(loaded);
            this.loading.set(false);
          }
        },
        error: () => {
          count++;
          if (count === ids.length) {
            this.orders.set(loaded);
            this.loading.set(false);
          }
        },
      });
    });
  }

  cancelOrder(order: OrderResponse, event: Event): void {
    event.stopPropagation();

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      panelClass: 'confirm-dialog-panel',
      data: {
        title: 'Cancel Order',
        message: `Are you sure you want to cancel order #${order.id}? This action cannot be undone.`,
        confirmLabel: 'Yes, Cancel Order',
        confirmColor: 'warn',
        icon: 'cancel',
      } satisfies ConfirmDialogData,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.orderService.cancelOrder(order.id).subscribe({
          next: (updated) => {
            this.notification.success(`Order #${order.id} has been cancelled.`);
            this.orders.update((list) =>
              list.map((o) => (o.id === updated.id ? updated : o))
            );
          },
          error: (err) => {
            this.notification.error(err.error?.message || 'Failed to cancel order.');
          },
        });
      }
    });
  }

  getStatusClass(status: OrderStatus): string {
    switch (status) {
      case 'PENDING': return 'status--pending';
      case 'CONFIRMED': return 'status--confirmed';
      case 'PROCESSING': return 'status--processing';
      case 'SHIPPED': return 'status--shipped';
      case 'DELIVERED': return 'status--delivered';
      case 'CANCELLED': return 'status--cancelled';
      default: return '';
    }
  }
}
