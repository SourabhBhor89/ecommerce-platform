import { Routes } from '@angular/router';

/**
 * Auth feature routes — children of AuthLayoutComponent.
 *
 * Route paths here are relative to '/auth' (defined in app.routes.ts).
 * Both pages are lazy-loaded as individual chunks for minimal initial bundle.
 */
export const authRoutes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    title: 'Sign In — ShopZone',
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Create Account — ShopZone',
    loadComponent: () =>
      import('./register/register.component').then((m) => m.RegisterComponent),
  },
];
