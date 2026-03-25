import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  private toastService = inject(ToastService);
  readonly cartService = inject(CartService);
  readonly authService = inject(AuthService);

  mobileMenuOpen = signal(false);

  toggleMenu() {
    this.mobileMenuOpen.update(v => !v);
  }

  handleAuthAction() {
    if (this.authService.currentUser()) {
      this.authService.logout();
      this.toastService.show({ message: 'Sesión cerrada', type: 'info' });
    }
  }
}
