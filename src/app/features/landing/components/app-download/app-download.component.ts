import { Component, inject } from '@angular/core';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-download',
  standalone: true,
  templateUrl: './app-download.component.html'
})
export class AppDownloadComponent {
  private toastService = inject(ToastService);

  downloadApp(event: Event, store: string) {
    event.preventDefault();
    this.toastService.show({ message: `Redirigiendo a ${store} para descargar la App KEN.IO...`, type: 'info' });
  }
}
