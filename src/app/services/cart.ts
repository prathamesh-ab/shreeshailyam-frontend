import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Api } from './api';

export interface CartItem {
  cartItemId: number;
  variantId: number;
  productName: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface CartResponse {
  items: CartItem[];
  totalAmount: number;
}

export interface CheckoutResponse {
  orderId: number;
  orderNumber: string;
  totalAmount: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private itemCountSubject = new BehaviorSubject<number>(0);
  itemCount$ = this.itemCountSubject.asObservable();

  constructor(private api: Api) {}

  getCart(): Observable<CartResponse> {
    return this.api.get<CartResponse>('/cart').pipe(
      tap(cart => this.updateCount(cart))
    );
  }

  addToCart(variantId: number, quantity: number): Observable<{ message: string }> {
    return this.api.post<{ message: string }>('/cart', { variantId, quantity }).pipe(
      tap(() => this.refreshCount())
    );
  }

  updateQuantity(cartItemId: number, quantity: number): Observable<{ message: string }> {
    return this.api.put<{ message: string }>(`/cart/${cartItemId}`, quantity).pipe(
      tap(() => this.refreshCount())
    );
  }

  removeItem(cartItemId: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(`/cart/${cartItemId}`).pipe(
      tap(() => this.refreshCount())
    );
  }

  checkout(shippingAddress: string, phone: string): Observable<CheckoutResponse> {
    return this.api.post<CheckoutResponse>('/cart/checkout', { shippingAddress, phone }).pipe(
      tap(() => this.itemCountSubject.next(0))
    );
  }

  // Re-fetches cart in the background just to update the header badge count
  refreshCount(): void {
    this.api.get<CartResponse>('/cart').subscribe({
      next: cart => this.updateCount(cart),
      error: () => this.itemCountSubject.next(0)
    });
  }

  private updateCount(cart: CartResponse): void {
    const total = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    this.itemCountSubject.next(total);
  }
}