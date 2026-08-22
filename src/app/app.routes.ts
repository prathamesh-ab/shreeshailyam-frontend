import { Routes } from '@angular/router';

import { Home } from './components/home/home';
import { Products } from './components/products/products';
import { ProductDetail } from './components/product-detail/product-detail';
import { Reviews } from './components/reviews/reviews';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Cart } from './components/cart/cart';
import { Checkout } from './components/checkout/checkout';
import { OrderSuccess } from './components/order-success/order-success';
import { MyOrders } from './components/my-orders/my-orders';
import { AdminLayout } from './components/admin-layout/admin-layout';
import { AdminOrders } from './components/admin-orders/admin-orders';
import { AdminUsers } from './components/admin-users/admin-users';
import { AdminReviews } from './components/admin-reviews/admin-reviews';

import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { NotFound } from './components/not-found/not-found';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'products', component: Products },
  { path: 'product/:id', component: ProductDetail },
  { path: 'reviews', component: Reviews },
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  { path: 'cart', component: Cart, canActivate: [authGuard] },
  { path: 'checkout', component: Checkout, canActivate: [authGuard] },
  { path: 'order-success/:id', component: OrderSuccess, canActivate: [authGuard] },
  { path: 'my-orders', component: MyOrders, canActivate: [authGuard] },

  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'orders', pathMatch: 'full' },
      { path: 'orders', component: AdminOrders },
      { path: 'users', component: AdminUsers },
      { path: 'reviews', component: AdminReviews }
    ]
  },

  { path: '**', component: NotFound  }
];