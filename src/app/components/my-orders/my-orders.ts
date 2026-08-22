import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { OrderService, Order } from '../../services/order';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css'
})
export class MyOrders implements OnInit {
  orders: Order[] = [];
  loading = true;

  constructor(
    private orderService: OrderService,
    private toast: ToastService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;

    this.orderService.getMyOrders()
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (data) => {
          this.orders = data;
        },
        error: () => {
          this.toast.error('Failed to load your orders.');
        }
      });
  }

  viewOrder(orderId: number): void {
    this.router.navigate(['/order-success', orderId]);
  }

  statusColor(status: string): string {
    switch (status) {
      case 'Awaiting Payment': return 'status-pending';
      case 'Under Review': return 'status-review';
      case 'Confirmed':
      case 'Shipped': return 'status-confirmed';
      case 'Delivered': return 'status-delivered';
      case 'Cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  statusIcon(status: string): string {
    switch (status) {
      case 'Awaiting Payment': return 'fa-clock';
      case 'Under Review': return 'fa-magnifying-glass';
      case 'Confirmed': return 'fa-check-circle';
      case 'Shipped': return 'fa-truck-fast';
      case 'Delivered': return 'fa-box-open';
      case 'Cancelled': return 'fa-circle-xmark';
      default: return 'fa-clock';
    }
  }
}