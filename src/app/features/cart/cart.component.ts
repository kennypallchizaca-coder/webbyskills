import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CartService, CartItem } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html'
})
export class CartComponent {
  readonly cartService = inject(CartService);
  private toastService = inject(ToastService);

  formatPrice(price: number): string {
    return `$${price.toLocaleString('es-MX')}`;
  }

  // UI helpers for template
  isLoading() {
    return this.cartService.loading();
  }

  hasError() {
    return this.cartService.error();
  }

  retryLoad() {
    this.cartService.loadCart();
  }

  increaseQuantity(item: CartItem) {
    this.cartService.increaseQuantity(item);
  }

  decreaseQuantity(item: CartItem) {
    if (item.backendItemId) {
      this.toastService.show({ message: 'El backend actual aun no permite disminuir cantidades', type: 'info' });
      return;
    }

    if (item.quantity === 1) {
      this.removeItem(item.id);
      return;
    }

    this.cartService.updateQuantity(item.id, item.quantity - 1);
  }

  removeItem(itemId: number) {
    this.cartService.removeFromCart(itemId);
    this.toastService.show({ message: 'Producto eliminado del carrito', type: 'info' });
  }

  checkout() {
    this.toastService.show({ message: '¡Pedido completado! Te contactaremos pronto 🎉', type: 'success' });
    this.cartService.clearCart();
  }
}
