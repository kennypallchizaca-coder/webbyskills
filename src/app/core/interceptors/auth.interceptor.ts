import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '@env/environment';

/**
 * Auth Interceptor — Backend Ready
 * 
 * Automatically attaches the Bearer token to every outgoing HTTP request.
 * 
 * To activate:
 * 1. Register this interceptor in app.config.ts:
 *    provideHttpClient(withInterceptors([authInterceptor]))
 * 2. Update AuthService.login() to store the real JWT from your API response.
 * 
 * The token is read from localStorage (key: 'auth_token').
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('auth_token');
  const isApiRequest = req.url.startsWith(environment.apiUrl);

  if (token && isApiRequest) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'X-Client': 'KEN.IO-WebApp/1.0'
      }
    });
    return next(authReq);
  }

  return next(req);
};
