import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductCard } from '../../shared/product-card/product-card';
import { VideoEmbed } from '../../shared/video-embed/video-embed';
import { ProductService, Product } from '../../services/product';
import { ReviewService, Review } from '../../services/review';
import { ScrollReveal } from '../../shared/scroll-reveal';
import { ProductSkeleton } from '../../shared/product-skeleton/product-skeleton';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCard, VideoEmbed,ScrollReveal,ProductSkeleton],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  products: Product[] = [];
  reviews: Review[] = [];
  loadingProducts = true;
  loadingReviews = true;

  features = [
    { icon: 'fa-seedling', title: '100% Natural', text: 'No chemicals, parabens, or mineral oil — ever.' },
    { icon: 'fa-hand-sparkles', title: 'Handmade', text: 'Crafted in small batches with traditional care.' },
    { icon: 'fa-spa', title: 'Cold-Infused', text: 'Slow-cooked to retain maximum nutrients.' },
    { icon: 'fa-leaf', title: 'Proven Benefits', text: 'Stronger roots, less fall, natural shine.' }
  ];

  constructor(
    private productService: ProductService,
    private reviewService: ReviewService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.loadingProducts = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingProducts = false;
        this.cdr.detectChanges();
      }
    });

    this.reviewService.getAllApproved().subscribe({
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

  stars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < rating ? 1 : 0);
  }
}