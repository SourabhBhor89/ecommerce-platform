import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
  HostListener,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { getInitials } from '../../utils/http.util';

/**
 * Main application navbar.
 *
 * Features:
 * - Responsive: collapses to mobile menu on < 768px
 * - Sticky on scroll with shadow elevation
 * - Search bar with debounce (navigates to /products?keyword=...)
 * - Cart icon with live item-count badge (driven by CartService signal)
 * - User avatar menu with initials, profile & logout
 * - Active route highlighting via routerLinkActive
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    ReactiveFormsModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatMenuModule,
    MatDividerModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  // ── State ────────────────────────────────────────────────────────────────
  readonly user = this.authService.user;
  readonly isAdmin = this.authService.isAdmin;
  readonly cartCount = this.cartService.itemCount;
  readonly isScrolled = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly searchControl = new FormControl('');

  readonly userInitials = computed(() => {
    const u = this.user();
    if (!u) return '?';
    // email fallback — we only have email in the token
    const parts = u.email.split('@')[0].split('.');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : parts[0].substring(0, 2).toUpperCase();
  });

  // ── Lifecycle ────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((keyword) => {
        if (keyword && keyword.trim().length >= 2) {
          this.router.navigate(['/products'], {
            queryParams: { keyword: keyword.trim() },
          });
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Scroll detection ─────────────────────────────────────────────────────
  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled.set(window.scrollY > 8);
  }

  // ── Actions ──────────────────────────────────────────────────────────────
  onSearchSubmit(): void {
    const keyword = this.searchControl.value?.trim();
    if (keyword) {
      this.router.navigate(['/products'], { queryParams: { keyword } });
      this.closeMobileMenu();
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  logout(): void {
    this.authService.logout().subscribe();
  }
}
