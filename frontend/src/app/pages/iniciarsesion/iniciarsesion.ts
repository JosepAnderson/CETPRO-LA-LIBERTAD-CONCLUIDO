import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../components/header/header';
import { UserRole, validarCredencialesLogin } from './dashboard-directivo/usuarios-administrativos/usuarios-administrativos';
import { MatriculaService } from './dashboard-secretariado/dashboard-secretariado';

export { validarCredencialesLogin };

@Component({
  selector: 'app-iniciarsesion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './iniciarsesion.html',
  styleUrl: './iniciarsesion.css',
})
export class IniciarsesionComponent {
  private readonly router = inject(Router);
  readonly matriculaService = inject(MatriculaService);

  readonly logo = INSTITUTIONAL_LOGO;
  readonly role = signal<UserRole>('secretaria');
  email = '';
  password = '';
  readonly showPassword = signal<boolean>(false);
  rememberMe = true;
  readonly loading = signal<boolean>(false);
  readonly loginError = signal<string | null>(null);

  selectRole(newRole: UserRole): void {
    this.role.set(newRole);
    this.loginError.set(null);
    this.showPassword.set(false);
    this.email = '';
    this.password = '';
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  private completeLoginNavigation(targetRole: UserRole): void {
    if (targetRole === 'directorado') {
      this.matriculaService.directoradoViewMode.set('menu');
      this.router.navigate(['/iniciarsesion/dashboard-directivo']);
    } else {
      this.matriculaService.directoradoViewMode.set('sistema');
      this.router.navigate(['/iniciarsesion/dashboard-secretariado/matriculas']);
    }

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  handleLogin(): void {
    this.loginError.set(null);
    this.loading.set(true);

    const selectedRole = this.role();
    const cleanId = (this.email || '').trim();
    const cleanPass = (this.password || '').trim();

    this.matriculaService.authApi.login(cleanId, cleanPass).subscribe({
      next: (res) => {
        if (res.rol !== selectedRole) {
          this.matriculaService.authApi.logout();
          this.loading.set(false);
          this.loginError.set(
            `Esta cuenta pertenece al rol "${res.rol === 'directorado' ? 'Directorado' : 'Secretaría'}". Seleccione la pestaña correspondiente.`
          );
          return;
        }

        this.matriculaService.loginSuccess(res.rol);
        if (res.rol === 'secretaria') {
          const matched = this.matriculaService
            .secretariaAccounts()
            .find((u) => u.usuario.toLowerCase() === res.username.toLowerCase());
          const parts = (res.nombre_completo || '').trim().split(/\s+/);
          this.matriculaService.currentAdminUser.set(
            matched || {
              id: String(res.id ?? res.username),
              nombres: parts.slice(0, Math.max(1, parts.length - 2)).join(' ') || res.nombre_completo,
              apellidos: parts.length > 2 ? parts.slice(-2).join(' ') : '',
              dni: '00000000',
              cargo: res.cargo || 'Secretaria Académica',
              usuario: res.username,
              email: res.email,
              password: '',
              rol: 'secretaria',
              turnoAsignado: 'Mañana',
              activo: true,
              fechaCreacion: new Date().toISOString().split('T')[0],
            }
          );
        }

        this.matriculaService.syncFromBackend();
        this.loading.set(false);
        this.completeLoginNavigation(res.rol);
      },
      error: (err) => {
        if (!err?.status || err.status === 0 || err.status >= 500) {
          const auth = this.matriculaService.authenticateUser(
            selectedRole,
            cleanId,
            cleanPass
          );
          this.loading.set(false);
          if (!auth.ok) {
            this.loginError.set(auth.error || 'Credenciales inválidas.');
            return;
          }
          this.completeLoginNavigation(selectedRole);
          return;
        }

        this.loading.set(false);
        this.loginError.set(err?.message || 'Credenciales inválidas.');
      },
    });
  }

  handleGoogleLogin(): void {
    this.handleLogin();
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
