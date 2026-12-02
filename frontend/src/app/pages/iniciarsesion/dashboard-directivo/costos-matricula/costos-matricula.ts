import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Career } from '../../../carreras/carreras';
import { MatriculaService } from '../../dashboard-secretariado/dashboard-secretariado';
import { persistConfigStorage } from '../periodos-matricula/periodos-matricula';

export const COSTO_MODULO = 105.0;
export const PAGO_PARCIAL_50 = 52.5;
export const PLAZO_DIAS_MATRICULA = 5;

export interface CostoModuloItem {
  moduloNumero: number;
  nombreModulo: string;
  costoTotal: number;
  pagoParcial50: number;
  activo: boolean;
}

export interface CostoGeneralConfig {
  costoBaseModulo: number;
  porcentajeMinimoAceptacion: number;
  plazoDiasReserva: number;
  permitirPagoParcial: boolean;
  costosPorModulo: CostoModuloItem[];
}

export const DEFAULT_COSTOS_CONFIG: CostoGeneralConfig = {
  costoBaseModulo: 105.0,
  porcentajeMinimoAceptacion: 50,
  plazoDiasReserva: 5,
  permitirPagoParcial: true,
  costosPorModulo: [
    {
      moduloNumero: 1,
      nombreModulo: 'Módulo 1 (Formación Básica / Inicio Regular)',
      costoTotal: 105.0,
      pagoParcial50: 52.5,
      activo: true,
    },
    {
      moduloNumero: 2,
      nombreModulo: 'Módulo 2 (Técnicas Intermedias / Prematrícula)',
      costoTotal: 105.0,
      pagoParcial50: 52.5,
      activo: true,
    },
    {
      moduloNumero: 3,
      nombreModulo: 'Módulo 3 (Especialización Avanzada / Prematrícula)',
      costoTotal: 105.0,
      pagoParcial50: 52.5,
      activo: true,
    },
    {
      moduloNumero: 4,
      nombreModulo: 'Módulo 4 (Gestión Productiva y Titulación)',
      costoTotal: 105.0,
      pagoParcial50: 52.5,
      activo: true,
    },
  ],
};

export function loadInitialCostosStorage(): CostoGeneralConfig {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('cetpro_config_costos_2026');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.costoBaseModulo === 'number') return parsed;
      }
    } catch {}
  }
  return DEFAULT_COSTOS_CONFIG;
}

export function normalizarYGuardarCostos(config: CostoGeneralConfig): CostoGeneralConfig {
  const normalized: CostoGeneralConfig = {
    ...config,
    costosPorModulo: config.costosPorModulo.map((item) => ({
      ...item,
      pagoParcial50: Number((item.costoTotal / 2).toFixed(2)),
    })),
  };
  persistConfigStorage('cetpro_config_costos_2026', normalized);
  return normalized;
}

export function aplicarCostoBaseGlobal(
  currentCostos: CostoGeneralConfig,
  currentCareers: Career[],
  nuevoCostoBase: number
): { nextCostos: CostoGeneralConfig; nextCareers: Career[] } {
  const cleanCost = Math.max(1, Number(nuevoCostoBase) || COSTO_MODULO);
  const parcial = Number((cleanCost / 2).toFixed(2));
  const nextCostos: CostoGeneralConfig = {
    ...currentCostos,
    costoBaseModulo: cleanCost,
    costosPorModulo: currentCostos.costosPorModulo.map((m) => ({
      ...m,
      costoTotal: cleanCost,
      pagoParcial50: parcial,
    })),
  };
  persistConfigStorage('cetpro_config_costos_2026', nextCostos);

  const nextCareers = currentCareers.map((c) => ({
    ...c,
    costoModulo: cleanCost,
    modulosConfig: (c.modulosConfig || []).map((mod) => ({
      ...mod,
      costo: cleanCost,
    })),
  }));
  persistConfigStorage('cetpro_config_careers_2026', nextCareers);
  return { nextCostos, nextCareers };
}

@Component({
  selector: 'app-costos-matricula',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './costos-matricula.html',
  styleUrl: './costos-matricula.css',
})
export class CostosMatriculaComponent {
  readonly svc = inject(MatriculaService);

  readonly costoBaseInput = signal<number>(this.svc.costosConfig().costoBaseModulo);
  readonly plazoDiasInput = signal<number>(this.svc.costosConfig().plazoDiasReserva);
  readonly permitirParcialInput = signal<boolean>(this.svc.costosConfig().permitirPagoParcial);

  handleSaveGeneralCostos(): void {
    const nuevoCosto = Math.max(1, Number(this.costoBaseInput()) || 105);
    const nuevoPlazo = Math.max(1, Number(this.plazoDiasInput()) || 5);
    const current = this.svc.costosConfig();

    const updated: CostoGeneralConfig = {
      ...current,
      costoBaseModulo: nuevoCosto,
      plazoDiasReserva: nuevoPlazo,
      permitirPagoParcial: this.permitirParcialInput(),
      costosPorModulo: current.costosPorModulo.map((m) => ({
        ...m,
        costoTotal: nuevoCosto,
        pagoParcial50: Number((nuevoCosto / 2).toFixed(2)),
      })),
    };
    this.svc.saveCostosConfig(updated);
    this.svc.applyCostoBaseToAllModules(nuevoCosto);
    this.svc.showToast(
      `Costo oficial actualizado a S/ ${nuevoCosto.toFixed(2)} por módulo (Pago parcial 50%: S/ ${(
        nuevoCosto / 2
      ).toFixed(2)}).`
    );
  }

  updateIndividualModuloCost(moduloNumero: number, nuevoValor: any): void {
    const val = Math.max(1, Number(nuevoValor) || 105);
    const current = this.svc.costosConfig();
    const updated: CostoGeneralConfig = {
      ...current,
      costosPorModulo: current.costosPorModulo.map((m) =>
        m.moduloNumero === moduloNumero
          ? {
              ...m,
              costoTotal: val,
              pagoParcial50: Number((val / 2).toFixed(2)),
            }
          : m
      ),
    };
    this.svc.saveCostosConfig(updated);
    this.svc.showToast(`Costo del Módulo ${moduloNumero} actualizado a S/ ${val.toFixed(2)}.`);
  }

  updateCareerSpecificCost(career: Career, nuevoValor: any): void {
    const val = Math.max(1, Number(nuevoValor) || 105);
    const updatedCareer: Career = {
      ...career,
      costoModulo: val,
      modulosConfig: (career.modulosConfig || []).map((m) => ({
        ...m,
        costo: val,
      })),
    };
    this.svc.saveCareerConfig(updatedCareer);
    this.svc.showToast(
      `Costo por módulo para "${career.nombre}" actualizado a S/ ${val.toFixed(2)}.`
    );
  }
}
