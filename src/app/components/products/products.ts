import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCard } from '../../shared/product-card/product-card';
import { ProductService, Product } from '../../services/product';
import { ToastService } from '../../services/toast';
import { ProductSkeleton } from '../../shared/product-skeleton/product-skeleton';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ProductCard,ProductSkeleton],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {
  products: Product[] = [];
  loading = true;

  constructor(
    private productService: ProductService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load products.');
        this.cdr.detectChanges();
      }
    });
  }
}