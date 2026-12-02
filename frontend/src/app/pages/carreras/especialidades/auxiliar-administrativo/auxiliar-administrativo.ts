import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../../matricula/codigo-matricula/codigo-matricula';
import { MatriculaService } from '../../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import type { Career } from '../../carreras';

export const CAREER_AUXILIAR_ADMINISTRATIVO: Career = {
  id: 'auxiliar-administrativo',
  routeSlug: 'auxiliar-administrativo',
  numero: 10,
  nombre: 'Auxiliar Administrativo',
  category: 'servicios',
  badge: 'Gestión',
  icono: 'fa-folder-tree',
  materialIcon: 'badge',
  horas: '1,020 hrs',
  cupoTotal: 30,
  // Para usar una foto real de la institución, guárdala en: public/imagenes/carreras/auxiliar-administrativo.jpg
  // y cambia la línea de abajo por: imagen: '/imagenes/carreras/auxiliar-administrativo.jpg',
  imagen: '/imagenes/galeria/foto-1.jpg',
  summary:
    'Gestión documental digital y física, archivo normado, software administrativo contable, redacción ejecutiva y atención de soporte en oficina.',
  modules: [
    'Redacción de documentos comerciales y oficiales: cartas, oficios, memorándums e informes según normas.',
    'Técnicas de digitación rápida, archivo documentario físico y organización de repositorios en la nube.',
    'Gestión de caja chica, control de inventario de suministros y facturación electrónica.',
    'Atención y servicio de calidad al cliente y protocolos de recepción presencial y telefónica.',
    'Software de soporte administrativo (Hojas de cálculo para reportes, ERPs básicos y bases de datos).',
  ],
  laboral:
    'Oficinas gubernamentales (UGEL, Municipalidades, Direcciones Regionales), empresas comerciales de Huamanga, notarías, estudios contables, entidades financieras y clínicas médicas.',
};

@Component({
  selector: 'app-auxiliar-administrativo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './auxiliar-administrativo.html',
  styleUrl: './auxiliar-administrativo.css',
})
export class AuxiliarAdministrativoComponent {
  private readonly router = inject(Router);
  private readonly matriculaService = inject(MatriculaService);
  readonly logo = INSTITUTIONAL_LOGO;
  readonly career: Career = CAREER_AUXILIAR_ADMINISTRATIVO;

  enroll(): void {
    this.matriculaService.selectedCareerParam.set(this.career.nombre);
    this.router.navigate(['/matricula']);
  }

  backToCatalog(): void {
    this.router.navigate(['/carreras']);
  }
}
