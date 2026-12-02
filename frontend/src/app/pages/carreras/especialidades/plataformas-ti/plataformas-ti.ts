import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_PLATAFORMAS_TI: Career = {
  id: 'plataformas-ti',
  routeSlug: 'plataformas-ti',
  numero: 2,
  nombre: 'Plataformas de Servicios de TI (Informática)',
  category: 'computacion',
  badge: 'Tecnología',
  icono: 'fa-network-wired',
  materialIcon: 'terminal',
  horas: '1,020 hrs',
  cupoTotal: 30,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/plataformas-ti.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/plataformas-ti.jpg',
  imagen: '/imagenes/carreras/plataformas-ti.jpg',
  summary:
    'Manejo de software ofimático, sistemas operativos, mantenimiento de hardware, redes, diseño gráfico institucional y soluciones digitales.',
  modules: [
    'Ofimática avanzada para la gestión empresarial y administración pública (Word, Excel financiero, Access).',
    'Arquitectura y ensamblaje de computadoras, diagnóstico de hardware y mantenimiento correctivo.',
    'Instalación, soporte y configuración de redes LAN/WLAN para empresas y colegios.',
    'Herramientas de diseño gráfico y producción de contenido digital publicitario.',
    'Administración de plataformas colaborativas en la nube y seguridad informática básica.',
  ],
  laboral:
    'Alta demanda en instituciones públicas de la región Ayacucho, empresas privadas comerciales, estudios de soporte computarizado, colegios y desarrollo independiente de servicios informáticos y consultoría digital.',
};

@Component({
  selector: 'app-plataformas-ti',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './plataformas-ti.html',
  styleUrl: './plataformas-ti.css',
})
export class PlataformasTiComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_PLATAFORMAS_TI;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
