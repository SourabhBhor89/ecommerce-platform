import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { InventoryService } from '../../../core/services/inventory.service';
import { ProductService } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductResponse } from '../../../models/product.model';
import { StockResponse } from '../../../models/inventory.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

interface InventoryItem {
  productId: number;
  productName: string;
  sku: string;
  categoryName: string;
  quantity: number;
  inStock: boolean;
}

@Component({
  selector: 'app-admin-inventory',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './admin-inventory.component.html',
  styleUrl: './admin-inventory.component.scss',
})
export class AdminInventoryComponent implements OnInit {
  private readonly inventoryService = inject(InventoryService);
  private readonly productService = inject(ProductService);
  private readonly notification = inject(NotificationService);
  private readonly fb = inject(FormBuilder);

  readonly items = signal<InventoryItem[]>([]);
  readonly loading = signal(true);
  readonly updatingId = signal<number | null>(null);

  readonly displayedColumns = ['productId', 'productName', 'category', 'quantity', 'status', 'actions'];

  // Form map for inline quantity update
  readonly stockForms = new Map<number, FormGroup>();

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.loading.set(true);

    this.productService.getProducts({ size: 100 }).subscribe({
      next: (paged) => {
        const products = paged.data;
        if (products.length === 0) {
          this.items.set([]);
          this.loading.set(false);
          return;
        }

        const ids = products.map((p) => p.id);
        this.inventoryService.checkStock(ids).subscribe({
          next: (stocks) => {
            const stockMap = new Map(stocks.map((s) => [s.productId, s]));
            const invItems: InventoryItem[] = products.map((p) => {
              const s = stockMap.get(p.id);
              const qty = s?.quantity ?? 0;
              const inStock = s?.inStock ?? qty > 0;

              this.stockForms.set(
                p.id,
                this.fb.group({
                  quantity: [qty, [Validators.required, Validators.min(0)]],
                })
              );

              return {
                productId: p.id,
                productName: p.name,
                sku: p.sku,
                categoryName: p.categoryName,
                quantity: qty,
                inStock,
              };
            });

            this.items.set(invItems);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      },
      error: () => this.loading.set(false),
    });
  }

  updateStock(productId: number): void {
    const form = this.stockForms.get(productId);
    if (!form || form.invalid) return;

    this.updatingId.set(productId);
    const newQty = Number(form.value.quantity);

    this.inventoryService
      .updateStock({ productId, quantity: newQty })
      .subscribe({
        next: (updated) => {
          this.updatingId.set(null);
          this.notification.success(`Stock updated to ${updated.quantity}`);
          this.items.update((list) =>
            list.map((item) =>
              item.productId === productId
                ? { ...item, quantity: updated.quantity, inStock: updated.inStock }
                : item
            )
          );
        },
        error: (err) => {
          this.updatingId.set(null);
          this.notification.error(err.error?.message || 'Failed to update stock.');
        },
      });
  }
}
