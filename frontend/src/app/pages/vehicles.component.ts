import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth';
import { Cliente, Vehiculo, Pagina, errorMessage } from '../core/models';
import { PagerComponent } from '../shared/pager.component';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, PagerComponent],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">CADA VEHÍCULO TIENE UNA HISTORIA</span>
        <h1>Vehículos e historial</h1>
        <p>Consulta las fichas y las atenciones anteriores.</p>
      </div>
      @if (auth.staff()) {
        <button class="btn btn-primary" (click)="open()">＋ Nuevo vehículo</button>
      }
    </div>
    @if (error()) {
      <div class="alert alert-danger" role="alert">{{ error() }}</div>
    }
    @if (success()) {
      <div class="alert alert-success" role="status">{{ success() }}</div>
    }
    <div [class]="editing() ? 'editor-layout' : ' '">
      <section class="surface">
        <div class="toolbar">
          <form class="search-form" (ngSubmit)="load(0)">
            <label for="buscarVehiculo" class="visually-hidden">Buscar vehículo</label
            ><span aria-hidden="true">⌕</span
            ><input
              id="buscarVehiculo"
              name="q"
              [(ngModel)]="q"
              placeholder="Placa o propietario"
            /><button class="btn btn-light btn-sm">Buscar</button>
          </form>
          <label class="check-label"
            ><input type="checkbox" [(ngModel)]="inactive" (change)="load(0)" /> Incluir
            inactivos</label
          >
          @if (clienteId) {
            <button class="btn btn-sm btn-light" (click)="clearOwner()">
              Quitar filtro de cliente
            </button>
          }
        </div>
        @if (busy()) {
          <div class="loading-line" role="status">Cargando vehículos…</div>
        }
        @if (data(); as d) {
          <div class="table-responsive">
            <table class="table data-table">
              <thead>
                <tr>
                  <th>Vehículo</th>
                  <th>Propietario</th>
                  <th>Kilometraje</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (v of d.content; track v.id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/vehiculos', v.id]" class="plate-link">{{ v.placa }}</a
                      ><small
                        >{{ v.marca }} {{ v.modelo }} · {{ v.anio }}
                        @if (!v.activo) {
                          · Inactivo
                        }
                      </small>
                    </td>
                    <td>{{ v.cliente.nombres }}</td>
                    <td>{{ v.kilometrajeActual | number }} km</td>
                    <td>
                      <div class="table-actions">
                        <a [routerLink]="['/vehiculos', v.id]" class="btn btn-sm btn-light"
                          >Ver historial</a
                        >
                        @if (auth.staff() && v.activo) {
                          <button class="btn btn-sm btn-light" (click)="open(v)">Editar</button
                          ><button
                            class="btn btn-sm btn-outline-danger"
                            (click)="deactivate(v)"
                            [disabled]="saving()"
                          >
                            Desactivar
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4" class="empty-cell">No se encontraron vehículos.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <app-pager
            [total]="d.totalElements"
            [page]="d.page"
            [pages]="d.totalPages"
            [busy]="busy()"
            (change)="load($event)"
          />
        }
      </section>
      @if (editing()) {
        <aside class="surface form-panel">
          <div class="form-panel-heading">
            <h2>{{ editingId() ? 'Editar vehículo' : 'Nuevo vehículo' }}</h2>
            <button class="icon-button" (click)="editing.set(false)" aria-label="Cerrar formulario">
              ×
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()">
            <label for="ownerQuery">Buscar propietario</label>
            <div class="input-group">
              <input
                id="ownerQuery"
                class="form-control"
                [ngModel]="ownerQuery"
                (ngModelChange)="ownerQuery = $event"
                [ngModelOptions]="{ standalone: true }"
                placeholder="Nombre o documento"
              /><button class="btn btn-outline-secondary" type="button" (click)="searchOwners()">
                Buscar
              </button>
            </div>
            <label for="clienteId">Cliente propietario *</label
            ><select id="clienteId" class="form-select" formControlName="clienteId">
              <option [ngValue]="0">Selecciona un cliente</option>
              @for (c of owners(); track c.id) {
                <option [ngValue]="c.id">{{ c.nombres }} · {{ c.documento }}</option>
              }
            </select>
            <p class="field-help">
              Busca por nombre o documento para encontrar al propietario.
              <a routerLink="/clientes">Registrar cliente</a>
            </p>
            <label for="placa">Placa *</label
            ><input
              id="placa"
              class="form-control uppercase"
              formControlName="placa"
              maxlength="7"
              placeholder="ABC-123"
            />
            <div class="row">
              <div class="col-sm-6">
                <label for="marca">Marca *</label
                ><input id="marca" class="form-control" formControlName="marca" maxlength="60" />
              </div>
              <div class="col-sm-6">
                <label for="modelo">Modelo *</label
                ><input id="modelo" class="form-control" formControlName="modelo" maxlength="60" />
              </div>
            </div>
            <div class="row">
              <div class="col-sm-6">
                <label for="anio">Año *</label
                ><input
                  id="anio"
                  class="form-control"
                  type="number"
                  formControlName="anio"
                  min="1950"
                  [max]="maxYear"
                />
              </div>
              <div class="col-sm-6">
                <label for="kilometraje">Kilometraje *</label
                ><input
                  id="kilometraje"
                  class="form-control"
                  type="number"
                  formControlName="kilometraje"
                  min="0"
                  step="1"
                />
              </div>
            </div>
            @if (form.touched && form.invalid) {
              <p class="error-text field-help">
                Completa los campos obligatorios. Usa placa ABC-123 y kilometraje entero no
                negativo.
              </p>
            }
            <div class="form-actions">
              <button type="button" class="btn btn-light" (click)="editing.set(false)">
                Cancelar</button
              ><button class="btn btn-primary" [disabled]="form.invalid || saving()">
                {{ saving() ? 'Guardando…' : 'Guardar vehículo' }}
              </button>
            </div>
          </form>
        </aside>
      }
    </div>
  `,
})
export class VehiclesComponent {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  data = signal<Pagina<Vehiculo> | null>(null);
  owners = signal<Cliente[]>([]);
  busy = signal(false);
  saving = signal(false);
  error = signal('');
  success = signal('');
  editing = signal(false);
  editingId = signal<number | null>(null);
  q = '';
  ownerQuery = '';
  inactive = false;
  clienteId = Number(this.route.snapshot.queryParamMap.get('clienteId')) || undefined;
  private page = 0;
  maxYear = new Date().getFullYear() + 1;
  form = this.fb.nonNullable.group({
    clienteId: [0, [Validators.min(1)]],
    placa: ['', [Validators.required, Validators.pattern(/^[a-zA-Z]{3}-[0-9]{3}$/)]],
    marca: ['', [Validators.required, Validators.maxLength(60)]],
    modelo: ['', [Validators.required, Validators.maxLength(60)]],
    anio: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(1950), Validators.max(this.maxYear)],
    ],
    kilometraje: [0, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
  });
  constructor() {
    this.form.controls.placa.setValidators([
      Validators.required,
      Validators.pattern(/^[a-zA-Z]{3}-[0-9]{3}$/),
    ]);
    this.form.controls.placa.updateValueAndValidity();
    void this.load();
  }
  async load(page = 0) {
    this.page = page;
    this.busy.set(true);
    this.error.set('');
    try {
      this.data.set(
        await this.api.vehiculos({
          q: this.q,
          clienteId: this.clienteId,
          page,
          size: 10,
          incluirInactivos: this.inactive,
        }),
      );
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
  clearOwner() {
    this.clienteId = undefined;
    void this.load();
  }
  async searchOwners() {
    try {
      this.owners.set((await this.api.clientes({ q: this.ownerQuery, size: 100 })).content);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
  async open(v?: Vehiculo) {
    this.editingId.set(v?.id ?? null);
    this.form.reset({
      clienteId: v?.cliente.id ?? this.clienteId ?? 0,
      placa: v?.placa ?? '',
      marca: v?.marca ?? '',
      modelo: v?.modelo ?? '',
      anio: v?.anio ?? new Date().getFullYear(),
      kilometraje: v?.kilometrajeActual ?? 0,
    });
    this.ownerQuery = v?.cliente.documento ?? '';
    this.editing.set(true);
    this.error.set('');
    this.success.set('');
    await this.searchOwners();
    if (v && !this.owners().some((c) => c.id === v.cliente.id))
      this.owners.update((cs) => [v.cliente, ...cs]);
    if (this.clienteId && !v) {
      try {
        const c = await this.api.cliente(this.clienteId);
        if (!this.owners().some((x) => x.id === c.id)) this.owners.update((xs) => [c, ...xs]);
      } catch (e) {
        this.error.set(errorMessage(e));
      }
    }
  }
  async save() {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    try {
      const id = this.editingId();
      const dto = {
        ...this.form.getRawValue(),
        placa: this.form.controls.placa.value.toUpperCase(),
      };
      if (id) await this.api.put('/vehiculos/' + id, dto);
      else await this.api.post('/vehiculos', dto);
      this.editing.set(false);
      await this.load(this.page);
      this.success.set('Vehículo guardado correctamente.');
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
  async deactivate(v: Vehiculo) {
    if (!confirm('¿Desactivar el vehículo ' + v.placa + '? Se conservará el historial.')) return;
    this.saving.set(true);
    try {
      await this.api.delete('/vehiculos/' + v.id);
      await this.load(this.page);
      this.success.set('Vehículo desactivado.');
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
}
