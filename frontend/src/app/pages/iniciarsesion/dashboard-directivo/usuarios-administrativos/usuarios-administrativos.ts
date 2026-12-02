import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatriculaService } from '../../dashboard-secretariado/dashboard-secretariado';
import { persistConfigStorage } from '../periodos-matricula/periodos-matricula';

export type UserRole = 'secretaria' | 'directorado';

export interface AdminUserAccount {
  id: string;
  nombres: string;
  apellidos: string;
  dni: string;
  cargo: string;
  usuario: string;
  email: string;
  password: string;
  rol: UserRole;
  turnoAsignado: string;
  activo: boolean;
  fechaCreacion: string;
  ultimoAcceso?: string;
}

export const DEFAULT_ADMIN_USERS: AdminUserAccount[] = [
  {
    id: 'sec-001',
    nombres: 'María Elena',
    apellidos: 'Quispe Huamán',
    dni: '42859103',
    cargo: 'Secretaria Académica - Ventanilla 1',
    usuario: 'secretaria',
    email: 'secretaria@cetprolalibertad.edu.pe',
    password: 'secretaria2026',
    rol: 'secretaria',
    turnoAsignado: 'Mañana',
    activo: true,
    fechaCreacion: '2026-01-10',
    ultimoAcceso: '2026-09-28 08:15',
  },
  {
    id: 'sec-002',
    nombres: 'Carmen Rosa',
    apellidos: 'Mendoza Ayala',
    dni: '45192837',
    cargo: 'Secretaria de Tesorería y Caja - Ventanilla 2',
    usuario: 'cmendoza',
    email: 'caja@cetprolalibertad.edu.pe',
    password: 'caja2026',
    rol: 'secretaria',
    turnoAsignado: 'Tarde',
    activo: true,
    fechaCreacion: '2026-01-15',
    ultimoAcceso: '2026-09-27 15:40',
  },
  {
    id: 'sec-003',
    nombres: 'Ana Lucía',
    apellidos: 'Rojas Cárdenas',
    dni: '47382910',
    cargo: 'Secretaria de Registro y Certificación - Ventanilla 3',
    usuario: 'arojas',
    email: 'arojas@cetprolalibertad.edu.pe',
    password: 'cetpro2026',
    rol: 'secretaria',
    turnoAsignado: 'Mañana y Tarde',
    activo: true,
    fechaCreacion: '2026-02-01',
    ultimoAcceso: '2026-09-29 11:20',
  },
];

export function loadInitialAdminUsersStorage(): AdminUserAccount[] {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('cetpro_config_admin_users_2026');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
  }
  return DEFAULT_ADMIN_USERS;
}

export function actualizarListaAdminUsers(
  list: AdminUserAccount[],
  user: AdminUserAccount
): AdminUserAccount[] {
  const exists = list.some((u) => u.id === user.id);
  const next = exists
    ? list.map((u) => (u.id === user.id ? { ...user } : u))
    : [...list, { ...user }];
  persistConfigStorage('cetpro_config_admin_users_2026', next);
  return next;
}

export function alternarAdminUserActivoEnLista(
  list: AdminUserAccount[],
  id: string
): AdminUserAccount[] {
  const next = list.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u));
  persistConfigStorage('cetpro_config_admin_users_2026', next);
  return next;
}

export function eliminarAdminUserDeLista(
  list: AdminUserAccount[],
  id: string
): AdminUserAccount[] {
  const next = list.filter((u) => u.id !== id);
  persistConfigStorage('cetpro_config_admin_users_2026', next);
  return next;
}

export function validarCredencialesLogin(
  role: UserRole,
  identifier: string,
  passwordInput: string,
  secretariaAccounts: AdminUserAccount[]
): { ok: boolean; error?: string; updatedAccount?: AdminUserAccount } {
  if (role === 'directorado') {
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (passwordInput || '').trim();
    const validEmails = ['direcotiado@gmail.com', 'director@cetprolalibertad.edu.pe', 'director'];
    const isUserValid = validEmails.includes(cleanId);
    const isPassValid = cleanPass === 'Xak29874#' || cleanPass === 'director2026';
    if (!isUserValid || !isPassValid) {
      return {
        ok: false,
        error: 'Credenciales inválidas para Directorado. Verifique usuario/correo y contraseña (direcotiado@gmail.com).',
      };
    }
    return { ok: true };
  }

  const cleanId = (identifier || '').trim().toLowerCase();
  const matched = secretariaAccounts.find(
    (u) =>
      u.usuario.toLowerCase() === cleanId ||
      u.email.toLowerCase() === cleanId
  );

  if (!matched) {
    return {
      ok: false,
      error:
        'No se encontró ninguna cuenta de Secretaría con ese usuario o correo. Verifique las cuentas creadas por el Directorado.',
    };
  }

  if (!matched.activo) {
    return {
      ok: false,
      error: `La cuenta de la secretaria "${matched.nombres} ${matched.apellidos}" (${matched.usuario}) se encuentra DESACTIVADA por el Directorado.`,
    };
  }

  if ((passwordInput || '').trim() !== (matched.password || '').trim()) {
    return {
      ok: false,
      error: 'La contraseña ingresada es incorrecta para esta cuenta de Secretaría.',
    };
  }

  const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
  const updatedAccount: AdminUserAccount = { ...matched, ultimoAcceso: nowStr };
  return { ok: true, updatedAccount };
}

@Component({
  selector: 'app-usuarios-administrativos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios-administrativos.html',
  styleUrl: './usuarios-administrativos.css',
})
export class UsuariosAdministrativosComponent {
  readonly svc = inject(MatriculaService);

  readonly showUserModal = signal<boolean>(false);
  readonly isEditingUser = signal<boolean>(false);
  readonly deletingUserTarget = signal<AdminUserAccount | null>(null);
  readonly visiblePasswords = signal<Record<string, boolean>>({});
  readonly showFormPassword = signal<boolean>(true);
  readonly userForm = signal<AdminUserAccount>({
    id: '',
    nombres: '',
    apellidos: '',
    dni: '',
    cargo: 'Secretaria Académica y Caja',
    usuario: '',
    email: '',
    password: '',
    rol: 'secretaria',
    turnoAsignado: 'Mañana',
    activo: true,
    fechaCreacion: new Date().toISOString().split('T')[0],
  });

  openNewUserModal(): void {
    this.isEditingUser.set(false);
    this.showFormPassword.set(true);
    this.userForm.set({
      id: `sec-${Date.now()}`,
      nombres: '',
      apellidos: '',
      dni: '',
      cargo: 'Secretaria Académica y Caja',
      usuario: '',
      email: '',
      password: '',
      rol: 'secretaria',
      turnoAsignado: 'Mañana',
      activo: true,
      fechaCreacion: new Date().toISOString().split('T')[0],
    });
    this.showUserModal.set(true);
  }

  openEditUserModal(u: AdminUserAccount): void {
    this.isEditingUser.set(true);
    this.showFormPassword.set(true);
    this.userForm.set({ ...u });
    this.showUserModal.set(true);
  }

  updateUserField(field: keyof AdminUserAccount, value: any): void {
    const cleanVal =
      field === 'dni' ? String(value || '').replace(/\D/g, '').slice(0, 8) : value;
    this.userForm.update((prev) => {
      const next = { ...prev, [field]: cleanVal };
      if (field === 'usuario' && !this.isEditingUser()) {
        const slug = String(cleanVal).trim().toLowerCase().replace(/\s+/g, '');
        if (slug && (!prev.email || prev.email.endsWith('@cetprolalibertad.edu.pe'))) {
          next.email = `${slug}@cetprolalibertad.edu.pe`;
        }
      }
      return next;
    });
  }

  generateRandomPassword(): void {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.userForm.update((prev) => ({
      ...prev,
      password: `Cetpro${randomNum}`,
    }));
  }

  saveUser(event: Event): void {
    event.preventDefault();
    const u = this.userForm();
    if (!u.nombres.trim() || !u.usuario.trim() || !u.password.trim()) {
      this.svc.showToast('Complete nombres, usuario y contraseña para guardar la cuenta.');
      return;
    }
    const cleanUsername = u.usuario.trim().toLowerCase();
    const emailFinal = (
      u.email.trim() || `${cleanUsername}@cetprolalibertad.edu.pe`
    ).toLowerCase();
    const msg = this.isEditingUser()
      ? `Cuenta de secretaria "${cleanUsername}" actualizada correctamente.`
      : `Cuenta creada para "${u.nombres.trim()} ${u.apellidos.trim()}" (Usuario: ${cleanUsername}).`;

    this.svc.saveAdminUser(
      {
        ...u,
        nombres: u.nombres.trim(),
        apellidos: u.apellidos.trim(),
        dni: u.dni.trim() || '00000000',
        cargo: u.cargo.trim() || 'Secretaria Académica',
        usuario: cleanUsername,
        email: emailFinal,
        password: u.password.trim(),
        rol: 'secretaria',
      },
      msg
    );
    this.showUserModal.set(false);
  }

  toggleUserActiveStatus(u: AdminUserAccount): void {
    this.svc.toggleAdminUserActive(u.id);
    const stateLabel = u.activo ? 'DESACTIVADA' : 'ACTIVADA';
    this.svc.showToast(
      `Cuenta "${u.usuario}" (${u.nombres} ${u.apellidos}) ${stateLabel}.`
    );
  }

  confirmDeleteUser(): void {
    const target = this.deletingUserTarget();
    if (!target) return;
    this.svc.deleteAdminUser(target.id);
    this.deletingUserTarget.set(null);
    this.svc.showToast(
      `Cuenta de secretaria "${target.usuario}" eliminada permanentemente.`
    );
  }

  togglePasswordVisibility(userId: string): void {
    this.visiblePasswords.update((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  }
}
