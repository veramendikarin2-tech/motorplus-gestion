import { Routes } from '@angular/router';
import { authGuard, staffGuard } from './core/auth';
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'ordenes',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/orders.component').then((m) => m.OrdersComponent),
  },
  {
    path: 'ordenes/nueva',
    canActivate: [authGuard, staffGuard],
    loadComponent: () => import('./pages/order-form.component').then((m) => m.OrderFormComponent),
  },
  {
    path: 'ordenes/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/order-detail.component').then((m) => m.OrderDetailComponent),
  },
  {
    path: 'clientes',
    canActivate: [authGuard, staffGuard],
    loadComponent: () => import('./pages/clients.component').then((m) => m.ClientsComponent),
  },
  {
    path: 'vehiculos',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/vehicles.component').then((m) => m.VehiclesComponent),
  },
  {
    path: 'vehiculos/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/vehicle-detail.component').then((m) => m.VehicleDetailComponent),
  },
  { path: '', pathMatch: 'full', redirectTo: 'ordenes' },
  { path: '**', redirectTo: 'ordenes' },
];
