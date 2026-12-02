import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_CONFECCION_TEXTIL: Career = {
  id: 'corte-ensamblaje-textil',
  routeSlug: 'confeccion-textil',
  numero: 6,
  nombre: 'Corte y Ensamblaje (Confección Textil)',
  category: 'belleza',
  badge: 'Textil',
  icono: 'fa-shirt',
  materialIcon: 'styler',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/confeccion-textil.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/confeccion-textil.jpg',
  imagen: '/imagenes/carreras/confeccion-textil.jpg',
  summary:
    'Diseño de moldes, patronaje industrial, confección de prendas de vestir, manejo de maquinaria pesada y control de calidad textil.',
  modules: [
    'Trazado, patronaje plano y escalado de patrones para prendas de damas, caballeros y niños.',
    'Operación, enhebrado y calibración de maquinaria industrial: recta, remalladora, recubridora y collaretera.',
    'Confección de ropa deportiva, uniformes escolares, pantalones, camisas y vestidos.',
    'Técnicas de control de calidad textil, ojales, pegado de botones y acabados profesionales.',
    'Costeo de insumos textiles y gestión de talleres de confección a pequeña y mediana escala.',
  ],
  laboral:
    'Talleres de confección textil, fábricas de uniformes institucionales, empresas de ropa deportiva, microempresas de confección a pedido y emprendimiento independiente con taller propio.',
};

@Component({
  selector: 'app-confeccion-textil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confeccion-textil.html',
  styleUrl: './confeccion-textil.css',
})
export class ConfeccionTextilComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_CONFECCION_TEXTIL;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
