import { Injectable, signal } from '@angular/core';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  readonly toasts = signal<Toast[]>([]);

  show(toast: Toast) {
    this.toasts.update(current => [...current, toast]);
    setTimeout(() => {
      this.remove(toast);
    }, toast.duration || 3000);
  }

  remove(toast: Toast) {
    this.toasts.update(current => current.filter(t => t !== toast));
  }
}
