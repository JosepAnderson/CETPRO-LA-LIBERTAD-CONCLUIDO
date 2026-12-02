import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { ApiService } from './api.service';

export interface TurnoItem {
  id: number;
  nombre: string;
  horario: string;
  activo: boolean;
  descripcion?: string;
}

export interface PeriodoItem {
  id: number;
  codigo: string;
  nombre: string;
  fecha_inicio: string;
  fecha_cierre: string;
  plazo_dias_reserva: number;
  activo: boolean;
}

export interface CostoItem {
  id: number;
  concepto: string;
  costo_total: number;
  pago_parcial_permitido: boolean;
  porcentaje_parcial: number;
  monto_parcial: number;
  moneda: string;
  activo: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ConfiguracionApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiService);

  listarTurnos(): Observable<TurnoItem[]> {
    return this.http
      .get<TurnoItem[]>(`${this.api.baseUrl}/config/turnos`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  crearTurno(payload: { nombre: string; horario: string; activo?: boolean; descripcion?: string }): Observable<TurnoItem> {
    return this.http
      .post<TurnoItem>(`${this.api.baseUrl}/config/turnos`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  actualizarTurno(id: number, payload: { nombre?: string; horario?: string; activo?: boolean; descripcion?: string }): Observable<TurnoItem> {
    return this.http
      .put<TurnoItem>(`${this.api.baseUrl}/config/turnos/${id}`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  toggleTurno(id: number): Observable<any> {
    return this.http
      .patch<any>(`${this.api.baseUrl}/config/turnos/${id}/toggle`, {}, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  eliminarTurno(id: number): Observable<any> {
    return this.http
      .delete<any>(`${this.api.baseUrl}/config/turnos/${id}`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  listarPeriodos(): Observable<PeriodoItem[]> {
    return this.http
      .get<PeriodoItem[]>(`${this.api.baseUrl}/config/periodos`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  crearPeriodo(payload: { codigo: string; nombre: string; fecha_inicio: string; fecha_cierre: string; plazo_dias_reserva: number; activo: boolean }): Observable<PeriodoItem> {
    return this.http
      .post<PeriodoItem>(`${this.api.baseUrl}/config/periodos`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  actualizarPeriodo(id: number, payload: Partial<PeriodoItem>): Observable<PeriodoItem> {
    return this.http
      .put<PeriodoItem>(`${this.api.baseUrl}/config/periodos/${id}`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  togglePeriodo(id: number): Observable<any> {
    return this.http
      .patch<any>(`${this.api.baseUrl}/config/periodos/${id}/toggle`, {}, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  eliminarPeriodo(id: number): Observable<any> {
    return this.http
      .delete<any>(`${this.api.baseUrl}/config/periodos/${id}`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  obtenerCostos(): Observable<CostoItem> {
    return this.http
      .get<CostoItem>(`${this.api.baseUrl}/config/costos`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  actualizarCostos(payload: {
    costo_total: number;
    pago_parcial_permitido?: boolean;
    porcentaje_parcial?: number;
    monto_parcial?: number;
    aplicar_global?: boolean;
    plazo_dias_reserva?: number;
  }): Observable<CostoItem> {
    return this.http
      .put<CostoItem>(`${this.api.baseUrl}/config/costos`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  listarCarreras(): Observable<any[]> {
    return this.http
      .get<any[]>(`${this.api.baseUrl}/config/carreras`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  crearCarrera(payload: any): Observable<any> {
    return this.http
      .post<any>(`${this.api.baseUrl}/config/carreras`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  actualizarCarrera(id: string, payload: any): Observable<any> {
    return this.http
      .put<any>(`${this.api.baseUrl}/config/carreras/${encodeURIComponent(id)}`, payload, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  toggleCarrera(id: string): Observable<any> {
    return this.http
      .patch<any>(`${this.api.baseUrl}/config/carreras/${encodeURIComponent(id)}/toggle`, {}, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  toggleModulo(careerId: string, numero: number): Observable<any> {
    return this.http
      .patch<any>(`${this.api.baseUrl}/config/carreras/${encodeURIComponent(careerId)}/modulos/${numero}/toggle`, {}, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }

  eliminarCarrera(id: string): Observable<any> {
    return this.http
      .delete<any>(`${this.api.baseUrl}/config/carreras/${encodeURIComponent(id)}`, {
        headers: this.api.getHeaders(),
      })
      .pipe(catchError((err) => this.api.handleError(err)));
  }
}
