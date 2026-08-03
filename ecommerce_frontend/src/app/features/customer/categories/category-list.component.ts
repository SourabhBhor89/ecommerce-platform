import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

import { ProductService } from '../../../core/services/product.service';
import { CategoryResponse } from '../../../models/product.model';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss',
})
export class CategoryListComponent implements OnInit {
  private readonly productService = inject(ProductService);

  readonly categories = signal<CategoryResponse[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.error.set(null);

    this.productService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats.filter((c) => c.active));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load categories. Please try again.');
        this.loading.set(false);
      },
    });
  }

  getCategoryIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('electr') || n.includes('tech') || n.includes('gadget')) return 'devices';
    if (n.includes('apparel') || n.includes('cloth') || n.includes('fashion')) return 'checkroom';
    if (n.includes('home') || n.includes('kitchen') || n.includes('decor')) return 'other_houses';
    if (n.includes('book') || n.includes('media')) return 'menu_book';
    if (n.includes('sport') || n.includes('fit')) return 'fitness_center';
    if (n.includes('beauty') || n.includes('care')) return 'spa';
    return 'category';
  }

  getCategoryGradient(index: number): string {
    const gradients = [
      'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
      'linear-gradient(135deg, #059669 0%, #10b981 100%)',
      'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
      'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
      'linear-gradient(135deg, #db2777 0%, #ec4899 100%)',
      'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
    ];
    return gradients[index % gradients.length];
  }
}
