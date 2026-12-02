import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatriculaService } from '../../dashboard-secretariado/dashboard-secretariado';
import { persistConfigStorage } from '../periodos-matricula/periodos-matricula';

export interface TurnoConfig {
  id: string;
  nombre: string;
  horario: string;
  modalidad: string;
  cupoMaximo: number;
  activo: boolean;
}

export const DEFAULT_TURNOS_CONFIG: TurnoConfig[] = [
  {
    id: 'turno-manana',
    nombre: 'Mañana',
    horario: '08:00 am - 12:30 pm',
    modalidad: 'Lunes a Viernes • Presencial',
    cupoMaximo: 25,
    activo: true,
  },
  {
    id: 'turno-tarde',
    nombre: 'Tarde',
    horario: '02:00 pm - 06:30 pm',
    modalidad: 'Lunes a Viernes • Presencial',
    cupoMaximo: 25,
    activo: true,
  },
  {
    id: 'turno-noche',
    nombre: 'Noche',
    horario: '06:30 pm - 09:45 pm',
    modalidad: 'Lunes a Viernes • Presencial',
    cupoMaximo: 25,
    activo: true,
  },
];

export function loadInitialTurnosStorage(): TurnoConfig[] {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('cetpro_config_turnos_2026');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
  }
  return DEFAULT_TURNOS_CONFIG;
}

export function actualizarListaTurnos(list: TurnoConfig[], turno: TurnoConfig): TurnoConfig[] {
  const exists = list.some((t) => t.id === turno.id);
  const next = exists
    ? list.map((t) => (t.id === turno.id ? { ...turno } : t))
    : [...list, { ...turno }];
  persistConfigStorage('cetpro_config_turnos_2026', next);
  return next;
}

export function alternarTurnoActivoEnLista(list: TurnoConfig[], id: string): TurnoConfig[] {
  const next = list.map((t) => (t.id === id ? { ...t, activo: !t.activo } : t));
  persistConfigStorage('cetpro_config_turnos_2026', next);
  return next;
}

export function eliminarTurnoDeLista(list: TurnoConfig[], id: string): TurnoConfig[] {
  const next = list.filter((t) => t.id !== id);
  persistConfigStorage('cetpro_config_turnos_2026', next);
  return next;
}

@Component({
  selector: 'app-turnos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './turnos.html',
  styleUrl: './turnos.css',
})
export class TurnosComponent {
  readonly svc = inject(MatriculaService);

  readonly showTurnoModal = signal<boolean>(false);
  readonly isEditingTurno = signal<boolean>(false);
  readonly turnoForm = signal<TurnoConfig>({
    id: '',
    nombre: 'Mañana',
    horario: '08:00 am - 12:30 pm',
    modalidad: 'Lunes a Viernes • Presencial',
    cupoMaximo: 25,
    activo: true,
  });

  openNewTurnoModal(): void {
    this.isEditingTurno.set(false);
    this.turnoForm.set({
      id: `turno-${Date.now()}`,
      nombre: '',
      horario: '06:30 pm - 09:30 pm',
      modalidad: 'Lunes a Viernes • Presencial',
      cupoMaximo: 25,
      activo: true,
    });
    this.showTurnoModal.set(true);
  }

  openEditTurnoModal(t: TurnoConfig): void {
    this.isEditingTurno.set(true);
    this.turnoForm.set({ ...t });
    this.showTurnoModal.set(true);
  }

  updateTurnoField(field: keyof TurnoConfig, value: any): void {
    this.turnoForm.update((prev) => ({ ...prev, [field]: value }));
  }

  saveTurno(event: Event): void {
    event.preventDefault();
    const t = this.turnoForm();
    if (!t.nombre.trim() || !t.horario.trim()) return;
    this.svc.saveTurnoConfig({
      ...t,
      nombre: t.nombre.trim(),
      horario: t.horario.trim(),
      modalidad: t.modalidad.trim() || 'Lunes a Viernes • Presencial',
      cupoMaximo: Math.max(1, Number(t.cupoMaximo) || 25),
    });
    this.showTurnoModal.set(false);
    this.svc.showToast(`Turno "${t.nombre}" guardado correctamente.`);
  }

  toggleTurnoStatus(t: TurnoConfig): void {
    this.svc.toggleTurnoActivo(t.id);
    this.svc.showToast(
      `Turno "${t.nombre}" ${t.activo ? 'desactivado' : 'activado'} correctamente.`
    );
  }

  deleteTurno(t: TurnoConfig): void {
    if (this.svc.turnosConfig().length <= 1) {
      this.svc.showToast('Debe existir al menos un turno configurado para la matrícula.');
      return;
    }
    this.svc.deleteTurnoConfig(t.id);
    this.svc.showToast(`Turno "${t.nombre}" eliminado.`);
  }
}
