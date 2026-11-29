import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/auth';
import { ROLES } from './core/models';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.session(); as user) {
      <a href="#contenido" class="skip-link">Saltar al contenido</a>
      <div class="app-shell">
        <aside class="sidebar" [class.mobile-open]="menu()">
          <a routerLink="/ordenes" class="brand" (click)="menu.set(false)"
            ><span class="brand-icon">M<span>+</span></span
            ><span
              >Motor<span class="brand-plus">Plus</span><small>GESTIÓN DEL TALLER</small></span
            ></a
          >
          <div class="workspace-label">ESPACIO DE TRABAJO</div>
          <nav aria-label="Navegación principal">
            <a routerLink="/ordenes" routerLinkActive="active" (click)="menu.set(false)"
              ><span class="nav-glyph">▦</span> Órdenes de servicio</a
            >
            @if (auth.staff()) {
              <a routerLink="/clientes" routerLinkActive="active" (click)="menu.set(false)"
                ><span class="nav-glyph">♧</span> Clientes</a
              >
            }
            <a routerLink="/vehiculos" routerLinkActive="active" (click)="menu.set(false)"
              ><span class="nav-glyph">▱</span> Vehículos e historial</a
            >
          </nav>
          <div class="sidebar-footer">
            <span class="workshop-mark">MP</span>
            <div>Taller MotorPlus<small>Lima, Perú</small></div>
          </div>
        </aside>
        <div class="app-body">
          <header class="topbar">
            <div class="d-flex align-items-center gap-3">
              <button
                class="mobile-toggle btn btn-light"
                aria-label="Abrir navegación"
                [attr.aria-expanded]="menu()"
                (click)="menu.set(!menu())"
              >
                ☰</button
              ><span class="topbar-caption">Todo el taller, en un solo lugar.</span>
            </div>
            <div class="user-menu">
              <span class="avatar">{{ user.nombre.charAt(0) }}</span>
              <div>
                <strong>{{ user.nombre }}</strong
                ><small>{{ roles[user.rol] }}</small>
              </div>
              <button class="logout" (click)="auth.logout()" aria-label="Cerrar sesión">
                Salir
              </button>
            </div>
          </header>
          <main id="contenido" class="main-content"><router-outlet /></main>
          <footer class="app-footer">
            MotorPlus Gestión <span>Orden y confianza en cada servicio.</span>
          </footer>
        </div>
      </div>
    } @else {
      <router-outlet />
    }
  `,
})
export class AppComponent {
  auth = inject(AuthService);
  roles = ROLES;
  menu = signal(false);
}
