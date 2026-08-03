import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CurrencyPipe } from '@angular/common';

import { ProductService } from '../../../core/services/product.service';
import { OrderService } from '../../../core/services/order.service';
import { UserService } from '../../../core/services/user.service';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { formatCurrency } from '../../../shared/utils/http.util';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    SkeletonComponent,
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly userService = inject(UserService);

  readonly totalProducts = signal(0);
  readonly totalCategories = signal(0);
  readonly totalUsers = signal(0);
  readonly loading = signal(true);

  formatPrice = formatCurrency;

  ngOnInit(): void {
    this.loadMetrics();
  }

  private loadMetrics(): void {
    this.loading.set(true);

    this.productService.getProducts({ size: 1 }).subscribe({
      next: (res) => this.totalProducts.set(res.totalElements),
      error: () => {},
    });

    this.productService.getCategories().subscribe({
      next: (cats) => this.totalCategories.set(cats.length),
      error: () => {},
    });

    this.userService.getUsers({ size: 1 }).subscribe({
      next: (res) => {
        this.totalUsers.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  readonly stats = [
    { title: 'Total Products', icon: 'inventory_2', color: '#6366f1', route: '/admin/products' },
    { title: 'Categories', icon: 'category', color: '#ec4899', route: '/admin/categories' },
    { title: 'Inventory Stock', icon: 'warehouse', color: '#10b981', route: '/admin/inventory' },
    { title: 'Registered Users', icon: 'group', color: '#f59e0b', route: '/admin/users' },
  ];
}
