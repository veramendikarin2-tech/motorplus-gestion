import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../core/auth';
import { errorMessage } from '../core/models';
@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-layout">
      <section class="login-story">
        <a class="brand" href="/"
          ><span class="brand-icon">M<span>+</span></span
          ><span
            >Motor<span class="brand-plus">Plus</span><small>GESTIÓN DEL TALLER</small></span
          ></a
        >
        <div class="story-content">
          <span class="eyebrow light">UN TALLER MEJOR CONECTADO</span>
          <h1>Cada vehículo.<br />Cada servicio.<br /><span>Todo en orden.</span></h1>
          <p>
            Del ingreso a la entrega, acompaña cada trabajo con la información que tu equipo
            necesita.
          </p>
          <div class="story-steps">
            <div><span>01</span> Registra y asigna</div>
            <div><span>02</span> Sigue cada avance</div>
            <div><span>03</span> Conserva el historial</div>
          </div>
        </div>
        <div class="story-footer">Taller MotorPlus <span>Lima, Perú</span></div>
      </section>
      <section class="login-panel">
        <div class="login-card">
          <span class="eyebrow">BIENVENIDO A MOTORPLUS</span>
          <h2>Accede a tu taller</h2>
          <p class="text-secondary">Ingresa con tu cuenta para continuar.</p>
          @if (expired) {
            <div class="alert alert-warning" role="status">
              Tu sesión venció. Ingresa nuevamente para continuar.
            </div>
          }
          @if (error()) {
            <div class="alert alert-danger" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <label for="usuario">Usuario</label
            ><input
              id="usuario"
              class="form-control"
              formControlName="usuario"
              autocomplete="username"
              placeholder="Ej. recepcion01"
              [attr.aria-invalid]="form.controls.usuario.touched && form.controls.usuario.invalid"
            /><label for="contrasena">Contraseña</label
            ><input
              id="contrasena"
              class="form-control"
              type="password"
              formControlName="contrasena"
              autocomplete="current-password"
              placeholder="Tu contraseña"
              [attr.aria-invalid]="
                form.controls.contrasena.touched && form.controls.contrasena.invalid
              "
            />
            @if (form.touched && form.invalid) {
              <p class="field-help error-text">
                Completa el usuario y una contraseña de al menos 8 caracteres.
              </p>
            }
            <button
              class="btn btn-primary login-submit"
              type="submit"
              [disabled]="busy() || form.invalid"
            >
              {{ busy() ? 'Ingresando…' : 'Ingresar al taller' }}
            </button>
          </form>
          <div class="login-note">
            <span class="tiny-square"></span> Acceso exclusivo para el equipo del taller.
          </div>
        </div>
        <div class="login-footnote">Órdenes de servicio · Vehículos · Historial</div>
      </section>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, Validators.maxLength(60)]],
    contrasena: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
  });
  busy = signal(false);
  error = signal('');
  expired = this.route.snapshot.queryParamMap.get('sesion') === 'vencida';
  async submit() {
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const v = this.form.getRawValue();
      await this.auth.login(v.usuario, v.contrasena);
      await this.router.navigate(['/ordenes']);
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
