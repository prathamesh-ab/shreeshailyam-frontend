import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin';
import { Order } from '../../services/order';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css'
})
export class AdminOrders implements OnInit {
  orders: Order[] = [];
  loading = true;
  statusFilter = '';
  processingOrderId: number | null = null;

  statusOptions = ['Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

  constructor(
    private adminService: AdminService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.adminService.getAllOrders(this.statusFilter || undefined).subscribe({
      next: (data) => {
        this.orders = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load orders.');
        this.cdr.detectChanges();
      }
    });
  }

  onFilterChange(): void {
    this.loadOrders();
  }

  verifyPayment(orderId: number): void {
    this.processingOrderId = orderId;
    this.adminService.verifyPayment(orderId).subscribe({
      next: () => {
        this.processingOrderId = null;
        this.toast.success('Payment verified. Order confirmed.');
        this.loadOrders();
      },
      error: (err) => {
        this.processingOrderId = null;
        this.toast.error(err?.error?.message || 'Failed to verify payment.');
        this.cdr.detectChanges();
      }
    });
  }

  updateStatus(orderId: number, newStatus: string): void {
    if (!newStatus) return;
    this.processingOrderId = orderId;
    this.adminService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        this.processingOrderId = null;
        this.toast.success(`Order status updated to ${newStatus}.`);
        this.loadOrders();
      },
      error: (err) => {
        this.processingOrderId = null;
        this.toast.error(err?.error?.message || 'Failed to update status.');
        this.cdr.detectChanges();
      }
    });
  }

  canUpdateStatus(status: string): boolean {
    return status === 'Confirmed' || status === 'Shipped';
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
}