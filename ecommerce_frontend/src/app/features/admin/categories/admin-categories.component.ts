import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';

import { ProductService } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { CategoryResponse } from '../../../models/product.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.scss',
})
export class AdminCategoriesComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);

  readonly categories = signal<CategoryResponse[]>([]);
  readonly loading = signal(true);
  readonly showModal = signal(false);
  readonly editingCategory = signal<CategoryResponse | null>(null);
  readonly saving = signal(false);

  readonly displayedColumns = ['id', 'name', 'description', 'active', 'createdAt', 'actions'];

  readonly categoryForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.productService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreateModal(): void {
    this.editingCategory.set(null);
    this.categoryForm.reset();
    this.showModal.set(true);
  }

  openEditModal(category: CategoryResponse): void {
    this.editingCategory.set(category);
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description,
    });
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingCategory.set(null);
  }

  saveCategory(): void {
    if (this.categoryForm.invalid || this.saving()) return;

    this.saving.set(true);
    const req = this.categoryForm.value;
    const editing = this.editingCategory();

    const obs$ = editing
      ? this.productService.updateCategory(editing.id, req)
      : this.productService.createCategory(req);

    obs$.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.notification.success(editing ? 'Category updated!' : 'Category created!');
        this.loadCategories();
      },
      error: (err) => {
        this.saving.set(false);
        this.notification.error(err.error?.message || 'Failed to save category.');
      },
    });
  }

  deleteCategory(cat: CategoryResponse): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      panelClass: 'confirm-dialog-panel',
      data: {
        title: 'Delete Category',
        message: `Are you sure you want to delete category "${cat.name}"?`,
        confirmLabel: 'Delete',
        confirmColor: 'warn',
        icon: 'delete_forever',
      } satisfies ConfirmDialogData,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.productService.deleteCategory(cat.id).subscribe({
          next: () => {
            this.notification.success(`Category "${cat.name}" deleted.`);
            this.loadCategories();
          },
          error: (err) => this.notification.error(err.error?.message || 'Failed to delete category.'),
        });
      }
    });
  }
}
