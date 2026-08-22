import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService, Product, Variant } from '../../services/product';
import { ReviewService, Review } from '../../services/review';
import { CartService } from '../../services/cart';
import { Auth } from '../../services/auth';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnInit {
  product: Product | null = null;
  reviews: Review[] = [];
  loading = true;
  loadingReviews = true;
  notFound = false;

  selectedVariant: Variant | null = null;
  quantity = 1;
  quantityOptions = Array.from({ length: 10 }, (_, i) => i + 1);
  adding = false;

  // Review form state
  reviewForm: FormGroup;
  hoveredStar = 0;
  submittingReview = false;
  showReviewForm = false;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private reviewService: ReviewService,
    private cartService: CartService,
    public auth: Auth,
    private toast: ToastService,
    private router: Router,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.reviewForm = this.fb.group({
      rating: [0, [Validators.required, Validators.min(1)]],
      comment: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadProduct(+id);
      }
    });
  }

  loadProduct(id: number): void {
    this.loading = true;
    this.notFound = false;

    this.productService.getById(id).subscribe({
      next: (data) => {
        this.product = data;
        this.selectedVariant = data.variants?.length ? data.variants[0] : null;
        this.quantity = 1;
        this.loading = false;
        this.cdr.detectChanges();
        this.loadReviews(id);
      },
      error: () => {
        this.loading = false;
        this.notFound = true;
        this.cdr.detectChanges();
      }
    });
  }

  loadReviews(productId: number): void {
    this.loadingReviews = true;
    this.reviewService.getForProduct(productId).subscribe({
      next: (data) => {
        this.reviews = data;
        this.loadingReviews = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingReviews = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectVariant(variant: Variant): void {
    this.selectedVariant = variant;
  }

  increaseQty(): void {
    if (this.quantity < 10) this.quantity++;
  }

  decreaseQty(): void {
    if (this.quantity > 1) this.quantity--;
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
    this.cartService.addToCart(this.selectedVariant.variantId, this.quantity).subscribe({
      next: () => {
        this.adding = false;
        this.toast.success(`${this.product!.name} (${this.selectedVariant!.size}) added to cart.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.adding = false;
        this.toast.error(err?.error?.message || 'Failed to add item to cart.');
        this.cdr.detectChanges();
      }
    });
  }

  stars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < rating ? 1 : 0);
  }

  // ===== Review form methods =====

  toggleReviewForm(): void {
    if (!this.auth.isLoggedIn) {
      this.toast.info('Please login to write a review.');
      this.router.navigate(['/login']);
      return;
    }
    this.showReviewForm = !this.showReviewForm;
  }

  setRating(value: number): void {
    this.reviewForm.patchValue({ rating: value });
  }

  get ratingValue(): number {
    return this.reviewForm.get('rating')?.value || 0;
  }

  get commentControl() {
    return this.reviewForm.get('comment');
  }

  submitReview(): void {
    if (this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      if (this.ratingValue === 0) {
        this.toast.warning('Please select a star rating.');
      }
      return;
    }

    if (!this.product) return;

    this.submittingReview = true;
    const { rating, comment } = this.reviewForm.value;

    this.reviewService.addReview(this.product.productId, rating, comment).subscribe({
      next: () => {
        this.submittingReview = false;
        this.toast.success('Review submitted! It will appear once approved by our team.');
        this.reviewForm.reset({ rating: 0, comment: '' });
        this.showReviewForm = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.submittingReview = false;
        this.toast.error(err?.error?.message || 'Failed to submit review. You may have already reviewed this product.');
        this.cdr.detectChanges();
      }
    });
  }
}