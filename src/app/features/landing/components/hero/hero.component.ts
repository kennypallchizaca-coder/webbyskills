import { Component, inject } from '@angular/core';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html'
})
export class HeroComponent {
  private toastService = inject(ToastService);

  buyNow() {
    this.toastService.show({ message: 'Redirigiendo a la compra de productos deportivos...', type: 'info' });
  }
}
