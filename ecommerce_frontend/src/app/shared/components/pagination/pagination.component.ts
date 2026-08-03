import {
  Component,
  Input,
  Output,
  EventEmitter,
  computed,
  signal,
  OnChanges,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';

/**
 * Reusable pagination component.
 *
 * Usage:
 *   <app-pagination
 *     [currentPage]="page"
 *     [totalPages]="totalPages"
 *     [totalElements]="totalElements"
 *     [pageSize]="pageSize"
 *     [pageSizeOptions]="[12, 24, 48]"
 *     (pageChange)="onPageChange($event)"
 *     (pageSizeChange)="onPageSizeChange($event)"
 *   />
 *
 * Renders: [<] [1] [2] ... [5] [>]  with "Showing X-Y of Z" summary.
 * Generates at most 7 page buttons (with ellipsis for large ranges).
 */
@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
  ],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
})
export class PaginationComponent implements OnChanges {
  @Input({ required: true }) currentPage = 0;   // 0-based (matches Spring backend)
  @Input({ required: true }) totalPages = 0;
  @Input() totalElements = 0;
  @Input() pageSize = 12;
  @Input() pageSizeOptions: number[] = [12, 24, 48];
  @Output() pageChange = new EventEmitter<number>();      // emits 0-based page index
  @Output() pageSizeChange = new EventEmitter<number>();

  readonly pages = signal<(number | '...')[]>([]);

  ngOnChanges(): void {
    this.pages.set(this.buildPages());
  }

  // ── Display range ─────────────────────────────────────────────────
  get rangeStart(): number {
    return this.totalElements === 0 ? 0 : this.currentPage * this.pageSize + 1;
  }

  get rangeEnd(): number {
    return Math.min((this.currentPage + 1) * this.pageSize, this.totalElements);
  }

  // ── Navigation ────────────────────────────────────────────────────
  goTo(page: number | '...'): void {
    if (page === '...' || page === this.currentPage) return;
    this.pageChange.emit(page as number);
  }

  prev(): void {
    if (this.currentPage > 0) this.pageChange.emit(this.currentPage - 1);
  }

  next(): void {
    if (this.currentPage < this.totalPages - 1)
      this.pageChange.emit(this.currentPage + 1);
  }

  onPageSizeChange(size: number): void {
    this.pageSizeChange.emit(size);
  }

  isEllipsis(page: number | '...'): boolean {
    return page === '...';
  }

  /** Returns the 1-based display number for a page entry. Safe to call only on non-ellipsis pages. */
  toPageNumber(page: number | '...'): number {
    return (page as number) + 1;
  }

  // ── Page number generation ────────────────────────────────────────
  // Always shows: first, last, current, current±1, with '...' gaps
  private buildPages(): (number | '...')[] {
    const total = this.totalPages;
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i);
    }

    const cur = this.currentPage;
    const pages: (number | '...')[] = [];

    pages.push(0);

    if (cur > 2) pages.push('...');

    const start = Math.max(1, cur - 1);
    const end   = Math.min(total - 2, cur + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (cur < total - 3) pages.push('...');

    pages.push(total - 1);
    return pages;
  }
}
