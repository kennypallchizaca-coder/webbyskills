import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '@env/environment';

export interface User {
  id: string;
  email: string;
  name: string;
  token: string;
}

interface AuthResponse {
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  readonly currentUser = signal<User | null>(this.readUserFromStorage());

  constructor() {
    // Ensure state is consistent on load
    if (!this.currentUser()) {
      const user = this.readUserFromStorage();
      if (user) {
        this.currentUser.set(user);
      }
    }
  }

  login(email: string, password: string = ''): Observable<User> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/authenticate`, { email, password }).pipe(
      map(({ token }) => this.createUserFromToken(token, { email })),
      tap(user => {
        localStorage.setItem('auth_token', user.token);
        this.currentUser.set(user);
      })
    );
  }

  register(email: string, name: string, password: string = ''): Observable<User> {
    const [firstname, ...lastnameParts] = name.trim().split(/\s+/).filter(Boolean);
    const lastname = lastnameParts.join(' ') || 'Usuario';

    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
      firstname: firstname || email.split('@')[0],
      lastname,
      email,
      password,
      role: 'USER'
    }).pipe(
      map(({ token }) => this.createUserFromToken(token, { email, name })),
      tap(user => {
        localStorage.setItem('auth_token', user.token);
        this.currentUser.set(user);
      })
    );
  }

  logout() {
    localStorage.removeItem('auth_token');
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  private readUserFromStorage(): User | null {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return null;
    }

    try {
      return this.createUserFromToken(token);
    } catch {
      localStorage.removeItem('auth_token');
      return null;
    }
  }

  private createUserFromToken(
    token: string,
    fallback: { email?: string; name?: string } = {}
  ): User {
    const payload = this.decodeJwtPayload(token);
    const email =
      (typeof payload?.['sub'] === 'string' && payload['sub']) ||
      fallback.email ||
      'usuario@ken.io';
    const firstname = typeof payload?.['firstname'] === 'string' ? payload['firstname'] : '';
    const lastname = typeof payload?.['lastname'] === 'string' ? payload['lastname'] : '';
    const name =
      [firstname, lastname].filter(Boolean).join(' ').trim() ||
      fallback.name ||
      email.split('@')[0];

    return {
      id: email,
      email,
      name,
      token
    };
  }

  private decodeJwtPayload(token: string): Record<string, unknown> | null {
    const [, payload] = token.split('.');
    if (!payload) {
      return null;
    }

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    return JSON.parse(atob(padded)) as Record<string, unknown>;
  }
}
