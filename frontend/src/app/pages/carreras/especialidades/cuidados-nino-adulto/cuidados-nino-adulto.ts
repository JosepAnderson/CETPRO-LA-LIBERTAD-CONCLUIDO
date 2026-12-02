import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_CUIDADOS_NINO_ADULTO: Career = {
  id: 'cuidados-nino-adulto',
  routeSlug: 'cuidados-nino-adulto',
  numero: 4,
  nombre: 'Cuidados del Niño y del Adulto Mayor',
  category: 'servicios',
  badge: 'Salud y Cuidados',
  icono: 'fa-hand-holding-heart',
  materialIcon: 'volunteer_activism',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/cuidados-nino-adulto.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/cuidados-nino-adulto.jpg',
  imagen: '/imagenes/carreras/cuidados-nino-adulto.jpg',
  summary:
    'Estimulación temprana infantil, higiene geriátrica, nutrición adaptada, primeros auxilios, soporte vital y bienestar integral comunitario.',
  modules: [
    'Estimulación temprana infantil, psicomotricidad y acompañamiento pedagógico en la primera infancia.',
    'Nutrición y dietética adaptada para niños y ancianos con dietas especiales.',
    'Atención geriátrica: higiene integral, cambios posturales, prevención de escaras y movilidad asistida.',
    'Primeros auxilios básicos, control de signos vitales y administración segura de medicamentos.',
    'Psicología del desarrollo, empatía y resolución de situaciones de emergencia familiar.',
  ],
  laboral:
    'Cunas infantiles, jardines, centros de estimulación temprana, asilos y centros de atención residencial para adultos mayores, clínicas privadas, agencias de cuidadores domiciliarios o servicio independiente.',
};

@Component({
  selector: 'app-cuidados-nino-adulto',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cuidados-nino-adulto.html',
  styleUrl: './cuidados-nino-adulto.css',
})
export class CuidadosNinoAdultoComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_CUIDADOS_NINO_ADULTO;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
