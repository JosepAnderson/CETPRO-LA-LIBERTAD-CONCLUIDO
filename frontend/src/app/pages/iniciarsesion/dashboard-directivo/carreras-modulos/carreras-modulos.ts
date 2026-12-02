import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Career, OFFICIAL_CAREERS } from '../../../carreras/carreras';
import { COSTO_MODULO } from '../costos-matricula/costos-matricula';
import { MatriculaService } from '../../dashboard-secretariado/dashboard-secretariado';
import { persistConfigStorage } from '../periodos-matricula/periodos-matricula';

export interface ModuloConfig {
  numero: number;
  nombre: string;
  competencia: string;
  horas: number;
  costo: number;
  activo: boolean;
}

export function obtenerModulosDeCarrera(
  careerName: string
): { numero: number; nombre: string }[] {
  return [
    { numero: 1, nombre: `Fundamentos y Operaciones Básicas en ${careerName}` },
    { numero: 2, nombre: `Técnicas Intermedias y Procesos en ${careerName}` },
    { numero: 3, nombre: `Especialización Avanzada y Control de Calidad` },
    { numero: 4, nombre: `Gestión Productiva, Emprendimiento y Titulación` },
  ];
}

export function enrichCareerWithDefaultModulos(c: Career): Career {
  const officialMatch = OFFICIAL_CAREERS.find((oc) => oc.id === c.id);
  const fixedImagen =
    (!c.imagen || c.imagen.includes('AB6AXuDM8PqTVxGA')) && officialMatch
      ? officialMatch.imagen
      : c.imagen;
  const defaultMods = obtenerModulosDeCarrera(c.nombre);
  const modulosConfig: ModuloConfig[] =
    c.modulosConfig && c.modulosConfig.length > 0
      ? c.modulosConfig
      : defaultMods.map((dm, idx) => ({
          numero: dm.numero,
          nombre: dm.nombre,
          competencia: c.modules[idx] || dm.nombre,
          horas: 255,
          costo: c.costoModulo ?? COSTO_MODULO,
          activo: true,
        }));
  return {
    ...c,
    imagen: fixedImagen,
    activa: c.activa !== false,
    costoModulo: c.costoModulo ?? COSTO_MODULO,
    modulosConfig,
  };
}

export function loadInitialCareersStorage(): Career[] {
  const defaults = OFFICIAL_CAREERS.map((c) => enrichCareerWithDefaultModulos(c));
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('cetpro_config_careers_2026');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c: Career) => enrichCareerWithDefaultModulos(c));
        }
      }
    } catch {}
  }
  return defaults;
}

export function actualizarListaCarreras(list: Career[], career: Career): Career[] {
  const enriched = enrichCareerWithDefaultModulos(career);
  const exists = list.some((c) => c.id === enriched.id);
  const next = exists
    ? list.map((c) => (c.id === enriched.id ? enriched : c))
    : [...list, enriched];
  persistConfigStorage('cetpro_config_careers_2026', next);
  return next;
}

export function alternarCarreraActivaEnLista(list: Career[], careerId: string): Career[] {
  const next = list.map((c) =>
    c.id === careerId ? { ...c, activa: c.activa === false ? true : false } : c
  );
  persistConfigStorage('cetpro_config_careers_2026', next);
  return next;
}

export function eliminarCarreraDeLista(list: Career[], careerId: string): Career[] {
  const next = list.filter((c) => c.id !== careerId);
  persistConfigStorage('cetpro_config_careers_2026', next);
  return next;
}

export function actualizarModuloEnCarrera(
  list: Career[],
  careerId: string,
  modulo: ModuloConfig
): Career[] {
  const next = list.map((c) => {
    if (c.id !== careerId) return c;
    const currentMods = c.modulosConfig || [];
    const exists = currentMods.some((m) => m.numero === modulo.numero);
    const updatedMods = exists
      ? currentMods.map((m) => (m.numero === modulo.numero ? { ...modulo } : m))
      : [...currentMods, { ...modulo }].sort((a, b) => a.numero - b.numero);
    return {
      ...c,
      modulosConfig: updatedMods,
      modules: updatedMods.filter((m) => m.activo).map((m) => m.competencia || m.nombre),
    };
  });
  persistConfigStorage('cetpro_config_careers_2026', next);
  return next;
}

export function alternarModuloActivoEnCarrera(
  list: Career[],
  careerId: string,
  moduloNumero: number
): Career[] {
  const next = list.map((c) => {
    if (c.id !== careerId) return c;
    const updatedMods = (c.modulosConfig || []).map((m) =>
      m.numero === moduloNumero ? { ...m, activo: !m.activo } : m
    );
    return { ...c, modulosConfig: updatedMods };
  });
  persistConfigStorage('cetpro_config_careers_2026', next);
  return next;
}

export function eliminarModuloDeCarreraEnLista(
  list: Career[],
  careerId: string,
  moduloNumero: number
): Career[] {
  const next = list.map((c) => {
    if (c.id !== careerId) return c;
    const updatedMods = (c.modulosConfig || []).filter((m) => m.numero !== moduloNumero);
    return { ...c, modulosConfig: updatedMods };
  });
  persistConfigStorage('cetpro_config_careers_2026', next);
  return next;
}

@Component({
  selector: 'app-carreras-modulos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carreras-modulos.html',
  styleUrl: './carreras-modulos.css',
})
export class CarrerasModulosComponent {
  readonly svc = inject(MatriculaService);

  readonly searchCareerConfig = signal<string>('');
  readonly selectedCareerForModulos = signal<Career | null>(null);
  readonly showCareerModal = signal<boolean>(false);
  readonly isEditingCareer = signal<boolean>(false);
  readonly careerForm = signal<{
    id: string;
    numero: number;
    nombre: string;
    category: 'computacion' | 'gastronomia' | 'belleza' | 'servicios';
    badge: string;
    horas: string;
    cupoTotal: number;
    costoModulo: number;
    activa: boolean;
    modulo1Nombre: string;
    modulo2Nombre: string;
    modulo3Nombre: string;
    modulo4Nombre: string;
  }>({
    id: '',
    numero: 11,
    nombre: '',
    category: 'servicios',
    badge: 'Técnico',
    horas: '1,020 hrs',
    cupoTotal: 25,
    costoModulo: 105,
    activa: true,
    modulo1Nombre: '',
    modulo2Nombre: '',
    modulo3Nombre: '',
    modulo4Nombre: '',
  });

  readonly showModuloModal = signal<boolean>(false);
  readonly isEditingModulo = signal<boolean>(false);
  readonly moduloForm = signal<ModuloConfig>({
    numero: 1,
    nombre: '',
    competencia: '',
    horas: 255,
    costo: 105,
    activo: true,
  });

  readonly filteredCareers = computed(() => {
    const q = this.searchCareerConfig().toLowerCase().trim();
    const list = this.svc.careersConfig();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        c.badge.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  });

  readonly activeCareerModulosObj = computed(() => {
    const sel = this.selectedCareerForModulos();
    if (!sel) return null;
    return this.svc.careersConfig().find((c) => c.id === sel.id) || null;
  });

  openNewCareerModal(): void {
    const nextNum = this.svc.careersConfig().length + 1;
    this.isEditingCareer.set(false);
    this.careerForm.set({
      id: `carrera-${Date.now()}`,
      numero: nextNum,
      nombre: '',
      category: 'servicios',
      badge: 'Técnico',
      horas: '1,020 hrs',
      cupoTotal: 25,
      costoModulo: this.svc.costoModuloActual(),
      activa: true,
      modulo1Nombre: '',
      modulo2Nombre: '',
      modulo3Nombre: '',
      modulo4Nombre: '',
    });
    this.showCareerModal.set(true);
  }

  openEditCareerModal(c: Career): void {
    this.isEditingCareer.set(true);
    const m1 =
      c.modulosConfig?.[0]?.nombre ||
      (c.modules?.[0] ? c.modules[0].replace(/^Módulo\s*1:\s*/i, '') : '');
    const m2 =
      c.modulosConfig?.[1]?.nombre ||
      (c.modules?.[1] ? c.modules[1].replace(/^Módulo\s*2:\s*/i, '') : '');
    const m3 =
      c.modulosConfig?.[2]?.nombre ||
      (c.modules?.[2] ? c.modules[2].replace(/^Módulo\s*3:\s*/i, '') : '');
    const m4 =
      c.modulosConfig?.[3]?.nombre ||
      (c.modules?.[3] ? c.modules[3].replace(/^Módulo\s*4:\s*/i, '') : '');

    this.careerForm.set({
      id: c.id,
      numero: c.numero,
      nombre: c.nombre,
      category: c.category,
      badge: c.badge || 'Técnico',
      horas: c.horas || '1,020 hrs',
      cupoTotal: c.cupoTotal || 25,
      costoModulo: c.costoModulo ?? this.svc.costoModuloActual(),
      activa: c.activa !== false,
      modulo1Nombre: m1,
      modulo2Nombre: m2,
      modulo3Nombre: m3,
      modulo4Nombre: m4,
    });
    this.showCareerModal.set(true);
  }

  updateCareerField(field: string, value: any): void {
    this.careerForm.update((prev) => ({ ...prev, [field]: value }));
  }

  saveCareer(event: Event): void {
    event.preventDefault();
    const f = this.careerForm();
    if (!f.nombre.trim()) return;

    const existing = this.svc.careersConfig().find((c) => c.id === f.id);
    const slug =
      existing?.routeSlug ||
      f.nombre
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const iconMap: Record<string, string> = {
      computacion: 'terminal',
      gastronomia: 'restaurant_menu',
      belleza: 'content_cut',
      servicios: 'badge',
    };

    const m1 = f.modulo1Nombre.trim() || `Fundamentos y Operaciones Básicas en ${f.nombre.trim()}`;
    const m2 = f.modulo2Nombre.trim() || `Técnicas Intermedias y Procesos en ${f.nombre.trim()}`;
    const m3 = f.modulo3Nombre.trim() || `Especialización Avanzada y Calidad en ${f.nombre.trim()}`;
    const m4 = f.modulo4Nombre.trim() || `Gestión Productiva y Titulación en ${f.nombre.trim()}`;

    const modulesStrings = [
      `Módulo 1: ${m1}`,
      `Módulo 2: ${m2}`,
      `Módulo 3: ${m3}`,
      `Módulo 4: ${m4}`,
    ];

    const modulosConfigList: ModuloConfig[] = [
      {
        numero: 1,
        nombre: m1,
        competencia: `Competencias básicas y formativas de ${f.nombre.trim()}`,
        horas: 255,
        costo: f.costoModulo,
        activo: true,
      },
      {
        numero: 2,
        nombre: m2,
        competencia: `Técnicas intermedias y procesos prácticos de ${f.nombre.trim()}`,
        horas: 255,
        costo: f.costoModulo,
        activo: true,
      },
      {
        numero: 3,
        nombre: m3,
        competencia: `Especialización técnica y control de calidad en ${f.nombre.trim()}`,
        horas: 255,
        costo: f.costoModulo,
        activo: true,
      },
      {
        numero: 4,
        nombre: m4,
        competencia: `Gestión productiva, emprendimiento y titulación técnica`,
        horas: 255,
        costo: f.costoModulo,
        activo: true,
      },
    ];

    const careerToSave: Career = {
      id: f.id || slug,
      routeSlug: slug,
      numero: Number(f.numero) || 1,
      nombre: f.nombre.trim(),
      category: f.category,
      badge: f.badge.trim() || 'Técnico',
      icono: existing?.icono || 'fa-graduation-cap',
      materialIcon: existing?.materialIcon || iconMap[f.category] || 'school',
      horas: f.horas.trim() || '1,020 hrs',
      cupoTotal: Math.max(1, Number(f.cupoTotal) || 25),
      costoModulo: Math.max(1, Number(f.costoModulo) || 105),
      imagen: existing?.imagen || '/imagenes/institucion/logo-cetpro.png',
      summary: `Especialidad técnica productiva en ${f.nombre.trim()} certificada por CETPRO La Libertad.`,
      modules: modulesStrings,
      laboral: 'Talleres especializados, instituciones públicas, privadas y emprendimiento.',
      activa: f.activa,
      modulosConfig: modulosConfigList,
    };

    this.svc.saveCareerConfig(careerToSave);
    this.showCareerModal.set(false);
    this.svc.showToast(`Carrera "${careerToSave.nombre}" y sus módulos guardados correctamente.`);
  }

  toggleCareerStatus(c: Career): void {
    this.svc.toggleCareerActiva(c.id);
    const nextState = c.activa === false ? 'ACTIVADA' : 'DESACTIVADA';
    this.svc.showToast(`Carrera "${c.nombre}" ${nextState}.`);
  }

  deleteCareer(c: Career): void {
    if (this.svc.careersConfig().length <= 1) {
      this.svc.showToast('Debe existir al menos una carrera técnica configurada.');
      return;
    }
    if (this.selectedCareerForModulos()?.id === c.id) {
      this.selectedCareerForModulos.set(null);
    }
    this.svc.deleteCareerConfig(c.id);
    this.svc.showToast(`Carrera "${c.nombre}" eliminada correctamente.`);
  }

  openModulosManager(c: Career): void {
    this.selectedCareerForModulos.set(c);
  }

  openNewModuloModal(c: Career): void {
    const mods = c.modulosConfig || [];
    const nextNum = mods.length > 0 ? Math.max(...mods.map((m) => m.numero)) + 1 : 1;
    this.isEditingModulo.set(false);
    this.moduloForm.set({
      numero: nextNum,
      nombre: `Módulo ${nextNum}: Nuevo Módulo Formativo`,
      competencia: '',
      horas: 255,
      costo: c.costoModulo ?? this.svc.costoModuloActual(),
      activo: true,
    });
    this.showModuloModal.set(true);
  }

  openEditModuloModal(mod: ModuloConfig): void {
    this.isEditingModulo.set(true);
    this.moduloForm.set({ ...mod });
    this.showModuloModal.set(true);
  }

  updateModuloField(field: keyof ModuloConfig, value: any): void {
    this.moduloForm.update((prev) => ({ ...prev, [field]: value }));
  }

  saveModulo(event: Event): void {
    event.preventDefault();
    const career = this.activeCareerModulosObj();
    if (!career) return;
    const m = this.moduloForm();
    if (!m.nombre.trim()) return;

    this.svc.saveModuloForCareer(career.id, {
      numero: Math.max(1, Number(m.numero) || 1),
      nombre: m.nombre.trim(),
      competencia: m.competencia.trim() || m.nombre.trim(),
      horas: Math.max(10, Number(m.horas) || 255),
      costo: Math.max(1, Number(m.costo) || 105),
      activo: m.activo,
    });
    this.showModuloModal.set(false);
    this.svc.showToast(`Módulo ${m.numero} actualizado en la carrera "${career.nombre}".`);
  }

  toggleModuloStatus(careerId: string, mod: ModuloConfig): void {
    this.svc.toggleModuloActivo(careerId, mod.numero);
    this.svc.showToast(
      `Módulo ${mod.numero} ${mod.activo ? 'desactivado' : 'activado'} correctamente.`
    );
  }

  deleteModulo(careerId: string, mod: ModuloConfig): void {
    this.svc.deleteModuloFromCareer(careerId, mod.numero);
    this.svc.showToast(`Módulo ${mod.numero} eliminado de la carrera.`);
  }
}
