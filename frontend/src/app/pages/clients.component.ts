import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { Cliente, Pagina, errorMessage } from '../core/models';
import { PagerComponent } from '../shared/pager.component';
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, PagerComponent],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">PERSONAS QUE CONFÍAN EN EL TALLER</span>
        <h1>Clientes</h1>
        <p>La información de tus clientes, siempre a mano.</p>
      </div>
      <button class="btn btn-primary" (click)="open()">＋ Nuevo cliente</button>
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
            <label for="buscarCliente" class="visually-hidden">Buscar cliente</label
            ><span aria-hidden="true">⌕</span
            ><input
              id="buscarCliente"
              name="q"
              [(ngModel)]="q"
              placeholder="Nombre o documento"
            /><button class="btn btn-light btn-sm">Buscar</button>
          </form>
          <label class="check-label"
            ><input type="checkbox" [(ngModel)]="inactive" (change)="load(0)" /> Incluir
            inactivos</label
          >
        </div>
        @if (busy()) {
          <div class="loading-line" role="status">Cargando clientes…</div>
        }
        @if (data(); as d) {
          <div class="table-responsive">
            <table class="table data-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Documento</th>
                  <th>Contacto</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (c of d.content; track c.id) {
                  <tr>
                    <td>
                      <strong>{{ c.nombres }}</strong>
                      @if (!c.activo) {
                        <small>Inactivo</small>
                      }
                    </td>
                    <td>{{ c.documento }}</td>
                    <td>
                      {{ c.telefono }}<small>{{ c.correo || 'Sin correo' }}</small>
                    </td>
                    <td>
                      <div class="table-actions">
                        <a
                          class="btn btn-sm btn-light"
                          routerLink="/vehiculos"
                          [queryParams]="{ clienteId: c.id }"
                          >Vehículos</a
                        >
                        @if (c.activo) {
                          <button class="btn btn-sm btn-light" (click)="open(c)">Editar</button
                          ><button
                            class="btn btn-sm btn-outline-danger"
                            (click)="deactivate(c)"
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
                    <td colspan="4" class="empty-cell">No se encontraron clientes.</td>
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
            <h2>{{ editingId() ? 'Editar cliente' : 'Nuevo cliente' }}</h2>
            <button class="icon-button" (click)="editing.set(false)" aria-label="Cerrar formulario">
              ×
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()">
            <label for="nombres">Nombres y apellidos *</label
            ><input
              id="nombres"
              class="form-control"
              formControlName="nombres"
              maxlength="120"
              autocomplete="name"
            /><label for="documento">Documento *</label
            ><input
              id="documento"
              class="form-control"
              formControlName="documento"
              maxlength="20"
            />
            <p class="field-help">De 8 a 20 letras, números o guiones.</p>
            <label for="telefono">Teléfono *</label
            ><input
              id="telefono"
              class="form-control"
              formControlName="telefono"
              autocomplete="tel"
            /><label for="correo">Correo electrónico</label
            ><input
              id="correo"
              class="form-control"
              type="email"
              formControlName="correo"
              autocomplete="email"
            />
            @if (form.touched && form.invalid) {
              <p class="error-text field-help">
                Revisa los campos obligatorios y los formatos de documento, teléfono y correo.
              </p>
            }
            <div class="form-actions">
              <button type="button" class="btn btn-light" (click)="editing.set(false)">
                Cancelar</button
              ><button class="btn btn-primary" [disabled]="form.invalid || saving()">
                {{ saving() ? 'Guardando…' : 'Guardar cliente' }}
              </button>
            </div>
          </form>
        </aside>
      }
    </div>
  `,
})
export class ClientsComponent {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  data = signal<Pagina<Cliente> | null>(null);
  busy = signal(false);
  saving = signal(false);
  error = signal('');
  success = signal('');
  editing = signal(false);
  editingId = signal<number | null>(null);
  q = '';
  inactive = false;
  private page = 0;
  form = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, Validators.maxLength(120)]],
    documento: ['', [Validators.required, Validators.pattern('[A-Za-z0-9-]{8,20}')]],
    telefono: ['', [Validators.required, Validators.pattern('[+0-9 ()-]{7,20}')]],
    correo: ['', [Validators.email, Validators.maxLength(150)]],
  });
  constructor() {
    void this.load();
  }
  async load(page = 0) {
    this.page = page;
    this.busy.set(true);
    this.error.set('');
    try {
      this.data.set(
        await this.api.clientes({ q: this.q, page, size: 10, incluirInactivos: this.inactive }),
      );
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
  open(c?: Cliente) {
    this.editingId.set(c?.id ?? null);
    this.form.reset({
      nombres: c?.nombres ?? '',
      documento: c?.documento ?? '',
      telefono: c?.telefono ?? '',
      correo: c?.correo ?? '',
    });
    this.editing.set(true);
    this.success.set('');
    this.error.set('');
  }
  async save() {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    try {
      const id = this.editingId();
      if (id) await this.api.put('/clientes/' + id, this.form.getRawValue());
      else await this.api.post('/clientes', this.form.getRawValue());
      this.editing.set(false);
      await this.load(this.page);
      this.success.set('Cliente guardado correctamente.');
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
  async deactivate(c: Cliente) {
    if (!confirm('¿Desactivar a ' + c.nombres + '? Su historial se conservará.')) return;
    this.saving.set(true);
    try {
      await this.api.delete('/clientes/' + c.id);
      await this.load(this.page);
      this.success.set('Cliente desactivado.');
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }
}
