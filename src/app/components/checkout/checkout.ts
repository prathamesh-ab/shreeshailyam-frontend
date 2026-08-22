import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService, CartResponse } from '../../services/cart';
import { Auth } from '../../services/auth';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  form: FormGroup;
  cart: CartResponse | null = null;
  loadingCart = true;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private auth: Auth,
    private toast: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      shippingAddress: ['', [Validators.required, Validators.minLength(10)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
    });
  }

  ngOnInit(): void {
    const user = this.auth.currentUser;
    if (user?.phone) {
      this.form.patchValue({ phone: user.phone });
    }

    this.cartService.getCart().subscribe({
      next: (data) => {
        this.cart = data;
        this.loadingCart = false;
        this.cdr.detectChanges();

        if (data.items.length === 0) {
          this.toast.warning('Your cart is empty. Add items before checking out.');
          this.router.navigate(['/cart']);
        }
      },
      error: () => {
        this.loadingCart = false;
        this.toast.error('Failed to load your cart.');
        this.cdr.detectChanges();
        this.router.navigate(['/cart']);
      }
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const { shippingAddress, phone } = this.form.value;

    this.cartService.checkout(shippingAddress, phone).subscribe({
      next: (res) => {
        this.submitting = false;
        this.toast.success('Order placed successfully!');
        this.router.navigate(['/order-success', res.orderId]);
      },
      error: (err) => {
        this.submitting = false;
        this.toast.error(err?.error?.message || 'Failed to place order. Please try again.');
        this.cdr.detectChanges();
      }
    });
  }
}