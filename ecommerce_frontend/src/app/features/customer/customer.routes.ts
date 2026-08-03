import { Routes } from '@angular/router';

export const customerRoutes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    title: 'ShopZone — Modern E-Commerce Platform',
    loadComponent: () =>
      import('./home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'products',
    title: 'Products — ShopZone',
    loadComponent: () =>
      import('./products/product-list.component').then((m) => m.ProductListComponent),
  },
  {
    path: 'products/:id',
    title: 'Product Details — ShopZone',
    loadComponent: () =>
      import('./products/product-detail/product-detail.component').then(
        (m) => m.ProductDetailComponent
      ),
  },
  {
    path: 'categories',
    title: 'Browse Categories — ShopZone',
    loadComponent: () =>
      import('./categories/category-list.component').then((m) => m.CategoryListComponent),
  },
  {
    path: 'cart',
    title: 'Shopping Cart — ShopZone',
    loadComponent: () =>
      import('./cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'checkout',
    title: 'Checkout — ShopZone',
    loadComponent: () =>
      import('./checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'orders',
    title: 'My Orders — ShopZone',
    loadComponent: () =>
      import('./orders/order-list.component').then((m) => m.OrderListComponent),
  },
  {
    path: 'orders/:id',
    title: 'Order Details — ShopZone',
    loadComponent: () =>
      import('./orders/order-detail/order-detail.component').then(
        (m) => m.OrderDetailComponent
      ),
  },
  {
    path: 'profile',
    title: 'My Account — ShopZone',
    loadComponent: () =>
      import('./profile/profile.component').then((m) => m.ProfileComponent),
  },
];
