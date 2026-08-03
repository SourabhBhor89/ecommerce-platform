import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    title: 'Admin Dashboard — ShopZone',
    loadComponent: () =>
      import('./dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent
      ),
  },
  {
    path: 'products',
    title: 'Product Management — Admin ShopZone',
    loadComponent: () =>
      import('./products/admin-products.component').then(
        (m) => m.AdminProductsComponent
      ),
  },
  {
    path: 'categories',
    title: 'Category Management — Admin ShopZone',
    loadComponent: () =>
      import('./categories/admin-categories.component').then(
        (m) => m.AdminCategoriesComponent
      ),
  },
  {
    path: 'inventory',
    title: 'Inventory Management — Admin ShopZone',
    loadComponent: () =>
      import('./inventory/admin-inventory.component').then(
        (m) => m.AdminInventoryComponent
      ),
  },
  {
    path: 'orders',
    title: 'Order Management — Admin ShopZone',
    loadComponent: () =>
      import('./orders/admin-orders.component').then(
        (m) => m.AdminOrdersComponent
      ),
  },
  {
    path: 'users',
    title: 'User Management — Admin ShopZone',
    loadComponent: () =>
      import('./users/admin-users.component').then(
        (m) => m.AdminUsersComponent
      ),
  },
];
