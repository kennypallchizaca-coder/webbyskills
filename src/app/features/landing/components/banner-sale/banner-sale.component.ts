import { Component, inject } from '@angular/core';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-sale-banner',
  standalone: true,
  templateUrl: './banner-sale.component.html'
})
export class SaleBannerComponent {
  private toastService = inject(ToastService);

  shopSale() {
    this.toastService.show({ message: 'Aplicando descuento deportivo a tu cuenta...', type: 'success' });
  }
}
