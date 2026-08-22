import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../services/auth';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayout {
  constructor(
    private auth: Auth,
    private toast: ToastService,
    private router: Router
  ) {}

  logout(): void {
    this.auth.logout().subscribe({
      next: () => {
        this.toast.success('Logged out successfully.');
        this.router.navigate(['/']);
      },
      error: () => this.toast.error('Logout failed. Please try again.')
    });
  }
}