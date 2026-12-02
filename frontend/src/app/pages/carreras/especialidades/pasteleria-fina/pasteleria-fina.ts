import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_PASTELERIA_FINA: Career = {
  id: 'pasteleria-fina',
  routeSlug: 'pasteleria-fina',
  numero: 9,
  nombre: 'Pastelería Fina',
  category: 'gastronomia',
  badge: 'Gastronomía',
  icono: 'fa-cake-candles',
  materialIcon: 'cake',
  horas: '1,020 hrs',
  cupoTotal: 25,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/pasteleria-fina.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/pasteleria-fina.jpg',
  imagen: '/imagenes/carreras/pasteleria-fina.jpg',
  summary:
    'Repostería creativa de autor, chocolatería fina templada, modelado artístico en fondant y montaje de mesas dulces temáticas para eventos.',
  modules: [
    'Técnicas avanzadas de bombonería, templado de chocolate de cobertura y bombones rellenos.',
    'Decoración artística de tortas en fondant, técnicas de drapeado, encajes comestibles y flores de azúcar.',
    'Postres al plato, mousses gourmet, cheesecakes de autor con frutos nativos y macarons.',
    'Montaje, montaje temático y preservación de mesas de dulces y bocaditos finos para eventos.',
    'Costeo de productos de lujo repostero y catálogo digital de productos.',
  ],
  laboral:
    'Empresas de eventos y wedding planners, pastelerías gourmet, hoteles de lujo, servicio de catering para eventos corporativos y negocios de pastelería personalizada a pedido por redes sociales.',
};

@Component({
  selector: 'app-pasteleria-fina',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pasteleria-fina.html',
  styleUrl: './pasteleria-fina.css',
})
export class PasteleriaFinaComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_PASTELERIA_FINA;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
