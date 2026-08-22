import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  currentYear = new Date().getFullYear();
  newsletterEmail = '';

  constructor(private toast: ToastService) {}

  subscribe(): void {
    if (!this.newsletterEmail || !this.newsletterEmail.includes('@')) {
      this.toast.warning('Please enter a valid email address.');
      return;
    }
    this.toast.success('Thanks for subscribing! We\'ll keep you posted.');
    this.newsletterEmail = '';
  }
}