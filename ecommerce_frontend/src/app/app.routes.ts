import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/role.guard';

/**
 * Root route configuration.
 *
 * Architecture:
 * - Auth routes   (/auth/*)      — uses AuthLayout, accessible only when NOT logged in
 * - Customer routes (/* )        — uses MainLayout,  accessible only when logged in (customer/admin)
 * - Admin routes  (/admin/*)     — uses AdminLayout, accessible only to ROLE_ADMIN
 *
 * All feature modules are lazy-loaded for optimal bundle splitting.
 * Layouts are also lazy-loaded to keep the initial bundle minimal.
 */
export const routes: Routes = [
  // ── Default redirect ──────────────────────────────────────────────────────
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  // ── Auth routes (guest only) ──────────────────────────────────────────────
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout.component').then(
        (m) => m.AuthLayoutComponent
      ),
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.authRoutes),
  },

  // ── Customer routes (authenticated) ───────────────────────────────────────
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    loadChildren: () =>
      import('./features/customer/customer.routes').then(
        (m) => m.customerRoutes
      ),
  },

  // ── Admin routes (ROLE_ADMIN only) ────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent
      ),
    loadChildren: () =>
      import('./features/admin/admin.routes').then((m) => m.adminRoutes),
  },

  // ── Utility routes ────────────────────────────────────────────────────────
  {
    path: 'access-denied',
    loadComponent: () =>
      import('./shared/components/access-denied/access-denied.component').then(
        (m) => m.AccessDeniedComponent
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
  },
];
