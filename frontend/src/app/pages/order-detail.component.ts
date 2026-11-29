import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth';
import { Orden, Estado, ESTADOS, LABELS, errorMessage } from '../core/models';
import { StatusComponent } from '../shared/status.component';
@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, StatusComponent],
  template: `
    <a routerLink="/ordenes" class="back-link">Órdenes de servicio</a>
    @if (error()) {
      <div class="alert alert-danger" role="alert">
        {{ error() }}
        <button class="btn btn-sm btn-outline-danger" (click)="load()">Actualizar orden</button>
      </div>
    }
    @if (message()) {
      <div class="alert alert-success" role="status">{{ message() }}</div>
    }
    @if (loading()) {
      <div class="loading-line" role="status">Cargando orden…</div>
    }
    @if (order(); as o) {
      <div class="page-heading">
        <div>
          <span class="eyebrow">DETALLE DE ATENCIÓN</span>
          <h1>{{ o.codigo }}</h1>
          <p>
            {{ o.tipoServicio }} · Ingresó el
            {{ o.fechaIngreso | date: 'dd/MM/yyyy, HH:mm' : '-0500' }}
          </p>
        </div>
        <app-status [estado]="o.estado" />
      </div>
      <div class="order-progress">
        @for (s of states; track s; let i = $index) {
          <div [class.done]="index(o.estado) >= i" [class.current]="o.estado === s">
            <span>{{ index(o.estado) > i ? '✓' : i + 1 }}</span
            ><strong>{{ labels[s] }}</strong>
          </div>
        }
      </div>
      <div class="detail-layout">
        <div>
          <section class="surface detail-card">
            <div class="detail-heading">
              <span class="vehicle-illustration">▱</span>
              <div>
                <h2>{{ o.placa }}</h2>
                <p>{{ o.marca }} {{ o.modelo }}</p>
              </div>
              <a [routerLink]="['/vehiculos', o.vehiculoId]" class="btn btn-light btn-sm ms-auto"
                >Ver historial</a
              >
            </div>
            <div class="facts-grid">
              <div>
                <span>Propietario</span><strong>{{ o.cliente }}</strong>
              </div>
              <div>
                <span>Kilometraje al ingresar</span><strong>{{ o.kilometraje | number }} km</strong>
              </div>
              <div>
                <span>Mecánico asignado</span><strong>{{ o.mecanico }}</strong>
              </div>
              <div>
                <span>Servicio</span><strong>{{ o.tipoServicio }}</strong>
              </div>
            </div>
            <div class="description-block">
              <h3>Descripción del problema</h3>
              <p>{{ o.descripcion }}</p>
            </div>
          </section>
          <section class="surface detail-card mt-4">
            <div class="section-heading">
              <h2>Observaciones del trabajo</h2>
              <span class="subtle-chip">{{ o.observaciones.length }}</span>
            </div>
            <div class="timeline">
              @for (ob of o.observaciones; track ob.id) {
                <article class="timeline-item">
                  <span class="timeline-dot"></span>
                  <div>
                    <strong>{{ ob.autor }}</strong
                    ><small>{{ ob.fecha | date: 'dd/MM/yyyy, HH:mm' : '-0500' }}</small>
                    <p>{{ ob.texto }}</p>
                  </div>
                </article>
              } @empty {
                <p class="text-secondary">Aún no hay observaciones registradas.</p>
              }
            </div>
            @if (o.estado !== 'ENTREGADO') {
              <form [formGroup]="form" (ngSubmit)="observe()">
                <label for="observacion">Agregar observación</label
                ><textarea
                  id="observacion"
                  class="form-control"
                  rows="3"
                  formControlName="texto"
                  maxlength="500"
                  placeholder="Describe los avances o hallazgos del trabajo…"
                ></textarea>
                <div class="d-flex align-items-center justify-content-between mt-3">
                  <small class="text-secondary">{{ form.controls.texto.value.length }} / 500</small
                  ><button class="btn btn-outline-primary" [disabled]="form.invalid || saving()">
                    {{ saving() ? 'Guardando…' : 'Agregar observación' }}
                  </button>
                </div>
              </form>
            } @else {
              <div class="info-strip">
                Esta atención fue entregada. El historial se conserva en modo de consulta.
              </div>
            }
          </section>
        </div>
        <aside>
          <section class="surface detail-card">
            <span class="eyebrow">RESUMEN DEL SERVICIO</span>
            <div class="cost-block">
              <span>Costo estimado</span
              ><strong>{{
                o.costoEstimado === null
                  ? 'Por definir'
                  : (o.costoEstimado | currency: 'PEN' : 'S/ ' : '1.2-2')
              }}</strong>
            </div>
            <dl class="summary-list">
              <dt>Entrega estimada</dt>
              <dd>{{ o.fechaEstimadaEntrega | date: 'dd/MM/yyyy' }}</dd>
              @if (o.fechaEntrega) {
                <dt>Entregado</dt>
                <dd>{{ o.fechaEntrega | date: 'dd/MM/yyyy, HH:mm' : '-0500' }}</dd>
              }
            </dl>
            @if (nextState(o); as next) {
              <button class="btn btn-primary w-100" (click)="advance(next)" [disabled]="saving()">
                {{ actionLabel(next) }}
              </button>
            } @else if (o.estado === 'LISTO_PARA_ENTREGA') {
              <div class="info-strip">Recepción confirmará la entrega al cliente.</div>
            }
            <p class="field-help mt-3">Los cambios de estado se guardan para todo el equipo.</p>
          </section>
          <div class="aside-note">
            La estimación no constituye una factura ni un registro de pago.
          </div>
        </aside>
      </div>
    }
  `,
})
export class OrderDetailComponent {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  id = Number(this.route.snapshot.paramMap.get('id'));
  order = signal<Orden | null>(null);
  loading = signal(false);
  saving = signal(false);
  error = signal('');
  message = signal(
    this.route.snapshot.queryParamMap.has('creada') ? 'Orden registrada correctamente.' : '',
  );
  states = ESTADOS;
  labels = LABELS;
  form = this.fb.nonNullable.group({
    texto: ['', [Validators.required, Validators.maxLength(500), Validators.pattern(/\S/)]],
  });
  constructor() {
    void this.load();
  }
  async load() {
    this.loading.set(true);
    this.error.set('');
    try {
      this.order.set(await this.api.orden(this.id));
    } catch (e) {
      this.order.set(null);
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
  index(s: Estado) {
    return this.states.indexOf(s);
  }
  nextState(o: Orden): Estado | null {
    const next = this.states[this.index(o.estado) + 1];
    if (!next || (!this.auth.staff() && next === 'ENTREGADO')) return null;
    return next;
  }
  actionLabel(s: Estado) {
    return s === 'EN_REPARACION'
      ? 'Iniciar reparación'
      : s === 'LISTO_PARA_ENTREGA'
        ? 'Marcar listo para entrega'
        : 'Confirmar entrega';
  }
  async advance(next: Estado) {
    const o = this.order();
    if (!o || this.saving()) return;
    if (
      next === 'ENTREGADO' &&
      !confirm(
        '¿Confirmar la entrega del vehículo ' + o.placa + '? La orden quedará en modo de consulta.',
      )
    )
      return;
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    try {
      this.order.set(await this.api.cambiarEstado(o.id, next, o.version));
      this.message.set('Estado actualizado correctamente.');
    } catch (e) {
      if ((e as { status: number }).status === 409) await this.load();
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
  async observe() {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    try {
      await this.api.observar(this.id, this.form.getRawValue().texto);
      this.form.reset();
      await this.load();
      this.message.set('Observación agregada.');
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
}
