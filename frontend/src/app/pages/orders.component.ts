import { Component, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth';
import { Orden, Pagina, Estado, ESTADOS, LABELS, errorMessage, todayLima } from '../core/models';
import { StatusComponent } from '../shared/status.component';
import { PagerComponent } from '../shared/pager.component';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusComponent, PagerComponent],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">OPERACIÓN DEL TALLER</span>
        <h1>Órdenes de servicio</h1>
        <p>
          {{
            auth.staff()
              ? 'Organiza los trabajos y acompaña cada vehículo hasta su entrega.'
              : 'Tus trabajos asignados, con toda la información para avanzar.'
          }}
        </p>
      </div>
      @if (auth.staff()) {
        <a class="btn btn-primary" routerLink="/ordenes/nueva"
          ><span aria-hidden="true">＋</span> Nueva orden</a
        >
      }
    </div>
    <div class="metrics">
      @for (s of states; track s) {
        <button class="metric" [class.selected]="filter === s" (click)="setFilter(s)">
          <span [class]="'metric-line line-' + s"></span><span>{{ labels[s] }}</span
          ><strong>{{ counts()[s] ?? '—' }}</strong
          ><small>{{ s === 'ENTREGADO' ? 'Atenciones finalizadas' : 'Órdenes registradas' }}</small>
        </button>
      }
    </div>
    <section class="surface">
      <div class="toolbar">
        <form class="search-form" (ngSubmit)="search()">
          <label class="visually-hidden" for="buscarOrden">Buscar orden</label
          ><span aria-hidden="true">⌕</span
          ><input
            id="buscarOrden"
            name="q"
            [(ngModel)]="q"
            placeholder="Buscar por placa, cliente o N.º de orden"
          /><button class="btn btn-light btn-sm" type="submit">Buscar</button>
        </form>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn btn-light btn-sm" (click)="load()" [disabled]="busy()">
            Actualizar</button
          ><label class="visually-hidden" for="estadoFiltro">Estado</label
          ><select
            id="estadoFiltro"
            class="form-select compact-select"
            [ngModel]="filter"
            (ngModelChange)="setFilter($event)"
          >
            <option value="ACTIVAS">En curso</option>
            <option value="TODAS">Todas</option>
            @for (s of states; track s) {
              <option [value]="s">{{ labels[s] }}</option>
            }
          </select>
          <div class="view-switch" aria-label="Vista de órdenes">
            <button
              [class.active]="view() === 'board'"
              (click)="view.set('board')"
              aria-label="Vista tablero"
            >
              ▦</button
            ><button
              [class.active]="view() === 'list'"
              (click)="view.set('list')"
              aria-label="Vista lista"
            >
              ☷
            </button>
          </div>
        </div>
      </div>
      @if (error()) {
        <div class="alert alert-danger m-3" role="alert">
          {{ error() }}
          <button class="btn btn-sm btn-outline-danger" (click)="load()">Reintentar</button>
        </div>
      }
      @if (busy() && !data()) {
        <div class="empty-state" role="status">
          <span class="spinner-border spinner-border-sm"></span> Cargando órdenes…
        </div>
      }
      @if (data(); as result) {
        @if (result.content.length === 0) {
          <div class="empty-state">
            <div class="empty-icon">▦</div>
            <h2>No hay órdenes para mostrar</h2>
            <p>Prueba con otra búsqueda o registra una nueva atención.</p>
            @if (auth.staff()) {
              <a routerLink="/ordenes/nueva" class="btn btn-primary">Crear una orden</a>
            }
          </div>
        } @else if (view() === 'board' && filter !== 'ENTREGADO' && filter !== 'TODAS') {
          <div class="order-board">
            @for (state of activeStates; track state) {
              <div class="board-column">
                <div class="column-heading">
                  <span>{{ labels[state] }}</span
                  ><span class="count-chip">{{ group(state).length }}</span>
                </div>
                @for (o of group(state); track o.id) {
                  <a class="order-card" [routerLink]="['/ordenes', o.id]"
                    ><div class="order-card-top">
                      <span class="order-code">{{ o.codigo }}</span>
                      @if (late(o)) {
                        <span class="late-label">Fecha vencida</span>
                      }
                      <span class="card-menu" aria-hidden="true">···</span>
                    </div>
                    <div class="plate">
                      {{ o.placa }}<span>{{ o.marca }} {{ o.modelo }}</span>
                    </div>
                    <h3>{{ o.tipoServicio }}</h3>
                    <p>{{ o.descripcion }}</p>
                    <div class="order-card-person">
                      <span class="mini-avatar">{{ o.mecanico.charAt(0) }}</span
                      >{{ o.mecanico }}
                    </div>
                    <div class="order-card-footer">
                      <span>{{ o.cliente }}</span
                      ><span>{{ o.fechaEstimadaEntrega | date: 'dd MMM' : '' : 'es-PE' }}</span>
                    </div></a
                  >
                } @empty {
                  <div class="column-empty">Sin órdenes en esta página</div>
                }
              </div>
            }
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table data-table">
              <thead>
                <tr>
                  <th>Orden / Vehículo</th>
                  <th>Servicio / Cliente</th>
                  <th>Mecánico</th>
                  <th>Entrega prevista</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (o of result.content; track o.id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/ordenes', o.id]" class="table-link">{{ o.codigo }}</a
                      ><small>{{ o.placa }} · {{ o.marca }}</small>
                    </td>
                    <td>
                      {{ o.tipoServicio }}<small>{{ o.cliente }}</small>
                    </td>
                    <td>{{ o.mecanico }}</td>
                    <td>{{ o.fechaEstimadaEntrega | date: 'dd/MM/yyyy' }}</td>
                    <td><app-status [estado]="o.estado" /></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        <app-pager
          [total]="result.totalElements"
          [page]="result.page"
          [pages]="result.totalPages"
          [busy]="busy()"
          (change)="changePage($event)"
        />
      }
    </section>
    <div class="section-footnote">
      La información se actualiza automáticamente mientras esta vista está abierta.
    </div>
  `,
})
export class OrdersComponent implements OnDestroy {
  api = inject(ApiService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  states = ESTADOS;
  activeStates = ESTADOS.slice(0, 3);
  labels = LABELS;
  q = '';
  filter = 'ACTIVAS';
  page = 0;
  data = signal<Pagina<Orden> | null>(null);
  busy = signal(false);
  error = signal('');
  counts = signal<Partial<Record<Estado, number>>>({});
  view = signal<'board' | 'list'>('board');
  private epoch = 0;
  private subscription = this.route.queryParamMap.subscribe((p) => {
    this.q = p.get('q') || '';
    this.filter = p.get('estado') || 'ACTIVAS';
    this.page = Math.max(0, Number(p.get('page')) || 0);
    void this.load();
  });
  private timer = setInterval(() => {
    if (document.visibilityState === 'visible' && !this.busy()) void this.load();
  }, 30000);
  async load() {
    const epoch = ++this.epoch;
    this.busy.set(true);
    this.error.set('');
    try {
      const [data, ...counts] = await Promise.all([
        this.api.ordenes({
          q: this.q,
          estado: this.states.includes(this.filter as Estado) ? this.filter : undefined,
          soloActivas: this.filter === 'ACTIVAS',
          page: this.page,
          size: 12,
        }),
        ...this.states.map((s) => this.api.ordenes({ q: this.q, estado: s, size: 1 })),
      ]);
      if (epoch !== this.epoch) return;
      this.data.set(data);
      this.counts.set(Object.fromEntries(this.states.map((s, i) => [s, counts[i].totalElements])));
    } catch (e) {
      if (epoch === this.epoch) this.error.set(errorMessage(e));
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }
  group(s: Estado) {
    return this.data()?.content.filter((o) => o.estado === s) || [];
  }
  late(o: Orden) {
    return o.estado !== 'ENTREGADO' && o.fechaEstimadaEntrega < todayLima();
  }
  search() {
    this.navigate(0);
  }
  setFilter(s: string) {
    this.filter = s;
    this.navigate(0);
  }
  changePage(p: number) {
    this.navigate(p);
  }
  private navigate(page: number) {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: this.q || null, estado: this.filter, page },
    });
  }
  ngOnDestroy() {
    clearInterval(this.timer);
    this.subscription.unsubscribe();
    this.epoch++;
  }
}
