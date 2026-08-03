import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { computed } from '@angular/core';

import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

/**
 * Admin Layout — shell for all admin pages.
 *
 * Structure:
 *   <mat-sidenav-container>
 *     <mat-sidenav>   ← collapsible sidebar with nav items
 *     <mat-sidenav-content>
 *       <header>      ← top bar with breadcrumb, user menu
 *       <main>        ← page content via router-outlet
 *
 * Sidebar is persistent on desktop (>= 1024px), toggleable on mobile.
 * Collapsed mode shows icon-only with tooltips for space efficiency.
 */
@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
    MatBadgeModule,
  ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // ── State ────────────────────────────────────────────────────────────
  readonly user = this.authService.user;
  readonly sidebarOpen = signal(true);
  readonly sidebarCollapsed = signal(false);

  readonly userInitials = computed(() => {
    const u = this.user();
    if (!u) return 'A';
    const parts = u.email.split('@')[0].split('.');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : parts[0].substring(0, 2).toUpperCase();
  });

  // ── Navigation items ────────────────────────────────────────────────
  readonly navItems: NavItem[] = [
    { label: 'Dashboard',   icon: 'dashboard',      route: '/admin/dashboard' },
    { label: 'Products',    icon: 'inventory_2',    route: '/admin/products' },
    { label: 'Categories',  icon: 'category',       route: '/admin/categories' },
    { label: 'Inventory',   icon: 'warehouse',      route: '/admin/inventory' },
    { label: 'Orders',      icon: 'receipt_long',   route: '/admin/orders' },
    { label: 'Users',       icon: 'group',          route: '/admin/users' },
  ];

  // ── Actions ──────────────────────────────────────────────────────────
  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  toggleCollapsed(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  goToStorefront(): void {
    this.router.navigate(['/home']);
  }

  logout(): void {
    this.authService.logout().subscribe();
  }
}
