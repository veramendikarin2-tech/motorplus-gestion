import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { Catalogo, Vehiculo, Orden, errorMessage, todayLima } from '../core/models';
@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  template: `
    <a routerLink="/ordenes" class="back-link">Órdenes de servicio</a>
    <div class="page-heading">
      <div>
        <span class="eyebrow">UNA NUEVA ATENCIÓN</span>
        <h1>Nueva orden de servicio</h1>
        <p>Registra el ingreso del vehículo y asigna el trabajo.</p>
      </div>
      <span class="subtle-chip">Estado inicial: Pendiente</span>
    </div>
    @if (error()) {
      <div class="alert alert-danger" role="alert">{{ error() }}</div>
    }
    <div class="detail-layout">
      <section class="surface form-panel large-form">
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="section-title">
            <span class="step-badge">1</span>
            <h2>Vehículo y propietario</h2>
          </div>
          <label for="vehicleQuery">Buscar vehículo</label>
          <div class="input-group">
            <input
              id="vehicleQuery"
              class="form-control"
              [ngModel]="query"
              (ngModelChange)="query = $event"
              [ngModelOptions]="{ standalone: true }"
              placeholder="Escribe la placa o el nombre del cliente"
            /><button type="button" class="btn btn-outline-secondary" (click)="searchVehicles()">
              Buscar
            </button>
          </div>
          <label for="vehiculoId">Vehículo *</label
          ><select
            id="vehiculoId"
            class="form-select"
            formControlName="vehiculoId"
            (change)="selectVehicle()"
          >
            <option [ngValue]="0">Selecciona un vehículo</option>
            @for (v of vehicles(); track v.id) {
              <option [ngValue]="v.id">
                {{ v.placa }} · {{ v.marca }} {{ v.modelo }} · {{ v.cliente.nombres }}
              </option>
            }
          </select>
          <p class="field-help">
            Si no lo encuentras, <a routerLink="/vehiculos">registra primero el vehículo</a>. Puedes
            afinar la búsqueda por placa.
          </p>
          @if (selected(); as v) {
            <div class="vehicle-summary">
              <span class="vehicle-illustration">▱</span>
              <div>
                <strong>{{ v.placa }} · {{ v.marca }} {{ v.modelo }}</strong
                ><small
                  >{{ v.cliente.nombres }} · Último registro:
                  {{ v.kilometrajeActual | number }} km</small
                >
              </div>
            </div>
          }
          <div class="section-title">
            <span class="step-badge">2</span>
            <h2>Trabajo a realizar</h2>
          </div>
          <div class="row">
            <div class="col-md-6">
              <label for="tipoServicioId">Tipo de servicio *</label
              ><select id="tipoServicioId" class="form-select" formControlName="tipoServicioId">
                <option [ngValue]="0">Selecciona el servicio</option>
                @for (t of types(); track t.id) {
                  <option [ngValue]="t.id">{{ t.nombre }}</option>
                }
              </select>
            </div>
            <div class="col-md-6">
              <label for="mecanicoId">Mecánico asignado *</label
              ><select id="mecanicoId" class="form-select" formControlName="mecanicoId">
                <option [ngValue]="0">Selecciona el mecánico</option>
                @for (m of mechanics(); track m.id) {
                  <option [ngValue]="m.id">{{ m.nombre }}</option>
                }
              </select>
            </div>
          </div>
          <label for="descripcion">Descripción del problema *</label
          ><textarea
            id="descripcion"
            class="form-control"
            rows="4"
            formControlName="descripcion"
            minlength="10"
            maxlength="500"
            placeholder="Describe la falla o el mantenimiento solicitado…"
          ></textarea>
          <p class="field-help">
            De 10 a 500 caracteres. {{ form.controls.descripcion.value.length }} / 500
          </p>
          <div class="section-title">
            <span class="step-badge">3</span>
            <h2>Recepción y estimación</h2>
          </div>
          <div class="row">
            <div class="col-md-4">
              <label for="kilometraje">Kilometraje *</label
              ><input
                id="kilometraje"
                class="form-control"
                type="number"
                step="1"
                [min]="selected()?.kilometrajeActual || 0"
                formControlName="kilometraje"
              />
            </div>
            <div class="col-md-4">
              <label for="fechaEstimadaEntrega">Entrega estimada *</label
              ><input
                id="fechaEstimadaEntrega"
                class="form-control"
                type="date"
                [min]="today"
                formControlName="fechaEstimadaEntrega"
              />
            </div>
            <div class="col-md-4">
              <label for="costoEstimado">Costo estimado (S/)</label
              ><input
                id="costoEstimado"
                class="form-control"
                type="number"
                min="0"
                step="0.01"
                formControlName="costoEstimado"
                placeholder="Opcional"
              />
            </div>
          </div>
          @if (form.touched && form.invalid) {
            <p class="field-help error-text">
              Revisa los campos obligatorios, la descripción y los valores numéricos.
            </p>
          }
          <div class="form-actions">
            <a class="btn btn-light" routerLink="/ordenes">Cancelar</a
            ><button class="btn btn-primary" [disabled]="form.invalid || busy() || loading()">
              {{ busy() ? 'Registrando…' : 'Registrar orden' }}
            </button>
          </div>
        </form>
      </section>
      <aside class="order-help">
        <div class="help-mark">i</div>
        <h2>Un buen inicio hace la diferencia.</h2>
        <p>
          Verifica la placa, el kilometraje y la descripción con el cliente antes de registrar la
          orden.
        </p>
        <hr />
        <h3>¿Qué sucede después?</h3>
        <p>
          El mecánico verá el trabajo en su panel. Podrás seguir sus avances hasta confirmar la
          entrega.
        </p>
        <small>* Campos obligatorios</small>
      </aside>
    </div>
  `,
})
export class OrderFormComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  types = signal<Catalogo[]>([]);
  mechanics = signal<Catalogo[]>([]);
  vehicles = signal<Vehiculo[]>([]);
  selected = signal<Vehiculo | null>(null);
  error = signal('');
  busy = signal(false);
  loading = signal(true);
  query = '';
  today = todayLima();
  form = this.fb.group({
    vehiculoId: [0, [Validators.required, Validators.min(1)]],
    tipoServicioId: [0, [Validators.required, Validators.min(1)]],
    mecanicoId: [0, [Validators.required, Validators.min(1)]],
    kilometraje: [0, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
    descripcion: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(500),
    ]),
    fechaEstimadaEntrega: this.fb.nonNullable.control(this.today, [Validators.required]),
    costoEstimado: this.fb.control<number | null>(null, [Validators.min(0)]),
  });
  constructor() {
    void this.init();
  }
  async init() {
    try {
      const [types, mechanics, vehicles] = await Promise.all([
        this.api.tipos(),
        this.api.mecanicos(),
        this.api.vehiculos({ size: 100 }),
      ]);
      this.types.set(types);
      this.mechanics.set(mechanics);
      this.vehicles.set(vehicles.content);
      const id = Number(this.route.snapshot.queryParamMap.get('vehiculoId'));
      if (id) {
        const v = await this.api.vehiculo(id);
        if (!v.activo) throw { error: { mensaje: 'El vehículo está inactivo' } };
        if (!this.vehicles().some((x) => x.id === id)) this.vehicles.update((xs) => [v, ...xs]);
        this.form.patchValue({ vehiculoId: id });
        this.selectVehicle();
      }
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
  async searchVehicles() {
    try {
      this.vehicles.set((await this.api.vehiculos({ q: this.query, size: 100 })).content);
      const selected = this.selected();
      if (selected && !this.vehicles().some((v) => v.id === selected.id))
        this.vehicles.update((xs) => [selected, ...xs]);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
  selectVehicle() {
    const v = this.vehicles().find((x) => x.id === this.form.controls.vehiculoId.value) || null;
    this.selected.set(v);
    if (v) this.form.patchValue({ kilometraje: v.kilometrajeActual });
  }
  async save() {
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const order = await this.api.post<Orden>('/ordenes', this.form.getRawValue());
      await this.router.navigate(['/ordenes', order.id], { queryParams: { creada: '1' } });
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
