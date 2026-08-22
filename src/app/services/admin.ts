import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';
import { Order } from './order';
import { Review } from './review';

export interface AdminUser {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  isAdmin: boolean;
  isActive: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  constructor(private api: Api) {}

  // Users
  getUsers(page: number = 1, pageSize: number = 20): Observable<AdminUser[]> {
    return this.api.get<AdminUser[]>(`/admin/users?page=${page}&pageSize=${pageSize}`);
  }

  // Orders
  getAllOrders(status?: string): Observable<Order[]> {
    const query = status ? `?status=${status}` : '';
    return this.api.get<Order[]>(`/admin/orders${query}`);
  }

  verifyPayment(orderId: number): Observable<{ message: string }> {
    return this.api.put<{ message: string }>(`/admin/orders/${orderId}/verify`, {});
  }

  updateOrderStatus(orderId: number, orderStatus: string): Observable<{ message: string }> {
    return this.api.put<{ message: string }>(`/admin/orders/${orderId}/status`, { orderStatus });
  }

  // Reviews
  getAllReviews(): Observable<Review[]> {
    return this.api.get<Review[]>('/admin/reviews');
  }

  approveReview(reviewId: number): Observable<{ message: string }> {
    return this.api.put<{ message: string }>(`/admin/reviews/${reviewId}/approve`, {});
  }

  deleteReview(reviewId: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(`/admin/reviews/${reviewId}`);
  }
}