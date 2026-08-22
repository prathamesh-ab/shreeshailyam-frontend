import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin';
import { Review } from '../../services/review';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-reviews.html',
  styleUrl: './admin-reviews.css'
})
export class AdminReviews implements OnInit {
  reviews: Review[] = [];
  loading = true;
  processingReviewId: number | null = null;

  constructor(
    private adminService: AdminService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews(): void {
    this.loading = true;
    this.adminService.getAllReviews().subscribe({
      next: (data) => {
        this.reviews = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load reviews.');
        this.cdr.detectChanges();
      }
    });
  }

  approve(reviewId: number): void {
    this.processingReviewId = reviewId;
    this.adminService.approveReview(reviewId).subscribe({
      next: () => {
        this.processingReviewId = null;
        this.toast.success('Review approved.');
        this.loadReviews();
      },
      error: (err) => {
        this.processingReviewId = null;
        this.toast.error(err?.error?.message || 'Failed to approve review.');
        this.cdr.detectChanges();
      }
    });
  }

  remove(reviewId: number): void {
    if (!confirm('Delete this review? This cannot be undone.')) return;

    this.processingReviewId = reviewId;
    this.adminService.deleteReview(reviewId).subscribe({
      next: () => {
        this.processingReviewId = null;
        this.toast.info('Review deleted.');
        this.loadReviews();
      },
      error: (err) => {
        this.processingReviewId = null;
        this.toast.error(err?.error?.message || 'Failed to delete review.');
        this.cdr.detectChanges();
      }
    });
  }

  stars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < rating ? 1 : 0);
  }
}