import { Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;   // default: 'Confirm'
  cancelLabel?: string;    // default: 'Cancel'
  confirmColor?: 'primary' | 'warn' | 'accent'; // default: 'warn'
  icon?: string;           // mat-icon name, default: 'warning'
}

/**
 * Reusable confirmation dialog.
 *
 * Usage:
 *   const ref = this.dialog.open(ConfirmDialogComponent, {
 *     panelClass: 'confirm-dialog-panel',
 *     data: {
 *       title: 'Delete Product',
 *       message: 'Are you sure you want to delete "Blue Shirt"? This cannot be undone.',
 *       confirmLabel: 'Delete',
 *       confirmColor: 'warn',
 *       icon: 'delete_forever',
 *     } satisfies ConfirmDialogData,
 *   });
 *
 *   ref.afterClosed().subscribe((confirmed: boolean) => {
 *     if (confirmed) { ... }
 *   });
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-dialog">

      <!-- Icon ──────────────────────────────────────────────────────── -->
      <div class="confirm-dialog__icon-wrapper"
           [class.confirm-dialog__icon-wrapper--warn]="data.confirmColor !== 'primary'"
           [class.confirm-dialog__icon-wrapper--primary]="data.confirmColor === 'primary'">
        <mat-icon class="confirm-dialog__icon">{{ data.icon ?? 'warning' }}</mat-icon>
      </div>

      <!-- Title ─────────────────────────────────────────────────────── -->
      <mat-dialog-content class="confirm-dialog__content">
        <h2 class="confirm-dialog__title">{{ data.title }}</h2>
        <p class="confirm-dialog__message">{{ data.message }}</p>
      </mat-dialog-content>

      <!-- Actions ───────────────────────────────────────────────────── -->
      <mat-dialog-actions class="confirm-dialog__actions">
        <button
          mat-stroked-button
          (click)="cancel()"
          class="confirm-dialog__btn confirm-dialog__btn--cancel"
        >
          {{ data.cancelLabel ?? 'Cancel' }}
        </button>
        <button
          mat-raised-button
          [color]="data.confirmColor ?? 'warn'"
          (click)="confirm()"
          class="confirm-dialog__btn"
          cdkFocusInitial
        >
          {{ data.confirmLabel ?? 'Confirm' }}
        </button>
      </mat-dialog-actions>

    </div>
  `,
  styles: `
    .confirm-dialog {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-lg);
      text-align: center;
      min-width: 320px;
      max-width: 420px;

      &__icon-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 64px;
        border-radius: 50%;

        &--warn    { background: rgba(244, 67, 54, 0.1); }
        &--primary { background: rgba(63, 81, 181, 0.1); }
      }

      &__icon {
        font-size: 2rem;
        width: 2rem;
        height: 2rem;
        color: var(--warn);

        .confirm-dialog__icon-wrapper--primary & {
          color: var(--primary);
        }
      }

      &__content {
        max-height: none !important;
        overflow: visible !important;
        padding: 0 !important;
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xs);
        width: 100%;
      }

      &__title {
        font-size: var(--font-size-xl);
        font-weight: 700;
        color: var(--text-primary);
        margin: 0;
      }

      &__message {
        font-size: var(--font-size-sm);
        color: var(--text-secondary);
        line-height: 1.6;
        margin: 0;
      }

      &__actions {
        display: flex;
        gap: var(--spacing-sm);
        justify-content: center;
        padding: 0 !important;
        min-height: auto !important;
        width: 100%;
        margin-top: var(--spacing-xs) !important;
      }

      &__btn {
        flex: 1;
        height: 42px;
        font-weight: 600;

        &--cancel {
          flex: 0 0 auto;
          min-width: 100px;
        }
      }
    }
  `,
})
export class ConfirmDialogComponent {
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);

  confirm(): void {
    this.dialogRef.close(true);
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
