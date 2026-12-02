import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_PELUQUERIA_BARBERIA: Career = {
  id: 'peluqueria-barberia',
  routeSlug: 'peluqueria-barberia',
  numero: 3,
  nombre: 'Peluquería y Barbería (Servicios de Belleza)',
  category: 'belleza',
  badge: 'Belleza',
  icono: 'fa-scissors',
  materialIcon: 'content_cut',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/peluqueria-barberia.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/peluqueria-barberia.jpg',
  imagen: '/imagenes/galeria/slider4-estilismo.webp',
  summary:
    'Corte clásico y urbano, afeitado, diseño de barba, peinados, tratamientos capilares intensivos, colorimetría y atención al cliente.',
  modules: [
    'Corte masculino moderno (fade, degradados, texturizado) y afeitado tradicional con toallas calientes.',
    'Cortes femeninos vanguardistas, simétricos y texturizados según visagismo facial.',
    'Aplicación de tratamientos capilares: botox capilar, keratina, cauterización e hidratación profunda.',
    'Colorimetría básica y avanzada: decoloración, tinturación y matices.',
    'Bioseguridad, esterilización instrumental y gestión de negocios de barbería.',
  ],
  laboral:
    'Inserción rápida en barberías consolidadas, salones de belleza, spas, empresas de eventos y modelaje, además de una alta tasa de autoempleo mediante la apertura de barbershops y peluquerías familiares en la provincia de Huamanga.',
};

@Component({
  selector: 'app-peluqueria-barberia',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './peluqueria-barberia.html',
  styleUrl: './peluqueria-barberia.css',
})
export class PeluqueriaBarberiaComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_PELUQUERIA_BARBERIA;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
