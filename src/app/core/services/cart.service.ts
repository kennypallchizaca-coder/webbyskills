import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay, catchError, map, shareReplay, retry, finalize, forkJoin } from 'rxjs';
import { Product } from './product.service';
import { environment } from '@env/environment';

export interface CartItem {
  id: number;
  backendItemId?: number;
  productId: number;
  quantity: number;
  name: string;
  price: number;
  imageUrl: string;
}

interface BackendCartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
  };
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/cart`;
  private readonly storageKey = 'ken_io_cart';

  private _items = signal<CartItem[]>(this.readLocalCart());
  readonly items = this._items.asReadonly();
  
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly count = computed(() =>
    this._items().reduce((acc, i) => acc + i.quantity, 0)
  );

  readonly total = computed(() =>
    this._items().reduce((acc, i) => acc + i.price * i.quantity, 0)
  );

  constructor() {
    this.loadCart();
  }

  loadCart(): void {
    if (!this.hasToken()) {
      this.commitItems(this.readLocalCart());
      return;
    }

    this.loading.set(true);
    this.http.get<BackendCartItem[]>(this.apiUrl).pipe(
      retry(2),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: items => this.commitItems(items.map(item => this.mapBackendCartItem(item))),
      error: (err) => {
        console.error('Error loading cart', err);
        this.error.set('Error loading cart from server');
        this.commitItems(this.readLocalCart());
      }
    });
  }

  addToCart(product: Product): void {
    if (!this.hasToken()) {
      this.upsertLocalItem(product, 1);
      return;
    }

    const params = new HttpParams()
      .set('productId', product.id)
      .set('quantity', 1);

    this.http.post<BackendCartItem>(`${this.apiUrl}/add`, null, { params }).pipe(
      retry(1)
    ).subscribe({
      next: item => {
        this.upsertBackendItem(this.mapBackendCartItem(item));
        this.error.set(null);
      },
      error: (err) => {
        console.error('Error adding to cart', err);
        this.error.set('Failed to sync cart item');
        this.upsertLocalItem(product, 1);
      }
    });
  }

  increaseQuantity(item: CartItem): void {
    if (!this.hasToken() || !item.backendItemId) {
      this.updateLocalQuantity(item.id, item.quantity + 1);
      return;
    }

    const params = new HttpParams()
      .set('productId', item.productId)
      .set('quantity', 1);

    this.http.post<BackendCartItem>(`${this.apiUrl}/add`, null, { params }).pipe(
      retry(1)
    ).subscribe({
      next: backendItem => {
        this.upsertBackendItem(this.mapBackendCartItem(backendItem));
        this.error.set(null);
      },
      error: (err) => {
        console.error('Error increasing quantity', err);
        this.error.set('Failed to sync cart item');
        this.updateLocalQuantity(item.id, item.quantity + 1);
      }
    });
  }

  removeFromCart(itemId: number): void {
    const item = this._items().find(current => current.id === itemId);
    if (!item) {
      return;
    }

    if (!this.hasToken() || !item.backendItemId) {
      this.commitItems(this._items().filter(current => current.id !== itemId));
      return;
    }

    this.http.delete<void>(`${this.apiUrl}/${item.backendItemId}`).subscribe({
      next: () => this.commitItems(this._items().filter(current => current.id !== itemId)),
      error: () => this.commitItems(this._items().filter(current => current.id !== itemId))
    });
  }

  updateQuantity(itemId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(itemId);
      return;
    }

    this.updateLocalQuantity(itemId, quantity);
  }

  clearCart(): void {
    const backendIds = this._items()
      .map(item => item.backendItemId)
      .filter((id): id is number => typeof id === 'number');

    if (this.hasToken() && backendIds.length > 0) {
      forkJoin(
        backendIds.map(id =>
          this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(catchError(() => of(void 0)))
        )
      ).subscribe({
        next: () => this.commitItems([]),
        error: () => this.commitItems([])
      });
      return;
    }

    this.commitItems([]);
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  private mapBackendCartItem(item: BackendCartItem): CartItem {
    return {
      id: item.id,
      backendItemId: item.id,
      productId: item.product.id,
      quantity: item.quantity,
      name: item.product.name,
      price: Number(item.product.price),
      imageUrl: item.product.image
    };
  }

  private upsertBackendItem(item: CartItem): void {
    const items = this._items();
    const existingIndex = items.findIndex(current => current.backendItemId === item.backendItemId);

    if (existingIndex === -1) {
      this.commitItems([...items, item]);
      return;
    }

    const nextItems = [...items];
    nextItems[existingIndex] = item;
    this.commitItems(nextItems);
  }

  private upsertLocalItem(product: Product, quantity: number): void {
    const items = this._items();
    const existingIndex = items.findIndex(item => !item.backendItemId && item.productId === product.id);

    if (existingIndex === -1) {
      this.commitItems([
        ...items,
        {
          id: product.id,
          productId: product.id,
          quantity,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl
        }
      ]);
      return;
    }

    const nextItems = [...items];
    nextItems[existingIndex] = {
      ...nextItems[existingIndex],
      quantity: nextItems[existingIndex].quantity + quantity
    };
    this.commitItems(nextItems);
  }

  private updateLocalQuantity(itemId: number, quantity: number): void {
    this.commitItems(
      this._items().map(item =>
        item.id === itemId
          ? { ...item, quantity }
          : item
      )
    );
  }

  private commitItems(items: CartItem[]): void {
    this._items.set(items);
    localStorage.setItem(this.storageKey, JSON.stringify(items));
  }

  private readLocalCart(): CartItem[] {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      return [];
    }

    try {
      return JSON.parse(stored) as CartItem[];
    } catch {
      localStorage.removeItem(this.storageKey);
      return [];
    }
  }
}
