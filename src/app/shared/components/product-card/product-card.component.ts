import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css']
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() onAdd = new EventEmitter<Product>();

  onAddToCart(event: Event) {
    event.stopPropagation();
    this.onAdd.emit(this.product);
  }

  formatPrice(price: number): string {
    return `$${price.toLocaleString('es-MX')}`;
  }
}
