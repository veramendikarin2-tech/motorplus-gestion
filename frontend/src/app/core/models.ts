export type Rol = 'RECEPCIONISTA' | 'MECANICO' | 'ADMINISTRADOR';
export type Estado = 'PENDIENTE' | 'EN_REPARACION' | 'LISTO_PARA_ENTREGA' | 'ENTREGADO';
export interface Session {
  token: string;
  usuario: string;
  nombre: string;
  rol: Rol;
  expiresAt: string;
}
export interface Cliente {
  id: number;
  nombres: string;
  documento: string | null;
  telefono: string | null;
  correo: string | null;
  activo: boolean;
}
export interface Vehiculo {
  id: number;
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  kilometrajeActual: number;
  activo: boolean;
  cliente: Cliente;
}
export interface Catalogo {
  id: number;
  nombre: string;
}
export interface Observacion {
  id: number;
  texto: string;
  fecha: string;
  autor: string;
}
export interface Orden {
  id: number;
  codigo: string;
  vehiculoId: number;
  placa: string;
  marca: string;
  modelo: string;
  clienteId: number;
  cliente: string;
  mecanicoId: number;
  mecanico: string;
  tipoServicioId: number;
  tipoServicio: string;
  kilometraje: number;
  descripcion: string;
  costoEstimado: number | null;
  fechaIngreso: string;
  fechaEstimadaEntrega: string;
  fechaEntrega: string | null;
  estado: Estado;
  version: number;
  observaciones: Observacion[];
}
export interface Pagina<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
export const ESTADOS: Estado[] = ['PENDIENTE', 'EN_REPARACION', 'LISTO_PARA_ENTREGA', 'ENTREGADO'];
export const LABELS: Record<Estado, string> = {
  PENDIENTE: 'Pendiente',
  EN_REPARACION: 'En reparación',
  LISTO_PARA_ENTREGA: 'Listo para entrega',
  ENTREGADO: 'Entregado',
};
export const ROLES: Record<Rol, string> = {
  RECEPCIONISTA: 'Recepción',
  MECANICO: 'Mecánico',
  ADMINISTRADOR: 'Administración',
};
export function errorMessage(error: unknown): string {
  const e = error as {
    status?: number;
    error?: { mensaje?: string; detalles?: Record<string, string> };
  };
  if (e.status === 0)
    return 'No pudimos conectar con el servidor. Compruebe la conexión e intente de nuevo.';
  const details = e.error?.detalles
    ? Object.entries(e.error.detalles)
        .map(([field, message]) => `${field}: ${message}`)
        .join('. ')
    : '';
  return [e.error?.mensaje || 'No se pudo completar la operación. Intente de nuevo.', details]
    .filter(Boolean)
    .join('. ');
}
export function todayLima(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  return ['year', 'month', 'day'].map((t) => parts.find((p) => p.type === t)!.value).join('-');
}
