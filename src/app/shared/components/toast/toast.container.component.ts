import { Component, inject } from '@angular/core';
import { ToastService, type Toast } from '../../../core/services/toast.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [NgClass],
  templateUrl: './toast.container.component.html'
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
