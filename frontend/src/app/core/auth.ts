import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { Router, CanActivateFn } from '@angular/router';
import { firstValueFrom, catchError, throwError } from 'rxjs';
import { Session } from './models';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private timer?: ReturnType<typeof setTimeout>;
  session = signal<Session | null>(null);
  staff = computed(() => this.session()?.rol !== 'MECANICO' && !!this.session());
  async login(usuario: string, contrasena: string) {
    const s = await firstValueFrom(
      this.http.post<Session>('/api/auth/login', { usuario, contrasena }),
    );
    clearTimeout(this.timer);
    this.session.set(s);
    this.timer = setTimeout(
      () => this.logout(true),
      Math.max(0, new Date(s.expiresAt).getTime() - Date.now()),
    );
  }
  logout(expired = false) {
    clearTimeout(this.timer);
    this.session.set(null);
    void this.router.navigate(['/login'], { queryParams: expired ? { sesion: 'vencida' } : {} });
  }
}
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.session() ? true : inject(Router).createUrlTree(['/login']);
};
export const staffGuard: CanActivateFn = () =>
  inject(AuthService).staff() ? true : inject(Router).createUrlTree(['/ordenes']);
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const session = auth.session();
  const api = request.url.startsWith('/api/');
  const req =
    api && session
      ? request.clone({ setHeaders: { Authorization: `Bearer ${session.token}` } })
      : request;
  return next(req).pipe(
    catchError((error) => {
      if (api && error.status === 401 && !request.url.endsWith('/auth/login')) auth.logout(true);
      return throwError(() => error);
    }),
  );
};
