import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_PANADERIA_PASTELERIA: Career = {
  id: 'panaderia-pasteleria',
  routeSlug: 'panaderia-pasteleria',
  numero: 8,
  nombre: 'Panadería y Pastelería',
  category: 'gastronomia',
  badge: 'Gastronomía',
  icono: 'fa-bread-slice',
  materialIcon: 'bakery_dining',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/panaderia-pasteleria.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/panaderia-pasteleria.jpg',
  imagen: '/imagenes/festival/festival-7.jpg',
  summary:
    'Producción artesanal e industrial de panes tradicionales y comerciales, bollería fina, masas leudadas y bases reposteras de alta rotación.',
  modules: [
    'Técnicas de fermentación, amasado, formado y horneado de panes clásicos y andinos.',
    'Elaboración del tradicional pan Chapla ayacuchano, panes integrales y panes enriquecidos con quinua y kiwicha.',
    'Bollería dulce y salada: croissants, empanadas, cachitos y masa de hojaldre.',
    'Pastelería básica comercial: queques esponjosos, piononos, alfajores y tartas clásicas.',
    'Higiene industrial, control de mermas y costos de panificación.',
  ],
  laboral:
    'Panificadoras industriales, panaderías de barrio, cafeterías gourmet, supermercados regionales o apertura de una panadería-cafetería propia con valor artesanal.',
};

@Component({
  selector: 'app-panaderia-pasteleria',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './panaderia-pasteleria.html',
  styleUrl: './panaderia-pasteleria.css',
})
export class PanaderiaPasteleriaComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_PANADERIA_PASTELERIA;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
