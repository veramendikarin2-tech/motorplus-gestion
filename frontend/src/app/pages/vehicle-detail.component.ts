import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth';
import { Vehiculo, Orden, Pagina, errorMessage } from '../core/models';
import { StatusComponent } from '../shared/status.component';
import { PagerComponent } from '../shared/pager.component';
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, StatusComponent, PagerComponent],
  template: `
    <a routerLink="/vehiculos" class="back-link">Vehículos e historial</a>
    @if (error()) {
      <div class="alert alert-danger" role="alert">
        {{ error() }}
        <button class="btn btn-sm btn-outline-danger" (click)="load()">Reintentar</button>
      </div>
    }
    @if (vehicle(); as v) {
      <div class="page-heading">
        <div>
          <span class="eyebrow">FICHA DEL VEHÍCULO</span>
          <h1>{{ v.placa }}</h1>
          <p>{{ v.marca }} {{ v.modelo }} · {{ v.anio }}</p>
        </div>
        @if (auth.staff() && v.activo && v.cliente.activo) {
          <a
            class="btn btn-primary"
            routerLink="/ordenes/nueva"
            [queryParams]="{ vehiculoId: v.id }"
            >＋ Nueva orden</a
          >
        }
      </div>
      <div class="surface detail-card">
        <div class="facts-grid">
          <div>
            <span>Propietario</span><strong>{{ v.cliente.nombres }}</strong>
          </div>
          <div>
            <span>Kilometraje actual</span><strong>{{ v.kilometrajeActual | number }} km</strong>
          </div>
          @if (v.cliente.telefono) {
            <div>
              <span>Teléfono</span><strong>{{ v.cliente.telefono }}</strong>
            </div>
          }
          <div>
            <span>Registro</span
            ><strong>{{ v.activo ? 'Activo' : 'Inactivo · Historial conservado' }}</strong>
          </div>
        </div>
      </div>
      <section class="surface mt-4">
        <div class="section-heading padded">
          <div>
            <h2>Historial de servicios</h2>
            <p class="text-secondary mb-0">
              Las atenciones de este vehículo, de más reciente a más antigua.
            </p>
          </div>
        </div>
        @if (loading()) {
          <div class="loading-line" role="status">Consultando historial…</div>
        }
        @if (history(); as h) {
          <div class="table-responsive">
            <table class="table data-table">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Fecha de ingreso</th>
                  <th>Servicio</th>
                  <th>Costo estimado</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (o of h.content; track o.id) {
                  <tr>
                    <td>
                      <a class="table-link" [routerLink]="['/ordenes', o.id]">{{ o.codigo }}</a>
                    </td>
                    <td>{{ o.fechaIngreso | date: 'dd/MM/yyyy' : '-0500' }}</td>
                    <td>
                      {{ o.tipoServicio }}<small>{{ o.mecanico }}</small>
                    </td>
                    <td>
                      {{
                        o.costoEstimado === null
                          ? 'Por definir'
                          : (o.costoEstimado | currency: 'PEN' : 'S/ ' : '1.2-2')
                      }}
                    </td>
                    <td><app-status [estado]="o.estado" /></td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="empty-cell">
                      Este vehículo todavía no tiene servicios registrados.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <app-pager
            [total]="h.totalElements"
            [page]="h.page"
            [pages]="h.totalPages"
            [busy]="loading()"
            (change)="load($event)"
          />
        }
      </section>
    }
  `,
})
export class VehicleDetailComponent {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  id = Number(this.route.snapshot.paramMap.get('id'));
  vehicle = signal<Vehiculo | null>(null);
  history = signal<Pagina<Orden> | null>(null);
  loading = signal(false);
  error = signal('');
  constructor() {
    void this.load();
  }
  async load(page = 0) {
    this.loading.set(true);
    this.error.set('');
    try {
      const [v, h] = await Promise.all([
        this.api.vehiculo(this.id),
        this.api.historial(this.id, page),
      ]);
      this.vehicle.set(v);
      this.history.set(h);
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
}
