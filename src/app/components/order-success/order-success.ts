import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OrderService, Order } from '../../services/order';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css'
})
export class OrderSuccess implements OnInit {
  order: Order | null = null;
  loading = true;
  submitting = false;
  orderId!: number;

  upiId = 'padwalpriyanka9-4@okhdfcbank';
  qrCodeUrl = 'https://api.qrserver.com/v1/create-qr-code/?data=upi://pay?pa=shreeshailyam@upi&pn=Shreeshailyam&cu=INR';

  paymentForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private toast: ToastService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.paymentForm = this.fb.group({
      transactionId: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.orderId = +id;
        this.loadOrder();
      }
    });
  }

  loadOrder(): void {
    this.loading = true;
    this.orderService.getOrderDetails(this.orderId).subscribe({
      next: (data) => {
        this.order = data;
        this.loading = false;
        this.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
          `upi://pay?pa=${this.upiId}&pn=Shreeshailyam&am=${data.totalAmount}&tn=${data.orderNumber}&cu=INR`
        )}`;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load order details.');
        this.cdr.detectChanges();
      }
    });
  }

  get f() {
    return this.paymentForm.controls;
  }

  submitPayment(): void {
    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const transactionId = this.paymentForm.value.transactionId;

    this.orderService.confirmPayment(this.orderId, transactionId).subscribe({
      next: () => {
        this.submitting = false;
        this.toast.success('Payment submitted. Our team will verify it shortly.');
        this.loadOrder();
      },
      error: (err) => {
        this.submitting = false;
        this.toast.error(err?.error?.message || 'Failed to submit payment confirmation.');
        this.cdr.detectChanges();
      }
    });
  }

  statusColor(status: string): string {
    switch (status) {
      case 'Awaiting Payment': return 'status-pending';
      case 'Under Review': return 'status-review';
      case 'Confirmed': return 'status-confirmed';
      case 'Shipped': return 'status-shipped';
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