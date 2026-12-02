import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_ESTILISMO: Career = {
  id: 'estilismo-avanzado',
  routeSlug: 'estilismo',
  numero: 7,
  nombre: 'Estilismo (Imagen Personal Avanzada)',
  category: 'belleza',
  badge: 'Belleza',
  icono: 'fa-wand-magic-sparkles',
  materialIcon: 'face',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/estilismo.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/estilismo.jpg',
  imagen: '/imagenes/carreras/peluqueria-barberia.jpg',
  summary:
    'Coloración técnica, mechas y visagismo, maquillaje profesional para eventos, consultoría y diseño integral de la imagen personal.',
  modules: [
    'Colorimetría de alta precisión: balayage, babylights, platinados y corrección de color.',
    'Tratamientos capilares avanzados de reconstrucción molecular y alisados permanentes orgánicos.',
    'Maquillaje profesional HD: novias, quinceañeras, eventos sociales y fotografía publicitaria.',
    'Asesoría de imagen integral, visagismo, morfología facial y etiqueta.',
    'Administración, marketing digital para salones de belleza y atención premium.',
  ],
  laboral:
    'Salones de belleza de alta gama, estudios de fotografía y productoras de televisión, asesoría independiente a figuras públicas, spas y centros de imagen integral.',
};

@Component({
  selector: 'app-estilismo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estilismo.html',
  styleUrl: './estilismo.css',
})
export class EstilismoComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_ESTILISMO;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
