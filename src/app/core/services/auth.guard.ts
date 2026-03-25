import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (authService.isAuthenticated()) {
    return true;
  }

  toastService.show({
    message: 'Debes iniciar sesión para acceder',
    type: 'error'
  });
  
  // Normally redirect to login. We will redirect to home here.
  return router.parseUrl('/');
};
