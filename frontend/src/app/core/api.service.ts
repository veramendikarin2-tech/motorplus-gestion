import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Cliente, Vehiculo, Orden, Pagina, Catalogo, Observacion, Estado } from './models';
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  // Ruta relativa: proxy en desarrollo y mismo origen en el despliegue.
  private base = '/api';
  get<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}) {
    let p = new HttpParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') p = p.set(k, v);
    return firstValueFrom(this.http.get<T>(this.base + path, { params: p }));
  }
  post<T>(path: string, body: unknown) {
    return firstValueFrom(this.http.post<T>(this.base + path, body));
  }
  put<T>(path: string, body: unknown) {
    return firstValueFrom(this.http.put<T>(this.base + path, body));
  }
  delete(path: string) {
    return firstValueFrom(this.http.delete<void>(this.base + path));
  }
  clientes(params: Record<string, string | number | boolean | undefined> = {}) {
    return this.get<Pagina<Cliente>>('/clientes', params);
  }
  cliente(id: number) {
    return this.get<Cliente>('/clientes/' + id);
  }
  vehiculos(params: Record<string, string | number | boolean | undefined> = {}) {
    return this.get<Pagina<Vehiculo>>('/vehiculos', params);
  }
  vehiculo(id: number) {
    return this.get<Vehiculo>('/vehiculos/' + id);
  }
  ordenes(params: Record<string, string | number | boolean | undefined> = {}) {
    return this.get<Pagina<Orden>>('/ordenes', params);
  }
  orden(id: number) {
    return this.get<Orden>('/ordenes/' + id);
  }
  historial(id: number, page = 0) {
    return this.get<Pagina<Orden>>(`/vehiculos/${id}/historial`, { page, size: 10 });
  }
  tipos() {
    return this.get<Catalogo[]>('/tipos-servicio');
  }
  mecanicos() {
    return this.get<Catalogo[]>('/mecanicos');
  }
  cambiarEstado(id: number, estado: Estado, version: number) {
    return firstValueFrom(
      this.http.patch<Orden>(`${this.base}/ordenes/${id}/estado`, { estado, version }),
    );
  }
  observar(id: number, texto: string) {
    return this.post<Observacion>(`/ordenes/${id}/observaciones`, { texto });
  }
}
