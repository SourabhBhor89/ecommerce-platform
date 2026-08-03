import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';

/**
 * Main Layout — shell for all customer-facing pages.
 *
 * Structure:
 *   <app-navbar>   ← sticky top navigation
 *   <main>         ← page content via router-outlet
 *   <app-footer>   ← site footer
 *
 * The flex column + min-height setup ensures the footer always stays
 * at the bottom even on short pages (sticky footer pattern).
 */
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    <div class="main-layout">
      <app-navbar />
      <main class="main-layout__content">
        <router-outlet />
      </main>
      <app-footer />
    </div>
  `,
  styles: `
    .main-layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;

      &__content {
        flex: 1;
        background: var(--gray-50);
      }
    }
  `,
})
export class MainLayoutComponent {}
