import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth, CurrentUser } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit {
  currentUser$: Observable<CurrentUser | null>;
  cartCount$: Observable<number>;
  scrolled = false;
  menuOpen = false;

  constructor(
    private auth: Auth,
    private cartService: CartService,
    private toast: ToastService,
    private router: Router
  ) {
    this.currentUser$ = this.auth.currentUser$;
    this.cartCount$ = this.cartService.itemCount$;
  }

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(user => {
      if (user) {
        this.cartService.refreshCount();
      }
    });

    this.router.events.subscribe(() => {
      this.menuOpen = false;
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled = window.scrollY > 20;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => {
        this.toast.success('Logged out successfully.');
        this.menuOpen = false;
        this.router.navigate(['/']);
      },
      error: () => this.toast.error('Logout failed. Please try again.')
    });
  }
}