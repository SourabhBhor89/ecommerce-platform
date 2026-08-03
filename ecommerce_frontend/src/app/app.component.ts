import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoaderComponent } from './shared/components/loader/loader.component';
import { LoadingService } from './core/services/loading.service';
import { AuthService } from './core/services/auth.service';

/**
 * Root application shell.
 *
 * Responsibilities:
 * - Hosts <router-outlet> for all page-level routes
 * - Renders the global full-screen loading overlay (driven by LoadingService)
 *
 * All layout concerns (navbar, footer, sidebar) are delegated to feature-specific
 * layout components that wrap their own <router-outlet>.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LoaderComponent],
  template: `
    <!-- Global loading overlay — shown during any HTTP request -->
    @if (loadingService.isLoading()) {
      <app-loader [overlay]="true" [diameter]="48" message="Loading..." />
    }

    <!-- All routes render here -->
    <router-outlet />
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
  `,
})
export class AppComponent implements OnInit {
  readonly loadingService = inject(LoadingService);
  private readonly authService = inject(AuthService);

  ngOnInit(): void {
    // Restore session from localStorage/sessionStorage on every page load.
    // autoLogin() validates token expiry — clears stale sessions automatically.
    this.authService.autoLogin();
  }
}
