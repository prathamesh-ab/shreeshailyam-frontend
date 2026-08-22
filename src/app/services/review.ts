import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';

export interface Review {
  reviewId: number;
  userName: string;
  productId: number;
  productName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  constructor(private api: Api) {}

  getAllApproved(): Observable<Review[]> {
    return this.api.get<Review[]>('/reviews');
  }

  getForProduct(productId: number): Observable<Review[]> {
    return this.api.get<Review[]>(`/reviews/product/${productId}`);
  }

  addReview(productId: number, rating: number, comment: string): Observable<{ message: string }> {
    return this.api.post<{ message: string }>('/reviews', { productId, rating, comment });
  }
}