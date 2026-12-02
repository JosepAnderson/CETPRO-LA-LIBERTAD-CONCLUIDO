import { Component, Injectable, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet } from '@angular/router';
import { Career, OFFICIAL_CAREERS } from '../../carreras/carreras';
import { INSTITUTIONAL_LOGO } from '../../../components/header/header';
import {
  COSTO_MODULO,
  CostoGeneralConfig,
  PAGO_PARCIAL_50,
  aplicarCostoBaseGlobal,
  loadInitialCostosStorage,
  normalizarYGuardarCostos,
} from '../dashboard-directivo/costos-matricula/costos-matricula';
import {
  PeriodoMatriculaConfig,
  actualizarListaPeriodos,
  alternarPeriodoActivoEnLista,
  eliminarPeriodoDeLista,
  loadInitialPeriodosStorage,
  obtenerInfoPlazoMatricula,
  persistConfigStorage,
} from '../dashboard-directivo/periodos-matricula/periodos-matricula';
import {
  ModuloConfig,
  actualizarListaCarreras,
  actualizarModuloEnCarrera,
  alternarCarreraActivaEnLista,
  alternarModuloActivoEnCarrera,
  eliminarCarreraDeLista,
  eliminarModuloDeCarreraEnLista,
  loadInitialCareersStorage,
  obtenerModulosDeCarrera,
} from '../dashboard-directivo/carreras-modulos/carreras-modulos';
import {
  TurnoConfig,
  actualizarListaTurnos,
  alternarTurnoActivoEnLista,
  eliminarTurnoDeLista,
  loadInitialTurnosStorage,
} from '../dashboard-directivo/turnos/turnos';
import {
  AdminUserAccount,
  UserRole,
  actualizarListaAdminUsers,
  alternarAdminUserActivoEnLista,
  eliminarAdminUserDeLista,
  loadInitialAdminUsersStorage,
  validarCredencialesLogin,
} from '../dashboard-directivo/usuarios-administrativos/usuarios-administrativos';
import { createDefaultDraftMatriculaForm } from '../../matricula/matricula';
import {
  INITIAL_MATRICULAS,
  MatriculaRecord,
  MatriculasComponent,
  exportMatriculasCSV,
  filterMatriculaRecords,
  normalizarMatriculaRecord,
  normalizarTurno,
} from './matriculas/matriculas';
import {
  MatriculasPagadasComponent,
  exportMatriculasPagadasCSV,
} from './matriculas-pagadas/matriculas-pagadas';
import {
  EstudiantesActivosComponent,
  UnifiedStudent,
  buildUnifiedStudents,
  exportEstudiantesActivosCSV,
  filterEstudiantesActivos,
} from './estudiantes-activos/estudiantes-activos';
import {
  RetiradosEliminadosComponent,
  cambiarEstadoEstudianteLogico,
  exportRetiradosEliminadosCSV,
  filterRetiradosEliminados,
} from './retirados-eliminados/retirados-eliminados';
import { exportPrematriculasCSV } from './prematriculas/prematriculas';
import {
  ApiService,
  MatriculaApiService,
  MatriculaPayload,
  MatriculaResponse,
  AuthApiService,
  CajaApiService,
  EstudiantesApiService,
  ConfiguracionApiService,
} from '../../../services';

@Injectable({
  providedIn: 'root',
})
export class MatriculaService {
  readonly apiService = inject(ApiService);
  readonly matriculaApi = inject(MatriculaApiService);
  readonly authApi = inject(AuthApiService);
  readonly cajaApi = inject(CajaApiService);
  readonly estudiantesApi = inject(EstudiantesApiService);
  readonly configApi = inject(ConfiguracionApiService);

  readonly matriculas = signal<MatriculaRecord[]>(this.loadInitialMatriculas());
  readonly isAuthenticated = signal<boolean>(this.loadInitialAuth());
  readonly currentUserRole = signal<UserRole>(this.loadInitialRole());
  readonly directoradoViewMode = signal<'menu' | 'configuracion' | 'sistema' | 'sistema-matricula'>('menu');
  readonly currentAdminUser = signal<AdminUserAccount | null>(null);
  readonly selectedCareerParam = signal<string | undefined>(undefined);
  readonly deviceWidth = signal<'fluid' | 'desktop' | 'tablet' | 'mobile'>('fluid');
  readonly toastMessage = signal<string | null>(null);
  readonly userSyncError = signal<string | null>(null);
  readonly submittedMatriculaRecord = signal<MatriculaRecord | null>(null);

  draftMatriculaForm = createDefaultDraftMatriculaForm();
  private lastSyncAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.refreshFromBackend(true);
    }
  }

  refreshFromBackend(force = false): void {
    if (typeof window === 'undefined') return;
    const now = Date.now();
    if (!force && now - this.lastSyncAt < 3000) return;
    this.lastSyncAt = now;
    this.apiService.checkHealth().subscribe((online) => {
      if (online) {
        this.syncFromBackend();
      }
    });
  }

  resetDraftMatriculaForm(): void {
    this.submittedMatriculaRecord.set(null);
    this.draftMatriculaForm = createDefaultDraftMatriculaForm();
  }

  readonly periodosConfig = signal<PeriodoMatriculaConfig[]>(loadInitialPeriodosStorage());
  readonly careersConfig = signal<Career[]>(loadInitialCareersStorage());
  readonly turnosConfig = signal<TurnoConfig[]>(loadInitialTurnosStorage());
  readonly costosConfig = signal<CostoGeneralConfig>(loadInitialCostosStorage());
  readonly adminUsers = signal<AdminUserAccount[]>(loadInitialAdminUsersStorage());

  readonly periodoActivo = computed(
    () => this.periodosConfig().find((p) => p.activo) || this.periodosConfig()[0]
  );
  readonly activeCareersConfig = computed(() =>
    this.careersConfig().filter((c) => c.activa !== false)
  );
  readonly activeTurnosConfig = computed(() =>
    this.turnosConfig().filter((t) => t.activo)
  );
  readonly costoModuloActual = computed(
    () => this.costosConfig().costoBaseModulo || COSTO_MODULO
  );
  readonly pagoParcialActual = computed(() =>
    Number((this.costoModuloActual() / 2).toFixed(2))
  );
  readonly plazoDiasActual = computed(
    () =>
      this.periodoActivo()?.plazoDiasValidacion ||
      this.costosConfig().plazoDiasReserva ||
      5
  );
  readonly permitirPagoParcialActual = computed(
    () => this.costosConfig().permitirPagoParcial !== false
  );
  readonly secretariaAccounts = computed(() =>
    this.adminUsers().filter((u) => u.rol === 'secretaria')
  );

  getCostoForCareerAndModulo(careerName?: string, moduloNumero = 1): number {
    if (careerName) {
      const found = this.careersConfig().find(
        (c) => c.nombre === careerName || c.id === careerName
      );
      const modCfg = found?.modulosConfig?.find((m) => m.numero === moduloNumero);
      if (modCfg && typeof modCfg.costo === 'number' && modCfg.costo > 0) {
        return modCfg.costo;
      }
      if (found && typeof found.costoModulo === 'number' && found.costoModulo > 0) {
        return found.costoModulo;
      }
    }
    const modItem = this.costosConfig().costosPorModulo?.find(
      (m) => m.moduloNumero === moduloNumero
    );
    if (modItem && typeof modItem.costoTotal === 'number' && modItem.costoTotal > 0) {
      return modItem.costoTotal;
    }
    return this.costoModuloActual();
  }

  readonly viewingRecord = signal<MatriculaRecord | null>(null);
  readonly editingRecord = signal<MatriculaRecord | null>(null);
  readonly confirmPaymentRecord = signal<MatriculaRecord | null>(null);
  readonly studentHistoryDni = signal<string | null>(null);
  readonly showAddModal = signal<boolean>(false);
  readonly viewingStudent = signal<UnifiedStudent | null>(null);
  readonly editingStudent = signal<UnifiedStudent | null>(null);
  readonly deletingStudent = signal<UnifiedStudent | null>(null);
  readonly retiringStudent = signal<UnifiedStudent | null>(null);
  readonly restoringStudent = signal<UnifiedStudent | null>(null);
  readonly permanentlyDeletingStudent = signal<UnifiedStudent | null>(null);
  readonly showConfirmVaciarPapelera = signal<boolean>(false);

  readonly searchTerm = signal<string>('');
  readonly filterCareer = signal<string>('all');
  readonly filterModulo = signal<string>('all');
  readonly filterTurno = signal<string>('all');
  readonly filterPeriodo = signal<string>('all');
  readonly filterStatus = signal<string>('all');
  readonly filterRetiradosEstado = signal<'ALL' | 'RETIRADO' | 'ELIMINADO'>('ALL');

  readonly activeMatriculas = computed(() =>
    this.matriculas().filter(
      (m) => m.estadoEstudiante !== 'RETIRADO' && m.estadoEstudiante !== 'ELIMINADO'
    )
  );

  readonly allUniqueStudents = computed(() => buildUnifiedStudents(this.matriculas()));
  readonly uniqueStudents = computed(() =>
    this.allUniqueStudents().filter(
      (s) =>
        s.estadoEstudiante === 'ACTIVO' &&
        s.matriculas.some(
          (m) =>
            (m.montoPagado || 0) > 0 ||
            m.estado === 'PAGADO' ||
            m.estado === 'PAGO PARCIAL'
        )
    )
  );
  readonly retiredOrDeletedStudents = computed(() =>
    this.allUniqueStudents().filter(
      (s) =>
        (s.estadoEstudiante === 'RETIRADO' || s.estadoEstudiante === 'ELIMINADO') &&
        this.tienePagoOHistorial(s.matriculas)
    )
  );

  tienePagoOHistorial(records: MatriculaRecord[]): boolean {
    return (records || []).some(
      (m) =>
        (m.montoPagado || 0) > 0 ||
        m.estado === 'PAGADO' ||
        m.estado === 'PAGO PARCIAL' ||
        (m.moduloNumero || 1) > 1
    );
  }

  private loadInitialMatriculas(): MatriculaRecord[] {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return [];
    }
    try {
      localStorage.removeItem('cetpro_matriculas_2026');
      localStorage.removeItem('cetpro_matriculas_clean_2026');
      localStorage.removeItem('cetpro_matriculas_v2_2026');
      localStorage.removeItem('cetpro_matriculas_v3_2026');
      const saved = localStorage.getItem('cetpro_matriculas_v4_2026');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const records = parsed.map((m) => normalizarMatriculaRecord(m));
          // Purgar automáticamente de la bandeja y almacenamiento aquellas con > 5 días sin pago (bromistas)
          const validRecords = records.filter((m) => {
            const info = obtenerInfoPlazoMatricula(m);
            const esVencidaSinPago = info.estaVencida && (!m.montoPagado || m.montoPagado === 0);
            return !esVencidaSinPago;
          });
          if (validRecords.length !== records.length) {
            try {
              localStorage.setItem('cetpro_matriculas_v4_2026', JSON.stringify(validRecords));
            } catch {}
          }
          return validRecords;
        }
      }
    } catch (e) {
      console.error('Error reading from localStorage', e);
    }
    return [];
  }

  private loadInitialAuth(): boolean {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
    try {
      return localStorage.getItem('cetpro_auth_session') === 'true';
    } catch {
      return false;
    }
  }

  private loadInitialRole(): UserRole {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return 'directorado';
    try {
      const savedRole = localStorage.getItem('cetpro_auth_role');
      if (savedRole === 'secretaria' || savedRole === 'directorado') {
        return savedRole;
      }
    } catch {}
    return 'directorado';
  }

  mapBackendMatriculaToRecord(r: MatriculaResponse): MatriculaRecord {
    const monto = Number(r.monto_total ?? this.costoModuloActual() ?? COSTO_MODULO);
    const montoPagado = Number(r.monto_pagado ?? 0);
    const porcentajePagado = Number(
      r.porcentaje_pagado ?? (montoPagado >= monto ? 100 : montoPagado > 0 ? 50 : 0)
    );
    const saldoPendiente = Number(r.saldo_pendiente ?? Math.max(0, monto - montoPagado));
    const estUpper = (r.estado || '').toUpperCase();
    const estado: MatriculaRecord['estado'] =
      estUpper === 'PAGADO'
        ? 'PAGADO'
        : estUpper === 'PAGO PARCIAL'
        ? 'PAGO PARCIAL'
        : estUpper === 'VENCIDA'
        ? 'VENCIDA'
        : estUpper === 'RECHAZADO'
        ? 'RECHAZADO'
        : 'PENDIENTE DE PAGO';

    const estadoMatricula: MatriculaRecord['estadoMatricula'] =
      porcentajePagado >= 50 ||
      estado === 'PAGADO' ||
      estado === 'PAGO PARCIAL' ||
      (r.estado_matricula || '').toUpperCase().includes('CONVALIDADA')
        ? 'ACEPTADA'
        : estado === 'VENCIDA'
        ? 'VENCIDA'
        : 'PENDIENTE DE ACEPTACIÓN';

    const nombre =
      r.nombre_completo ||
      [r.nombres, r.apellido_paterno, r.apellido_materno].filter(Boolean).join(' ') ||
      r.dni;

    const pagosHistorial = Array.isArray(r.pagos_historial)
      ? r.pagos_historial.map((p: any) => ({
          ...p,
          monto: Number(p.monto ?? p.montoPagado ?? 0),
          montoPagado: Number(p.montoPagado ?? p.monto ?? 0),
          montoTotalModulo: Number(p.montoTotalModulo ?? monto),
          precioTotalModulo: Number(p.precioTotalModulo ?? monto),
          porcentajePagado: Number(p.porcentajePagado ?? porcentajePagado),
          saldoPendiente: Number(p.saldoPendiente ?? saldoPendiente),
        }))
      : [];

    const modNum = Number(r.modulo_numero || 1);
    const rawRecord: any = {
      id: r.id,
      codigoMatricula: r.id,
      nombre,
      dni: r.dni,
      tipoDocumento: r.tipo_documento || 'DNI',
      nombresCompletos: r.nombres || '',
      apellidoPaterno: r.apellido_paterno || '',
      apellidoMaterno: r.apellido_materno || '',
      fechaNacimiento: r.fecha_nacimiento ? String(r.fecha_nacimiento).slice(0, 10) : '2001-05-14',
      edad: Number(r.edad ?? 24),
      sexo: r.sexo || 'Masculino',
      estadoCivil: r.estado_civil || 'Soltero(a)',
      gradoInstruccion: r.grado_instruccion || 'Secundaria Completa',
      telefono: r.telefono || '',
      email: r.email || '',
      domicilio: r.domicilio || '',
      region: r.departamento || 'Ayacucho',
      provincia: r.provincia || 'Huamanga',
      distrito: r.distrito || 'Huamanga',
      carrera: r.carrera_nombre,
      modulo: r.modulo_nombre || `Módulo ${modNum}`,
      moduloNumero: modNum,
      turno: normalizarTurno(r.turno),
      periodo: r.periodo || '2026-I',
      tipo: r.tipo === 'PREMATRICULA' || modNum > 1 ? 'PREMATRICULA' : 'NUEVA MATRICULA',
      esPrematricula: r.tipo === 'PREMATRICULA' || modNum > 1,
      monto,
      montoTotalModulo: monto,
      montoPagado,
      porcentajePagado,
      saldoPendiente,
      estado,
      estadoPago:
        estado === 'PAGADO'
          ? 'PAGADO'
          : estado === 'PAGO PARCIAL'
          ? 'PAGO PARCIAL'
          : 'PENDIENTE DE PAGO',
      estadoMatricula,
      fecha: String(r.fecha_registro || '').slice(0, 10) || new Date().toISOString().split('T')[0],
      fechaHoraInicio: r.fecha_inicio_plazo,
      fechaLimiteMatricula: r.fecha_limite_matricula,
      fechaPago: r.fecha_pago,
      fechaAceptacion: r.fecha_aceptacion,
      codigoComprobante: r.codigo_comprobante,
      reciboCaja: r.recibo_caja || r.codigo_comprobante,
      metodoPago: r.metodo_pago,
      pagosHistorial,
      historialPagos: pagosHistorial,
      estadoEstudiante:
        r.estado_estudiante === 'RETIRADO' || r.estado_estudiante === 'ELIMINADO'
          ? (r.estado_estudiante as any)
          : montoPagado > 0
            ? 'ACTIVO'
            : 'PENDIENTE',
      motivoRetiroEliminacion: r.motivo_baja,
      fechaRetiroEliminacion: r.fecha_baja,
    };

    return normalizarMatriculaRecord(rawRecord, monto);
  }

  private loadUnsyncedMatriculaIds(): string[] {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem('cetpro_unsynced_matriculas_2026');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveUnsyncedMatriculaIds(ids: string[]): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    try {
      const unique = Array.from(new Set(ids.filter(Boolean)));
      if (unique.length === 0) {
        localStorage.removeItem('cetpro_unsynced_matriculas_2026');
      } else {
        localStorage.setItem('cetpro_unsynced_matriculas_2026', JSON.stringify(unique));
      }
    } catch {}
  }

  private markUnsyncedMatriculaId(id: string): void {
    if (!id) return;
    this.saveUnsyncedMatriculaIds([...this.loadUnsyncedMatriculaIds(), id]);
  }

  private clearUnsyncedMatriculaId(id: string): void {
    if (!id) return;
    const next = this.loadUnsyncedMatriculaIds().filter((x) => x !== id);
    this.saveUnsyncedMatriculaIds(next);
  }

  private buildMatriculaCreatePayload(normalized: MatriculaRecord): MatriculaPayload {
    const rawAny = normalized as any;
    const partesNombre = (normalized.nombre || '').trim().split(/\s+/);
    const apePat =
      rawAny.apellidoPaterno ||
      (partesNombre.length > 2 ? partesNombre[partesNombre.length - 2] : partesNombre[0] || '');
    const apeMat =
      rawAny.apellidoMaterno ||
      (partesNombre.length > 2 ? partesNombre[partesNombre.length - 1] : '');
    const nom =
      rawAny.nombresCompletos ||
      rawAny.nombres ||
      (partesNombre.length > 2
        ? partesNombre.slice(0, partesNombre.length - 2).join(' ')
        : normalized.nombre);
    const careerMatch = this.careersConfig().find(
      (c) => c.nombre === normalized.carrera || c.id === normalized.carrera
    );
    const cleanBirth =
      rawAny.fechaNacimiento && String(rawAny.fechaNacimiento).trim()
        ? String(rawAny.fechaNacimiento).trim().slice(0, 10)
        : undefined;

    return {
      id: normalized.id,
      dni: normalized.dni.trim(),
      tipo_documento: rawAny.tipoDocumento || 'DNI',
      nombres: (nom || normalized.nombre || 'Estudiante').trim(),
      apellido_paterno: (apePat || 'Estudiante').trim(),
      apellido_materno: (apeMat || '').trim(),
      fecha_nacimiento: cleanBirth,
      edad: rawAny.edad ? Number(rawAny.edad) : undefined,
      sexo: rawAny.sexo || undefined,
      estado_civil: rawAny.estadoCivil || undefined,
      grado_instruccion: rawAny.gradoInstruccion || undefined,
      telefono: (normalized.telefono || '').trim() || '966000000',
      email: (normalized.email || '').trim() || `${normalized.dni.trim()}@cetprolalibertad.edu.pe`,
      domicilio: (rawAny.domicilio || '').trim() || 'Ayacucho, Huamanga',
      departamento: rawAny.region || 'Ayacucho',
      provincia: rawAny.provincia || 'Huamanga',
      distrito: rawAny.distrito || 'Huamanga',
      carrera_id: careerMatch?.id,
      carrera_nombre: normalized.carrera,
      modulo_numero: normalized.moduloNumero || 1,
      modulo_nombre: normalized.modulo || `Módulo ${normalized.moduloNumero || 1}`,
      turno: normalized.turno,
      periodo: normalized.periodo || '2026-I',
      tipo: normalized.tipo || ((normalized.moduloNumero || 1) > 1 ? 'PREMATRICULA' : 'NUEVA MATRICULA'),
      estado: normalized.estado,
      estado_pago: normalized.estadoPago,
      monto_total: normalized.monto,
      monto_pagado: normalized.montoPagado || 0,
      saldo_pendiente: normalized.saldoPendiente,
      metodo_pago: normalized.metodoPago,
      codigo_comprobante: normalized.codigoComprobante || normalized.reciboCaja,
    };
  }

  syncFromBackend(): void {
    if (typeof window === 'undefined') return;

    this.matriculaApi.listar({ incluir_eliminados: true }).subscribe({
      next: (rows) => {
        this.apiService.backendOnline.set(true);
        if (Array.isArray(rows)) {
          const mapped = rows.map((r) => this.mapBackendMatriculaToRecord(r));
          const unsyncedIds = this.loadUnsyncedMatriculaIds();
          const currentLocal = this.matriculas();

          // Limpiar IDs locales que ya existen en MySQL
          for (const uId of unsyncedIds) {
            const existsInRemote = mapped.some((m) => m.id === uId);
            if (existsInRemote) {
              this.clearUnsyncedMatriculaId(uId);
            }
          }

          const stillUnsynced = currentLocal.filter(
            (loc) =>
              unsyncedIds.includes(loc.id) &&
              !mapped.some(
                (m) =>
                  m.id === loc.id ||
                  (m.dni === loc.dni &&
                    (m.moduloNumero || 1) === (loc.moduloNumero || 1) &&
                    m.estadoEstudiante !== 'ELIMINADO')
              )
          );

          this.persistMatriculas([...stillUnsynced, ...mapped]);

          // Reintentar sincronización automática hacia MySQL para registros pendientes
          for (const pending of stillUnsynced) {
            this.matriculaApi.registrar(this.buildMatriculaCreatePayload(pending)).subscribe({
              next: (res) => {
                this.clearUnsyncedMatriculaId(pending.id);
                const syncedRec = this.mapBackendMatriculaToRecord(res);
                const updated = this.matriculas().map((m) =>
                  m.id === pending.id ? syncedRec : m
                );
                this.persistMatriculas(updated);
              },
              error: (err) => {
                if (err?.status && err.status >= 400 && err.status < 500) {
                  this.clearUnsyncedMatriculaId(pending.id);
                  this.persistMatriculas(this.matriculas().filter((m) => m.id !== pending.id));
                }
              },
            });
          }
        }
      },
      error: (err) => console.warn('[FastAPI] No se pudo sincronizar matrículas:', err.message),
    });

    this.configApi.listarCarreras().subscribe({
      next: (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const current = this.careersConfig();
          const merged: Career[] = rows.map((r: any) => {
            const base =
              OFFICIAL_CAREERS.find((oc) => oc.id === r.id || oc.nombre === r.nombre) ||
              current.find((cc) => cc.id === r.id || cc.nombre === r.nombre);
            const costoMod = Number(r.costo_modulo ?? base?.costoModulo ?? COSTO_MODULO);
            const modulosConfig: ModuloConfig[] = Array.isArray(r.modulos) && r.modulos.length > 0
              ? r.modulos.map((m: any) => {
                  const baseMod = base?.modulosConfig?.find((bm) => bm.numero === m.numero);
                  return {
                    numero: Number(m.numero),
                    nombre: m.nombre,
                    competencia: baseMod?.competencia || m.nombre,
                    horas: Number(m.horas ?? 255),
                    costo: Number(m.costo ?? costoMod),
                    activo: m.activo !== false,
                  };
                })
              : base?.modulosConfig ||
                obtenerModulosDeCarrera(r.nombre).map((dm) => ({
                  numero: dm.numero,
                  nombre: dm.nombre,
                  competencia: dm.nombre,
                  horas: 255,
                  costo: costoMod,
                  activo: true,
                }));
            return {
              id: r.id,
              routeSlug: r.route_slug || r.id,
              numero: Number(r.numero ?? base?.numero ?? 1),
              nombre: r.nombre,
              category: (r.category || base?.category || 'servicios') as Career['category'],
              badge: r.badge || base?.badge || 'Técnico',
              icono: base?.icono || 'fa-graduation-cap',
              materialIcon: base?.materialIcon || 'school',
              horas: r.horas || base?.horas || '1,020 hrs',
              cupoTotal: Number(r.cupo_total ?? base?.cupoTotal ?? 25),
              costoModulo: costoMod,
              imagen: base?.imagen || '/imagenes/institucion/logo-cetpro.png',
              summary: base?.summary || `Especialidad técnica productiva en ${r.nombre}.`,
              modules: modulosConfig.filter((m) => m.activo).map((m) => `Módulo ${m.numero}: ${m.nombre}`),
              laboral: base?.laboral || 'Talleres especializados, instituciones públicas, privadas y emprendimiento.',
              activa: r.activa !== false,
              modulosConfig,
            };
          });
          this.careersConfig.set(merged);
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem('cetpro_config_careers_2026', JSON.stringify(merged));
            } catch {}
          }
        }
      },
      error: (err) => console.warn('[FastAPI] No se pudo sincronizar carreras:', err.message),
    });

    this.configApi.listarTurnos().subscribe({
      next: (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const current = this.turnosConfig();
          const mapped: TurnoConfig[] = rows.map((t) => {
            const base = current.find(
              (c) => c.id === String(t.id) || c.nombre.toLowerCase() === t.nombre.toLowerCase()
            );
            return {
              id: String(t.id),
              nombre: t.nombre,
              horario: t.horario,
              modalidad: t.descripcion || base?.modalidad || 'Lunes a Viernes • Presencial',
              cupoMaximo: base?.cupoMaximo || 25,
              activo: Boolean(t.activo),
            };
          });
          this.turnosConfig.set(mapped);
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem('cetpro_config_turnos_2026', JSON.stringify(mapped));
            } catch {}
          }
        }
      },
      error: (err) => console.warn('[FastAPI] No se pudo sincronizar turnos:', err.message),
    });

    this.configApi.listarPeriodos().subscribe({
      next: (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const current = this.periodosConfig();
          const mapped: PeriodoMatriculaConfig[] = rows.map((p) => {
            const base = current.find(
              (c) => c.id === String(p.id) || c.codigo.toLowerCase() === p.codigo.toLowerCase()
            );
            return {
              id: String(p.id),
              codigo: p.codigo,
              nombre: p.nombre,
              fechaInicio: String(p.fecha_inicio).slice(0, 10),
              fechaCierre: String(p.fecha_cierre).slice(0, 10),
              plazoDiasValidacion: Number(p.plazo_dias_reserva || 5),
              activo: Boolean(p.activo),
              observaciones: base?.observaciones || '',
            };
          });
          this.periodosConfig.set(mapped);
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem('cetpro_config_periodos_2026', JSON.stringify(mapped));
            } catch {}
          }
        }
      },
      error: (err) => console.warn('[FastAPI] No se pudo sincronizar periodos:', err.message),
    });

    this.configApi.obtenerCostos().subscribe({
      next: (c) => {
        if (c) {
          const costoBase = Number(c.costo_total ?? COSTO_MODULO);
          const parcial = Number(c.monto_parcial ?? Number((costoBase / 2).toFixed(2)));
          const prev = this.costosConfig();
          const updated: CostoGeneralConfig = {
            ...prev,
            costoBaseModulo: costoBase,
            porcentajeMinimoAceptacion: Number(c.porcentaje_parcial ?? 50),
            permitirPagoParcial: Boolean(c.pago_parcial_permitido),
            costosPorModulo: (prev.costosPorModulo || []).map((m) => ({
              ...m,
              costoTotal: costoBase,
              pagoParcial50: parcial,
            })),
          };
          this.costosConfig.set(updated);
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem('cetpro_config_costos_2026', JSON.stringify(updated));
            } catch {}
          }
        }
      },
      error: (err) => console.warn('[FastAPI] No se pudo sincronizar costos:', err.message),
    });

    this.authApi.listarUsuarios().subscribe({
      next: (users) => {
        if (Array.isArray(users) && users.length > 0) {
          const current = this.adminUsers();
          const mapped: AdminUserAccount[] = users
            .filter((u) => u.rol === 'secretaria')
            .map((u) => {
              const base = current.find(
                (c) =>
                  c.id === String(u.id) ||
                  c.usuario.toLowerCase() === u.username.toLowerCase() ||
                  c.email.toLowerCase() === u.email.toLowerCase()
              );
              const parts = (u.nombre_completo || '').trim().split(/\s+/);
              const nombres = base?.nombres || parts.slice(0, Math.max(1, parts.length - 2)).join(' ') || u.nombre_completo;
              const apellidos = base?.apellidos || (parts.length > 2 ? parts.slice(-2).join(' ') : '');
              const keptPassword =
                base?.password && base.password !== '••••••••' ? base.password : '••••••••';
              return {
                id: String(u.id),
                nombres,
                apellidos,
                dni: base?.dni || '00000000',
                cargo: u.cargo || base?.cargo || 'Secretaria Académica y Caja',
                usuario: u.username,
                email: u.email,
                password: keptPassword,
                rol: 'secretaria',
                turnoAsignado: base?.turnoAsignado || 'Mañana',
                activo: Boolean(u.activo),
                fechaCreacion: base?.fechaCreacion || new Date().toISOString().split('T')[0],
                ultimoAcceso: base?.ultimoAcceso,
              };
            });

          // Preservar cuentas creadas localmente que aún no existen en MySQL y reintentar sincronizarlas
          const localOnly = current.filter(
            (c) =>
              c.rol === 'secretaria' &&
              /^sec-\d{10,}$/.test(c.id) &&
              !mapped.some(
                (m) =>
                  m.usuario.toLowerCase() === c.usuario.toLowerCase() ||
                  m.email.toLowerCase() === c.email.toLowerCase()
              )
          );
          const mergedUsers = [...mapped, ...localOnly];
          this.adminUsers.set(mergedUsers);
          persistConfigStorage('cetpro_config_admin_users_2026', mergedUsers);

          for (const pending of localOnly) {
            const passClean = (pending.password || '').trim();
            if (!passClean || passClean === '••••••••') continue;
            this.authApi
              .crearUsuario({
                username: pending.usuario,
                email: pending.email,
                password: passClean,
                nombre_completo: `${pending.nombres} ${pending.apellidos}`.replace(/\s+/g, ' ').trim(),
                cargo: pending.cargo,
                rol: 'secretaria',
                activo: pending.activo,
              })
              .subscribe({
                next: (created) => {
                  const updated = this.adminUsers().map((u) =>
                    u.id === pending.id ? { ...u, id: String(created.id) } : u
                  );
                  this.adminUsers.set(updated);
                  persistConfigStorage('cetpro_config_admin_users_2026', updated);
                },
                error: () => {},
              });
          }
        }
      },
      error: (err) => console.warn('[FastAPI] No se pudo sincronizar usuarios:', err.message),
    });
  }

  savePeriodoConfig(periodo: PeriodoMatriculaConfig): void {
    const prev = this.periodosConfig();
    const existed = prev.some((p) => p.id === periodo.id);
    this.periodosConfig.set(actualizarListaPeriodos(prev, periodo));

    if (typeof window === 'undefined') return;
    const numId = Number(periodo.id);
    const payload = {
      codigo: periodo.codigo,
      nombre: periodo.nombre,
      fecha_inicio: periodo.fechaInicio,
      fecha_cierre: periodo.fechaCierre,
      plazo_dias_reserva: periodo.plazoDiasValidacion,
      activo: periodo.activo,
    };
    if (existed && !isNaN(numId) && numId > 0) {
      this.configApi.actualizarPeriodo(numId, payload).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al actualizar periodo:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.periodosConfig.set(prev);
            persistConfigStorage('cetpro_config_periodos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    } else {
      this.configApi.crearPeriodo(payload).subscribe({
        next: (created) => {
          this.apiService.backendOnline.set(true);
          const synced = this.periodosConfig().map((p) =>
            p.id === periodo.id ? { ...p, id: String(created.id) } : p
          );
          this.periodosConfig.set(synced);
          persistConfigStorage('cetpro_config_periodos_2026', synced);
        },
        error: (err) => {
          console.warn('[FastAPI] Error al crear periodo:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.periodosConfig.set(prev);
            persistConfigStorage('cetpro_config_periodos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  togglePeriodoActivo(id: string): void {
    const prev = this.periodosConfig();
    this.periodosConfig.set(alternarPeriodoActivoEnLista(prev, id));
    const numId = Number(id);
    if (typeof window !== 'undefined' && !isNaN(numId) && numId > 0) {
      this.configApi.togglePeriodo(numId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al alternar periodo:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.periodosConfig.set(prev);
            persistConfigStorage('cetpro_config_periodos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  deletePeriodoConfig(id: string): void {
    const prev = this.periodosConfig();
    this.periodosConfig.set(eliminarPeriodoDeLista(prev, id));
    const numId = Number(id);
    if (typeof window !== 'undefined' && !isNaN(numId) && numId > 0) {
      this.configApi.eliminarPeriodo(numId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al eliminar periodo:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.periodosConfig.set(prev);
            persistConfigStorage('cetpro_config_periodos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  saveCareerConfig(career: Career): void {
    const prev = this.careersConfig();
    const existed = prev.some((c) => c.id === career.id);
    this.careersConfig.set(actualizarListaCarreras(prev, career));

    if (typeof window === 'undefined') return;
    const modulosPayload = (career.modulosConfig || []).map((m) => ({
      numero: m.numero,
      nombre: m.nombre,
      horas: m.horas || 255,
      costo: m.costo ?? career.costoModulo ?? COSTO_MODULO,
      activo: m.activo !== false,
    }));
    if (existed) {
      this.configApi
        .actualizarCarrera(career.id, {
          nombre: career.nombre,
          category: career.category,
          badge: career.badge,
          horas: career.horas,
          cupo_total: career.cupoTotal,
          costo_modulo: career.costoModulo ?? COSTO_MODULO,
          activa: career.activa !== false,
          modulos: modulosPayload,
        })
        .subscribe({
          next: () => this.apiService.backendOnline.set(true),
          error: (err) => {
            console.warn('[FastAPI] Error al actualizar carrera:', err.message);
            if (err?.status && err.status >= 400 && err.status < 500) {
              this.careersConfig.set(prev);
              persistConfigStorage('cetpro_config_careers_2026', prev);
              this.showToast(err.message);
            }
          },
        });
    } else {
      this.configApi
        .crearCarrera({
          nombre: career.nombre,
          numero: career.numero,
          category: career.category,
          badge: career.badge,
          horas: career.horas,
          cupo_total: career.cupoTotal,
          costo_modulo: career.costoModulo ?? COSTO_MODULO,
          activa: career.activa !== false,
          modulo1_nombre: modulosPayload[0]?.nombre,
          modulo2_nombre: modulosPayload[1]?.nombre,
          modulo3_nombre: modulosPayload[2]?.nombre,
          modulo4_nombre: modulosPayload[3]?.nombre,
        })
        .subscribe({
          next: (created) => {
            this.apiService.backendOnline.set(true);
            const next = this.careersConfig().map((c) =>
              c.id === career.id ? { ...c, id: created.id, routeSlug: created.route_slug || created.id } : c
            );
            this.careersConfig.set(next);
            persistConfigStorage('cetpro_config_careers_2026', next);
          },
          error: (err) => {
            console.warn('[FastAPI] Error al crear carrera:', err.message);
            if (err?.status && err.status >= 400 && err.status < 500) {
              this.careersConfig.set(prev);
              persistConfigStorage('cetpro_config_careers_2026', prev);
              this.showToast(err.message);
            }
          },
        });
    }
  }

  toggleCareerActiva(careerId: string): void {
    const prev = this.careersConfig();
    this.careersConfig.set(alternarCarreraActivaEnLista(prev, careerId));
    if (typeof window !== 'undefined') {
      this.configApi.toggleCarrera(careerId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al cambiar estado de carrera:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.careersConfig.set(prev);
            persistConfigStorage('cetpro_config_careers_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  deleteCareerConfig(careerId: string): void {
    const prev = this.careersConfig();
    this.careersConfig.set(eliminarCarreraDeLista(prev, careerId));
    if (typeof window !== 'undefined') {
      this.configApi.eliminarCarrera(careerId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al eliminar carrera:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.careersConfig.set(prev);
            persistConfigStorage('cetpro_config_careers_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  saveModuloForCareer(careerId: string, modulo: ModuloConfig): void {
    const updated = actualizarModuloEnCarrera(this.careersConfig(), careerId, modulo);
    this.careersConfig.set(updated);
    if (typeof window !== 'undefined') {
      const target = updated.find((c) => c.id === careerId);
      if (target?.modulosConfig) {
        this.configApi
          .actualizarCarrera(careerId, {
            modulos: target.modulosConfig.map((m) => ({
              numero: m.numero,
              nombre: m.nombre,
              horas: m.horas || 255,
              costo: m.costo ?? target.costoModulo ?? COSTO_MODULO,
              activo: m.activo !== false,
            })),
          })
          .subscribe({
            next: () => this.apiService.backendOnline.set(true),
            error: (err) => console.warn('[FastAPI] Error al actualizar módulo:', err.message),
          });
      }
    }
  }

  toggleModuloActivo(careerId: string, moduloNumero: number): void {
    this.careersConfig.set(
      alternarModuloActivoEnCarrera(this.careersConfig(), careerId, moduloNumero)
    );
    if (typeof window !== 'undefined') {
      this.configApi.toggleModulo(careerId, moduloNumero).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => console.warn('[FastAPI] Error al alternar módulo:', err.message),
      });
    }
  }

  deleteModuloFromCareer(careerId: string, moduloNumero: number): void {
    const updated = eliminarModuloDeCarreraEnLista(this.careersConfig(), careerId, moduloNumero);
    this.careersConfig.set(updated);
    if (typeof window !== 'undefined') {
      const target = updated.find((c) => c.id === careerId);
      if (target?.modulosConfig) {
        this.configApi
          .actualizarCarrera(careerId, {
            modulos: target.modulosConfig.map((m) => ({
              numero: m.numero,
              nombre: m.nombre,
              horas: m.horas || 255,
              costo: m.costo ?? target.costoModulo ?? COSTO_MODULO,
              activo: m.activo !== false,
            })),
          })
          .subscribe({
            next: () => this.apiService.backendOnline.set(true),
            error: (err) => console.warn('[FastAPI] Error al eliminar módulo:', err.message),
          });
      }
    }
  }

  getModulosByCareerName(careerName: string): ModuloConfig[] {
    const found = this.careersConfig().find(
      (c) => c.nombre === careerName || c.id === careerName
    );
    if (found && found.modulosConfig && found.modulosConfig.length > 0) {
      return found.modulosConfig.filter((m) => m.activo);
    }
    return obtenerModulosDeCarrera(careerName).map((m) => ({
      numero: m.numero,
      nombre: m.nombre,
      competencia: m.nombre,
      horas: 255,
      costo: this.costoModuloActual(),
      activo: true,
    }));
  }

  saveTurnoConfig(turno: TurnoConfig): void {
    const prev = this.turnosConfig();
    const existed = prev.some((t) => t.id === turno.id);
    this.turnosConfig.set(actualizarListaTurnos(prev, turno));

    if (typeof window === 'undefined') return;
    const numId = Number(turno.id);
    const payload = {
      nombre: turno.nombre,
      horario: turno.horario,
      activo: turno.activo,
      descripcion: turno.modalidad,
    };
    if (existed && !isNaN(numId) && numId > 0) {
      this.configApi.actualizarTurno(numId, payload).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al actualizar turno:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.turnosConfig.set(prev);
            persistConfigStorage('cetpro_config_turnos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    } else {
      this.configApi.crearTurno(payload).subscribe({
        next: (created) => {
          this.apiService.backendOnline.set(true);
          const next = this.turnosConfig().map((t) =>
            t.id === turno.id ? { ...t, id: String(created.id) } : t
          );
          this.turnosConfig.set(next);
          persistConfigStorage('cetpro_config_turnos_2026', next);
        },
        error: (err) => {
          console.warn('[FastAPI] Error al crear turno:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.turnosConfig.set(prev);
            persistConfigStorage('cetpro_config_turnos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  toggleTurnoActivo(id: string): void {
    this.turnosConfig.set(alternarTurnoActivoEnLista(this.turnosConfig(), id));
    const numId = Number(id);
    if (typeof window !== 'undefined' && !isNaN(numId) && numId > 0) {
      this.configApi.toggleTurno(numId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => console.warn('[FastAPI] Error al alternar turno:', err.message),
      });
    }
  }

  deleteTurnoConfig(id: string): void {
    const prev = this.turnosConfig();
    this.turnosConfig.set(eliminarTurnoDeLista(prev, id));
    const numId = Number(id);
    if (typeof window !== 'undefined' && !isNaN(numId) && numId > 0) {
      this.configApi.eliminarTurno(numId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al eliminar turno:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.turnosConfig.set(prev);
            persistConfigStorage('cetpro_config_turnos_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  saveCostosConfig(config: CostoGeneralConfig): void {
    const normalized = normalizarYGuardarCostos(config);
    this.costosConfig.set(normalized);
    if (typeof window !== 'undefined') {
      const costoTotal = Number(normalized.costoBaseModulo || COSTO_MODULO);
      this.configApi
        .actualizarCostos({
          costo_total: costoTotal,
          pago_parcial_permitido: normalized.permitirPagoParcial,
          porcentaje_parcial: normalized.porcentajeMinimoAceptacion || 50,
          monto_parcial: Number((costoTotal / 2).toFixed(2)),
          aplicar_global: false,
          plazo_dias_reserva: normalized.plazoDiasReserva || 5,
        })
        .subscribe({
          next: () => this.apiService.backendOnline.set(true),
          error: (err) => console.warn('[FastAPI] Error al guardar costos:', err.message),
        });
    }
  }

  applyCostoBaseToAllModules(nuevoCostoBase: number): void {
    const { nextCostos, nextCareers } = aplicarCostoBaseGlobal(
      this.costosConfig(),
      this.careersConfig(),
      nuevoCostoBase
    );
    this.costosConfig.set(nextCostos);
    this.careersConfig.set(nextCareers);

    if (typeof window !== 'undefined') {
      const costoTotal = Number(nextCostos.costoBaseModulo || COSTO_MODULO);
      this.configApi
        .actualizarCostos({
          costo_total: costoTotal,
          pago_parcial_permitido: nextCostos.permitirPagoParcial,
          porcentaje_parcial: nextCostos.porcentajeMinimoAceptacion || 50,
          monto_parcial: Number((costoTotal / 2).toFixed(2)),
          aplicar_global: true,
          plazo_dias_reserva: nextCostos.plazoDiasReserva || 5,
        })
        .subscribe({
          next: () => this.apiService.backendOnline.set(true),
          error: (err) => console.warn('[FastAPI] Error al aplicar costo global:', err.message),
        });
    }
  }

  saveAdminUser(user: AdminUserAccount, successToast?: string): void {
    this.userSyncError.set(null);
    const prev = this.adminUsers();
    const existed = prev.some((u) => u.id === user.id);
    this.adminUsers.set(actualizarListaAdminUsers(prev, user));

    if (typeof window === 'undefined') {
      if (successToast) this.showToast(successToast);
      return;
    }

    const numId = Number(user.id);
    const nombreCompleto = `${user.nombres} ${user.apellidos}`.replace(/\s+/g, ' ').trim();
    const passClean = (user.password || '').trim();
    const hasNewPass = Boolean(passClean && passClean !== '••••••••');

    if (existed && !isNaN(numId) && numId > 0) {
      this.authApi
        .actualizarUsuario(numId, {
          username: user.usuario,
          email: user.email,
          nombre_completo: nombreCompleto,
          cargo: user.cargo,
          rol: user.rol,
          activo: user.activo,
          ...(hasNewPass ? { password: passClean } : {}),
        })
        .subscribe({
          next: () => {
            this.apiService.backendOnline.set(true);
            if (successToast) this.showToast(successToast);
          },
          error: (err) => {
            console.warn('[FastAPI] Error al actualizar usuario:', err.message);
            if (err?.status && err.status >= 400 && err.status < 500) {
              this.adminUsers.set(prev);
              persistConfigStorage('cetpro_config_admin_users_2026', prev);
              this.userSyncError.set(err.message);
              this.showToast(err.message);
            } else {
              if (err?.status >= 500) {
                this.userSyncError.set(
                  'El servidor FastAPI devolvió error interno al actualizar en MySQL. Reinicie el backend actualizado para guardar en la base de datos.'
                );
              }
              if (successToast) this.showToast(successToast);
            }
          },
        });
    } else {
      this.authApi
        .crearUsuario({
          username: user.usuario,
          email: user.email,
          password: hasNewPass ? passClean : 'Cetpro2026',
          nombre_completo: nombreCompleto,
          cargo: user.cargo,
          rol: user.rol,
          activo: user.activo,
        })
        .subscribe({
          next: (created) => {
            this.apiService.backendOnline.set(true);
            const next = this.adminUsers().map((u) =>
              u.id === user.id ? { ...u, id: String(created.id) } : u
            );
            this.adminUsers.set(next);
            persistConfigStorage('cetpro_config_admin_users_2026', next);
            if (successToast) this.showToast(successToast);
          },
          error: (err) => {
            console.warn('[FastAPI] Error al crear usuario:', err.message);
            if (err?.status && err.status >= 400 && err.status < 500) {
              this.adminUsers.set(prev);
              persistConfigStorage('cetpro_config_admin_users_2026', prev);
              this.userSyncError.set(err.message);
              this.showToast(err.message);
            } else {
              if (err?.status >= 500) {
                this.userSyncError.set(
                  'Se guardó localmente, pero el servidor FastAPI devolvió error al registrar en MySQL. Verifique que el backend actualizado esté ejecutándose.'
                );
              }
              if (successToast) this.showToast(successToast);
            }
          },
        });
    }
  }

  toggleAdminUserActive(id: string): void {
    const prev = this.adminUsers();
    this.adminUsers.set(alternarAdminUserActivoEnLista(prev, id));
    const numId = Number(id);
    if (typeof window !== 'undefined' && !isNaN(numId) && numId > 0) {
      this.authApi.toggleUsuario(numId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al cambiar estado de usuario:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.adminUsers.set(prev);
            persistConfigStorage('cetpro_config_admin_users_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  deleteAdminUser(id: string): void {
    const prev = this.adminUsers();
    this.adminUsers.set(eliminarAdminUserDeLista(prev, id));
    const numId = Number(id);
    if (typeof window !== 'undefined' && !isNaN(numId) && numId > 0) {
      this.authApi.eliminarUsuario(numId).subscribe({
        next: () => this.apiService.backendOnline.set(true),
        error: (err) => {
          console.warn('[FastAPI] Error al eliminar usuario:', err.message);
          if (err?.status && err.status >= 400 && err.status < 500) {
            this.adminUsers.set(prev);
            persistConfigStorage('cetpro_config_admin_users_2026', prev);
            this.showToast(err.message);
          }
        },
      });
    }
  }

  authenticateUser(
    role: UserRole,
    identifier: string,
    passwordInput: string
  ): { ok: boolean; error?: string; account?: AdminUserAccount } {
    const res = validarCredencialesLogin(
      role,
      identifier,
      passwordInput,
      this.secretariaAccounts()
    );
    if (!res.ok) return { ok: false, error: res.error };
    if (role === 'directorado') {
      this.loginSuccess('directorado');
      return { ok: true };
    }
    if (res.updatedAccount) {
      this.adminUsers.set(actualizarListaAdminUsers(this.adminUsers(), res.updatedAccount));
      this.currentAdminUser.set(res.updatedAccount);
    }
    this.loginSuccess('secretaria');
    return { ok: true, account: res.updatedAccount };
  }

  private persistMatriculas(list: MatriculaRecord[]): void {
    this.matriculas.set(list);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('cetpro_matriculas_v4_2026', JSON.stringify(list));
      } catch (e) {
        console.error('Error saving to localStorage', e);
      }
    }
  }

  showToast(msg: string): void {
    this.toastMessage.set(msg);
    setTimeout(() => {
      if (this.toastMessage() === msg) this.toastMessage.set(null);
    }, 3500);
  }

  loginSuccess(role: UserRole): void {
    this.currentUserRole.set(role);
    this.isAuthenticated.set(true);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('cetpro_auth_session', 'true');
        localStorage.setItem('cetpro_auth_role', role);
      } catch {}
    }
  }

  logout(): void {
    this.isAuthenticated.set(false);
    this.currentAdminUser.set(null);
    this.authApi.logout();
  }

  addMatricula(newRecord: MatriculaRecord): void {
    const defaultCost = this.getCostoForCareerAndModulo(
      newRecord.carrera,
      newRecord.moduloNumero || 1
    );
    const normalized = normalizarMatriculaRecord(newRecord, defaultCost);
    this.markUnsyncedMatriculaId(normalized.id);
    this.persistMatriculas([normalized, ...this.matriculas()]);

    if (typeof window === 'undefined') return;
    try {
      this.matriculaApi
        .registrar(this.buildMatriculaCreatePayload(normalized))
        .subscribe({
          next: (res) => {
            this.apiService.backendOnline.set(true);
            this.clearUnsyncedMatriculaId(normalized.id);
            this.clearUnsyncedMatriculaId(res.id);
            console.log(`[FastAPI] Matrícula ${res.id} guardada en MySQL`);
            const syncedRec = this.mapBackendMatriculaToRecord(res);
            const updated = this.matriculas().map((m) =>
              m.id === normalized.id ? syncedRec : m
            );
            this.persistMatriculas(updated);
            if (this.submittedMatriculaRecord()?.id === normalized.id) {
              this.submittedMatriculaRecord.set(syncedRec);
            }
          },
          error: (err) => {
            console.warn('[FastAPI] Error al registrar matrícula:', err.message);
            if (err?.status && err.status >= 400 && err.status < 500) {
              this.clearUnsyncedMatriculaId(normalized.id);
              this.persistMatriculas(this.matriculas().filter((m) => m.id !== normalized.id));
              this.showToast(err.message);
            } else if (err?.status >= 500) {
              this.showToast(
                'Se guardó localmente, pero el servidor FastAPI devolvió un error al registrar en MySQL. Reinicie el backend actualizado.'
              );
            }
          },
        });
    } catch {}
  }

  updateMatricula(updated: MatriculaRecord, syncBackend = true): void {
    const defaultCost = this.getCostoForCareerAndModulo(
      updated.carrera,
      updated.moduloNumero || 1
    );
    const normalized = normalizarMatriculaRecord(updated, defaultCost);
    const next = this.matriculas().map((m) => (m.id === normalized.id ? normalized : m));
    this.persistMatriculas(next);

    if (!syncBackend || typeof window === 'undefined') return;

    try {
      const rawAny = normalized as any;
      const cleanBirth =
        rawAny.fechaNacimiento && String(rawAny.fechaNacimiento).trim()
          ? String(rawAny.fechaNacimiento).trim().slice(0, 10)
          : undefined;
      this.matriculaApi
        .actualizar(normalized.id, {
          carrera_nombre: normalized.carrera,
          modulo_numero: normalized.moduloNumero,
          modulo_nombre: normalized.modulo || `Módulo ${normalized.moduloNumero || 1}`,
          turno: normalized.turno,
          periodo: normalized.periodo,
          estado: normalized.estado,
          estado_pago: normalized.estadoPago,
          monto_total: normalized.monto,
          saldo_pendiente: normalized.saldoPendiente,
          nombres: rawAny.nombresCompletos || undefined,
          apellido_paterno: rawAny.apellidoPaterno || undefined,
          apellido_materno: rawAny.apellidoMaterno || undefined,
          fecha_nacimiento: cleanBirth,
          edad: rawAny.edad ? Number(rawAny.edad) : undefined,
          sexo: rawAny.sexo || undefined,
          estado_civil: rawAny.estadoCivil || undefined,
          grado_instruccion: rawAny.gradoInstruccion || undefined,
          telefono: normalized.telefono,
          email: normalized.email,
          domicilio: rawAny.domicilio,
          departamento: rawAny.region || undefined,
          provincia: rawAny.provincia || undefined,
          distrito: rawAny.distrito || undefined,
        })
        .subscribe({
          next: () => {
            this.apiService.backendOnline.set(true);
            console.log(`[FastAPI] Matrícula ${normalized.id} actualizada en MySQL`);
          },
          error: (err) => console.warn('[FastAPI] Actualización local activa:', err.message),
        });
    } catch {}
  }

  deleteMatricula(id: string): void {
    const prev = this.matriculas();
    const target = prev.find((m) => m.id === id);
    if (!target) return;
    this.deleteStudent(target.dni);
  }

  deleteStudent(dni: string): boolean {
    const cleanDni = dni.trim();
    const prev = this.matriculas();
    const activeRecordsForDni = prev.filter(
      (m) => m.dni.trim() === cleanDni && m.estadoEstudiante !== 'ELIMINADO'
    );

    if (!this.tienePagoOHistorial(activeRecordsForDni)) {
      const next = prev.filter(
        (m) => !(m.dni.trim() === cleanDni && m.estadoEstudiante !== 'ELIMINADO')
      );
      for (const r of activeRecordsForDni) {
        this.clearUnsyncedMatriculaId(r.id);
      }
      this.persistMatriculas(next);
      if (typeof window !== 'undefined') {
        this.estudiantesApi.eliminarPermanente(cleanDni).subscribe({
          next: (res) => {
            this.apiService.backendOnline.set(true);
            console.log(`[FastAPI] ${res.mensaje}`);
          },
          error: (err) => console.warn('[FastAPI] Eliminación en MySQL:', err.message),
        });
      }
      return false;
    }

    const next = cambiarEstadoEstudianteLogico(
      prev,
      cleanDni,
      'ELIMINADO',
      'Eliminado lógicamente desde el directorio de estudiantes'
    );
    this.persistMatriculas(next);
    if (typeof window !== 'undefined') {
      this.estudiantesApi
        .cambiarEstado(cleanDni, {
          nuevo_estado: 'ELIMINADO',
          motivo: 'Eliminado lógicamente desde el directorio de estudiantes',
        })
        .subscribe({
          next: () => {
            this.apiService.backendOnline.set(true);
            console.log(`[FastAPI] Estudiante ${cleanDni} marcado como ELIMINADO en MySQL`);
          },
          error: (err) => console.warn('[FastAPI] Baja lógica en MySQL:', err.message),
        });
    }
    return true;
  }

  changeStudentStatus(
    dni: string,
    nuevoEstado: 'ACTIVO' | 'RETIRADO' | 'ELIMINADO',
    motivo?: string
  ): void {
    const next = cambiarEstadoEstudianteLogico(this.matriculas(), dni, nuevoEstado, motivo);
    this.persistMatriculas(next);

    try {
      this.estudiantesApi
        .cambiarEstado(dni, {
          nuevo_estado: nuevoEstado,
          motivo: motivo || 'Cambio de estado desde el panel de Secretaría',
        })
        .subscribe({
          next: () => console.log(`[FastAPI] Estado de estudiante ${dni} actualizado a ${nuevoEstado}`),
          error: (err) => console.warn('[FastAPI] Modo local activo:', err.message),
        });
    } catch {}
  }

  permanentlyDeleteStudent(dni: string): void {
    const cleanDni = dni.trim();
    const prev = this.matriculas();
    const isRetirado = prev.some(
      (m) => m.dni.trim() === cleanDni && m.estadoEstudiante === 'RETIRADO'
    );
    if (isRetirado) return;

    const next = prev.filter((m) => m.dni.trim() !== cleanDni);
    this.persistMatriculas(next);

    try {
      this.estudiantesApi.eliminarPermanente(cleanDni).subscribe({
        next: (res) => console.log(`[FastAPI] ${res.mensaje}`),
        error: (err) => console.warn('[FastAPI] Eliminación definitiva local activa:', err.message),
      });
    } catch {}
  }

  vaciarPapeleraEliminados(): void {
    const prev = this.matriculas();
    const next = prev.filter((m) => m.estadoEstudiante !== 'ELIMINADO');
    this.persistMatriculas(next);

    try {
      this.estudiantesApi.vaciarPapelera().subscribe({
        next: (res) => console.log(`[FastAPI] ${res.mensaje}`),
        error: (err) => console.warn('[FastAPI] Vaciado local activo:', err.message),
      });
    } catch {}
  }

  resetData(): void {
    this.persistMatriculas([]);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('cetpro_matriculas_2026');
      localStorage.removeItem('cetpro_matriculas_clean_2026');
      localStorage.removeItem('cetpro_matriculas_v2_2026');
      localStorage.removeItem('cetpro_matriculas_v3_2026');
      localStorage.removeItem('cetpro_matriculas_v4_2026');
    }
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.filterCareer.set('all');
    this.filterModulo.set('all');
    this.filterTurno.set('all');
    this.filterPeriodo.set('all');
    this.filterStatus.set('all');
  }
}

@Component({
  selector: 'app-dashboard-secretariado',
  imports: [
    CommonModule,
    FormsModule,
    RouterOutlet,
    MatriculasComponent,
    MatriculasPagadasComponent,
    EstudiantesActivosComponent,
    RetiradosEliminadosComponent,
  ],
  templateUrl: './dashboard-secretariado.html',
  styleUrl: './dashboard-secretariado.css',
})
export class DashboardSecretariadoComponent {
  readonly svc = inject(MatriculaService);
  private readonly router = inject(Router);

  constructor() {
    if (typeof window !== 'undefined') {
      this.svc.refreshFromBackend();
    }
  }

  readonly logo = INSTITUTIONAL_LOGO;
  get careers() {
    return this.svc.activeCareersConfig();
  }
  get costoModulo(): number {
    return this.svc.costoModuloActual();
  }
  get pagoParcial50(): number {
    return this.svc.pagoParcialActual();
  }

  readonly activeMatriculasFiltered = computed(() => {
    const fCareer = this.svc.filterCareer();
    const fTurno = this.svc.filterTurno();
    const fModulo = this.svc.filterModulo();
    const fPeriodo = this.svc.filterPeriodo();
    return this.svc.activeMatriculas().filter((m) => {
      const matchesCareer = fCareer === 'all' || m.carrera === fCareer;
      const matchesTurno = fTurno === 'all' || normalizarTurno(m.turno) === fTurno;
      const matchesModulo =
        fModulo === 'all' ||
        m.modulo === fModulo ||
        `Módulo ${m.moduloNumero || 1}` === fModulo ||
        String(m.moduloNumero) === fModulo;
      const matchesPeriodo =
        fPeriodo === 'all' || (m.periodo || '2026-I') === fPeriodo;
      return matchesCareer && matchesTurno && matchesModulo && matchesPeriodo;
    });
  });

  // Computed counts for KPI cards and horizontal tabs
  readonly totalMatriculas = computed(
    () => this.activeMatriculasFiltered().length
  );
  readonly totalPagadas = computed(
    () =>
      this.activeMatriculasFiltered().filter((m) => m.estado === 'PAGADO')
        .length
  );
  readonly totalParciales = computed(
    () =>
      this.activeMatriculasFiltered().filter(
        (m) =>
          m.estado === 'PAGO PARCIAL' ||
          (m.estado !== 'PAGADO' &&
            m.montoPagado !== undefined &&
            m.montoPagado > 0)
      ).length
  );
  readonly totalPendientes = computed(
    () =>
      this.activeMatriculasFiltered().filter(
        (m) =>
          m.estado === 'PENDIENTE DE PAGO' ||
          m.estado === 'PENDIENTE' ||
          m.estado === 'PAGO PARCIAL' ||
          m.estado === 'VENCIDA'
      ).length
  );
  readonly totalRecaudado = computed(() =>
    this.activeMatriculasFiltered().reduce(
      (acc, curr) =>
        acc +
        (typeof curr.montoPagado === 'number'
          ? curr.montoPagado
          : curr.estado === 'PAGADO'
          ? curr.monto || this.svc.getCostoForCareerAndModulo(curr.carrera, curr.moduloNumero)
          : 0),
      0
    )
  );
  readonly totalPrematriculas = computed(
    () =>
      this.activeMatriculasFiltered().filter(
        (m) =>
          m.esPrematricula ||
          m.tipo === 'PREMATRICULA' ||
          (m.moduloNumero !== undefined && m.moduloNumero > 1)
      ).length
  );
  readonly totalEstudiantesActivos = computed(() => {
    const fCareer = this.svc.filterCareer();
    const fModulo = this.svc.filterModulo();
    const fTurno = this.svc.filterTurno();
    return this.svc.uniqueStudents().filter((s) => {
      const matchesCareer = fCareer === 'all' || s.carrera === fCareer;
      const matchesModulo =
        fModulo === 'all' ||
        s.ultimoModulo === fModulo ||
        `Módulo ${s.ultimoModuloNumero || 1}` === fModulo ||
        (s.matriculas || []).some(
          (m) =>
            m.modulo === fModulo ||
            `Módulo ${m.moduloNumero || 1}` === fModulo ||
            (m.modulo || '').startsWith(fModulo)
        );
      const matchesTurno =
        fTurno === 'all' ||
        normalizarTurno(s.turno) === fTurno ||
        (s.matriculas || []).some((m) => normalizarTurno(m.turno) === fTurno);
      return matchesCareer && matchesModulo && matchesTurno;
    }).length;
  });
  readonly totalRetirados = computed(
    () => this.svc.retiredOrDeletedStudents().length
  );

  isTabActive(segment: string): boolean {
    const url = this.router.url.split('?')[0];
    if (segment === 'matriculas') {
      return (
        url === '/iniciarsesion/dashboard-secretariado' ||
        url === '/iniciarsesion/dashboard-secretariado/matriculas' ||
        url === '/iniciarsesion/dashboard' ||
        url === '/iniciarsesion/dashboard/matriculas'
      );
    }
    return (
      url === `/iniciarsesion/dashboard-secretariado/${segment}` ||
      url === `/iniciarsesion/dashboard/${segment}`
    );
  }

  selectTab(segment: string, statusFilter = 'all'): void {
    this.svc.filterStatus.set(statusFilter);
    if (segment === 'configuracion') {
      this.svc.directoradoViewMode.set('configuracion');
      this.router.navigate(['/iniciarsesion/dashboard-directivo']);
      return;
    }
    if (this.svc.currentUserRole() === 'directorado') {
      this.svc.directoradoViewMode.set('sistema');
    }
    this.router.navigate([`/iniciarsesion/dashboard-secretariado/${segment}`]);
  }

  irAConfiguracionDirectorado(): void {
    this.svc.directoradoViewMode.set('configuracion');
    this.router.navigate(['/iniciarsesion/dashboard-directivo']);
  }

  irASistemaMatriculaDirectorado(segment = 'matriculas'): void {
    this.svc.directoradoViewMode.set('sistema');
    this.router.navigate([`/iniciarsesion/dashboard-secretariado/${segment}`]);
  }

  volverAlMenuDirectorado(): void {
    this.svc.directoradoViewMode.set('menu');
    this.router.navigate(['/iniciarsesion/dashboard-directivo']);
  }

  toggleAdminRole(): void {
    const nextRole =
      this.svc.currentUserRole() === 'directorado' ? 'secretaria' : 'directorado';
    this.svc.loginSuccess(nextRole);
    if (nextRole === 'secretaria') {
      this.router.navigate(['/iniciarsesion/dashboard-secretariado/matriculas']);
    } else {
      this.router.navigate(['/iniciarsesion/dashboard-directivo']);
    }
    this.svc.showToast(
      `Vista cambiada a Rol: ${
        nextRole === 'directorado' ? 'DIRECTIVO' : 'SECRETARÍA'
      }`
    );
  }

  goToPrematricula(): void {
    this.router.navigate(['/prematricula']);
  }

  exportCSV(): void {
    if (this.isTabActive('estudiantes-activos')) {
      exportEstudiantesActivosCSV(filterEstudiantesActivos(this.svc));
      this.svc.showToast('Estudiantes Activos exportados correctamente en formato CSV');
      return;
    }

    if (this.isTabActive('retirados-eliminados')) {
      exportRetiradosEliminadosCSV(filterRetiradosEliminados(this.svc));
      this.svc.showToast('Retirados y Eliminados exportados correctamente en formato CSV');
      return;
    }

    if (this.isTabActive('matriculas-pagadas')) {
      const paidBase = this.svc
        .activeMatriculas()
        .filter(
          (m) =>
            m.estado === 'PAGADO' ||
            m.estado === 'PAGO PARCIAL' ||
            (m.montoPagado !== undefined && m.montoPagado > 0)
        );
      exportMatriculasPagadasCSV(filterMatriculaRecords(paidBase, this.svc, false));
      this.svc.showToast('Matrículas Pagadas exportadas correctamente en formato CSV');
      return;
    }

    if (this.isTabActive('prematriculas')) {
      const preBase = this.svc
        .activeMatriculas()
        .filter(
          (m) =>
            m.esPrematricula ||
            m.tipo === 'PREMATRICULA' ||
            (m.moduloNumero !== undefined && m.moduloNumero > 1)
        );
      exportPrematriculasCSV(filterMatriculaRecords(preBase, this.svc, true));
      this.svc.showToast('Prematrículas exportadas correctamente en formato CSV');
      return;
    }

    exportMatriculasCSV(filterMatriculaRecords(this.svc.activeMatriculas(), this.svc, true));
    this.svc.showToast('Matrículas exportadas correctamente en formato CSV');
  }

  goToPublicHome(): void {
    this.router.navigate(['/inicio']);
  }

  logout(): void {
    this.svc.logout();
    this.svc.showToast('Sesión cerrada correctamente');
    this.router.navigate(['/inicio']);
  }

  resetDemoData(): void {
    this.svc.resetData();
    this.svc.showToast('Padrón restaurado a los valores originales');
  }
}

export { DashboardSecretariadoComponent as DashboardComponent };


