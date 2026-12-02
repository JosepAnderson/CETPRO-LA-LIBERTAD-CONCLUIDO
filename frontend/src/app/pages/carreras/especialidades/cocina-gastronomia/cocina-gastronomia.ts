import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_COCINA_GASTRONOMIA: Career = {
  id: 'cocina-gastronomia',
  routeSlug: 'cocina-gastronomia',
  numero: 5,
  nombre: 'Cocina y Servicios Gastronómicos',
  category: 'gastronomia',
  badge: 'Gastronomía',
  icono: 'fa-utensils',
  materialIcon: 'restaurant_menu',
  horas: '1,020 hrs',
  cupoTotal: 30,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/cocina-gastronomia.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/cocina-gastronomia.jpg',
  imagen: '/imagenes/carreras/cocina-gastronomia.jpg',
  summary:
    'Técnicas culinarias profesionales, inocuidad alimentaria BPM, gastronomía típica regional de Ayacucho y cocina internacional.',
  modules: [
    'Buenas Prácticas de Manipulación (BPM) y control de calidad alimentaria.',
    'Cocina tradicional ayacuchana (Puca Picante, Mondongo, Cuy chactado, Qapchi) y valorización de insumos andinos.',
    'Cocina criolla peruana, marina, chifa y técnicas contemporáneas de sartenes y fondos.',
    'Cocina internacional: pastas, carnes, técnicas francesas y mediterráneas.',
    'Costeo de recetas, diseño de menús y gestión de brigadas de cocina.',
  ],
  laboral:
    'Restaurantes turísticos de Ayacucho, hoteles, empresas de catering, servicios de alimentación para proyectos mineros y de construcción, comedores corporativos o creación de un restaurante propio.',
};

@Component({
  selector: 'app-cocina-gastronomia',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cocina-gastronomia.html',
  styleUrl: './cocina-gastronomia.css',
})
export class CocinaGastronomiaComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_COCINA_GASTRONOMIA;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
