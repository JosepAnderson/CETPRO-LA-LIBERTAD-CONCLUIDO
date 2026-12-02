import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../components/header/header';
import { MatriculaService } from '../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { ModuloConfig } from '../iniciarsesion/dashboard-directivo/carreras-modulos/carreras-modulos';

import { CAREER_SISTEMAS_ELECTRONICOS } from './especialidades/sistemas-electronicos/sistemas-electronicos';
import { CAREER_PLATAFORMAS_TI } from './especialidades/plataformas-ti/plataformas-ti';
import { CAREER_PELUQUERIA_BARBERIA } from './especialidades/peluqueria-barberia/peluqueria-barberia';
import { CAREER_CUIDADOS_NINO_ADULTO } from './especialidades/cuidados-nino-adulto/cuidados-nino-adulto';
import { CAREER_COCINA_GASTRONOMIA } from './especialidades/cocina-gastronomia/cocina-gastronomia';
import { CAREER_CONFECCION_TEXTIL } from './especialidades/confeccion-textil/confeccion-textil';
import { CAREER_ESTILISMO } from './especialidades/estilismo/estilismo';
import { CAREER_PANADERIA_PASTELERIA } from './especialidades/panaderia-pasteleria/panaderia-pasteleria';
import { CAREER_PASTELERIA_FINA } from './especialidades/pasteleria-fina/pasteleria-fina';
import { CAREER_AUXILIAR_ADMINISTRATIVO } from './especialidades/auxiliar-administrativo/auxiliar-administrativo';

export interface Career {
  id: string;
  routeSlug: string;
  numero: number;
  nombre: string;
  category: 'computacion' | 'gastronomia' | 'belleza' | 'servicios';
  badge: string;
  icono: string;
  materialIcon: string;
  horas: string;
  cupoTotal: number;
  imagen: string;
  summary: string;
  modules: string[];
  laboral: string;
  activa?: boolean;
  costoModulo?: number;
  modulosConfig?: ModuloConfig[];
}

export const OFFICIAL_CAREERS: Career[] = [
  CAREER_SISTEMAS_ELECTRONICOS,
  CAREER_PLATAFORMAS_TI,
  CAREER_PELUQUERIA_BARBERIA,
  CAREER_CUIDADOS_NINO_ADULTO,
  CAREER_COCINA_GASTRONOMIA,
  CAREER_CONFECCION_TEXTIL,
  CAREER_ESTILISMO,
  CAREER_PANADERIA_PASTELERIA,
  CAREER_PASTELERIA_FINA,
  CAREER_AUXILIAR_ADMINISTRATIVO,
];

export type NivelFormativoFilter = 'ALL' | 'AUXILIAR TÉCNICO' | 'TÉCNICO';

const AUXILIAR_TECNICO_IDS = new Set([
  'peluqueria-barberia',
  'cuidados-nino-adulto',
  'confeccion-textil',
  'panaderia-pasteleria',
  'auxiliar-administrativo',
]);

@Component({
  selector: 'app-carreras',
  imports: [CommonModule, FormsModule],
  templateUrl: './carreras.html',
  styleUrl: './carreras.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarrerasComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);

  readonly logo = INSTITUTIONAL_LOGO;
  readonly allCareers: Career[] = OFFICIAL_CAREERS;

  readonly selectedNivel = signal<NivelFormativoFilter>('ALL');
  readonly searchQuery = signal<string>('');
  readonly activeCareer = signal<Career | null>(null);

  readonly filteredCareers = computed(() => {
    const nivel = this.selectedNivel();
    const query = this.searchQuery().toLowerCase().trim();

    return OFFICIAL_CAREERS.filter((career) => {
      const careerNivel = this.getCareerNivel(career);
      const matchesNivel = nivel === 'ALL' || careerNivel === nivel;

      const matchesSearch =
        !query ||
        career.nombre.toLowerCase().includes(query) ||
        career.summary.toLowerCase().includes(query) ||
        career.badge.toLowerCase().includes(query) ||
        career.modules.some((m) => m.toLowerCase().includes(query));

      return matchesNivel && matchesSearch;
    });
  });

  ngOnInit(): void {
    const initialId = this.matriculaService.selectedCareerParam();
    if (initialId) {
      const found = OFFICIAL_CAREERS.find(
        (c) => c.id === initialId || c.nombre === initialId || c.routeSlug === initialId
      );
      if (found) {
        this.activeCareer.set(found);
      }
    }
  }

  getCareerNivel(career: Career): 'AUXILIAR TÉCNICO' | 'TÉCNICO' {
    return AUXILIAR_TECNICO_IDS.has(career.id) ? 'AUXILIAR TÉCNICO' : 'TÉCNICO';
  }

  formatProgramNumber(num: number): string {
    return String(num).padStart(2, '0');
  }

  setNivel(nivel: NivelFormativoFilter): void {
    this.selectedNivel.set(nivel);
  }

  updateSearch(val: string): void {
    this.searchQuery.set(val);
  }

  resetFilters(): void {
    this.selectedNivel.set('ALL');
    this.searchQuery.set('');
  }

  openCareerModal(career: Career): void {
    this.activeCareer.set(career);
  }

  closeCareerModal(): void {
    this.activeCareer.set(null);
  }

  goToEspecialidadPage(career: Career): void {
    this.activeCareer.set(null);
    this.router.navigate(['/carreras/especialidades', career.routeSlug]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  handleEnrollCareer(careerName: string): void {
    this.activeCareer.set(null);
    this.matriculaService.selectedCareerParam.set(careerName);
    this.router.navigate(['/matricula']);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
