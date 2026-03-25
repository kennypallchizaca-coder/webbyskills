import { Component, input, inject } from '@angular/core';
import { Product } from '../../../../core/services/product.service';
import { ToastService } from '../../../../core/services/toast.service';
import { CartService } from '../../../../core/services/cart.service';

import { ProductCardComponent } from '@/shared/components/product-card/product-card.component';

@Component({
  selector: 'app-youngs-favourite',
  standalone: true,
  imports: [ProductCardComponent],
  templateUrl: './youngs-favourite.component.html'
})
export class YoungsFavouriteComponent {
  products = input.required<Product[]>();
  private toastService = inject(ToastService);
  private cartService = inject(CartService);

  viewProduct(product: Product) {
    this.toastService.show({ message: `Viendo ${product.name}...`, type: 'info' });
  }

  addToCart(product: Product, event?: Event) {
    if (event) event.stopPropagation();
    this.cartService.addToCart(product);
    this.toastService.show({ message: `"${product.name}" añadido al carrito ✓`, type: 'success' });
  }
}

