import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService, Product, type ProductCategory } from '@core/services/product.service';
import { CartService } from '@core/services/cart.service';
import { ToastService } from '@core/services/toast.service';
import { SeoService } from '@core/services/seo.service'; // Skill 13
import { ProductCardComponent } from '@shared/components/product-card/product-card.component';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './catalog.component.html'
})
export class CatalogComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  private seoService = inject(SeoService); // Skill 13

  // Skill 10: State driven by URL
  // We use route.queryParams to drive the state, ensuring deep linking and browser history work.
  private queryParams = toSignal(this.route.queryParams);

  allProducts = signal<Product[]>([]);
  
  // Computed state derived from URL and Route Data
  searchTerm = computed(() => this.queryParams()?.['search'] || '');
  sortBy = computed(() => this.queryParams()?.['sort'] || 'featured');
  
  // Category comes from route data configuration in app.routes.ts
  selectedCategory = signal<string>('all');

  filteredProducts = computed(() => {
    let products = this.allProducts();
    const term = this.searchTerm().toLowerCase();
    const cat = this.selectedCategory();
    const sort = this.sortBy();

    /* Skill 10: Filtering logic */
    if (term) {
      products = products.filter(p => p.name.toLowerCase().includes(term));
    }
    
    if (cat !== 'all') {
      products = products.filter(p => p.category === cat);
    }
    
    if (sort === 'price-asc') {
      products = [...products].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      products = [...products].sort((a, b) => b.price - a.price);
    }
    
    return products;
  });

  ngOnInit() {
    // Skill 13: SEO
    this.seoService.setSeo({
      title: 'Catálogo Completo',
      description: 'Explora nuestra colección de moda oversize.',
      url: '/catalogo'
    });

    // Initialize category from route data
    this.route.data.subscribe(data => {
      const category = data['category'] as ProductCategory | 'all' | undefined;
      if (category) {
        this.selectedCategory.set(category);
      }
    });

    this.productService.getCatalogProducts().subscribe(products => {
      this.allProducts.set(products);
    });
  }

  // Actions that update URL instead of local state directly
  updateSearch(term: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: term || null }, // null removes the param
      queryParamsHandling: 'merge'
    });
  }

  updateSort(sort: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { sort: sort },
      queryParamsHandling: 'merge'
    });
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product);
    this.toastService.show({ message: `"${product.name}" añadido al carrito ✓`, type: 'success' });
  }

  formatPrice(price: number): string {
    return `$${price.toLocaleString('es-MX')}`;
  }
}
