import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_SISTEMAS_ELECTRONICOS: Career = {
  id: 'sistemas-electronicos',
  routeSlug: 'sistemas-electronicos',
  numero: 1,
  nombre: 'Mantenimiento de Sistemas Electrónicos',
  category: 'computacion',
  badge: 'Tecnología',
  icono: 'fa-microchip',
  materialIcon: 'memory',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/sistemas-electronicos.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/sistemas-electronicos.jpg',
  imagen: '/imagenes/carreras/sistemas-electronicos.jpg',
  summary:
    'Instalación, mantenimiento preventivo y correctivo, y reparación de circuitos, audio, video, control automatizado y sistemas de domótica comercial y residencial.',
  modules: [
    'Diagnóstico electrónico con instrumentos de medición de alta precisión (osciloscopios, multímetros digitales).',
    'Instalación y configuración de circuitos lógicos, transistores y microcontroladores.',
    'Mantenimiento integral de sistemas de audio profesional, video y periféricos multimedia.',
    'Automatización básica y sistemas domóticos para residencias y locales comerciales en Ayacucho.',
    'Normas de seguridad eléctrica y gestión de residuos de aparatos eléctricos y electrónicos (RAEE).',
  ],
  laboral:
    'El egresado puede desempeñarse en talleres de servicio técnico, empresas de telecomunicaciones, industrias con plantas automatizadas, servicios de post-venta de equipos electrónicos o fundar su propia microempresa de soluciones de domótica y servicio técnico especializado.',
};

@Component({
  selector: 'app-sistemas-electronicos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sistemas-electronicos.html',
  styleUrl: './sistemas-electronicos.css',
})
export class SistemasElectronicosComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_SISTEMAS_ELECTRONICOS;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
