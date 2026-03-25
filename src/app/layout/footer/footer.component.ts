import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './footer.component.html'
})
export class FooterComponent {
  private fb = inject(FormBuilder);
  
  subscribeForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit() {
    if (this.subscribeForm.valid) {
      // To be implemented with UI feedback system (Toasts)
      console.log('Subscribed with:', this.subscribeForm.value.email);
    }
  }
}
