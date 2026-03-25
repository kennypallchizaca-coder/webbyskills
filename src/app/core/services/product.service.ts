import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay, catchError, map, shareReplay, retry } from 'rxjs';
import { environment } from '@env/environment';

export type ProductCategory = 'new' | 'favourite';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  imageUrl: string;
  category: ProductCategory;
  badge?: string;
  badgeColor?: string;
}

interface BackendProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  old_price: number | null;
  badge: string | null;
  badge_color: string | null;
  image: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/products`;
  private readonly allProducts$ = this.http.get<BackendProduct[]>(this.apiUrl).pipe(
    retry(2),
    map(products => products.map(product => this.mapBackendProduct(product))),
    catchError((error) => {
      console.error('Error fetching products from backend:', error);
      return of(this.mockProducts()).pipe(delay(400));
    }),
    shareReplay(1)
  );

  getCatalogProducts(): Observable<Product[]> {
    return this.allProducts$;
  }

  getNewArrivals(): Observable<Product[]> {
    return this.allProducts$.pipe(
      map(products => products.filter(product => product.category === 'new').slice(0, 4))
    );
  }

  getYoungsFavourite(): Observable<Product[]> {
    return this.allProducts$.pipe(
      map(products => products.filter(product => product.category === 'favourite').slice(0, 4))
    );
  }

  getProductById(id: number): Observable<Product | undefined> {
    return this.http.get<BackendProduct>(`${this.apiUrl}/${id}`).pipe(
      map(product => this.mapBackendProduct(product)),
      catchError(() =>
        this.allProducts$.pipe(
          map(products => products.find(product => product.id === id))
        )
      )
    );
  }

  private mapBackendProduct(product: BackendProduct): Product {
    const badge = product.badge?.trim();
    const normalizedBadge = badge?.toLowerCase() ?? '';
    const category: ProductCategory =
      normalizedBadge === 'nuevo' || normalizedBadge === 'new' ? 'new' : 'favourite';

    // Image mapping to ensure sync with description
    let imageUrl = product.image;
    const name = product.name.toLowerCase();
    
    if (name.includes('hoodie')) {
      imageUrl = 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&h=1000&fit=crop';
    } else if (name.includes('camiseta') || name.includes('t-shirt') || name.includes('tees')) {
      imageUrl = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=1000&fit=crop';
    } else if (name.includes('chaqueta') || name.includes('jacket') || name.includes('coats')) {
      imageUrl = 'https://images.unsplash.com/photo-1591047139829-d91aec369a70?w=800&h=1000&fit=crop';
    } else if (name.includes('pantalón') || name.includes('cargo') || name.includes('jogger')) {
      imageUrl = 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&h=1000&fit=crop';
    } else if (name.includes('sudadera') || name.includes('sweetshirt')) {
      imageUrl = 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&h=1000&fit=crop';
    } else if (name.includes('bolso') || name.includes('bags')) {
      imageUrl = 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&h=1000&fit=crop';
    } else if (name.includes('reloj') || name.includes('watches')) {
      imageUrl = 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=1000&fit=crop';
    } else if (name.includes('accesorios') || name.includes('accessories')) {
      imageUrl = 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&h=1000&fit=crop';
    }

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      oldPrice: product.old_price == null ? undefined : Number(product.old_price),
      imageUrl,
      category,
      badge: badge || undefined,
      badgeColor: product.badge_color || undefined
    };
  }

  private mockProducts(): Product[] {
    return [
      {
        id: 1,
        name: 'Hoodie Oversize Esencial',
        description: 'Sudadera premium de corte relajado para looks diarios.',
        price: 1499,
        oldPrice: 1799,
        imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&h=600&fit=crop',
        category: 'new',
        badge: 'Nuevo',
        badgeColor: 'bg-black'
      },
      {
        id: 2,
        name: 'Camiseta Oversize KEN',
        description: 'Camiseta de algodón pesado con silueta amplia.',
        price: 899,
        imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400&h=600&fit=crop',
        category: 'new',
        badge: 'Nuevo',
        badgeColor: 'bg-black'
      },
      {
        id: 3,
        name: 'Chaqueta Oversize Cargo',
        description: 'Chaqueta urbana con bolsillos funcionales.',
        price: 2499,
        oldPrice: 2899,
        imageUrl: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=400&h=600&fit=crop',
        category: 'new',
        badge: '-15%',
        badgeColor: 'bg-primary'
      },
      {
        id: 4,
        name: 'Pantalón Cargo Amplio',
        description: 'Pantalón amplio para outfits streetwear.',
        price: 1899,
        imageUrl: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop',
        category: 'favourite',
        badge: 'Favorito',
        badgeColor: 'bg-black'
      },
      {
        id: 5,
        name: 'Sudadera Oversize Básica',
        description: 'Sudadera suave con caída estructurada.',
        price: 1299,
        imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=500&fit=crop',
        category: 'favourite',
        badge: 'Favorito',
        badgeColor: 'bg-black'
      },
      {
        id: 6,
        name: 'Jogger Relaxed Fit',
        description: 'Jogger cómodo con acabado premium.',
        price: 1199,
        oldPrice: 1399,
        imageUrl: 'https://images.unsplash.com/photo-1506629905607-d9e5b2f0bbce?w=400&h=500&fit=crop',
        category: 'favourite',
        badge: 'Top',
        badgeColor: 'bg-primary'
      }
    ];
  }
}
