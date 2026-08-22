import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';

export interface OrderItem {
  productName: string;
  size: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  orderId: number;
  orderNumber: string;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  shippingAddress: string;
  phone: string;
  items: OrderItem[];
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(private api: Api) {}

  getMyOrders(): Observable<Order[]> {
    return this.api.get<Order[]>('/order/my-orders');
  }

  getOrderDetails(id: number): Observable<Order> {
    return this.api.get<Order>(`/order/${id}`);
  }

  confirmPayment(orderId: number, transactionId: string): Observable<{ message: string }> {
    return this.api.post<{ message: string }>(`/order/${orderId}/confirm-payment`, { transactionId });
  }
}