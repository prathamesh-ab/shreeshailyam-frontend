import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product, Variant } from '../../services/product';
import { CartService } from '../../services/cart';
import { Auth } from '../../services/auth';
import { ToastService } from '../../services/toast';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCard implements OnInit {
  @Input({ required: true }) product!: Product;

  selectedVariant: Variant | null = null;
  adding = false;

  constructor(
    private cartService: CartService,
    private auth: Auth,
    private toast: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Default to the first available variant
    if (this.product.variants?.length) {
      this.selectedVariant = this.product.variants[0];
    }
  }

  selectVariant(variant: Variant): void {
    this.selectedVariant = variant;
  }

  addToCart(): void {
    if (!this.selectedVariant) return;

    if (!this.auth.isLoggedIn) {
      this.toast.info('Please login to add items to your cart.');
      this.router.navigate(['/login']);
      return;
    }

    if (this.selectedVariant.stockQuantity <= 0) {
      this.toast.warning('This variant is out of stock.');
      return;
    }

    this.adding = true;
    this.cartService.addToCart(this.selectedVariant.variantId, 1).subscribe({
      next: () => {
        this.adding = false;
        this.toast.success(`${this.product.name} (${this.selectedVariant!.size}) added to cart.`);
      },
      error: (err) => {
        this.adding = false;
        this.toast.error(err?.error?.message || 'Failed to add item to cart.');
      }
    });
  }
}