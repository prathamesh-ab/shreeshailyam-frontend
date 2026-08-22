import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService, CartResponse } from '../../services/cart';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {
  cart: CartResponse | null = null;
  loading = true;
  updatingItemId: number | null = null;

  constructor(
    private cartService: CartService,
    private toast: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.cartService.getCart().subscribe({
      next: (data) => {
        this.cart = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load your cart.');
        this.cdr.detectChanges();
      }
    });
  }

  increaseQty(cartItemId: number, currentQty: number): void {
    this.changeQty(cartItemId, currentQty + 1);
  }

  decreaseQty(cartItemId: number, currentQty: number): void {
    if (currentQty <= 1) return;
    this.changeQty(cartItemId, currentQty - 1);
  }

  private changeQty(cartItemId: number, newQty: number): void {
    this.updatingItemId = cartItemId;
    this.cartService.updateQuantity(cartItemId, newQty).subscribe({
      next: () => {
        this.updatingItemId = null;
        this.loadCart();
      },
      error: (err) => {
        this.updatingItemId = null;
        this.toast.error(err?.error?.message || 'Failed to update quantity.');
        this.cdr.detectChanges();
      }
    });
  }

  removeItem(cartItemId: number): void {
    this.updatingItemId = cartItemId;
    this.cartService.removeItem(cartItemId).subscribe({
      next: () => {
        this.updatingItemId = null;
        this.toast.info('Item removed from cart.');
        this.loadCart();
      },
      error: (err) => {
        this.updatingItemId = null;
        this.toast.error(err?.error?.message || 'Failed to remove item.');
        this.cdr.detectChanges();
      }
    });
  }

  goToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}